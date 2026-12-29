// packages/cdd-engine/src/run/advance/__tests__/advance.test.ts
// The advance segment's pins, one group per fact this segment owns:
//
//   · the scene assembly — one frame from one argv-side input, the same frame twice, and the
//     two spellings of one `--plan` landing on one slug; the segment's own product files hold
//     zero filesystem read, zero path literal and zero front-matter parse;
//   · the frontier is the ledger's PROJECTION — the same ledger answers twice, one changed
//     fact changes the answer, and no second cache stands beside it;
//   · the declared failures — the board's four arms, the frame's read failure, the unknown
//     task and the closed line, each a value and none a `null` or a boolean;
//   · the pre-dispatch refusals — `blocked` / `held` carry the SAME `kind` a preview answers,
//     and the three states carry ONE `checked` row set;
//   · the settle point — a refused dispatch lands the verdict's own record, an approved one
//     clears the door's fact, and a preview changes neither;
//   · the six hop cells and the wave gate's five rows with their
//     neighbour arms and their row order;
//   · the drift reopen and the closure terminal — a fix binds only the digest its OWN commits
//     produced (an untouched fix leaves the previous binding standing), and only a review opens
//     a review batch;
//   · the `fix` completion criterion — the coverage judgment, its one message and its three
//     soft observations;
//   · the capsule summary — the ONE `regradeNote` composition, all three arms;
//   · the `--dry-run` suppression, kind by kind, and the brief landing with its write failure.
//
// Every case drives a REAL `Ledger`, `PreFlight`, `InFlight`, `Child` and `WorkspaceRoot` over
// a temp git tree: "the record landed" and "nothing was written" are only facts if the writes
// are the real objects' own.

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
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { specifiersIn } from "../../../../tests/support/module-specifiers.ts";
import { Boot } from "../../../bin.ts";
import {
  CompletionCriteria,
  type CompletionFacts,
  DispositionsCriterion,
  docBodyOf,
  FIX_LEGACY_INPUT,
  FIX_ZERO_COMMITS,
  type Finding,
  type FixDisposition,
  type JudgeInput,
  type LedgerFacts,
  RULE_REGISTRY,
  type RuleDeclaration,
  regradeNote,
  TaskBlocks,
  TaskGraph,
} from "../../../docs/index.ts";
import { Env } from "../../../env/index.ts";
import { docRootsOf } from "../../../env/paths/doc-roots.ts";
import type { RepoPath } from "../../../env/paths/root.ts";
import { RepoRoot } from "../../../env/paths/root.ts";
import { NodeDirectoryListing, SlugIndex } from "../../../env/paths/slug-index.ts";
import type { ChildRunner } from "../../../env/process/child-runner.ts";
import { Clock } from "../../../env/process/clock.ts";
import { REF_KEYS } from "../../../env/process/host.ts";
import { Lock } from "../../../env/process/lock.ts";
import { GitClient } from "../../../env/vcs/git.ts";
import { RoundLogLayout } from "../../../env/workspace/round-log.ts";
import { WorkspaceRoot } from "../../../env/workspace/workspace.ts";
import { BriefRenderer } from "../../../surface/render/brief.ts";
import { RouteRenderer } from "../../../surface/render/route.ts";
import { PromptBandsRenderer } from "../../../surface/render/templates.ts";
import { Messages } from "../../../surface/words/messages.ts";
import { Words } from "../../../surface/words/words.ts";
import { Child } from "../../dispatch/child.ts";
import type { EvidenceRead, RoundFinding } from "../../dispatch/handoff.ts";
import { InFlight, type InFlightRecord, type LivenessRead } from "../../dispatch/inflight.ts";
import { Authority } from "../../gate/authority.ts";
import { type DocJudgment, PreFlight } from "../../gate/preflight.ts";
import { Refusal } from "../../gate/refusal.ts";
import { type BoardOutcome, type BoardRow, Run, type RunOptions } from "../../index.ts";
import { ArtifactIdentity, Artifacts } from "../../ledger/artifacts.ts";
import { CarrierLine } from "../../ledger/carrier-line.ts";
import { RoundIdentity } from "../../ledger/identity.ts";
import {
  Ledger,
  type RoundLogTail,
  type RoundRecord,
  type RoundViolation,
} from "../../ledger/ledger.ts";
import { ReviewedIdentity } from "../../ledger/reviewed.ts";
import { DriftStation } from "../drift-station.ts";
import { type DocFacts, Frame, type FrameFacts, type FrameRequest } from "../frame.ts";
import {
  type AdvanceOutcome,
  type DocGrowthRead,
  type DocRevisionsRead,
  Lifecycle,
  type LifecycleReads,
} from "../lifecycle.ts";
import type { CarriedFacts } from "../line-phase.ts";
import { LinePhase } from "../line-phase.ts";
import { LineRows } from "../line-rows.ts";
import {
  DISPATCH_REASON,
  NEXT_HOP_REASON,
  type NextHop,
  NextRoutes,
  PIPELINE_NEXT,
  WAVE_GATE_REASON,
} from "../next.ts";
import { Pipeline } from "../pipeline.ts";
import { AdvanceReads, CarrierReads, frozenSetOf } from "../reads.ts";
import { TARGET_FACES, TargetFaces } from "../target-faces.ts";
import { WaveGate, type WaveInput } from "../wave.ts";

/** The pinned `en` translator every fixture constructs its readers with. */
const translate = Messages.english().translate;

/** This segment's directory and product modules. */
const ADVANCE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The engine package's `src` root. */
const SRC_DIR = path.resolve(ADVANCE_DIR, "../..");

/** The dispatch baseline the fixture's dispatch reads — the value both records must carry. */
const HEAD_SHA = "9f1c0de5ba5eba11d15c0ffee0123456789abcd";

/** A fixed instant and day. */
const FIXED_NOW = 1_700_000_000_000;
const SLUG = "p9";

/** The stub frame's last positional — the prompt bytes a dispatch writes verbatim. */
const STUB_PROMPT = "/kairos:cdd-dev the stub prompt positional";
const PLAN_REL = "docs/kairos/plans/p9.md" as RepoPath;
const SPEC_REL = "docs/kairos/specs/2026-01-01-p9.md" as RepoPath;
const CHARTER_REL = "docs/kairos/charters/2026-01-01-p9.md" as RepoPath;

/** The ending's ONE sentence, as the fixture's end-note read answers it (see the `reads`
 *  literal): the record's hard messages and the capsule's `reason:` cell both print it. */
const END_NOTE = "the round left no output in its log tail";

/** The hop this file's read double hands the gate: ONE token of the reason table and every
 *  cell a render reads left empty. It is a PLACEHOLDER for a required cell, not an assembly —
 *  this file judges the line leg, so its double dictates no head and no step (see the
 *  `preflight` literal below). The route row's own arms read the real assembly
 *  (`run/advance/__tests__/reads.test.ts`) or build their own hop (`run/gate/__tests__`). */
const NO_HOP: NextHop = {
  face: null,
  target: null,
  hop: null,
  to: null,
  reason: NEXT_HOP_REASON.faceClosed,
  route: null,
};

/** The temp repos this file made. */
const created: string[] = [];

/** A temp directory initialised as a git working tree with the three doc roots. */
const tempRepo = (): string => {
  const directory = realpathSync(mkdtempSync(path.join(tmpdir(), "advance-")));
  created.push(directory);
  spawnSync("git", ["init", "-q"], { cwd: directory });
  for (const root of ["charters", "specs", "plans"]) {
    mkdirSync(path.join(directory, "docs/kairos", root), { recursive: true });
  }
  return directory;
};

/** One document on disk — the front matter the segment's readers parse, plus a body. */
const writeDoc = (
  repo: string,
  rel: RepoPath,
  head: {
    readonly title: string;
    readonly docType: string;
    readonly slug: string;
    readonly program?: string;
    readonly version?: string;
    readonly status?: string;
  },
  body = "# body\n",
): void => {
  const absolute = path.join(repo, rel);
  mkdirSync(path.dirname(absolute), { recursive: true });
  const program = head.program === undefined ? "" : `program: '${head.program}'\n`;
  const status = head.status === undefined ? "" : `status: ${head.status}\n`;
  writeFileSync(
    absolute,
    `---\ntitle: '${head.title}'\ndoc-type: ${head.docType}\nslug: '${head.slug}'\nversion: ${head.version ?? "v0.1"}\n${status}${program}---\n\n${body}`,
    "utf8",
  );
};

/** The slug reader the scan is handed — the test's own front-matter read (the product side
 *  injects the document slice's). */
const slugOf = (text: string): string | null => {
  const match = /^slug:\s*'?([^'\n]+)'?\s*$/m.exec(text);
  return match?.[1] ?? null;
};

/** The document facts reader — the same one-regex front-matter read, keyed by coordinate. */
const docFactsOf =
  (repo: string) =>
  (rel: RepoPath): DocFacts | null => {
    try {
      const text = readFileSync(path.join(repo, rel), "utf8");
      const docType = /^doc-type:\s*(\S+)\s*$/m.exec(text)?.[1] ?? null;
      const program = /^program:\s*'?([^'\n]+)'?\s*$/m.exec(text)?.[1] ?? null;
      const head = (key: string): string | null =>
        new RegExp(`^${key}:\\s*'?([^'\\n]+)'?\\s*$`, "m").exec(text)?.[1]?.trim() ?? null;
      return {
        slug: slugOf(text),
        docType:
          docType === "plan" ||
          docType === "charter" ||
          docType === "phase-spec" ||
          docType === "standalone-spec"
            ? docType
            : null,
        program,
        version: head("version"),
        status: head("status"),
        title: head("title"),
      };
    } catch {
      return null;
    }
  };

/** The plan-source read — the declared failure on an unreadable coordinate. */
const planTextOf = (repo: string) => (rel: RepoPath) => {
  try {
    const test = { target: rel, value: readFileSync(path.join(repo, rel), "utf8") } as const;
    return { kind: "text" as const, ...test };
  } catch {
    return { kind: "read-failure" as const, target: rel };
  }
};

/** One task's declared `Files` row — a task that changes one file. */
const DEFAULT_FILES: readonly string[] = ["- Create: `a.ts`"];

/** A plan document's front matter — the identity the frame reads its slug off. */
const planDoc = (
  tasks: readonly { readonly id: number; readonly dependsOn: string }[],
  files: readonly string[] = DEFAULT_FILES,
): string =>
  `---\ntitle: 'p9 plan'\ndoc-type: plan\nslug: '${SLUG}'\n---\n\n## Design\n\n${planBody(tasks, files)}`;

/** One plan body: a task block per id, each declaring `DependsOn` and one `Files` section. An
 *  empty `files` list declares the section and keeps it blank — the verification-wave shape. */
const planBody = (
  tasks: readonly { readonly id: number; readonly dependsOn: string }[],
  files: readonly string[] = DEFAULT_FILES,
): string =>
  tasks
    .map((task) =>
      [
        `### Task ${task.id}: task ${task.id}`,
        "",
        "#### Objective",
        "",
        `objective ${task.id}`,
        "",
        "#### Files",
        "",
        ...files,
        "",
        "#### Consumes",
        "",
        "- spec",
        "",
        "#### Produces",
        "",
        "- nothing",
        "",
        "#### Steps",
        "",
        "- step",
        "",
        "#### Acceptance",
        "",
        "- accepted",
        "",
        "#### DependsOn",
        "",
        `- ${task.dependsOn}`,
        "",
      ].join("\n"),
    )
    .join("\n");

/** The document judgment stand-in — the gate reads the document slice through this face, so a
 *  case dictates the findings without parsing a document. */
class FakeJudgment implements DocJudgment {
  doc: readonly Finding[] = [];
  ledger: readonly Finding[] = [];

  judge(_input: JudgeInput): readonly Finding[] {
    return this.doc;
  }

  judgeLedger(_input: JudgeInput, _facts: LedgerFacts): readonly Finding[] {
    return this.ledger;
  }

  ruleRows(): readonly RuleDeclaration[] {
    return RULE_REGISTRY;
  }

  closedAt(_path: RepoPath): boolean {
    return false;
  }
}

/** The child seam stand-in — a scripted exit code, a scripted termination fact set, a spawn
 *  count and one kill switch: `kills` makes the child's dispatch THROW, which is the shape of
 *  a round the harness abort took — it never returns, so no booking follows it. */
class FakeRunner implements ChildRunner {
  code: number | null = 0;
  facts: { overBudget: boolean; stopped: boolean; signal: string | null } = {
    overBudget: false,
    stopped: false,
    signal: null,
  };
  spawns = 0;
  kills = false;
  onRun?: () => void;

  async run(): Promise<{
    code: number | null;
    stdout: string;
    stderr: string;
    facts: { overBudget: boolean; stopped: boolean; signal: string | null };
  }> {
    this.spawns += 1;
    this.onRun?.();
    if (this.kills) throw new Error("the harness killed the round");
    return { code: this.code, stdout: "", stderr: "", facts: { ...this.facts } };
  }
}

/** One fixture's wired world. */
interface Fixture {
  readonly repo: string;
  readonly run: Run;
  readonly ledger: Ledger;
  readonly lines: LinePhase;
  readonly pipeline: Pipeline;
  readonly frame: Frame;
  readonly waveGate: WaveGate;
  readonly refusal: Refusal;
  readonly docs: FakeJudgment;
  readonly assignments: { clean: boolean };
  readonly runner: FakeRunner;
  readonly writes: { count: number; fail: boolean; failOn?: string };
  readonly carriedByKey: Map<string, CarriedFacts>;
  readonly prior: { findings: readonly RoundFinding[] };
  readonly requesting: {
    findings: readonly RoundFinding[];
    reviews?: string;
    rulings?: string;
  };
  readonly commits: { count: number; bases: string[] };
  readonly groupBase: { value: string | null; calls: number };
  /** The HEAD this dispatch starts from — the dispatch baseline the step reads ONCE and
   *  records on both writes. */
  readonly head: { value: string | null };
  /** Whether the round's own commits touched the input it binds — the fix binding's gate, a
   *  fact the REAL read derives from `dispatchBase..HEAD`'s path set. `null` is the
   *  UNMEASURABLE range (no baseline, or an unreadable repository). `onRead` is a one-shot
   *  hook the fixture runs AT this read: a test can land a round's own document edit after
   *  the request was admitted and before the binding reads the bytes (a pre-request edit is
   *  drift, which now outranks a pending fix and refuses the fix request). */
  readonly touchedDoc: { value: boolean | null; bases: (string | null)[]; onRead?: () => void };
  /** The test-evidence file's read — the evidence gate's one input — and how many times the
   *  step asked for it (one read per round, none on a face that owes no file). */
  readonly evidence: { read: EvidenceRead; reads: number };
  /** The brief face's two renders: the landed bytes (which carry the round context) and the
   *  task-only projection a wave round binds. */
  readonly briefBytes: { content: string; reviewed: string };
  /** The target document's growth read — its three-state script and the baseline each caller
   *  passed (the booking's own range against the `reach:` cell's previous-round range). */
  readonly growth: { value: DocGrowthRead; bases: (string | null)[] };
  /** The target document's TWO revisions — the booking's frozen-block output check. */
  readonly revisions: { value: DocRevisionsRead };
  /** The frozen task blocks the gate DECLARES — the `plan-freeze` checked row's block set. */
  readonly frozen: { value: readonly number[] };
  /** The `refs:` row the read answers — the ONE value both faces print, plus how many times
   *  the read was asked (the brief's appended section and the `--dry-run` row share it). */
  readonly refsTable: { value: string; calls: number };
  /** The round log's tail as the booking's ONE read answers it. `null` scripts the default — a
   *  tail that read with one line in it — so a case that states the two empty answers (a tail
   *  that read empty, a tail that could not be read) says so explicitly. */
  readonly logTail: { value: RoundLogTail | null };
  readonly lifecycle: Lifecycle;
  readonly options: RunOptions;
  readonly waveInputOf: (frame: FrameFacts) => WaveInput;
}

/** The phase word's op. */
const opOf = (phase: string): "implement" | "review" | "fix" =>
  phase === "branch-review" ? "review" : (phase as "implement" | "review" | "fix");

/** One fixture over a temp repo. `takeable` and `namesThisRound` are the takeover's two read
 *  stubs — liveness authorization and the counter's identity — and `reopenRequested` is leg
 *  ②'s. All default to `false` (no takeover requested), and the arms that judge the dispatch
 *  half of the takeover's judgment pass them explicitly. */
const fixture = (
  opts: {
    readonly takeable?: boolean;
    readonly namesThisRound?: boolean;
    readonly reopenRequested?: boolean;
    /** The charter's own seat rounds. Empty by default; a NON-EMPTY list is the fact that
     *  separates the two reads a charter row could take — the seat's (the program's
     *  workspace) from this node ledger's (which records nothing for that word), so a case
     *  that scripts rounds here asserts WHICH seat the row was read from. */
    readonly charterRounds?: readonly RoundRecord[];
    /** The liveness script the occupancy judges dead records by; production by default. */
    readonly liveness?: LivenessRead;
  } = {},
): Fixture => {
  const repo = tempRepo();
  const basis = RepoRoot.of(repo);
  const root = new WorkspaceRoot({ basis, now: () => FIXED_NOW, baseName: "base.json" });
  const clock = new Clock(() => FIXED_NOW);
  const refusal = new Refusal({ root, clock });
  const docs = new FakeJudgment();
  const assignments = { clean: true };
  const gate = new PreFlight({
    repoRoot: repo,
    tree: { isClean: async () => assignments.clean },
    docs,
    refusal,
  });
  const workspace = root.at(SLUG);
  const ledger = new Ledger({ workspace, names: () => [] });
  const carriedByKey = new Map<string, CarriedFacts>();
  /** One round's scripted carrier facts, as BOTH carrier readers of this fixture answer them.
   *  The map stands in for the dispatch segment's checked read and hands the script over
   *  VERBATIM: the `concluded` cell the production read face writes for a judge round is the
   *  script's to state, so a case that scripts no such cell exercises the absent-cell reading
   *  both faces share — and a case that scripts `false` gets the refusal. Deriving the cell here
   *  would let this fixture's rule stand in for the read face's and hide a divergence. */
  const carriedFor = (op: string, cycle: number): CarriedFacts =>
    carriedByKey.get(`${op}:${cycle}`) ?? { findings: null, status: null };
  const prior: { findings: readonly RoundFinding[] } = { findings: [] };
  const requesting: {
    findings: readonly RoundFinding[];
    reviews?: string;
    rulings?: string;
  } = { findings: [] };
  const commits = { count: 1, bases: [] as string[] };
  const groupBase: { value: string | null; calls: number } = { value: "base", calls: 0 };
  const head: { value: string | null } = { value: HEAD_SHA };
  const touchedDoc: { value: boolean | null; bases: (string | null)[]; onRead?: () => void } = {
    value: false,
    bases: [],
  };
  // A work round owes green evidence by default: the gate passes unless a pin states the file's
  // own failure, so no completion pin has to pay for a fact it is not about.
  const evidence: { read: EvidenceRead; reads: number } = { read: { kind: "ok" }, reads: 0 };
  const briefBytes = { content: "brief bytes\n", reviewed: "task body\n" };
  const growth: { value: DocGrowthRead; bases: (string | null)[] } = {
    value: { kind: "absent" },
    bases: [],
  };
  const revisions: { value: DocRevisionsRead } = { value: { kind: "absent" } };
  const frozen: { value: readonly number[] } = { value: [] };
  const refsTable = { value: "refs: 0 resolved · 0 unresolved", calls: 0 };
  const logTail: { value: RoundLogTail | null } = { value: null };
  const lines = new LinePhase({
    facts: ledger,
    carried: (_line, record) => carriedFor(record.op, record.cycle),
    text: (target) => {
      try {
        return readFileSync(path.join(repo, target), "utf8");
      } catch {
        return null;
      }
    },
    projection: () => briefBytes.reviewed,
  });
  const pipeline = new Pipeline({
    lines,
    waves: () => ledger.waveLines(),
    docClassOf: (target) => target.type,
  });
  const driftStation = new DriftStation({ lines, waves: pipeline });
  const frame = new Frame({
    translate,
    driftedUpstream: (facts) => driftStation.refusalOf(facts) !== null,
    reads: {
      root: basis,
      index: () =>
        SlugIndex.scan(basis, docRootsOf(basis), slugOf, new NodeDirectoryListing(basis)),
      planText: planTextOf(repo),
      docFacts: docFactsOf(repo),
      exists: (target) => existsSync(path.isAbsolute(target) ? target : path.join(repo, target)),
      insideDocs: (target) => docRootsOf(basis).contains(target),
    },
    lines: {
      walk: lines,
      attemptOf: (key, op, cycle) =>
        ledger.rounds(key).filter((record) => record.op === op && record.cycle === cycle).length +
        1,
      readyGroupOf: (graph) => {
        if (graph === null) return null;
        const ready = graph.frontier(pipeline.closedTasks());
        return ready.length === 0 ? null : ready.join(",");
      },
    },
  });
  const runner = new FakeRunner();
  const child = new Child({ runner, clock });
  const inflight = new InFlight({
    root,
    lock: new Lock({ target: path.join(root.path, InFlight.FILE) }),
    clock,
    refusal,
    aborts: () => ledger.recordAbort(),
    ...(opts.liveness === undefined ? {} : { liveness: opts.liveness }),
  });
  const writes: { count: number; fail: boolean; failOn?: string } = { count: 0, fail: false };
  const snapshotIdentityOf = (facts: FrameFacts): RoundIdentity =>
    new RoundIdentity({
      line: facts.key,
      op: opOf(facts.phase),
      cycle: facts.round,
      attempt: facts.attempt,
    });
  const docTextOf = (facts: FrameFacts): string | null => {
    if (facts.doc === null) return null;
    try {
      return readFileSync(path.join(repo, facts.doc), "utf8");
    } catch {
      return null;
    }
  };
  const reads: LifecycleReads = {
    // The gate context the production read composes: the request's own `--cutover` reaches it
    // (`AdvanceReads#preflight`), and a stub that dropped it would make
    // `PreFlight#inFlightRefusal` answer `held` for every takeable record — `Lifecycle.advance`
    // would return at `#refused` and never reach the `if (frame.cutover)` block, so neither
    // half of the takeover arm could go red on the thing it judges.
    preflight: (facts, holding) => ({
      type: facts.type,
      slug: facts.slug,
      op: opOf(facts.phase),
      cycle: facts.round,
      attempt: facts.attempt,
      ...(facts.cutover ? { cutover: true } : {}),
      inflight:
        holding.kind === "held"
          ? {
              kind: "held",
              pid: holding.record.pid,
              command: holding.record.command,
              startedAt: holding.record.startedAt,
              wave: holding.record.wave,
              slug: holding.record.slug,
              cycle: holding.record.cycle,
              attempt: holding.record.attempt,
              alive: holding.alive,
              targetGone: holding.targetGone,
            }
          : holding,
      graph: facts.graph,
      planLedger: null,
      doc: null,
      frozen: frozen.value,
      // The route head's step is left unassembled in this double: the `route` row's own arms
      // live in `run/gate/__tests__/gate.test.ts`, and a double that dictated a head would
      // replace THIS suite's subject (the line leg's refusals) with the dispatch boundary's.
      // The hop rides as the same empty value for the same reason.
      route: null,
      nextHop: NO_HOP,
      rows: null,
    }),
    dispatchFrame: (facts) => {
      const stem = ArtifactIdentity.nameOf(snapshotIdentityOf(facts), "log").slice(
        0,
        -RoundLogLayout.SUFFIX.length,
      );
      const log = workspace.roundLogOf(stem);
      const coordinate = workspace.promptRecordOf(stem);
      return {
        kind: "frame",
        frame: {
          command: "true",
          args: ["--stub-flag", STUB_PROMPT],
          cwd: repo,
          env: {},
          phase: facts.phase,
          log: { file: basis.resolve(log), path: log },
          promptRecord: {
            file: coordinate.file,
            path: coordinate.path,
            write: (text) => {
              workspace.writePromptRecord(stem, text);
            },
          },
        },
      };
    },
    brief: async () => ({
      name: "brief.md",
      content: `${briefBytes.content}\n${refsTable.value}\n`,
      reviewed: briefBytes.reviewed,
      // The material cell the production render appends: the ONE row both the brief and the
      // `--dry-run` forecast print, so a pin can state the two faces read one answer.
      refs: refsTable.value,
    }),
    writeText: (name, content) => {
      writes.count += 1;
      if (writes.fail || writes.failOn === name) {
        return { kind: "write-failure", target: name as RepoPath };
      }
      return workspace.writeText(name, content);
    },
    snapshotNameOf: (facts) => ArtifactIdentity.nameOf(snapshotIdentityOf(facts), "snapshot"),
    snapshotOf: (facts) => {
      if (facts.doc === null) return { kind: "absent" as const };
      const raw = docTextOf(facts);
      return {
        name: ArtifactIdentity.nameOf(snapshotIdentityOf(facts), "snapshot"),
        text: raw === null ? null : docBodyOf(raw),
      };
    },
    carried: async (facts) => carriedFor(opOf(facts.phase), facts.round),
    priorFindings: () => prior.findings,
    planTasks: () => {
      try {
        return [
          ...TaskGraph.parse(readFileSync(path.join(repo, PLAN_REL), "utf8"), translate).nodes(),
        ];
      } catch {
        return [];
      }
    },
    docText: docTextOf,
    takeable: () => opts.takeable ?? false,
    namesThisRound: () => opts.namesThisRound ?? false,
    reopenRequested: () => opts.reopenRequested ?? false,
    requesting: () => requesting,
    commits: async (base) => {
      commits.bases.push(base);
      return commits.count;
    },
    groupBase: () => {
      groupBase.calls += 1;
      return groupBase.value;
    },
    head: async () => head.value,
    touchedDoc: async (_frame, base) => {
      touchedDoc.bases.push(base);
      const hook = touchedDoc.onRead;
      touchedDoc.onRead = undefined;
      hook?.();
      return touchedDoc.value;
    },
    evidence: (facts) => {
      evidence.reads += 1;
      return { target: `evidence-${facts.round}.json`, read: evidence.read };
    },
    // The round log's tail read: the dispatch's own coordinate comes back in the answer, so a
    // pin can state that the booking read the log IT dispatched rather than another round's.
    logTailOf: (log) => logTail.value ?? { kind: "tail", lines: [`tail of ${log}`] },
    // The ending's ONE sentence, as the record's messages and (downstream) the capsule's
    // `reason:` cell print it. A literal here makes a second sentence visible: every pin about
    // an ending message compares against this one string.
    endNoteOf: () => END_NOTE,
    // The target document's growth — the three-state script, plus the baseline each caller
    // passed. The two calls of one wave round carry DIFFERENT ends (the brief's previous round,
    // the booking's own), which is the fact this seam records.
    docGrowthOf: async (_facts, base) => {
      growth.bases.push(base);
      return growth.value;
    },
    docRevisionsOf: async () => revisions.value,
    refsOf: () => {
      refsTable.calls += 1;
      return refsTable.value;
    },
    // The pipeline's own hop — the object the refusal and the board both render.
    hopOf: (facts) => pipeline.hopOf(facts.pipeline),
  };
  const waveGate = new WaveGate();
  const waveInputOf = (facts: FrameFacts): WaveInput => ({
    graph: facts.graph ?? TaskGraph.parse("", translate),
    closed: pipeline.closedTasks(),
    waves: ledger.waveLines(),
    phaseOf: (key) => lines.wavePhaseOf(key),
  });
  const lifecycle = new Lifecycle({
    translate,
    gate,
    authority: new Authority(),
    drift: driftStation,
    lineRows: new LineRows({ lines, drifts: driftStation }),
    inflight,
    child,
    ledger,
    reads,
    waveGate,
    waveInput: waveInputOf,
  });
  const options: RunOptions = {
    translate,
    workspace,
    names: () => [],
    gate,
    refusal,
    inflight,
    child,
    lines,
    frame,
    pipeline,
    lifecycle,
    stepReads: reads,
    briefName: () => "brief.md",
    host: () => "pi",
    // The charter's seat: the charter's rounds live in the PROGRAM's workspace. The list is
    // scripted (empty by default) rather than fixed, because the board's charter row reading
    // the seat instead of this node's ledger is exactly what a non-empty list proves.
    board: {
      docFacts: docFactsOf(repo),
      phases: async () => [],
      charterSeat: () => ({
        rounds: opts.charterRounds ?? [],
        carrierPathOf: () => "" as RepoPath,
        readText: () => null,
        observedArtifacts: () => [],
      }),
      // The charter's registration table: this fixture's charter registers no phase, and its
      // index is INCOMPLETE (the fixture's world is empty), so no absence reading is decided
      // and no `planned` row can be invented from the empty table.
      charterPhases: () => ({
        rows: [],
        readable: false,
        complete: false,
        hitsOf: () => [],
      }),
    },
  };
  return {
    repo,
    run: new Run(options),
    ledger,
    lines,
    pipeline,
    frame,
    waveGate,
    refusal,
    docs,
    assignments,
    runner,
    writes,
    carriedByKey,
    prior,
    requesting,
    commits,
    groupBase,
    head,
    touchedDoc,
    evidence,
    briefBytes,
    growth,
    revisions,
    frozen,
    refsTable,
    logTail,
    lifecycle,
    options,
    waveInputOf,
  };
};

