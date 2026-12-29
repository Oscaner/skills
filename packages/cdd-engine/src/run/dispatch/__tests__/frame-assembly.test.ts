// packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts
// The dispatch frame's assembly pins, one group per declared fact:
//
//   · the prompt — the child receives it as EXACTLY ONE positional, byte-equal to the band the
//     declared table renders for the same values record, and never zero times. Dropping the
//     assembly step (command plus flags only) is the shape of the failure this pin was written
//     from: a spawn that succeeded over a round with no task in it;
//   · the empty render — a record naming no declared band answers the refusal and spawns
//     nothing (the runner's call count is zero, not an exit code), with its neighbour proving
//     the same counter reaches one when a frame does exist;
//   · the data plane — the prompt form, the command, the invoke prefix and the child env all
//     come from the harness rows; switching the host switches the columns, so no literal row
//     can satisfy both; the tool-deny data rides the same rows, with pi's flag inserted before
//     the prompt positional and claude's background disable carried in the child env;
//   · the input cells — each one's provenance is its own arm: swapping the host moves the
//     command and the env while the spawn directory and the log stand still, swapping a value
//     moves the prompt's bytes while the command stands still, the directory is the path
//     basis' absolute root, and the log's two spellings are one file;
//   · the skill ref — the dispatch slot plus the per-host slash form, prefixed onto the ONE
//     positional. Every target type has a dispatch row (the closed `TargetType` set is the
//     guard), and every fix target carries the program its own group launches: the code group
//     the debugging discipline, the document group the repair procedure;
//   · the single source — a text scan over the assembly module: no reference key, invoke
//     prefix or child-env key is spelled there, so the tables stay the only copy of them.
//
// The expected values are DERIVED from the tables (`HOSTS`, `DISPATCH`, `REFS`, the prompt
// bands) and never typed as literals: a literal expectation would pass while the assembly
// hard-coded the same literal.
//
// The two injected suppliers are the REAL ones — a `run/advance/frame.ts#FrameFacts` and the
// `surface/render/templates.ts` renderer — so the narrow cells this segment declares are pinned
// against what the composition root will actually hand them, without the product file reaching
// either foreign segment.

import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { DOC_TYPE_VALUES, TARGET_TYPE_VALUES } from "../../../docs/identity/types.ts";
import { Paths } from "../../../env/index.ts";
import type { RepoPath } from "../../../env/paths/root.ts";
import { RepoRoot } from "../../../env/paths/root.ts";
import type { ChildOutcome, ChildRun, ChildRunner } from "../../../env/process/child-runner.ts";
import { Clock } from "../../../env/process/clock.ts";
import {
  DISPATCH,
  type DispatchRow,
  HOST_IDS,
  HOSTS,
  type HostId,
  type HostRow,
  REFS,
} from "../../../env/process/host.ts";
import { WorkspaceRoot } from "../../../env/workspace/workspace.ts";
import {
  type BandFamily,
  PromptBandsRenderer,
  TEMPLATE_PROMPT,
  WORK_MODES,
  type WorkModeRowKey,
} from "../../../surface/render/templates.ts";
import type { FrameFacts } from "../../advance/frame.ts";
import type { TargetType } from "../../advance/target-faces.ts";
import {
  Child,
  type DispatchFrame,
  type DispatchLog,
  type DispatchPromptRecord,
} from "../child.ts";
import {
  assembleDispatchFrame,
  childPromptOf,
  type DispatchAssembly,
  type DispatchValuesRecord,
  invokeArgsOf,
} from "../frame-assembly.ts";

/** This test's own directory — the text scan reads the module beside it. */
const HERE = path.dirname(fileURLToPath(import.meta.url));

/** The workspace slug both the frame and the log coordinate use. */
const SLUG = "p39";

/** The round's own two spellings, as the produced stub answers them. */
const STUB_LOG: DispatchLog = {
  file: "/repo/.kairos/cdd/p39/logs/tasks-16,20-implement-1.log",
  path: ".kairos/cdd/p39/logs/tasks-16,20-implement-1.log" as RepoPath,
};

/** The round's prompt record coordinate passed through the assembly. */
const STUB_PROMPT: DispatchPromptRecord = {
  file: "/repo/.kairos/cdd/p39/prompts/tasks-16,20-implement-1.md",
  path: ".kairos/cdd/p39/prompts/tasks-16,20-implement-1.md" as RepoPath,
  write: () => {},
};

/** One frame's facts — the phase and the target type are the two cells this assembly reads,
 *  the rest is standing context no arm here depends on. */
const frameOf = (over: Partial<FrameFacts> = {}): FrameFacts => ({
  kind: "frame",
  state: "open",
  command: "implement",
  cutover: false,
  type: "wave",
  slug: SLUG,
  key: "wave:16,20",
  doc: "docs/kairos/plans/2026-01-01-demo-p39.md",
  planPath: "docs/kairos/plans/2026-01-01-demo-p39.md",
  planText: "",
  graph: null,
  emptyFileTasks: new Set<number>(),
  tasks: [16, 20],
  target: {
    type: "wave",
    id: "16,20",
    plan: "docs/kairos/plans/2026-01-01-demo-p39.md",
  },
  identity: { key: "wave", doc: null },
  program: null,
  charter: null,
  pipeline: {
    specType: "phase-spec",
    specPath: "docs/kairos/specs/2026-01-01-demo-p39-design.md",
    planPath: "docs/kairos/plans/2026-01-01-demo-p39.md",
    graph: null,
  },
  workspace: { dir: `.kairos/cdd/${SLUG}`, id: SLUG },
  phase: "implement",
  openPhase: "implement",
  round: 1,
  attempt: 1,
  ...over,
  // The flag is the one cell a `Partial` spread re-widens: every arm builds a frame that
  // named no carrier unless it says otherwise.
  reviews: over.reviews ?? null,
});

