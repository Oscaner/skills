// packages/cdd-engine/src/run/advance/__tests__/reads.test.ts
// The advance segment's PRODUCTION reads, pinned where the step actually calls them.
//
// The arm this file exists for is the ORDER of one dispatch' unfinishable step: an EMPTY
// rendered prompt is refused BEFORE the occupancy, so an empty render costs zero child
// processes and zero in-flight records. That arm can only be judged on the real
// `AdvanceReads#dispatchFrame` feeding the real `Lifecycle#advance` — a stub that answers the
// frame proves nothing about the ordering, and swapping the forwarding for "spawn first, judge
// the render after" has to red here (the spawn counter and the record read).
//
// The second and third arms pin the read's total answers: a host-less environment is the
// declared `no-host` refusal (never an index into the host table), and both assembly variants
// pass through unchanged.
//
// Every case drives a REAL `Ledger`, `PreFlight`, `InFlight`, `Child`, `LinePhase`, `Pipeline`
// and `Workspace` over a temp git tree — "nothing was written" and "nothing was spawned" are
// only facts if the writes and the spawns would have been the real objects' own.

import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { Boot } from "../../../bin.ts";
import type { JudgeInput, Translate } from "../../../docs/index.ts";
import {
  docBodyOf,
  FIX_LEGACY_INPUT,
  FIX_ZERO_COMMITS,
  type LedgerFacts,
  RULE_REGISTRY,
  type RuleDeclaration,
  TaskGraph,
} from "../../../docs/index.ts";
import { Env } from "../../../env/index.ts";
import type { RepoPath } from "../../../env/paths/root.ts";
import type { ChildRunner } from "../../../env/process/child-runner.ts";
import { Clock } from "../../../env/process/clock.ts";
import { REF_KEYS } from "../../../env/process/host.ts";
import { PluginRoster } from "../../../env/provision/plugins.ts";
import { GitClient } from "../../../env/vcs/git.ts";
import type { Workspace } from "../../../env/workspace/workspace.ts";
import { BriefRenderer } from "../../../surface/render/brief.ts";
import { Preview } from "../../../surface/render/preview.ts";
import { RouteRenderer } from "../../../surface/render/route.ts";
import { PromptBandsRenderer } from "../../../surface/render/templates.ts";
import { Messages } from "../../../surface/words/messages.ts";
import { Words } from "../../../surface/words/words.ts";

import { Child, type DispatchFrame } from "../../dispatch/child.ts";
import { Handoff } from "../../dispatch/handoff.ts";
import { InFlight, type InFlightRecord, type InFlightState } from "../../dispatch/inflight.ts";
import { PATH_CELLS } from "../../dispatch/values.ts";
import { Authority } from "../../gate/authority.ts";
import { type DocJudgment, PreFlight } from "../../gate/preflight.ts";
import { Refusal } from "../../gate/refusal.ts";
import { Artifacts } from "../../ledger/artifacts.ts";
import { Ledger } from "../../ledger/ledger.ts";
import { docTextDiffOf } from "../doc-text-diff.ts";
import { DriftStation } from "../drift-station.ts";
import type { FrameFacts, FrameRequest } from "../frame.ts";
import { type AdvanceOutcome, Lifecycle } from "../lifecycle.ts";
import { LinePhase } from "../line-phase.ts";
import { LineRows } from "../line-rows.ts";
import type { NextHop } from "../next.ts";
import { Pipeline } from "../pipeline.ts";
import { AdvanceReads, CarrierReads, frozenSetOf, type PromptBandReads } from "../reads.ts";
import { WaveGate } from "../wave.ts";

/** The pinned translator fixtures — `en` pins today's bytes; `zh-CN` drives the locale arm. */
const translate = Messages.english().translate;
const zhTranslate = Messages.of("zh-CN").translate;

/** The workspace key the fixture's documents declare, and their coordinates. */
const SLUG = "p9";
const PLAN_REL = `docs/kairos/plans/${SLUG}.md` as RepoPath;
const SPEC_REL = `docs/kairos/specs/${SLUG}-design.md` as RepoPath;
const CHARTER_REL = `docs/kairos/charters/${SLUG}-charter.md` as RepoPath;
const BRIEF_REL = `.kairos/cdd/${SLUG}/tasks-1-brief.md`;

/** The temp trees this file made. */
const created: string[] = [];

/** The fixture plan: one task block, every declared field present. */
const PLAN_TEXT = [
  "---",
  "title: 'p9 plan'",
  "doc-type: plan",
  `slug: '${SLUG}'`,
  "version: v1.0",
  "date: 2026-01-01",
  "---",
  "",
  "## Constraints",
  "",
  "- the fixture",
  "",
  "### Task 1: the task",
  "",
  "#### Objective",
  "",
  "objective 1",
  "",
  "#### Files",
  "",
  "- Create: `a.ts`",
  "",
  "#### Consumes",
  "",
  "- the fixture",
  "",
  "#### Produces",
  "",
  "- the fixture",
  "",
  "#### Steps",
  "",
  "- do it — checkable: green",
  "",
  "#### Acceptance",
  "",
  "- done",
  "",
  "#### DependsOn",
  "",
  "none",
  "",
].join("\n");

/** A temp directory initialised as a git working tree, committed clean, carrying the three
 *  documents the line reads (the plan, its identity document and the charter above it). */
const fixtureRepo = (): string => {
  const repo = realpathSync(mkdtempSync(path.join(tmpdir(), "advance-reads-")));
  created.push(repo);
  const write = (rel: string, text: string): void => {
    const absolute = path.join(repo, rel);
    mkdirSync(path.dirname(absolute), { recursive: true });
    writeFileSync(absolute, text, "utf8");
  };
  write(".gitignore", ".kairos\n");
  write(PLAN_REL, PLAN_TEXT);
  write(
    SPEC_REL,
    "---\ntitle: 'p9 spec'\ndoc-type: phase-spec\nversion: v0.1\nslug: 'p9'\nprogram: 'p9-charter'\nstatus: Draft\n---\n\n# spec\n",
  );
  write(
    CHARTER_REL,
    "---\ntitle: 'p9 charter'\ndoc-type: charter\nversion: v0.1\nslug: 'p9-charter'\nstatus: Approved\n---\n\n# charter\n",
  );
  const git = (...args: string[]): void => {
    spawnSync("git", ["-C", repo, ...args], { encoding: "utf8" });
  };
  git("init", "-q");
  const identity = ["-c", "user.name=reads", "-c", "user.email=reads@oscaner.dev"];
  git(...identity, "add", "-A");
  git(...identity, "commit", "-qm", "fixture");
  return repo;
};

/** The document judgment stand-in — the gate judges the document slice through this face, so
 *  these arms are about the STEP, not about a document's contract. */
class FakeJudgment implements DocJudgment {
  judge(_input: JudgeInput): readonly never[] {
    return [];
  }

  judgeLedger(_input: JudgeInput, _facts: LedgerFacts): readonly never[] {
    return [];
  }

  ruleRows(): readonly RuleDeclaration[] {
    return RULE_REGISTRY;
  }

  closedAt(_path: RepoPath): boolean {
    return false;
  }
}

/** The child seam stand-in — a spawn counter, and the exit code a real child would answer. */
class CountingRunner implements ChildRunner {
  spawns = 0;
  /** The round's own edit, run between the snapshot landing and the booking — the one
   *  place a fixture changes the document a round owns while the child runs. */
  onRun?: () => void;

  async run(): Promise<{
    code: number | null;
    stdout: string;
    stderr: string;
    facts: { overBudget: boolean; stopped: boolean; signal: string | null };
  }> {
    this.spawns += 1;
    this.onRun?.();
    return {
      code: 0,
      stdout: "",
      stderr: "",
      facts: { overBudget: false, stopped: false, signal: null },
    };
  }
}

/** A prompt-band read that declares NO band: the render an environment with no matching row
 *  produces. It is the injection point that makes the empty-render arm reachable without a
 *  fabricated document — the band table itself is a render face, not this segment's. */
const NO_BAND_PROMPTS: PromptBandReads = {
  modes: () => [],
  reviewTypes: () => [],
  bandOf: () => {
    throw new Error("no band is declared");
  },
  clauses: () => ({}),
};

/** One wired step over a temp tree. */
interface Wired {
  readonly repo: string;
  readonly env: Env;
  readonly workspace: Workspace;
  readonly carriers: CarrierReads;
  readonly reads: AdvanceReads;
  readonly lifecycle: Lifecycle;
  /** The production dispatch boundary — the object the assembled context is judged by, so a
   *  case can pair the assembly with the request it admits or refuses. */
  readonly gate: PreFlight;
  readonly ledger: Ledger;
  readonly runner: CountingRunner;
  readonly frame: FrameFacts;
  /** The line walk and the pipeline frontier the fixture built — the frame assembly's own two
   *  inputs, so a case can feed the CLI's argv face the same tree the fixture stands on. */
  readonly lines: LinePhase;
  readonly pipeline: Pipeline;
}

/** One dispatch step over a fresh fixture, with the prompt band fixed to `prompts`. The host
 *  is a READ FUNCTION because the environment can move between the gate and the frame read —
 *  the one shape the step's re-judge exists for. */
const wire = (
  prompts: PromptBandReads,
  host: string | (() => string) = "claude",
  gitOf: (repo: string) => GitClient = (repo) => new GitClient(repo),
  refKeys: () => readonly string[] = () => REF_KEYS,
  // Which document lines the fixture records a REVIEW round on. The default walks past both
  // document faces, which is what a wave dispatch needs; a case that judges the head of an
  // unreviewed face records fewer, so the frontier stands exactly there.
  reviewed: readonly ("phase-spec" | "plan")[] = ["phase-spec", "plan"],
  // The translator the whole wired step reads through; `en` pins today's bytes and a locale
  // arm injects the target catalog.
  translator: Translate = translate,
): Wired => {
  const repo = fixtureRepo();
  const env = new Env({ baseName: "base.json", cwd: repo });
  const clock = env.process.clock;
  const family = env.workspace.at("");
  const readRepo = (rel: string): string | null => {
    const read = family.readText(rel as RepoPath);
    return read.kind === "text" ? read.value : null;
  };
  const world = Boot.worldOf(env, readRepo);
  const workspace = env.workspace.at(SLUG);
  const workspaceRel = env.paths.root.relativize(workspace.path);
  const artifacts = new Artifacts();
  const ledger = new Ledger({
    workspace,
    names: () => env.paths.listing.files(workspaceRel),
    artifacts,
  });
  const carriers = new CarrierReads({ workspace });
  const documents = new FakeJudgment();
  const lines = new LinePhase({
    facts: ledger,
    carried: (line, record) => carriers.factsOf(line, record),
    text: readRepo,
  });
  const pipeline = new Pipeline({
    lines,
    waves: () => ledger.waveLines(),
    docClassOf: (target) => target.type,
  });
  const reads = new AdvanceReads({
    paths: env.paths,
    workspace,
    clock,
    git: gitOf(repo),
    ledger,
    lines,
    carriers,
    pipeline,
    artifacts,
    documents,
    world,
    brief: new BriefRenderer(),
    prompts,
    wording: Boot.wordingOf(clock, translator),
    translate: translator,
    host: typeof host === "function" ? host : () => host,
    refKeys,
    planText: readRepo,
    baseBranch: () => "main",
  });
  const refusal = new Refusal({ root: env.workspace, clock });
  const gate = new PreFlight({
    repoRoot: env.paths.root.absolute,
    tree: env.vcs.git,
    docs: documents,
    refusal,
  });
  const inflight = new InFlight({
    root: env.workspace,
    lock: env.process.lockOf({ target: path.join(env.workspace.path, InFlight.FILE) }),
    clock,
    refusal,
    aborts: () => ledger.recordAbort(),
  });
  const runner = new CountingRunner();
  const lifecycle = new Lifecycle({
    translate: translator,
    gate,
    authority: new Authority(),
    drift: new DriftStation({ lines, waves: pipeline }),
    lineRows: new LineRows({ lines, drifts: new DriftStation({ lines, waves: pipeline }) }),
    inflight,
    child: new Child({ runner, clock }),
    ledger,
    reads,
    waveGate: new WaveGate(),
    waveInput: (facts) => ({
      graph: facts.graph ?? TaskGraph.parse("", translator),
      closed: pipeline.closedTasks(),
      waves: ledger.waveLines(),
      phaseOf: (key) => lines.wavePhaseOf(key),
    }),
  });
  // THE TREE THIS STEP RUNS ON. A wave implement dispatch is dispatched only where the route
  // head NAMES it, and the head is the pipeline's own read: by default the two document faces
  // have reviewed the bytes they hold, so the frontier has walked past them and stands at the
  // wave's implement round. A fixture that booked no round would be refused at the dispatch
  // boundary (`route · not-your-turn`) — which is precisely the case `reviewed` is narrowed for.
  for (const line of reviewed) {
    const rel = line === "plan" ? PLAN_REL : SPEC_REL;
    ledger.recordRound(line, { op: "review", cycle: 1 });
    ledger.recordDocReview(line, rel, docBodyOf(readFileSync(path.join(repo, rel), "utf8")));
    workspace.writeJson(`${line}-review-1.json`, { findings: [] });
  }
  const planText = readRepo(PLAN_REL) ?? "";
  const graph = TaskGraph.parse(planText, translate);
  const frame: FrameFacts = {
    kind: "frame",
    state: "open",
    command: "implement",
    cutover: false,
    type: "wave",
    slug: SLUG,
    key: "tasks-1",
    doc: SPEC_REL,
    planPath: PLAN_REL,
    planText,
    graph,
    emptyFileTasks: new Set<number>(),
    tasks: [1],
    target: { type: "wave", id: "1", plan: PLAN_REL },
    identity: { key: "tasks-1", doc: SPEC_REL },
    program: `${SLUG}-charter`,
    charter: CHARTER_REL,
    pipeline: { specType: "phase-spec", specPath: SPEC_REL, planPath: PLAN_REL, graph },
    workspace: { dir: workspace.path, id: SLUG },
    phase: "implement",
    openPhase: "implement",
    round: 1,
    attempt: 1,
    reviews: null,
  };
  return {
    repo,
    env,
    workspace,
    carriers,
    reads,
    lifecycle,
    gate,
    ledger,
    runner,
    frame,
    lines,
    pipeline,
  };
};

/** One logged file in the fixture's workspace, answering its repo-relative coordinate. The
 *  workspace's text write face does not create intermediate directories (its callers land a
 *  file in the workspace root), so the log's own segment is made here. */
const logged = (wired: Wired, text: string): string => {
  mkdirSync(path.join(wired.workspace.path, "logs"), { recursive: true });
  wired.workspace.writeText("logs/round.log", text);
  return String(wired.workspace.relOf("logs/round.log"));
};

/** One file written on the REPO basis — the document a read scans, not a workspace artifact. */
const repoWrite = (repo: string, rel: string, text: string): void => {
  const absolute = path.join(repo, rel);
  mkdirSync(path.dirname(absolute), { recursive: true });
  writeFileSync(absolute, text, "utf8");
};

/** Stage a dispatch snapshot in the frame's workspace, as `Lifecycle#land` would. */
const stageSnapshot = (wired: Wired, frame: FrameFacts, body: string): string => {
  const name = wired.reads.snapshotNameOf(frame);
  wired.workspace.ensure();
  wired.workspace.writeText(name, body);
  return name;
};