/** A wave plan of one task, plus its identity document. */
const oneTaskPlan = (
  fx: Fixture,
  tasks = [{ id: 1, dependsOn: "none" }],
  files: readonly string[] = DEFAULT_FILES,
): void => {
  writeDoc(
    fx.repo,
    CHARTER_REL,
    { title: "charter", docType: "charter", slug: "program-1" },
    "# charter\n",
  );
  writeDoc(
    fx.repo,
    SPEC_REL,
    { title: "spec", docType: "phase-spec", slug: SLUG, program: "program-1" },
    "# spec\n\nplan: p9\n",
  );
  writeFileSync(path.join(fx.repo, PLAN_REL), planDoc(tasks, files), "utf8");
};

/** The wave request of that plan. */
const waveRequest = (over: Partial<FrameRequest> = {}): FrameRequest => ({
  command: "implement",
  type: "wave",
  tasks: "1",
  plan: PLAN_REL,
  ...over,
});

/** The wave REVIEW request of that plan — the second step of a wave's line (the verb is the
 *  command's, and the wave gate judges it against the line's phase). */
const waveReviewRequest = (over: Partial<FrameRequest> = {}): FrameRequest =>
  waveRequest({ command: "review", ...over });

/** A wave line at the fix hop: one completed implement plus `reviews` completed reviews, each
 *  carrying one blocker — the shape `Frame#of` reads as the fix phase (round = the newest
 *  review's cycle). */
const fixableWave = (fx: Fixture, reviews = 1): string => {
  const line = RoundIdentity.lineWordOf("wave", "1");
  fx.ledger.recordRound(line, { op: "implement", cycle: 1 });
  fx.carriedByKey.set("implement:1", { findings: [], status: null });
  for (let cycle = 1; cycle <= reviews; cycle += 1) {
    fx.carriedByKey.set(`review:${cycle}`, {
      findings: [{ severity: "blocker", summary: "row" }],
      status: null,
    });
    fx.ledger.recordRound(line, { op: "review", cycle });
  }
  return line;
};

afterEach(() => {
  for (const directory of created.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe("the scene assembly", () => {
  it("assembles one frame from one argv-side input, twice the same", () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const first = fx.frame.of(waveRequest());
    const second = fx.frame.of(waveRequest());
    expect(first.kind).toBe("frame");
    expect(second).toEqual(first);
    if (first.kind !== "frame") return;
    expect(first.slug).toBe(SLUG);
    expect(first.target).toEqual({ type: "wave", id: "1", plan: PLAN_REL });
    expect(first.pipeline.specType).toBe("phase-spec");
    expect(first.charter).toBe(CHARTER_REL);
  });

  it("lands two spellings of one --plan on one slug", () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const bare = fx.frame.of(waveRequest({ plan: PLAN_REL }));
    const prefixed = fx.frame.of(waveRequest({ plan: `./${PLAN_REL}` }));
    expect(bare.kind).toBe("frame");
    expect(prefixed.kind).toBe("frame");
    if (bare.kind !== "frame" || prefixed.kind !== "frame") return;
    expect(prefixed.slug).toBe(bare.slug);
    expect(prefixed.planPath).toBe(bare.planPath);
  });

  it("takes argv-side input, never a pre-assembled slug", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const outcome = await fx.run.advance(waveRequest({ plan: SLUG }));
    expect(outcome.kind).toBe("read-failure");
  });

  it("holds zero filesystem read, zero path literal and zero front-matter parse", () => {
    const products = readdirSync(ADVANCE_DIR).filter((name) => name.endsWith(".ts"));
    expect(products.length).toBeGreaterThan(0);
    for (const name of products) {
      const text = readFileSync(path.join(ADVANCE_DIR, name), "utf8");
      expect(text, name).not.toContain('"node:fs"');
      expect(text, name).not.toContain('"node:path"');
      expect(text, name).not.toContain("readFileSync");
      expect(text, name).not.toContain("docs/kairos");
      expect(text, name).not.toContain("process.cwd()");
      for (const specifier of specifiersIn(text).filter((value) => value.startsWith("."))) {
        const resolved = path.resolve(ADVANCE_DIR, specifier);
        expect(resolved.startsWith(path.join(SRC_DIR, "surface")), `${name} → ${specifier}`).toBe(
          false,
        );
      }
    }
  });
});

describe("the frontier is the ledger's projection", () => {
  it("answers the same twice and changes when one fact does", () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const assembled = fx.frame.of(waveRequest());
    if (assembled.kind !== "frame") throw new Error("no frame");
    // The two upstream lines are closed by their own clean reviews, so the wave face is the
    // frontier and its own entry predicate has not held yet: the rule-3 exchange hands over
    // the plan face's exit.
    fx.ledger.recordRound("phase-spec", { op: "review", cycle: 1 });
    fx.ledger.recordRound("plan", { op: "review", cycle: 1 });
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    const before = fx.pipeline.frontierOf(assembled.pipeline);
    const again = fx.pipeline.frontierOf(assembled.pipeline);
    expect(again).toEqual(before);
    expect(before.route).toEqual({ kind: "handoff", entry: PIPELINE_NEXT.plan });
    // One changed ledger fact: the wave's implement round enters the face, so the same
    // derivation answers the review hop.
    fx.ledger.recordRound(RoundIdentity.lineWordOf("wave", "1"), { op: "implement", cycle: 1 });
    const after = fx.pipeline.frontierOf(assembled.pipeline);
    expect(after.route).toEqual({ kind: "review" });
    expect(after.face).toBe("wave");
    expect(fx.pipeline.closedTasks().size).toBe(0);
  });

  it("advances one cell per step and books one attempt", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const first = await fx.run.advance(waveRequest());
    expect(first.kind).toBe("dispatch");
    const second = await fx.run.advance(waveReviewRequest());
    expect(second.kind).toBe("dispatch");
    const rounds = fx.ledger.rounds(RoundIdentity.lineWordOf("wave", "1"));
    expect(rounds.map((record) => record.op)).toEqual(["implement", "review"]);
    expect(rounds.map((record) => record.attempt)).toEqual([1, 1]);
  });

  it("answers the next ready batch from a closure, not the run's exhaustion", async () => {
    const fx = fixture();
    oneTaskPlan(fx, [
      { id: 1, dependsOn: "none" },
      { id: 2, dependsOn: "1" },
    ]);
    fx.carriedByKey.set("implement:1", { findings: [], status: null });
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    expect((await fx.run.advance(waveRequest({ tasks: "1" }))).kind).toBe("dispatch");
    const reviewed = await fx.run.advance(waveRequest({ command: "review", tasks: "1" }));
    expect(reviewed.kind).toBe("dispatch");
    if (reviewed.kind !== "dispatch") return;
    // One wave of two closes: the closure names the ready batch, never `done`.
    expect(reviewed.result.route).toEqual({ kind: "next-wave", tasks: "2" });
    expect(fx.ledger.planTasksOf(RoundIdentity.lineWordOf("wave", "1"))).toEqual([1, 2]);
  });
});