/** The round-context record — the cells the band's slots read, in the shape the pre-frame
 *  assembly produces. */
const valuesOf = (over: DispatchValuesRecord = {}): DispatchValuesRecord => ({
  ROLE: "implement",
  CYCLE: "1",
  TARGET_TYPE: "",
  WAVE: "16,20",
  HANDOFF_SCHEMA: '{"type":"object","required":["status","artifacts"]}',
  INPUT_WAVE_BRIEF: `.kairos/cdd/${SLUG}/tasks-16,20-brief.md`,
  OUTPUT_REPORT: `.kairos/cdd/${SLUG}/tasks-16,20-implement-1-report.md`,
  OUTPUT_EVIDENCE: `.kairos/cdd/${SLUG}/tasks-16,20-implement-1-test-evidence.json`,
  OUTPUT_HANDOFF: `.kairos/cdd/${SLUG}/tasks-16,20-implement-1.json`,
  WORKSPACE_DIR: `.kairos/cdd/${SLUG}`,
  WORKSPACE_ID: SLUG,
  FROZEN_BLOCKS: "",
  ...over,
});

/** One assembly's declared inputs — the prompt bands arrive as the real render face, exactly
 *  as the composition root will hand them over. */
const inputsOf = (over: Partial<DispatchAssembly> = {}): DispatchAssembly => ({
  frame: frameOf(),
  briefPath: `.kairos/cdd/${SLUG}/tasks-16,20-brief.md` as RepoPath,
  values: valuesOf(),
  prompts: BANDS,
  host: "claude",
  cwd: "/repo",
  log: STUB_LOG,
  promptRecord: STUB_PROMPT,
  ...over,
});

/** The band the declared table renders for one values record — the expected prompt, derived
 *  from the tables, never from the renderer's own output. */
const BANDS = new PromptBandsRenderer();

/** The declared row one record selects — the TABLE's row, read directly, so the expectation
 *  below cannot inherit a composition defect from the renderer it is pinning. */
const rowOf = (values: DispatchValuesRecord) =>
  values.ROLE === "review"
    ? TEMPLATE_PROMPT.reviews[(values.TARGET_TYPE ?? "") as TargetType]
    : TEMPLATE_PROMPT.modes[(values.ROLE ?? "") as WorkModeRowKey];

/** The expected prompt bytes of one assembly — the three zones the child reads, composed from
 *  `TEMPLATE_PROMPT`'s declared data: the version line and the row's shell, the shared return
 *  zone, then the row's declared round context resolved three-state. A renderer that dropped
 *  the context zone, or lost a zone separator, cannot satisfy this expectation. */
const promptOf = (values: DispatchValuesRecord): string => {
  const row = rowOf(values);
  if (row === undefined) return "";
  const context = row.context.flatMap((decl) => {
    const slot = /\{\{([A-Z0-9_]+)\}\}/.exec(decl.line)?.[1];
    if (slot === undefined) return [decl.line];
    if ((values[slot] ?? "") !== "") return [decl.line];
    return decl.absent === "none" ? [decl.line.replace(/\{\{[A-Z0-9_]+\}\}/, "none")] : [];
  });
  const zones = [
    [`$version ${TEMPLATE_PROMPT.$version}`, ...row.shell].join("\n"),
    TEMPLATE_PROMPT.return.RETURN_PROSE.join("\n"),
    context.join("\n"),
  ];
  return zones
    .join("\n\n")
    .replace(
      /\{\{> cl:([A-Za-z0-9-]+)\}\}/g,
      (whole, name: string) => TEMPLATE_PROMPT.clauses[`cl:${name}`] ?? whole,
    )
    .replace(/\{\{([A-Z0-9_]+)\}\}/g, (whole, name: string) => values[name] ?? whole);
};

/** Every `{{> cl:<key>}}` spelling the declared shells carry — the coverage arm's roster,
 *  derived from the table rather than typed. */
const clauseKeysOf = (): readonly string[] => {
  const rows = [...Object.values(TEMPLATE_PROMPT.modes), ...Object.values(TEMPLATE_PROMPT.reviews)];
  const spelled = rows.flatMap((row) =>
    row.shell.flatMap((line) =>
      [...line.matchAll(/\{\{> cl:([A-Za-z0-9-]+)\}\}/g)].map((m) => m[1] ?? ""),
    ),
  );
  return [...new Set(spelled)];
};

/** One band's coordinate — the family and the key the table declares it under. */
interface BandRef {
  readonly family: BandFamily;
  readonly key: string;
}

/** Every declared band, read off the two families' own rosters. */
const bandsOf = (): readonly BandRef[] => [
  ...WORK_MODES.map((key) => ({ family: "work" as BandFamily, key })),
  ...TARGET_TYPE_VALUES.map((key) => ({ family: "review" as BandFamily, key })),
];

/** One band's declared shell — where its clause references are written. */
const shellOf = (band: BandRef): readonly string[] =>
  band.family === "review"
    ? (TEMPLATE_PROMPT.reviews[band.key as TargetType]?.shell ?? [])
    : (TEMPLATE_PROMPT.modes[band.key as WorkModeRowKey]?.shell ?? []);

/** The assembled positional one declared band produces. A clause is checked on the bands that
 *  NAME it — never on one fixed default band: a clause belongs to the faces that read it (the
 *  document check rides the document bands alone), so a single positional would read every key
 *  against a face that never carries it. */
const positionalForBand = (band: BandRef): string => {
  if (band.family === "review") {
    const type = band.key as TargetType;
    return positionalOf(
      frameFor(
        inputsOf({
          frame: frameOf({ phase: "review", type }),
          values: valuesOf({ ROLE: "review", TARGET_TYPE: type }),
        }),
      ),
    );
  }
  const frame =
    band.key === "implement"
      ? frameOf({ phase: "implement", type: "wave" })
      : frameOf({ phase: "fix", type: "phase-spec" });
  return positionalOf(frameFor(inputsOf({ frame, values: valuesOf({ ROLE: band.key }) })));
};