afterEach(() => {
  for (const directory of created.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe("the dispatch frame's production read", () => {
  it("refuses an empty render before the occupancy — zero spawns, zero records", async () => {
    const wired = wire(NO_BAND_PROMPTS);
    const outcome = await wired.lifecycle.advance(wired.frame);
    // The empty render borrows the existing `write-failure` arm, whose target on this chain is
    // the brief the round was measured against.
    expect(outcome).toEqual({ kind: "write-failure", target: BRIEF_REL });
    // Zero child processes, zero in-flight record, zero booked round.
    expect(wired.runner.spawns).toBe(0);
    expect(existsSync(path.join(wired.env.workspace.at(SLUG).path, InFlight.FILE))).toBe(false);
    expect(wired.ledger.rounds("tasks-1")).toEqual([]);
    // The brief HAS landed: the refusal describes the prompt, not a failed write.
    expect(existsSync(path.join(wired.repo, BRIEF_REL))).toBe(true);
  }, 120_000);

  it("answers the no-host refusal instead of indexing the host table", () => {
    const wired = wire(new PromptBandsRenderer(), "");
    // A host-less environment has no argv form: the read refuses by name, and the assembly is
    // never reached (the pre-flight's own `no-host` station is what the step prints).
    expect(wired.reads.dispatchFrame(wired.frame, BRIEF_REL)).toEqual({ kind: "no-host" });
  }, 120_000);

  it("re-judges the frame read's no-host into the station refusal — zero spawns, zero records", async () => {
    // The environment MOVES between the gate and the frame read: the pre-flight passed on the
    // harness it saw, and the read the step makes afterwards finds none. The STEP is what turns
    // that into the declared refusal, by judging the same pre-flight context again so the
    // `no-host` station owns the verdict. Pinned through `Lifecycle#advance` because a direct
    // read assertion leaves that branch deletable with every suite green.
    let repo = "";
    const host = (): string =>
      repo !== "" && existsSync(path.join(repo, BRIEF_REL)) ? "" : "claude";
    const wired = wire(new PromptBandsRenderer(), host);
    repo = wired.repo;
    const outcome = await wired.lifecycle.advance(wired.frame);
    expect(outcome.kind).toBe("blocked");
    if (outcome.kind !== "blocked") return;
    // The STRUCTURE leg owns a host-less tree: the station is the gate's own row, and the
    // verdict came from the SECOND judgment (the brief had already landed).
    expect(outcome.leg).toBe("structure");
    if (outcome.leg !== "structure") return;
    expect(outcome.verdict.gate).toBe("no-host");
    expect(existsSync(path.join(wired.repo, BRIEF_REL))).toBe(true);
    // Zero child processes, zero in-flight record, zero booked round.
    expect(wired.runner.spawns).toBe(0);
    expect(existsSync(path.join(wired.env.workspace.at(SLUG).path, InFlight.FILE))).toBe(false);
    expect(wired.ledger.rounds("tasks-1")).toEqual([]);
  }, 120_000);

  it("passes both assembly variants through unchanged", () => {
    const wired = wire(new PromptBandsRenderer());
    const full = wired.reads.dispatchFrame(wired.frame, BRIEF_REL);
    expect(full.kind).toBe("frame");
    if (full.kind !== "frame") return;
    expect(full.frame.command).toBe("claude");
    expect(full.frame.args.join(" ")).toContain("OUTPUT_HANDOFF");
    expect(full.frame.log.path).toContain(`.kairos/cdd/${SLUG}/`);
  }, 120_000);

  it("spells the round log twice, and the two spellings name one file", () => {
    const wired = wire(new PromptBandsRenderer());
    const full = wired.reads.dispatchFrame(wired.frame, BRIEF_REL);
    expect(full.kind).toBe("frame");
    if (full.kind !== "frame") return;
    const { log } = full.frame;
    // Both cells below are the PRODUCTION read's answer, taken from the frame the child would
    // be handed — an arm that recomposed the pair here would compare the fixture with itself
    // while the producer spelled something else.
    //
    // `DispatchLog` is one file under two forms: the absolute open point the child's bytes land
    // in, and the repository-relative coordinate the liveness leg and the ledger read.
    // Relative-ising the open point must answer the coordinate byte for byte — a log spelled as
    // a bare name keeps that equation true (a name relativizes to itself) while the coordinate
    // then names no directory at all, which is why the containment below is the second half.
    expect(String(wired.env.paths.root.relativize(log.file))).toBe(String(log.path));
    const workspaceDir = String(wired.workspace.relOf(""));
    expect(String(log.path).startsWith(`${workspaceDir}/`)).toBe(true);
  }, 120_000);

  it("hands the frame's own round to the `CYCLE` cell, across two booked rounds", () => {
    const wired = wire(new PromptBandsRenderer());
    // This arm owns one link and only one: the frame's round reaching the cell. The ledger's
    // per-op ALLOCATION is `dispatch.test.ts`'s arm; what no arm judged is the production step
    // between them (`cycle: frame.round` in the value assembly), which a hand-composed record
    // cannot see — it compares the fixture with itself. So the number is read off the prompt
    // the real assembly rendered: sourcing it from the attempt, or from a constant, reds here.
    const first = wired.ledger.recordRound(wired.frame.key, { op: "implement" });
    const second = wired.ledger.recordRound(wired.frame.key, { op: "implement" });
    expect(second.cycle).toBe(first.cycle + 1);
    for (const booked of [first, second]) {
      const full = wired.reads.dispatchFrame({ ...wired.frame, round: booked.cycle }, BRIEF_REL);
      if (full.kind !== "frame")
        throw new Error(`the fixture's frame did not assemble: ${full.kind}`);
      expect(full.frame.args.join("\n")).toContain(`\`CYCLE\`: ${booked.cycle}`);
    }
  }, 120_000);
});

describe("the prompt record's landing", () => {
  /** The production frame for one fixture frame — the real assembly over the real workspace. */
  const frameOf = (wired: Wired, frame: FrameFacts = wired.frame): DispatchFrame => {
    const full = wired.reads.dispatchFrame(frame, BRIEF_REL);
    if (full.kind !== "frame")
      throw new Error(`the fixture's frame did not assemble: ${full.kind}`);
    return full.frame;
  };

  const promptsDirOf = (wired: Wired): string => path.join(wired.workspace.path, "prompts");

  it("derives the prompt coordinate from the round log stem and creates no prompts directory", () => {
    const wired = wire(new PromptBandsRenderer());
    const frame = frameOf(wired);
    const logStem = path.basename(String(frame.log.path)).replace(/\.log$/, "");
    const expected = wired.workspace.promptRecordOf(logStem);
    expect(frame.promptRecord.file).toBe(expected.file);
    expect(frame.promptRecord.path).toBe(expected.path);
    expect(path.basename(String(frame.promptRecord.path))).toBe(`${logStem}.md`);
    expect(existsSync(promptsDirOf(wired))).toBe(false);

    const next = frameOf(wired, { ...wired.frame, attempt: 2 });
    const nextStem = path.basename(String(next.log.path)).replace(/\.log$/, "");
    expect(nextStem).not.toBe(logStem);
    expect(next.promptRecord.file).toBe(wired.workspace.promptRecordOf(nextStem).file);
    expect(next.promptRecord.path).toBe(wired.workspace.promptRecordOf(nextStem).path);
    expect(existsSync(promptsDirOf(wired))).toBe(false);
  }, 120_000);

  it("writes the frame positional verbatim before spawn, independently of locale", async () => {
    for (const [locale, translator] of [
      ["en", translate],
      ["zh-CN", zhTranslate],
    ] as const) {
      const wired = wire(
        new PromptBandsRenderer(),
        "claude",
        undefined,
        undefined,
        undefined,
        translator,
      );
      const frame = frameOf(wired);
      const positional = frame.args.at(-1) ?? "";
      expect(positional.length, locale).toBeGreaterThan(0);
      expect(existsSync(promptsDirOf(wired)), locale).toBe(false);
      let atSpawn: string | null = null;
      wired.runner.onRun = () => {
        atSpawn = existsSync(frame.promptRecord.file)
          ? readFileSync(frame.promptRecord.file, "utf8")
          : null;
      };
      const outcome = await wired.lifecycle.advance(wired.frame);
      expect(outcome.kind, locale).toBe("dispatch");
      expect(atSpawn, locale).toBe(positional);
      expect(readFileSync(frame.promptRecord.file, "utf8"), locale).toBe(positional);
    }
  }, 120_000);

  it("rotates a same-stem second dispatch to <stem>.2.md and keeps the first file's bytes", async () => {
    const wired = wire(new PromptBandsRenderer());
    const frame = frameOf(wired);
    const child = new Child({ runner: wired.runner, clock: wired.env.process.clock });
    const first = frame.args.at(-1) ?? "";
    await child.dispatch(frame);
    const second = "/kairos:cdd-dev the second positional";
    await child.dispatch({
      ...frame,
      args: [...frame.args.slice(0, -1), second],
    });
    const directory = promptsDirOf(wired);
    const stem = path.basename(String(frame.promptRecord.path), ".md");
    expect(readFileSync(path.join(directory, `${stem}.md`), "utf8")).toBe(first);
    expect(readFileSync(path.join(directory, `${stem}.2.md`), "utf8")).toBe(second);
  }, 120_000);

  it("writes no prompt and creates no prompts directory on empty-prompt, no-host and gate refusal", async () => {
    const empty = wire(NO_BAND_PROMPTS);
    const emptyOutcome = await empty.lifecycle.advance(empty.frame);
    expect(emptyOutcome.kind).toBe("write-failure");
    expect(existsSync(promptsDirOf(empty))).toBe(false);
    expect(empty.runner.spawns).toBe(0);

    const hostless = wire(new PromptBandsRenderer(), "");
    expect(hostless.reads.dispatchFrame(hostless.frame, BRIEF_REL)).toEqual({ kind: "no-host" });
    expect(existsSync(promptsDirOf(hostless))).toBe(false);

    const narrowed = wire(new PromptBandsRenderer(), "claude", undefined, undefined, [
      "phase-spec",
    ]);
    const refused = await narrowed.lifecycle.advance(narrowed.frame);
    expect(refused.kind).toBe("blocked");
    expect(existsSync(promptsDirOf(narrowed))).toBe(false);
    expect(narrowed.runner.spawns).toBe(0);
  }, 120_000);

  it("fails open when the prompt write cannot land, leaving the same missing-file semantics as an older round", async () => {
    const wired = wire(new PromptBandsRenderer());
    wired.workspace.ensure();
    writeFileSync(promptsDirOf(wired), "not a directory", "utf8");
    const outcome = await wired.lifecycle.advance(wired.frame);
    expect(outcome.kind).toBe("dispatch");
    expect(wired.runner.spawns).toBe(1);
    expect(wired.ledger.rounds("tasks-1").length).toBe(1);
    const coordinate = wired.workspace.promptRecordOf("tasks-1-implement-1");
    expect(existsSync(coordinate.file)).toBe(false);
    expect(wired.workspace.readText(coordinate.path).kind).toBe("read-failure");
    const historical = wired.workspace.promptRecordOf("tasks-1-implement-0");
    expect(wired.workspace.readText(historical.path).kind).toBe("read-failure");
    expect(readFileSync(promptsDirOf(wired), "utf8")).toBe("not a directory");
  }, 120_000);

  it("writes only this round's prompt on a historical workspace and never backfills older rounds", async () => {
    const wired = wire(new PromptBandsRenderer());
    wired.workspace.ensure();
    writeFileSync(path.join(wired.workspace.path, "tasks-1-implement-0.json"), "{}\n", "utf8");
    expect(existsSync(promptsDirOf(wired))).toBe(false);
    const outcome = await wired.lifecycle.advance(wired.frame);
    expect(outcome.kind).toBe("dispatch");
    expect(readdirSync(promptsDirOf(wired))).toEqual(["tasks-1-implement-1.md"]);
    expect(existsSync(path.join(wired.workspace.path, "tasks-1-implement-0.json"))).toBe(true);
    expect(existsSync(path.join(promptsDirOf(wired), "tasks-1-implement-0.md"))).toBe(false);
  }, 120_000);
});

/**
 * The path basis across the boundary — ONE vocabulary, judged on the bytes the child receives.
 *
 * A path cell is repo-relative or it is a second basis. The incident this group exists for was
 * not one cell but one CLASS: the assembled record handed out bare names for the three write
 * paths while the engine read `<workspace>/<name>` and the child resolved them against its own
 * cwd, so the same mechanism produced three different failures in one night. A fixture that
 * hands over what production hands over is the only fixture that can judge this: the arms below
 * read the cells out of the PROMPT the real assembly renders, never out of a hand-built record.
 */
describe("the path basis of the round context", () => {
  /** The roster's own key domain: an arm naming a cell `PATH_CELLS` does not declare fails
   *  at the call site instead of judging nothing. */
  type PathCellName = keyof typeof PATH_CELLS;
  /** The frame the real assembly hands the child — the production read's own answer. */
  const dispatchFrameOf = (wired: Wired, frame: FrameFacts): DispatchFrame => {
    const full = wired.reads.dispatchFrame(frame, BRIEF_REL);
    if (full.kind !== "frame")
      throw new Error(`the fixture's frame did not assemble: ${full.kind}`);
    return full.frame;
  };

  /** The prompt the real assembly hands the child — the one positional, unwrapped. */
  const promptOf = (wired: Wired, frame: FrameFacts): string =>
    dispatchFrameOf(wired, frame).args.join("\n");

  /** The `## Round context` cells of one rendered prompt, in the child's own reading: the
   *  section runs from its heading to the next `## ` heading, one `- \`CELL\`: value` per line. */
  const contextCellsOf = (prompt: string): Readonly<Record<string, string>> => {
    const lines = prompt.split("\n");
    const start = lines.indexOf("## Round context");
    const cells: Record<string, string> = {};
    for (const line of lines.slice(start + 1)) {
      if (line.startsWith("## ")) break;
      const match = /^- `([A-Z0-9_]+)`: (.*)$/.exec(line);
      if (match?.[1] !== undefined) cells[match[1]] = match[2] ?? "";
    }
    return cells;
  };

  /** ONE path value, judged by the roster row that declares it: on the repository basis AND
   *  inside the anchor root that row names. The ONE implementation of that judgement — a
   *  prompt's cells and a carrier's cells both come through here, and the owner is READ off
   *  `PATH_CELLS`, so a roster anchor that moves takes every reading with it. The second half
   *  is what separates the two bases: a bare `tasks-…-report.md` is a REPO-relative coordinate
   *  by shape (the projection hands it back unchanged), so the basis test alone would pass on
   *  the incident's cells — what it does not do is live inside the round's workspace, and the
   *  file it names is not where the engine reads the round's own artifacts. */
  const assertCellOnItsBasis = (
    wired: Wired,
    cell: PathCellName,
    value: string,
    workspaceDir: string,
  ): void => {
    expect(String(wired.env.paths.root.relativize(value)), `${cell} is off the repo basis`).toBe(
      value,
    );
    const row = PATH_CELLS[cell];
    if (row?.anchor === "workspace") {
      // The directory itself, or a file inside it: one spelling for the anchor, so
      // `WORKSPACE_DIR` is judged by the same sentence as the artifacts it holds.
      const inside = value === workspaceDir || value.startsWith(`${workspaceDir}/`);
      expect(inside, `${cell} does not name the workspace`).toBe(true);
    }
    if (row?.anchor === "document") {
      expect(wired.env.paths.docs.contains(value as RepoPath), `${cell} names no document`).toBe(
        true,
      );
    }
  };

  /** Every path cell of one prompt, on the basis its own roster row declares. */
  const assertOnTheBasis = (
    wired: Wired,
    cells: Readonly<Record<string, string>>,
    covered: Set<string>,
  ): void => {
    const workspaceDir = cells.WORKSPACE_DIR ?? "";
    for (const cell of Object.keys(PATH_CELLS) as readonly PathCellName[]) {
      const value = cells[cell];
      if (value === undefined) continue;
      // The band's declared "no value" spelling: the line prints the bare literal instead of
      // dropping, which is a fact about the round, never a coordinate to judge. Such a cell is
      // NOT counted as covered: the coverage arm below claims "some band above judged this
      // cell", and a skipped literal judges nothing — a cell rendered `none` everywhere would
      // otherwise pass the roster on a value no arm ever read.
      if (value === "none") continue;
      covered.add(cell);
      assertCellOnItsBasis(wired, cell, value, workspaceDir);
    }
  };

  it("hands every path cell of the implement band over as repository coordinates", () => {
    const wired = wire(new PromptBandsRenderer());
    const cells = contextCellsOf(promptOf(wired, wired.frame));
    assertOnTheBasis(wired, cells, new Set());
    // The workspace's own coordinate is derived, not typed: it is the fixture's workspace.
    expect(cells.WORKSPACE_DIR).toBe(`.kairos/cdd/${SLUG}`);
    // The four cells the incident was about, spelled out: each one names a file under the
    // workspace, and the bare-name shape the engine used to hand over names none.
    for (const cell of ["OUTPUT_REPORT", "OUTPUT_EVIDENCE", "OUTPUT_HANDOFF", "INPUT_WAVE_BRIEF"]) {
      expect(cells[cell]?.startsWith(`.kairos/cdd/${SLUG}/`), `${cell} is a bare name`).toBe(true);
    }
  }, 120_000);

  it("hands the fix band's input cells over on the same basis — the union covers the roster", () => {
    const wired = wire(new PromptBandsRenderer());
    const carrier = `.kairos/cdd/${SLUG}/branch-review-1.json`;
    const rulings = `.kairos/cdd/${SLUG}/branch-review-1.c1.rulings.md`;
    // The requesting carrier AND the ruling sidecar it answers, both on disk: the sidecar's
    // read answers `ok` only over a real pair (existence, then the carrier the record froze or
    // none to compare), and without it the cell renders the bare `none` literal — which the
    // basis arm skips, so the roster below would count a cell no arm judged.
    wired.workspace.writeJson("branch-review-1.json", { findings: [] });
    wired.workspace.writeText("branch-review-1.c1.rulings.md", "# rulings\n");
    // The branch line's fix row is the widest context: the plan, the design reference, the
    // charter, the requesting carrier, its ruling sidecar and the three write paths are all
    // declared on it.
    const fixFrame: FrameFacts = {
      ...wired.frame,
      command: "fix",
      phase: "fix",
      type: "branch",
      key: "branch",
      reviews: carrier,
    };
    const fixCells = contextCellsOf(promptOf(wired, fixFrame));
    const covered = new Set<string>();
    assertOnTheBasis(wired, contextCellsOf(promptOf(wired, wired.frame)), covered);
    assertOnTheBasis(wired, fixCells, covered);
    // The sidecar cell on a REAL coordinate: the artifact read's own answer, already on the
    // repository basis and inside the round's workspace.
    expect(fixCells.INPUT_RULINGS).toBe(rulings);
    // The two bands together reach every declared path cell — a roster row no band renders
    // would be a row no arm above ever judged, and a row rendered only as `none` is skipped by
    // the basis arm above, so it never counts as reached either.
    expect(Object.keys(PATH_CELLS).filter((cell) => !covered.has(cell))).toEqual([]);
  }, 120_000);

  it("reads the round's carrier back at the coordinate the prompt printed", () => {
    const wired = wire(new PromptBandsRenderer());
    const cells = contextCellsOf(promptOf(wired, wired.frame));
    const handoff = cells.OUTPUT_HANDOFF ?? "";
    expect(handoff, "the prompt printed no OUTPUT_HANDOFF").not.toBe("");
    // The child's ONLY instruction is that value: it writes the draft where the printed
    // coordinate points, and the engine reads the carrier back at the coordinate its own
    // identity renders. The two are one file only while the producer folds the name onto the
    // workspace, so this arm lands the draft AT the printed value and then asks the
    // production read for it — never at a name this arm derived. A producer that fell back
    // to the bare name would land the draft at the repository root while the read looks in
    // `.kairos/cdd/<slug>/`, and this arm would answer `null`.
    repoWrite(wired.repo, handoff, JSON.stringify({ status: "APPROVED", artifacts: {} }));
    const coordinate = { op: "implement", cycle: 1, attempt: 1 } as const;
    expect(String(wired.carriers.pathOf("tasks-1", coordinate))).toBe(handoff);
    const facts = wired.carriers.factsOf("tasks-1", coordinate);
    expect(facts.readable, "the carrier the prompt named was not readable").toBe(true);
    expect(facts.status).toBe("APPROVED");
  }, 120_000);

  it("judges the carrier's three artifact cells on the basis their own fact owns", () => {
    const wired = wire(new PromptBandsRenderer());
    // The three cells a carrier may carry, each read off the prompt of the round whose own
    // band renders it — the composition's output, never a value typed here: the judged
    // document (the docs-fix sentence writes `INPUT_PLAN` into `artifacts.doc`), the work
    // round's evidence file, and the fix face's ruling sidecar.
    const carrier = `.kairos/cdd/${SLUG}/branch-review-1.json`;
    wired.workspace.writeJson("branch-review-1.json", { findings: [] });
    wired.workspace.writeText("branch-review-1.c1.rulings.md", "# rulings\n");
    const fixFrame: FrameFacts = {
      ...wired.frame,
      command: "fix",
      phase: "fix",
      type: "branch",
      key: "branch",
      reviews: carrier,
    };
    const fixCells = contextCellsOf(promptOf(wired, fixFrame));
    const workCells = contextCellsOf(promptOf(wired, wired.frame));
    // The carrier is built by the FIXTURE from the production declaration (`Handoff`'s
    // `artifacts` is `type: "object"` and declares no inner key), so no real carrier on the
    // tree is needed and none is read: `.kairos` is ignored, and this arm runs on a tree that
    // holds no round artifact at all.
    const draft = {
      status: "BLOCKED",
      notes: ["the three cells are the production read's own"],
      artifacts: {
        doc: fixCells.INPUT_PLAN ?? "",
        evidence: workCells.OUTPUT_EVIDENCE ?? "",
        rulings: fixCells.INPUT_RULINGS ?? "",
      },
    };
    const read = Handoff.read(JSON.stringify(draft), "work");
    expect(read.kind, "the carrier the production declares was refused").toBe("compliant");
    if (read.kind !== "compliant") return;
    const cells = (read.draft.artifacts ?? {}) as Readonly<Record<string, string>>;
    // Each carrier key names the context cell whose fact it carries, and that roster row is
    // what owns the judgement — the anchor root and the base are read off `PATH_CELLS`, never
    // restated here. A second containment judgement beside `assertOnTheBasis` would keep
    // judging yesterday's owner the round a roster anchor moves.
    const workspaceDir = contextCellsOf(promptOf(wired, wired.frame)).WORKSPACE_DIR ?? "";
    for (const [artifactCell, rosterCell] of [
      ["doc", "INPUT_PLAN"],
      ["evidence", "OUTPUT_EVIDENCE"],
      ["rulings", "INPUT_RULINGS"],
    ] as const) {
      const value = cells[artifactCell] ?? "";
      expect(value, `the carrier's ${artifactCell} cell is empty`).not.toBe("");
      assertCellOnItsBasis(wired, rosterCell, value, workspaceDir);
    }
  }, 120_000);

  it("folds both spellings of a path flag on one prompt — the CLI's argv face", () => {
    const wired = wire(new PromptBandsRenderer());
    const readRepo = (rel: string): string | null => {
      const read = wired.workspace.readText(rel as RepoPath);
      return read.kind === "text" ? read.value : null;
    };
    // The production frame assembly over the SAME tree, driven twice: the wiring is the
    // composition root's own (`Boot.frameOf`), never a copy spelled here — a copy would keep
    // pinning the seams that were current when it was written. This arm drives the frame's own
    // argv projection; the surface's argv parse (argv → request) is a different layer and is
    // not covered here.
    const assembly = Boot.frameOf({
      env: wired.env,
      readRepo,
      index: () => wired.env.paths.slugIndex((text) => Boot.declaredSlug(text)),
      lines: wired.lines,
      ledger: wired.ledger,
      pipeline: wired.pipeline,
      drift: new DriftStation({ lines: wired.lines, waves: wired.pipeline }),
      translate,
    });
    const asFrame = (request: FrameRequest): FrameFacts => {
      const frame = assembly.of(request);
      if (frame.kind !== "frame") throw new Error(`the request did not assemble: ${frame.kind}`);
      return frame;
    };
    const request = { command: "implement", type: "wave", tasks: "1" } as const;
    const relative = promptOf(wired, asFrame({ ...request, plan: PLAN_REL }));
    const absolute = promptOf(
      wired,
      asFrame({ ...request, plan: path.join(wired.repo, PLAN_REL) }),
    );
    // One tree, two spellings, one prompt — byte for byte.
    expect(absolute).toBe(relative);
    expect(contextCellsOf(relative).OUTPUT_HANDOFF).toContain(`.kairos/cdd/${SLUG}/`);
    // The prompt alone cannot see this fold: the value assembly relativizes whatever it is
    // handed, so a lost `--plan` projection still renders one prompt. The FRAME cell is where
    // the projection is observable, and it is the cell every downstream read (the slug index,
    // the attribution, the ledger) keys off — so the arm reads it too.
    expect(asFrame({ ...request, plan: path.join(wired.repo, PLAN_REL) }).planPath).toBe(PLAN_REL);
    expect(asFrame({ ...request, plan: PLAN_REL }).planPath).toBe(PLAN_REL);
    // The same sentence for the fix face's carrier flag, because the class is "every path flag",
    // not "the one flag an incident named".
    const fix = { command: "fix", type: "branch", plan: PLAN_REL } as const;
    const carrier = `.kairos/cdd/${SLUG}/branch-review-1.json`;
    const carrierRelative = promptOf(wired, asFrame({ ...fix, reviews: carrier }));
    const carrierAbsolute = promptOf(
      wired,
      asFrame({ ...fix, reviews: path.join(wired.repo, carrier) }),
    );
    expect(carrierAbsolute).toBe(carrierRelative);
    expect(asFrame({ ...fix, reviews: path.join(wired.repo, carrier) }).reviews).toBe(carrier);
    expect(contextCellsOf(carrierRelative).INPUT_REVIEWS).toBe(carrier);
  }, 120_000);
});

/** The `skill-ref` station's sentence — the ONE word-table template, filled by the step. Every
 *  arm below drives `Lifecycle#advance`, because the producer is the step's own station read:
 *  a station handed a detail by the test proves only that the gate passes text through, never
 *  that anything filled the template. */
/** The stale record's two questions — AUTHORIZATION by liveness (`takeable`) and the COUNTER by
 *  identity (`namesThisRound`). The split is the decision: a dead record naming another round
 *  is taken over all the same, and only the count asks which round it named. */
describe("the takeover's two reads — liveness authorizes, identity counts", () => {
  /** A record naming THIS dispatch's round, read out dead. The liveness cell is stated, not
   *  measured: `AdvanceReads#takeable` judges the STATE's arm, and the liveness judgment
   *  belongs to whoever produced the reading. */
  const holding = (
    over: Partial<InFlightRecord> = {},
  ): Extract<InFlightState, { kind: "held" }> => ({
    kind: "held",
    alive: false,
    targetGone: [],
    record: {
      pid: 1,
      command: "cdd implement --tasks 1",
      slug: SLUG,
      startedAt: 0,
      wave: "1",
      phase: "implement",
      cycle: 1,
      attempt: 1,
      plan: PLAN_REL,
      dispatchBase: null,
      ...over,
    },
  });

  it("authorizes a DEAD record, whatever round it names", () => {
    const wired = wire(NO_BAND_PROMPTS);
    // The record of another round is still takeable — identity takes no part in this answer.
    expect(wired.reads.takeable(holding({ cycle: 9, slug: "another-phase" }))).toBe(true);
    expect(wired.reads.takeable(holding())).toBe(true);
  });

  it("never authorizes a LIVE holder", () => {
    const wired = wire(NO_BAND_PROMPTS);
    expect(wired.reads.takeable({ ...holding(), alive: true })).toBe(false);
  });

  it("authorizes an unreadable record, and a bare carrier with no record behind it", () => {
    const wired = wire(NO_BAND_PROMPTS);
    expect(wired.reads.takeable({ kind: "corrupt", locked: false })).toBe(true);
    expect(wired.reads.takeable({ kind: "corrupt", locked: true })).toBe(true);
    expect(wired.reads.takeable({ kind: "absent", locked: true })).toBe(true);
  });

  it("authorizes nothing on a tree with neither record nor carrier", () => {
    const wired = wire(NO_BAND_PROMPTS);
    expect(wired.reads.takeable({ kind: "absent", locked: false })).toBe(false);
  });

  it("counts a record that names all four cells of this dispatch", () => {
    const wired = wire(NO_BAND_PROMPTS);
    expect(wired.reads.namesThisRound(wired.frame, holding())).toBe(true);
  });

  it("does not count a record of another slug, phase, cycle or attempt", () => {
    const wired = wire(NO_BAND_PROMPTS);
    expect(wired.reads.namesThisRound(wired.frame, holding({ slug: "another-phase" }))).toBe(false);
    expect(wired.reads.namesThisRound(wired.frame, holding({ phase: "review" }))).toBe(false);
    expect(wired.reads.namesThisRound(wired.frame, holding({ cycle: 2 }))).toBe(false);
    expect(wired.reads.namesThisRound(wired.frame, holding({ attempt: 2 }))).toBe(false);
  });

  it("asks identity alone — liveness is not its question — and counts nothing without a record", () => {
    const wired = wire(NO_BAND_PROMPTS);
    // The counter's cell reads the four identity cells; whether the holder is alive is the
    // authorizing read's answer, and folding it in here would make two questions one.
    expect(wired.reads.namesThisRound(wired.frame, { ...holding(), alive: true })).toBe(true);
    expect(wired.reads.namesThisRound(wired.frame, { kind: "absent", locked: true })).toBe(false);
    expect(wired.reads.namesThisRound(wired.frame, { kind: "corrupt", locked: true })).toBe(false);
  });
});

/** The takeover's reopen leg reads the LEDGER's pending-fix route, never the drift-overridden
 *  phase: a drifted pending fix authorizes the reopen while a drifted exit-side line asks for
 *  none. Both arms drive the production `AdvanceReads#reopenRequested` over a real ledger and
 *  real document bytes — a stub of the read would pin neither cell. */
describe("the reopen's pending-fix read", () => {
  it("authorizes a drifted pending fix, and not a drifted exit-side line", () => {
    const wired = wire(NO_BAND_PROMPTS);
    const exitSide = { ...wired.frame, type: "plan" as const, key: "plan", doc: PLAN_REL };
    const pendingFix = {
      ...wired.frame,
      type: "phase-spec" as const,
      key: "phase-spec",
      doc: SPEC_REL,
    };
    // The fixture's two review rounds both bound the bytes they reviewed; neither line moved
    // yet, so no reopen asks at all.
    expect(wired.reads.reopenRequested(exitSide)).toBe(false);
    expect(wired.reads.reopenRequested(pendingFix)).toBe(false);
    // The phase-spec review now carries a finding, so its ledger route is the pending fix hop
    // that drift reopens onto `review` — not yet drifted, so the route is still `fix`.
    wired.workspace.writeJson("phase-spec-review-1.json", {
      findings: [{ severity: "warn", summary: "a warn" }],
    });
    expect(wired.lines.routeOf(pendingFix.key, pendingFix.type, pendingFix.doc)?.kind).toBe("fix");
    expect(wired.reads.reopenRequested(pendingFix)).toBe(false);
    // Drift on the pending fix: the route flips to `review`, and the takeover leg still reads
    // the ledger-only pending fix beneath it and authorizes the reopen.
    const specText = readFileSync(path.join(wired.repo, SPEC_REL), "utf8");
    writeFileSync(path.join(wired.repo, SPEC_REL), `${specText}\nbackfill in round\n`, "utf8");
    expect(wired.lines.routeOf(pendingFix.key, pendingFix.type, pendingFix.doc)).toEqual({
      kind: "review",
    });
    expect(wired.lines.phaseOf(pendingFix.key, pendingFix.type, pendingFix.doc)).toBe("review");
    expect(wired.reads.reopenRequested(pendingFix)).toBe(true);
    // Drift on the exit-side plan line: the line reopens at `review`, but no pending fix sits
    // under the drift, so the takeover leg answers false.
    const planText = readFileSync(path.join(wired.repo, PLAN_REL), "utf8");
    writeFileSync(path.join(wired.repo, PLAN_REL), `${planText}\nbackfill after closure\n`, "utf8");
    expect(wired.lines.reopenedAt(exitSide.key, exitSide.type, exitSide.doc)).toBe(true);
    // The exit-side line holds no active ledger hop; the hop's drift reopen is a pipeline
    // reading, and the takeover leg asks only for a pending fix beneath the drift.
    expect(wired.lines.routeOf(exitSide.key, exitSide.type, exitSide.doc)).toBeNull();
    expect(wired.reads.reopenRequested(exitSide)).toBe(false);
  }, 120_000);
});

describe("the skill-ref station's sentence", () => {
  /** The template, read from its own home — every expectation below is derived from this value,
   *  so no arm types a second copy of the sentence. */
  const templateOf = (wired: Wired): string =>
    new Words({ clock: wired.env.process.clock }).refusalWords().skillRef;

  it("is the word table's template, handed over by the composition root", () => {
    const wired = wire(new PromptBandsRenderer());
    const template = templateOf(wired);
    // One fill point, and one wiring: `Boot#wordingOf` is the `StationWording` construction
    // site, so a copy-paste onto a sibling cell (seven same-typed strings) reds here.
    expect(template).toContain("{keys}");
    expect(Boot.wordingOf(wired.env.process.clock, translate).skillRef).toBe(template);
  });

  it("refuses a key no install row owns — the template really filled, the key named", async () => {
    const unresolvedKey = "superpowers:brainstorming";
    const wired = wire(new PromptBandsRenderer(), "claude", undefined, () => [
      ...REF_KEYS,
      unresolvedKey,
    ]);
    const outcome = await wired.lifecycle.advance(wired.frame);
    expect(outcome.kind).toBe("blocked");
    if (outcome.kind !== "blocked") return;
    expect(outcome.leg).toBe("structure");
    if (outcome.leg !== "structure") return;
    expect(outcome.verdict.gate).toBe("skill-ref");
    // The conclusion is the template with its one fill point FILLED: the literal `{keys}`
    // survives nowhere, and the sentence is neither the template nor the station's own name.
    const template = templateOf(wired);
    const detail = outcome.verdict.record?.detail ?? "";
    expect(detail).toBe(template.replace("{keys}", unresolvedKey));
    expect(detail).not.toContain("{keys}");
    expect(detail).not.toBe(template);
    // A station refusal is pre-dispatch: no child, no record, no booked round.
    expect(wired.runner.spawns).toBe(0);
    expect(existsSync(path.join(wired.env.workspace.at(SLUG).path, InFlight.FILE))).toBe(false);
  }, 120_000);

  it("puts no skill-ref row on a tree whose every key resolves — the paired half", () => {
    const wired = wire(new PromptBandsRenderer());
    // The shipped list resolves in full, so the arm above is red only because one injected key
    // does not — this half pins the branch's own condition, not its absence by luck.
    expect(PluginRoster.unresolved(REF_KEYS)).toEqual([]);
    const context = wired.reads.preflight(wired.frame, { kind: "absent", locked: false });
    const stations = (context.rows ?? []).map((row) => row.station);
    expect(stations).not.toContain("skill-ref");
  });
});

/** The round's own-bytes read and the two document readings beside it — all three answer off
 *  the baseline snapshot against the current document body, never off git. */
describe("the snapshot-based document reads", () => {
  const BEFORE = "line one\nline two\nline three\n";
  const AFTER = "line one\nline TWO\nline three\nline four\n";
  const EXPECTED_GROWTH = {
    kind: "range" as const,
    added: 2,
    removed: 1,
    changedLines: [2, 4],
  };

  const readingsOf = async (wired: Wired, frame: FrameFacts, base: string) => ({
    growth: await wired.reads.docGrowthOf(frame, base),
    revisions: await wired.reads.docRevisionsOf(frame, base),
    touched: await wired.reads.touchedDoc(frame, base),
  });

  it("measures an untracked document and answers the same bytes as a tracked one (A1 · A2)", async () => {
    const tracked = wire(new PromptBandsRenderer());
    const baseName = stageSnapshot(tracked, tracked.frame, BEFORE);
    repoWrite(tracked.repo, SPEC_REL, AFTER);
    const trackedReadings = await readingsOf(tracked, tracked.frame, baseName);
    expect(trackedReadings).toEqual({
      growth: EXPECTED_GROWTH,
      revisions: { kind: "revisions", path: SPEC_REL, base: BEFORE, head: AFTER },
      touched: true,
    });

    const ignored = wire(new PromptBandsRenderer());
    spawnSync("git", ["-C", ignored.repo, "rm", "--cached", "-q", SPEC_REL], {
      encoding: "utf8",
    });
    repoWrite(ignored.repo, ".gitignore", `.kairos\n${SPEC_REL}\n`);
    const ignoredBase = stageSnapshot(ignored, ignored.frame, BEFORE);
    repoWrite(ignored.repo, SPEC_REL, AFTER);
    const ignoredReadings = await readingsOf(ignored, ignored.frame, ignoredBase);
    expect(ignoredReadings).toEqual(trackedReadings);
  }, 120_000);

  it("names the snapshot from frame identity alone, never from the bound document", () => {
    const wired = wire(new PromptBandsRenderer());
    const name = wired.reads.snapshotNameOf(wired.frame);
    expect(name).toBe("tasks-1-implement-1.base.md");
    expect(wired.reads.snapshotNameOf({ ...wired.frame, doc: null })).toBe(name);
    expect(wired.reads.snapshotNameOf({ ...wired.frame, attempt: 2 })).toBe(
      "tasks-1-implement-1-a2.base.md",
    );
  }, 120_000);

  it("projects the snapshot body, and keeps the coordinate when the document cannot be read", () => {
    const wired = wire(new PromptBandsRenderer());
    const withHead = `---\ntitle: x\n---\n\nbody\n## Change history\n| v1 |\n`;
    repoWrite(wired.repo, SPEC_REL, withHead);
    expect(wired.reads.snapshotOf(wired.frame)).toEqual({
      name: "tasks-1-implement-1.base.md",
      text: docBodyOf(withHead),
    });
    expect(wired.reads.snapshotOf({ ...wired.frame, doc: null })).toEqual({ kind: "absent" });
    const missing = { ...wired.frame, doc: "docs/kairos/specs/missing.md" as RepoPath };
    expect(wired.reads.snapshotOf(missing)).toEqual({
      name: "tasks-1-implement-1.base.md",
      text: null,
    });
  }, 120_000);

  it("orders the four states: absent snapshot, unreadable snapshot, deleted current, unreadable current", async () => {
    const wired = wire(new PromptBandsRenderer());
    const missingSnapshot = wired.reads.snapshotNameOf(wired.frame);
    expect(await wired.reads.docGrowthOf(wired.frame, missingSnapshot)).toEqual({ kind: "absent" });
    expect(await wired.reads.docRevisionsOf(wired.frame, missingSnapshot)).toEqual({
      kind: "absent",
    });
    expect(await wired.reads.touchedDoc(wired.frame, missingSnapshot)).toBeNull();

    wired.workspace.ensure();
    mkdirSync(path.join(wired.workspace.path, missingSnapshot), { recursive: true });
    expect(await wired.reads.docGrowthOf(wired.frame, missingSnapshot)).toEqual({
      kind: "unreadable",
    });
    expect(await wired.reads.docRevisionsOf(wired.frame, missingSnapshot)).toEqual({
      kind: "unreadable",
    });
    expect(await wired.reads.touchedDoc(wired.frame, missingSnapshot)).toBeNull();

    const deleted = wire(new PromptBandsRenderer());
    const deletedBase = stageSnapshot(deleted, deleted.frame, BEFORE);
    rmSync(path.join(deleted.repo, SPEC_REL));
    expect(await deleted.reads.docGrowthOf(deleted.frame, deletedBase)).toEqual({
      kind: "range",
      added: 0,
      removed: 3,
      changedLines: [1],
    });
    expect(await deleted.reads.docRevisionsOf(deleted.frame, deletedBase)).toEqual({
      kind: "revisions",
      path: SPEC_REL,
      base: BEFORE,
      head: "",
    });
    expect(await deleted.reads.touchedDoc(deleted.frame, deletedBase)).toBe(true);

    const unreadable = wire(new PromptBandsRenderer());
    const unreadableBase = stageSnapshot(unreadable, unreadable.frame, BEFORE);
    rmSync(path.join(unreadable.repo, SPEC_REL));
    mkdirSync(path.join(unreadable.repo, SPEC_REL));
    expect(await unreadable.reads.docGrowthOf(unreadable.frame, unreadableBase)).toEqual({
      kind: "unreadable",
    });
    expect(await unreadable.reads.docRevisionsOf(unreadable.frame, unreadableBase)).toEqual({
      kind: "unreadable",
    });
    expect(await unreadable.reads.touchedDoc(unreadable.frame, unreadableBase)).toBeNull();

    expect(await wired.reads.docGrowthOf({ ...wired.frame, doc: null }, missingSnapshot)).toEqual({
      kind: "absent",
    });
    expect(await wired.reads.touchedDoc(wired.frame, null)).toBeNull();
  }, 120_000);
});

/** The round log's tail read — the ONE read a stopped round is explained by. Every arm drives
 *  the production `AdvanceReads#logTailOf` over a file the fixture really wrote, so both limits
 *  and both answer states are the shipped ones. */
describe("the round log's tail read", () => {
  /** The UTF-8 length of one text, as the read measures it. */
  const bytesOf = (text: string): number => Buffer.byteLength(text, "utf8");

  it("keeps the LAST twenty lines — the line ceiling binds before the byte one", () => {
    const wired = wire(new PromptBandsRenderer());
    const lines = Array.from({ length: 25 }, (_unused, index) => `line-${index}`);
    const tail = wired.reads.logTailOf(logged(wired, `${lines.join("\n")}\n`));
    expect(tail.kind).toBe("tail");
    if (tail.kind !== "tail") return;
    expect(tail.lines).toHaveLength(20);
    expect(tail.lines[0]).toBe("line-5");
    expect(tail.lines[19]).toBe("line-24");
  }, 120_000);

  it("stops at the byte ceiling from the END, dropping the oldest whole lines", () => {
    const wired = wire(new PromptBandsRenderer());
    const row = "x".repeat(2000);
    const tail = wired.reads.logTailOf(logged(wired, [row, row, row].join("\n")));
    expect(tail.kind).toBe("tail");
    if (tail.kind !== "tail") return;
    // 2000 + 1 + 2000 fits in 4096; a third line would not.
    expect(tail.lines).toHaveLength(2);
    expect(bytesOf(tail.lines.join("\n"))).toBeLessThanOrEqual(4096);
  }, 120_000);

  it("keeps the HEAD of a line longer than the whole ceiling — a prefix, never a tail cut", () => {
    const wired = wire(new PromptBandsRenderer());
    const line = `head-${"y".repeat(5000)}`;
    const tail = wired.reads.logTailOf(logged(wired, line));
    expect(tail.kind).toBe("tail");
    if (tail.kind !== "tail") return;
    expect(tail.lines).toHaveLength(1);
    const [kept] = tail.lines;
    expect(kept?.length).toBe(4096);
    // The answer is the original line's PREFIX: a tail reading would end where the line ends.
    expect(line.startsWith(kept ?? "")).toBe(true);
    expect(line.endsWith(kept ?? "")).toBe(false);
  }, 120_000);

  it("cuts a multi-byte line on a code-point boundary, and never inside a character", () => {
    const wired = wire(new PromptBandsRenderer());
    // 2000 three-byte characters: the ceiling lands mid-character unless the cut is pulled back.
    const line = "字".repeat(2000);
    const tail = wired.reads.logTailOf(logged(wired, line));
    expect(tail.kind).toBe("tail");
    if (tail.kind !== "tail") return;
    const [kept] = tail.lines;
    expect(kept).toBe("字".repeat(1365));
    expect(bytesOf(kept ?? "")).toBeLessThanOrEqual(4096);
    // A split code point would decode as the replacement character.
    expect(kept).not.toContain("\ufffd");
  }, 120_000);

  it("keeps blank lines as blank lines — a log of nothing but newlines still reads", () => {
    const wired = wire(new PromptBandsRenderer());
    const tail = wired.reads.logTailOf(logged(wired, "\n\n\n"));
    expect(tail.kind).toBe("tail");
    if (tail.kind !== "tail") return;
    // Three lines the newlines close — an empty list would be the "held nothing" fact.
    expect(tail.lines.length).toBeGreaterThan(0);
    expect(tail.lines).toEqual(["", "", ""]);
    // An interior blank line survives the same way.
    const spaced = wired.reads.logTailOf(logged(wired, "first\n\nlast\n"));
    expect(spaced).toEqual({ kind: "tail", lines: ["first", "", "last"] });
  }, 120_000);

  it("answers the declared `unreadable` value for a coordinate that is not there", () => {
    const wired = wire(new PromptBandsRenderer());
    // Zero bytes on disk is a READ (both ceilings agree on nothing); the coordinate missing
    // entirely is the other fact, and it is never an empty line list.
    expect(wired.reads.logTailOf("logs/absent.log")).toEqual({ kind: "unreadable" });
    const empty = logged(wired, "");
    expect(wired.reads.logTailOf(empty)).toEqual({ kind: "tail", lines: [] });
  }, 120_000);
});

/** The ending's ONE sentence — the message both hard entries book and the bytes the capsule's
 *  `reason:` cell prints. Every arm drives the production read over the tail the production
 *  tail read answered, so the pair under test is the shipped chain, never a hand-built value. */
describe("the round's end note", () => {
  /** The note one log's ending earns, through the production tail read. */
  const noteOf = (wired: Wired, log: string): string =>
    wired.reads.endNoteOf({
      cause: "child-exit",
      logPath: log,
      logTail: wired.reads.logTailOf(log),
    });

  it("answers ONE sentence for both shapes of an empty tail — no lines and all-blank lines", () => {
    const wired = wire(new PromptBandsRenderer());
    // The two shapes are the same FACT (the tail read, and nothing to read in it), so the
    // sentence is divided by the answer's arm and not by what the log happened to contain.
    const empty = noteOf(wired, logged(wired, ""));
    const blank = noteOf(wired, logged(wired, "\n\n  \n"));
    expect(empty).toBe(AdvanceReads.END_NOTE_EMPTY);
    expect(blank).toBe(empty);
  }, 120_000);

  it("answers a DIFFERENT, non-empty sentence for a coordinate that could not be read", () => {
    const wired = wire(new PromptBandsRenderer());
    // A coordinate the record points at without guaranteeing it opens (`Child#openLog`'s
    // fail-open arm) is the second fact, never the first one's sentence.
    const missing = wired.reads.endNoteOf({
      cause: "spawn-failure",
      logPath: "logs/absent.log",
      logTail: wired.reads.logTailOf("logs/absent.log"),
    });
    expect(missing).toBe(AdvanceReads.END_NOTE_UNREADABLE);
    expect(missing).not.toBe(AdvanceReads.END_NOTE_EMPTY);
  }, 120_000);

  it("takes the last NON-BLANK line and cuts it to 200 characters, not bytes and not the line", () => {
    const wired = wire(new PromptBandsRenderer());
    // 5 KB on one line: the tail read keeps the line's head (4 KB of bytes), and the note cuts
    // THAT to 200 characters. A byte cut of 200 would answer a shorter prefix on any multi-byte
    // text, and the whole line is what the note exists to shorten.
    const line = `last-line-${"y".repeat(5000)}`;
    const note = noteOf(wired, logged(wired, `earlier\n${line}\n`));
    expect(note).toBe(line.slice(0, AdvanceReads.END_NOTE_CHARS));
    expect(note).toHaveLength(200);
    expect(note).not.toBe(line);
  }, 120_000);

  it("names the log's own last line even after the line ceiling dropped the earlier ones", () => {
    const wired = wire(new PromptBandsRenderer());
    const lines = Array.from({ length: 25 }, (_unused, index) => `line-${index}`);
    // The tail keeps the last twenty; the note is the log's END, never the oldest surviving row
    // and never a line the ceiling already dropped.
    const note = noteOf(wired, logged(wired, `${lines.join("\n")}\n`));
    expect(note).toBe("line-24");
    expect(note).not.toBe("line-0");
    expect(note).not.toBe("line-5");
  }, 120_000);
});

/** The target document's growth read and the text diff under it — the read both the record's
 *  `docGrowth` key and the `reach:` section derive from. */
describe("the document text diff and its projected growth", () => {
  it("matches the literal git-diff shape on projected-equal bodies (A6)", () => {
    const cases: readonly {
      readonly before: string;
      readonly after: string;
      readonly expected: { added: number; removed: number; changedLines: readonly number[] };
    }[] = [
      {
        before: "line one\nline two\nline three\n",
        after: "line one\nline TWO\nline three\nline four\n",
        expected: { added: 2, removed: 1, changedLines: [2, 4] },
      },
      {
        before: "a\nb\nc\n",
        after: "a\nc\n",
        expected: { added: 0, removed: 1, changedLines: [1] },
      },
      {
        before: "a\nb\nc\n",
        after: "b\nc\n",
        expected: { added: 0, removed: 1, changedLines: [1] },
      },
      {
        before: "a\nb\nc\n",
        after: "a\nb\n",
        expected: { added: 0, removed: 1, changedLines: [2] },
      },
      {
        before: "a\nb\nc\n",
        after: "a\nx\ny\nc\n",
        expected: { added: 2, removed: 1, changedLines: [2, 3] },
      },
      {
        before: "a\nb\nc\n",
        after: "x\na\nb\nc\n",
        expected: { added: 1, removed: 0, changedLines: [1] },
      },
      {
        before: "a\nb\n",
        after: "",
        expected: { added: 0, removed: 2, changedLines: [1] },
      },
      // Third cell (A6): a repeated line admits more than one valid alignment. A duplicated
      // list item can be read as added at its first or its last copy; this implementation's
      // alignment is the authority (the retired git-diff alignment, which named line 3, is
      // not), so the literal expectation pins the last copy at line 5.
      {
        before: "# Doc\n\n- item\n- item\n\nend\n",
        after: "# Doc\n\n- item\n- item\n- item\n\nend\n",
        expected: { added: 1, removed: 0, changedLines: [5] },
      },
      {
        before: "# Doc\n\n- item\n- item\n- item\n\nend\n",
        after: "# Doc\n\n- item\n- item\n\nend\n",
        expected: { added: 0, removed: 1, changedLines: [4] },
      },
    ];
    for (const fixture of cases) {
      // The fixture is its own projection, as the A6 arm requires.
      expect(docBodyOf(fixture.before)).toBe(fixture.before);
      expect(docBodyOf(fixture.after)).toBe(fixture.after);
      expect(docTextDiffOf(fixture.before, fixture.after)).toEqual(fixture.expected);
    }
  }, 120_000);

  it("reports +0/−0 when only the YAML head or the change-history register moves (A8)", async () => {
    const wired = wire(new PromptBandsRenderer());
    const before = [
      "---",
      "title: t",
      "---",
      "",
      "## Design",
      "",
      "alpha",
      "beta",
      "",
      "## Change history",
      "| v0.1 |",
    ].join("\n");
    const base = stageSnapshot(wired, wired.frame, docBodyOf(before));
    repoWrite(wired.repo, SPEC_REL, before.replace("title: t", "title: renamed"));
    expect(await wired.reads.docGrowthOf(wired.frame, base)).toEqual({
      kind: "range",
      added: 0,
      removed: 0,
      changedLines: [],
    });
    expect(await wired.reads.touchedDoc(wired.frame, base)).toBe(false);
    expect(await wired.reads.docRevisionsOf(wired.frame, base)).toEqual({
      kind: "revisions",
      path: SPEC_REL,
      base: docBodyOf(before),
      head: docBodyOf(before),
    });
    repoWrite(wired.repo, SPEC_REL, before.replace("| v0.1 |", "| v0.2 |"));
    expect(await wired.reads.docGrowthOf(wired.frame, base)).toEqual({
      kind: "range",
      added: 0,
      removed: 0,
      changedLines: [],
    });
  }, 120_000);

  it("maps body changes back to the current document's original 1-based lines (A8)", async () => {
    const wired = wire(new PromptBandsRenderer());
    const before = [
      "---",
      "title: t",
      "---",
      "",
      "## Design",
      "",
      "alpha",
      "beta",
      "",
      "## Change history",
      "| v0.1 |",
    ].join("\n");
    const base = stageSnapshot(wired, wired.frame, docBodyOf(before));
    repoWrite(wired.repo, SPEC_REL, before.replace("alpha", "gamma"));
    expect(await wired.reads.docGrowthOf(wired.frame, base)).toEqual({
      kind: "range",
      added: 1,
      removed: 1,
      changedLines: [7],
    });
  }, 120_000);

  it("projects a document whose body starts with `---` only once and keeps the line map", async () => {
    const wired = wire(new PromptBandsRenderer());
    const before = ["---", "title: t", "---", "---", "", "---", "alpha", "beta"].join("\n");
    const base = stageSnapshot(wired, wired.frame, docBodyOf(before));
    repoWrite(wired.repo, SPEC_REL, before.replace("beta", "BETA"));
    expect(await wired.reads.docGrowthOf(wired.frame, base)).toEqual({
      kind: "range",
      added: 1,
      removed: 1,
      changedLines: [8],
    });
  }, 120_000);

  it("maps a deleted body first line to the original line, never to line 0", async () => {
    const wired = wire(new PromptBandsRenderer());
    const before = "---\ntitle: t\n---\nalpha\nbeta\n";
    const base = stageSnapshot(wired, wired.frame, docBodyOf(before));
    repoWrite(wired.repo, SPEC_REL, "---\ntitle: t\n---\nbeta\n");
    expect(await wired.reads.docGrowthOf(wired.frame, base)).toEqual({
      kind: "range",
      added: 0,
      removed: 1,
      changedLines: [4],
    });
  }, 120_000);

  it("answers `absent` when the frame carries no document or no baseline", async () => {
    const wired = wire(new PromptBandsRenderer());
    expect(await wired.reads.docGrowthOf(wired.frame, null)).toEqual({ kind: "absent" });
    expect(await wired.reads.docGrowthOf({ ...wired.frame, doc: null }, "base-sha")).toEqual({
      kind: "absent",
    });
    expect(await wired.reads.docRevisionsOf({ ...wired.frame, doc: null }, "base-sha")).toEqual({
      kind: "absent",
    });
    expect(await wired.reads.docRevisionsOf(wired.frame, null)).toEqual({ kind: "absent" });
  }, 120_000);
});

describe("the document line's committed-without-report judgment on the production chain", () => {
  /** One doc-line fix booking over a fresh production fixture. The two arms differ only in
   *  whether the target document is tracked by git (`tracked`), and `move` decides whether the
   *  round edits its own document during the child's run. */
  const docFixOutcome = async (opts: { tracked: boolean; move: boolean }) => {
    const wired = wire(new PromptBandsRenderer(), "claude", undefined, undefined, []);
    const repo = wired.repo;
    if (!opts.tracked) {
      spawnSync("git", ["-C", repo, "rm", "--cached", "-q", SPEC_REL], { encoding: "utf8" });
      writeFileSync(path.join(repo, ".gitignore"), `.kairos\n${SPEC_REL}\n`, "utf8");
      spawnSync("git", ["-C", repo, "add", ".gitignore"], { encoding: "utf8" });
      spawnSync(
        "git",
        [
          "-C",
          repo,
          "-c",
          "user.name=reads",
          "-c",
          "user.email=reads@oscaner.dev",
          "commit",
          "-qm",
          "untrack the spec",
        ],
        { encoding: "utf8" },
      );
    }
    // The review that opened this fix cycle: a blocker finding recorded on the line, its
    // carrier and ruling sidecar on the workspace, and the document digest the line reviewed.
    const specNow = readFileSync(path.join(repo, SPEC_REL), "utf8");
    wired.workspace.writeJson("phase-spec-review-1.json", {
      findings: [{ severity: "blocker", lens: "correctness", summary: "a" }],
    });
    wired.workspace.writeText("phase-spec-review-1.c1.rulings.md", "# rulings\n");
    wired.ledger.recordDocReview("phase-spec", SPEC_REL, docBodyOf(specNow));
    wired.ledger.recordRound("phase-spec", {
      op: "review",
      cycle: 1,
      attempt: 1,
      verdict: { treeClean: true, targetAction: true },
      violations: [],
    });
    const fixFrame: FrameFacts = {
      ...wired.frame,
      type: "phase-spec",
      key: "phase-spec",
      command: "fix",
      phase: "fix",
      openPhase: "fix",
      round: 1,
      attempt: 1,
      doc: SPEC_REL,
      target: { type: "phase-spec", id: SPEC_REL },
      reviews: null,
    };
    wired.runner.onRun = () => {
      if (opts.move) {
        repoWrite(wired.repo, SPEC_REL, `${specNow}the round's own line.\n`);
      }
      wired.workspace.writeJson("phase-spec-fix-1.json", {
        status: "APPROVED",
        artifacts: {},
        dispositions: { a: { status: "fixed" } },
      });
    };
    const outcome = await wired.lifecycle.advance(fixFrame);
    if (outcome.kind !== "dispatch") {
      throw new Error(`expected a dispatch, got ${outcome.kind}`);
    }
    return { wired, outcome };
  };

  /** The booking readouts the two tracking fixtures must agree on by bytes. */
  const bookingOf = (outcome: Extract<AdvanceOutcome, { kind: "dispatch" }>) => ({
    capsule: outcome.capsule,
    face: outcome.face,
    verdict: outcome.result.round.verdict,
    violations: outcome.result.round.violations,
    docGrowth: outcome.result.round.docGrowth,
    route: outcome.result.route,
  });

  it("answers byte-for-byte the same booking for a tracked and an untracked document (A2)", async () => {
    const tracked = await docFixOutcome({ tracked: true, move: true });
    const untracked = await docFixOutcome({ tracked: false, move: true });
    for (const { outcome } of [tracked, untracked]) {
      // Shape ①: an empty log tail with the document's own text moved. The doc line never
      // reads commits: the fix dispositions still yield their soft observation, and the
      // zero-commit observation never appears on either side.
      expect(outcome.face.committedWithoutReport).toBe(true);
      expect(outcome.result.round.docGrowth).toEqual({ added: 1, removed: 0 });
      expect(outcome.face.doc).toEqual({ added: 1, removed: 0 });
      expect(outcome.result.round.verdict.targetAction).toBe(false);
      const soft = outcome.result.round.violations
        .filter((row) => row.grade === "soft")
        .map((row) => row.message);
      expect(soft).toContain(translate(FIX_LEGACY_INPUT));
      expect(soft).not.toContain(translate(FIX_ZERO_COMMITS));
    }
    expect(JSON.stringify(bookingOf(tracked.outcome))).toBe(
      JSON.stringify(bookingOf(untracked.outcome)),
    );
  }, 120_000);

  it("triggers both document-line silence shapes on both fixtures, text movement as one base (A4)", async () => {
    const cases = [
      { tracked: true, move: true },
      { tracked: false, move: true },
      { tracked: true, move: false },
      { tracked: false, move: false },
    ];
    for (const opts of cases) {
      const { outcome } = await docFixOutcome(opts);
      expect(
        outcome.face.committedWithoutReport,
        `tracked=${opts.tracked} moved=${opts.move}`,
      ).toBe(true);
      const soft = outcome.result.round.violations
        .filter((row) => row.grade === "soft")
        .map((row) => row.message);
      expect(soft).not.toContain(translate(FIX_ZERO_COMMITS));
    }
    // The moved and unmoved pair differ only in the document's own byte movement: shape ① is
    // the move while the tail is empty, shape ② is the unmoved text beside `fixed > 0`.
    const moved = await docFixOutcome({ tracked: true, move: true });
    const unmoved = await docFixOutcome({ tracked: true, move: false });
    expect(moved.outcome.result.round.docGrowth).toEqual({ added: 1, removed: 0 });
    expect(unmoved.outcome.result.round.docGrowth).toEqual({ added: 0, removed: 0 });
  }, 120_000);
});

/** The frozen task blocks — the target document's task ids whose task set a wave has CLOSED.
 *  Two readings, two questions: the ledger's HISTORICAL snapshot (`WaveLine#planTasks`) says
 *  WHETHER the wave closed, the wave row's own task ids say WHICH blocks that closure froze.
 *  The snapshot's content is the plan's whole task set at closure time, so reading it would
 *  freeze blocks the wave never covered. The derivation is FRAME-FREE: it takes the target's
 *  type, the judged document's bytes and the ledger's wave rows, and every arm here hands
 *  those three cells the way a caller does. */
describe("the frozen task blocks", () => {
  /** A plan carrying two task blocks — the appending-work shape a recomputed wave produces. */
  const TWO_TASKS = [
    "### Task 1: one",
    "",
    "#### Objective",
    "",
    "objective one",
    "",
    "### Task 11: eleven",
    "",
    "#### Objective",
    "",
    "objective eleven",
    "",
  ].join("\n");
  const TWO_TASKS_REL = "docs/kairos/plans/p9-two.md" as RepoPath;

  /** One document's current bytes, read here so the derivation itself reads no file. */
  const textOf = (wired: Wired, rel: string | null): string | null => {
    if (rel === null) return null;
    try {
      return readFileSync(path.join(wired.repo, rel), "utf8");
    } catch {
      return null;
    }
  };

  /** The derivation's three cells, handed in directly. */
  const frozenOf = (
    wired: Wired,
    type: FrameFacts["type"],
    doc: string | null,
  ): readonly number[] => frozenSetOf(type, textOf(wired, doc), wired.ledger.waveLines());

  /** The `plan`-typed frame one arm reads the producer face through — the SAME two cells a
   *  plan dispatch carries, so the hop is derived over the document under judgment. */
  const planFrame = (wired: Wired, doc: string): FrameFacts => ({
    ...wired.frame,
    type: "plan",
    doc,
    target: { type: "plan", id: doc },
  });

  it("freezes the closed wave's OWN tasks — never the snapshot's whole plan", () => {
    const wired = wire(new PromptBandsRenderer());
    repoWrite(wired.repo, TWO_TASKS_REL, TWO_TASKS);
    // The wave covered task 1; the plan it closed over already carried task 11 too. The
    // snapshot therefore reads `[1, 11]`, and only the row's own `[1]` may freeze.
    wired.ledger.closeWave("tasks-1", [1, 11]);
    expect(frozenOf(wired, "plan", TWO_TASKS_REL)).toEqual([1]);
  }, 120_000);

  it("keeps a never-dispatched block unfrozen when the wave was recomputed to include it", () => {
    // The wave layer now reads `{1,11}` while the ledger has no such row: the appended block
    // was never dispatched, so §5.1's "still correctable by later knowledge" applies.
    const wired = wire(new PromptBandsRenderer());
    repoWrite(wired.repo, TWO_TASKS_REL, TWO_TASKS);
    wired.ledger.closeWave("tasks-1", [1]);
    expect(frozenOf(wired, "plan", TWO_TASKS_REL)).toEqual([1]);
  }, 120_000);

  it("answers no frozen block when the wave never closed — the two readings stay apart", () => {
    // Same plan shape, no `closeWave`: the snapshot reads null, so task 1 is open and a
    // rewrite is allowed. A gate reading the current closure state would flip the pair.
    const wired = wire(new PromptBandsRenderer());
    repoWrite(wired.repo, TWO_TASKS_REL, TWO_TASKS);
    expect(frozenOf(wired, "plan", TWO_TASKS_REL)).toEqual([]);
  }, 120_000);

  it("answers no frozen block off the document faces", () => {
    const wired = wire(new PromptBandsRenderer());
    expect(frozenOf(wired, "plan", null)).toEqual([]);
  }, 120_000);

  it("gates on the target TYPE, not on what the document happens to carry", () => {
    // A specification target may hold a plan full of task blocks and a closed wave all the
    // same: the set that target declares is empty, and it is empty because of the type. A
    // derivation that skipped this cell would answer `[1]` for every one of these.
    const wired = wire(new PromptBandsRenderer());
    repoWrite(wired.repo, TWO_TASKS_REL, TWO_TASKS);
    wired.ledger.closeWave("tasks-1", [1]);
    expect(frozenOf(wired, "plan", TWO_TASKS_REL)).toEqual([1]);
    for (const type of ["phase-spec", "standalone-spec", "charter", "wave", "branch"] as const) {
      expect(frozenOf(wired, type, TWO_TASKS_REL), `type ${type}`).toEqual([]);
    }
    // The same tree through the REAL assembly: a phase-spec frame — the spec document is the
    // judged one, and `plan:` names a plan this fixture's ledger closed a wave over — declares
    // the empty set, and the hop the instruction value is built from carries no cell. Today and
    // after this change the fixture answers empty here: the arm is the neighbour half, and it
    // states that the type gate holds on a document whose own bytes carry no task block.
    const specFrame: FrameFacts = { ...wired.frame, type: "phase-spec", doc: SPEC_REL };
    const context = wired.reads.preflight(specFrame, { kind: "absent", locked: false });
    expect(context.frozen).toEqual([]);
    // The hop the context carries is the producer's own value: read it through the producer's
    // typed face, because the gate's cell is deliberately `unknown` (it judges no hop shape).
    expect("frozen" in wired.reads.hopOf(specFrame)).toBe(false);
  }, 120_000);

  it("carries the set on the hop every producer hands out, and carries nothing when it is empty", () => {
    const wired = wire(new PromptBandsRenderer());
    repoWrite(wired.repo, TWO_TASKS_REL, TWO_TASKS);
    wired.ledger.closeWave("tasks-1", [1]);
    const carrying = wired.reads.hopOf(planFrame(wired, TWO_TASKS_REL));
    expect(carrying.frozen).toEqual([1]);
    // The pre-flight's gate cell is read OFF that same hop: one derivation feeds the declared
    // set and the instruction value, so the two cannot disagree about which blocks froze.
    const context = wired.reads.preflight(planFrame(wired, TWO_TASKS_REL), {
      kind: "absent",
      locked: false,
    });
    expect(context.frozen).toEqual([1]);
    expect(wired.reads.hopOf(planFrame(wired, TWO_TASKS_REL)).frozen).toEqual([1]);
    // An empty set travels as NO cell: the file reads nothing when the wave never closed (the
    // value side of "an empty set prints nothing").
    const open = wire(new PromptBandsRenderer());
    repoWrite(open.repo, TWO_TASKS_REL, TWO_TASKS);
    expect("frozen" in open.reads.hopOf(planFrame(open, TWO_TASKS_REL))).toBe(false);
  }, 120_000);
});

/** The route head's step — the ONE cell the dispatch boundary compares a request against.
 *  Every arm reads the PRODUCTION assembly (`AdvanceReads#preflight`), because the fold the
 *  cell carries (`branch-review → review`) has exactly one home and a double would move it. */
describe("the route head's step", () => {
  const headOf = (wired: Wired, pipeline: FrameFacts["pipeline"]): unknown =>
    wired.reads.preflight({ ...wired.frame, pipeline }, { kind: "absent", locked: false }).route;

  /** The hop the assembly reads the cell off — the same object `AdvanceReads#preflight` folds,
   *  so an arm can state WHY the cell is null (no step, versus no read at all). */
  const hopOf = (wired: Wired) => wired.reads.hopOf(wired.frame);

  /** Walk the frontier to the branch face: the two document faces reviewed the bytes they hold
   *  (a readable carrier each, or the closure cannot be judged) and the plan's only wave closed
   *  over its task set, so the wave's closure hands the line to the branch review. */
  const walkToTheBranch = (wired: Wired): void => {
    for (const line of ["phase-spec", "plan"] as const) {
      const rel = line === "plan" ? PLAN_REL : SPEC_REL;
      wired.ledger.recordRound(line, { op: "review", cycle: 1 });
      wired.ledger.recordDocReview(
        line,
        rel,
        docBodyOf(readFileSync(path.join(wired.repo, rel), "utf8")),
      );
      wired.workspace.writeJson(`${line}-review-1.json`, { findings: [] });
    }
    wired.ledger.recordRound("tasks-1", { op: "implement", cycle: 1 });
    wired.ledger.recordRound("tasks-1", { op: "review", cycle: 1 });
    wired.workspace.writeJson("tasks-1-review-1.json", { findings: [] });
    wired.ledger.closeWave("tasks-1", [1]);
  };

  it("folds the head's verb at the tree's one fold, so the branch review reads as a review", () => {
    const wired = wire(new PromptBandsRenderer());
    walkToTheBranch(wired);
    // The head names `branch-review` — the branch face's open review hop — and the cell carries
    // `review`, the op that word folds onto. A cell that kept the head's own word would refuse
    // every `review --type branch` request as out of turn.
    expect(headOf(wired, wired.frame.pipeline)).toEqual({ op: "review", type: "branch" });
  }, 120_000);

  it("reads the step off the hop, and answers nothing when the head names none", () => {
    const wired = wire(new PromptBandsRenderer());
    const pipeline = {
      specType: "phase-spec" as const,
      specPath: SPEC_REL,
      planPath: PLAN_REL,
      graph: TaskGraph.parse(PLAN_TEXT, translate),
    };
    // The fixture's own tree: both document faces are closed and the wave face was never
    // entered, so the head is the plan's face-to-face handoff — NO step. A null cell is not an
    // empty word: the boundary has nothing to compare, so it refuses nothing.
    expect(headOf(wired, pipeline)).toBeNull();
    // One implement round later the wave face IS entered and owes its review: the head names
    // that step, on the wave's own target type.
    wired.ledger.recordRound("tasks-1", { op: "implement", cycle: 1 });
    wired.workspace.writeJson("tasks-1-implement-1.json", { status: "APPROVED" });
    expect(headOf(wired, pipeline)).toEqual({ op: "review", type: "wave" });
  }, 120_000);

  it("answers nothing on a closed line — the closure names no step", () => {
    const wired = wire(new PromptBandsRenderer());
    walkToTheBranch(wired);
    // The branch line's own review judged the bytes it holds and the run is EXHAUSTED: the
    // frontier stands on the branch face WITH a target and reports the closure as the hand-off
    // row that line names (`cdd-close`), so the head names no step. A `frontierOf` that handed a
    // hop off this closure would make the arm red — and would refuse the program's own last
    // dispatch at the boundary, green everywhere else.
    wired.ledger.recordRound("branch", { op: "review", cycle: 1 });
    wired.workspace.writeJson("branch-review-1.json", { findings: [] });
    const hop = hopOf(wired);
    expect(hop.target).not.toBeNull();
    expect(hop.route).toEqual({
      kind: "handoff",
      entry: { kind: "ref", ref: "kairos:cdd-close" },
    });
    expect(hop.hop).toBeNull();
    expect(headOf(wired, wired.frame.pipeline)).toBeNull();
  }, 120_000);

  it("answers nothing on a BLOCKED line — a failure hands off, it names no step", () => {
    const wired = wire(new PromptBandsRenderer());
    // The wave's implement round is booked and approved, so its review is the step it owed…
    wired.ledger.recordRound("tasks-1", { op: "implement", cycle: 1 });
    wired.workspace.writeJson("tasks-1-implement-1.json", { status: "APPROVED" });
    // …and that review concluded BLOCKED, so the count table answers NO route
    // (`NextRoutes.routeOf`'s failure branch), the line holds no hop, and the frontier falls back
    // to the wave face's own exit row. The assembly always reports a route, so this is the
    // failure face as the tree renders it: the cell is null because no step is named.
    wired.ledger.recordRound("tasks-1", { op: "review", cycle: 1 });
    wired.workspace.writeJson("tasks-1-review-1.json", { findings: [], status: "BLOCKED" });
    const hop = hopOf(wired);
    expect(hop.route?.kind).toBe("handoff");
    expect(hop.hop).toBeNull();
    expect(headOf(wired, wired.frame.pipeline)).toBeNull();
  }, 120_000);

  it("admits the step it assembled, and refuses the request beside it — the production pair", async () => {
    const wired = wire(new PromptBandsRenderer());
    // The wave's implement round is booked and approved, so the head names the wave review.
    wired.ledger.recordRound("tasks-1", { op: "implement", cycle: 1 });
    wired.workspace.writeJson("tasks-1-implement-1.json", { status: "APPROVED" });
    const context = wired.reads.preflight(
      {
        ...wired.frame,
        command: "review",
        phase: "review",
        openPhase: "review",
        round: 2,
      },
      { kind: "absent", locked: false },
    );
    // Both halves are the production objects: the cell comes out of the ONE assembly and the
    // judgment out of the real dispatch boundary. The request IS the named step, so the row
    // admits it — the side a `route: null` double can never exercise.
    expect(context.route).toEqual({ op: "review", type: "wave" });
    expect((await wired.gate.vet(context)).ok).toBe(true);
    // One word off that pair — the same target, the other verb — and the same boundary refuses
    // it, with the word this row owns.
    const mirrored = await wired.gate.vet({ ...context, op: "implement" });
    expect(mirrored.ok).toBe(false);
    expect(mirrored.reason).toBe("not-your-turn");
  }, 120_000);

  it("prints the step its own refusal demands — the assembly, the judgment, the row", async () => {
    // The plan face has NOT been reviewed, so the frontier head names the plan's review while
    // the frame asks for the wave's implement round. ONE assembly hands the context over, the
    // real boundary refuses it, and the surface renders that same verdict — so this case IS
    // the acceptance sentence: the refusal and the step it demands in one output.
    const wired = wire(new PromptBandsRenderer(), "claude", undefined, undefined, ["phase-spec"]);
    const context = wired.reads.preflight(wired.frame, { kind: "absent", locked: false });
    // The gate carries the hop OPAQUELY — its segment may not name the advance segment's types,
    // type imports included — so this arm reads the cell back into the shape the assembly really
    // put there. A test sits outside that boundary and names it.
    const hop = context.nextHop as NextHop;
    // The head and the hop are ONE read: the head's verb is the hop's own step and its type is
    // the hop's target type — the pair the row compares and the value the row prints.
    expect(context.route).toEqual({ op: "review", type: "plan" });
    expect(hop.hop).toBe("review");
    expect(hop.target?.type).toBe("plan");
    const verdict = await wired.gate.vet(context);
    expect(verdict.ok).toBe(false);
    expect(verdict.gate).toBe("route");
    expect(verdict.next).toBe(hop);
    // The refusal's conclusion cell is the reason word — the new row never joins `details`,
    // whose first member the standing record and the board's `refused:` row print.
    expect(verdict.details).toBeUndefined();
    const renderer = new RouteRenderer(new Words({ clock: wired.env.process.clock }));
    const words = new Words({ clock: wired.env.process.clock });
    // The body keeps the row's own sentence, byte for byte.
    expect(renderer.refusalBody(verdict)).toBe(
      `${words.refusalRow("route")} · ${words.refusalReason("not-your-turn")}`,
    );
    // …and the row below it is the demanded step, the SAME value this hop renders on its own
    // (never a second spelling of it), one line, indented like every other detail row.
    const value = renderer.nextValue(hop) ?? "";
    expect(value).not.toBe("");
    expect(renderer.refusalDetails(verdict)).toEqual([`  ${words.capsuleLine("next")} ${value}`]);
  }, 120_000);
});

/** The `refs:` table — the five shape rules and the two bases, each pinned by a token the
 *  fixture's own document carries. */
describe("the refs table", () => {
  /** The engine slice file the fixture's document references — the SECOND base's target. */
  const ENGINE_REL = "packages/cdd-engine/src/run/advance/reads.ts";

  /** The one engine text both a slice-relative and a repo-root token are judged against. The
   *  private member is declared with its `#`, and the document spells it without one. */
  const ENGINE_TEXT = [
    "export interface LifecycleReads {}",
    "export class AdvanceReads {",
    "  #faceOf(): void {}",
    "  #endNoteOf(): void {}",
    "}",
    "",
  ].join("\n");

  /** The dispatch file the index-bracket token names. Its text holds the symbol the token spells
   *  OUTSIDE the brackets and deliberately not the word inside them, so a reader that judged the
   *  bracket's content would call the token unresolved. */
  const HANDOFF_REL = "packages/cdd-engine/src/run/dispatch/handoff.ts";
  const HANDOFF_TEXT = [
    "export const PLANE_CONCLUSION: Record<string, string> = {};",
    "export const PLANE_WORDS: Record<string, string> = {};",
    "",
  ].join("\n");

  /** A document whose code spans exercise every rule: two resolved bases, a stripped call, a
   *  stripped index, a segment that strips to nothing, a dotted segment, a private member, and
   *  the two unresolved shapes. */
  const TOKENS = [
    "# spec",
    "",
    "`docs/kairos/specs/p9-design.md` — the judged document itself.",
    "`run/advance/reads.ts#LifecycleReads#endNoteOf` — the slice base.",
    "`docs/kairos/plans/p9.md` — the repository base.",
    "`packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#endNoteOf(end)` — call brackets off.",
    "`run/advance/reads.ts#AdvanceReads.endNoteOf` — dotted, both parts.",
    "`run/advance/reads.ts#AdvanceReads#faceOf` — a private member, spelled without its `#`.",
    "`run/dispatch/handoff.ts#PLANE_CONCLUSION[plane]` — index brackets off, the word inside not judged.",
    "`docs/kairos/specs/p9-design.md#(x)` — strips to nothing, so the segment takes no part.",
    "`docs/kairos/gone.md` — a file that is not there.",
    "`run/advance/ghost.ts#Ghost` — a file that is not there, with a member.",
    "`end.cause` and `progress.json` are not references at all.",
    "",
  ].join("\n");

  /** One wired fixture holding the engine slice files and the token document. */
  const wiredTokens = (): Wired => {
    const wired = wire(new PromptBandsRenderer());
    repoWrite(wired.repo, ENGINE_REL, ENGINE_TEXT);
    repoWrite(wired.repo, HANDOFF_REL, HANDOFF_TEXT);
    repoWrite(wired.repo, SPEC_REL, TOKENS);
    return wired;
  };

  it("judges every rule of the shape and names each unresolved token with its host line", () => {
    const wired = wiredTokens();
    // Eight resolved (lines 3–10), two unresolved (lines 11 and 12). The member access and the
    // bare file name on line 13 enter neither side: a table counts references, not dotted words.
    expect(wired.reads.refsOf(wired.frame)).toBe(
      "refs: 8 resolved · 2 unresolved — docs/kairos/gone.md (line 11); run/advance/ghost.ts#Ghost (line 12)",
    );
    // The two bracket arms, pinned as a group: the index bracket is stripped like the call
    // bracket (the word INSIDE it, `plane`, is nowhere in that file), and a segment that strips
    // to nothing takes no part in the judgment at all.
    const table = wired.reads.refsOf(wired.frame);
    expect(table).not.toContain("PLANE_CONCLUSION");
    expect(table).not.toContain("#(x)");
  }, 120_000);

  it("counts a document with nothing stale as `N resolved · 0 unresolved`", () => {
    const wired = wire(new PromptBandsRenderer());
    repoWrite(
      wired.repo,
      SPEC_REL,
      "# spec\n\n`docs/kairos/plans/p9.md`\n`docs/kairos/specs/p9-design.md`\n",
    );
    expect(wired.reads.refsOf(wired.frame)).toBe("refs: 2 resolved · 0 unresolved");
  }, 120_000);

  it("scans the document this round JUDGES, not the plan its brief renders", () => {
    const wired = wiredTokens();
    // The frame carries BOTH: the stale token lives in `doc` (the spec), while the plan text —
    // what the brief is rendered from on a spec round — is clean. The table therefore lists the
    // spec's token, which is the pair that proves which document the read scans.
    expect(wired.frame.planText).not.toContain("docs/kairos/gone.md");
    expect(wired.reads.refsOf(wired.frame)).toContain("docs/kairos/gone.md (line 11)");
    // The wave side of the same pair: the plan IS the judged document, so its own token is the
    // table's subject.
    repoWrite(
      wired.repo,
      PLAN_REL,
      PLAN_TEXT.replace("- the fixture", "- see `docs/kairos/gone.md`"),
    );
    const planFrame = { ...wired.frame, doc: PLAN_REL };
    expect(wired.reads.refsOf(planFrame)).toBe(
      "refs: 0 resolved · 1 unresolved — docs/kairos/gone.md (line 11)",
    );
  }, 120_000);

  it("answers no table for a round with no target document", () => {
    const wired = wire(new PromptBandsRenderer());
    expect(wired.reads.refsOf({ ...wired.frame, doc: null })).toBe("");
  }, 120_000);

  it("asks the range read twice per wave round, from the two DIFFERENT left ends", async () => {
    // One mechanism, two consumers: the brief's `reach:` measures from the last recorded
    // round's snapshot, the booking's `docGrowth` from this round's own snapshot. Sharing the
    // read is not sharing the call — the two ranges are different questions about one document.
    const wired = wire(new PromptBandsRenderer());
    wired.ledger.recordRound("tasks-1", {
      op: "review",
      cycle: 1,
      attempt: 1,
      verdict: { treeClean: true, targetAction: true },
      violations: [],
    });
    stageSnapshot(
      wired,
      { ...wired.frame, phase: "review", round: 1, attempt: 1 },
      docBodyOf("before\n"),
    );
    stageSnapshot(wired, wired.frame, docBodyOf("after\n"));
    const bases: (string | null)[] = [];
    const original = wired.reads.docGrowthOf.bind(wired.reads);
    wired.reads.docGrowthOf = async (frame, base) => {
      bases.push(base);
      return original(frame, base);
    };
    await wired.reads.brief({ ...wired.frame, round: 2 });
    await wired.reads.docGrowthOf(wired.frame, wired.reads.snapshotNameOf(wired.frame));
    expect(bases).toEqual(["tasks-1-review-1.base.md", "tasks-1-implement-1.base.md"]);
  }, 120_000);
});

/** The brief's three material sections — `refs:` → `reach:` → `hot:`, appended at the render's
 *  end, each its own paragraph. Every arm reads a REAL `AdvanceReads#brief` over a staged
 *  repository, so the chain under test is the shipped one (range read included). */
describe("the brief's material sections", () => {
  /** One line appended to the fixture's spec, on the REPO basis — the document the read scans. */
  const appendTo = (wired: Wired, text: string): void => {
    const current = readFileSync(path.join(wired.repo, SPEC_REL), "utf8");
    repoWrite(wired.repo, SPEC_REL, `${current}${text}\n`);
  };

  /** `rounds` review records on `line` (this wave line unless named), each carrier carrying one
   *  finding on `section`. */
  const seedReviews = (
    wired: Wired,
    rounds: readonly number[],
    section: string,
    line = "tasks-1",
  ): void => {
    for (const cycle of rounds) {
      wired.workspace.writeJson(`${line}-review-${cycle}.json`, {
        findings: [
          {
            severity: "warn",
            lens: "correctness",
            summary: `again on ${section}`,
            section,
            line: 12,
          },
        ],
      });
      wired.ledger.recordRound(line, {
        op: "review",
        cycle,
        attempt: 1,
        dispatchBase: "sha",
        verdict: { treeClean: true, targetAction: true },
        violations: [],
      });
    }
  };

  /** One committed mention of the fixture's plan token, on its own line. */
  const MENTION = "`docs/kairos/plans/p9.md` — mention";

  /** `count` mentions present BEFORE the measured round, then one mention the round itself
   *  changed — the document whose mention list the cap bounds. The previous round's snapshot
   *  holds the seeded mentions, so exactly one line falls in the range. */
  const boundedMentions = async (count: number): Promise<Wired> => {
    const wired = wire(new PromptBandsRenderer());
    const seeded = Array.from({ length: count }, (_unused, index) => `${MENTION} ${index + 1}.`);
    appendTo(wired, `\n${seeded.join("\n")}`);
    const baseline = readFileSync(path.join(wired.repo, SPEC_REL), "utf8");
    appendTo(wired, `\n${MENTION} changed by this round.`);
    const recordFrame: FrameFacts = { ...wired.frame, phase: "review", round: 1, attempt: 1 };
    stageSnapshot(wired, recordFrame, docBodyOf(baseline));
    wired.ledger.recordRound("tasks-1", {
      op: "review",
      cycle: 1,
      attempt: 1,
      verdict: { treeClean: true, targetAction: true },
      violations: [],
    });
    return wired;
  };

  it("appends refs → reach → hot at the render's end, and prints no Notes heading", async () => {
    const wired = wire(new PromptBandsRenderer());
    // The document first gains an OLD mention of the token, captured in the previous round's
    // snapshot: that mention is what "still mentioned elsewhere" means.
    appendTo(wired, "\n`docs/kairos/plans/p9.md` — an older mention.");
    const baseline = readFileSync(path.join(wired.repo, SPEC_REL), "utf8");
    // Now the round's own edit: the same token on its own new line, and a stale one.
    appendTo(
      wired,
      "\n`docs/kairos/plans/p9.md` — a changed token.\n`docs/kairos/gone.md` — stale.",
    );
    seedReviews(wired, [1, 2, 3], "§3");
    // The last record before the dispatch carries the snapshot the reach section measures from.
    wired.ledger.recordRound("tasks-1", {
      op: "review",
      cycle: 4,
      attempt: 1,
      verdict: { treeClean: true, targetAction: true },
      violations: [],
    });
    stageSnapshot(
      wired,
      { ...wired.frame, phase: "review", round: 4, attempt: 1 },
      docBodyOf(baseline),
    );
    const landing = await wired.reads.brief({ ...wired.frame, round: 5 });
    // The older mention sits on line 12; lines 14 and 15 are the round's own edit.
    const refs = "refs: 1 resolved · 1 unresolved — docs/kairos/gone.md (line 15)";
    const reach = [
      "reach: you changed `docs/kairos/plans/p9.md`; these lines still mention it: 12",
      "reach: you changed `docs/kairos/gone.md`; these lines still mention it: (none)",
    ].join("\n");
    const hot = "hot: docs/kairos/specs/p9-design.md#§3 — 3 findings across 3 rounds · lines 12";
    expect(landing.refs).toBe(refs);
    expect(landing.reach).toBe(reach);
    expect(landing.hot).toBe(hot);
    // The WAVE side of the pair: all three materials land on a wave line, while the doc-line
    // case below states the other side — its refs table alone.
    // One paragraph each, in that order, after the renderer's own bytes — and no `## Notes`
    // heading anywhere, because the production path hands the renderer no notes at all.
    expect(landing.content.trimEnd().endsWith(`${refs}\n\n${reach}\n\n${hot}`)).toBe(true);
    expect(landing.content).toContain("## Constraints");
    expect(landing.content).not.toContain("## Notes");
    expect(landing.content.endsWith("\n")).toBe(true);
  }, 120_000);

  it("holds the refs table on a doc line and withholds the two wave-only materials", async () => {
    const wired = wire(new PromptBandsRenderer());
    // The judged document: one live reference and one stale one.
    repoWrite(
      wired.repo,
      SPEC_REL,
      "# spec\n\n`docs/kairos/plans/p9.md`\n`docs/kairos/gone.md` — stale.\n",
    );
    appendTo(wired, "\n`docs/kairos/plans/p9.md` — an older mention.");
    // BOTH wave materials are STAGED, so their absence below is the face's answer and not an
    // empty tree: three findings on one section (a `hot:` row would print) and a recorded
    // baseline the range cannot resolve (a `reach:` row would print).
    seedReviews(wired, [1, 2, 3], "§3");
    const docFrame: FrameFacts = {
      ...wired.frame,
      type: "phase-spec",
      command: "review",
      target: { type: "phase-spec", id: String(SPEC_REL) },
      round: 4,
    };
    const landing = await wired.reads.brief(docFrame);
    // The doc side of the wave pair: the table is the JUDGED document's own, and it is the
    // SAME answer the `--dry-run` row prints — a doc line lands no brief, so the forecast is
    // the only face its table reaches.
    expect(landing.refs).toBe(wired.reads.refsOf(docFrame));
    expect(landing.refs).toBe("refs: 1 resolved · 1 unresolved — docs/kairos/gone.md (line 4)");
    expect(landing.reach).toBeUndefined();
    expect(landing.hot).toBeUndefined();
    expect(landing.content.trimEnd().endsWith(landing.refs ?? "")).toBe(true);
    expect(landing.content).not.toContain("reach:");
    expect(landing.content).not.toContain("hot:");
  }, 120_000);

  it("drops the reach section when no earlier round carries a baseline", async () => {
    const wired = wire(new PromptBandsRenderer());
    const landing = await wired.reads.brief(wired.frame);
    // No baseline means no range: the section is ABSENT, not a paragraph about an absent range.
    expect(landing.reach).toBeUndefined();
    expect(landing.content).not.toContain("reach:");
  }, 120_000);

  it("measures both rounds against their own snapshots on one shared HEAD, reading no commits or sha (A9)", async () => {
    class CountingGit extends GitClient {
      readonly commitsBases: string[] = [];
      headCalls = 0;

      override async commitsSince(base: string | null): Promise<readonly never[]> {
        this.commitsBases.push(String(base));
        return [];
      }

      override async head(): Promise<string | null> {
        this.headCalls += 1;
        return null;
      }
    }
    const git = new CountingGit("/tmp");
    const wired = wire(new PromptBandsRenderer(), "claude", () => git);
    const baseline = "# spec\n\n`docs/kairos/plans/p9.md` — older mention\n";
    repoWrite(wired.repo, SPEC_REL, baseline);
    stageSnapshot(
      wired,
      { ...wired.frame, phase: "review", round: 1, attempt: 1 },
      docBodyOf(baseline),
    );
    wired.ledger.recordRound("tasks-1", {
      op: "review",
      cycle: 1,
      attempt: 1,
      verdict: { treeClean: true, targetAction: true },
      violations: [],
    });
    const state1 = `${baseline}\n\`docs/kairos/plans/p9.md\` — round one.\n`;
    repoWrite(wired.repo, SPEC_REL, state1);
    const roundTwo = await wired.reads.brief({ ...wired.frame, round: 2 });
    expect(roundTwo.reach).toBe(
      "reach: you changed `docs/kairos/plans/p9.md`; these lines still mention it: 3",
    );
    stageSnapshot(
      wired,
      { ...wired.frame, phase: "review", round: 2, attempt: 1 },
      docBodyOf(state1),
    );
    wired.ledger.recordRound("tasks-1", {
      op: "review",
      cycle: 2,
      attempt: 1,
      verdict: { treeClean: true, targetAction: true },
      violations: [],
    });
    const state2 = `${state1}\n\`docs/kairos/plans/p9.md\` — round two.\n`;
    repoWrite(wired.repo, SPEC_REL, state2);
    const roundThree = await wired.reads.brief({ ...wired.frame, round: 3 });
    expect(roundThree.reach).toBe(
      "reach: you changed `docs/kairos/plans/p9.md`; these lines still mention it: 3 · 5",
    );
    expect(git.commitsBases).toEqual([]);
    expect(git.headCalls).toBe(0);
  }, 120_000);

  it("orders same-cycle records by op (implement < review < fix) so a same-coordinate brief reaches its prior op (A9)", async () => {
    const wired = wire(new PromptBandsRenderer());
    const baseline = "# spec\n\n`docs/kairos/plans/p9.md` — older mention\n";
    repoWrite(wired.repo, SPEC_REL, baseline);
    // Both records sit at the SAME `(cycle, attempt)` = (1, 1): the old `(cycle, attempt)` key
    // could not order them, so a brief at that coordinate saw no baseline and printed no reach.
    stageSnapshot(
      wired,
      { ...wired.frame, phase: "implement", round: 1, attempt: 1 },
      docBodyOf(baseline),
    );
    wired.ledger.recordRound("tasks-1", {
      op: "implement",
      cycle: 1,
      attempt: 1,
      verdict: { treeClean: true, targetAction: true },
      violations: [],
    });
    const afterImplement = `${baseline}\n\`docs/kairos/plans/p9.md\` — implement round.\n`;
    repoWrite(wired.repo, SPEC_REL, afterImplement);
    const reviewBrief = await wired.reads.brief({
      ...wired.frame,
      phase: "review",
      round: 1,
      attempt: 1,
    });
    expect(reviewBrief.reach).toBe(
      "reach: you changed `docs/kairos/plans/p9.md`; these lines still mention it: 3",
    );
    // The review record leaves its own snapshot at the same coordinate; the fix brief then
    // reaches the REVIEW snapshot (the latest strictly before it), never the implement one.
    stageSnapshot(
      wired,
      { ...wired.frame, phase: "review", round: 1, attempt: 1 },
      docBodyOf(afterImplement),
    );
    wired.ledger.recordRound("tasks-1", {
      op: "review",
      cycle: 1,
      attempt: 1,
      verdict: { treeClean: true, targetAction: true },
      violations: [],
    });
    const afterReview = `${afterImplement}\n\`docs/kairos/plans/p9.md\` — review round.\n`;
    repoWrite(wired.repo, SPEC_REL, afterReview);
    const fixBrief = await wired.reads.brief({
      ...wired.frame,
      phase: "fix",
      round: 1,
      attempt: 1,
    });
    expect(fixBrief.reach).toBe(
      "reach: you changed `docs/kairos/plans/p9.md`; these lines still mention it: 3 · 5",
    );
  }, 120_000);

  it("measures from the round booked IMMEDIATELY before, and reads a missing snapshot as `absent`", async () => {
    const wired = wire(new PromptBandsRenderer());
    appendTo(wired, "\n`docs/kairos/plans/p9.md` — an older mention.");
    const baseline = readFileSync(path.join(wired.repo, SPEC_REL), "utf8");
    // Cycle 1 has a staged snapshot; cycle 2 — the round IMMEDIATELY before this brief — has
    // none, so the reach baseline is absent even though cycle 1's would have produced a range.
    stageSnapshot(
      wired,
      { ...wired.frame, phase: "review", round: 1, attempt: 1 },
      docBodyOf(baseline),
    );
    for (const cycle of [1, 2]) {
      wired.ledger.recordRound("tasks-1", {
        op: "review",
        cycle,
        attempt: 1,
        verdict: { treeClean: true, targetAction: true },
        violations: [],
      });
    }
    // This round's own edit IS a token change cycle 1's snapshot would report as reached.
    appendTo(wired, "\n`docs/kairos/plans/p9.md` — the round's own edit.");
    const landing = await wired.reads.brief({ ...wired.frame, round: 3 });
    // The left end is the immediately previous record's snapshot: its absence is no interval at
    // all, never a range measured from cycle 1's snapshot.
    expect(landing.reach).toBeUndefined();
    expect(landing.content).not.toContain("reach:");
  }, 120_000);

  it("bounds the mention list at twelve lines and names the total beyond it", async () => {
    // Thirteen other lines mention the token and one changed line carries it: the row prints its
    // first twelve and the total, so a long document cannot grow the line.
    const long = await boundedMentions(13);
    const capped = await long.reads.brief({ ...long.frame, round: 2 });
    expect(capped.reach).toBe(
      "reach: you changed `docs/kairos/plans/p9.md`; these lines still mention it: 12 · 13 · 14 · 15 · 16 · 17 · 18 · 19 · 20 · 21 · 22 · 23 · … · 13 total",
    );
    // The pair: twelve mentions fit, so the row carries them all and names no total.
    const short = await boundedMentions(12);
    const whole = await short.reads.brief({ ...short.frame, round: 2 });
    expect(whole.reach).toBe(
      "reach: you changed `docs/kairos/plans/p9.md`; these lines still mention it: 12 · 13 · 14 · 15 · 16 · 17 · 18 · 19 · 20 · 21 · 22 · 23",
    );
    expect(whole.reach).not.toContain("total");
  }, 120_000);

  it("speaks when the range cannot be read, and stays silent when the range changed no token", async () => {
    const wired = wire(new PromptBandsRenderer());
    // The previous round's snapshot exists but cannot be read: that range is unreadable, which
    // is a fact to PRINT — silence here was the shipped complaint this section exists for.
    wired.ledger.recordRound("tasks-1", {
      op: "review",
      cycle: 1,
      attempt: 1,
      verdict: { treeClean: true, targetAction: true },
      violations: [],
    });
    const unreadableName = wired.reads.snapshotNameOf({
      ...wired.frame,
      phase: "review",
      round: 1,
      attempt: 1,
    });
    wired.workspace.ensure();
    mkdirSync(path.join(wired.workspace.path, unreadableName), { recursive: true });
    const unreadable = await wired.reads.brief({ ...wired.frame, round: 2 });
    expect(unreadable.reach).toBe("reach: this round's change range cannot be read");
    // A readable range whose changed lines carry no token is NO change to report: the section
    // is absent, which is not the same answer as an empty mention list.
    const plain = wire(new PromptBandsRenderer());
    const baseline = readFileSync(path.join(plain.repo, SPEC_REL), "utf8");
    stageSnapshot(
      plain,
      { ...plain.frame, phase: "review", round: 1, attempt: 1 },
      docBodyOf(baseline),
    );
    plain.ledger.recordRound("tasks-1", {
      op: "review",
      cycle: 1,
      attempt: 1,
      verdict: { treeClean: true, targetAction: true },
      violations: [],
    });
    const text = readFileSync(path.join(plain.repo, SPEC_REL), "utf8");
    repoWrite(plain.repo, SPEC_REL, `${text}a sentence with no code span.\n`);
    const silent = await plain.reads.brief({ ...plain.frame, round: 2 });
    expect(silent.reach).toBeUndefined();
    expect(silent.content).not.toContain("reach:");
  }, 120_000);

  it("prints a hot row once the section's count reaches three, and never below it", async () => {
    const wired = wire(new PromptBandsRenderer());
    seedReviews(wired, [1, 2], "§3");
    // Two findings across two rounds are below the gate: the count is what it gates on.
    const below = await wired.reads.brief({ ...wired.frame, round: 3 });
    expect(below.hot).toBeUndefined();
    seedReviews(wired, [3], "§3");
    // Three findings across three rounds: N and K both print, and the row names the target
    // document plus the section — the two key cells — never the finding's line.
    const above = await wired.reads.brief({ ...wired.frame, round: 4 });
    expect(above.hot).toBe(
      "hot: docs/kairos/specs/p9-design.md#§3 — 3 findings across 3 rounds · lines 12",
    );
  }, 120_000);

  it("aggregates this LINE's carriers only — a neighbour line on the same document stays out", async () => {
    const wired = wire(new PromptBandsRenderer());
    // The plan line of the same slug judges the SAME document and lands three findings on §3:
    // the count the gate reads would be reached the moment the aggregation crossed lines. The
    // exclusion is the LINE's boundary, not the document's — the two lines judge one plan.
    seedReviews(wired, [1, 2, 3], "§3", "plan");
    // This wave line carries two of its own, one short of the gate.
    seedReviews(wired, [1, 2], "§3");
    const below = await wired.reads.brief({ ...wired.frame, round: 4 });
    expect(below.hot).toBeUndefined();
    // Those three neighbour carriers are REAL and readable — the silence above is the line's
    // boundary, not an unread carrier (an unread one would count as zero just as quietly).
    expect(
      wired.carriers
        .factsOf("plan", { op: "review", cycle: 1, attempt: 1 })
        .findings?.map((finding) => finding.section),
    ).toEqual(["§3"]);
    // One more of THIS line's own findings reaches the gate, and `K` counts this line's rounds
    // alone: the neighbour's three rounds never enter either number.
    seedReviews(wired, [3], "§3");
    const above = await wired.reads.brief({ ...wired.frame, round: 5 });
    expect(above.hot).toBe(
      "hot: docs/kairos/specs/p9-design.md#§3 — 3 findings across 3 rounds · lines 12",
    );
  }, 120_000);

  it("keeps one bucket per section when the findings' lines differ or are missing", async () => {
    const wired = wire(new PromptBandsRenderer());
    // The same section, three rounds, three different (and one absent) `line` cell: the key is
    // the section, so the row still counts three findings across three rounds.
    const lines: readonly (number | undefined)[] = [12, 40, undefined];
    for (const [index, line] of lines.entries()) {
      const cycle = index + 1;
      wired.workspace.writeJson(`tasks-1-review-${cycle}.json`, {
        findings: [
          {
            severity: "warn",
            lens: "correctness",
            summary: "same section",
            section: "§3",
            ...(line === undefined ? {} : { line }),
          },
        ],
      });
      wired.ledger.recordRound("tasks-1", {
        op: "review",
        cycle,
        attempt: 1,
        dispatchBase: "sha",
        verdict: { treeClean: true, targetAction: true },
        violations: [],
      });
    }
    const landing = await wired.reads.brief({ ...wired.frame, round: 4 });
    expect(landing.hot).toBe(
      "hot: docs/kairos/specs/p9-design.md#§3 — 3 findings across 3 rounds · lines 12, 40",
    );
  }, 120_000);
});

/** The carrier's conclusion cell — the ONE fact that says a judge carrier declared its
 *  conclusion, beside the work plane's silence about it. */
describe("the carrier's conclusion cell", () => {
  /** One carrier draft the fixture's workspace really holds, as the production read answers. */
  const read = (wired: Wired, draft: unknown, op: "implement" | "review" = "review") => {
    wired.workspace.writeJson("tasks-1-review-1.json", draft);
    wired.workspace.writeJson("tasks-1-implement-1.json", draft);
    return wired.carriers.factsOf("tasks-1", { op, cycle: 1, attempt: 1 });
  };

  it("is set on the judge plane only — a work round's facts carry no such cell", () => {
    const wired = wire(new PromptBandsRenderer());
    const facts = read(wired, { status: "APPROVED", artifacts: {} }, "implement");
    expect(facts.status).toBe("APPROVED");
    // The work plane's `status` already answers this; a second cell would be one fact twice.
    expect("concluded" in facts).toBe(false);
  }, 120_000);

  it("answers whether the carrier DECLARED its slot, not whether a file exists", () => {
    const wired = wire(new PromptBandsRenderer());
    // A carrier that parsed and declared nothing: the bytes are there, the conclusion is not.
    const empty = read(wired, {});
    expect(empty.readable).toBe(true);
    expect(empty.concluded).toBe(false);
    // One empty findings array IS the conclusion — emptiness is a valid approval.
    const declared = read(wired, { findings: [] });
    expect(declared.concluded).toBe(true);
    expect(declared.findings).toEqual([]);
    // A slot of the wrong shape declared nothing either.
    expect(read(wired, { findings: "none" }).concluded).toBe(false);
  }, 120_000);

  it("states `false` on both early exits rather than leaving the cell absent", () => {
    const wired = wire(new PromptBandsRenderer());
    // No carrier at all — the coordinate resolves nothing.
    expect(
      wired.carriers.factsOf("tasks-1", { op: "review", cycle: 9, attempt: 1 }).concluded,
    ).toBe(false);
    // A carrier whose bytes do not parse.
    wired.workspace.writeText("tasks-1-review-1.json", "{ not json");
    const broken = wired.carriers.factsOf("tasks-1", { op: "review", cycle: 1, attempt: 1 });
    expect(broken.readable).toBe(false);
    expect(broken.concluded).toBe(false);
  }, 120_000);

  it("drops a row outside the severity ladder without unreading the carrier", () => {
    const wired = wire(new PromptBandsRenderer());
    const facts = read(wired, {
      findings: [
        { severity: "fatal", lens: "correctness", summary: "not a tier" },
        { severity: "warn", lens: "correctness", summary: "a real row" },
      ],
    });
    // One bad ROW costs that row; the carrier still declared its conclusion.
    expect(facts.concluded).toBe(true);
    expect(facts.findings?.map((finding) => finding.summary)).toEqual(["a real row"]);
  }, 120_000);

  it("carries a row's section and line through the projection, judged by their own shapes", () => {
    const wired = wire(new PromptBandsRenderer());
    const facts = read(wired, {
      findings: [
        { severity: "warn", lens: "correctness", summary: "anchored", section: "§3.2", line: 42 },
        { severity: "warn", lens: "correctness", summary: "off-shape", section: 7, line: 1.5 },
      ],
    });
    // The two coordinates ride along: a reader three layers downstream (the `hot:` aggregation)
    // keys by the section and prints the line.
    expect(facts.findings?.[0]).toMatchObject({ section: "§3.2", line: 42 });
    // A cell that does not keep its own declaration reads ABSENT — never a fabricated value;
    // the two cells are judged one by one, so one bad cell does not cost the other.
    expect(facts.findings?.[1]?.section).toBeUndefined();
    expect(facts.findings?.[1]?.line).toBeUndefined();
  }, 120_000);
});

/** The frame facts' own shape guard — a step read without a graph cannot judge the wave. */ describe("the fixture's frame", () => {
  it("declares the graph the step judges (a silent fixture would pass vacuously)", () => {
    const wired = wire(NO_BAND_PROMPTS);
    expect(wired.frame.graph).not.toBeNull();
    expect(wired.frame.tasks).toEqual([1]);
    expect(readFileSync(path.join(wired.repo, PLAN_REL), "utf8")).toBe(PLAN_TEXT);
  }, 120_000);
});

describe("the zh-CN station wording arm", () => {
  it("renders the station and refusal sentences from the zh-CN catalog", () => {
    const wording = Boot.wordingOf(new Clock(() => 0), zhTranslate);
    expect(wording.skillRef).toBe(
      "引用键 {keys} 未解析到任何安装行 — 提供它们的插件不在安装契约中，因此派发在子进程存在之前就被拒绝",
    );
    expect(wording.noHost).toBe("未检测到宿主 harness（请在受支持的 harness 中运行 cdd）");
    expect(wording.artifact.invalid).toBe("rulings 附属文件 — {reason}");
    expect(wording.artifact.reason).toBe(
      "artifact-identity · 本轮的 `{kind}` 附属文件偏离了它渲染出的名字",
    );
    expect(wording.artifact.repair).toEqual([
      "  repair:   把找到的文件重命名为推导出的名字 — 引擎从不移动、",
      "            改写或删除工件；工作区归你所有",
    ]);
    expect(wording.planFreezeClause([3, 7])).toBe(" 除区块 {3, 7} 外");
  });
});

describe("the zh-CN material wording arm", () => {
  it("renders the preview refs row and the brief reach/hot sections from the zh-CN catalog", async () => {
    const wired = wire(
      new PromptBandsRenderer(),
      "claude",
      undefined,
      undefined,
      undefined,
      zhTranslate,
    );
    const append = (text: string): void => {
      const current = readFileSync(path.join(wired.repo, SPEC_REL), "utf8");
      repoWrite(wired.repo, SPEC_REL, `${current}${text}\n`);
    };
    append("\n`docs/kairos/plans/p9.md` — an older mention.");
    const baseline = readFileSync(path.join(wired.repo, SPEC_REL), "utf8");
    append("\n`docs/kairos/plans/p9.md` — a changed token.\n`docs/kairos/gone.md` — stale.");
    for (const cycle of [1, 2, 3]) {
      wired.workspace.writeJson(`tasks-1-review-${cycle}.json`, {
        findings: [
          {
            severity: "warn",
            lens: "correctness",
            summary: "again",
            section: "§3",
            line: 12,
          },
        ],
      });
      wired.ledger.recordRound("tasks-1", {
        op: "review",
        cycle,
        attempt: 1,
        dispatchBase: "sha",
        verdict: { treeClean: true, targetAction: true },
        violations: [],
      });
    }
    wired.ledger.recordRound("tasks-1", {
      op: "review",
      cycle: 4,
      attempt: 1,
      verdict: { treeClean: true, targetAction: true },
      violations: [],
    });
    stageSnapshot(
      wired,
      { ...wired.frame, phase: "review", round: 4, attempt: 1 },
      docBodyOf(baseline),
    );
    const landing = await wired.reads.brief({ ...wired.frame, round: 5 });
    const refs = wired.reads.refsOf({ ...wired.frame, round: 5 });
    expect(refs).toBe("引用: 1 已解析 · 1 未解析 — docs/kairos/gone.md（第 15 行）");
    expect(landing.refs).toBe(refs);
    expect(landing.reach).toBe(
      [
        "波及: 你改动了 `docs/kairos/plans/p9.md`；以下行仍提到它：12",
        "波及: 你改动了 `docs/kairos/gone.md`；以下行仍提到它：（无）",
      ].join("\n"),
    );
    expect(landing.hot).toBe("热点: docs/kairos/specs/p9-design.md#§3 — 3 个发现，跨 3 轮 · 行 12");
    for (const line of [refs, landing.reach ?? "", landing.hot ?? ""]) {
      for (const word of [
        "resolved",
        "unresolved",
        "findings across",
        "(line ",
        "you changed",
        "these lines",
      ]) {
        expect(line, `${line} carries no ${word}`).not.toContain(word);
      }
    }
    const zhWords = new Words({ clock: new Clock(() => 0), translate: zhTranslate });
    const preview = new Preview(zhWords, new RouteRenderer(zhWords));
    const rows = preview.passBlock({
      frame: { ...wired.frame, round: 5 },
      commandPath: "round implement",
      host: "",
      brief: "",
      writes: [],
      ledger: { row: 'progress.waves["1"]', op: "implement" },
      refs,
    });
    expect(rows.at(-1)).toBe(`  ${refs}`);
    expect(rows.at(-1)).not.toContain("resolved");
    expect(rows.at(-1)).not.toContain("unresolved");
  }, 120_000);
});