describe("the declared failures", () => {
  it("answers the board's four arms as values", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    expect(await fx.run.boardOf({ command: "board", type: "plan" })).toEqual({
      kind: "usage",
      reason: { kind: "missing-plan-or-spec" },
    });
    const both = await fx.run.boardOf({
      command: "board",
      type: "plan",
      plan: "docs/kairos/plans/missing.md",
      spec: "docs/kairos/specs/missing.md",
    });
    expect(both.kind).toBe("usage");
    if (both.kind !== "usage") return;
    expect(both.reason).toEqual({
      kind: "board-unmatched",
      misses: [
        { flag: "--plan", target: "docs/kairos/plans/missing.md" },
        { flag: "--spec", target: "docs/kairos/specs/missing.md" },
      ],
    });
    const board = await fx.run.boardOf({ command: "board", type: "plan", plan: PLAN_REL });
    expect(board.kind).toBe("board");
    if (board.kind !== "board") return;
    expect(board.facts.refusal).toEqual({ kind: "absent" });
    expect(board.rows[0]?.kind).toBe("in-flight");
    expect(board.rows[1]?.kind).toBe("next");
  });

  it("reads the charter row's rounds off the PROGRAM seat, not this node's ledger", async () => {
    // The row a charter's rounds live on is the program's, and this node's ledger records no
    // `charter` line at all — so the seat's list is the only source that can produce a round
    // here. A board that fell back to the node ledger answers an empty row and this case goes
    // red; the empty default the other cases carry cannot tell the two reads apart.
    const seatRounds: readonly RoundRecord[] = [
      {
        op: "review",
        cycle: 3,
        attempt: 1,
        dispatchBase: null,
        verdict: { treeClean: true, targetAction: true },
        violations: [],
        carrierDigest: null,
      },
    ];
    const fx = fixture({ charterRounds: seatRounds });
    oneTaskPlan(fx);
    const board = await fx.run.boardOf({ command: "board", type: "plan", plan: PLAN_REL });
    expect(board.kind).toBe("board");
    if (board.kind !== "board") return;
    const charterRow = board.rows.find(
      (row): row is Extract<BoardRow, { kind: "doc" }> =>
        row.kind === "doc" && row.line === "charter",
    );
    expect(charterRow?.rounds.map((round) => [round.op, round.cycle, round.attempt])).toEqual([
      ["review", 3, 1],
    ]);
  });

  it("answers a plan read failure and a closed line as values", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const missing = await fx.run.advance(waveRequest({ plan: `${PLAN_REL}.nope` }));
    expect(missing).toEqual({ kind: "read-failure", target: `${PLAN_REL}.nope` });
    // A closed line is NOT a usage value: the frame carries the closure, the tree's gates
    // judge the REQUEST, and the line leg answers the batch it was asked for — the wave gate
    // refuses a batch the plan has already closed, which is the shipped engine's own byte.
    fx.ledger.recordRound(RoundIdentity.lineWordOf("wave", "1"), { op: "implement", cycle: 1 });
    fx.carriedByKey.set("implement:1", { findings: [], status: null });
    fx.ledger.recordRound(RoundIdentity.lineWordOf("wave", "1"), { op: "review", cycle: 1 });
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    const closed = await fx.run.advance(waveRequest());
    expect(closed.kind).toBe("blocked");
    if (closed.kind !== "blocked") return;
    expect(closed.leg).toBe("line");
    expect(closed.verdict).toMatchObject({ ok: false, reason: "split" });
  });

  it("answers a closed plan line and a closed wave line as boards", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // A closed WAVE line: one implement plus one clean review, hand-written so the case drives
    // only the closed-line read (the booking's own write is pinned above).
    const waveLine = RoundIdentity.lineWordOf("wave", "1");
    fx.ledger.recordRound(waveLine, { op: "implement", cycle: 1 });
    fx.carriedByKey.set("implement:1", { findings: [], status: null });
    fx.ledger.recordRound(waveLine, { op: "review", cycle: 1 });
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    const waveBoard = await fx.run.boardOf(waveRequest({ command: "board" }));
    expect(waveBoard.kind).toBe("board");
    if (waveBoard.kind !== "board") return;
    expect(waveBoard.rows.find((row) => row.kind === "wave")).toMatchObject({
      line: waveLine,
      frontier: false,
      closed: true,
    });
    // The dispatch entry answers the SAME tree with a refusal (the batch is closed), while the
    // board reports the line's own rounds — "closed" is a line-leg row, never a board cell.
    const closedWave = await fx.run.advance(waveRequest());
    expect(closedWave.kind).toBe("blocked");
    // A closed PLAN line, driven through a REAL dispatch: the round binds the digest it
    // judged, so the second request finds the line closed and UNCHANGED — the anti-spin row.
    const planRequest = { command: "review", type: "plan" as const, plan: PLAN_REL };
    expect((await fx.run.advance(planRequest)).kind).toBe("dispatch");
    const closedPlan = await fx.run.advance(planRequest);
    expect(closedPlan.kind).toBe("blocked");
    if (closedPlan.kind !== "blocked" || closedPlan.leg !== "line") return;
    expect(closedPlan.verdict).toMatchObject({ ok: false, leg: "line", reason: "unchanged" });
  });

  /** The board's `next:` row is a PRODUCER of the instruction value: the frozen set rides on the
   *  hop it hands out, derived from the board's own three cells (the target's type, the judged
   *  document's bytes and the ledger's wave rows). Delete that producer and the first arm below
   *  goes red while the non-board producer's arm (`reads.test.ts`) stays green — the two are
   *  judged apart on purpose. */
  const nextHopOf = async (fx: Fixture, request: FrameRequest): Promise<NextHop | null> => {
    const board = await fx.run.boardOf(request);
    if (board.kind !== "board") return null;
    const row = board.rows.find(
      (candidate): candidate is Extract<BoardRow, { kind: "next" }> => candidate.kind === "next",
    );
    return row?.hop ?? null;
  };

  it("carries the frozen set on the board's next row — a plan target over a closed wave", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.ledger.closeWave(RoundIdentity.lineWordOf("wave", "1"), [1]);
    const hop = await nextHopOf(fx, { command: "board", type: "plan", plan: PLAN_REL });
    expect(hop?.frozen).toEqual([1]);
    // No closed wave, no set — and the cell is ABSENT rather than an empty list.
    const open = fixture();
    oneTaskPlan(open);
    const nothing = await nextHopOf(open, { command: "board", type: "plan", plan: PLAN_REL });
    expect(nothing !== null && "frozen" in nothing).toBe(false);
  });

  it("carries no frozen set on a target that is not a plan — a phase-spec board over a closed wave", async () => {
    // The judged document is the SPEC, whose body carries no task block, and the ledger holds a
    // closed wave over the plan — so every derivation that looked at "does the read text carry a
    // task block" would answer the same empty set here. The type is what the gate judges.
    const fx = fixture();
    oneTaskPlan(fx);
    fx.ledger.closeWave(RoundIdentity.lineWordOf("wave", "1"), [1]);
    const hop = await nextHopOf(fx, {
      command: "board",
      type: "phase-spec",
      spec: SPEC_REL,
      plan: PLAN_REL,
    });
    expect(hop).not.toBeNull();
    expect(hop !== null && "frozen" in hop).toBe(false);
  });

  /** The board command's `next:` row is where an instruction VALUE becomes bytes: this arm
   *  takes the hop the board hands out above and prints it through the ONE route renderer, so
   *  the parenthetical is judged on the line a reader actually sees. The whole row is the
   *  assertion — `toContain` would pass on a tail printed by some other assembly point — and the
   *  paired arm is the same board with no closed wave, byte-identical to its declared form. */
  it("prints the frozen set on the board command's own next row, and nothing when nothing is frozen", async () => {
    const printed = async (fx: Fixture): Promise<readonly string[]> => {
      const board = await fx.run.boardOf({ command: "board", type: "plan", plan: PLAN_REL });
      if (board.kind !== "board") return [];
      const row = board.rows.find(
        (candidate): candidate is Extract<BoardRow, { kind: "next" }> => candidate.kind === "next",
      );
      const route = new RouteRenderer(new Words({ clock: new Clock(() => FIXED_NOW) }));
      return route.boardRows(row?.hop ?? null);
    };
    const fx = fixture();
    oneTaskPlan(fx);
    fx.ledger.closeWave(RoundIdentity.lineWordOf("wave", "1"), [1]);
    expect(await printed(fx)).toEqual([
      "  next:    round review --type phase-spec --spec docs/kairos/specs/2026-01-01-p9.md (plan-freeze: {1})",
      "  reason:  task-open",
    ]);
    const open = fixture();
    oneTaskPlan(open);
    expect(await printed(open)).toEqual([
      "  next:    round review --type phase-spec --spec docs/kairos/specs/2026-01-01-p9.md",
      "  reason:  task-open",
    ]);
  });

  it("refuses a verb a moved document line is not at, with the frontier's own reason", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // The plan line reviewed the digest it then held; the document moved afterwards. The line
    // is REOPENED — it owes that review — so a `fix` request is not the round it would take, and
    // the refusal names the frontier's hop instead of claiming a closure.
    const planLine = RoundIdentity.lineWordOf("plan", "");
    fx.ledger.recordRound(planLine, { op: "review", cycle: 1 });
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    fx.ledger.recordDocReview(
      planLine,
      PLAN_REL,
      docBodyOf(readFileSync(path.join(fx.repo, PLAN_REL), "utf8")),
    );
    writeFileSync(
      path.join(fx.repo, PLAN_REL),
      `${readFileSync(path.join(fx.repo, PLAN_REL), "utf8")}\n\n`,
    );

    const request = { command: "fix", type: "plan" as const, plan: PLAN_REL };
    // The line's own cell says it: not open, not closed — reopened.
    const frame = fx.frame.of(request);
    expect(frame.kind).toBe("frame");
    if (frame.kind !== "frame") return;
    expect(frame.state).toBe("reopened");
    // And the refusal is the FRONTIER's own reason, the object the board renders beside it —
    // never a closure token claiming there is nothing here.
    const hop = fx.pipeline.hopOf(frame.pipeline);
    const refused = await fx.run.advance(request);
    expect(refused.kind).toBe("blocked");
    if (refused.kind !== "blocked" || refused.leg !== "line") return;
    expect(refused.verdict).toMatchObject({ ok: false, leg: "line", reason: hop.reason });
    expect(refused.hop?.reason).toBe(hop.reason);
  });

  it("names the drifted batch's own review, not the frontier's round", async () => {
    const fx = fixture();
    // A plan whose derived batches leave an EARLIER batch open: `[1,2] · [3] · [4]`, with the
    // frontier at `2,3` once task 1 closes.
    oneTaskPlan(fx, [
      { id: 1, dependsOn: "none" },
      { id: 2, dependsOn: "none" },
      { id: 3, dependsOn: "1" },
      { id: 4, dependsOn: "3" },
    ]);
    // The earlier wave closed on a clean review; the WIDE batch was reviewed and its brief has
    // moved since, while its carrier keeps a blocker so the line stays OPEN.
    fx.ledger.recordRound(RoundIdentity.lineWordOf("wave", "1"), { op: "implement", cycle: 1 });
    fx.ledger.recordRound(RoundIdentity.lineWordOf("wave", "1"), { op: "review", cycle: 1 });
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    fx.ledger.recordRound(RoundIdentity.lineWordOf("wave", "1,2"), {
      op: "implement",
      cycle: 1,
    });
    fx.ledger.recordRound(RoundIdentity.lineWordOf("wave", "1,2"), { op: "review", cycle: 2 });
    fx.carriedByKey.set("review:2", {
      findings: [{ severity: "blocker", summary: "row" }],
      status: null,
    });
    const reviewedBrief = "the brief the review bound\n";
    fx.ledger.recordReviewed(
      RoundIdentity.lineWordOf("wave", "1,2"),
      ReviewedIdentity.record("brief", PLAN_REL, reviewedBrief),
    );
    // Today's projection is a DIFFERENT body — the wide batch's brief moved.
    fx.briefBytes.reviewed = "today's projection\n";

    const request = { command: "review", type: "branch" as const, plan: PLAN_REL };
    const frame = fx.frame.of(request);
    expect(frame.kind).toBe("frame");
    if (frame.kind !== "frame") return;
    // The frontier is ANOTHER task group, so the two readers can disagree: the hop this face
    // owes is the drifted batch's review, and it is not the hop the frontier renders.
    const frontier = fx.pipeline.hopOf(frame.pipeline);
    expect(frontier.target?.id).not.toBe("1,2");
    const hop = fx.pipeline.briefDriftHopOf(frame.pipeline);
    expect(hop?.reason).toBe("brief-drift");
    expect(hop?.route).toEqual({ kind: "review" });
    expect(hop?.target).toEqual({ type: "wave", id: "1,2", plan: PLAN_REL });

    const refused = fx.lifecycle.lineRefusalOf(frame);
    expect(refused?.verdict).toMatchObject({ ok: false, leg: "line", reason: "brief-drift" });
    // The diagnosis is the BRIEF's own two ends — the wave layer, its own coordinate — and the
    // hop the refusal prescribes rides the verdict, so `next:` names the batch, not the frontier.
    expect(refused?.verdict).toMatchObject({ drift: { layer: "brief", line: "1,2" } });
    expect(refused?.hop?.target?.id).toBe("1,2");

    // The neighbour arm: with the projection the review bound, nothing moved and the wave face
    // answers its OPEN row — the frontier hop's own reason.
    fx.briefBytes.reviewed = reviewedBrief;
    expect(fx.pipeline.briefDriftHopOf(frame.pipeline)).toBeNull();
    expect(fx.lifecycle.lineRefusalOf(frame)?.verdict).toMatchObject({
      ok: false,
      leg: "line",
      reason: frontier.reason,
    });
  });

  it("answers the board's identity, a document row's header cells and the branch row", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const request = { command: "review", type: "phase-spec" as const, spec: SPEC_REL };
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    expect((await fx.run.advance(request)).kind).toBe("dispatch");
    const board = await fx.run.boardOf({ command: "board", type: "plan", plan: PLAN_REL });
    expect(board.kind).toBe("board");
    if (board.kind !== "board") return;
    // The header's value is the tree's own identity, and a document row carries the document's
    // declared header cells beside its label — the face spells neither.
    expect(board.slug).toBe(SLUG);
    const spec = board.rows.find(
      (row): row is Extract<BoardRow, { kind: "doc" }> =>
        row.kind === "doc" && row.line === "phase-spec",
    );
    expect(spec?.doc).toEqual({
      name: "2026-01-01-p9.md",
      version: "v0.1",
      title: "spec",
    });
    // The dispatched round wrote no carrier of its own (the child writes that file), so the
    // read face answers `unreadable` — "could not read" is its own conclusion, never a zero.
    expect(spec?.rounds).toEqual([
      {
        op: "review",
        cycle: 1,
        attempt: 1,
        passed: true,
        findings: { kind: "unreadable" },
        blockers: { kind: "unreadable" },
        blockerRows: [],
        notes: [],
      },
    ]);
    // The branch line is a row of its own, and a node board groups no phase.
    expect(board.rows.filter((row) => row.kind === "branch")).toHaveLength(1);
    expect(board.phases).toEqual([]);
  });

  it("reads the board's findings and blockers cells round by round", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    /** One carrier on the phase-spec line, as the child would have written it. */
    const carrier = (name: string, value: unknown): void => {
      writeFileSync(
        path.join(fx.repo, ".kairos/cdd/p9", name),
        `${JSON.stringify(value, null, 2)}\n`,
      );
    };
    // c1: a review round whose carrier holds three graded findings, two of them blocking —
    // the two cells count DIFFERENT things from one read.
    fx.ledger.recordRound("phase-spec", { op: "review", cycle: 1, attempt: 1 });
    carrier("phase-spec-review-1.c1.json", {
      status: "CHANGES_REQUESTED",
      findings: [
        { severity: "blocker", section: "§2", line: 31, summary: "the first one" },
        { severity: "blocker", summary: "the second one" },
        { severity: "warn", summary: "a warning" },
      ],
    });
    // c2: a fix round a ruling stopped — `round-blocked` is booked as the round's hard
    // violation, and the family is read off that STOP WORD, never the op.
    fx.ledger.recordRound("phase-spec", {
      op: "fix",
      cycle: 2,
      attempt: 1,
      violations: [{ grade: "hard", cause: "round-blocked", message: "the carrier refused" }],
    });
    // c3: a fix round that stopped on a hard `contract-violation` — the other ruling word.
    fx.ledger.recordRound("phase-spec", {
      op: "fix",
      cycle: 3,
      attempt: 1,
      violations: [{ grade: "hard", cause: "contract-violation", message: "refused" }],
    });
    // c4: a round whose carrier is not on the tree — the read answers `unreadable`, and the
    // unknown is never read as a zero.
    fx.ledger.recordRound("phase-spec", { op: "fix", cycle: 4, attempt: 1 });
    // c5: a clean review round, carrier present and empty — `0`, the neighbour arm of c4.
    fx.ledger.recordRound("phase-spec", { op: "review", cycle: 5, attempt: 1 });
    carrier("phase-spec-review-5.c5.json", { status: "APPROVED", findings: [] });
    // c6: BOTH conditions at once — a review round a ruling stopped AND a carrier that came
    // back with a blocker. A legal round the tree produces, and the one round that pins the
    // branch ORDER: the count is written first, so the reader is told this round RETURNED a
    // blocker rather than that a ruling held it.
    fx.ledger.recordRound("phase-spec", {
      op: "review",
      cycle: 6,
      attempt: 1,
      violations: [{ grade: "hard", cause: "round-blocked", message: "the door refused" }],
    });
    carrier("phase-spec-review-6.c6.json", {
      status: "CHANGES_REQUESTED",
      findings: [{ severity: "blocker", summary: "the one blocker" }],
    });
    // c7: c6 with its one finding demoted — nothing blocks the review any more, so the same
    // stop word answers `held`. The two arms differ in ONE cell, which is what makes the
    // order load-bearing rather than incidental.
    fx.ledger.recordRound("phase-spec", {
      op: "review",
      cycle: 7,
      attempt: 1,
      violations: [{ grade: "hard", cause: "round-blocked", message: "the door refused" }],
    });
    carrier("phase-spec-review-7.c7.json", {
      status: "CHANGES_REQUESTED",
      findings: [{ severity: "warn", summary: "the one warning" }],
    });

    const board = await fx.run.boardOf({ command: "board", type: "plan", plan: PLAN_REL });
    expect(board.kind).toBe("board");
    if (board.kind !== "board") return;
    const row = board.rows.find(
      (entry): entry is Extract<BoardRow, { kind: "doc" }> =>
        entry.kind === "doc" && entry.line === "phase-spec",
    );
    const rounds = row?.rounds ?? [];
    expect(rounds.map((round) => round.cycle)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    // c1: a count, and the blocking rows projected in the carrier's own order. The flag says
    // the round COMPLETED (no hard violation), the blocking state says it returned blockers —
    // two readings off one record, neither derived from the other.
    expect(rounds[0]?.findings).toEqual({ kind: "count", n: 3 });
    expect(rounds[0]?.passed).toBe(true);
    expect(rounds[0]?.blockers).toEqual({ kind: "count", n: 2 });
    expect(rounds[0]?.blockerRows).toEqual([
      { section: "§2", line: 31, summary: "the first one" },
      { summary: "the second one" },
    ]);
    // c2 / c3: both ruling words, both ops, one state.
    expect(rounds[1]?.blockers).toEqual({ kind: "held" });
    expect(rounds[2]?.blockers).toEqual({ kind: "held" });
    // c4: the unreadable arm, on both cells.
    expect(rounds[3]?.findings).toEqual({ kind: "unreadable" });
    expect(rounds[3]?.blockers).toEqual({ kind: "unreadable" });
    // c5: read and clean — a count of zero and a clear round, never `?`.
    expect(rounds[4]?.findings).toEqual({ kind: "count", n: 0 });
    expect(rounds[4]?.blockers).toEqual({ kind: "clear" });
    expect(rounds[4]?.blockerRows).toEqual([]);
    // c6: both branches apply — the count branch answers, because it is written first.
    expect(rounds[5]?.blockers).toEqual({ kind: "count", n: 1 });
    // c7: the same stopped review round with nothing blocking it — `held`, not `0`.
    expect(rounds[6]?.blockers).toEqual({ kind: "held" });
  });

  it("caps the blocking rows at three and keeps the carrier's order", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.ledger.recordRound("phase-spec", { op: "review", cycle: 1, attempt: 1 });
    writeFileSync(
      path.join(fx.repo, ".kairos/cdd/p9", "phase-spec-review-1.c1.json"),
      `${JSON.stringify(
        {
          status: "CHANGES_REQUESTED",
          findings: [
            { severity: "blocker", summary: "first" },
            { severity: "blocker", summary: "second" },
            { severity: "blocker", summary: "third" },
            { severity: "blocker", summary: "fourth" },
          ],
        },
        null,
        2,
      )}\n`,
    );
    const board = await fx.run.boardOf({ command: "board", type: "plan", plan: PLAN_REL });
    expect(board.kind).toBe("board");
    if (board.kind !== "board") return;
    const row = board.rows.find(
      (entry): entry is Extract<BoardRow, { kind: "doc" }> =>
        entry.kind === "doc" && entry.line === "phase-spec",
    );
    // The count is the whole set; the rows are the declared ceiling, in carrier order.
    expect(row?.rounds[0]?.blockers).toEqual({ kind: "count", n: 4 });
    expect(row?.rounds[0]?.blockerRows.map((entry) => entry.summary)).toEqual([
      "first",
      "second",
      "third",
    ]);
  });

  it("reads a tampered carrier as unreadable instead of refusing the board", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // A review round whose record froze a digest the bytes no longer digest to — the fifth
    // unreadable signal. It reaches the read face through the carrier read's own answer.
    fx.ledger.recordRound("phase-spec", {
      op: "review",
      cycle: 1,
      attempt: 1,
      carrierDigest: "0".repeat(64),
    });
    const tamperedValue = {
      status: "CHANGES_REQUESTED",
      findings: [{ severity: "blocker", summary: "the guard" }],
    };
    writeFileSync(
      path.join(fx.repo, ".kairos/cdd/p9", "phase-spec-review-1.c1.json"),
      `${JSON.stringify(tamperedValue, null, 2)}\n`,
    );
    const board = await fx.run.boardOf({ command: "board", type: "plan", plan: PLAN_REL });
    expect(board.kind).toBe("board");
    if (board.kind !== "board") return;
    const roundOf = (rows: readonly BoardRow[]): BoardRow | undefined =>
      rows.find(
        (entry): entry is Extract<BoardRow, { kind: "doc" }> =>
          entry.kind === "doc" && entry.line === "phase-spec",
      );
    const row = roundOf(board.rows);
    if (row === undefined || row.kind !== "doc") throw new Error("unreachable");
    // Both read cells answer 「could not read」: the tampered bytes are never judged as if the
    // round had produced them, and the board is a VALUE — nothing is thrown on the way out.
    expect(row.rounds[0]?.findings).toEqual({ kind: "unreadable" });
    expect(row.rounds[0]?.blockers).toEqual({ kind: "unreadable" });
    // The neighbour arm: the same bytes under the digest the record DOES hold read normally —
    // one graded finding, one of them blocking, so the two cells are counts and not `?`.
    const kept = fixture();
    oneTaskPlan(kept);
    kept.ledger.recordRound("phase-spec", {
      op: "review",
      cycle: 1,
      attempt: 1,
      carrierDigest: CarrierLine.digestOf(tamperedValue),
    });
    writeFileSync(
      path.join(kept.repo, ".kairos/cdd/p9", "phase-spec-review-1.c1.json"),
      `${JSON.stringify(tamperedValue, null, 2)}\n`,
    );
    const clean = await kept.run.boardOf({ command: "board", type: "plan", plan: PLAN_REL });
    expect(clean.kind).toBe("board");
    if (clean.kind !== "board") return;
    const read = roundOf(clean.rows);
    if (read === undefined || read.kind !== "doc") throw new Error("unreachable");
    expect(read.rounds[0]?.findings).toEqual({ kind: "count", n: 1 });
    expect(read.rounds[0]?.blockers).toEqual({ kind: "count", n: 1 });
  });

  it("composes a program row from the phase's board read and its registration row", () => {
    const passing = {
      op: "implement" as const,
      cycle: 1,
      attempt: 1,
      passed: true,
      findings: { kind: "count" as const, n: 0 },
      blockers: { kind: "clear" as const },
      blockerRows: [],
      notes: [],
    };
    const own: BoardOutcome = {
      kind: "board",
      slug: SLUG,
      rows: [
        { kind: "in-flight", state: { kind: "absent", locked: false } },
        {
          kind: "next",
          hop: {
            face: null,
            target: null,
            hop: null,
            to: null,
            reason: "task-open",
            route: null,
          },
        },
        {
          kind: "doc",
          line: "phase-spec",
          doc: { name: "2026-01-01-p9.md", version: "v0.1", title: "P9 spec" },
          rounds: [],
        },
        {
          kind: "wave",
          line: "tasks-1,2",
          tasks: [1, 2],
          frontier: false,
          closed: false,
          rounds: [passing],
        },
        { kind: "wave", line: "tasks-3", tasks: [3], frontier: true, closed: false, rounds: [] },
        { kind: "branch", state: "open", rounds: [] },
      ],
      facts: { orphans: [], crashed: [], refusal: { kind: "absent" } },
      observed: [],
      phases: [],
      registration: null,
      current: null,
    };
    const entry = {
      slug: SLUG,
      rel: "docs/kairos/specs/2026-01-01-p9-design.md" as RepoPath,
      ordinal: [9],
      board: own,
    };
    expect(
      Run.phaseOf(entry, {
        id: "P9",
        ordinal: [9],
        design: { readings: ["done"], files: ["2026-01-01-p9-design.md"] },
        plan: { readings: ["pending"], files: [] },
      }),
    ).toEqual({
      slug: SLUG,
      // The short name is the registration row's `#` cell, and the status is the charter's two
      // columns — a document's own declared `status:` is not a candidate for either.
      shortName: "P9",
      // The row sorts on the number its pairing met on, as a number array.
      ordinal: [9],
      status: { design: ["done"], plan: ["pending"] },
      // ONE Done cell, forwarded from the registration row so the board filters rows on a
      // single reading instead of re-deriving the rule from the two columns. A plan cell that
      // is not Done keeps the row out of that judgment.
      done: false,
      title: "P9 spec",
      // The wave cell counts a wave row's members only when that row's LAST `review` round
      // reads clear. `{1,2}` ran an `implement` round (its `passed` flag is true, but that is
      // not the judgement), `{3}` has not opened: no member is Done, out of 3.
      waveDone: 0,
      waveTotal: 3,
      cells: [
        { key: "spec", rounds: [] },
        { key: "branch", rounds: [] },
      ],
    });
    // The neighbour: the same wave row's last round is a `review` round whose blockers read
    // clear, so its two members are Done — 2 of 3.
    const reviewed = Run.phaseOf(
      {
        ...entry,
        board: {
          ...own,
          rows: own.rows.map((row) =>
            row.kind === "wave" && row.line === "tasks-1,2"
              ? { ...row, rounds: [{ ...passing, op: "review" as const }] }
              : row,
          ),
        },
      },
      {
        id: "P9",
        ordinal: [9],
        design: { readings: ["done"], files: ["2026-01-01-p9-design.md"] },
        plan: { readings: ["pending"], files: [] },
      },
    );
    expect(reviewed?.waveDone).toBe(2);
    expect(reviewed?.waveTotal).toBe(3);
    // A document with no paired registration row answers a NULL short name — the render face
    // prints `?` for it, never an empty string — and neither status column has a cell.
    const unpaired = Run.phaseOf(entry, null);
    expect(unpaired?.shortName).toBeNull();
    expect(unpaired?.status).toEqual({ design: [], plan: [] });
    // A usage answer is no row: a phase whose documents do not resolve never prints one.
    expect(
      Run.phaseOf(
        { ...entry, board: { kind: "usage", reason: { kind: "missing-plan-or-spec" } } },
        null,
      ),
    ).toBe(null);
  });

  it("names the unknown task from the plan, not from a literal list", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const unknown = await fx.run.advance(waveRequest({ tasks: "1,7" }));
    expect(unknown).toEqual({
      kind: "usage",
      reason: { kind: "unknown-task", command: "implement", task: 7 },
    });
    writeFileSync(
      path.join(fx.repo, PLAN_REL),
      planDoc([
        { id: 1, dependsOn: "none" },
        { id: 7, dependsOn: "1" },
      ]),
      "utf8",
    );
    const known = await fx.run.advance(waveRequest({ tasks: "1,7" }));
    expect(known.kind).not.toBe("usage");
  });

  it("reads a document line's state at the document the line is judged at", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    const request = { command: "review", type: "phase-spec" as const, spec: SPEC_REL };
    expect((await fx.run.advance(request)).kind).toBe("dispatch");
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("closed");
    // The document moves OUTSIDE the round: the line's state reopens — read at the document
    // the line is judged at, so another document's bytes can never answer for this line.
    const content = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
    writeFileSync(path.join(fx.repo, SPEC_REL), `${content}\nmoved outside the round\n`, "utf8");
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("reopened");
    // The board answers that line's row with its own rounds: the closure state is the
    // command's answer, and the row carries what it is judged on.
    const board = await fx.run.boardOf({ command: "board", type: "plan", plan: PLAN_REL });
    expect(board.kind).toBe("board");
    if (board.kind !== "board") return;
    const docRow = board.rows.find(
      (row): row is Extract<BoardRow, { kind: "doc" }> =>
        row.kind === "doc" && row.line === "phase-spec",
    );
    // The dispatched round wrote no carrier of its own (the child does), so the read face
    // answers `unreadable` — "could not read" is its own conclusion, never a zero.
    expect(docRow?.rounds).toEqual([
      {
        op: "review",
        cycle: 1,
        attempt: 1,
        passed: true,
        findings: { kind: "unreadable" },
        blockers: { kind: "unreadable" },
        blockerRows: [],
        notes: [],
      },
    ]);
  });
});

describe("the pre-dispatch refusals", () => {
  it("carries one checked row set across blocked, held, dispatch and preview", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const preview = await fx.run.previewOf(waveRequest());
    expect(preview.kind).toBe("pass");
    const dispatched = await fx.run.advance(waveRequest());
    expect(dispatched.kind).toBe("dispatch");
    if (preview.kind !== "pass" || dispatched.kind !== "dispatch") return;
    expect(dispatched.checked).toEqual(preview.checked);
    expect(dispatched.result.brief.endsWith("/brief.md")).toBe(true);

    const dirty = fixture();
    oneTaskPlan(dirty);
    dirty.assignments.clean = false;
    const blockedPreview = await dirty.run.previewOf(waveRequest());
    const blockedDispatch = await dirty.run.advance(waveRequest());
    expect(blockedPreview.kind).toBe("blocked");
    expect(blockedDispatch.kind).toBe("blocked");
    if (blockedPreview.kind !== "blocked" || blockedDispatch.kind !== "blocked") return;
    expect(blockedDispatch.checked).toEqual(blockedPreview.checked);
    expect(blockedDispatch.leg).toBe("structure");
    if (blockedDispatch.leg === "structure") {
      expect(blockedDispatch.verdict.gate).toBe("tree-clean");
    }
  });

  it("prints the ONE refs row on both the brief and the preview", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.refsTable.value = "refs: 1 resolved · 1 unresolved — docs/gone.md (line 2)";
    const preview = await fx.run.previewOf(waveRequest());
    expect(preview.kind).toBe("pass");
    if (preview.kind !== "pass") return;
    const landing = await fx.options.stepReads.brief(preview.frame);
    // ONE read answers both faces: a line that lands no brief still gets its table, and the row
    // the forecast prints is the byte-identical cell the landed brief appends.
    expect(preview.refs).toBe(landing.refs);
    expect(preview.refs).toBe(fx.refsTable.value);
    expect(landing.content).toContain(`${fx.refsTable.value}\n`);
  });

  it("answers a doc line's forecast from that same read, asked exactly once", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.refsTable.value = "refs: 1 resolved · 1 unresolved — docs/gone.md (line 2)";
    // A doc line lands no brief, so the forecast's row is the ONLY face its table reaches —
    // which is why the preview cannot be the place that skips it, and why it asks the read
    // ONCE: no second reference judgment, and no brief composed for a round that lands none.
    const preview = await fx.run.previewOf({
      command: "review",
      type: "phase-spec",
      spec: SPEC_REL,
    });
    expect(preview.kind).toBe("pass");
    if (preview.kind !== "pass") return;
    expect(preview.brief).toBe("");
    expect(preview.refs).toBe(fx.refsTable.value);
    expect(fx.refsTable.calls).toBe(1);
  });

  it("answers a held tree from both entries with one kind", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const held = {
      pid: 1,
      command: "implement",
      slug: SLUG,
      startedAt: FIXED_NOW,
      wave: "1",
      phase: "implement",
      cycle: 1,
      attempt: 1,
      plan: PLAN_REL,
      dispatchBase: null,
    };
    mkdirSync(fx.options.workspace.root.path, { recursive: true });
    writeFileSync(
      path.join(fx.options.workspace.root.path, InFlight.FILE),
      `${JSON.stringify(held, null, 2)}\n`,
      "utf8",
    );
    const preview = await fx.run.previewOf(waveRequest());
    const dispatched = await fx.run.advance(waveRequest());
    expect(preview.kind).toBe("held");
    expect(dispatched.kind).toBe("held");
    if (preview.kind !== "held" || dispatched.kind !== "held") return;
    expect(dispatched.checked).toEqual(preview.checked);
  });

  it("routes a carrier-only tree to the held face, and a bare absence to the pass face", async () => {
    // A record that never landed but left its carrier behind is the tree the `carrier-only`
    // word names: the structure leg passes (no holder to refuse), yet the tree is not free.
    // The preview routes it to the held face — `would record:` never claims a tree something
    // still holds — and the `checked:` row it prints is that exact reading.
    const fx = fixture();
    oneTaskPlan(fx);
    mkdirSync(Lock.carrierOf(path.join(fx.options.workspace.root.path, InFlight.FILE)), {
      recursive: true,
    });
    const carrierOnly = await fx.run.previewOf(waveRequest());
    expect(carrierOnly.kind).toBe("held");
    if (carrierOnly.kind !== "held") return;
    const row = carrierOnly.checked.find((checked) => checked.row === "in-flight");
    expect(row?.reading).toEqual({ kind: "in-flight", state: "carrier-only" });
    // The paired half: the SAME tree with the carrier removed is free, so the preview is the
    // pass face. The route condition is the carrier fact, not the absence.
    rmSync(Lock.carrierOf(path.join(fx.options.workspace.root.path, InFlight.FILE)), {
      recursive: true,
    });
    expect((await fx.run.previewOf(waveRequest())).kind).toBe("pass");
  });

  it("forecasts the pass face for a carrier-only tree the request is authorized to sweep", async () => {
    // The dead-record arm beside it reads the flag THROUGH the gate — a dead holder is refused
    // without `--cutover`, so the structure leg answers the held face for it. A carrier-only
    // tree cannot: an absent record passes the gate either way, so the flag is the route's own
    // last input. ONE tree, two requests, and the flag alone picks the face — the flagged one
    // answering what the same command really does (sweep the carrier, then record the round).
    const fx = fixture({ takeable: true });
    oneTaskPlan(fx);
    const carrier = Lock.carrierOf(path.join(fx.options.workspace.root.path, InFlight.FILE));
    mkdirSync(carrier, { recursive: true });
    expect((await fx.run.previewOf(waveRequest())).kind).toBe("held");
    const flagged = await fx.run.previewOf(waveRequest({ cutover: true }));
    expect(flagged.kind).toBe("pass");
    if (flagged.kind !== "pass") return;
    // One reading, two routes: the `checked:` row still names the carrier on both faces, so no
    // face of the flagged output claims the tree is `free`. What the flagged face PRINTS is
    // pinned over a real process by the smoke suite (one tree, both flags: the flagged run
    // carries the row and no takeover step, the unflagged one carries the step) and on the CLI
    // stub side by `commands.test.ts`; what this arm owns is that the forecast takes that face
    // at all.
    const row = flagged.checked.find((checked) => checked.row === "in-flight");
    expect(row?.reading).toEqual({ kind: "in-flight", state: "carrier-only" });
    // The forecast is the fact, not a promise: the same request without `--dry-run` sweeps the
    // carrier and dispatches.
    expect((await fx.run.advance(waveRequest({ cutover: true }))).kind).toBe("dispatch");
    expect(existsSync(carrier)).toBe(false);
  });

  it("answers the line leg's refusal before a carrier on a tree that carries both", async () => {
    // One request can be refused by both legs at once: the carrier stands with no record behind
    // it, and the line leg refuses this batch. The real dispatch answers the LINE refusal and
    // never reaches the occupancy, so the preview must answer that same refusal — the carrier
    // word's `--cutover` step would sweep nothing on this tree.
    const fx = fixture();
    oneTaskPlan(fx, [
      { id: 1, dependsOn: "none" },
      { id: 2, dependsOn: "none" },
    ]);
    mkdirSync(Lock.carrierOf(path.join(fx.options.workspace.root.path, InFlight.FILE)), {
      recursive: true,
    });
    const preview = await fx.run.previewOf(waveRequest({ tasks: "1" }));
    expect(preview.kind).toBe("refused");
    if (preview.kind !== "refused") return;
    expect(preview.verdict.reason).toBe(WAVE_GATE_REASON.split);
    // The route answers the refusal; it does not hide the state. The same `checked:` row still
    // names the carrier, so the two faces of one output do not disagree about the tree.
    const row = preview.checked.find((checked) => checked.row === "in-flight");
    expect(row?.reading).toEqual({ kind: "in-flight", state: "carrier-only" });
  });

  it("returns the write failure of the brief landing untouched", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.writes.fail = true;
    const outcome = await fx.run.advance(waveRequest());
    expect(outcome).toEqual({ kind: "write-failure", target: "brief.md" });
    expect(fx.runner.spawns).toBe(0);
    expect(fx.ledger.rounds(RoundIdentity.lineWordOf("wave", "1"))).toEqual([]);
  });

  it("returns the snapshot landing's own write failure after the brief landed", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const snapshotName = "tasks-1-implement-1.base.md";
    fx.writes.failOn = snapshotName;
    const outcome = await fx.run.advance(waveRequest());
    expect(outcome).toEqual({ kind: "write-failure", target: snapshotName });
    // The brief was written first (fixed write order), and the snapshot failure stopped the
    // dispatch before any child or round existed.
    expect(fx.writes.count).toBe(2);
    expect(fx.runner.spawns).toBe(0);
    expect(fx.ledger.rounds(RoundIdentity.lineWordOf("wave", "1"))).toEqual([]);
  });
});