/** The declared invoke tokens of one host row. */
const invokePrefixOf = (host: HostId): readonly string[] =>
  HOSTS[host].invoke.split(" ").filter((part) => part.length > 0);

/** The tool-deny tokens a declared row appends after its invoke tokens, derived from the row
 *  itself — none when it declares no flag data or an empty list. */
const denyTokensOf = (host: HostId): readonly string[] => {
  const row = HOSTS[host] as HostRow;
  const disabled = row.disabledTools ?? [];
  if (row.disableFlag === undefined || disabled.length === 0) return [];
  return [row.disableFlag.flag, disabled.join(row.disableFlag.separator)];
};

/** The whole argv prefix before the prompt positional. */
const prefixOf = (host: HostId): readonly string[] => [
  ...invokePrefixOf(host),
  ...denyTokensOf(host),
];

/** Whether one declared tool name or `*` pattern matches a child tool name. */
const matchesPattern = (pattern: string, name: string): boolean => {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${escaped}$`).test(name);
};

/** The assemble-then-narrow helper: the frame an arm expects, with the refusal kept loud. */
const frameFor = (inputs: DispatchAssembly): DispatchFrame => {
  const outcome = assembleDispatchFrame(inputs);
  if (outcome.kind !== "frame") throw new Error(`expected a frame, got ${outcome.kind}`);
  return outcome.frame;
};

/** The one positional a frame carries. */
const positionalOf = (frame: DispatchFrame): string => frame.args[frame.args.length - 1] ?? "";

/** A recording runner — the call count IS the "did the child exist" fact. */
class RecordingRunner implements ChildRunner {
  calls: ChildRun[] = [];

  async run(run: ChildRun): Promise<ChildOutcome> {
    this.calls.push(run);
    return {
      code: 0,
      stdout: "",
      stderr: "",
      facts: { overBudget: false, stopped: false, signal: null },
    };
  }
}

const tempDirs: string[] = [];

/** A real repository root over a temp directory — the log arms need the workspace's own
 *  coordinate, so the basis is a real one rather than a literal. */
const tempRepo = (): RepoRoot => {
  const repo = realpathSync(mkdtempSync(path.join(tmpdir(), "cdd-frame-assembly-")));
  tempDirs.push(repo);
  return new RepoRoot(repo);
};

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("the dispatch frame's prompt", () => {
  it("carries the rendered band as the ONE positional, byte for byte", () => {
    // The document face carries a reference too, and the band is still the only payload: the
    // positional is the ref and the band, two segments and nothing else. Byte-equal to the
    // render stays a direct comparison once the ref's segment is taken off the front.
    const host: HostId = "claude";
    const values = valuesOf({ ROLE: "docs-fix", TARGET_TYPE: "phase-spec" });
    const frame = frameFor(
      inputsOf({ host, frame: frameOf({ phase: "fix", type: "phase-spec" }), values }),
    );
    const ref = REFS[DISPATCH.fix["phase-spec"].ref]?.[host] ?? "";
    const band = promptOf(values);
    const expected = `${ref} ${band}`;
    expect(ref.length).toBeGreaterThan(0);
    expect(band.length).toBeGreaterThan(0);
    expect(positionalOf(frame)).toBe(expected);
    // Exactly once: the band's head appears in that one argument and in no other.
    const head = band.split("\n")[0] ?? "";
    expect(head.length).toBeGreaterThan(0);
    expect(frame.args.filter((arg) => arg.includes(head))).toEqual([expected]);
  });

  it("sits after the invoke prefix — dropping the assembly step answers the command and flags alone", () => {
    const frame = frameFor(inputsOf());
    const prefix = prefixOf("claude");
    const expected = promptOf(valuesOf());
    expect(frame.args.slice(0, prefix.length)).toEqual(prefix);
    expect(frame.args.length).toBe(prefix.length + 1);
    // The failure shape: command plus flags with no task in them is exactly the argv this
    // pin refuses — and it is not what the assembly answers.
    expect(frame.args.slice(0, -1)).not.toContain(expected);
    expect(positionalOf(frame).endsWith(expected)).toBe(true);
  });

  it("answers the refusal for a record that selects no declared band, and spawns nothing", async () => {
    for (const role of ["", "   ", "not-a-mode"]) {
      const runner = new RecordingRunner();
      const child = new Child({ runner, clock: new Clock(() => 0) });
      const outcome = assembleDispatchFrame(inputsOf({ values: valuesOf({ ROLE: role }) }));
      // What a caller does with either variant: hand the frame over when there is one. A
      // refusal therefore reaches no spawn at all — the count is the fact, never an exit code.
      if (outcome.kind === "frame") await child.dispatch(outcome.frame);
      expect(outcome.kind).toBe("empty-prompt");
      expect(outcome.kind === "empty-prompt" && outcome.briefPath).toBe(
        `.kairos/cdd/${SLUG}/tasks-16,20-brief.md`,
      );
      expect(runner.calls.length).toBe(0);
    }
    // The neighbour: the same counter reaches one when the record does name a band.
    const runner = new RecordingRunner();
    const child = new Child({ runner, clock: new Clock(() => 0) });
    await child.dispatch(frameFor(inputsOf()));
    expect(runner.calls.length).toBe(1);
    expect(runner.calls[0]?.args).toEqual(frameFor(inputsOf()).args);
  });

  it("takes the prompt form from the host's column rather than from a branch", () => {
    const expected = promptOf(valuesOf());
    const ref = REFS[DISPATCH.implement]?.claude ?? "";
    for (const host of HOST_IDS) {
      const frame = frameFor(inputsOf({ host }));
      const hostRef = REFS[DISPATCH.implement]?.[host] ?? "";
      // Derived from the table: a prefixed row prefixes, a plain row hands the prompt over.
      const want = HOSTS[host].promptForm === "ref-prefixed" ? `${hostRef} ${expected}` : expected;
      expect(positionalOf(frame)).toBe(want);
    }
    // Both declared rows are the prefixed form today, so the plain side is pinned directly:
    // the column's other declared value, on the same one-positional contract.
    expect(childPromptOf("plain", ref, expected)).toBe(expected);
    expect(childPromptOf("ref-prefixed", ref, expected)).toBe(`${ref} ${expected}`);
    // A slotless frame keeps its prefix off even on the prefixed form.
    expect(childPromptOf("ref-prefixed", null, expected)).toBe(expected);
  });
});

describe("the round-context zone", () => {
  it("composes three zones — fixed prefix, return prose, round context — separated by blank lines", () => {
    const positional = positionalOf(frameFor(inputsOf()));
    expect(positional.endsWith(promptOf(valuesOf()))).toBe(true);
    // The zone boundaries are blank lines, never a bare newline: a single `\n` join is the
    // defect this arm was written from (the return prose ran into the shell's tail).
    expect(positional).toContain(`\n\n${TEMPLATE_PROMPT.return.RETURN_PROSE[0] ?? ""}`);
    expect(positional).toContain("\n\n## Round context\n");
  });

  it("names the brief, the write paths and the workspace the child is scoped to", () => {
    const values = valuesOf();
    const positional = positionalOf(frameFor(inputsOf({ values })));
    // The failure this pin exists for: a prompt that ends at the handoff schema. The child
    // then cannot read its brief, write its draft where the engine looks, or scope itself —
    // and the spawn still succeeds, which is why the bytes are the only evidence.
    for (const token of [
      "INPUT_WAVE_BRIEF",
      "OUTPUT_REPORT",
      "OUTPUT_EVIDENCE",
      "OUTPUT_HANDOFF",
      "WORKSPACE_DIR",
      "WORKSPACE_ID",
    ]) {
      const value = values[token] ?? "";
      expect(value.length).toBeGreaterThan(0);
      expect(positional).toContain(`- \`${token}\`: ${value}`);
    }
  });

  it("expands every clause partial the shells name, and ships none of the spellings", () => {
    // The roster is the table's own: drop a clause row and the shell that names it fails here.
    const keys = clauseKeysOf();
    expect(keys.length).toBeGreaterThan(0);
    const values = valuesOf();
    // A shell's reference row names its sentences on ONE `- ` line, so a sentence is located by
    // the bullet it rides rather than by its own head: the second and third sentence of a
    // reference row carry no `- ` of their own. A slotted clause only equals its rendered
    // bytes once the same `{{TOKEN}}` pass is applied, which is why the expectation expands.
    const renderedOf = (clause: string): string =>
      clause.replace(/\{\{([A-Z0-9_]+)\}\}/g, (whole, name: string) => values[name] ?? whole);
    for (const key of keys) {
      const clause = TEMPLATE_PROMPT.clauses[`cl:${key}`];
      expect(clause, `clause cl:${key} is named by a shell but not declared`).toBeTruthy();
      const rendered = renderedOf(clause ?? "");
      // Every band that NAMES the clause is the band this key is checked on: a clause belongs
      // to the faces that read it, so a key must ride a reference line on each of those faces.
      const naming = bandsOf().filter((band) =>
        shellOf(band).some((line) => line.includes(`{{> cl:${key}}}`)),
      );
      expect(naming.length, `clause cl:${key} is named by no declared band`).toBeGreaterThan(0);
      for (const band of naming) {
        const positional = positionalForBand(band);
        expect(positional).not.toContain("{{> cl:");
        expect(
          positional.split("\n").some((line) => line.startsWith("- ") && line.includes(rendered)),
          `clause cl:${key} does not ride a \`- \` reference line on ${band.family}:${band.key}`,
        ).toBe(true);
      }
    }
  });

  it("gives each band only the half of the commit clause that is true for it", () => {
    const workBands = bandsOf().filter((band) => band.family === "work");
    const reviewBands = bandsOf().filter((band) => band.family === "review");
    expect(workBands).toHaveLength(WORK_MODES.length);
    expect(reviewBands).toHaveLength(TARGET_TYPE_VALUES.length);
    for (const band of workBands) {
      const positional = positionalForBand(band);
      expect(positional, `${band.family}:${band.key}`).toContain(
        "Commit each round's change as one atomic conventional commit",
      );
      expect(positional, `${band.family}:${band.key}`).not.toContain(
        "committing belongs to the orchestrator",
      );
    }
    for (const band of reviewBands) {
      const positional = positionalForBand(band);
      expect(positional, `${band.family}:${band.key}`).toContain(
        "A read-only round has nothing to commit",
      );
      expect(positional, `${band.family}:${band.key}`).not.toContain("Commit each round's change");
    }
  });

  it("names exactly one of the two commit clauses on every declared band's shell", () => {
    const references = ["{{> cl:atomic-commit}}", "{{> cl:read-only-round}}"];
    for (const band of bandsOf()) {
      const shell = shellOf(band).join("\n");
      const count = references.reduce(
        (sum, reference) => sum + shell.split(reference).length - 1,
        0,
      );
      expect(count, `${band.family}:${band.key} names ${count} commit clauses`).toBe(1);
    }
  });

  it("splits the commit clause without adding or dropping a byte", () => {
    const before =
      "Commit each round's change as one atomic conventional commit scoped to the round — no mixed or out-of-scope content, no AI-generation trailers. Tracked document root (`git ls-files -- docs/kairos/` non-empty): add this round's changed paths — including code, tests and documents created in this round — and land them in that one commit. Untracked document root (`git ls-files -- docs/kairos/` empty): code, test and metadata changes still land in that one commit as usual, while an edit to a document under `docs/kairos/` is the fact as soon as it is on disk — do not stage it, do not commit it and do not report it as an error — and every new file in the tracked tree still enters that commit. A read-only round has nothing to commit: its only writes are the prescribed `OUTPUT_*` artifacts, and committing belongs to the orchestrator.";
    const work = TEMPLATE_PROMPT.clauses["cl:atomic-commit"] ?? "";
    const readonly = TEMPLATE_PROMPT.clauses["cl:read-only-round"] ?? "";
    expect(work.length).toBeGreaterThan(0);
    expect(readonly.length).toBeGreaterThan(0);
    expect(`${work} ${readonly}`).toBe(before);
  });

  it("conditions the commit clause on the document root's index membership", () => {
    const work = TEMPLATE_PROMPT.clauses["cl:atomic-commit"] ?? "";
    expect(work.startsWith("Commit each round's change as one atomic conventional commit")).toBe(
      true,
    );
    expect(work).toContain("`git ls-files -- docs/kairos/`");
    expect(work).toContain("Tracked document root");
    expect(work).toContain("Untracked document root");
    expect(work).toContain("do not stage it, do not commit it");
  });

  it("ships the freeze clause with no capability value and no block slot", () => {
    // The clause prints in all four shells, and the capability VALUE is the shell's own line:
    // a second spelling here would contradict a `may.amend = code` round, and a block slot
    // here would name the frozen set twice. One fact, one home.
    const clause = TEMPLATE_PROMPT.clauses["cl:plan-freeze"] ?? "";
    expect(clause).toContain("capability: may.amend`");
    expect(clause).not.toContain("content");
    expect(clause).not.toContain("except blocks");
    expect(clause).not.toContain("{{");
    expect(positionalOf(frameFor(inputsOf()))).toContain(`- ${clause}`);
  });

  it("takes the capability sentence's value from the round's line, and prints no block slot on the implementation line", () => {
    // The value follows the LINE, not the prompt family: the implementation line writes code
    // and reads documents, so a frozen block set cannot narrow a write surface it does not
    // have — the slot is filled and the sentence still prints nothing about blocks.
    for (const role of ["implement", "fix"] as const) {
      const positional = positionalOf(
        frameFor(
          inputsOf({
            frame: frameOf({ phase: role, type: "wave" }),
            values: valuesOf({
              ROLE: role,
              TARGET_TYPE: role === "fix" ? "wave" : "",
              FROZEN_BLOCKS: " except blocks {3, 7}",
            }),
          }),
        ),
      );
      expect(positional, role).toContain("capability: may.amend = code`");
      expect(positional, role).not.toContain("may.amend = content");
      expect(positional, role).not.toContain("except blocks");
    }
  });

  it("narrows the capability sentence over the frozen block set on the document line, and leaves it whole when none is frozen", () => {
    // The document line is the one that owns a block slot: one slot, two states — a frozen
    // set appends the narrowing clause to the declared sentence, and an empty one leaves the
    // shell's bytes untouched (no stray `{}`).
    const docFrame = (over: DispatchValuesRecord) =>
      frameFor(
        inputsOf({
          frame: frameOf({ phase: "fix", type: "phase-spec" }),
          values: valuesOf({ ROLE: "docs-fix", TARGET_TYPE: "phase-spec", ...over }),
        }),
      );
    const frozen = positionalOf(docFrame({ FROZEN_BLOCKS: " except blocks {3, 7}" }));
    expect(frozen).toContain("capability: may.amend = content except blocks {3, 7}");
    const open = positionalOf(docFrame({}));
    expect(open).toContain("capability: may.amend = content`");
    expect(open).not.toContain("except blocks");
  });

  it("names no document family in any work mode's capability sentence", () => {
    // The four-family enumeration retired with the narrowed document line. The fragment is the
    // tree's own bytes: a shell that still listed the families would authorise a work round to
    // write a document, which is exactly the authority the value no longer grants.
    const fragment = "the phase-spec, standalone-spec, charter and plan families";
    const capabilityOf = (mode: WorkModeRowKey): string =>
      TEMPLATE_PROMPT.modes[mode].shell.find((line) => line.startsWith("**Capability —")) ?? "";
    const lines = WORK_MODES.map(capabilityOf);
    expect(lines.filter((line) => line.includes(fragment))).toEqual([]);
    // The three values themselves, one per mode, read in the table's own declaration order.
    expect(lines.map((line) => /may\.amend = [a-z]+/.exec(line)?.[0] ?? "")).toEqual([
      "may.amend = code",
      "may.amend = code",
      "may.amend = content",
    ]);
  });

  it("resolves a cell three-state: a value, a dropped line, and a `none` literal", () => {
    const fixFrame = (over: DispatchValuesRecord) =>
      frameFor(
        inputsOf({ frame: frameOf({ phase: "fix", type: "wave" }), values: valuesOf(over) }),
      );
    // Absence declared as `none` prints the bare literal — the round really has no sidecar.
    const absent = positionalOf(fixFrame({ ROLE: "fix", TARGET_TYPE: "wave", INPUT_RULINGS: "" }));
    expect(absent).toContain("- `INPUT_RULINGS`: none");
    // A present value renders in the slot's place.
    const present = positionalOf(
      fixFrame({ ROLE: "fix", TARGET_TYPE: "wave", INPUT_RULINGS: ".kairos/cdd/p39/rulings.json" }),
    );
    expect(present).toContain("- `INPUT_RULINGS`: .kairos/cdd/p39/rulings.json");
    // A cell declared `drop` withholds its line whole: rendering the empty value would leave
    // `- \`INPUT_PLAN\`: ` behind, which is the shape this arm refuses.
    expect(absent).not.toContain("- `INPUT_PLAN`:");
    expect(absent).not.toContain("- `INPUT_SPEC`:");
    // And a row that declares no such cell never prints it at all.
    expect(positionalOf(frameFor(inputsOf()))).not.toContain("INPUT_RULINGS");
  });
});