describe("the takeover as a dispatch — liveness authorizes, identity counts", () => {
  /** One record on disk, hand-written because the takeover judges a record a PREVIOUS process
   *  left behind: `pid` 1 with the fixture instant reads out dead through the production
   *  liveness read (no pid-1 start time falls inside the reuse window of that instant). The
   *  carrier is a SEPARATE seed — the lock leaves its own directory, and a takeover that only
   *  cleared the record would still be refused by the library. */
  const seed = (
    fx: Fixture,
    cells: { cycle: number; attempt: number },
    withCarrier: boolean,
  ): void => {
    mkdirSync(fx.options.workspace.root.path, { recursive: true });
    writeFileSync(
      path.join(fx.options.workspace.root.path, InFlight.FILE),
      `${JSON.stringify(
        {
          pid: 1,
          command: "cdd implement --tasks 1",
          slug: SLUG,
          startedAt: FIXED_NOW,
          wave: "1",
          phase: "implement",
          cycle: cells.cycle,
          attempt: cells.attempt,
          plan: PLAN_REL,
          dispatchBase: null,
        },
        null,
        2,
      )}\n`,
      "utf8",
    );
    if (withCarrier) {
      mkdirSync(Lock.carrierOf(path.join(fx.options.workspace.root.path, InFlight.FILE)), {
        recursive: true,
      });
    }
  };
  const carrierOf = (fx: Fixture): string =>
    Lock.carrierOf(path.join(fx.options.workspace.root.path, InFlight.FILE));
  const recordOf = (fx: Fixture): string =>
    path.join(fx.options.workspace.root.path, InFlight.FILE);

  it("takes over a dead record that names ANOTHER round — the dispatch proceeds and no abort is counted", async () => {
    // Authorization is liveness alone: a record a dead process left behind is takeable whatever
    // round it names. Identity's one answer is the counter's — this record names cycle 9, so the
    // takeover is not this round's abort.
    const fx = fixture({ takeable: true, namesThisRound: false, reopenRequested: true });
    oneTaskPlan(fx);
    seed(fx, { cycle: 9, attempt: 1 }, true);
    expect(fx.ledger.read()?.harnessAbortCount ?? 0).toBe(0);
    const outcome = await fx.run.advance(waveRequest({ cutover: true }));
    expect(outcome.kind).toBe("dispatch");
    expect(fx.runner.spawns).toBe(1);
    expect(existsSync(recordOf(fx))).toBe(false);
    expect(existsSync(carrierOf(fx))).toBe(false);
    expect(fx.ledger.read()?.harnessAbortCount ?? 0).toBe(0);
  });

  it("leaves the same record and carrier standing without the flag — the paired half", async () => {
    // The fixture and the desired effect differ by ONE cell: the same takeable record without
    // `--cutover`. The gate refuses the dead holder (the flag is what lifts it), so the
    // occupancy is never entered and the two facts stay on disk.
    const fx = fixture({ takeable: true, namesThisRound: true, reopenRequested: true });
    oneTaskPlan(fx);
    seed(fx, { cycle: 1, attempt: 1 }, true);
    const outcome = await fx.run.advance(waveRequest());
    expect(outcome.kind).toBe("held");
    expect(fx.runner.spawns).toBe(0);
    expect(existsSync(recordOf(fx))).toBe(true);
    expect(existsSync(carrierOf(fx))).toBe(true);
    expect(fx.ledger.read()?.harnessAbortCount ?? 0).toBe(0);
  });

  it("counts the takeover only when the record names THIS round", async () => {
    const fx = fixture({ takeable: true, namesThisRound: true, reopenRequested: true });
    oneTaskPlan(fx);
    seed(fx, { cycle: 1, attempt: 1 }, true);
    // The whole chain, end to end: the gate's leg ① reaches `occupy`, the takeover clears the
    // carrier, and the killed attempt it took over lands on the ledger's ONE abort counter.
    // Read back from the ledger document itself — a spy on the seam proves only that the seam was
    // reached, not that the count landed where the next reader will look for it.
    expect(fx.ledger.read()?.harnessAbortCount ?? 0).toBe(0);
    const outcome = await fx.run.advance(waveRequest({ cutover: true }));
    expect(outcome.kind).toBe("dispatch");
    expect(fx.runner.spawns).toBe(1);
    // The carrier is the TAKEOVER's to clear — no second `rmSync` behind its back.
    expect(existsSync(carrierOf(fx))).toBe(false);
    expect(fx.ledger.read()?.harnessAbortCount).toBe(1);
  });

  it("a killed attempt books no row in the `waves`", async () => {
    // The round the harness abort kills never returns from its body, and the booking is what
    // runs after that return (`Lifecycle.#book`) — so the ledger must come out of the attempt
    // byte for byte: no wave row, no round.
    const fx = fixture({ takeable: true, namesThisRound: true, reopenRequested: true });
    oneTaskPlan(fx);
    seed(fx, { cycle: 1, attempt: 1 }, true);
    fx.runner.kills = true;
    const before = fx.ledger.read()?.waves ?? [];
    expect(fx.ledger.read()?.harnessAbortCount ?? 0).toBe(0);
    await expect(fx.run.advance(waveRequest({ cutover: true }))).rejects.toThrow(
      "the harness killed the round",
    );
    // Both halves of the same fact: the killed attempt reaches the abort counter — the ONE cell
    // the takeover writes — and books no row.
    expect(fx.ledger.read()?.waves ?? []).toEqual(before);
    expect(fx.ledger.read()?.waves ?? []).toEqual([]);
    expect(fx.ledger.read()?.harnessAbortCount).toBe(1);
  });
});

describe("the settle point", () => {
  it("lands a refused dispatch's own record and clears it on an approved one", async () => {
    const refused = fixture();
    oneTaskPlan(refused);
    refused.assignments.clean = false;
    const blocked = await refused.run.advance(waveRequest());
    expect(blocked.kind).toBe("blocked");
    const standing = refused.refusal.readRaw();
    expect(standing.kind).toBe("standing");
    if (standing.kind !== "standing") return;
    expect(standing.facts).toMatchObject({
      station: "tree-clean",
      detail: "dirty-tree",
      type: "wave",
    });
    // A preview on the same tree changes neither side.
    await refused.run.previewOf(waveRequest());
    expect(refused.refusal.readRaw()).toEqual(standing);

    const approved = fixture();
    oneTaskPlan(approved);
    approved.refusal.write({
      slug: SLUG,
      op: "implement",
      type: "wave",
      cycle: 1,
      attempt: 1,
      station: "tree-clean",
      detail: "tree-clean",
    });
    expect(approved.refusal.readRaw().kind).toBe("standing");
    await approved.run.previewOf(waveRequest());
    expect(approved.refusal.readRaw().kind).toBe("standing");
    const dispatches = await approved.run.advance(waveRequest());
    expect(dispatches.kind).toBe("dispatch");
    expect(approved.refusal.readRaw()).toEqual({ kind: "absent" });
  });
});

describe("the six hop cells", () => {
  const routes = new NextRoutes();
  const target = { type: "wave" as const, id: "1,2", plan: PLAN_REL };

  it("reads each cell out of the route it is handed", () => {
    const opened = routes.nextOf({
      target,
      route: { kind: "next-wave", tasks: "1,2" },
      verdict: "wave",
      gate: { docDrift: false, briefDrift: false },
    });
    expect(opened).toEqual({
      face: "wave",
      target,
      hop: "implement",
      to: null,
      reason: "task-open",
      route: { kind: "next-wave", tasks: "1,2" },
    });
    const pendingFix = routes.nextOf({
      target,
      route: { kind: "fix" },
      verdict: "wave",
      gate: { docDrift: false, briefDrift: false },
    });
    expect(pendingFix.reason).toBe("pending-fix");
    expect(pendingFix.hop).toBe("fix");
    const drifted = routes.nextOf({
      target,
      route: { kind: "review" },
      verdict: "wave",
      gate: { docDrift: false, briefDrift: true },
    });
    expect(drifted.reason).toBe("brief-drift");
    const closed = routes.nextOf({
      target,
      route: { kind: "done" },
      verdict: "wave",
      gate: { docDrift: false, briefDrift: false },
    });
    expect(closed.to).toEqual(PIPELINE_NEXT.wave);
    expect(closed.reason).toBe("closed-line");
    const failed = routes.nextOf({
      target: null,
      route: null,
      verdict: "terminal",
      gate: { docDrift: false, briefDrift: false },
    });
    expect(failed).toEqual({
      face: null,
      target: null,
      hop: null,
      to: null,
      reason: "face-closed",
      route: null,
    });
  });

  it("hands the fix hop the requesting carrier's own coordinates, and invents none", () => {
    const requesting = {
      reviews: "docs/kairos/plans/p9-review-1.json",
      rulings: "docs/kairos/plans/p9-review-1.rulings.json",
    };
    const carried = routes.routeOf({
      phase: "review",
      status: null,
      findings: [{ severity: "blocker", summary: "row" }],
      readyBatch: [],
      requesting,
    });
    expect(carried).toEqual({ kind: "fix", ...requesting });
    // No carrier, no payload: the absent coordinate stays absent rather than invented.
    expect(
      routes.routeOf({
        phase: "review",
        status: null,
        findings: [{ severity: "blocker", summary: "row" }],
        readyBatch: [],
      }),
    ).toEqual({ kind: "fix" });
    // The same payload leaves a LINE's route through its carried record, not a second read.
    const line = new LinePhase({
      facts: {
        rounds: () => [
          {
            op: "review",
            cycle: 1,
            attempt: 1,
            dispatchBase: null,
            verdict: { treeClean: true, targetAction: true },
            violations: [],
            carrierDigest: null,
          },
        ],
        docDriftOf: () => null,
        reviewedOf: () => null,
      },
      carried: () => ({
        findings: [{ severity: "blocker", summary: "row" }],
        status: null,
        requesting,
      }),
      text: () => null,
    });
    expect(line.routeOf("branch", "branch", null)).toEqual({ kind: "fix", ...requesting });
  });

  it("routes a fix round by its blockers alone", () => {
    const reopened = routes.routeOf({
      phase: "fix",
      status: null,
      findings: [{ severity: "blocker", summary: "row" }],
      readyBatch: [],
    });
    expect(reopened).toEqual({ kind: "review" });
    const closed = routes.routeOf({
      phase: "fix",
      status: null,
      findings: [{ severity: "warn", summary: "note" }],
      readyBatch: [],
    });
    expect(closed).toEqual({ kind: "done" });
  });
});

describe("the wave gate", () => {
  const request = (ids: readonly number[]) => new Set(ids);
  const input = (fx: Fixture, graph: TaskGraph, closed: readonly number[] = []): WaveInput => ({
    graph,
    closed: new Set(closed),
    waves: fx.ledger.waveLines(),
    phaseOf: () => "implement",
  });
  const graphOf = (tasks: readonly { readonly id: number; readonly dependsOn: string }[]) =>
    new TaskGraph(TaskBlocks.parse(planBody(tasks), "plan"), translate);

  it("reports the mixed batch and not the append case", () => {
    const fx = fixture();
    const graph = graphOf([
      { id: 1, dependsOn: "none" },
      { id: 2, dependsOn: "none" },
    ]);
    const mixed = fx.waveGate.vet(request([2]), "implement", input(fx, graph, [1]));
    expect(mixed.reason).toBe(WAVE_GATE_REASON.mixedBatch);
    const allOpen = fx.waveGate.vet(request([2]), "implement", input(fx, graph));
    expect(allOpen.reason).not.toBe(WAVE_GATE_REASON.mixedBatch);
  });

  it("reports a too-wide derived wave before the exact read, and a too-wide request", () => {
    const fx = fixture();
    const wide = graphOf([
      { id: 1, dependsOn: "none" },
      { id: 2, dependsOn: "none" },
      { id: 3, dependsOn: "none" },
      { id: 4, dependsOn: "none" },
    ]);
    expect(fx.waveGate.vet(request([1]), "implement", input(fx, wide)).reason).toBe(
      WAVE_GATE_REASON.waveTooWide,
    );
    const narrow = graphOf([
      { id: 1, dependsOn: "none" },
      { id: 2, dependsOn: "none" },
      { id: 3, dependsOn: "1" },
      { id: 4, dependsOn: "2" },
    ]);
    expect(fx.waveGate.vet(request([1, 2, 3, 4]), "implement", input(fx, narrow)).reason).toBe(
      WAVE_GATE_REASON.tooManyTasks,
    );
    expect(fx.waveGate.vet(request([1, 2]), "implement", input(fx, narrow)).ok).toBe(true);
  });

  it("reports the split and the wrong phase, and approves their neighbours", () => {
    const fx = fixture();
    const graph = graphOf([
      { id: 1, dependsOn: "none" },
      { id: 2, dependsOn: "none" },
    ]);
    expect(fx.waveGate.vet(request([1]), "implement", input(fx, graph)).reason).toBe(
      WAVE_GATE_REASON.split,
    );
    expect(fx.waveGate.vet(request([1, 2]), "implement", input(fx, graph)).ok).toBe(true);
    const wrong = fx.waveGate.vet(request([1, 2]), "fix", {
      ...input(fx, graph),
      phaseOf: () => "review",
    });
    expect(wrong.reason).toBe(WAVE_GATE_REASON.wrongPhase);
    expect(wrong.open).toEqual([1, 2]);
    expect(wrong.phases).toEqual([
      { task: 1, phase: "review" },
      { task: 2, phase: "review" },
    ]);
  });

  it("takes its five tokens from the one table and spells none itself", () => {
    const lineKeys = Object.values(DISPATCH_REASON).filter((row) => row.leg === "line");
    const waveRows = new Set<string>(Object.values(WAVE_GATE_REASON));
    expect(waveRows.size).toBe(5);
    for (const token of waveRows) {
      expect(lineKeys.map((row) => row.token)).toContain(token);
    }
    const text = readFileSync(path.join(ADVANCE_DIR, "wave.ts"), "utf8");
    for (const token of waveRows) expect(text).not.toContain(`"${token}"`);
    for (const token of Object.values(DISPATCH_REASON).map((row) => row.token)) {
      if (token === "split" || token === "graph") continue;
      expect(text).not.toContain(`"${token}"`);
    }
  });
});

describe("the drift reopen and the closure terminal", () => {
  it("reopens a reviewed document that moved outside the round", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // A review round is done when its carrier carries a findings array, so the fixture
    // states the empty conclusion its carrier would hold.
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    // The reviewed digest is bound by a REAL dispatch: the review round's booking writes the
    // document line's own cell, under that line's word.
    const reviewed = await fx.run.advance({
      command: "review",
      type: "phase-spec",
      spec: SPEC_REL,
    });
    expect(reviewed.kind).toBe("dispatch");
    expect(fx.ledger.docLines().map((line) => line.line)).toEqual(["phase-spec"]);
    const content = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
    expect(fx.ledger.docHashOf("phase-spec")).toBe(ReviewedIdentity.hashOf(docBodyOf(content)));
    // The booking hands the ledger the document's PATH beside the digest — the cell's two
    // layers, in the shape the shipped engine wrote. The line's own word would make the cell
    // name a face instead of the file the round read.
    expect(fx.ledger.reviewedOf("phase-spec")?.path).toBe(SPEC_REL);
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("closed");
    writeFileSync(path.join(fx.repo, SPEC_REL), `${content}\nagain\n`, "utf8");
    expect(fx.lines.reopenedAt("phase-spec", "phase-spec", SPEC_REL)).toBe(true);
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("reopened");
  });

  it("reopens a pending fix onto its review when the document drifts, and keeps the fix when it does not", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "warn", summary: "a warn" }],
      status: null,
    });
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
    const hopOf = () => {
      const frame = fx.frame.of({ command: "review", type: "phase-spec", spec: SPEC_REL });
      if (frame.kind !== "frame") throw new Error("the fixture's frame did not assemble");
      return fx.pipeline.hopOf({ ...frame.pipeline, graph: null, planPath: null });
    };
    // Neighbour arm — an un-drifted pending fix keeps its `fix` hop and the `pending-fix`
    // reason; a registration write leaves the reviewed BODY alone, so `driftPairOf` stays null
    // and the route does not move.
    const reviewed = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
    expect(fx.lines.driftPairOf("phase-spec", SPEC_REL)).toBeNull();
    expect(fx.lines.routeOf("phase-spec", "phase-spec", SPEC_REL)).toEqual({ kind: "fix" });
    expect(fx.lines.phaseOf("phase-spec", "phase-spec", SPEC_REL)).toBe("fix");
    expect(fx.lines.reopenedAt("phase-spec", "phase-spec", SPEC_REL)).toBe(false);
    expect(hopOf().route).toEqual({ kind: "fix" });
    expect(hopOf().reason).toBe("pending-fix");
    writeFileSync(
      path.join(fx.repo, SPEC_REL),
      reviewed.replace("version: v0.1", "version: v0.2"),
      "utf8",
    );
    expect(fx.lines.driftPairOf("phase-spec", SPEC_REL)).toBeNull();
    expect(fx.lines.routeOf("phase-spec", "phase-spec", SPEC_REL)).toEqual({ kind: "fix" });
    expect(hopOf().reason).toBe("pending-fix");
    // Violation arm — the reviewed body moved, so drift outranks the pending fix: the route,
    // the line phase and the hop all name the review the movement owes, with the existing
    // `doc-drift` reason.
    const bumped = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
    writeFileSync(path.join(fx.repo, SPEC_REL), `${bumped}\nbackfill in round\n`, "utf8");
    expect(fx.lines.reopenedAt("phase-spec", "phase-spec", SPEC_REL)).toBe(true);
    expect(fx.lines.routeOf("phase-spec", "phase-spec", SPEC_REL)).toEqual({ kind: "review" });
    expect(fx.lines.phaseOf("phase-spec", "phase-spec", SPEC_REL)).toBe("review");
    expect(hopOf().route).toEqual({ kind: "review" });
    expect(hopOf().reason).toBe("doc-drift");
    // The pending `fix` request is refused with the drift reason, while the `review` request
    // the hop names is the one that dispatches.
    const refused = await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
    expect(refused.kind).toBe("blocked");
    if (refused.kind !== "blocked") return;
    expect(refused.leg).toBe("line");
    if (refused.leg !== "line") return;
    expect(refused.verdict.reason).toBe("doc-drift");
    fx.carriedByKey.set("review:2", { findings: [], status: null });
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
  });

  it("keeps a pending fix when the drift read has no evidence", () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // No recorded digest: a pending-fix line nobody bound still answers `fix`.
    fx.ledger.recordRound("phase-spec", { op: "review", cycle: 1 });
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "warn", summary: "a warn" }],
      status: null,
    });
    expect(fx.lines.driftPairOf("phase-spec", SPEC_REL)).toBeNull();
    expect(fx.lines.reopenedAt("phase-spec", "phase-spec", SPEC_REL)).toBe(false);
    expect(fx.lines.routeOf("phase-spec", "phase-spec", SPEC_REL)).toEqual({ kind: "fix" });
    // An unreadable document: a digest is recorded, but today's bytes cannot be read — no
    // drift evidence, so the pending fix stays.
    fx.ledger.recordDocReview(
      "phase-spec",
      SPEC_REL,
      docBodyOf(readFileSync(path.join(fx.repo, SPEC_REL), "utf8")),
    );
    rmSync(path.join(fx.repo, SPEC_REL));
    expect(fx.lines.driftPairOf("phase-spec", SPEC_REL)).toBeNull();
    expect(fx.lines.reopenedAt("phase-spec", "phase-spec", SPEC_REL)).toBe(false);
    expect(fx.lines.routeOf("phase-spec", "phase-spec", SPEC_REL)).toEqual({ kind: "fix" });
  });

  it("holds the frontier at the drifted identity document, above an open branch line", () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // The two doc faces below the identity document are CLOSED: each reviewed the bytes it
    // then held. The wave face is drained, so the order's last face is the one in play.
    for (const [word, rel] of [
      [RoundIdentity.lineWordOf("phase-spec"), SPEC_REL],
      [RoundIdentity.lineWordOf("plan"), PLAN_REL],
    ] as const) {
      fx.ledger.recordRound(word, { op: "review", cycle: 1 });
      fx.ledger.recordDocReview(
        word,
        rel,
        docBodyOf(readFileSync(path.join(fx.repo, rel), "utf8")),
      );
    }
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    const wave = RoundIdentity.lineWordOf("wave", "1");
    fx.ledger.recordRound(wave, { op: "implement", cycle: 1 });
    fx.ledger.recordRound(wave, { op: "review", cycle: 1 });
    // The branch line is OPEN — its own review carried a blocker, so the fix hop below it is
    // ready and awaits nothing upstream.
    const branch = RoundIdentity.lineWordOf("branch");
    fx.ledger.recordRound(branch, { op: "review", cycle: 2 });
    fx.carriedByKey.set("review:2", {
      findings: [{ severity: "blocker", summary: "row" }],
      status: null,
    });
    const input = () => ({
      specType: "phase-spec" as const,
      specPath: SPEC_REL,
      planPath: PLAN_REL,
      graph: TaskGraph.parse(readFileSync(path.join(fx.repo, PLAN_REL), "utf8"), translate),
    });
    expect(fx.pipeline.closedTasks()).toEqual(new Set([1]));
    // Nothing moved: the identity face is closed, so the frontier is the branch line's own.
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("closed");
    const downstream = fx.pipeline.hopOf(input());
    expect(downstream.target?.type).toBe("branch");
    expect(downstream.reason).toBe("pending-fix");
    // The neighbour arm — the identity document's BODY moves past the digest its review
    // bound. The face reopens, and the order holds it ABOVE the branch line that is also
    // waiting: `next:` names the review the identity document owes, never the branch's round.
    const spec = path.join(fx.repo, SPEC_REL);
    writeFileSync(spec, `${readFileSync(spec, "utf8")}\nagain\n`, "utf8");
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("reopened");
    const upstream = fx.pipeline.hopOf(input());
    expect(upstream.target).toEqual({ type: "phase-spec", id: SPEC_REL });
    expect(upstream.route).toEqual({ kind: "review" });
    expect(upstream.reason).toBe("doc-drift");
  });

  it("digests the reviewed BODY, so a registration write never reopens the line", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
    const reviewed = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
    // The recorded cell is a digest of the document's BODY — the projection every consumer
    // workspace already holds — so a frozen 40-hex cell still compares here, and the raw file
    // is deliberately NOT what it digests.
    const cell = fx.ledger.docHashOf("phase-spec");
    expect(cell).toBe(ReviewedIdentity.hashOf(docBodyOf(reviewed)));
    expect(cell).toMatch(/^[0-9a-f]{40}$/);
    expect(cell).not.toBe(ReviewedIdentity.hashOf(reviewed));
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("closed");
    // The front-matter head is a closed-out registration: a version bump moves the file, never
    // the body the round read.
    writeFileSync(
      path.join(fx.repo, SPEC_REL),
      reviewed.replace("version: v0.1", "version: v0.2"),
      "utf8",
    );
    expect(fx.lines.reopenedAt("phase-spec", "phase-spec", SPEC_REL)).toBe(false);
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("closed");
    // A `## Change history` row is the other registration face — the same answer.
    const bumped = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
    writeFileSync(
      path.join(fx.repo, SPEC_REL),
      `${bumped}\n## Change history\n\n- v0.3 — the review landed\n`,
      "utf8",
    );
    expect(fx.lines.reopenedAt("phase-spec", "phase-spec", SPEC_REL)).toBe(false);
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("closed");
    // A substantive body edit is the movement the reopen exists for.
    const registered = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
    writeFileSync(
      path.join(fx.repo, SPEC_REL),
      registered.replace("plan: p9", "plan: p9, edited"),
      "utf8",
    );
    expect(fx.lines.reopenedAt("phase-spec", "phase-spec", SPEC_REL)).toBe(true);
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("reopened");
  });

  it("binds a completed fix's revision, so its own edits never reopen the line", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // A warn-only review routes the fix hop; the fix edits the spec, covers the request and
    // starts the re-review hop the same warn would have named.
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "warn", summary: "a warn" }],
      status: null,
    });
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
    const preFix = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
    const postFix = `${preFix}\nthe fix's own edit\n`;
    fx.requesting.findings = [{ severity: "warn", summary: "a warn" }];
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      dispositions: { "1": { status: "fixed" } },
    });
    // The fix's own commit touched the document it judges — landed AT the binding's own read,
    // so the request sees the reviewed bytes (drift would turn the pending fix into a review)
    // while the binding reads the post-fix revision.
    fx.touchedDoc.value = true;
    fx.touchedDoc.onRead = () => {
      writeFileSync(path.join(fx.repo, SPEC_REL), postFix, "utf8");
    };
    const fix = await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
    expect(fix.kind).toBe("dispatch");
    if (fix.kind !== "dispatch") return;
    expect(fix.result.round.verdict.targetAction).toBe(true);
    // The binding moved with the round: the recorded digest is the POST-fix revision, so the
    // fix's own bytes are not a drift against the line it just concluded.
    expect(fx.ledger.docHashOf("phase-spec")).toBe(ReviewedIdentity.hashOf(docBodyOf(postFix)));
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).not.toBe("reopened");
    // The WRITE side projects too: a registration write after the fix (a version bump) is not
    // a body move, so the line keeps the digest the fix bound.
    writeFileSync(
      path.join(fx.repo, SPEC_REL),
      postFix.replace("version: v0.1", "version: v0.2"),
      "utf8",
    );
    expect(fx.lines.reopenedAt("phase-spec", "phase-spec", SPEC_REL)).toBe(false);
    // ONE review batch, whatever the fix wrote: a fix moves the recorded digest, it is not a
    // second review of the line.
    expect(fx.ledger.docLines().map((line) => line.batch)).toEqual([1]);
  });

  it("binds the reviewed coordinate as the document's path, whichever writer booked it", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "warn", summary: "a warn" }],
      status: null,
    });
    // The REVIEW writer books the line's first digest, and the coordinate it hands over with
    // that digest is the document the round read — `frame.doc`, never the line's own word. A
    // word there would leave one column carrying two meanings and leave an identity derived
    // from the document's path unable to match its own row.
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
    expect(fx.ledger.reviewedOf("phase-spec")?.path).toBe(SPEC_REL);
    expect(fx.ledger.reviewedOf("phase-spec")?.kind).toBe("document");
    // …and the FIX writer moves the same cell on the same coordinate layer: the round that
    // edited the document hands over the document, so the two writers cannot disagree about
    // what the column means. Both halves are read back off the PERSISTED row, not off a cell
    // the booking kept in memory.
    fx.requesting.findings = [{ severity: "warn", summary: "a warn" }];
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      dispositions: { "1": { status: "fixed" } },
    });
    fx.touchedDoc.value = true;
    const fix = await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
    expect(fix.kind).toBe("dispatch");
    expect(fx.ledger.reviewedOf("phase-spec")?.path).toBe(SPEC_REL);
    expect(fx.ledger.reviewedOf("phase-spec")?.path).not.toBe("phase-spec");
    expect(fx.ledger.reviewedOf("phase-spec")?.kind).toBe("document");
  });

  it("routes a closed document line to the closure when its fix bound its own bytes, and to the review when it did not", async () => {
    // The hop after a fix on a document line, read off `NextRoutes#nextOf` through the
    // injected `touchedDoc` fixture — the BOOLEAN's routing consequence, not the guard that
    // produced it (the guard itself is pinned on the production read in `reads.test.ts`).
    const hopAfterFix = async (touched: boolean) => {
      const fx = fixture();
      oneTaskPlan(fx);
      fx.carriedByKey.set("review:1", {
        findings: [{ severity: "warn", summary: "a warn" }],
        status: null,
      });
      expect(
        (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
      ).toBe("dispatch");
      const preFix = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
      fx.requesting.findings = [{ severity: "warn", summary: "a warn" }];
      fx.carriedByKey.set("fix:1", {
        findings: null,
        status: "APPROVED",
        dispositions: { "1": { status: "fixed" } },
      });
      fx.touchedDoc.value = touched;
      // Land the fix's own edit at the binding's read: the request must see the reviewed bytes
      // so the fix is admitted, and the binding must read the bytes the fix produced.
      fx.touchedDoc.onRead = () => {
        writeFileSync(path.join(fx.repo, SPEC_REL), `${preFix}\nthe fix's own edit\n`, "utf8");
      };
      expect(
        (await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL })).kind,
      ).toBe("dispatch");
      const frame = fx.frame.of({ command: "review", type: "phase-spec", spec: SPEC_REL });
      expect(frame.kind).toBe("frame");
      if (frame.kind !== "frame") throw new Error("the fixture's frame did not assemble");
      // The doc line's own seat: a phase whose plan is not written yet is exactly the #561
      // shape (`planPath === null`), so the hop is read over that input.
      return fx.pipeline.hopOf({ ...frame.pipeline, graph: null, planPath: null });
    };
    // Touched: the fix bound the bytes it produced, so the line closes on them and the hop is
    // the closure side — no dispatchable hop, the closed line's own entry.
    const bound = await hopAfterFix(true);
    expect(bound.reason).toBe("closed-line");
    expect(bound.hop).toBeNull();
    expect(NextRoutes.onExitSide(bound.route)).toBe(true);
    expect(bound.route).not.toEqual({ kind: "review" });
    // Untouched: nothing was bound, the document moved past the reviewed digest, and the SAME
    // fixture answers the drift reopen.
    const unbound = await hopAfterFix(false);
    expect(unbound.route).toEqual({ kind: "review" });
    expect(unbound.reason).toBe("doc-drift");
  });

  it("keeps an untouched fix from binding bytes it never delivered", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "warn", summary: "a warn" }],
      status: null,
    });
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
    const reviewed = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
    expect(fx.ledger.docHashOf("phase-spec")).toBe(ReviewedIdentity.hashOf(docBodyOf(reviewed)));
    // The line is open at its pending fix hop — the fix hop is the one owed while the
    // document still equals the reviewed digest.
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("open");
    expect(fx.lines.routeOf("phase-spec", "phase-spec", SPEC_REL)).toEqual({ kind: "fix" });
    // The document moves during the fix's own booking — an edit the fix round did NOT deliver
    // (its commits never touched the document it judges), so the untouched fix binds nothing:
    // the movement is NOT laundered into "reviewed", and the line keeps saying it moved.
    fx.requesting.findings = [{ severity: "warn", summary: "a warn" }];
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      dispositions: { "1": { status: "fixed" } },
    });
    fx.touchedDoc.value = false;
    fx.touchedDoc.onRead = () => {
      writeFileSync(path.join(fx.repo, SPEC_REL), `${reviewed}\namended out of round\n`, "utf8");
    };
    const fix = await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
    expect(fix.kind).toBe("dispatch");
    if (fix.kind !== "dispatch") return;
    expect(fix.result.round.verdict.targetAction).toBe(true);
    expect(fx.ledger.docHashOf("phase-spec")).toBe(ReviewedIdentity.hashOf(docBodyOf(reviewed)));
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("reopened");
    // No review batch was opened by the fix either.
    expect(fx.ledger.docLines().map((line) => line.batch)).toEqual([1]);
  });

  it("binds a fix's own edit on both of its states — completed, and incomplete but touching", async () => {
    // ONE bind point, two states. A completed fix binds the revision it produced (the covering
    // half, unchanged by this round); a fix whose own commits edited the document it judges
    // binds it too, even when the round completed nothing (the half the `!completed` early
    // return used to drop). Both are the same fact read from the other side: the round's bytes
    // are on disk, so the pre-fix digest would reopen the line as `doc-drift` for an edit no
    // later round made.
    const afterFix = async (completed: boolean) => {
      const fx = fixture();
      oneTaskPlan(fx);
      fx.carriedByKey.set("review:1", {
        findings: [{ severity: "warn", summary: "a warn" }],
        status: null,
      });
      expect(
        (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
      ).toBe("dispatch");
      const preFix = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
      const postFix = `${preFix}\nthe fix's own edit\n`;
      fx.requesting.findings = [{ severity: "warn", summary: "a warn" }];
      // The rows the criterion judges: the requested finding is covered in both arms, and the
      // incomplete arm adds one naming no review ever reported — the ONE shape that books a
      // hard violation while the round still leaves its own bytes behind.
      fx.carriedByKey.set("fix:1", {
        findings: null,
        status: "APPROVED",
        dispositions: completed
          ? { "1": { status: "fixed" } }
          : { "1": { status: "fixed" }, F9: { status: "fixed" } },
      });
      fx.touchedDoc.value = true;
      // Land the fix's own edit at the binding's read: the request sees the reviewed bytes and
      // the binding reads the revision the fix produced.
      fx.touchedDoc.onRead = () => {
        writeFileSync(path.join(fx.repo, SPEC_REL), postFix, "utf8");
      };
      const fix = await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
      expect(fix.kind).toBe("dispatch");
      if (fix.kind !== "dispatch") throw new Error("the fix round was not dispatched");
      expect(fix.result.round.verdict.targetAction).toBe(completed);
      const frame = fx.frame.of({ command: "review", type: "phase-spec", spec: SPEC_REL });
      if (frame.kind !== "frame") throw new Error("the fixture's frame did not assemble");
      // The doc line's own seat: a phase whose plan is not written yet is the `#561` shape, so
      // the hop is read over that input (`planPath === null`).
      const hop = fx.pipeline.hopOf({ ...frame.pipeline, graph: null, planPath: null });
      return { fx, hop, postFix };
    };
    const covered = await afterFix(true);
    expect(covered.fx.ledger.docHashOf("phase-spec")).toBe(
      ReviewedIdentity.hashOf(docBodyOf(covered.postFix)),
    );
    expect(covered.hop.reason).not.toBe("doc-drift");
    const uncovered = await afterFix(false);
    expect(uncovered.fx.ledger.docHashOf("phase-spec")).toBe(
      ReviewedIdentity.hashOf(docBodyOf(uncovered.postFix)),
    );
    expect(uncovered.hop.reason).not.toBe("doc-drift");
    // ONE review batch in either arm: a fix moves the recorded digest, it is not a second
    // review of the line.
    expect(uncovered.fx.ledger.docLines().map((line) => line.batch)).toEqual([1]);
  });

  it("keeps a fix's binding standing when its own bytes cannot be measured, and books why", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "warn", summary: "a warn" }],
      status: null,
    });
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
    const preFix = readFileSync(path.join(fx.repo, SPEC_REL), "utf8");
    const postFix = `${preFix}\nthe fix's own edit\n`;
    fx.requesting.findings = [{ severity: "warn", summary: "a warn" }];
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      dispositions: { "1": { status: "fixed" } },
    });
    // The range cannot be read (no baseline, or an unreadable repository): NOTHING was measured,
    // which is not the same fact as "measured, and it touched nothing".
    fx.touchedDoc.value = null;
    fx.touchedDoc.onRead = () => {
      writeFileSync(path.join(fx.repo, SPEC_REL), postFix, "utf8");
    };
    const fix = await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
    expect(fix.kind).toBe("dispatch");
    if (fix.kind !== "dispatch") return;
    expect(fix.result.round.verdict.targetAction).toBe(true);
    // An unmeasurable round keeps today's binding: the fix DID edit the document it judges, so
    // refusing to bind would reopen the line on bytes the round delivered.
    expect(fx.ledger.docHashOf("phase-spec")).toBe(ReviewedIdentity.hashOf(docBodyOf(postFix)));
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).not.toBe("reopened");
    expect(fx.ledger.docLines().map((line) => line.batch)).toEqual([1]);
    // … and the blindness itself is on record, in the old tree's own sentence.
    const soft = fix.result.round.violations
      .filter((row) => row.grade === "soft")
      .map((row) => row.message);
    expect(soft).toContain(
      "the reviewed-revision write-back could not measure whether this round touched the document (no dispatch baseline or an unreadable repository) — the current bytes were bound",
    );
  });

  it("binds a wave review to its task-only projection, never to the landed bytes", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("implement:1", { findings: [], status: null });
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    const reviewed = await fx.run.advance(waveRequest({ command: "review" }));
    expect(reviewed.kind).toBe("dispatch");
    const waveLine = RoundIdentity.lineWordOf("wave", "1");
    const bound = fx.ledger.reviewedOf(waveLine);
    expect(bound?.kind).toBe("brief");
    // The booking hands the ledger the PLAN the brief renders from beside the digest — the
    // cell's coordinate layer, in the shape the shipped engine wrote it. The landed brief's
    // own coordinate names one dispatch's carrier (`…-brief.md`), so a carrier name here would
    // make `sameAs` answer false for every brief this line's own earlier round recorded.
    expect(bound?.path).toBe(PLAN_REL);
    // The recorded digest is the projection, not the landed brief: the landed bytes carry the
    // round-context section, which changes with every dispatch.
    expect(bound?.hash).toBe(ReviewedIdentity.hashOf("task body\n"));
    expect(bound?.hash).not.toBe(ReviewedIdentity.hashOf(fx.briefBytes.content));
    // The document cell stays empty on the task-graph face: one line kind, one reviewed cell.
    expect(fx.ledger.docHashOf(waveLine)).toBeNull();
  });

  it("reads the wave's drift off that projection, so a round-context rewrite is no drift", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("implement:1", { findings: [], status: null });
    // A blocker-carrying review leaves the wave owing a fix — the hop drift can reopen.
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "blocker", summary: "row" }],
      status: null,
    });
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    expect((await fx.run.advance(waveRequest({ command: "review" }))).kind).toBe("dispatch");
    expect(fx.lines.waveRouteOf("1")).toEqual({ kind: "fix" });
    // The next dispatch re-renders the brief with a different round-context section; the
    // projection did not move, so the line is not drifted and keeps its fix hop.
    fx.briefBytes.content = "brief bytes, a later round\n";
    expect(fx.lines.briefDriftedAt("1")).toBe(false);
    expect(fx.lines.waveRouteOf("1")).toEqual({ kind: "fix" });
    // A projection that DID move reopens the line at its review hop.
    fx.briefBytes.reviewed = "task body, amended\n";
    expect(fx.lines.briefDriftedAt("1")).toBe(true);
    expect(fx.lines.waveRouteOf("1")).toEqual({ kind: "review" });
  });

  it("closes a zero-blocker fix round instead of naming another review", () => {
    const routes = new NextRoutes();
    const clean = routes.routeOf({
      phase: "fix",
      status: null,
      findings: [{ severity: "warn" }],
      readyBatch: [],
    });
    expect(clean).toEqual({ kind: "done" });
    const review = routes.routeOf({
      phase: "review",
      status: null,
      findings: [],
      readyBatch: [],
    });
    expect(review).toEqual({ kind: "done" });
  });
});

describe("the fix completion criterion", () => {
  const facts = (over: Partial<CompletionFacts>): CompletionFacts => ({
    commits: 1,
    groupBase: "base",
    carrierWritten: true,
    concluded: true,
    findings: null,
    waveTasks: [],
    emptyFileTasks: new Set(),
    evidenceOk: false,
    ...over,
  });

  it("is done exactly when the dispositions cover the request", () => {
    const criterion = CompletionCriteria.of("fix", translate);
    const requested = [{ summary: "the first thing" }];
    expect(
      criterion.judge(facts({ dispositions: { "1": { status: "fixed" } }, requested })),
    ).toEqual({ kind: "done", observations: [] });
  });

  it("pairs on the finding's ordinal in the requesting carrier — and books nothing", () => {
    // An ordinal-keyed table is the NORMAL form, never a migration trace: a round that pairs
    // every finding by its position concludes with zero observations.
    const criterion = new DispositionsCriterion(translate);
    const requested = [{ summary: "the first thing" }, { summary: "the second thing" }];
    expect(
      criterion.judge(
        facts({
          dispositions: {
            "1": { status: "fixed" },
            "2": { status: "rejected", reason: "not a defect" },
          },
          requested,
        }),
      ),
    ).toEqual({ kind: "done", observations: [] });
  });

  it("still pairs on the summary, and books that pairing once", () => {
    const criterion = new DispositionsCriterion(translate);
    const verdict = criterion.judge(
      facts({
        dispositions: { "the first thing": { status: "fixed" } },
        requested: [{ summary: "the first thing" }],
        matchedBySummary: true,
      }),
    );
    expect(verdict.kind).toBe("done");
    if (verdict.kind !== "done") return;
    expect(verdict.observations).toEqual([{ grade: "soft", message: translate(FIX_LEGACY_INPUT) }]);
  });

  it("refuses a retired row name as a key — no dual track, it is neither ordinal nor summary", () => {
    const criterion = new DispositionsCriterion(translate);
    const verdict = criterion.judge(
      facts({
        dispositions: { F1: { status: "fixed" } },
        requested: [{ summary: "the first thing" }],
      }),
    );
    expect(verdict.kind).toBe("violation");
    if (verdict.kind !== "violation") return;
    // ONE message names both sides: the finding the table missed, and the key it invented.
    expect(verdict.message).toContain("missing: 1: the first thing");
    expect(verdict.message).toContain("F1 unknown");
  });

  it("names both sides of the difference in ONE message", () => {
    const criterion = new DispositionsCriterion(translate);
    const verdict = criterion.judge(
      facts({
        dispositions: { "1": { status: "fixed" }, F9: { status: "fixed" } },
        requested: [{ summary: "kept" }, { summary: "the missing thing. And more." }],
      }),
    );
    expect(verdict.kind).toBe("violation");
    if (verdict.kind !== "violation") return;
    expect(verdict.message).toContain("2: the missing thing.");
    expect(verdict.message).toContain("F9 unknown");
    expect(verdict.message).not.toContain("\n");
  });

  it("refuses two findings that resolve to one row, and names the pair", () => {
    const criterion = new DispositionsCriterion(translate);
    // `FINDING` holds no uniqueness rule for a summary, so two findings can spell one text.
    // One row would then answer BOTH of them: the judgment would say `done` and no face would
    // report the finding nobody disposed of, so the row is refused as covering neither.
    const requested = [{ summary: "the guard is missing" }, { summary: "the guard is missing" }];
    const table = { "the guard is missing": { status: "fixed" as const } };
    const verdict = criterion.judge(facts({ dispositions: table, requested }));
    expect(verdict.kind).toBe("violation");
    if (verdict.kind !== "violation") return;
    expect(verdict.message).toContain('conflict: 1 · 2 both name "the guard is missing"');
    // The counts read the same occupancy table: the shared row counts on neither finding.
    expect(DispositionsCriterion.summaryOf(table, requested)).toEqual({ fixed: 0, rejected: 0 });
    // Paired arm: the same two findings, one ordinal-keyed row each — the round concludes and
    // both rows are counted.
    const owned = {
      "1": { status: "fixed" as const },
      "2": { status: "rejected" as const, reason: "not a defect" },
    };
    expect(criterion.judge(facts({ dispositions: owned, requested })).kind).toBe("done");
    expect(DispositionsCriterion.summaryOf(owned, requested)).toEqual({ fixed: 1, rejected: 1 });
  });

  it("refuses a summary that spells another finding's ordinal — one row, two claimants", () => {
    const criterion = new DispositionsCriterion(translate);
    // Finding 1 pairs on its ordinal `"1"`; finding 2's summary is the text `"1"`, so it pairs
    // on the same row. The collision is between the two key KINDS, not two summaries.
    const requested = [{ summary: "the guard is missing" }, { summary: "1" }];
    const verdict = criterion.judge(
      facts({ dispositions: { "1": { status: "fixed" } }, requested }),
    );
    expect(verdict.kind).toBe("violation");
    if (verdict.kind !== "violation") return;
    expect(verdict.message).toContain('conflict: 1 · 2 both name "1"');
    // Paired arm: number both rows and each finding pairs on its OWN ordinal — the collision
    // only exists because finding 2 has no ordinal row to pair on.
    const owned = criterion.judge(
      facts({
        dispositions: { "1": { status: "fixed" }, "2": { status: "fixed" } },
        requested,
      }),
    );
    expect(owned.kind).toBe("done");
  });

  it("refuses a reasonless rejection and counts the two statuses", () => {
    const criterion = new DispositionsCriterion(translate);
    const rejected = criterion.judge(
      facts({
        dispositions: { "1": { status: "rejected" } },
        requested: [{ summary: "a" }],
      }),
    );
    expect(rejected.kind).toBe("violation");
    const requested = [{ summary: "a" }, { summary: "b" }];
    const summary = DispositionsCriterion.summaryOf(
      {
        "1": { status: "fixed" },
        "2": { status: "rejected", reason: "not a defect" },
      },
      requested,
    );
    expect(summary).toEqual({ fixed: 1, rejected: 1 });
    expect(DispositionsCriterion.summaryOf({ "1": { status: "fixed" } }, requested)).toEqual({
      fixed: 1,
      rejected: 0,
    });
  });

  it("counts only the requested rows when the table also carries an unknown key", () => {
    // The request names one finding: `F9` is a row no finding names, so the round is refused
    // for it AND the summary line must not report it — both faces read the same pair.
    expect(
      DispositionsCriterion.summaryOf({ "1": { status: "fixed" }, F9: { status: "fixed" } }, [
        { summary: "the only row" },
      ]),
    ).toEqual({ fixed: 1, rejected: 0 });
    expect(DispositionsCriterion.summaryOf({ "1": { status: "fixed" } }, [])).toEqual({
      fixed: 0,
      rejected: 0,
    });
  });

  it("refuses a cell the wire vocabulary does not declare", () => {
    const criterion = new DispositionsCriterion(translate);
    // The frozen dispatch prompt declares the cell as `{ "status": "fixed" | "rejected" }`, so
    // any other word is a shape refusal — never a row the summary counts as neither value.
    const wrongWord = { "1": { decision: "fixed" } } as unknown as Readonly<
      Record<string, FixDisposition>
    >;
    const verdict = criterion.judge(
      facts({ dispositions: wrongWord, requested: [{ summary: "a" }] }),
    );
    expect(verdict.kind).toBe("violation");
    if (verdict.kind !== "violation") return;
    expect(verdict.message).toContain('disposition "1" declares status undefined');
  });

  it("books the empty input and the zero commits as observations", () => {
    const criterion = new DispositionsCriterion(translate);
    const verdict = criterion.judge(facts({ dispositions: {}, requested: [], commits: 0 }));
    expect(verdict.kind).toBe("done");
    if (verdict.kind !== "done") return;
    expect(verdict.observations.map((row) => row.grade)).toEqual(["soft", "soft"]);
  });

  it("answers a tampered requesting carrier as unreadable rather than judging it", () => {
    const text = `${JSON.stringify({ findings: [] }, null, 2)}\n`;
    const recorded = CarrierLine.digestOf({ findings: [] });
    expect(CarrierLine.read(text, "plan-review-1.json", recorded)).toEqual({ kind: "text", text });
    // The tampered carrier is the read's THIRD conclusion: it carries the ONE diagnostic line
    // and is not thrown, so a caller reads it instead of catching it.
    const tampered = CarrierLine.read(text, "plan-review-1.json", "0".repeat(64));
    expect(tampered.kind).toBe("unreadable");
    if (tampered.kind !== "unreadable") return;
    expect(tampered.reason.startsWith("carrier-mismatch · line=plan-review-1.json")).toBe(true);
  });
});

describe("the capsule summary", () => {
  it("takes its bytes from the ONE regrade note, all three arms", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // The gate's own doc judgment is silent here, so the wave's review round carries the
    // findings the fixture dictates.
    fx.ledger.recordRound(RoundIdentity.lineWordOf("wave", "1"), { op: "implement", cycle: 1 });
    fx.carriedByKey.set("implement:1", { findings: [], status: null });
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "warn", summary: "row", impact: { scenario: "repro" } }],
      status: null,
    });
    const prior: readonly RoundFinding[] = [
      { severity: "blocker", summary: "row", impact: { scenario: "repro" } },
    ];
    fx.prior.findings = prior;
    const note = regradeNote(1, [], translate);
    expect(note).toBeDefined();
    const downgraded = await fx.run.advance(waveReviewRequest());
    expect(downgraded.kind).toBe("dispatch");
    if (downgraded.kind !== "dispatch") return;
    expect(downgraded.capsule.summary).toBe(note);

    const withReason = fixture();
    oneTaskPlan(withReason);
    withReason.ledger.recordRound(RoundIdentity.lineWordOf("wave", "1"), {
      op: "implement",
      cycle: 1,
    });
    withReason.carriedByKey.set("implement:1", { findings: [], status: null });
    withReason.carriedByKey.set("review:1", {
      findings: [
        {
          severity: "warn",
          summary: "row",
          impact: { scenario: "repro" },
          regrade: "narrowed scope",
        },
      ],
      status: null,
    });
    withReason.prior.findings = prior;
    const stated = await withReason.run.advance(waveReviewRequest());
    expect(stated.kind).toBe("dispatch");
    if (stated.kind !== "dispatch") return;
    expect(stated.capsule.summary).toBe(regradeNote(0, ["narrowed scope"], translate));

    const unchanged = fixture();
    oneTaskPlan(unchanged);
    unchanged.ledger.recordRound(RoundIdentity.lineWordOf("wave", "1"), {
      op: "implement",
      cycle: 1,
    });
    unchanged.carriedByKey.set("implement:1", { findings: [], status: null });
    unchanged.carriedByKey.set("review:1", {
      findings: [{ severity: "blocker", summary: "row", impact: { scenario: "repro" } }],
      status: null,
    });
    unchanged.prior.findings = prior;
    const raised = await unchanged.run.advance(waveReviewRequest());
    expect(raised.kind).toBe("dispatch");
    if (raised.kind !== "dispatch") return;
    expect(raised.capsule).toEqual({});
  });

  it("carries the fix round's two counts as the capsule fact beside the note's own cell", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "warn", summary: "a warn" }],
      status: null,
    });
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
    fx.requesting.findings = [
      { severity: "warn", summary: "a warn" },
      { severity: "warn", summary: "another" },
    ];
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      dispositions: {
        "1": { status: "fixed" },
        "2": { status: "rejected", reason: "not a defect" },
      },
    });
    const fix = await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
    expect(fix.kind).toBe("dispatch");
    if (fix.kind !== "dispatch") return;
    // Two counts, derived from the same table the round was judged by — data, never a sentence:
    // the template and its slots belong to the render face.
    expect(fix.capsule.dispositionCounts).toEqual({ fixed: 1, rejected: 1 });
    // The note keeps its OWN cell: a fix round has no regrade note, so the judge face's cell
    // stays absent rather than borrowing the counts' row.
    expect(fix.capsule.summary).toBeUndefined();
  });

  it("counts only the requested rows when the fix carrier names a finding no review reported", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "warn", summary: "a warn" }],
      status: null,
    });
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
    fx.requesting.findings = [{ severity: "warn", summary: "a warn" }];
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      dispositions: {
        "1": { status: "fixed" },
        // No finding names this row: the round is REFUSED for it, and the summary line reads
        // the same table-and-request pair — so the capsule never overstates a refused round.
        F9: { status: "fixed" },
      },
    });
    const fix = await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
    expect(fix.kind).toBe("dispatch");
    if (fix.kind !== "dispatch") return;
    expect(fix.result.round.verdict.targetAction).toBe(false);
    expect(fix.capsule.dispositionCounts).toEqual({ fixed: 1, rejected: 0 });
  });
});