describe("the host row's tool-deny data", () => {
  it("inserts pi's flag and comma-joined single token before the prompt positional", () => {
    const frame = frameFor(inputsOf({ host: "pi" }));
    const positional = positionalOf(frame);
    // The exact token order and separator: the flag plus one value token, after the invoke
    // prefix and before the prompt positional.
    expect(frame.args).toEqual([
      "-p",
      "--mode",
      "text",
      "--no-session",
      "--exclude-tools",
      "bg_*",
      positional,
    ]);
    expect(frame.args.slice(0, invokePrefixOf("pi").length)).toEqual(invokePrefixOf("pi"));
    expect(positionalOf(frame)).toBe(positional);
    // The deny value is the token after the flag, never a hard-coded index that moves whenever
    // the invoke prefix grows a session-suppression token.
    const flagIndex = frame.args.indexOf("--exclude-tools");
    const valueToken = frame.args[flagIndex + 1] ?? "";
    expect(flagIndex).toBeGreaterThan(0);
    expect(valueToken).toBe("bg_*");
    expect(valueToken.includes(" ")).toBe(false);
    // The declared pattern covers the whole observed background-run family (including
    // `bg_delegate`) and leaves the child's `bash` / `read` tools enabled.
    const row = HOSTS.pi as HostRow;
    const patterns = row.disabledTools ?? [];
    for (const name of [
      "bg_run",
      "bg_run_pi_attested",
      "bg_status",
      "bg_logs",
      "bg_kill",
      "bg_delegate",
      "bg_result",
    ]) {
      expect(
        patterns.some((pattern) => matchesPattern(pattern, name)),
        name,
      ).toBe(true);
    }
    for (const name of ["bash", "read"]) {
      expect(
        patterns.some((pattern) => matchesPattern(pattern, name)),
        name,
      ).toBe(false);
    }
  });

  it("carries claude's background disable in the child env and appends no deny flag to argv", () => {
    const frame = frameFor(inputsOf({ host: "claude" }));
    const positional = positionalOf(frame);
    // The environment-variable branch: argv stays exactly the invoke prefix plus the prompt
    // positional, while the background-disable variable rides the child env.
    expect(frame.args).toEqual([...invokePrefixOf("claude"), positional]);
    expect(frame.args.length).toBe(invokePrefixOf("claude").length + 1);
    expect(frame.env.CLAUDE_CODE_DISABLE_BACKGROUND_TASKS).toBe("1");
    expect(frame.env.FORCE_PROMPT_CACHING_5M).toBe("1");
    const row = HOSTS.claude as HostRow;
    expect(row.disabledTools ?? []).toEqual([]);
    expect(row.disableFlag).toBeUndefined();
  });

  it("appends no deny flag tokens when the deny data is absent or the list is empty", () => {
    const piRow = HOSTS.pi as HostRow;
    // The missing-fields row: the claude row declares no argv deny data at all.
    expect(invokeArgsOf(HOSTS.claude)).toEqual(invokePrefixOf("claude"));
    // The missing-flag neighbor: a list without a flag spelling still appends zero deny tokens.
    expect(invokeArgsOf({ ...piRow, disableFlag: undefined })).toEqual(invokePrefixOf("pi"));
    // The empty-list neighbor: a flag with no names still appends zero deny tokens.
    expect(invokeArgsOf({ ...piRow, disabledTools: [] })).toEqual(invokePrefixOf("pi"));
    // The join semantics: multiple names collapse into ONE comma-separated value token.
    expect(invokeArgsOf({ ...piRow, disabledTools: ["bg_*", "other"] })).toEqual([
      ...invokePrefixOf("pi"),
      "--exclude-tools",
      "bg_*,other",
    ]);
  });

  it("keeps the prompt as the last positional and places any deny flag before it", () => {
    for (const host of HOST_IDS) {
      const frame = frameFor(inputsOf({ host }));
      const band = promptOf(valuesOf());
      const positional = positionalOf(frame);
      // The prompt is the last argv entry and appears in exactly that one argument.
      expect(frame.args.at(-1), host).toBe(positional);
      expect(positional.endsWith(band), host).toBe(true);
      expect(
        frame.args.filter((arg) => arg.includes(band)),
        host,
      ).toEqual([positional]);
      // A host carrying argv deny data places its flag and single value token before the
      // prompt, never after it and never swallowing the prompt into the value token.
      const row = HOSTS[host] as HostRow;
      const disabled = row.disabledTools ?? [];
      if (row.disableFlag !== undefined && disabled.length > 0) {
        const flagIndex = frame.args.indexOf(row.disableFlag.flag);
        expect(flagIndex, host).toBeGreaterThanOrEqual(0);
        expect(flagIndex, host).toBeLessThan(frame.args.length - 1);
        expect(frame.args[flagIndex + 1], host).toBe(disabled.join(row.disableFlag.separator));
        expect(flagIndex + 2, host).toBe(frame.args.length - 1);
      }
    }
  });
});