describe("the booked verdict", () => {
  it("withholds the target action from a round whose child exited non-zero", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    fx.runner.code = 1;
    const failed = await fx.run.advance(waveReviewRequest());
    expect(failed.kind).toBe("dispatch");
    if (failed.kind !== "dispatch") return;
    expect(failed.result.code).toBe(1);
    expect(failed.result.round.verdict).toEqual({ treeClean: true, targetAction: false });
    const crashed = fx.ledger.crashedOf(fx.ledger.nodeRecordsOf(fx.ledger.read()));
    expect(crashed.map((row) => row.cause)).toContain("child-exit");
    // The cell names the ROW the round was booked on — its coordinate alone would not say which
    // line stopped, and two rows can hold one coordinate.
    expect(crashed.map((row) => row.line)).toContain("tasks-1");
    expect(crashed.map((row) => row.family)).toContain("died");
    // A failed round is no carrier: the line never reads as reviewed, let alone closed.
    expect(fx.lines.waveClosedAt("1")).toBe(false);
    expect(fx.lines.wavePhaseOf("1")).toBe("review");
  });

  it("binds nothing on a review round whose child exited non-zero", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // The doc face's own review: the binding's gate rides the BOOKED verdict, so a child that
    // never delivered its conclusion records no digest at all.
    fx.runner.code = 1;
    const failed = await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL });
    expect(failed.kind).toBe("dispatch");
    if (failed.kind !== "dispatch") return;
    expect(failed.result.round.verdict.targetAction).toBe(false);
    expect(fx.ledger.docHashOf("phase-spec")).toBeNull();
    expect(fx.ledger.reviewedOf("phase-spec")).toBeNull();
    expect(fx.lines.stateOf("phase-spec", "phase-spec", SPEC_REL)).toBe("open");
  });

  it("withholds it from a carrier that concluded BLOCKED, under its own cause", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    fx.carriedByKey.set("review:1", { findings: [], status: "BLOCKED" });
    const blocked = await fx.run.advance(waveReviewRequest());
    expect(blocked.kind).toBe("dispatch");
    if (blocked.kind !== "dispatch") return;
    expect(blocked.result.round.verdict.targetAction).toBe(false);
    const crashed = fx.ledger.crashedOf(fx.ledger.nodeRecordsOf(fx.ledger.read()));
    expect(crashed.map((row) => row.cause)).toContain("round-blocked");
    expect(fx.lines.waveClosedAt("1")).toBe(false);
  });

  it("refuses a review round that persisted no judge carrier, and an implement round that committed nothing", async () => {
    // A review whose child exited 0 but wrote no carrier concluded nothing: the criterion's
    // refusal is the round's hard entry, and the wave is never closed on it.
    const review = fixture();
    oneTaskPlan(review);
    review.carriedByKey.set("implement:1", { findings: [], status: null });
    expect((await review.run.advance(waveRequest())).kind).toBe("dispatch");
    const lost = await review.run.advance(waveRequest({ command: "review" }));
    expect(lost.kind).toBe("dispatch");
    if (lost.kind !== "dispatch") return;
    expect(lost.result.round.verdict.targetAction).toBe(false);
    expect(
      lost.result.round.violations.filter((row) => row.grade === "hard").map((row) => row.message),
    ).toContain("the round handed over no conclusion in the shape it declared");
    expect(review.ledger.planTasksOf(RoundIdentity.lineWordOf("wave", "1"))).toBeNull();
    expect(review.lines.waveClosedAt("1")).toBe(false);

    // A zero-commit implement round is the same shape: the commit criterion refuses it, and
    // the line stays at its implement hop.
    const implement = fixture();
    oneTaskPlan(implement);
    implement.commits.count = 0;
    const empty = await implement.run.advance(waveRequest());
    expect(empty.kind).toBe("dispatch");
    if (empty.kind !== "dispatch") return;
    expect(empty.result.round.verdict.targetAction).toBe(false);
    expect(
      empty.result.round.violations.filter((row) => row.grade === "hard").map((row) => row.message),
    ).toContain("the group committed nothing since its baseline base");
    expect(implement.ledger.planTasksOf(RoundIdentity.lineWordOf("wave", "1"))).toBeNull();
    expect(implement.lines.wavePhaseOf("1")).toBe("implement");
  });

  it("records the dispatch baseline it measured on both records", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // A round that ended abnormally leaves its in-flight record standing, so both halves of the
    // ONE measured baseline are readable after the step: the booked round and the postmortem.
    fx.runner.code = 1;
    const stepped = await fx.run.advance(waveRequest());
    expect(stepped.kind).toBe("dispatch");
    if (stepped.kind !== "dispatch") return;
    expect(stepped.result.round.dispatchBase).toBe(HEAD_SHA);
    expect(
      fx.ledger.rounds(RoundIdentity.lineWordOf("wave", "1")).map((row) => row.dispatchBase),
    ).toEqual([HEAD_SHA]);
    const holding = await fx.run.inflight.inspect();
    expect(holding.kind).toBe("held");
    if (holding.kind !== "held") return;
    expect(holding.record.dispatchBase).toBe(HEAD_SHA);
  });

  it("completes on the baseline it measured, and names that sha when the group committed nothing", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // No earlier record carries a baseline: the group's first round IS its own baseline, so the
    // judgment reads the HEAD this dispatch measured and is about to record.
    fx.groupBase.value = null;
    fx.commits.count = 3;
    const done = await fx.run.advance(waveRequest());
    expect(done.kind).toBe("dispatch");
    if (done.kind !== "dispatch") return;
    expect(done.result.round.verdict.targetAction).toBe(true);
    expect(done.result.round.dispatchBase).toBe(HEAD_SHA);
    // The count came off THAT baseline — one measured HEAD, never a second invention.
    expect(fx.commits.bases).toEqual([HEAD_SHA]);

    // The zero-commit arm then names the recorded sha: with no baseline it could not print the
    // second half of its sentence at all.
    const zero = fixture();
    oneTaskPlan(zero);
    zero.groupBase.value = null;
    zero.commits.count = 0;
    const empty = await zero.run.advance(waveRequest());
    expect(empty.kind).toBe("dispatch");
    if (empty.kind !== "dispatch") return;
    expect(
      empty.result.round.violations.filter((row) => row.grade === "hard").map((row) => row.message),
    ).toContain(`the group committed nothing since its baseline ${HEAD_SHA}`);
  });

  it("reads the verification-wave shape off the plan's own Files declaration", async () => {
    // A wave whose every member declares no file change: the plan's `Files` section is the ONE
    // source of that shape, and it must stay REACHABLE — otherwise a wave that declared no
    // diff still books "committed nothing", a refusal its own declaration never earned.
    const fx = fixture();
    oneTaskPlan(fx, [{ id: 1, dependsOn: "none" }], []);
    const assembled = fx.frame.of(waveRequest());
    expect(assembled.kind).toBe("frame");
    if (assembled.kind !== "frame") return;
    expect([...assembled.emptyFileTasks]).toEqual([1]);
    // The same cell over a plan that declares a file: no verification shape.
    const ordinary = fixture();
    oneTaskPlan(ordinary);
    const plain = ordinary.frame.of(waveRequest());
    expect(plain.kind).toBe("frame");
    if (plain.kind !== "frame") return;
    expect([...plain.emptyFileTasks]).toEqual([]);
    // A zero-commit round in that wave is judged on the evidence it owes, never on a commit its
    // declaration never promised — and with NO green evidence it refuses on that true gap.
    fx.commits.count = 0;
    fx.evidence.read = { kind: "missing" };
    const judged = await fx.run.advance(waveRequest());
    expect(judged.kind).toBe("dispatch");
    if (judged.kind !== "dispatch") return;
    const hard = judged.result.round.violations
      .filter((row) => row.grade === "hard")
      .map((row) => row.message);
    expect(hard.some((message) => message.includes("still owes green evidence"))).toBe(true);
    expect(hard.some((message) => message.includes("committed nothing"))).toBe(false);
    // WITH green evidence the shape COMPLETES: a verification wave is reachable end to end, not
    // a plan shape the tree refuses forever.
    const green = fixture();
    oneTaskPlan(green, [{ id: 1, dependsOn: "none" }], []);
    green.commits.count = 0;
    const done = await green.run.advance(waveRequest());
    expect(done.kind).toBe("dispatch");
    if (done.kind !== "dispatch") return;
    expect(done.result.round.verdict.targetAction).toBe(true);
    expect(
      done.result.round.violations.filter((row) => row.grade === "soft").map((row) => row.message),
    ).toContain(
      "the implement round committed nothing — every task of this wave declares an empty `Files`, so the round concluded on its green evidence as a verification wave",
    );
  });

  it("keeps a citation-only `Files` row a declared file change — the completion gate's input", () => {
    // `single-create` stops counting a citation, but the ROW still names a path: it is not an
    // empty `Files` cell, so a wave that cites its paths never reads as a verification wave —
    // the shape that would accept a zero-commit round on evidence it never promised.
    const fx = fixture();
    oneTaskPlan(
      fx,
      [{ id: 1, dependsOn: "none" }],
      ["- See `docs/adr/` for the ADRs this slice follows"],
    );
    const assembled = fx.frame.of(waveRequest());
    expect(assembled.kind).toBe("frame");
    if (assembled.kind !== "frame") return;
    expect([...assembled.emptyFileTasks]).toEqual([]);
  });

  it("refuses a work round whose test evidence is missing or off-contract", async () => {
    // The evidence gate is a WORK round's own debt on a task face; the file's three failure
    // shapes each book their own hard entry and withhold the target action.
    const missing = fixture();
    oneTaskPlan(missing);
    missing.evidence.read = { kind: "missing" };
    const unwritten = await missing.run.advance(waveRequest());
    expect(unwritten.kind).toBe("dispatch");
    if (unwritten.kind !== "dispatch") return;
    expect(unwritten.result.round.verdict.targetAction).toBe(false);
    // ONE read answers both consumers, so the round never pays for two reads of one file.
    expect(missing.evidence.reads).toBe(1);
    expect(unwritten.result.round.violations.map((row) => row.message)).toContain(
      "the test evidence at evidence-1.json was not written",
    );

    const breached = fixture();
    oneTaskPlan(breached);
    breached.evidence.read = { kind: "breached", problems: ["passed: expected a boolean"] };
    const offContract = await breached.run.advance(waveRequest());
    expect(offContract.kind).toBe("dispatch");
    if (offContract.kind !== "dispatch") return;
    expect(offContract.result.round.verdict.targetAction).toBe(false);
    expect(offContract.result.round.violations.map((row) => row.message)).toContain(
      "the test evidence at evidence-1.json violates the contract: passed: expected a boolean",
    );
  });

  it("asks no evidence of a face that owes none", async () => {
    // A judge round owes findings and a document face owes its document: the evidence read is
    // never consulted there, so a missing evidence file cannot gate either.
    const fx = fixture();
    oneTaskPlan(fx);
    fx.evidence.read = { kind: "missing" };
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    const reviewed = await fx.run.advance({
      command: "review",
      type: "phase-spec",
      spec: SPEC_REL,
    });
    expect(reviewed.kind).toBe("dispatch");
    if (reviewed.kind !== "dispatch") return;
    expect(reviewed.result.round.verdict.targetAction).toBe(true);
    const messages = reviewed.result.round.violations.map((row) => row.message);
    expect(messages.some((message) => message.includes("test evidence"))).toBe(false);
    expect(fx.evidence.reads).toBe(0);
  });
});

describe("the round's recorded ending", () => {
  /** The BOOKED round of the dispatch a case just ran — the newest record on the wave line. */
  const booked = (fx: Fixture) => fx.ledger.rounds(RoundIdentity.lineWordOf("wave", "1")).at(-1);

  /** The hard rows a dispatch booked — the crash predicate's input. */
  const hardOf = (outcome: AdvanceOutcome): readonly RoundViolation[] =>
    outcome.kind === "dispatch"
      ? outcome.result.round.violations.filter((row) => row.grade === "hard")
      : [];

  it("books `spawn-failure` — and the same word in the hard row — for a child that never spawned", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // The seam's own spawn-failure arm: an exit code of null with no termination cause.
    fx.runner.code = null;
    const stepped = await fx.run.advance(waveRequest());
    expect(stepped.kind).toBe("dispatch");
    if (stepped.kind !== "dispatch") return;
    // The record says HOW the round ended, beside the coordinate and the tail that ONE read
    // answered — three cells under one key, none of them derived at read time.
    const logPath = fx.options.workspace.roundLogOf("tasks-1-implement-1");
    expect(booked(fx)?.end).toEqual({
      cause: "spawn-failure",
      logPath,
      logTail: { kind: "tail", lines: [`tail of ${logPath}`] },
    });
    // The hard row and the board's `crashed:` cell are the SAME word: one fact, one name.
    expect(hardOf(stepped).map((row) => row.cause)).toEqual(["spawn-failure"]);
    expect(
      fx.ledger.crashedOf(fx.ledger.nodeRecordsOf(fx.ledger.read())).map((cell) => cell.cause),
    ).toEqual(["spawn-failure"]);
  });

  it("books `child-exit` for a non-zero exit and `completed` for a clean one", async () => {
    const failed = fixture();
    oneTaskPlan(failed);
    failed.runner.code = 1;
    const stopped = await failed.run.advance(waveRequest());
    expect(stopped.kind).toBe("dispatch");
    if (stopped.kind !== "dispatch") return;
    expect(booked(failed)?.end?.cause).toBe("child-exit");
    expect(hardOf(stopped).map((row) => row.cause)).toEqual(["child-exit"]);
    // …and the clean side of the same pair: exit 0, no termination cause, `completed`.
    const clean = fixture();
    oneTaskPlan(clean);
    const done = await clean.run.advance(waveRequest());
    expect(done.kind).toBe("dispatch");
    expect(booked(clean)?.end?.cause).toBe("completed");
    expect(hardOf(done)).toEqual([]);
  });

  it("answers the face's stop cell with the ledger's crash word and the ending's sentence", async () => {
    // The capsule prints this ONE cell as its failure `reason:` row, so neither half may be a
    // second derivation: the word is the ledger's own answer — the board's `crashed:` row reads
    // the same call — and the sentence is the one the round's hard entry quoted.
    const fx = fixture();
    oneTaskPlan(fx);
    fx.runner.code = 1;
    const stopped = await fx.run.advance(waveRequest());
    expect(stopped.kind).toBe("dispatch");
    if (stopped.kind !== "dispatch") return;
    expect(stopped.face.stop).toEqual({ cause: "child-exit", note: END_NOTE });
    const record = booked(fx);
    expect(record).toBeDefined();
    if (record === undefined) return;
    expect(stopped.face.stop?.cause).toBe(fx.ledger.crashedOf([{ line: "", record }])[0]?.cause);
  });

  it("leaves the stop cell unset on a round that ran to the end — the paired arm", async () => {
    // A `completed` round books no entry for its ending, so the failure family has nothing to
    // print. The cell is absent rather than filled with the word `completed`, which is not a
    // stop word at all.
    const fx = fixture();
    oneTaskPlan(fx);
    const done = await fx.run.advance(waveRequest());
    expect(done.kind).toBe("dispatch");
    if (done.kind !== "dispatch") return;
    expect(done.face.end.cause).toBe("completed");
    expect(done.face.stop).toBeUndefined();
  });

  it("carries the cell on a `completed` round whose carrier declared BLOCKED — the status branch", async () => {
    // The ending says `completed`, so the cell is not there because the round stopped: the
    // carrier declared the refusal, the second branch of `failedOf` holds, and the ledger
    // answers `round-blocked`. A reader who judged the cell off `end.cause` alone would print
    // no failure row at all for this round.
    const fx = fixture();
    oneTaskPlan(fx);
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    fx.carriedByKey.set("review:1", { findings: [], status: "BLOCKED" });
    const blocked = await fx.run.advance(waveReviewRequest());
    expect(blocked.kind).toBe("dispatch");
    if (blocked.kind !== "dispatch") return;
    expect(blocked.face.end.cause).toBe("completed");
    expect(blocked.face.stop).toEqual({ cause: "round-blocked", note: END_NOTE });
    const record = booked(fx);
    expect(record).toBeDefined();
    if (record === undefined) return;
    expect(blocked.face.stop?.cause).toBe(fx.ledger.crashedOf([{ line: "", record }])[0]?.cause);
  });

  it("leaves the cell unset on a `completed` round the criterion refused — the success family", async () => {
    // The mirrored arm: the criterion refused this round (`targetAction` false, one hard
    // `contract-violation`) while its carrier concluded APPROVED and its child ran to the end.
    // `failed` is false on all three branches, so the failure family supplies nothing — the
    // success `reason:` row keeps its two cells (hop reason, coordinate) and never quotes the
    // log's last free-text line as a conclusion. The refusal is delivered by `targetAction`
    // and the board's `crashed:` row, which this arm states so the absence is not misread as
    // "nothing was wrong".
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "warn", summary: "a warn" }],
      status: null,
    });
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
    fx.requesting.findings = [{ severity: "warn", summary: "a warn" }];
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      // `F9` names no requested finding, so the round is refused for it.
      dispositions: { "1": { status: "fixed" }, F9: { status: "fixed" } },
    });
    const fix = await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
    expect(fix.kind).toBe("dispatch");
    if (fix.kind !== "dispatch") return;
    // The hard entry exists — the record was refused — and the failure predicate still says no.
    expect(fix.result.round.verdict.targetAction).toBe(false);
    expect(hardOf(fix).map((row) => row.cause)).toEqual(["contract-violation"]);
    expect(fix.face.end.cause).toBe("completed");
    expect(fix.face.status).toBe("APPROVED");
    expect(Lifecycle.failedOf(fix.face)).toBe(false);
    // Both failure-face cells follow that ONE answer: no stop cell, and the hop a succeeded
    // round still owes its `next:` row.
    expect(fix.face.stop).toBeUndefined();
    expect(fix.face.hop).not.toBeNull();
  });

  it("books ONE hard row when a cut-short child also exited non-zero", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // Both conditions hold — a non-zero exit AND an external signal — and they name ONE
    // stop word, so the round books one entry rather than two spellings of one ending.
    fx.runner.code = 143;
    fx.runner.facts.signal = "SIGKILL";
    const stepped = await fx.run.advance(waveRequest());
    expect(stepped.kind).toBe("dispatch");
    if (stepped.kind !== "dispatch") return;
    expect(hardOf(stepped).map((row) => row.cause)).toEqual(["signal"]);
    expect(booked(fx)?.end?.cause).toBe("signal");
  });

  it("takes the stop word from the dispatch alone — a derived conclusion never moves it", async () => {
    // A review round that was cut short: whatever its carrier rolled up to, the recorded
    // ending is the cut. The second half proves the other direction — an INVALID carrier (no
    // findings to roll up) leaves the same word in place, so the derived conclusion is not
    // an input.
    const read = async (findings: readonly RoundFinding[] | null) => {
      const fx = fixture();
      oneTaskPlan(fx);
      fx.carriedByKey.set("implement:1", { findings: [], status: null });
      expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
      fx.carriedByKey.set("review:1", {
        findings,
        status: null,
        ...(findings === null ? { concluded: false } : {}),
      });
      fx.runner.facts.overBudget = true;
      const stepped = await fx.run.advance(waveReviewRequest());
      expect(stepped.kind).toBe("dispatch");
      return booked(fx)?.end?.cause;
    };
    expect(await read([{ severity: "warn", summary: "a row" }])).toBe("over-budget");
    expect(await read(null)).toBe("over-budget");
  });

  it("books the ending's ONE sentence on both hard entries, and the round-blocked round is non-silent", async () => {
    // The carrier-declared refusal: before this round the message cell was the empty string, so
    // an operator read a `round-blocked` row that said nothing about the round.
    const blocked = fixture();
    oneTaskPlan(blocked);
    expect((await blocked.run.advance(waveRequest())).kind).toBe("dispatch");
    blocked.carriedByKey.set("review:1", { findings: [], status: "BLOCKED" });
    const sentinel = await blocked.run.advance(waveReviewRequest());
    const roundBlocked = hardOf(sentinel).find((row) => row.cause === "round-blocked");
    expect(roundBlocked?.message).toBe(END_NOTE);
    // …and the stopped round prints the SAME bytes: one read answers both entries, so a second
    // sentence would have to be written here to pass.
    const exited = fixture();
    oneTaskPlan(exited);
    exited.runner.code = 1;
    const stopped = await exited.run.advance(waveRequest());
    const childExit = hardOf(stopped).find((row) => row.cause === "child-exit");
    expect(childExit?.message).toBe(END_NOTE);
    expect(childExit?.message).toBe(roundBlocked?.message);
    // A round that ran to the end books no such entry at all.
    const clean = fixture();
    oneTaskPlan(clean);
    const done = await clean.run.advance(waveRequest());
    expect(hardOf(done).some((row) => row.message === END_NOTE)).toBe(false);
  });

  it("leaves `contract-violation` on its own read — the paired half of the convergence", async () => {
    const empty = fixture();
    oneTaskPlan(empty);
    empty.commits.count = 0;
    const rejected = await empty.run.advance(waveRequest());
    // The criterion's sentence is not the ending's: the two hard entries above were the only
    // empty cells, and this one keeps the bytes it always had.
    const contract = hardOf(rejected).find((row) => row.cause === "contract-violation");
    expect(contract?.message).toBe("the group committed nothing since its baseline base");
    expect(contract?.message).not.toBe(END_NOTE);
  });
});