describe("the harness row's columns", () => {
  it("reads the command, the invoke prefix and the child env off the host's own row", () => {
    for (const host of HOST_IDS) {
      const frame = frameFor(inputsOf({ host }));
      expect(frame.command).toBe(HOSTS[host].cli);
      const prefix = prefixOf(host);
      expect(frame.args.slice(0, prefix.length)).toEqual(prefix);
      expect(frame.env).toEqual(HOSTS[host].env);
    }
    // The pair is only a pin while the rows actually differ: a hard-coded column cannot
    // satisfy both hosts.
    const [first, second] = HOST_IDS;
    expect(HOSTS[first].cli).not.toBe(HOSTS[second].cli);
    expect(prefixOf(first)).not.toEqual(prefixOf(second));
    expect(HOSTS[first].env).not.toEqual(HOSTS[second].env);
  });

  it("carries the frame's phase and leaves the child seam passing the frame through", async () => {
    const frame = frameFor(inputsOf({ frame: frameOf({ phase: "review", type: "wave" }) }));
    expect(frame.phase).toBe("review");
    const runner = new RecordingRunner();
    await new Child({ runner, clock: new Clock(() => 0) }).dispatch(frame);
    expect(runner.calls[0]?.env).toEqual(HOSTS.claude.env);
    expect(runner.calls[0]?.args).toEqual([...frame.args]);
  });
});

describe("the input cells' provenance", () => {
  it("moves the command and the env with the host, and leaves the directory and the log alone", () => {
    const claude = frameFor(inputsOf({ host: "claude" }));
    const pi = frameFor(inputsOf({ host: "pi" }));
    expect(claude.command).toBe(HOSTS.claude.cli);
    expect(pi.command).toBe(HOSTS.pi.cli);
    expect(claude.env).toEqual(HOSTS.claude.env);
    expect(pi.env).toEqual(HOSTS.pi.env);
    expect(claude.cwd).toBe(pi.cwd);
    expect(claude.log).toEqual(pi.log);
  });

  it("moves the prompt's bytes with the values record, and leaves the command alone", () => {
    const before = frameFor(inputsOf());
    const after = frameFor(inputsOf({ values: valuesOf({ HANDOFF_SCHEMA: '{"type":"string"}' }) }));
    expect(positionalOf(before)).not.toBe(positionalOf(after));
    expect(
      positionalOf(after).endsWith(promptOf(valuesOf({ HANDOFF_SCHEMA: '{"type":"string"}' }))),
    ).toBe(true);
    expect(before.command).toBe(after.command);
    expect(after.args.slice(0, prefixOf("claude").length)).toEqual(
      before.args.slice(0, prefixOf("claude").length),
    );
  });

  it("spawns the child in the path basis' absolute root", () => {
    const root = tempRepo();
    const paths = new Paths(root);
    const frame = frameFor(inputsOf({ cwd: paths.root.absolute }));
    expect(frame.cwd).toBe(root.absolute);
    expect(frame.cwd).toBe(paths.root.absolute);
  });

  it("carries the prompt record's base coordinate from its inputs without touching the filesystem", () => {
    const root = tempRepo();
    const workspace = new WorkspaceRoot({
      basis: root,
      now: () => 0,
      baseName: "base.json",
    }).at(SLUG);
    const coordinate = workspace.promptRecordOf("tasks-16,20-implement-1");
    const frame = frameFor(
      inputsOf({
        cwd: root.absolute,
        promptRecord: { ...coordinate, write: () => {} },
      }),
    );
    expect(frame.promptRecord.file).toBe(coordinate.file);
    expect(frame.promptRecord.path).toBe(coordinate.path);
    expect(existsSync(path.join(workspace.path, "prompts"))).toBe(false);
  });

  it("takes the log's two spellings as one file, from the workspace's own coordinate", () => {
    const root = tempRepo();
    const workspace = new WorkspaceRoot({
      basis: root,
      now: () => 0,
      baseName: "base.json",
    }).at(SLUG);
    const logPath = workspace.roundLogOf("tasks-16,20-implement-1");
    const log: DispatchLog = { file: root.resolve(logPath), path: logPath };
    const frame = frameFor(inputsOf({ cwd: root.absolute, log }));
    expect(frame.log).toEqual(log);
    expect(frame.log.path).toBe(logPath);
    expect(frame.log.file).toBe(root.resolve(logPath));
    // The same file, spelled twice: one conversion pair, no second derivation.
    expect(root.relativize(frame.log.file)).toBe(frame.log.path);
  });
});