describe("the round state's committed-without-report judgment", () => {
  /** A branch line at its fix hop — the same implementation line on the branch face. */
  const branchAtFix = (fx: Fixture): void => {
    const line = RoundIdentity.lineWordOf("branch");
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "blocker", summary: "row" }],
      status: null,
    });
    fx.ledger.recordRound(line, { op: "review", cycle: 1 });
    fx.requesting.findings = [{ severity: "warn", summary: "a warn" }];
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      dispositions: { "1": { status: "fixed" } },
    });
  };

  /** A document line at its fix hop — the same bytes on a line whose target IS a document. */
  const docAtFix = async (fx: Fixture): Promise<void> => {
    const requested = [
      { severity: "warn" as const, summary: "a" },
      { severity: "warn" as const, summary: "b" },
      { severity: "warn" as const, summary: "c" },
    ];
    fx.carriedByKey.set("review:1", { findings: requested, status: null });
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
    fx.requesting.findings = requested;
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      dispositions: {
        "1": { status: "fixed" },
        "2": { status: "fixed" },
        "3": { status: "fixed" },
      },
    });
  };

  const cellOf = (outcome: AdvanceOutcome): boolean | undefined =>
    outcome.kind === "dispatch" ? outcome.face.committedWithoutReport : undefined;

  const targetActionOf = (outcome: AdvanceOutcome): boolean | undefined =>
    outcome.kind === "dispatch" ? outcome.result.round.verdict.targetAction : undefined;

  it("prints nothing on a normal round — the cell is absent, and the round delivered", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const handled = await fx.run.advance(waveRequest());
    expect(handled.kind).toBe("dispatch");
    expect(cellOf(handled)).toBeUndefined();
    expect(targetActionOf(handled)).toBe(true);
  });

  it("answers the round when the log tail read empty and the tree carries its commit", async () => {
    // Shape ①: the round said nothing at all while it committed — the two operands that make
    // the row a statement rather than a guess.
    const fx = fixture();
    oneTaskPlan(fx);
    fx.logTail.value = { kind: "tail", lines: [] };
    fx.commits.count = 2;
    const silent = await fx.run.advance(waveRequest());
    expect(silent.kind).toBe("dispatch");
    if (silent.kind !== "dispatch") return;
    expect(silent.face.committedWithoutReport).toBe(true);
    // …and the round is not booked as a success: the hard entry follows the ONE fact, exactly
    // as the criterion's own refusals do.
    expect(silent.result.round.verdict.targetAction).toBe(false);
    expect(
      silent.result.round.violations.filter((row) => row.grade === "hard").map((row) => row.cause),
    ).toContain("contract-violation");
    // The commit count is the one the completion bundle read — no second git basis is invented.
    expect(fx.commits.bases).toEqual(["base"]);
  });

  it("needs both operands — a report with commits, and empty output with no commit", async () => {
    // The paired necessity arms: the same fixture with ONE operand flipped stays silent, so a
    // reading that let either operand be constantly true cannot pass both halves.
    const reported = fixture();
    oneTaskPlan(reported);
    reported.commits.count = 2;
    const spoke = await reported.run.advance(waveRequest());
    expect(cellOf(spoke)).toBeUndefined();
    expect(targetActionOf(spoke)).toBe(true);

    // The same tail, no commit since the baseline. A review round on the document line is the
    // shape that can be silent AND commit nothing: an implement round with no commit is its own
    // refusal, so it could not isolate this operand.
    const idle = fixture();
    oneTaskPlan(idle);
    idle.logTail.value = { kind: "tail", lines: [] };
    idle.commits.count = 0;
    idle.carriedByKey.set("review:1", { findings: [], status: null });
    const quiet = await idle.run.advance({
      command: "review",
      type: "phase-spec",
      spec: SPEC_REL,
    });
    expect(cellOf(quiet)).toBeUndefined();
    expect(targetActionOf(quiet)).toBe(true);
  });

  it("reads the two unreadable answers as no trigger — an unreadable tail, and no recorded baseline", async () => {
    // "Could not read" is not "was empty": a log that could not be opened says nothing about
    // the round's output, and a group that recorded no baseline measured no commit range.
    const unreadable = fixture();
    oneTaskPlan(unreadable);
    unreadable.logTail.value = { kind: "unreadable" };
    unreadable.commits.count = 2;
    const blind = await unreadable.run.advance(waveRequest());
    expect(cellOf(blind)).toBeUndefined();
    expect(targetActionOf(blind)).toBe(true);

    const unbased = fixture();
    oneTaskPlan(unbased);
    unbased.groupBase.value = null;
    unbased.logTail.value = { kind: "tail", lines: [] };
    const unmeasured = await unbased.run.advance(waveRequest());
    expect(cellOf(unmeasured)).toBeUndefined();
    expect(targetActionOf(unmeasured)).toBe(true);
  });

  it("answers a document line whose log tail is empty while its own text moved (shape ①)", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    await docAtFix(fx);
    fx.logTail.value = { kind: "tail", lines: [] };
    fx.growth.value = { kind: "range", added: 1, removed: 0, changedLines: [4] };
    const moved = await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
    expect(moved.kind).toBe("dispatch");
    if (moved.kind !== "dispatch") return;
    expect(moved.face.committedWithoutReport).toBe(true);
    expect(moved.result.round.verdict.targetAction).toBe(false);
    expect(moved.result.round.violations.map((row) => row.cause)).toContain("contract-violation");
  });

  it("reads the document line's shape ① from its own movement, never the group's commits", async () => {
    // The group's commit count is a wave-line operand. On a document line an empty tail with
    // unmoved text is silent even when commits exist, and moved text is silent when commits are
    // zero — the two halves together pin that the commit count is not a document-line operand.
    const committed = fixture();
    oneTaskPlan(committed);
    await docAtFix(committed);
    committed.logTail.value = { kind: "tail", lines: [] };
    committed.commits.count = 4;
    committed.growth.value = { kind: "range", added: 0, removed: 0, changedLines: [] };
    const still = await committed.run.advance({
      command: "fix",
      type: "phase-spec",
      spec: SPEC_REL,
    });
    expect(still.kind).toBe("dispatch");
    if (still.kind !== "dispatch") return;
    // The report of `fixed 3` over an unmoved document is shape ② — it is the unmoved text,
    // not shape ①, that the row states; flipping commits alone cannot change this judgment.
    expect(still.face.committedWithoutReport).toBe(true);

    const quiet = fixture();
    oneTaskPlan(quiet);
    await docAtFix(quiet);
    quiet.logTail.value = { kind: "tail", lines: [] };
    quiet.commits.count = 0;
    quiet.growth.value = { kind: "range", added: 2, removed: 1, changedLines: [4, 5] };
    const moved = await quiet.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
    expect(moved.kind).toBe("dispatch");
    if (moved.kind !== "dispatch") return;
    expect(moved.face.committedWithoutReport).toBe(true);
  });

  it("keeps a wave line's shape ① on the group's commit count — moved document text alone is silent", async () => {
    // The wave face's document cell is a spec it never wrote: a moved spec with zero commits is
    // not the silence shape, while the same empty tail with a commit is.
    const fx = fixture();
    oneTaskPlan(fx);
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    fx.commits.bases.length = 0;
    fx.logTail.value = { kind: "tail", lines: [] };
    fx.commits.count = 0;
    fx.growth.value = { kind: "range", added: 3, removed: 0, changedLines: [4] };
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    const silent = await fx.run.advance(waveReviewRequest());
    expect(silent.kind).toBe("dispatch");
    if (silent.kind !== "dispatch") return;
    expect(silent.face.committedWithoutReport).toBeUndefined();
    expect(silent.result.round.verdict.targetAction).toBe(true);
    expect(fx.commits.bases).toEqual(["base"]);
  });

  it("answers a document line that reported fixes over an unmoved document", async () => {
    // Shape ②: the report and the document disagree — `fixed 3` with `doc: +0/−0`.
    const fx = fixture();
    oneTaskPlan(fx);
    await docAtFix(fx);
    fx.growth.value = { kind: "range", added: 0, removed: 0, changedLines: [] };
    const fingerprinted = await fx.run.advance({
      command: "fix",
      type: "phase-spec",
      spec: SPEC_REL,
    });
    expect(fingerprinted.kind).toBe("dispatch");
    if (fingerprinted.kind !== "dispatch") return;
    expect(fingerprinted.capsule.dispositionCounts).toEqual({ fixed: 3, rejected: 0 });
    expect(fingerprinted.face.doc).toEqual({ added: 0, removed: 0 });
    expect(fingerprinted.face.committedWithoutReport).toBe(true);
    expect(fingerprinted.result.round.verdict.targetAction).toBe(false);
  });

  it("reads the same bytes on the implementation line as the norm, and prints nothing", async () => {
    // The SAME counts and the SAME unmoved document cell on an implementation line: its document
    // face is read-only, so the pair is what a healthy round prints there. Only the `--type`
    // differs from the arm above — a version that judged the fingerprint off the two operands
    // themselves could not tell the two arms apart.
    const fx = fixture();
    oneTaskPlan(fx);
    branchAtFix(fx);
    fx.growth.value = { kind: "range", added: 0, removed: 0, changedLines: [] };
    const healthy = await fx.run.advance({ command: "fix", type: "branch", plan: PLAN_REL });
    expect(healthy.kind).toBe("dispatch");
    if (healthy.kind !== "dispatch") return;
    expect(healthy.capsule.dispositionCounts).toEqual({ fixed: 1, rejected: 0 });
    expect(healthy.face.doc).toEqual({ added: 0, removed: 0 });
    expect(healthy.face.committedWithoutReport).toBeUndefined();
    expect(healthy.result.round.verdict.targetAction).toBe(true);
  });

  it("reads no commit coordinate on a document line — neither commits nor groupBase is asked", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    await docAtFix(fx);
    fx.commits.bases.length = 0;
    fx.commits.count = 0;
    fx.groupBase.calls = 0;
    fx.growth.value = { kind: "range", added: 1, removed: 1, changedLines: [4] };
    const outcome = await fx.run.advance({ command: "fix", type: "phase-spec", spec: SPEC_REL });
    expect(outcome.kind).toBe("dispatch");
    if (outcome.kind !== "dispatch") return;
    // Neither completion nor the round-state operand asked git for a commit count or a group
    // baseline: the document line's whole judgment is its own text movement.
    expect(fx.commits.bases).toEqual([]);
    expect(fx.groupBase.calls).toBe(0);
    const soft = outcome.result.round.violations
      .filter((row) => row.grade === "soft")
      .map((row) => row.message);
    expect(soft).not.toContain(translate(FIX_ZERO_COMMITS));
    // The wave half asks both — the paired arm that keeps the guard from disabling the read.
    const wave = fixture();
    oneTaskPlan(wave);
    const stepped = await wave.run.advance(waveRequest());
    expect(stepped.kind).toBe("dispatch");
    expect(wave.commits.bases).toEqual(["base"]);
    expect(wave.groupBase.calls).toBe(2);
  });

  it("leaves a fix round's report of no dispositions short of the fingerprint", async () => {
    // `fixed 0` is not `fixed N > 0`: a round whose carrier declared no disposition row
    // contributed no summary, so there is no report to check against the document.
    const fx = fixture();
    oneTaskPlan(fx);
    fixableWave(fx);
    fx.carriedByKey.set("fix:1", { findings: null, status: "APPROVED" });
    fx.growth.value = { kind: "range", added: 0, removed: 0, changedLines: [] };
    const empty = await fx.run.advance(waveRequest({ command: "fix" }));
    expect(empty.kind).toBe("dispatch");
    if (empty.kind !== "dispatch") return;
    expect(empty.capsule.dispositionCounts).toBeUndefined();
    expect(empty.face.committedWithoutReport).toBeUndefined();
  });
});

describe("the round's recorded growth", () => {
  /** The BOOKED round of the dispatch a case just ran — the newest record on the wave line. */
  const booked = (fx: Fixture) => fx.ledger.rounds(RoundIdentity.lineWordOf("wave", "1")).at(-1);

  it("writes the range's pair into `docGrowth`, and omits the key on the other two answers", async () => {
    const ranged = fixture();
    oneTaskPlan(ranged);
    ranged.growth.value = { kind: "range", added: 3, removed: 1, changedLines: [7, 8] };
    const outcome = await ranged.run.advance(waveRequest());
    expect(outcome.kind).toBe("dispatch");
    if (outcome.kind !== "dispatch") return;
    // The record holds the PAIR (the growth cell is a count, not a line list) and the face
    // carries the record's cell over unchanged: one fact, one home.
    expect(booked(ranged)?.docGrowth).toEqual({ added: 3, removed: 1 });
    expect(outcome.face.doc).toEqual({ added: 3, removed: 1 });
    // `absent` and `unreadable` leave the key OUT — never a `+0/−0` that would read as a
    // measured, unchanged document.
    for (const value of [{ kind: "absent" }, { kind: "unreadable" }] as const) {
      const fx = fixture();
      oneTaskPlan(fx);
      fx.growth.value = value;
      const stepped = await fx.run.advance(waveRequest());
      expect(stepped.kind).toBe("dispatch");
      if (stepped.kind !== "dispatch") continue;
      expect("docGrowth" in (booked(fx) ?? {})).toBe(false);
      expect(stepped.face.doc).toBeUndefined();
    }
  });

  it("measures the booking's range from the dispatch's OWN snapshot coordinate", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // The read takes its left end as an ARGUMENT: the booking passes this round's snapshot
    // coordinate, never the git dispatch baseline the record holds.
    fx.head.value = "own-baseline";
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    expect(fx.growth.bases).toEqual(["tasks-1-implement-1.base.md"]);
  });
});

describe("the judge plane's conclusion", () => {
  it("answers UNREAD, books the refusal and closes nothing for a carrier that declared nothing", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("implement:1", { findings: [], status: null });
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    // The carrier parsed and declared no conclusion slot: `{}` is the shape a `findings`-less
    // draft has on disk, and the read face states that as `concluded: false`.
    fx.carriedByKey.set("review:1", { findings: [], status: null, concluded: false });
    const unread = await fx.run.advance(waveReviewRequest());
    expect(unread.kind).toBe("dispatch");
    if (unread.kind !== "dispatch") return;
    // The conclusion word says what happened; the record withholds the target action; the
    // line closes nothing — one fact on three faces. The hop is withheld too: a capsule that
    // ended a round prints no route row.
    expect(unread.face.status).toBe("UNREAD");
    expect(unread.face.hop).toBeNull();
    expect(unread.result.round.verdict.targetAction).toBe(false);
    expect(
      unread.result.round.violations.filter((row) => row.grade === "hard").map((row) => row.cause),
    ).toContain("contract-violation");
    expect(fx.lines.waveClosedAt("1")).toBe(false);
  });

  it("reads an ABSENT conclusion cell as the optimistic default on both faces", async () => {
    // The cell is optional, so a facts record that does not model the plane's conclusion slot
    // is SAYING the carrier declared one — the same optimistic default `CarriedFacts.readable`
    // states. One carrier therefore hands one conclusion to both readers: the capsule rolls the
    // findings up and the criterion books no refusal. A fold reading the absence as `false`
    // would print the word of a refusal that was never booked.
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("implement:1", { findings: [], status: null });
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    fx.carriedByKey.set("review:1", {
      findings: [{ severity: "warn", summary: "a row" }],
      status: null,
    });
    const outcome = await fx.run.advance(waveReviewRequest());
    expect(outcome.kind).toBe("dispatch");
    if (outcome.kind !== "dispatch") return;
    // The capsule's word is the findings' own roll-up…
    expect(outcome.face.status).toBe("REVIEW_FIX");
    // …and the criterion that produced the round's verdict agrees with it.
    expect(outcome.result.round.verdict.targetAction).toBe(true);
    expect(outcome.result.round.violations.some((row) => row.grade === "hard")).toBe(false);
  });

  it("answers the roll-up for a carrier that DID declare its slot — the paired arm", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("implement:1", { findings: [], status: null });
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    fx.carriedByKey.set("review:1", { findings: [], status: null, concluded: true });
    const approved = await fx.run.advance(waveReviewRequest());
    expect(approved.kind).toBe("dispatch");
    if (approved.kind !== "dispatch") return;
    expect(approved.face.status).toBe("APPROVED");
    expect(approved.result.round.verdict.targetAction).toBe(true);
    expect(fx.lines.waveClosedAt("1")).toBe(true);
  });

  it("answers no closure from a judged carrier that declared nothing, and `done` when it did", () => {
    const fx = fixture();
    const line = RoundIdentity.lineWordOf("wave", "1");
    // The rounds are booked directly: this arm is about the LINE WALK's read of the conclusion
    // cell, not about a dispatch that books it.
    fx.ledger.recordRound(line, { op: "implement", cycle: 1 });
    fx.ledger.recordRound(line, { op: "review", cycle: 1 });
    fx.carriedByKey.set("review:1", { findings: [], status: null, concluded: false });
    expect(fx.lines.waveClosedAt("1")).toBe(false);
    fx.carriedByKey.set("review:1", { findings: [], status: null, concluded: true });
    expect(fx.lines.waveClosedAt("1")).toBe(true);
  });
});

describe("the fix completion judgment", () => {
  it("refuses a fix round whose dispositions miss a requested finding", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fixableWave(fx);
    fx.requesting.findings = [
      { severity: "blocker", summary: "the first thing" },
      { severity: "blocker", summary: "the second thing" },
    ];
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: null,
      dispositions: { "1": { status: "fixed" } },
    });
    const outcome = await fx.run.advance(waveRequest({ command: "fix" }));
    expect(outcome.kind).toBe("dispatch");
    if (outcome.kind !== "dispatch") return;
    expect(outcome.result.round.verdict.targetAction).toBe(false);
    const hard = outcome.result.round.violations.filter((row) => row.grade === "hard");
    expect(hard.map((row) => row.message).join(" ")).toContain("2: the second thing");
    const crashed = fx.ledger.crashedOf(fx.ledger.nodeRecordsOf(fx.ledger.read()));
    expect(crashed.some((row) => row.op === "fix")).toBe(true);
    // The line still owes the fix: the failed round closes nothing.
    expect(fx.lines.waveClosedAt("1")).toBe(false);
    expect(fx.lines.wavePhaseOf("1")).toBe("fix");
  });

  it("books the source review's blockers as the re-review hop, and closes no wave", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const waveLine = fixableWave(fx);
    // The fix carrier declares no findings slot; the blockers the hop judges are the SOURCE
    // review's input findings.
    fx.requesting.findings = [{ severity: "blocker", summary: "the only row" }];
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      dispositions: { "1": { status: "fixed" } },
    });
    const outcome = await fx.run.advance(waveRequest({ command: "fix" }));
    expect(outcome.kind).toBe("dispatch");
    if (outcome.kind !== "dispatch") return;
    // The dispositions cover the request, so the round completed — and still owes a re-review.
    expect(outcome.result.round.verdict.targetAction).toBe(true);
    expect(outcome.result.route).toEqual({ kind: "review" });
    expect(fx.ledger.planTasksOf(waveLine)).toBeNull();
    expect(fx.lines.waveClosedAt("1")).toBe(false);
  });

  it("books a covering round as complete, with the criterion's soft observations", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fixableWave(fx);
    fx.requesting.findings = [{ severity: "blocker", summary: "the only thing" }];
    fx.commits.count = 0;
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      dispositions: { "1": { status: "fixed" } },
    });
    const outcome = await fx.run.advance(waveRequest({ command: "fix" }));
    expect(outcome.kind).toBe("dispatch");
    if (outcome.kind !== "dispatch") return;
    expect(outcome.result.round.verdict.targetAction).toBe(true);
    expect(outcome.result.round.violations.map((row) => row.message)).toContain(
      translate(FIX_ZERO_COMMITS),
    );
    // An ordinal-keyed table books nothing about the retired id column: the ordinal is the
    // normal pairing form, so this round's only observations are its own two facts.
    expect(outcome.result.round.violations.map((row) => row.message)).not.toContain(
      translate(FIX_LEGACY_INPUT),
    );
  });

  it("books the summary pairing as one soft observation on the round's own face", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fixableWave(fx);
    fx.requesting.findings = [{ severity: "blocker", summary: "the only thing" }];
    fx.carriedByKey.set("fix:1", {
      findings: null,
      status: "APPROVED",
      dispositions: { "the only thing": { status: "fixed" } },
    });
    const outcome = await fx.run.advance(waveRequest({ command: "fix" }));
    expect(outcome.kind).toBe("dispatch");
    if (outcome.kind !== "dispatch") return;
    expect(outcome.result.round.verdict.targetAction).toBe(true);
    const soft = outcome.result.round.violations
      .filter((row) => row.grade === "soft")
      .map((row) => row.message);
    expect(soft).toContain(translate(FIX_LEGACY_INPUT));
  });
});

describe("a fix past the retired threshold", () => {
  const runFix = async (
    findings: readonly { readonly severity: "blocker" | "warn"; readonly summary: string }[],
  ) => {
    const fx = fixture();
    oneTaskPlan(fx);
    fixableWave(fx, 81);
    fx.requesting.findings = [...findings];
    fx.carriedByKey.set("fix:81", { findings: null, status: "APPROVED", dispositions: {} });
    const outcome = await fx.run.advance(waveRequest({ command: "fix" }));
    expect(outcome.kind).toBe("dispatch");
    if (outcome.kind !== "dispatch") return null;
    expect(outcome.result.round.cycle).toBe(81);
    return outcome.result.route;
  };

  it("routes a blocker-carrying fix at cycle 81 back to review", async () => {
    expect(await runFix([{ severity: "blocker", summary: "row" }])).toEqual({ kind: "review" });
  });

  it("closes a clean fix at cycle 81 with no new limit", async () => {
    expect(await runFix([])).toEqual({ kind: "done" });
  });
});

describe("the dry run", () => {
  it("runs three pure reads and suppresses every write, lock and spawn", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const before = fx.runner.spawns;
    const outcome = await fx.run.previewOf(waveRequest());
    expect(outcome.kind).toBe("pass");
    expect(fx.runner.spawns).toBe(before);
    expect(fx.writes.count).toBe(0);
    expect(fx.ledger.rounds(RoundIdentity.lineWordOf("wave", "1"))).toEqual([]);
    expect(existsSync(fx.options.workspace.root.path)).toBe(false);
    if (outcome.kind !== "pass") return;
    // The read input and the write facts arrive on the repo-relative basis — the one basis
    // the dry run's names are printed in, so a producer never hands the render face a second
    // spelling.
    expect(outcome.brief).toBe(".kairos/cdd/p9/brief.md");
    // The write set is the naming rule's ORDER and condition: the draft the child lands (never
    // the sealed `final`), the round's report and the evidence file a work round prescribes.
    expect(outcome.writes).toEqual([
      ".kairos/cdd/p9/tasks-1-implement-1.json",
      ".kairos/cdd/p9/tasks-1-implement-1-report.md",
      ".kairos/cdd/p9/tasks-1-implement-1-test-evidence.json",
    ]);
    // The ledger row is the document's own key — the wave's task group, not the line word.
    expect(outcome.ledger).toEqual({ row: 'progress.waves["1"]', op: "implement" });
    expect(fx.lines.wavePhaseOf("1")).toBe("implement");
  });

  it("refuses the same split tree on both entries, with the same rows", async () => {
    const fx = fixture();
    oneTaskPlan(fx, [
      { id: 1, dependsOn: "none" },
      { id: 2, dependsOn: "none" },
    ]);
    const refused = await fx.run.previewOf(waveRequest({ tasks: "1" }));
    const dispatched = await fx.run.advance(waveRequest({ tasks: "1" }));
    // One conclusion for one tree: the dry run answers `refused` and the real dispatch
    // answers `blocked` (the two faces' streams differ, the judgment does not) — neither
    // spawns a child, neither books a round.
    expect(refused.kind).toBe("refused");
    expect(dispatched.kind).toBe("blocked");
    if (refused.kind !== "refused" || dispatched.kind !== "blocked") return;
    expect(refused.verdict.reason).toBe(WAVE_GATE_REASON.split);
    expect(dispatched.leg).toBe("line");
    if (dispatched.leg !== "line") return;
    expect(dispatched.verdict.reason).toBe(refused.verdict.reason);
    expect(dispatched.checked).toEqual(refused.checked);
    expect(fx.runner.spawns).toBe(0);
    expect(fx.ledger.rounds(RoundIdentity.lineWordOf("wave", "1"))).toEqual([]);
  });

  it("leaves a doc or branch face to its own leg, not to the wave gate", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // Neither face carries `--tasks`, so a wave gate applied here would read `split` on
    // every request; both entries skip it on the row's audit cell.
    expect(
      (await fx.run.previewOf({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("pass");
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
  });

  it("writes the bound document's projected body into the workspace, and nothing when none is bound", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const outcome = await fx.run.advance(waveRequest());
    expect(outcome.kind).toBe("dispatch");
    const snapshot = path.join(fx.options.workspace.path, "tasks-1-implement-1.base.md");
    const frame = fx.frame.of(waveRequest());
    if (frame.kind !== "frame" || frame.doc === null)
      throw new Error("the wave frame binds no document");
    expect(readFileSync(snapshot, "utf8")).toBe(
      docBodyOf(readFileSync(path.join(fx.repo, frame.doc), "utf8")),
    );
    const bound = fixture();
    oneTaskPlan(bound);
    const bareFrame = bound.frame.of(waveRequest());
    if (bareFrame.kind !== "frame") throw new Error("the bare wave frame did not assemble");
    const branch = await bound.lifecycle.advance({ ...bareFrame, doc: null });
    expect(branch.kind).toBe("dispatch");
    expect(bound.writes.count).toBe(1);
    expect(existsSync(path.join(bound.options.workspace.path, "tasks-1-implement-1.base.md"))).toBe(
      false,
    );
  });

  it("keeps the brief landing on the task face alone", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    const request = { command: "review", type: "phase-spec" as const, spec: SPEC_REL };
    // A preview names no brief a doc dispatch would never write, and a real doc dispatch
    // writes none — `INPUT_WAVE_BRIEF` stays empty off the task face; the one write is the
    // dispatch snapshot.
    const preview = await fx.run.previewOf(request);
    expect(preview.kind).toBe("pass");
    if (preview.kind !== "pass") return;
    expect(preview.brief).toBe("");
    const dispatched = await fx.run.advance(request);
    expect(dispatched.kind).toBe("dispatch");
    if (dispatched.kind !== "dispatch") return;
    expect(dispatched.result.brief).toBe("");
    expect(fx.writes.count).toBe(1);
    // A write face that fails on the snapshot refuses the doc dispatch with the snapshot's
    // own coordinate: the document line still owes its dispatch snapshot.
    const reprobe = fixture();
    oneTaskPlan(reprobe);
    reprobe.carriedByKey.set("review:1", { findings: [], status: null });
    reprobe.writes.fail = true;
    expect(await reprobe.run.advance(request)).toEqual({
      kind: "write-failure",
      target: "phase-spec-review-1.base.md",
    });
  });

  it("answers the assembly failures with the same kind the dispatch does", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const preview = await fx.run.previewOf(waveRequest({ plan: `${PLAN_REL}.nope` }));
    const dispatched = await fx.run.advance(waveRequest({ plan: `${PLAN_REL}.nope` }));
    expect(preview).toEqual(dispatched);
    const usage = await fx.run.previewOf(waveRequest({ tasks: "9" }));
    expect(usage.kind).toBe("usage");
    expect(usage).toEqual({
      kind: "usage",
      reason: { kind: "unknown-task", command: "implement", task: 9 },
    });
  });
});