describe("the skill ref", () => {
  it("prefixes the one positional with the dispatch slot's slash form", () => {
    for (const host of HOST_IDS) {
      const expected = promptOf(valuesOf());
      const frame = frameFor(inputsOf({ host }));
      const ref = REFS[DISPATCH.implement]?.[host] ?? "";
      expect(ref.length).toBeGreaterThan(0);
      expect(positionalOf(frame)).toBe(`${ref} ${expected}`);
      // The prefix is the table's: without it the positional is the bare render.
      expect(positionalOf(frame).slice(ref.length + 1)).toBe(expected);
    }
  });

  it("reads the review faces' slot from the phase and type row", () => {
    for (const host of HOST_IDS) {
      const values = valuesOf({ ROLE: "review", TARGET_TYPE: "wave" });
      const frame = frameFor(
        inputsOf({ host, frame: frameOf({ phase: "review", type: "wave" }), values }),
      );
      const ref = REFS[DISPATCH.review.wave.ref]?.[host] ?? "";
      expect(ref.length).toBeGreaterThan(0);
      expect(positionalOf(frame)).toBe(`${ref} ${promptOf(values)}`);
    }
    // The four document faces resolve the document review's row, so each carries THAT ref's
    // prefix — the same rule the node faces get, read through the same table.
    for (const type of ["phase-spec", "plan", "charter", "standalone-spec"] as const) {
      const values = valuesOf({ ROLE: "review", TARGET_TYPE: type });
      for (const host of HOST_IDS) {
        const frame = frameFor(
          inputsOf({ host, frame: frameOf({ phase: "review", type }), values }),
        );
        const ref = REFS[DISPATCH.review[type].ref]?.[host] ?? "";
        expect(ref.length, type).toBeGreaterThan(0);
        expect(positionalOf(frame), type).toBe(`${ref} ${promptOf(values)}`);
      }
    }
  });

  it("declares one dispatch row per target type, so no review face loses its prefix", () => {
    // The closed-set guard: a `TargetType` with no row resolves no slot and then drops its
    // prefix without a word, so the missing type is named here rather than rendered away.
    const rows = DISPATCH.review as Readonly<Record<string, { readonly ref: string } | undefined>>;
    const missing = TARGET_TYPE_VALUES.filter((type) => rows[type]?.ref === undefined);
    expect(missing).toEqual([]);
  });

  it("answers a reference on every fix target, the document group's being the repair program", () => {
    // The whole face, one frame per target type on both hosts. The band is held constant — the
    // `fix` shell — so the ONLY moving part is the slot the target row resolves, and each
    // positional is that slot's slash form joined to the band. The document targets open with
    // the repair program's form, which is the value the row-set arm pins row by row.
    for (const host of HOST_IDS) {
      for (const type of TARGET_TYPE_VALUES) {
        const values = valuesOf({ ROLE: "fix", TARGET_TYPE: type });
        const frame = frameFor(inputsOf({ host, frame: frameOf({ phase: "fix", type }), values }));
        const ref = REFS[DISPATCH.fix[type].ref]?.[host] ?? "";
        expect(ref.length, `${type} · ${host}`).toBeGreaterThan(0);
        expect(positionalOf(frame), `${type} · ${host}`).toBe(`${ref} ${promptOf(values)}`);
      }
    }
  });

  it("prefixes every document fix target with the repair program's slash form", () => {
    // The document half of the face, all four types on both hosts: the frame opens with the
    // host's own slash form of the key that target's row names. A face whose document rows
    // resolved no reference would leave the positional as the bare band.
    for (const host of HOST_IDS) {
      for (const type of DOC_TYPE_VALUES) {
        const values = valuesOf({ ROLE: "docs-fix", TARGET_TYPE: type });
        const frame = frameFor(inputsOf({ host, frame: frameOf({ phase: "fix", type }), values }));
        const ref = REFS[DISPATCH.fix[type].ref]?.[host] ?? "";
        expect(ref.length, `${type} · ${host}`).toBeGreaterThan(0);
        expect(positionalOf(frame).startsWith(`${ref} `), `${type} · ${host}`).toBe(true);
      }
    }
    // The neighbour: the code group's two targets still open with the debugging discipline's
    // slash form. The expectation names that KEY instead of reading the row it sits on, so a
    // fix row repointed at another program fails here rather than agreeing with itself.
    const disciplineRef = REFS["mattpocock-skills:diagnosing-bugs"] ?? {};
    for (const host of HOST_IDS) {
      const ref = disciplineRef[host] ?? "";
      expect(ref.length).toBeGreaterThan(0);
      for (const type of ["wave", "branch"] as const) {
        const values = valuesOf({ ROLE: "fix", TARGET_TYPE: type });
        const frame = frameFor(inputsOf({ host, frame: frameOf({ phase: "fix", type }), values }));
        expect(positionalOf(frame).startsWith(`${ref} `), `${type} · ${host}`).toBe(true);
      }
    }
  });

  it("gives every target on the fix face the program its own group launches", () => {
    // The row set's own content invariant, read off the table: each target answers exactly one
    // program, and which group it belongs to is `DOC_TYPE_VALUES`'s membership — the same one
    // `roleOf` splits the fix face by, never a second grouping table here. A document target
    // naming the code group's program (or the reverse) fails this arm, and a missing row is
    // named before any frame reads it.
    const rows = DISPATCH.fix as Readonly<Record<string, DispatchRow | undefined>>;
    expect(TARGET_TYPE_VALUES.filter((type) => rows[type] === undefined)).toEqual([]);
    for (const type of TARGET_TYPE_VALUES) {
      const isDocument = (DOC_TYPE_VALUES as readonly string[]).includes(type);
      expect(rows[type]?.ref, type).toBe(
        isDocument ? "kairos:cdd-docs-fix" : "mattpocock-skills:diagnosing-bugs",
      );
    }
  });
});

describe("the single source", () => {
  it("spells no reference key, invoke prefix or child-env key of its own", () => {
    const text = readFileSync(path.join(HERE, "..", "frame-assembly.ts"), "utf8");
    // Every one of these is a table cell elsewhere: a copy here would be the second spelling
    // the tables exist to prevent, and it would agree with the table right up to the day the
    // table moves.
    const spells = [
      "mattpocock-skills",
      "superpowers",
      "--output-format",
      "--dangerously-skip-permissions",
      "--mode text",
      "FORCE_PROMPT_CACHING",
      "PI_CACHE_RETENTION",
      "CLAUDE_CODE_DISABLE_BACKGROUND_TASKS",
      "--exclude-tools",
      "disallowedTools",
      "bg_",
    ];
    expect(spells.filter((spell) => text.includes(spell))).toEqual([]);
    // Zero tool-name literals of any kind: no child tool is spelled here.
    expect(/"bash"|"read"/.test(text)).toBe(false);
    // And the two foreign segments stay out of its imports: the render face arrives injected,
    // the frame arrives structurally, so nothing here names a frontier or a byte module.
    expect(text).not.toContain('"../advance/');
    expect(text).not.toContain('"../../surface/');
  });

  it("accepts the composition root's two real suppliers through its narrow cells", () => {
    // The compile-time half of the same fact: a real `FrameFacts` and the real renderer are
    // what the assembly is handed, and both satisfy the declared cells.
    const frame = frameFor(inputsOf({ prompts: new PromptBandsRenderer() }));
    expect(frame.command).toBe(HOSTS.claude.cli);
    expect(positionalOf(frame).endsWith(promptOf(valuesOf()))).toBe(true);
  });
});