describe("the prompt record's landing", () => {
  const promptsDirOf = (fx: Fixture): string => path.join(fx.options.workspace.path, "prompts");

  const promptFileOf = (fx: Fixture): string =>
    fx.options.workspace.promptRecordOf("tasks-1-implement-1").file;

  const recordPathOf = (fx: Fixture): string =>
    path.join(fx.options.workspace.root.path, InFlight.FILE);

  const seedHeld = (fx: Fixture): void => {
    mkdirSync(fx.options.workspace.root.path, { recursive: true });
    writeFileSync(
      recordPathOf(fx),
      `${JSON.stringify(
        {
          pid: 1,
          command: "cdd implement --tasks 1",
          slug: SLUG,
          startedAt: FIXED_NOW,
          wave: "1",
          phase: "implement",
          cycle: 1,
          attempt: 1,
          plan: PLAN_REL,
          dispatchBase: null,
        },
        null,
        2,
      )}\n`,
      "utf8",
    );
  };

  it("creates no prompts directory on a dry run, a gate refusal or a held tree", async () => {
    const dry = fixture();
    oneTaskPlan(dry);
    expect((await dry.run.previewOf(waveRequest())).kind).toBe("pass");
    expect(existsSync(promptsDirOf(dry))).toBe(false);
    expect(dry.runner.spawns).toBe(0);

    const refused = fixture();
    oneTaskPlan(refused);
    refused.assignments.clean = false;
    expect((await refused.run.advance(waveRequest())).kind).toBe("blocked");
    expect(existsSync(promptsDirOf(refused))).toBe(false);
    expect(refused.runner.spawns).toBe(0);

    const held = fixture();
    oneTaskPlan(held);
    seedHeld(held);
    expect((await held.run.advance(waveRequest())).kind).toBe("held");
    expect(existsSync(promptsDirOf(held))).toBe(false);
    expect(held.runner.spawns).toBe(0);
  });

  it("writes the positional bytes before the runner spawns and keeps the file on abnormal endings", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    const promptPath = promptFileOf(fx);
    let atSpawn: string | null = null;
    fx.runner.onRun = () => {
      atSpawn = existsSync(promptPath) ? readFileSync(promptPath, "utf8") : null;
    };
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    expect(atSpawn).toBe(STUB_PROMPT);
    expect(readFileSync(promptPath, "utf8")).toBe(STUB_PROMPT);
    const bookedLog = fx.ledger.rounds("tasks-1").at(-1)?.end?.logPath ?? "";
    expect(path.basename(promptPath, ".md")).toBe(path.basename(bookedLog, ".log"));

    const spawnFailure = fixture();
    oneTaskPlan(spawnFailure);
    spawnFailure.runner.code = null;
    expect((await spawnFailure.run.advance(waveRequest())).kind).toBe("dispatch");
    expect(readFileSync(promptFileOf(spawnFailure), "utf8")).toBe(STUB_PROMPT);

    const cut = fixture();
    oneTaskPlan(cut);
    cut.runner.code = 143;
    cut.runner.facts.signal = "SIGKILL";
    expect((await cut.run.advance(waveRequest())).kind).toBe("dispatch");
    expect(readFileSync(promptFileOf(cut), "utf8")).toBe(STUB_PROMPT);
  });

  it("fails open when the prompt write cannot land and leaves no marker", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    mkdirSync(fx.options.workspace.path, { recursive: true });
    writeFileSync(promptsDirOf(fx), "not a directory", "utf8");
    const outcome = await fx.run.advance(waveRequest());
    expect(outcome.kind).toBe("dispatch");
    expect(fx.runner.spawns).toBe(1);
    expect(fx.ledger.rounds("tasks-1").length).toBe(1);
    expect(existsSync(promptFileOf(fx))).toBe(false);
    expect(readFileSync(promptsDirOf(fx), "utf8")).toBe("not a directory");
  });

  it("writes only the current round's prompt on a historical workspace and never backfills", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.options.workspace.ensure();
    writeFileSync(path.join(fx.options.workspace.path, "tasks-1-implement-0.json"), "{}\n", "utf8");
    expect(existsSync(promptsDirOf(fx))).toBe(false);
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    expect(readdirSync(promptsDirOf(fx))).toEqual(["tasks-1-implement-1.md"]);
    expect(existsSync(path.join(promptsDirOf(fx), "tasks-1-implement-0.md"))).toBe(false);
    expect(existsSync(path.join(fx.options.workspace.path, "tasks-1-implement-0.json"))).toBe(true);
  });

  it("lets a killed attempt's prompt stand and rotates a --cutover re-dispatch to <stem>.2.md", async () => {
    const fx = fixture({
      liveness: { live: async () => false },
      takeable: true,
      namesThisRound: true,
    });
    oneTaskPlan(fx);
    fx.runner.kills = true;
    await expect(fx.run.advance(waveRequest())).rejects.toThrow("the harness killed the round");
    const promptPath = promptFileOf(fx);
    expect(readFileSync(promptPath, "utf8")).toBe(STUB_PROMPT);
    const record = JSON.parse(readFileSync(recordPathOf(fx), "utf8")) as InFlightRecord;
    expect(record).toMatchObject({ slug: SLUG, phase: "implement", cycle: 1, attempt: 1 });
    expect(fx.runner.spawns).toBe(1);

    fx.runner.kills = false;
    const second = await fx.run.advance(waveRequest({ cutover: true }));
    expect(second.kind).toBe("dispatch");
    expect(fx.runner.spawns).toBe(2);
    const directory = promptsDirOf(fx);
    expect(readdirSync(directory).sort()).toEqual([
      "tasks-1-implement-1.2.md",
      "tasks-1-implement-1.md",
    ]);
    expect(readFileSync(path.join(directory, "tasks-1-implement-1.md"), "utf8")).toBe(STUB_PROMPT);
    expect(readFileSync(path.join(directory, "tasks-1-implement-1.2.md"), "utf8")).toBe(
      STUB_PROMPT,
    );
    const bookedLog = fx.ledger.rounds("tasks-1").at(-1)?.end?.logPath ?? "";
    expect(path.basename(promptPath, ".md")).toBe(path.basename(bookedLog, ".log"));
    expect(fx.ledger.read()?.harnessAbortCount).toBe(1);
  });
});

describe("the target table", () => {
  it("drives two rows through one lifecycle: the review-lead phase and the batch cell", async () => {
    // The cells the rows declare, in the table's own vocabulary.
    expect(TargetFaces.reviewLeadOf("branch")).toBe("branch-review");
    expect(TargetFaces.reviewLeadOf("phase-spec")).toBe("review");
    expect(TargetFaces.isDocShape("charter")).toBe(true);
    expect(TargetFaces.isDocShape("wave")).toBe(false);
    expect(TargetFaces.isTaskGraph("wave")).toBe(true);
    expect(TargetFaces.isTaskGraph("branch")).toBe(false);
    expect(TargetFaces.advancesBatch("wave")).toBe(true);
    expect(TargetFaces.advancesBatch("branch")).toBe(false);
    expect(TargetFaces.rows().length).toBe(6);

    const fx = fixture();
    oneTaskPlan(fx);
    const branch = fx.frame.of({ command: "review", type: "branch", plan: PLAN_REL });
    const doc = fx.frame.of({ command: "review", type: "phase-spec", spec: SPEC_REL });
    if (branch.kind !== "frame" || doc.kind !== "frame") throw new Error("no frame");
    // The phase word each row selects, read off one assembly.
    expect(branch.phase).toBe("branch-review");
    expect(doc.phase).toBe("review");
    expect(fx.lines.phaseOf("branch", "branch", PLAN_REL)).toBe("branch-review");
    expect(fx.lines.phaseOf("phase-spec", "phase-spec", SPEC_REL)).toBe("review");

    // The SAME step, driven by both rows: neither closes a wave line (no batch cell).
    expect((await fx.run.advance({ command: "review", type: "branch", plan: PLAN_REL })).kind).toBe(
      "dispatch",
    );
    expect(
      (await fx.run.advance({ command: "review", type: "phase-spec", spec: SPEC_REL })).kind,
    ).toBe("dispatch");
    expect(fx.ledger.planTasksOf("branch")).toBeNull();
    expect(fx.ledger.planTasksOf("phase-spec")).toBeNull();

    // The row that DOES advance a batch: the same step closes the wave line and records the
    // plan's own task snapshot (the fixture's one-task plan).
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
    expect((await fx.run.advance(waveReviewRequest())).kind).toBe("dispatch");
    expect(fx.ledger.planTasksOf(RoundIdentity.lineWordOf("wave", "1"))).toEqual([1]);
  });

  it("changes the dispatch when the row changes, with no lifecycle edit", async () => {
    // The cells are flipped in place for the length of this case: what the assertions
    // measure is that the ROW — not a branch on the type word — selects the behaviour.
    const wave = TARGET_FACES.wave;
    const branch = TARGET_FACES.branch;
    const waveBatch = wave.nextSemantics;
    const branchLead = branch.product;
    try {
      (wave as { nextSemantics: { batch: boolean } }).nextSemantics = { batch: false };
      const fx = fixture();
      oneTaskPlan(fx);
      expect((await fx.run.advance(waveRequest())).kind).toBe("dispatch");
      expect((await fx.run.advance(waveReviewRequest())).kind).toBe("dispatch");
      // The same closing step, no batch cell: the wave line keeps no snapshot.
      expect(fx.ledger.planTasksOf(RoundIdentity.lineWordOf("wave", "1"))).toBeNull();

      (branch as { product: { reviewLead: string } }).product = { reviewLead: "review" };
      const driven = fixture();
      oneTaskPlan(driven);
      const frame = driven.frame.of({ command: "review", type: "branch", plan: PLAN_REL });
      if (frame.kind !== "frame") throw new Error("no frame");
      expect(frame.phase).toBe("review");
    } finally {
      (wave as { nextSemantics: { batch: boolean } }).nextSemantics = waveBatch;
      (branch as { product: { reviewLead: string } }).product = branchLead;
    }
  });
});

/** `plan-freeze`'s OUTPUT CHECK — the round's own bytes, judged where they exist. Every arm
 *  scripts the two revisions of the target document and the declaration's block set, then
 *  reads the round's hard violations back. The comparison is the block's whole byte slice, from
 *  its heading line to its last line: a block that moved down the document is unchanged, while
 *  a deletion, a rewrite, an in-range insertion or a reflow anywhere inside it — the gap under
 *  the heading and an appended appendix included — is a hard `contract-violation` naming the
 *  block. */
describe("the frozen task block's output check", () => {
  /** One plan document carrying a single frozen task block, with its `#### Files` body. */
  const planWith = (files: readonly string[], above = ""): string =>
    [
      ...(above === "" ? [] : [above, ""]),
      "### Task 1: one",
      "",
      "#### Objective",
      "",
      "objective one",
      "",
      "#### Files",
      "",
      ...files,
      "",
      "#### DependsOn",
      "",
      "none",
      "",
    ].join("\n");

  /** Dispatch one phase-spec review over the scripted revisions + declaration, answering the
   *  round's graded entries. */
  const judged = async (
    base: string,
    head: string,
    blocks: readonly number[],
  ): Promise<readonly RoundViolation[]> => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    fx.frozen.value = blocks;
    fx.revisions.value = { kind: "revisions", path: SPEC_REL, base, head };
    const outcome = await fx.run.advance({ command: "review", type: "plan", plan: PLAN_REL });
    if (outcome.kind !== "dispatch") throw new Error(`expected a dispatch, got ${outcome.kind}`);
    return outcome.result.round.violations;
  };

  const frozenHard = (rows: readonly RoundViolation[]): readonly RoundViolation[] =>
    rows.filter((row) => row.grade === "hard" && row.message.includes("is frozen"));

  const BASE = planWith(["- Create: `a.ts`"]);

  it("refuses a deleted line inside the frozen block", async () => {
    const hard = frozenHard(await judged(BASE, planWith([]), [1]));
    expect(hard).toHaveLength(1);
    expect(hard[0]?.cause).toBe("contract-violation");
    expect(hard[0]?.message).toContain("task 1");
  });

  it("refuses a rewritten line inside the frozen block", async () => {
    expect(frozenHard(await judged(BASE, planWith(["- Create: `b.ts`"]), [1]))).toHaveLength(1);
  });

  it("refuses a line inserted inside the frozen block", async () => {
    const head = planWith(["- Create: `a.ts`", "- Create: `b.ts`"]);
    expect(frozenHard(await judged(BASE, head, [1]))).toHaveLength(1);
  });

  it("refuses a line inserted under the block heading — the gap before the first section is bytes too", async () => {
    // The slice that runs from the heading line to the first `####` is part of the block and
    // belongs to no section: a face cut section by section reads this insertion as zero
    // violations, while an in-range insertion is exactly what §5.2 forbids.
    const head = BASE.replace(
      "### Task 1: one\n\n",
      "### Task 1: one\n\nA note stowed under the heading.\n\n",
    );
    const hard = frozenHard(await judged(BASE, head, [1]));
    expect(hard).toHaveLength(1);
    expect(hard[0]?.message).toContain("task 1");
  });

  it("refuses the removal of the blank line under the block heading", async () => {
    // The same gap, shrunk instead of grown: the heading line survives, the blank line under it
    // does not, and only a continuous slice reports the pair as different.
    const head = BASE.replace("### Task 1: one\n\n", "### Task 1: one\n");
    expect(frozenHard(await judged(BASE, head, [1]))).toHaveLength(1);
  });

  it("refuses an appendix appended to the frozen block — a closed block takes no edits", async () => {
    // §5.2 forbids every edit "appends included": an extension section is no licence to grow a
    // closed block, so the face reads the block whole rather than its reserved sections alone.
    const head = BASE.replace("none\n", "none\n\n#### Notes\n\nan appendix\n");
    expect(frozenHard(await judged(BASE, head, [1]))).toHaveLength(1);
  });

  it("refuses a rewritten block heading — the title is part of the block's bytes", async () => {
    // §5.1 freezes the WHOLE block, and the heading line is its first byte. Comparing the
    // reserved sections alone would let a plan rewrite `### Task 1:` unseen.
    const head = BASE.replace("### Task 1: one", "### Task 1: REWRITTEN TITLE");
    const hard = frozenHard(await judged(BASE, head, [1]));
    expect(hard).toHaveLength(1);
    expect(hard[0]?.message).toContain("task 1");
  });

  it("refuses a removed blank line inside the frozen block — the bytes are compared verbatim", async () => {
    // A trimmed, blank-dropping slice would judge this pair equal: reflowing a frozen section
    // is still an edit of the frozen bytes.
    const head = BASE.replace("#### Files\n\n", "#### Files\n");
    expect(frozenHard(await judged(BASE, head, [1]))).toHaveLength(1);
  });

  it("refuses an added indent inside the frozen block", async () => {
    const head = BASE.replace("- Create: `a.ts`", "  - Create: `a.ts`");
    expect(frozenHard(await judged(BASE, head, [1]))).toHaveLength(1);
  });

  it("passes a block whose bytes are untouched", async () => {
    expect(frozenHard(await judged(BASE, BASE, [1]))).toHaveLength(0);
  });

  it("passes when only bytes OUTSIDE the block moved", async () => {
    // Inserting a line above the block shifts every coordinate, and the block's own bytes are
    // unchanged: a comparison by base line number would read the wrong bytes and refuse a
    // legal round — this is the arm that separates the two readings.
    const head = planWith(["- Create: `a.ts`"], "## Constraints\n\n- an inserted line");
    expect(frozenHard(await judged(BASE, head, [1]))).toHaveLength(0);
  });

  it("judges no block when the declaration names none", async () => {
    // The declaration is the judgment face's ONLY input: with no block named, the SAME bytes
    // as the rewrite arm above pass. The narrowing is unconditional, so a round can never
    // declare itself out of the set — this arm pins that the empty set judges nothing.
    const rows = await judged(BASE, planWith(["- Create: `b.ts`"]), []);
    expect(frozenHard(rows)).toHaveLength(0);
  });

  it("reports a changed frozen block on a plan line even when nothing committed (uncommitted)", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    // A closed wave row derived the non-empty frozen set the gate declares, and the block moved
    // in the current document with no commit behind it: the plan line refuses either way.
    fx.ledger.closeWave(RoundIdentity.lineWordOf("wave", "1"), [1]);
    fx.frozen.value = frozenSetOf(
      "plan",
      readFileSync(path.join(fx.repo, PLAN_REL), "utf8"),
      fx.ledger.waveLines(),
    );
    expect(fx.frozen.value).toEqual([1]);
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    fx.revisions.value = {
      kind: "revisions",
      path: PLAN_REL,
      base: planWith(["- Create: `a.ts`"]),
      head: planWith(["- Create: `b.ts`"]),
    };
    fx.commits.count = 0;
    const outcome = await fx.run.advance({ command: "review", type: "plan", plan: PLAN_REL });
    expect(outcome.kind).toBe("dispatch");
    if (outcome.kind !== "dispatch") return;
    const hard = outcome.result.round.violations.filter(
      (row) => row.grade === "hard" && row.message.includes("is frozen"),
    );
    expect(hard).toHaveLength(1);
    expect(hard[0]?.cause).toBe("contract-violation");
  });

  it("runs no frozen-block check on a wave line — the same changed bytes stay unjudged", async () => {
    const fx = fixture();
    oneTaskPlan(fx);
    fx.ledger.closeWave(RoundIdentity.lineWordOf("wave", "1"), [1]);
    fx.frozen.value = [1];
    fx.revisions.value = {
      kind: "revisions",
      path: PLAN_REL,
      base: planWith(["- Create: `a.ts`"]),
      head: planWith(["- Create: `b.ts`"]),
    };
    const outcome = await fx.run.advance(waveRequest());
    expect(outcome.kind).toBe("dispatch");
    if (outcome.kind !== "dispatch") return;
    expect(
      outcome.result.round.violations.filter(
        (row) => row.grade === "hard" && row.message.includes("is frozen"),
      ),
    ).toEqual([]);
  });

  it("refuses — never passes — when the revisions could not be read", async () => {
    // The revision read answers three states, and "cannot tell" is not "unchanged": an unmeasured
    // freeze books its own hard entry instead of folding into zero violations.
    const fx = fixture();
    oneTaskPlan(fx);
    fx.carriedByKey.set("review:1", { findings: [], status: null });
    fx.frozen.value = [1];
    fx.revisions.value = { kind: "unreadable" };
    const outcome = await fx.run.advance({ command: "review", type: "plan", plan: PLAN_REL });
    if (outcome.kind !== "dispatch") throw new Error(`expected a dispatch, got ${outcome.kind}`);
    const unmeasured = outcome.result.round.violations.filter(
      (row) => row.grade === "hard" && row.message.includes("plan-freeze could not measure"),
    );
    expect(unmeasured).toHaveLength(1);
    expect(unmeasured[0]?.cause).toBe("contract-violation");
  });
});

/**
 * The capability sentence's frozen-block clause, judged on the PRODUCTION chain.
 *
 * The clause reaches a `docs-fix` prompt through three steps the tree owns: the set derived off
 * the line's hop, the clause composed by the words plane, and the scene cell the value record
 * carries into the template's slot. Two fixtures elsewhere spell the clause THEMSELVES — one
 * composes it from the words plane and feeds the record, one writes the bytes into a hand-built
 * record — so neither can see a broken step between the set and the prompt: a fixture that hands
 * over what production hands over is the only fixture that can judge this. The arms below read
 * the bytes out of the prompt the real assembly renders, so a producer that stopped passing the
 * set (or passed an empty one) rings here.
 */
describe("the capability sentence's frozen clause", () => {
  /** One temp tree carrying the one-task plan, its identity document and the charter above it. */
  const docsFixTree = (): string => {
    const repo = tempRepo();
    writeDoc(
      repo,
      CHARTER_REL,
      { title: "charter", docType: "charter", slug: "p9-charter", status: "Approved" },
      "# charter\n",
    );
    writeDoc(
      repo,
      SPEC_REL,
      { title: "spec", docType: "phase-spec", slug: SLUG, program: "p9-charter" },
      "# spec\n\nplan: p9\n",
    );
    writeFileSync(path.join(repo, PLAN_REL), planDoc([{ id: 1, dependsOn: "none" }]), "utf8");
    return repo;
  };

  /** The production read face every collaborator of the composition root hands it — the real
   *  `AdvanceReads`, not a double: the arm judges the bytes the chain produces. */
  const wiredOf = (repo: string) => {
    const env = new Env({ baseName: "base.json", cwd: repo });
    const workspace = env.workspace.at(SLUG);
    const readRepo = (rel: string): string | null => {
      const read = env.workspace.at("").readText(rel as RepoPath);
      return read.kind === "text" ? read.value : null;
    };
    const artifacts = new Artifacts();
    const ledger = new Ledger({
      workspace,
      names: () => env.paths.listing.files(env.paths.root.relativize(workspace.path)),
      artifacts,
    });
    const carriers = new CarrierReads({ workspace });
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
    const clock = env.process.clock;
    const reads = new AdvanceReads({
      paths: env.paths,
      workspace,
      clock,
      git: new GitClient(repo),
      ledger,
      lines,
      carriers,
      pipeline,
      artifacts,
      documents: new FakeJudgment(),
      world: Boot.worldOf(env, readRepo),
      brief: new BriefRenderer(),
      prompts: new PromptBandsRenderer(),
      wording: Boot.wordingOf(clock, translate),
      translate,
      host: () => "claude",
      refKeys: () => REF_KEYS,
      planText: readRepo,
      baseBranch: () => "main",
    });
    return { env, workspace, ledger, reads };
  };

  /** The plan line's `fix` frame — a `fix` request on a doc-shaped target rides the `docs-fix`
   *  band, the ONE band whose capability sentence carries the frozen-block clause. */
  const docsFixFrameOf = (repo: string, dir: string): FrameFacts => {
    const planText = readFileSync(path.join(repo, PLAN_REL), "utf8");
    const graph = TaskGraph.parse(planText, translate);
    const line = RoundIdentity.lineWordOf("plan");
    return {
      kind: "frame",
      state: "open",
      command: "fix",
      cutover: false,
      type: "plan",
      slug: SLUG,
      key: line,
      doc: PLAN_REL,
      planPath: PLAN_REL,
      planText,
      graph,
      emptyFileTasks: new Set<number>(),
      tasks: [1],
      target: { type: "plan", id: PLAN_REL },
      identity: { key: line, doc: PLAN_REL },
      program: "p9-charter",
      charter: CHARTER_REL,
      pipeline: { specType: "phase-spec", specPath: SPEC_REL, planPath: PLAN_REL, graph },
      workspace: { dir, id: SLUG },
      phase: "fix",
      openPhase: "fix",
      round: 1,
      attempt: 1,
      reviews: null,
    };
  };

  /** The prompt the production read hands the child — the one positional, unwrapped. */
  const promptOf = (wired: ReturnType<typeof wiredOf>, repo: string): string => {
    const full = wired.reads.dispatchFrame(
      docsFixFrameOf(repo, wired.workspace.path),
      `.kairos/cdd/${SLUG}/plan-fix-1-brief.md`,
    );
    if (full.kind !== "frame")
      throw new Error(`the fixture's frame did not assemble: ${full.kind}`);
    return full.frame.args.join("\n");
  };

  it("prints the clause the closed wave froze, and drops it with nothing frozen", () => {
    const frozen = docsFixTree();
    const wired = wiredOf(frozen);
    // The wave closed over task 1 — the fact the set is derived from. Its row is the wave line's
    // own, and the plan names the very block: the two cells line up, so the set is `[1]`.
    wired.ledger.closeWave(RoundIdentity.lineWordOf("wave", "1"), [1]);
    expect(promptOf(wired, frozen)).toContain(
      "`capability: may.amend = content except blocks {1}`",
    );
    // The paired arm: the SAME tree with the wave still open. The sentence must read its
    // declared bytes — no gap, no bare ` except blocks` and no empty braces.
    const open = docsFixTree();
    const unwired = wiredOf(open);
    const sentence = promptOf(unwired, open);
    expect(sentence).toContain("`capability: may.amend = content`");
    expect(sentence).not.toContain("except blocks");
  }, 120_000);
});
