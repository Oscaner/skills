// packages/cdd-engine/src/surface/render/__tests__/render.test.ts
// The render pins — one arm per declared byte face, each asserting WHICH value produces
// WHICH bytes, so a renderer that stops connecting the word table, a second assembly point or
// a dropped row goes red here instead of shipping.
//
// The pins are grouped by the value a renderer takes: the prompt bands, the capsule, the route
// face (the one `next:` / `checked:` / refusal assembly), the wave board, the board (two
// display states, the tree fact block, the artifact inventory, the program layout), the brief
// (the projection a wave line binds and the bytes its child reads), the preview's three blocks,
// the init exits and the usage table.
//
// Every fixture value is built here, from the same declared shapes the renderers read, so the
// suite measures the renderer and never this repository's own documents.

import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { TARGET_TYPE_VALUES, type TargetType } from "../../../docs/identity/types.ts";
import {
  CRITERIA,
  REVIEW_BODY_TEXT,
  regradeNote,
  reviewGuideOf,
  SEVERITY_RUBRIC,
} from "../../../docs/judging/criteria.ts";
import type { RepoPath } from "../../../env/paths/root.ts";
import { Clock } from "../../../env/process/clock.ts";
import type { ProvisionStep } from "../../../env/provision/init.ts";
import type { LineRowRefusal } from "../../../run/advance/drift-station.ts";
import type { UsageReason } from "../../../run/advance/frame.ts";
import type { NextHop, PipelineEntry } from "../../../run/advance/next.ts";
import { NEXT_HOP_REASON } from "../../../run/advance/next.ts";
import type { WaveVerdict } from "../../../run/advance/wave.ts";
import type { InFlightRecord } from "../../../run/dispatch/inflight.ts";
import {
  type CheckedRow,
  PLAN_FREEZE_ROW,
  type PreFlightVerdict,
} from "../../../run/gate/preflight.ts";
import type { RefusalFacts, RefusalState } from "../../../run/gate/refusal.ts";
import type {
  ArtifactObservation,
  BlockerState,
  BoardDoc,
  BoardFacts,
  BoardPhase,
  BoardRegistration,
  BoardRound,
  BoardRow,
  CrashedRound,
} from "../../../run/index.ts";
import type { ArtifactRead } from "../../../run/ledger/artifact-reads.ts";
import { Cli } from "../../index.ts";
import { Messages } from "../../words/messages.ts";
import { WORDS, Words } from "../../words/words.ts";
import { type BoardValue, BoardView, FOLDED_BOARD } from "../board.ts";
import { BriefRenderer } from "../brief.ts";
import { Capsule } from "../capsule.ts";
import { type GraphTree, GraphView } from "../graph.ts";
import { type InitFacts, InitRenderer } from "../init.ts";
import { Preview, type PreviewPass } from "../preview.ts";
import { RouteRenderer, type RouteStop } from "../route.ts";
import {
  type BandFamily,
  type BandRow,
  CALIBRATE_POINTER,
  CLAUSES,
  type ContextLine,
  PROGRAM_CHARTER_CLAUSE,
  PromptBandsRenderer,
  REVIEW_VARIANTS,
  type RequiredArm,
  TEMPLATE_PROMPT,
  WORK_MODES,
  type WorkModeRowKey,
} from "../templates.ts";
import { FAILURE_REASONS, type FailureValue, USAGE_BYTES, UsageFace } from "../usage.ts";

/** The usage members, as the UNION's own projection: a mapped type over `UsageReason["kind"]`
 *  cannot miss a member (the compiler demands every key) and cannot name a non-member (the
 *  value is that key), so this map is not a list maintained beside the union — it is the
 *  union, spelled out where a pin can read it. An array typed `satisfies readonly …[]` would
 *  only close one direction: a forgotten member would pass, and the pin would then compare the
 *  table against a strict subset of itself. */
const USAGE_MEMBERS: Readonly<{ readonly [M in UsageReason["kind"]]: M }> = {
  "missing-tasks": "missing-tasks",
  "missing-skeleton-target": "missing-skeleton-target",
  "extra-target": "extra-target",
  "missing-plan-or-spec": "missing-plan-or-spec",
  "unknown-task": "unknown-task",
  "dry-run-scope": "dry-run-scope",
  "read-failure": "read-failure",
  "write-failure": "write-failure",
  "base-conflict": "base-conflict",
  "board-unmatched": "board-unmatched",
  "board-unreadable": "board-unreadable",
  "base-absent": "base-absent",
  "missing-harness": "missing-harness",
};

/** The declared failure values, closed the same way — the translation table's domain. */
const FAILURE_VALUES: Readonly<{ readonly [M in FailureValue["kind"]]: M }> = {
  "read-failure": "read-failure",
  "write-failure": "write-failure",
  "base-conflict": "base-conflict",
  absent: "absent",
  corrupt: "corrupt",
  "missing-target": "missing-target",
  "extra-target": "extra-target",
};

/** The pinned clock — every in-flight row's two instants are the injected clock's. */
const CLOCK = new Clock(() => 1_700_000_000_000);

/** The one word table under test. */
const words = new Words({ clock: CLOCK });

/** The pinned `en` translator for direct `regradeNote` calls. */
const en = Messages.english().translate;

/** The one route face under test. */
const route = new RouteRenderer(words);

/** The render directory — the wording scan's set. */
const RENDER_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Every render module (the pin's own directory excluded). */
const renderSources = (): readonly { readonly rel: string; readonly text: string }[] =>
  readdirSync(RENDER_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) => ({
      rel: entry.name,
      text: readFileSync(path.join(RENDER_ROOT, entry.name), "utf8"),
    }));

/** One path value on the repo-relative basis (the brand is real: a bare string never reaches
 *  a render face). */
const rel = (value: string): RepoPath => value as unknown as RepoPath;

/** One fix hop over a phase specification — the same value the capsule and the board read. */
const FIX_HOP: NextHop = {
  face: "phase-spec",
  target: { type: "phase-spec", id: "docs/spec.md" },
  hop: "fix",
  to: null,
  reason: "pending-fix",
  route: { kind: "fix", reviews: rel(".kairos/cdd/p9/spec-review-1.c1.json") },
};

/** One round, as a line's token reads it. */
const round = (over: Partial<BoardRound> = {}): BoardRound => ({
  op: "implement",
  cycle: 1,
  attempt: 1,
  passed: true,
  findings: { kind: "count", n: 0 },
  blockers: { kind: "clear" },
  blockerRows: [],
  notes: [],
  ...over,
});

/** One document row — the document's header cells plus the line's rounds. */
const docRow = (
  line: string,
  over: {
    readonly doc?: BoardDoc | null;
    readonly rounds?: readonly BoardRound[];
  } = {},
): BoardRow => ({
  kind: "doc",
  line,
  doc: over.doc === undefined ? { name: `${line}.md`, version: "v1.0", title: null } : over.doc,
  rounds: over.rounds ?? [],
});

/** One wave row — the frontier cell the marker reads, the closure cell and the line's
 *  rounds. */
const waveRow = (
  tasks: readonly number[],
  frontier = false,
  closed = false,
  rounds: readonly BoardRound[] = [],
): BoardRow => ({
  kind: "wave",
  line: `tasks-${tasks.join(",")}`,
  tasks,
  frontier,
  closed,
  rounds,
});

/** The branch row. */
const branchRow = (
  state: "closed" | "reopened" | "open" = "open",
  rounds: readonly BoardRound[] = [],
): BoardRow => ({ kind: "branch", state, rounds });

/** The tree's empty fact block. */
const NO_FACTS: BoardFacts = { orphans: [], crashed: [], refusal: { kind: "absent" } };

/** One tree-level stopped round — the cell the ledger's crash read answers, row and family
 *  included. The default is the interruption family on the first wave line. */
const crashCell = (over: Partial<CrashedRound> = {}): CrashedRound => ({
  line: "tasks-1",
  op: "implement",
  cycle: 1,
  attempt: 1,
  cause: "child-exit",
  family: "died",
  ...over,
});

/** One board value — the shape the round layer hands a board. */
const boardValue = (over: Partial<BoardValue> = {}): BoardValue => ({
  slug: "p9",
  rows: [
    { kind: "in-flight", state: { kind: "absent", locked: false } },
    { kind: "next", hop: FIX_HOP },
    docRow("plan"),
  ],
  facts: NO_FACTS,
  observed: [],
  current: null,
  ...over,
});

/** The table's header cells, written out as LITERALS: the six column names are this face's
 *  contract, so a renamed column reds here instead of agreeing with itself through the words
 *  layer it is supposed to pin. The first column is `row` — its cells name a row, and only one
 *  of the row families is a phase. */
const HEADER_CELLS = ["row", "status", "version/tasks/wave", "rounds", "findings", "blockers"];

/** One table line's cells, read back as values — splitting on the column gap (two or more
 *  spaces) lets a pin assert the column SET and order without depending on a width, while the
 *  `#columnsOf` helper below pins the alignment itself. */
const cellsOf = (line: string): readonly string[] => line.trim().split(/ {2,}/);

/** Where each padded column starts on one line — six cells, five boundaries. Two rows of one
 *  block are comparable down a column exactly when these are equal. */
const columnsOf = (line: string): readonly number[] =>
  [...line.matchAll(/ {2,}/g)].map((match) => (match.index ?? 0) + match[0].length);

/** One phase row at the charter's altitude — the cells the program board reads, with a status
 *  the charter's two document cells would produce and no round on either child line. */
const programPhase = (over: Partial<BoardPhase> = {}): BoardPhase => ({
  slug: "p9",
  shortName: "P9",
  ordinal: [9],
  status: { design: ["done"], plan: ["pending"] },
  done: false,
  title: "P9 spec",
  waveDone: null,
  waveTotal: null,
  cells: [],
  ...over,
});

/** One registration read — the four carried values, each at its emptiest shape. */
const registrationOf = (over: Partial<BoardRegistration> = {}): BoardRegistration => ({
  planned: [],
  unregistered: [],
  missing: [],
  done: { kind: "count", n: 0 },
  ...over,
});

/** The program board's whole value — a charter row plus the phase rows, on a tree that recorded
 *  no artifact observation. */
const programValue = (over: Partial<BoardValue> = {}): BoardValue =>
  boardValue({
    rows: [
      { kind: "in-flight", state: { kind: "absent", locked: false } },
      docRow("charter", { doc: { name: "p9-charter.md", version: "v1.0", title: null } }),
    ],
    phases: [],
    registration: registrationOf(),
    ...over,
  });

/** The phase rows' cells, read back as values — every line of the program table whose first
 *  cell is a short name (`P<n>`) or an unregistered document's `rel`. The table's head, the
 *  charter row (`charter`) and the two tail lines sit outside it. */
const phaseCellsOf = (rows: readonly string[]): readonly (readonly string[])[] =>
  rows.filter((row) => /^ {2}(P\d+(\.\d+)*|docs\/\S+)( {2,}|$)/.test(row)).map(cellsOf);

/** The program board, built from the two module-level faces like every other pin here. */
const programBoard = (): BoardView => new BoardView(words, route);

/** The six cells of ONE phase row, on a board holding just that phase. */
const programCellsOf = (phase: BoardPhase): readonly string[] =>
  phaseCellsOf(programBoard().renderProgram(programValue({ phases: [phase] })))[0] ?? [];

/** One round per cycle, `from`…`to` — a segment's cycle count is the rounds it holds, so a
 *  fourteen-cycle verb is fourteen rows rather than a number written into a fixture. */
const cycles = (
  op: BoardRound["op"],
  from: number,
  to: number,
  over: Partial<BoardRound> = {},
): readonly BoardRound[] =>
  Array.from({ length: to - from + 1 }, (_, at) => round({ op, cycle: from + at, ...over }));

/** One artifact observation. */
const observation = (read: ArtifactRead): ArtifactObservation => ({
  line: "phase-spec",
  kind: "rulings",
  cycle: 1,
  attempt: 1,
  carrier: rel(".kairos/cdd/p9/phase-spec-review-1.c1.json"),
  read,
});

/** One standing refusal's facts. */
const refusalFacts = (): RefusalFacts => ({
  at: "2026-01-01T00:00:00.000Z",
  slug: "p9",
  op: "implement",
  type: "wave",
  cycle: 1,
  attempt: 1,
  station: "graph",
  detail: "task 1 depends on a task the plan does not declare",
});

/** One in-flight record. */
const holder = (): InFlightRecord => ({
  pid: 42,
  command: "cdd implement --tasks 1 --plan p9.md",
  slug: "p9",
  startedAt: 1_699_999_700_000,
  wave: "1",
  phase: "implement",
  cycle: 1,
  attempt: 1,
  plan: "docs/kairos/plans/p9.md",
  dispatchBase: null,
});

/** One wave board's tree. */
const tree = (): GraphTree => ({
  plan: "docs/kairos/plans/p9.md",
  waves: [[1, 2], [3]],
  done: new Set([1]),
});

/** A passing preview's frame facts. */
const passFrame = (): Parameters<Preview["passBlock"]>[0]["frame"] =>
  ({
    kind: "frame",
    command: "implement",
    recover: false,
    type: "wave",
    slug: "p9",
    key: "tasks-1",
    doc: null,
    planPath: "docs/kairos/plans/p9.md",
    planText: null,
    graph: null,
    emptyFileTasks: new Set(),
    tasks: [1],
    target: { type: "wave", id: "1", plan: "docs/kairos/plans/p9.md" },
    program: null,
    charter: null,
    identity: { type: "wave", doc: null, plan: null },
    pipeline: { specType: null, specPath: null, planPath: null, graph: null },
    workspace: { dir: "p9", id: "p9" },
    phase: "implement",
    round: 1,
    attempt: 1,
  }) as unknown as Parameters<Preview["passBlock"]>[0]["frame"];

/** A document round's frame facts — a `fix` round on the phase specification. */
const docFixFrame = (): Parameters<Preview["passBlock"]>[0]["frame"] =>
  ({
    kind: "frame",
    command: "fix",
    recover: false,
    type: "phase-spec",
    slug: "p9",
    key: "phase-spec",
    doc: "docs/kairos/specs/p9-design.md",
    planPath: null,
    planText: null,
    graph: null,
    emptyFileTasks: new Set(),
    tasks: [],
    target: { type: "phase-spec", id: "docs/kairos/specs/p9-design.md" },
    program: null,
    charter: null,
    identity: { type: "phase-spec", doc: null, plan: null },
    pipeline: { specType: null, specPath: null, planPath: null, graph: null },
    workspace: { dir: "p9", id: "p9" },
    phase: "fix",
    round: 1,
    attempt: 1,
  }) as unknown as Parameters<Preview["passBlock"]>[0]["frame"];

/** The band contract's digest over the declaration-side canonical byte set: each band's
 *  fixed bytes with the version line taken out, its shared return zone, its round-context
 *  layout serialized over every declared field in the order `line` · `absent` · `requiredOn`
 *  · `path` · `written`, and the `CLAUSES` table sorted by name. The shells name clauses by
 *  slot, so the slot bytes alone cannot see a clause edit — the clause table is folded in
 *  under its own names to close that gap. */
const bandContractDigest = (): string => {
  const renderer = new PromptBandsRenderer();
  const canonicalArm = (arm: RequiredArm): readonly unknown[] => [arm.types, arm.when ?? null];
  const canonicalLayout = (layout: readonly ContextLine[]): readonly unknown[] =>
    layout.map((line) => [
      line.line,
      line.absent,
      line.requiredOn.map(canonicalArm),
      line.path ?? null,
      line.written ?? null,
    ]);
  const bytesOf = (family: BandFamily, key: string): string => {
    const parts = renderer.bandOf(family, key);
    return JSON.stringify([parts.fixed.slice(1), parts.returning, canonicalLayout(parts.layout)]);
  };
  const bands = [
    ...WORK_MODES.map((mode) => `work:${mode}\n${bytesOf("work", mode)}`),
    ...TARGET_TYPE_VALUES.map((type) => `review:${type}\n${bytesOf("review", type)}`),
  ];
  const clauses = Object.entries(CLAUSES)
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
    .map(([name, decl]) =>
      JSON.stringify([
        name,
        decl.text,
        decl.group ?? null,
        decl.requires?.direction ?? null,
        decl.requires?.face ?? null,
      ]),
    );
  return createHash("sha256")
    .update([...bands, ...clauses].join("\n"), "utf8")
    .digest("hex");
};

/** One golden band fixture, parsed back to the declaration-side shape it records. */
interface GoldenBand {
  readonly fixed: string;
  readonly returning: string;
  readonly layout: readonly ContextLine[];
  readonly layoutTable: readonly string[];
}

/** The golden band directory — one `<key>.md` fixture per declared band. */
const BANDS_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "bands");

/** The canonical `requiredOn` cell spelling the golden layout table uses. */
const requiredOnText = (arms: readonly RequiredArm[]): string =>
  arms
    .map((arm) => {
      const types =
        arm.types === "always" ? "always" : arm.types.length === 0 ? "never" : arm.types.join(",");
      return arm.when === undefined ? types : `${types} when ${arm.when}`;
    })
    .join("; ");

/** The canonical `line` cell spelling: a `cell()` line prints its token, every other line its
 *  literal bytes. */
const layoutLineCell = (line: string): string => {
  const match = /^- `([A-Z0-9_]+)`: \{\{([A-Z0-9_]+)\}\}$/.exec(line);
  return match !== null && match[1] === match[2] ? (match[1] ?? "") : line;
};

/** One layout table row, parsed back into its `ContextLine` declaration. */
const parseLayoutRow = (cells: readonly string[]): ContextLine => {
  const [lineCell, absentCell, requiredCell, pathCell, writtenCell] = cells;
  const isToken = /^[A-Z][A-Z0-9_]*$/.test(lineCell ?? "");
  const line = isToken ? `- \`${lineCell}\`: {{${lineCell}}}` : (lineCell ?? "");
  const requiredOn: readonly RequiredArm[] = (requiredCell ?? "").split("; ").map((armText) => {
    const when = / when (program|identity)$/.exec(armText)?.[1] as
      | "program"
      | "identity"
      | undefined;
    const typesText = when === undefined ? armText : armText.slice(0, -(when.length + 6));
    const types: "always" | readonly TargetType[] =
      typesText === "always"
        ? "always"
        : typesText === "never"
          ? []
          : (typesText.split(",") as readonly TargetType[]);
    return when === undefined ? { types } : { types, when };
  });
  return {
    line,
    absent: absentCell === "none" ? "none" : "drop",
    requiredOn,
    ...(pathCell === "yes" ? { path: true as const } : {}),
    ...(writtenCell === "engine" ? { written: "engine" as const } : {}),
  };
};

/** One golden band file, parsed: the fixed bytes without the version line, the shared return
 *  zone bytes, and the round-context layout table rows. */
const readGolden = (key: string): GoldenBand => {
  const text = readFileSync(path.join(BANDS_ROOT, `${key}.md`), "utf8");
  const fixed = /## fixed\n\n```\n([\s\S]*?)\n```\n/.exec(text)?.[1];
  const returning = /## returning\n\n```\n([\s\S]*?)\n```\n/.exec(text)?.[1];
  expect(fixed, `${key}: golden fixed segment`).toBeDefined();
  expect(returning, `${key}: golden returning segment`).toBeDefined();
  const tableLines = (text.slice(text.indexOf("## layout\n")) ?? "")
    .split("\n")
    .filter((line) => line.startsWith("|"));
  const table = tableLines.slice(2).map((line) =>
    line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim()),
  );
  return {
    fixed: fixed ?? "",
    returning: returning ?? "",
    layout: table.map(parseLayoutRow),
    layoutTable: tableLines,
  };
};

/** One seal per shipped band contract, keyed by the `$version` that declares it. One row, never
 *  a history: a stale seal cannot be verified — the bytes it sealed are gone — so it would only
 *  claim a check it does not run. The bump and the reseal are one move: run the arm below, take
 *  the received digest and land it under the new number in the same commit. */
const BAND_CONTRACT_SEALS: ReadonlyMap<number, string> = new Map([
  [46, "e3cc937e792f81c6eeb42efc2c7f49aeef06e57fe4e2889df99c010306401830"],
]);

describe("the prompt bands", () => {
  it("declares one row per work mode and one per declared target type", () => {
    const renderer = new PromptBandsRenderer();
    expect(Object.keys(TEMPLATE_PROMPT.modes).sort()).toEqual([...WORK_MODES].sort());
    expect(renderer.reviewTypes().slice().sort()).toEqual([...TARGET_TYPE_VALUES].sort());
    expect(Object.keys(REVIEW_VARIANTS).length).toBe(TARGET_TYPE_VALUES.length);
  });

  it("renders a band as the version line, the declared row and the shared return zone", () => {
    const renderer = new PromptBandsRenderer();
    const band = renderer.prompt("implement");
    expect(band.split("\n")[0]).toBe(`$version ${TEMPLATE_PROMPT.$version}`);
    expect(band).toContain(TEMPLATE_PROMPT.modes.implement.shell[0] ?? "");
    expect(band).toContain(TEMPLATE_PROMPT.return.RETURN_PROSE[0] ?? "");
    expect(renderer.prompt("implement")).toBe(band);
  });

  // The band contract and the version that declares it are ONE move: a consumer reads
  // `$version` to decide whether the band it holds is this contract, so a band edited with the
  // number standing still answers one version for two byte sets — the reader then treats two
  // different contracts as one generation. This is the implication made checkable; the reseal
  // is deliberate, and a rewrite of a band's prose is a contract change here.
  it("seals each band contract's bytes to the version that declares it", () => {
    const version = TEMPLATE_PROMPT.$version;
    expect(
      [...BAND_CONTRACT_SEALS.keys()],
      "a stale seal rides beside the current version",
    ).toEqual([version]);
    expect(
      bandContractDigest(),
      `the band contract moved without $version: bump PROMPT_VERSION past ${version} and reseal`,
    ).toBe(BAND_CONTRACT_SEALS.get(version));
  });

  // The two tables a fix child writes are described by prose inside these bands, and nothing
  // else in the tree reads that prose: the disposition key contract (both legal spellings, plus
  // the shared-key refusal the judgment also answers) and the ruling key contract (a ruling
  // names its finding by the same key a disposition uses). Both work modes that carry a
  // dispositions table are asserted, so a rewrite that lands on one band only fails here.
  it("states the disposition and ruling key contracts on both fix bands", () => {
    const renderer = new PromptBandsRenderer();
    const owed = [
      "one row answers one finding: two findings that resolve to the same key cover neither",
      "names that finding by the same key a disposition uses",
      "one-based ordinal in the requesting carrier or its summary text verbatim",
      "`section` only disambiguates, it never names",
    ];
    for (const mode of ["fix", "docs-fix"] as const) {
      const band = renderer.prompt(mode);
      for (const phrase of owed) expect(band, `${mode}: ${phrase}`).toContain(phrase);
    }
  });

  // The docs-fix shell hands over the round's own facts and nothing else: the repair procedure
  // arrives as the frame's ref, so a band that also spelled the key would deliver the same
  // procedure twice — once as the positional's reference and once as a sentence the child reads
  // as a second assignment. The key stays out of every shell; this arm pins the band that used
  // to carry it.
  it("hands the docs-fix round its procedure as the frame's ref, never as a sentence", () => {
    const renderer = new PromptBandsRenderer();
    expect(renderer.prompt("docs-fix")).not.toContain("kairos:cdd-docs-fix");
  });

  // The five obligations a review band hands its child stay readable on every review band;
  // the golden band files pin the full bytes, so this arm pins survival alone.
  it("keeps the five review obligations readable on every review band", () => {
    const renderer = new PromptBandsRenderer();
    const owed = ["Read-only", "Single agent", "The engine derives the conclusion"];
    const owedPaths = ["OUTPUT_HANDOFF", "scratch/"];
    for (const type of TARGET_TYPE_VALUES) {
      const band = renderer.review(type);
      for (const phrase of [...owed, ...owedPaths]) {
        expect(band.includes(phrase), `${type} carries no "${phrase}"`).toBe(true);
      }
    }
  });

  // The prompt carries the TARGET TYPE and a POINTER to where a document review's criteria
  // and calibration live, never a second spelling of either: the tool whose procedure owns
  // them holds them, and the lens vocabulary departs with them. The two code faces keep the
  // rubric and the list, because their procedure is a foreign code review that read them here.
  it("keeps the lens labels and the numbered list on the code faces alone", () => {
    const renderer = new PromptBandsRenderer();
    const numbered = /^\d+\. /;
    for (const type of ["wave", "branch"] as const) {
      const band = renderer.review(type);
      expect(band, `${type} carries no lens label row`).toContain("**Lens labels:**");
      expect(band.split("\n").filter((line) => numbered.test(line)).length).toBe(5);
    }
    for (const type of ["phase-spec", "standalone-spec", "plan", "charter"] as const) {
      const band = renderer.review(type);
      expect(band, `${type} still carries a lens label row`).not.toContain("**Lens labels:**");
      expect(
        band.split("\n").filter((line) => numbered.test(line)),
        `${type} still carries a numbered criteria list`,
      ).toEqual([]);
    }
  });

  // The document faces' criteria line is a POINTER: it names the one home their criteria and
  // their calibration have (the review procedure's entry and its branch for the type) and
  // carries neither. The line itself stays — a band that dropped it would leave the reader no
  // place to learn either fact, and every zero-occurrence arm below would stay green on that
  // deletion. The code faces keep the rubric, because their procedure reads it here.
  it("points the document faces at the procedure, under the target's own word", () => {
    const renderer = new PromptBandsRenderer();
    for (const type of ["phase-spec", "standalone-spec", "plan", "charter"] as const) {
      const band = renderer.review(type);
      expect(band, `${type} lost its criteria line`).toContain(
        `**Criteria — ${type}:** ${CALIBRATE_POINTER}`,
      );
      expect(band, `${type} still prints the code face's rubric`).not.toContain(
        "Calibrate findings by real severity",
      );
    }
    // The paired half: the two code faces still carry the composed rubric and the lens list.
    for (const type of ["wave", "branch"] as const) {
      const band = renderer.review(type);
      expect(band, `${type} lost its rubric`).toContain("Calibrate findings by real severity");
      expect(band, `${type} took the pointer`).not.toContain(CALIBRATE_POINTER);
    }
  });

  // The calibration's slot pairs are the CODE faces' alone: a document face reads its block
  // out of the procedure, whose two slots carry one pair of general nouns, so a kind-specific
  // pair here would be the second spelling that block exists to prevent.
  it("keeps the rubric's slot pairs to the two code faces, and the fragment's bytes whole", () => {
    expect(Object.keys(REVIEW_BODY_TEXT).sort()).toEqual(["branch", "wave"]);
    for (const kind of ["wave", "branch"] as const) {
      expect(reviewGuideOf(kind)).toContain("Calibrate findings by real severity");
      expect(reviewGuideOf(kind)).not.toContain("{artifact}");
      expect(CRITERIA.textOf(kind)).toContain(reviewGuideOf(kind));
    }
    // The fragment itself is unchanged prose: the two slots are its only fill points, and a
    // document face never renders it.
    expect(SEVERITY_RUBRIC).toContain("{artifact}");
    expect(SEVERITY_RUBRIC).toContain("{audience}");
    expect(SEVERITY_RUBRIC.startsWith("Calibrate findings by real severity")).toBe(true);
  });

  // The band's own criteria sentence points at the same home, from the same declaration: the
  // clause and the line spell it with one literal, so a future move cannot land on one of them
  // only. Neither sentence promises the calibration in the band.
  it("names where a document face's criteria live, in the clause and in the line", () => {
    const renderer = new PromptBandsRenderer();
    for (const type of ["phase-spec", "standalone-spec", "plan", "charter"] as const) {
      const band = renderer.review(type);
      expect(band, `${type} names no criteria home`).toContain("cdd-docs-review");
      expect(
        band.split(CALIBRATE_POINTER).length - 1,
        `${type} spells its criteria home on one line only`,
      ).toBe(2);
      expect(band, `${type} still promises the calibration here`).not.toContain(
        "carries the shared severity calibration",
      );
    }
  });

  // A comment that still describes the retired home teaches the next reader the wrong one.
  // The two modules' own prose is judged here — the same fact the rendered bands carry.
  it("leaves no docstring sending a document face to the rubric", () => {
    const templates = readFileSync(path.join(RENDER_ROOT, "templates.ts"), "utf8");
    expect(templates).not.toContain(
      "a DOCUMENT face prints the shared cross-type severity calibration alone",
    );
    expect(templates).not.toContain("carries the shared severity calibration");
    const criteria = readFileSync(
      path.resolve(RENDER_ROOT, "../../docs/judging/criteria.ts"),
      "utf8",
    );
    expect(criteria).not.toContain("a document face prints it alone");
  });

  // The review clause names where the criteria live. The code faces still read them below;
  // a document face no longer has a `below`, so its clause points at the review procedure's
  // branch for that type instead of promising criteria the band does not carry.
  it("points the review clause at its own criteria home, per face family", () => {
    const renderer = new PromptBandsRenderer();
    for (const type of ["wave", "branch"] as const) {
      expect(renderer.review(type)).toContain("review the criteria below");
    }
    for (const type of ["phase-spec", "standalone-spec", "plan", "charter"] as const) {
      const band = renderer.review(type);
      expect(band, `${type} still points below for criteria`).not.toContain(
        "review the criteria below",
      );
      expect(band, `${type} names no criteria home`).toContain("cdd-docs-review");
    }
  });
  // The program-conformance rule is one sentence both face families state. It lives in one
  // constant, so this arm reads that constant instead of a second copy of its bytes: a band
  // that loses it, or a family that grows a second spelling, goes red here.
  it("states the program-conformance rule once per band, from its one home", () => {
    const renderer = new PromptBandsRenderer();
    for (const type of TARGET_TYPE_VALUES) {
      const band = renderer.review(type);
      const occurrences = band.split(PROGRAM_CHARTER_CLAUSE).length - 1;
      expect(occurrences, `${type}: the program-conformance clause`).toBe(1);
    }
  });

  // -------------------------------------------------------------------------
  // the check clause and the five bands that carry it
  // -------------------------------------------------------------------------

  /** One band's coordinate — the family and the key the table declares it under. */
  type BandRef = { readonly family: BandFamily; readonly key: string };

  /** The five bands a document-owning round reads: the docs-fix mode and the four document
   *  review faces. The two code faces and the two code-writing modes are absent on purpose —
   *  they judge no document, so no check line belongs in their prompt. */
  const CHECK_CARRYING: readonly BandRef[] = [
    { family: "work", key: "docs-fix" },
    { family: "review", key: "plan" },
    { family: "review", key: "phase-spec" },
    { family: "review", key: "standalone-spec" },
    { family: "review", key: "charter" },
  ];

  /** Every band the table declares, derived from the two families' own rosters. */
  const allBands = (): readonly BandRef[] => [
    ...WORK_MODES.map((key) => ({ family: "work" as BandFamily, key })),
    ...TARGET_TYPE_VALUES.map((key) => ({ family: "review" as BandFamily, key })),
  ];

  /** One band's declared bytes — the version line, the row and the shared return zone, with
   *  the clause slots still unexpanded (the renderer's own answer). */
  const bandTextOf = (band: BandRef): string => {
    const parts = new PromptBandsRenderer().bandOf(band.family, band.key);
    return [...parts.fixed, ...parts.returning].join("\n");
  };

  /** One band's bytes with every clause slot resolved — what the child actually reads. */
  const expandClauses = (text: string): string =>
    text.replace(
      /\{\{> cl:([A-Za-z0-9-]+)\}\}/g,
      (whole, name: string) => TEMPLATE_PROMPT.clauses[`cl:${name}`] ?? whole,
    );

  /** The one check clause's declared bytes. */
  const checkClause = (): string => TEMPLATE_PROMPT.clauses["cl:check-document"] ?? "";

  /** One band's declared row — the capability fields and the derived shell the membership
   *  invariant reads. */
  const rowOfBand = (band: BandRef): BandRow =>
    band.family === "review"
      ? REVIEW_VARIANTS[band.key as TargetType]
      : TEMPLATE_PROMPT.modes[band.key as WorkModeRowKey];

  /** The lines a `##` section declares on its own: non-empty lines that are neither a nested
   *  heading nor a bare slot the renderer fills, so a shared tail never stands in for content. */
  const ownContentLines = (lines: readonly string[]): readonly string[] =>
    lines.filter(
      (line) => line.trim() !== "" && !/^#{3,} /.test(line) && !/^\{\{[^{}]+\}\}$/.test(line),
    );

  /** The non-empty lines of one shell section, between two `##` heading lines. */
  const sectionLines = (shell: readonly string[], from: string, to: string): readonly string[] => {
    const start = shell.indexOf(from);
    const end = shell.indexOf(to);
    expect(start, `shell carries no ${from}`).toBeGreaterThanOrEqual(0);
    expect(end, `shell carries no ${to}`).toBeGreaterThan(start);
    return shell.slice(start + 1, end).filter((line) => line !== "");
  };

  it("renders every band byte for byte against its golden file", () => {
    const renderer = new PromptBandsRenderer();
    const goldenKeys = readdirSync(BANDS_ROOT)
      .filter((name) => name.endsWith(".md"))
      .map((name) => name.slice(0, -3))
      .sort();
    expect(goldenKeys).toEqual(
      allBands()
        .map((band) => band.key)
        .sort(),
    );
    for (const band of allBands()) {
      const parts = renderer.bandOf(band.family, band.key);
      const golden = readGolden(band.key);
      expect(parts.fixed[0], `${band.key}: version line`).toBe(`$version ${renderer.version()}`);
      expect(parts.fixed.slice(1).join("\n"), `${band.key}: fixed bytes`).toBe(golden.fixed);
      expect(parts.returning.join("\n"), `${band.key}: shared return zone`).toBe(golden.returning);
      expect(parts.layout, `${band.key}: round-context layout`).toEqual(golden.layout);
      const layoutTable = [
        "| line | absent | requiredOn | path | written |",
        "| --- | --- | --- | --- | --- |",
        ...parts.layout.map(
          (line) =>
            `| ${layoutLineCell(line.line)} | ${line.absent} | ${requiredOnText(line.requiredOn)} | ${line.path === true ? "yes" : ""} | ${line.written ?? ""} |`,
        ),
      ];
      expect(golden.layoutTable, `${band.key}: layout table`).toEqual(layoutTable);
    }
  });

  it("orders every band's fixed sections as the named sections and the schema subheading", () => {
    for (const band of allBands()) {
      const shell = rowOfBand(band).shell;
      const text = shell.join("\n");
      const headings = shell.filter((line) => line.startsWith("## "));
      expect(headings, `${band.family}:${band.key}: the fixed section headings`).toEqual([
        "## Round task",
        "## Capability",
        "## Evidence & checks",
        "## Discipline",
        "## Handoff",
      ]);
      expect(
        shell.indexOf("### Handoff schema"),
        `${band.family}:${band.key}: the schema subheading sits under ## Handoff`,
      ).toBeGreaterThan(shell.indexOf("## Handoff"));
      expect(text, `${band.family}:${band.key}: retired self-description`).not.toContain(
        "Fixed contract",
      );
      expect(text, `${band.family}:${band.key}: retired section`).not.toContain("## Instructions");
    }
  });

  it("gives every `##` section of every band at least one non-empty line", () => {
    for (const band of allBands()) {
      const lines = bandTextOf(band).split("\n");
      const headings = lines.flatMap((line, index) => (line.startsWith("## ") ? [index] : []));
      for (const [position, start] of headings.entries()) {
        const end = headings[position + 1] ?? lines.length;
        const body = ownContentLines(lines.slice(start + 1, end));
        expect(
          body.length,
          `${band.family}:${band.key}: section "${lines[start]}" renders no content line`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it("puts a blank line before every `###` subheading of every band", () => {
    for (const band of allBands()) {
      const lines = bandTextOf(band).split("\n");
      const subheadings = lines.flatMap((line, index) => (line.startsWith("### ") ? [index] : []));
      expect(
        subheadings.length,
        `${band.family}:${band.key}: no \`###\` subheading renders`,
      ).toBeGreaterThan(0);
      for (const index of subheadings) {
        expect(
          lines[index - 1],
          `${band.family}:${band.key}: subheading "${lines[index] ?? ""}" has no blank line above`,
        ).toBe("");
      }
    }
  });

  it("derives each row's discipline list from CLAUSES exigibility, at its pinned membership", () => {
    const pinned: Readonly<Record<string, number>> = {
      implement: 13,
      fix: 13,
      "docs-fix": 13,
      wave: 12,
      branch: 12,
      "phase-spec": 13,
      "standalone-spec": 13,
      plan: 13,
      charter: 13,
    };
    expect(Object.keys(pinned).sort()).toEqual(
      allBands()
        .map((band) => band.key)
        .sort(),
    );
    const expectedLines = (row: BandRow): readonly string[] => {
      const write = row.direction === "write";
      const code = row.face === "code";
      const groups: readonly (readonly [string, readonly string[]])[] = [
        [
          "Write surface",
          [
            "cl:scope-lock",
            ...(write && code ? ["cl:code-carries-behaviour"] : []),
            "cl:plan-freeze",
            "cl:own-document",
            ...(write ? ["cl:atomic-commit"] : ["cl:read-only-round"]),
            "cl:english-comments",
            "cl:eof-newline",
          ],
        ],
        ["Tool use", ["cl:no-full-tree-find", "cl:bash-stall-limit", "cl:no-infinite-loop"]],
        [
          "Report & evidence",
          ["cl:self-validate", "cl:sync-completion", ...(code ? [] : ["cl:check-document"])],
        ],
        ["Safety", ["cl:no-secret-access"]],
      ];
      return groups.flatMap(([label, names]) => [
        `### ${label}`,
        ...names.map((name) => `- {{> ${name}}}`),
      ]);
    };
    for (const band of allBands()) {
      const row = rowOfBand(band);
      const discipline = sectionLines(row.shell, "## Discipline", "## Handoff");
      expect(discipline, `${band.family}:${band.key}: the discipline groups`).toEqual(
        expectedLines(row),
      );
      expect(
        discipline.filter((line) => line.startsWith("- ")).length,
        `${band.family}:${band.key}: the discipline membership`,
      ).toBe(pinned[band.key]);
    }
  });

  it("declares the scope-lock clause and groups every other discipline clause under a group", () => {
    const names = Object.keys(CLAUSES);
    expect(names).toContain("cl:scope-lock");
    expect(names).toHaveLength(18);
    const ungrouped = names.filter((name) => CLAUSES[name]?.group === undefined);
    expect(ungrouped).toEqual([
      "cl:cycle-of-op",
      "cl:prior-carriers-context",
      "cl:rejected-is-precedent",
    ]);
    expect(names.filter((name) => CLAUSES[name]?.group !== undefined)).toHaveLength(15);
  });

  it("carries the check clause once in the five document bands, and nowhere else", () => {
    const reference = "- {{> cl:check-document}}";
    expect(checkClause().length, "the check clause is declared").toBeGreaterThan(0);
    for (const band of CHECK_CARRYING) {
      expect(
        bandTextOf(band).split(reference).length - 1,
        `${band.family}:${band.key}: the check clause`,
      ).toBe(1);
    }
    const carrying = new Set(CHECK_CARRYING.map((band) => `${band.family}:${band.key}`));
    for (const band of allBands().filter((one) => !carrying.has(`${one.family}:${one.key}`))) {
      expect(
        bandTextOf(band),
        `${band.family}:${band.key} carries a check line it has no document to check`,
      ).not.toContain(reference);
    }
  });

  it("carries the code-carries-behaviour clause on the two code-writing shells and nowhere else", () => {
    const clause = TEMPLATE_PROMPT.clauses["cl:code-carries-behaviour"] ?? "";
    expect(clause.length, "the clause is declared").toBeGreaterThan(0);
    for (const phrase of [
      "external constraints",
      "platform",
      "links",
      "naming",
      "types",
      "one unit one responsibility",
      "structure",
      "rename",
      "extract",
      "type",
      "restructure",
      "write surface",
      "scope creep",
    ]) {
      expect(clause, `clause lost "${phrase}"`).toContain(phrase);
    }
    const slot = "- {{> cl:code-carries-behaviour}}";
    const carrying: readonly BandRef[] = [
      { family: "work", key: "implement" },
      { family: "work", key: "fix" },
    ];
    for (const band of carrying) {
      const raw = bandTextOf(band);
      expect(raw.split(slot).length - 1, `${band.family}:${band.key}: the clause slot`).toBe(1);
      const expanded = expandClauses(raw);
      for (const phrase of ["external constraints", "one unit one responsibility", "rename"]) {
        expect(expanded, `${band.family}:${band.key}: expanded clause`).toContain(phrase);
      }
    }
    const carryingKeys = new Set(carrying.map((band) => `${band.family}:${band.key}`));
    for (const band of allBands().filter((one) => !carryingKeys.has(`${one.family}:${one.key}`))) {
      const raw = bandTextOf(band);
      expect(raw, `${band.family}:${band.key} carries the code clause slot`).not.toContain(slot);
      expect(
        expandClauses(raw),
        `${band.family}:${band.key} carries the code clause text`,
      ).not.toContain("one unit one responsibility");
    }
  });

  it("maps each round-context cell to its own flag, and the charter face to `--spec`", () => {
    // The flag-to-cell pairing, read off the clause rather than typed beside it: three pairs,
    // in the order the clause states them.
    const pairs = [...checkClause().matchAll(/--([a-z-]+) <([A-Z0-9_]+)>/g)].map(
      (match) => `${match[1]} ${match[2]}`,
    );
    expect(pairs).toEqual(["plan INPUT_PLAN", "spec INPUT_SPEC", "spec INPUT_CHARTER"]);
    // And the charter face reaches that pairing through its own band: `--spec` with the charter
    // cell, never `--plan`.
    const charter = expandClauses(bandTextOf({ family: "review", key: "charter" }));
    expect(charter).toContain("--spec <INPUT_CHARTER>");
    expect(charter).not.toContain("--plan <INPUT_CHARTER>");
  });

  it("names the consumer's invocation, never a path into this repository", () => {
    const clause = checkClause();
    expect(clause).toContain("npx -y @oscaner-skills/cdd-engine@latest inspect check");
    expect(clause, "the clause names this repo's source").not.toContain("packages/cdd-engine");
    expect(clause, "the clause names a path into the tree").not.toContain("src/");
    // The cells are prompt values, never shell variables: an exported name would be expanded
    // by the child's shell instead of substituted by the dispatch.
    expect(clause).not.toMatch(/\$INPUT/);
  });

  it("retires the three close-or-gate reasons from the docs-fix band", () => {
    const band = new PromptBandsRenderer().prompt("docs-fix");
    for (const retired of [/close[ -]gate/, /close re-reads/, /the gate judges/]) {
      expect(band, `the docs-fix band still carries ${retired}`).not.toMatch(retired);
    }
    // The band no longer names the two retired shape rules — a deleted string literal has no
    // compiler to break on it, so the zero-read is what keeps the sentence from being carried
    // back in. The needles are assembled from their parts, so this file is not itself a
    // carrier of either id.
    for (const retired of [
      ["line", "coordinate"],
      ["live", "arithmetic"],
    ]) {
      const id = retired.join("-");
      expect(band, `the docs-fix band names ${id}`).not.toMatch(new RegExp(`\\b${id}\\b`));
    }
  });

  it("keeps the plan-face half-sentence in the clause, and no band repeats it", () => {
    const half = "the `graph` and the `doc-contract` lines";
    expect(checkClause()).toContain(half);
    for (const band of CHECK_CARRYING) {
      const text = bandTextOf(band);
      // A band that stated the half-sentence itself would say it to a charter or a spec face,
      // where the `graph` line is never run.
      expect(text, `${band.family}:${band.key} restates the plan-face half-sentence`).not.toContain(
        half,
      );
      expect(
        expandClauses(text).split(half).length - 1,
        `${band.family}:${band.key}: the plan-face half-sentence`,
      ).toBe(1);
    }
  });

  it("each carrying band states its own consequence for a printed check line", () => {
    for (const band of CHECK_CARRYING) {
      const text = expandClauses(bandTextOf(band));
      expect(text, `${band.family}:${band.key} states no consequence`).toMatch(
        /\*\*Check line = (finding|defect):\*\*/,
      );
    }
    // The four review faces grade the line; the repair band repairs it.
    for (const band of CHECK_CARRYING.filter((one) => one.family === "review")) {
      const text = expandClauses(bandTextOf(band));
      expect(text, `${band.key}: the finding's severity`).toContain("`warn` → `warn`");
      expect(text, `${band.key}: the finding's lens`).toContain("`lens: consistency`");
      expect(text, `${band.key}: the finding's node`).toContain("the `judge` node");
    }
  });

  it("ships no engine-internal name into the five document bands", () => {
    // The two shapes an internal name takes: a module path into this tree, and a `Class#member`.
    const INTERNAL = /packages\/cdd-engine|src\/|\.ts\b|[A-Za-z]#[A-Za-z]/;
    for (const band of CHECK_CARRYING) {
      const text = expandClauses(bandTextOf(band));
      expect(INTERNAL.test(text), `${band.family}:${band.key} ships an internal name`).toBe(false);
    }
    // The arm bites: a copy whose clause names the module that implements the reading goes red.
    const injected = expandClauses(bandTextOf({ family: "work", key: "docs-fix" })).replace(
      "cdd-engine@latest inspect check`",
      "cdd-engine@latest inspect check` (`packages/cdd-engine/src/docs/index.ts`)",
    );
    expect(INTERNAL.test(injected)).toBe(true);
  });
});

describe("the capsule", () => {
  const capsule = new Capsule(words, route);

  it("prints the success status line with its handoff cell", () => {
    expect(
      capsule.emit({ status: "APPROVED", handoff: ".kairos/cdd/p9/tasks-1-implement-1.json" }),
    ).toEqual(["status: APPROVED · handoff: .kairos/cdd/p9/tasks-1-implement-1.json"]);
  });

  it("keeps the failure status alone unless the round wrote a crash record", () => {
    expect(capsule.emit({ status: "BLOCKED", handoff: ".kairos/cdd/p9/crash.json" })).toEqual([
      "status: BLOCKED",
    ]);
    expect(
      capsule.emit({ status: "BLOCKED", handoff: ".kairos/cdd/p9/crash.json", crashRecord: true }),
    ).toEqual(["status: BLOCKED · handoff: .kairos/cdd/p9/crash.json"]);
  });

  it("prints the summary row between the status line and the route rows", () => {
    const rows = capsule.emit({
      status: "CHANGES_REQUESTED",
      handoff: "h.json",
      summary: words.dispositionsSummary(3, 1),
      hop: FIX_HOP,
    });
    expect(rows).toHaveLength(4);
    expect(rows[0]).toMatch(/^status: /);
    expect(rows[1]).toBe("fixed 3 · rejected 1");
    expect(rows[2]).toMatch(/^next: /);
    expect(rows[3]).toBe("reason: pending-fix");
  });

  it("drops only the summary ROW when the fact is absent — the slot order stands", () => {
    const rows = capsule.emit({ status: "CHANGES_REQUESTED", handoff: "h.json", hop: FIX_HOP });
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatch(/^status: /);
    expect(rows[1]).toMatch(/^next: /);
    expect(rows[2]).toBe("reason: pending-fix");
    expect(capsule.emit({ status: "BLOCKED", handoff: "" })).toHaveLength(1);
  });

  it("renders the fix summary from the injected counts and the judge note from its one composer", () => {
    const fix = capsule.emit({
      status: "REVIEW_FIX",
      handoff: "h.json",
      summary: words.dispositionsSummary(2, 0),
    });
    expect(fix[1]).toBe("fixed 2 · rejected 0");
    expect(words.dispositionsSummary(5, 3)).toBe("fixed 5 · rejected 3");
    const note = regradeNote(1, ["the guard is second-order"], en) ?? "";
    expect(capsule.emit({ status: "CHANGES_REQUESTED", handoff: "h.json", summary: note })[1]).toBe(
      note,
    );
  });

  it("prints the growth row off the record's own key, before the route rows", () => {
    const rows = capsule.emit({
      status: "APPROVED",
      handoff: "h.json",
      summary: "regraded 1 finding",
      doc: { added: 12, removed: 3 },
      hop: FIX_HOP,
    });
    expect(rows[1]).toBe("regraded 1 finding");
    expect(rows[2]).toBe("doc: +12/−3");
    expect(rows[3]).toMatch(/^next: /);
    // The key's ABSENCE is the whole presence rule — no second measurement, no `+0/−0`.
    const bare = capsule.emit({ status: "APPROVED", handoff: "h.json", hop: FIX_HOP });
    expect(bare.some((row) => row.startsWith("doc:"))).toBe(false);
    // The row belongs to the capsule alone: the board prints the same tree without it, so
    // one value is never tokenised twice.
    const board = new BoardView(words, route).render(boardValue(), FOLDED_BOARD);
    expect(board.join("\n")).not.toContain("doc:");
  });

  it("states an absent carrier with the word table's own bytes", () => {
    const [statusLine] = capsule.emit({ status: "APPROVED", handoff: "" });
    expect(statusLine).toBe(`status: APPROVED · handoff: ${words.capsuleAbsentCarrier()}`);
    expect(words.capsuleAbsentCarrier()).toBe(
      Messages.english().translate("surface.capsule.absentCarrier"),
    );
  });

  it("prints a round that ended as its status line plus the `reason:` row alone", () => {
    // The failure face has no hop but two cells of its own: the stop word and the ending
    // sentence fill the SAME row a hop's reason fills, and the log coordinate closes it.
    const rows = capsule.emit({
      status: "BLOCKED",
      handoff: "",
      stop: { cause: "round-blocked", note: "the carrier declared the round blocked" },
      logPath: "round.log",
    });
    expect(rows).toEqual([
      "status: BLOCKED",
      "reason: round-blocked · the carrier declared the round blocked · log: round.log",
    ]);
  });

  it("prints two cells on the success family — the cell count follows the stop's presence", () => {
    // The paired arm: a succeeded round supplies no stop cell (a `completed` round the
    // criterion refused is one of those), so its `reason:` row is exactly the hop's reason and
    // the coordinate. Nothing between them can appear — a third cell could only be a note the
    // face never handed over.
    const rows = capsule.emit({
      status: "APPROVED",
      handoff: "h.json",
      hop: FIX_HOP,
      logPath: "round.log",
    });
    const reasonRow = rows.find((row) => row.startsWith(`${words.capsuleLine("reason")} `)) ?? "";
    expect(reasonRow).toBe(
      `${words.capsuleLine("reason")} ${FIX_HOP.reason}${words.capsuleSeparator()}${words.capsuleLogPrefix()}round.log`,
    );
    expect(reasonRow.split(words.capsuleSeparator())).toHaveLength(2);
  });
});

describe("the route face — one assembly point", () => {
  it("renders one hop into the capsule and the board with identical value bytes", () => {
    const capsuleRows = route.capsuleRows(FIX_HOP);
    const boardRows = route.boardRows(FIX_HOP);
    const value = route.nextValue(FIX_HOP) ?? "";
    expect(value).not.toBe("");
    expect(capsuleRows[0]).toBe(`next: ${value}`);
    expect(boardRows[0]).toBe(`  next:    ${value}`);
    expect(capsuleRows[1]).toBe(`reason: ${FIX_HOP.reason}`);
    expect(boardRows[1]).toBe(`  reason:  ${FIX_HOP.reason}`);
    // A different hop moves BOTH faces: the pair is read off one render, never stored.
    const other: NextHop = { ...FIX_HOP, target: { type: "phase-spec", id: "docs/other.md" } };
    expect(route.nextValue(other)).not.toBe(value);
    expect(route.capsuleRows(other)[0]).toBe(`next: ${route.nextValue(other)}`);
    expect(route.boardRows(other)[0]).toBe(`  next:    ${route.nextValue(other)}`);
  });

  it("prints the fix and next-wave hops with the grouped command paths as literals", () => {
    // The words are pinned as literals here: a revert of `WORDS.route.fix` / `implement` to the
    // retired bare spellings must red on the bytes a consumer reads, not only on the word
    // table's own internal consistency.
    expect(route.nextValue(FIX_HOP)).toBe(
      "round fix --type phase-spec --spec docs/spec.md --reviews .kairos/cdd/p9/spec-review-1.c1.json",
    );
    const nextWave: NextHop = {
      face: "wave",
      target: { type: "wave", id: "1,2", plan: rel("docs/kairos/plans/p9.md") },
      hop: "implement",
      to: null,
      reason: "task-open",
      route: { kind: "next-wave", tasks: "1,2" },
    };
    expect(route.nextValue(nextWave)).toBe(
      "round implement --plan docs/kairos/plans/p9.md --tasks 1,2",
    );
  });

  it("appends the fix readback sentence only when the hop consumed a rulings sidecar", () => {
    const rulings = rel(".kairos/cdd/p9/spec-review-1.c1.rulings.md");
    const bare = route.nextValue(FIX_HOP) ?? "";
    // A hop with no sidecar ends at its `--reviews` path: the sentence is omitted whole.
    expect(bare.endsWith(".c1.json")).toBe(true);
    const withRulings: NextHop = {
      ...FIX_HOP,
      route: { kind: "fix", reviews: rel(".kairos/cdd/p9/spec-review-1.c1.json"), rulings },
    };
    const value = route.nextValue(withRulings) ?? "";
    // One value: the literal, then the declared sentence with the route's own path in it.
    expect(value).toBe(`${bare} ${words.fixReadbackWord(rulings)}`);
    expect(value.endsWith(`record it at ${rulings})`)).toBe(true);
    // Both faces of the one hop carry it, and the sentence is not a second assembly.
    expect(route.capsuleRows(withRulings)[0]).toBe(`next: ${value}`);
    expect(route.boardRows(withRulings)[0]).toBe(`  next:    ${value}`);
  });

  it("prints both board rows on an absent hop — the `(none)` pair, never a half", () => {
    // §1.1's contract family is three rows on both boards at every depth, so the pair's count is
    // a constant: the absent hop degrades BOTH value slots instead of dropping a row.
    expect(route.boardRows(null)).toEqual(["  next:    (none)", "  reason:  (none)"]);
    expect(route.capsuleRows(null)).toEqual([]);
    // …while the capsule's absent hop still owns its `reason:` row once the failure face
    // supplies the two cells that row reports.
    const stop: RouteStop = { cause: "round-blocked", note: "the carrier declared it blocked" };
    expect(route.capsuleRows(null, stop, "round.log")).toEqual([
      "reason: round-blocked · the carrier declared it blocked · log: round.log",
    ]);
  });

  it("spells the `reason:` row's cells in one order behind their fixed prefixes", () => {
    const stop: RouteStop = { cause: "child-exit", note: "the child exited with code 3" };
    // The success face: the hop's own reason, then the ending's coordinate.
    expect(route.reasonValue(FIX_HOP, undefined, "round.log")).toBe("pending-fix · log: round.log");
    // The failure face: the stop word, the ending sentence, then the coordinate.
    expect(route.reasonValue(null, stop)).toBe("child-exit · the child exited with code 3");
    const value = route.reasonValue(null, stop, "round.log") ?? "";
    expect(value).toBe("child-exit · the child exited with code 3 · log: round.log");
    // The LAST ` log: ` opens exactly the coordinate — nothing before it can move that cell.
    const prefix = words.capsuleLogPrefix();
    expect(value.slice(value.lastIndexOf(` ${prefix}`) + prefix.length + 1)).toBe("round.log");
    // A caller that supplied nothing the row could say answers no row at all.
    expect(route.reasonValue(null)).toBeNull();
  });

  it("scrubs a note before it joins the row — no second separator, no second line", () => {
    const stop: RouteStop = { cause: "signal", note: "timed out\n · killed \u0007by the host" };
    const value = route.reasonValue(null, stop, "round.log") ?? "";
    // Exactly the row's own two separators survive: a note forgers no third cell.
    expect(value.split(words.capsuleSeparator())).toHaveLength(3);
    expect(value).toBe("signal · timed out  / killed  by the host · log: round.log");
    expect(value).not.toContain("\n");
  });

  it("folds the default checked block to the summary line plus the non-passing rows", () => {
    const checked: readonly CheckedRow[] = [
      { row: "tree-clean", reading: { kind: "ran" } },
      { row: "in-flight", reading: { kind: "in-flight", state: "free" } },
      { row: "plan-ledger", reading: { kind: "plan-ledger", ahead: 2 } },
      { row: "presence", reading: { kind: "skipped", reason: "no-doc-target" } },
      { row: "domain", reading: { kind: "rule", result: "passed", count: 0 } },
      { row: "link", reading: { kind: "rule", result: "warned", count: 2 } },
    ];
    expect(route.checkedBlock(checked)).toEqual([
      "checked: 3 passed · 0 failed · 1 skipped",
      "  plan-ledger: info (plan leads ledger by 2 tasks)",
      "  link: warned — 2 warning(s)",
    ]);
    // An empty row set is the zero summary alone, never a bare heading.
    expect(route.checkedBlock([])).toEqual(["checked: 0 passed · 0 failed · 0 skipped"]);
    // A row set with only passing rows prints the summary alone.
    expect(route.checkedBlock([{ row: "tree-clean", reading: { kind: "ran" } }])).toEqual([
      "checked: 1 passed · 0 failed · 0 skipped",
    ]);
  });

  it("counts every CheckedReading member and keeps the non-passing rows in input order", () => {
    const checked: readonly CheckedRow[] = [
      { row: "tree-clean", reading: { kind: "ran" } },
      { row: "in-flight-a", reading: { kind: "in-flight", state: "free" } },
      { row: "domain", reading: { kind: "rule", result: "passed", count: 0 } },
      { row: "in-flight-b", reading: { kind: "in-flight", state: "stale", pid: 42 } },
      { row: "in-flight-c", reading: { kind: "in-flight", state: "held", pid: 7 } },
      { row: "in-flight-d", reading: { kind: "in-flight", state: "carrier-only" } },
      { row: "in-flight-e", reading: { kind: "in-flight", state: "corrupt-locked" } },
      { row: "in-flight-f", reading: { kind: "in-flight", state: "corrupt-unlocked" } },
      {
        row: "in-flight-g",
        reading: { kind: "in-flight", state: "stale-target-gone", pid: 9, targetGone: ["plan"] },
      },
      { row: "plan-ledger", reading: { kind: "plan-ledger", ahead: 3 } },
      { row: PLAN_FREEZE_ROW, reading: { kind: "plan-freeze", blocks: [3] } },
      { row: "yield", reading: { kind: "skipped", reason: "no-ledger-facts" } },
      { row: "block-rule", reading: { kind: "rule", result: "failed", count: 1 } },
      { row: "warn-rule", reading: { kind: "rule", result: "warned", count: 2 } },
    ];
    const block = route.checkedBlock(checked);
    expect(block[0]).toBe("checked: 3 passed · 1 failed · 1 skipped");
    expect(block.slice(1)).toEqual([
      `  in-flight-b: ${words.inFlightStale(42)}`,
      `  in-flight-c: ${words.checkedWords().inFlight.held.replace("{pid}", "7")}`,
      `  in-flight-d: ${words.inFlightAbsence(true)}`,
      `  in-flight-e: ${words.checkedWords().inFlight.corruptLocked}`,
      `  in-flight-f: ${words.checkedWords().inFlight.corruptUnlocked}`,
      `  in-flight-g: ${words.inFlightTargetGone(["plan"])}`,
      "  plan-ledger: info (plan leads ledger by 3 tasks)",
      "  plan-freeze: {3}",
      "  block-rule: failed",
      "  warn-rule: warned — 2 warning(s)",
    ]);
  });

  it("prints the full checked block byte for byte under the `all` display", () => {
    const checked: readonly CheckedRow[] = [
      { row: "tree-clean", reading: { kind: "ran" } },
      { row: "in-flight", reading: { kind: "in-flight", state: "free" } },
      { row: "plan-ledger", reading: { kind: "plan-ledger", ahead: 2 } },
      { row: "presence", reading: { kind: "skipped", reason: "no-doc-target" } },
      { row: "domain", reading: { kind: "rule", result: "passed", count: 0 } },
      { row: "link", reading: { kind: "rule", result: "warned", count: 2 } },
    ];
    expect(route.checkedBlock(checked, false, "all")).toEqual([
      "checked:",
      "  tree-clean",
      "  in-flight: free — no dispatch holds this tree",
      "  plan-ledger: info (plan leads ledger by 2 tasks)",
      "  presence: skipped (no doc target)",
      "  domain: passed",
      "  link: warned — 2 warning(s)",
    ]);
    expect(route.checkedBlock([], false, "all")).toEqual(["checked:"]);
  });

  it("renders the plan-freeze row's declared block set, byte for byte", () => {
    // The declaration narrows to a block list; the braces and the join belong to the words
    // layer, so route.ts composes the row label alone.
    const checked: readonly CheckedRow[] = [
      { row: PLAN_FREEZE_ROW, reading: { kind: "plan-freeze", blocks: [3, 7] } },
    ];
    expect(route.checkedBlock(checked, false, "all")).toEqual([
      "checked:",
      "  plan-freeze: {3, 7}",
    ]);
    expect(route.checkedBlock(checked)).toEqual([
      "checked: 0 passed · 0 failed · 0 skipped",
      "  plan-freeze: {3, 7}",
    ]);
    // No frozen block: the row's name alone, zero braces.
    const empty: readonly CheckedRow[] = [{ row: PLAN_FREEZE_ROW, reading: { kind: "ran" } }];
    expect(route.checkedBlock(empty, false, "all")).toEqual(["checked:", "  plan-freeze"]);
    expect(route.checkedBlock(empty)).toEqual(["checked: 1 passed · 0 failed · 0 skipped"]);
  });

  it("renders the split cause's detail as the wave board and nothing for the other causes", () => {
    const split: WaveVerdict = { ok: false, reason: "split", open: [1, 2], phases: [] };
    const graph = new GraphView(words);
    const details = route.refusalDetails(split, tree());
    expect(details).toEqual(
      graph
        .render(tree())
        .split("\n")
        .map((line) => `  ${line}`),
    );
    expect(details.join("\n")).toContain("graph: docs/kairos/plans/p9.md");
    expect(details.join("\n")).toContain("wave board:");
    expect(details.join("\n")).toContain("progress:");
    const wrongPhase: WaveVerdict = { ok: false, reason: "wrong-phase", open: [1], phases: [] };
    expect(route.refusalDetails(wrongPhase, tree())).toEqual([]);
  });

  it("renders one refusal body for the structure leg and one line for the task leg", () => {
    const verdict: PreFlightVerdict = {
      ok: false,
      gate: "tree-clean",
      reason: "dirty-tree",
      order: [],
      checked: [],
    };
    expect(route.refusalBody(verdict)).toBe(`tree-clean · ${words.refusalReason("dirty-tree")}`);
    const line: WaveVerdict = { ok: false, reason: "split", open: [1], phases: [] };
    expect(route.lineRefusalText("round implement", "implement", line, FIX_HOP)).toBe(
      `cdd round implement: cannot dispatch a implement round — split · next: ${route.nextValue(FIX_HOP)}`,
    );
    expect(route.lineRefusalText("round implement", "implement", line)).toBe(
      "cdd round implement: cannot dispatch a implement round — split",
    );
    // A held refusal never prints a template slot: the caller's filled report when it has
    // one, the checked face's closed row otherwise.
    const held: PreFlightVerdict = {
      ok: false,
      gate: "in-flight",
      reason: "held",
      holding: {
        kind: "held",
        pid: 77,
        command: "cdd implement --tasks 1 --plan p9.md",
        startedAt: 0,
        wave: "1",
        slug: "p9",
        cycle: 1,
        attempt: 1,
        alive: true,
        targetGone: [],
      },
      order: [],
      checked: [],
    };
    const closed = route.refusalBody(held);
    expect(closed).toBe(`in-flight · ${words.checkedWords().inFlight.held.replace("{pid}", "77")}`);
    expect(closed).not.toContain("{");
    expect(route.refusalBody(held, "a dispatch is in flight — the filled report")).toBe(
      "in-flight · a dispatch is in flight — the filled report",
    );
    // The absent arm has no production input today — the gate names `reason: "held"` only for a
    // held or corrupt reading — and it reads the same projection anyway: a lock carrier whose
    // record is gone answers the `carrier-only` row, never the free sentence the `checked:` row
    // in the same output contradicts.
    const carrierOnly: PreFlightVerdict = { ...held, holding: { kind: "absent", locked: true } };
    expect(route.refusalBody(carrierOnly)).toBe(`in-flight · ${words.inFlightAbsence(true)}`);
    // Its neighbour, one fact apart: a tree with no carrier at all keeps the free sentence.
    const unlocked: PreFlightVerdict = { ...held, holding: { kind: "absent", locked: false } };
    expect(route.refusalBody(unlocked)).toBe(`in-flight · ${words.checkedWords().inFlight.free}`);
    const graph: PreFlightVerdict = {
      ok: false,
      gate: "graph",
      reason: "graph",
      order: [],
      checked: [],
    };
    expect(route.refusalBody(graph, "3")).toBe(
      `graph · ${words.refusalReason("graph", { count: 3 })}`,
    );
  });

  it("renders the no-row verdict as the declared double-gap sentence, never `undefined`", () => {
    // The double-gap takeover — `--cutover` on a clean tree with no record to take over and no
    // reopen request. The structure leg PASSED, so the verdict carries no row: a LEGAL input,
    // which is why `undefined` is a declared arm of the row read rather than a default.
    const doubleGap: PreFlightVerdict = { ok: true, order: ["tree-clean"], checked: [] };
    const body = route.refusalBody(doubleGap);
    // The word table owns the whole sentence (the `cdd <verb>:` anchor belongs to the
    // surface's `cdd <verb>:` branch, so the cell starts at the command word).
    expect(body).toBe(words.refusalWords().doubleGap);
    expect(body.startsWith("cannot dispatch --cutover")).toBe(true);
    expect(body).not.toContain("undefined");
    // The NEIGHBOUR arm: a verdict that carries a row keeps its own row bytes and never takes
    // this cell — a row that refused is not a takeover the tree could not authorize.
    const row: PreFlightVerdict = {
      ok: false,
      gate: "tree-clean",
      reason: "dirty-tree",
      order: ["tree-clean"],
      checked: [],
    };
    expect(route.refusalBody(row)).not.toBe(words.refusalWords().doubleGap);
    expect(route.refusalBody(row)).toBe(`tree-clean · ${words.refusalReason("dirty-tree")}`);
  });

  it("keeps the four legitimate refusal faces byte-identical", () => {
    // The structure leg (a named reason).
    const structure: PreFlightVerdict = {
      ok: false,
      gate: "graph",
      reason: "graph",
      order: ["tree-clean", "graph"],
      checked: [],
    };
    expect(route.refusalBody(structure, "2")).toBe(
      `graph · ${words.refusalReason("graph", { count: 2 })}`,
    );
    // A station row: the row word IS its body, and the conclusion it carries prints as the
    // first detail row after the anchor.
    const station: PreFlightVerdict = {
      ok: false,
      gate: "no-host",
      order: ["tree-clean", "no-host"],
      checked: [],
      details: [words.refusalWords().noHost],
    };
    expect(route.refusalBody(station)).toBe(words.refusalRow("no-host"));
    // The station's own body is printed with the two-space anchor gap the surface's byte
    // contract carries (`  derived:` and its siblings), so the row keeps its indentation.
    expect(route.refusalDetails(station)).toEqual([`  ${words.refusalWords().noHost}`]);
    // The wave gate's line verdict.
    const wave: WaveVerdict = { ok: false, reason: "split", open: [1], phases: [] };
    expect(route.refusalBody(wave)).toBe("split");
    // A closed document line's own row.
    const closed: LineRowRefusal = { ok: false, leg: "line", reason: "closed-line" };
    expect(route.refusalBody(closed)).toBe("closed-line");
  });

  it("throws with the offending value as the cause on a verdict built outside the closed set", () => {
    // The closed union cannot forbid an `as`-constructed value, so the one shape the compiler
    // cannot reach is guarded at runtime — and it must never degrade into the byte `undefined`.
    const forged = {
      ok: false,
      gate: "not-a-row",
      order: [],
      checked: [],
    } as unknown as PreFlightVerdict;
    let caught: unknown = null;
    try {
      route.refusalBody(forged);
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(Error);
    const thrown = caught as Error;
    expect(thrown.message).toContain(`"not-a-row" is not a declared pre-flight row`);
    expect(thrown.cause).toBe("not-a-row");
  });

  it("renders the wave board's three sections with the table's markers and legend", () => {
    const board = new GraphView(words).render(tree());
    expect(board.split("\n")[0]).toBe("graph: docs/kairos/plans/p9.md");
    expect(board).toContain("wave board:");
    expect(board).toContain(
      `  W1  T1${words.boardWords().progress.markers.done} · T2${words.boardWords().progress.markers.current}`,
    );
    // The current wave's row carries its OWN annotation word — the legend's scope word is
    // the two boards' difference and never rides this cell.
    const currentRow = board.split("\n").find((row) => row.startsWith("  W1  ")) ?? "";
    expect(currentRow.endsWith(`   ← ${words.currentWaveAnnotation()}`)).toBe(true);
    expect(currentRow).not.toContain(words.boardWords().progress.scopes.graph);
    expect(board.endsWith(words.legendTail("graph"))).toBe(true);
    // The wave board's legend explains the three progress glyphs and NOTHING else: it prints
    // no round, so a judgement glyph on its legend would name a symbol it can never show.
    const { tokens, progress } = words.boardWords();
    expect(board).toContain(progress.markers.done);
    expect(board).toContain(progress.markers.current);
    expect(board).toContain(progress.markers.pending);
    expect(board).not.toContain(tokens.judgement.passed);
    expect(board).not.toContain(tokens.judgement.failed);
    expect(board).not.toContain(progress.fixNote);
    expect(new GraphView(words).render(tree())).toBe(board);
  });

  /** One review hop over a plan — the step a `route` refusal demands when the plan face has
   *  not been reviewed yet. Built from the declared shapes, never from a rendered string. */
  const PLAN_REVIEW: NextHop = {
    face: "plan",
    target: { type: "plan", id: "docs/kairos/plans/p9.md" },
    hop: "review",
    to: null,
    reason: NEXT_HOP_REASON.taskOpen,
    route: { kind: "review" },
  };

  /** One review hop over a wave batch — the neighbour whose TARGET is what a mirror moves: one
   *  verb, two targets, so a value read off the request instead of the hop would disagree. */
  const WAVE_REVIEW: NextHop = {
    face: "wave",
    target: { type: "wave", id: "1", plan: rel("docs/kairos/plans/p9.md") },
    hop: "review",
    to: null,
    reason: NEXT_HOP_REASON.taskOpen,
    route: { kind: "review" },
  };

  /** The same review one face over — the branch line's own hop. */
  const BRANCH_REVIEW: NextHop = {
    face: "branch",
    target: { type: "branch", id: "branch", plan: rel("docs/kairos/plans/p9.md") },
    hop: "branch-review",
    to: null,
    reason: NEXT_HOP_REASON.taskOpen,
    route: { kind: "review" },
  };

  /** One structural refusal of the given cells, as the gate assembles it. */
  const refused = (over: Partial<PreFlightVerdict>): PreFlightVerdict => ({
    ok: false,
    order: [],
    checked: [],
    ...over,
  });

  it("appends the demanded step after the body, from the ONE value producer", () => {
    const verdict = refused({ gate: "route", reason: "not-your-turn", next: PLAN_REVIEW });
    // The body keeps the row's own sentence: the new row is a detail, never a second cause.
    expect(route.refusalBody(verdict)).toBe(`route · ${words.refusalReason("not-your-turn")}`);
    const value = route.nextValue(PLAN_REVIEW);
    expect(value).toBe("round review --type plan --plan docs/kairos/plans/p9.md");
    // Exactly ONE row, indented like every other detail row, carrying that value verbatim.
    expect(route.refusalDetails(verdict)).toEqual([`  ${words.capsuleLine("next")} ${value}`]);
    // The record's conclusion cell is untouched: the new row never joins `details`.
    expect(verdict.details).toBeUndefined();
    expect(verdict.record).toBeUndefined();
  });

  it("prints nothing on the three faces whose route cell is null — no blank row, no degradation", () => {
    // `route` is null on a closure, a face-to-face handoff and a failure face: the row ADMITS
    // the request there, so no `route` refusal exists on those
    // faces. The seam supplies the refusal that stands beside them (another row refused) and
    // a hop whose HOP axis is null, one per face, carrying the route that face would carry.
    const entry: PipelineEntry = { kind: "ref", ref: "kairos:cdd-plan" };
    const cells: readonly NextHop[] = [
      {
        face: null,
        target: null,
        hop: null,
        to: null,
        reason: NEXT_HOP_REASON.faceClosed,
        route: { kind: "done" },
      },
      {
        face: "phase-spec",
        target: { type: "phase-spec", id: "docs/spec.md" },
        hop: null,
        to: entry,
        reason: NEXT_HOP_REASON.closedLine,
        route: { kind: "handoff", entry },
      },
      {
        face: null,
        target: null,
        hop: null,
        to: null,
        reason: NEXT_HOP_REASON.docClassBlocked,
        route: null,
      },
    ];
    const detail = "the document's headings moved";
    for (const hop of cells) {
      const verdict = refused({
        gate: "doc-contract",
        reason: "doc-contract",
        details: [detail],
        next: hop,
      });
      // A guard keyed on the hop's PRESENCE alone would print a row for every cell above:
      // `nextValue` answers a value on all three.
      expect(route.nextValue(hop)).not.toBeNull();
      const rows = route.refusalDetails(verdict);
      expect(rows).toEqual([`  ${detail}`]);
      expect(rows.join("\n")).not.toContain("(none)");
      expect(rows.every((row) => row.trim() !== "")).toBe(true);
    }
  });

  it("still prints the hop it was judged against when only the TARGET moved — both mirrors", () => {
    // The head names a wave review while the request was a branch review: refused, and the row
    // prints the WAVE step. The mirror is one face over — a branch head against a wave request
    // — and prints the branch step. In both, the printed value is the hop's, so a value taken
    // from the request instead would swap the two.
    const wave = refused({ gate: "route", reason: "not-your-turn", next: WAVE_REVIEW });
    const branch = refused({ gate: "route", reason: "not-your-turn", next: BRANCH_REVIEW });
    expect(route.refusalBody(wave)).toBe(`route · ${words.refusalReason("not-your-turn")}`);
    expect(route.refusalBody(branch)).toBe(`route · ${words.refusalReason("not-your-turn")}`);
    expect(route.refusalDetails(wave)).toEqual([
      `  ${words.capsuleLine("next")} ${route.nextValue(WAVE_REVIEW)}`,
    ]);
    expect(route.refusalDetails(branch)).toEqual([
      `  ${words.capsuleLine("next")} ${route.nextValue(BRANCH_REVIEW)}`,
    ]);
    expect(route.nextValue(WAVE_REVIEW)).not.toBe(route.nextValue(BRANCH_REVIEW));
  });

  it("leaves the other structural rows' bytes exactly as they were — the scope neighbour", () => {
    // The dirty-tree row is the neighbour A9 names: it carries a hop all the same (the verdict
    // is the seam's), and the render face must still print its body and its details alone.
    const verdict = refused({ gate: "tree-clean", reason: "dirty-tree", next: PLAN_REVIEW });
    expect(route.refusalBody(verdict)).toBe(`tree-clean · ${words.refusalReason("dirty-tree")}`);
    expect(route.refusalDetails(verdict)).toEqual([]);
  });
});

describe("the board", () => {
  const board = new BoardView(words, route);

  it("prints the notes count in the round cell at `--detail full`, and the bodies after the table", () => {
    const notes = ["the guard is missing", "the guard is missing twice"];
    const value = boardValue({
      rows: [
        { kind: "in-flight", state: { kind: "absent", locked: false } },
        waveRow([1], false, true, [round({ op: "review", notes })]),
      ],
    });
    // `standard` and `brief` print neither the count nor the bodies: notes are the node
    // board's own self-description and only the deepest face opens them.
    for (const detail of ["standard", "brief"] as const) {
      const folded = board.render(value, { detail }).join("\n");
      expect(folded, detail).not.toContain("notes");
      expect(folded, detail).not.toContain("the guard is missing");
    }
    const expanded = board.render(value, { detail: "full" });
    expect(expanded.join("\n")).toContain("notes +2");
    // ONE line per note, each naming its row, its round's FULL coordinate and its body: the
    // body is a line of its own, never a cell.
    expect(expanded.filter((line) => line.startsWith("  notes: "))).toEqual([
      "  notes: wave W1 · review 1·a1 — the guard is missing",
      "  notes: wave W1 · review 1·a1 — the guard is missing twice",
    ]);
    // …and in NO table row: the block's widest cell stops at the count.
    expect(expanded.filter((line) => line.startsWith("  wave W1")).join("\n")).not.toContain(
      "guard",
    );
    // `notes +M` is the ONLY `+N` a round token may carry now.
    const joined = expanded.join("\n");
    const tokens = joined.slice(joined.indexOf("review 1 ✓"), joined.indexOf("notes +2"));
    expect(tokens).not.toMatch(/\+\d/);
  });

  it("prints the same table columns at `standard` and `full`, however long the note bodies", () => {
    const long = `the guard is missing — ${"and the reason runs on ".repeat(20)}`;
    const value = boardValue({
      rows: [waveRow([1], false, true, [round({ op: "review", notes: [long] })])],
    });
    const rowOf = (detail: "standard" | "full"): string =>
      board.render(value, { detail }).find((line) => line.startsWith("  wave W1")) ?? "";
    const standard = rowOf("standard");
    const full = rowOf("full");
    // The same tree read at two depths: every column starts where it started, because a body
    // lives in no cell — the COUNT field is in the width at both depths (§2.1).
    expect(columnsOf(full)).toEqual(columnsOf(standard));
    // Equal by construction: the standard row is padded to the width the count needs, so the
    // count ADDS a printed word without moving a column or widening the block.
    expect(full.length).toBe(standard.length);
    expect(full).toContain("notes +1");
    expect(standard).not.toContain("notes");
  });

  it("stands the notes block after the `stuck:` section, before the artifact rows and the contract rows", () => {
    const paused = round({
      op: "review",
      findings: { kind: "count", n: 2 },
      blockers: { kind: "count", n: 2 },
      blockerRows: [{ section: "Steps", line: 3, summary: "a step with no owner" }],
      notes: ["a body the child wrote"],
    });
    const rows = board.render(
      boardValue({
        rows: [waveRow([1], false, true, [paused])],
        observed: [
          observation({ kind: "ok", path: rel(".kairos/cdd/p9/plan-review-1.c1.rulings.json") }),
        ],
        current: "wave W1",
      }),
      { detail: "full" },
    );
    const at = (prefix: string): number => rows.findIndex((line) => line.startsWith(prefix));
    const stuck = at("  stuck:");
    const notes = at("  notes:");
    const artifact = at("  art:");
    const next = at("  next:");
    expect([stuck, notes, artifact, next].every((index) => index >= 0)).toBe(true);
    expect(stuck).toBeLessThan(notes);
    expect(notes).toBeLessThan(artifact);
    expect(artifact).toBeLessThan(next);
  });

  it("orders one row's notes by `(cycle, attempt, op)`, so two attempts never print one byte twice", () => {
    const value = boardValue({
      rows: [
        waveRow([1], false, true, [
          round({ op: "review", cycle: 2, attempt: 2, notes: ["the later attempt"] }),
          round({ op: "review", cycle: 2, attempt: 1, notes: ["the earlier attempt"] }),
        ]),
      ],
    });
    const lines = board
      .render(value, { detail: "full" })
      .filter((line) => line.startsWith("  notes: "));
    expect(lines).toEqual([
      "  notes: wave W1 · review 2·a1 — the earlier attempt",
      "  notes: wave W1 · review 2·a2 — the later attempt",
    ]);
  });

  it("prints the note count in its three arms — a count, zero bytes, and `?`", () => {
    const cellOf = (rounds: readonly BoardRound[]): string =>
      board
        .render(boardValue({ rows: [waveRow([1], false, true, rounds)] }), { detail: "full" })
        .find((line) => line.startsWith("  wave W1")) ?? "";
    expect(cellOf([round({ op: "review", notes: ["one"] })])).toContain("notes +1");
    // Read and zero: the segment is ZERO bytes — no invented `+0`, no empty parentheses.
    expect(cellOf([round({ op: "review" })])).not.toContain("notes");
    // Unreadable: the word stays and the count becomes the unknown glyph.
    expect(cellOf([round({ op: "review", findings: { kind: "unreadable" } })])).toContain(
      `notes ${words.boardWords().absence.unreadable}`,
    );
  });

  it("explains every symbol it prints, one row per judgement glyph and one fix sentence", () => {
    const body = board.render(boardValue()).join("\n");
    const { progress, tokens } = words.boardWords();
    // The legend is the board's LAST non-empty row and it starts with `progress:`.
    const lastRow =
      board
        .render(boardValue())
        .filter((row) => row.trim() !== "")
        .at(-1) ?? "";
    expect(lastRow.startsWith("progress:")).toBe(true);
    // Progress and judgement are two symbol families on one line: completion answers "how
    // far", the judgement answers "did it pass".
    for (const marker of Object.values(progress.markers)) expect(lastRow).toContain(marker);
    expect(lastRow).toContain(tokens.judgement.passed);
    expect(lastRow).toContain(tokens.judgement.failed);
    expect(lastRow).toContain(progress.judgement.passed);
    expect(lastRow).toContain(progress.judgement.failed);
    // Said once, here, instead of per row: a fix carrier declares no findings.
    expect(lastRow).toContain(progress.fixNote);
    expect(lastRow).not.toContain("✗→✓");
    expect(lastRow).not.toContain("{");
    expect(body).toBe(body.trimEnd());
  });

  it("prints one refusal row per state, and none for an absent record", () => {
    const absent = board.render(boardValue());
    expect(absent.join("\n")).not.toContain("refused:");
    const standing: RefusalState = { kind: "standing", facts: refusalFacts() };
    const rows = board.render(boardValue({ facts: { ...NO_FACTS, refusal: standing } }));
    const refused = rows.filter((row) => row.includes("refused:"));
    expect(refused).toHaveLength(1);
    expect(refused[0]).toBe(
      `  ${words.refusalWords().token} implement 1·a1 graph · task 1 depends on a task the plan does not declare`,
    );
    const corrupt = board.render(
      boardValue({ facts: { ...NO_FACTS, refusal: { kind: "corrupt", reason: "bad bytes" } } }),
    );
    expect(corrupt.filter((row) => row.includes("refused:"))).toEqual([
      `  refused: ${words.refusalWords().corrupt}`,
    ]);
    // The observation rows move nothing else: the row set outside the fact block is the same.
    const strip = (text: readonly string[]): readonly string[] =>
      text.filter((row) => !row.includes("refused:") && row.trim() !== "");
    expect(strip(rows)).toEqual(strip(board.render(boardValue())));
  });

  it("prints the orphan and the interruption row between the occupancy row and the document rows", () => {
    const died = crashCell({ op: "implement", cycle: 2, attempt: 1 });
    const rows = board.render(
      boardValue({
        rows: [waveRow([1]), docRow("plan")],
        facts: { ...NO_FACTS, orphans: ["draft.json"], crashed: [died] },
      }),
    );
    const body = rows.join("\n");
    const diedRow = WORDS.board.facts.died;
    expect(body).toContain("orphan: draft.json — no recorded round owns it");
    // The cell names ITS OWN row first, then the round's four cells, then the family's advice.
    expect(body).toContain(
      `  ${diedRow.label} wave W1 · implement 2·a1 child-exit — ${words.boardWords().diedAdvice["child-exit"]}`,
    );
    // The retired word: no byte of the board says `crashed` any more.
    expect(body).not.toContain("crashed");
    const clean = board.render(boardValue({ rows: [docRow("plan")] })).join("\n");
    expect(clean).not.toContain("orphan:");
    expect(clean).not.toContain(diedRow.label);
    // The orphan row sits above the stop-word row, and both above the document rows.
    const index = (needle: string): number => rows.findIndex((row) => row.includes(needle));
    expect(index("in-flight:")).toBeLessThan(index("orphan:"));
    expect(index("orphan:")).toBeLessThan(index(diedRow.label));
    expect(index(diedRow.label)).toBeLessThan(index("plan"));
    // A fact block carrying MORE than the occupancy row is set off from the conclusion by one
    // blank column; the occupancy row alone shares the block with it. The conclusion is the one
    // section that follows the block, and the table opens on its header row below it, so the
    // document rows sit two more lines down than the conclusion's own line.
    expect(rows[index(diedRow.label) + 1]).toBe("");
    expect(rows[index(diedRow.label) + 2]).toContain("current:");
    expect(rows[index(diedRow.label) + 3]).toBe("");
    expect(cellsOf(rows[index(diedRow.label) + 4] ?? "")).toEqual(HEADER_CELLS);
    expect(rows[index(diedRow.label) + 5]).toContain("plan");
    const occupancyOnly = board.render(
      boardValue({
        rows: [{ kind: "in-flight", state: { kind: "absent", locked: false } }, docRow("plan")],
      }),
    );
    expect(occupancyOnly[2]).toContain("in-flight:");
    expect(occupancyOnly[3]).toBe("");
    expect(occupancyOnly[4]).toContain("current:");
    expect(cellsOf(occupancyOnly[6] ?? "")).toEqual(HEADER_CELLS);
    expect(occupancyOnly[7]).toContain("plan");
  });

  it("splits the tree-level cells into the two families, each with its own word", () => {
    const facts = WORDS.board.facts;
    const rows = board.render(
      boardValue({
        rows: [docRow("charter"), waveRow([1]), docRow("standalone-spec")],
        facts: {
          ...NO_FACTS,
          crashed: [
            crashCell({ line: "tasks-1", op: "fix", cycle: 2, attempt: 1 }),
            crashCell({
              line: "standalone-spec",
              op: "review",
              cycle: 1,
              attempt: 1,
              cause: "contract-violation",
              family: "blocked",
            }),
            crashCell({
              line: "charter",
              op: "review",
              cycle: 3,
              attempt: 1,
              cause: "round-blocked",
              family: "blocked",
            }),
          ],
        },
      }),
    );
    const index = (needle: string): number => rows.findIndex((row) => row.includes(needle));
    // One word per family, each family ONE row: the interruption family's cell carries the
    // sentence its word owns, and the ruling family's cells carry none.
    expect(rows[index(facts.died.label)]).toBe(
      `  ${facts.died.label} wave W1 · fix 2·a1 child-exit — ${words.boardWords().diedAdvice["child-exit"]}`,
    );
    const blocked = rows[index(facts.blocked.label)] ?? "";
    // The cells run in the order the table above prints their rows — the charter line first,
    // then the specification — and each names its OWN row: a single specification prints
    // `spec` (never `standalone-spec`) and the charter line prints `charter`.
    expect(blocked).toBe(
      `  ${facts.blocked.label} charter · review 3·a1 round-blocked · spec · review 1·a1 contract-violation`,
    );
    // Advice on a ruling would read a designed result as an accident: no tail, no em dash.
    expect(blocked).not.toContain(" — ");
    for (const sentence of Object.values(words.boardWords().diedAdvice)) {
      expect(blocked).not.toContain(sentence);
    }
    // Exactly one row per family, in the block's own order (`died:` above `blocked:`).
    expect(rows.filter((row) => row.includes(facts.died.label))).toHaveLength(1);
    expect(rows.filter((row) => row.includes(facts.blocked.label))).toHaveLength(1);
    expect(index(facts.died.label)).toBeLessThan(index(facts.blocked.label));
    // The retired word appears nowhere on the board — not in the block, not elsewhere.
    expect(rows.join("\n")).not.toContain("crashed");
    // A line the board prints no row for still names itself, at the END of its own family: a
    // wave the plan no longer holds has no ordinal to print, so its label is the wave word with
    // the unreadable glyph — never a member set dressed as a wave number — and its cell lands
    // after every printed row of that family. The whole line, byte for byte: position and all.
    const unrowedRows = board.render(
      boardValue({
        rows: [docRow("plan"), waveRow([2])],
        facts: {
          ...NO_FACTS,
          crashed: [
            crashCell({ line: "tasks-2", op: "fix", cause: "round-blocked", family: "blocked" }),
            crashCell({
              line: "tasks-9",
              op: "fix",
              cycle: 2,
              cause: "round-blocked",
              family: "blocked",
            }),
            crashCell({ line: "branch", op: "review", cause: "signal" }),
          ],
        },
      }),
    );
    const unrowedAt = (needle: string): string =>
      unrowedRows.find((row) => row.includes(needle)) ?? "<no such row>";
    expect(unrowedAt(facts.blocked.label)).toBe(
      `  ${facts.blocked.label} wave W1 · fix 1·a1 round-blocked · wave ? · fix 2·a1 round-blocked`,
    );
    expect(unrowedAt(facts.died.label)).toBe(
      `  ${facts.died.label} branch · review 1·a1 signal — ${words.boardWords().diedAdvice.signal}`,
    );
    // The dropped wave's member set appears nowhere on the board: the ordinal is unreadable, so
    // no cell prints the task set that group once held — a `{9}` would be a number the reader
    // cannot place against any row above.
    expect(unrowedRows.join("\n")).not.toContain("{9}");
  });

  it("gives each interruption word its own sentence, and the two ruling words none", () => {
    const diedWords = ["child-exit", "spawn-failure", "over-budget", "stalled", "signal"] as const;
    const rendered = diedWords.map((cause) => {
      const rows = board.render(
        boardValue({
          rows: [waveRow([1])],
          facts: { ...NO_FACTS, crashed: [crashCell({ cause })] },
        }),
      );
      return rows.find((row) => row.includes(WORDS.board.facts.died.label)) ?? "";
    });
    diedWords.forEach((cause, at) => {
      expect(rendered[at]).toBe(
        `  died: wave W1 · implement 1·a1 ${cause} — ${words.boardWords().diedAdvice[cause]}`,
      );
    });
    // Five words, five sentences: one sentence serving two words would say the two accidents
    // are one.
    expect(new Set(rendered).size).toBe(diedWords.length);
    for (const cause of ["round-blocked", "contract-violation"] as const) {
      const rows = board.render(
        boardValue({
          rows: [waveRow([1])],
          facts: { ...NO_FACTS, crashed: [crashCell({ cause, family: "blocked" })] },
        }),
      );
      const row = rows.find((line) => line.includes(WORDS.board.facts.blocked.label)) ?? "";
      // The cell ends at its cause: no third field, and no sentence borrowed from the other
      // family's table.
      expect(row).toBe(`  blocked: wave W1 · implement 1·a1 ${cause}`);
      for (const sentence of Object.values(words.boardWords().diedAdvice)) {
        expect(row).not.toContain(sentence);
      }
    }
  });

  it("names every cell's row, so two rows at one coordinate are told apart", () => {
    // Two waves whose `fix 1·a1` both ended `round-blocked`: the coordinate is identical, so
    // only the row label says which wave stopped. One merged cell is the old key's answer.
    const cell = (line: string): CrashedRound =>
      crashCell({ line, op: "fix", cause: "round-blocked", family: "blocked" });
    const rows = board.render(
      boardValue({
        rows: [waveRow([1]), waveRow([2])],
        facts: { ...NO_FACTS, crashed: [cell("tasks-1"), cell("tasks-2")] },
      }),
    );
    const blocked = rows.find((row) => row.includes(WORDS.board.facts.blocked.label)) ?? "";
    expect(blocked).toBe(
      "  blocked: wave W1 · fix 1·a1 round-blocked · wave W2 · fix 1·a1 round-blocked",
    );
    // Two cells, each with its own row label — a single label would mean one was swallowed.
    expect(blocked.split("round-blocked")).toHaveLength(3);
    expect(blocked).toContain("wave W1");
    expect(blocked).toContain("wave W2");
    // The row table above prints those same two labels: one derivation, two faces.
    expect(rows.filter((row) => cellsOf(row)[0] === "wave W1")).toHaveLength(1);
    expect(rows.filter((row) => cellsOf(row)[0] === "wave W2")).toHaveLength(1);
  });

  it("orders the cells by the rows it prints, never by the ledger's line words", () => {
    // `tasks-2` and `tasks-10` sit one byte order apart the wrong way: the block runs in the
    // TABLE's order (`wave W1` · `wave W2`), while a block keyed by line words would print
    // `wave W2` first and contradict the two rows right above it.
    const cell = (line: string): CrashedRound =>
      crashCell({ line, op: "fix", cause: "round-blocked", family: "blocked" });
    const rows = board.render(
      boardValue({
        rows: [waveRow([2]), waveRow([10])],
        facts: { ...NO_FACTS, crashed: [cell("tasks-10"), cell("tasks-2")] },
      }),
    );
    const blocked = rows.find((row) => row.includes(WORDS.board.facts.blocked.label)) ?? "";
    expect(blocked).toBe(
      "  blocked: wave W1 · fix 1·a1 round-blocked · wave W2 · fix 1·a1 round-blocked",
    );
    // The rows above print those two labels in that same order: one order, two faces of it.
    const waveRows = rows.filter((row) => row.startsWith("  wave W"));
    expect(waveRows.map((row) => cellsOf(row)[0])).toEqual(["wave W1", "wave W2"]);
  });

  it("opens the fact block on a standing dispatch — the held and corrupt shapes too", () => {
    // The occupancy is the block's fourth opener: a holder's row is followed by the blank
    // column that separates the facts from the document rows, exactly as an orphan, a
    // crashed round or a refusal opens the block.
    const held = board.render(
      boardValue({
        rows: [
          {
            kind: "in-flight",
            state: { kind: "held", record: holder(), alive: true, targetGone: [] },
          },
          docRow("plan"),
        ],
      }),
    );
    expect(held[2]).toContain("in-flight: pid 42");
    expect(held[3]).toBe("");
    expect(held[4]).toContain("current:");
    expect(cellsOf(held[6] ?? "")).toEqual(HEADER_CELLS);
    expect(held[7]).toContain("plan");
    // A corrupt record with its lock left behind is the block's other holding shape.
    const corrupt = board.render(
      boardValue({
        rows: [{ kind: "in-flight", state: { kind: "corrupt", locked: true } }, docRow("plan")],
      }),
    );
    expect(corrupt[2]).toContain("in-flight:");
    expect(corrupt[3]).toBe("");
    expect(corrupt[7]).toContain("plan");
  });

  it("tells a standing carrier apart from no residue — two trees, two byte sets", () => {
    // The same tree, one `locked` fact apart. A record absent while its carrier stands may not
    // render as the free sentence: the operator would read the tree as dispatchable and the
    // very next dispatch is refused with the checked face's `carrier-only` word. The judgement
    // below is the byte DIFFERENCE between the two trees, never one sentence appearing.
    const rows = (locked: boolean): readonly string[] =>
      board.render(
        boardValue({
          rows: [{ kind: "in-flight", state: { kind: "absent", locked } }, docRow("plan")],
        }),
      );
    const carrier = rows(true);
    const free = rows(false);
    expect(carrier).not.toEqual(free);
    const checked = words.checkedWords().inFlight;
    expect(carrier[2]).toBe(`  in-flight: ${words.inFlightAbsence(true)}`);
    expect(free[2]).toBe(`  in-flight: ${checked.free}`);
    // The residue opens the fact block exactly as a dead record does; the free row stays in
    // the document flow, one blank column ahead of the conclusion.
    expect(carrier[3]).toBe("");
    expect(carrier[7]).toContain("plan");
    expect(free[4]).toContain("current:");
    expect(free[7]).toContain("plan");
  });

  it("prints no artifact row on a tree with no observation, at any depth", () => {
    // The narrow reading: an empty observation set prints no `art:` row at any depth. The
    // three faces are NOT byte-identical — `brief` folds the legend as well, so equality
    // against the standard face was pinning the opposite of the row-family table.
    for (const detail of ["brief", "standard", "full"] as const) {
      expect(board.render(boardValue(), { detail }).join("\n"), detail).not.toContain("art:");
    }
  });

  it("folds the fact block, the artifact rows and the legend away on `brief`", () => {
    // One tree carrying all three folded families: an orphan and a stopped round in the fact
    // block, a `! misplaced` observation in the artifact block, and the legend the standard
    // face closes on. `brief` keeps the header and the contract rows, nothing else of these.
    const died = crashCell({ op: "implement", cycle: 2, attempt: 1 });
    const value = boardValue({
      rows: [
        { kind: "in-flight", state: { kind: "absent", locked: false } },
        waveRow([1]),
        docRow("phase-spec"),
      ],
      facts: { ...NO_FACTS, orphans: ["draft.json"], crashed: [died] },
      observed: [
        observation({
          kind: "misplaced",
          path: rel(".kairos/cdd/p9/phase-spec-review-1.c1.rulings.md"),
          names: [rel(".kairos/cdd/p9/phase-spec-review-1-a1.c1.rulings.md")],
        }),
      ],
    });
    const brief = board.render(value, { detail: "brief" }).join("\n");
    const standard = board.render(value).join("\n");
    for (const folded of ["orphan:", "died:", "art:", "progress:"]) {
      expect(brief, folded).not.toContain(folded);
      expect(standard, folded).toContain(folded);
    }
    // `in-flight:` is a CONTRACT row, not a fact-block observation: every depth prints it.
    expect(brief).toContain("in-flight:");
  });

  it("prints the healthy round only at `--detail full`, with its coordinate and `ok`", () => {
    const healthy = boardValue({
      rows: [docRow("phase-spec")],
      observed: [observation({ kind: "ok", path: rel(".kairos/cdd/p9/rulings.json") })],
    });
    expect(board.render(healthy).join("\n")).not.toContain("art:");
    const open = board.render(healthy, { detail: "full" }).join("\n");
    expect(open).toContain("art:     phase-spec · rulings · c1·a1   ok");
  });

  it("prints an absent sidecar only at `--detail full`", () => {
    const absent = boardValue({
      rows: [docRow("phase-spec")],
      observed: [observation({ kind: "absent" })],
    });
    expect(board.render(absent).join("\n")).not.toContain("art:");
    expect(board.render(absent, { detail: "full" }).join("\n")).toContain(
      "art:     phase-spec · rulings · c1·a1   absent",
    );
  });

  it("prints an anomalous round at `standard`, both continuation rows at the frozen bytes", () => {
    const value = boardValue({
      rows: [docRow("phase-spec")],
      observed: [
        observation({
          kind: "misplaced",
          path: rel(".kairos/cdd/p9/phase-spec-review-1.c1.rulings.md"),
          names: [rel(".kairos/cdd/p9/phase-spec-review-1-a1.c1.rulings.md")],
        }),
      ],
    });
    const rows = board.render(value);
    expect(rows).toContain("  art:     phase-spec · rulings   ! misplaced");
    // The block's two continuation rows, byte for byte against §2.2's face 6: the labels are
    // the board's own column (no colon, two spaces) and BOTH cells are repo-relative
    // coordinates — the `found` cell is the arm that once printed the bare workspace name.
    expect(rows).toContain("           derived  .kairos/cdd/p9/phase-spec-review-1.c1.rulings.md");
    expect(rows).toContain(
      "           found    .kairos/cdd/p9/phase-spec-review-1-a1.c1.rulings.md",
    );
  });

  it("prints an unreadable sidecar's reason on the `standard` face — the invalid state", () => {
    // The pair to the read-layer arm: `ArtifactReads#read` answers `invalid` on either carrier
    // leg it keeps, and this is the face that PRINTS it. The reason below is that leg's own
    // sentence, so the two layers are pinned by the same bytes: one proves the read is still
    // produced, this one proves the board still shows it.
    const value = boardValue({
      rows: [docRow("phase-spec")],
      observed: [
        observation({
          kind: "invalid",
          path: rel(".kairos/cdd/p9/phase-spec-review-1.c1.rulings.md"),
          reason: "the sidecar answers no carrier",
        }),
      ],
    });
    const rows = board.render(value);
    expect(rows).toContain("  art:     phase-spec · rulings   ! invalid");
    expect(rows).toContain("           derived  .kairos/cdd/p9/phase-spec-review-1.c1.rulings.md");
    expect(rows).toContain("           reason   the sidecar answers no carrier");
  });

  it("prints only the anomalous observation at `standard` and every one at `full`", () => {
    // One fixture, two depths: the difference between them is the whole observation set, so a
    // reader can tell "this round is healthy" from "this round was not observed".
    const value = boardValue({
      rows: [docRow("phase-spec")],
      observed: [
        observation({ kind: "ok", path: rel(".kairos/cdd/p9/rulings.json") }),
        observation({
          kind: "misplaced",
          path: rel(".kairos/cdd/p9/phase-spec-review-1.c1.rulings.md"),
          names: [rel(".kairos/cdd/p9/phase-spec-review-1-a1.c1.rulings.md")],
        }),
      ],
    });
    const standard = board.render(value).filter((row) => row.includes("art:"));
    const full = board.render(value, { detail: "full" }).filter((row) => row.includes("art:"));
    expect(standard).toHaveLength(1);
    expect(standard[0]).toContain("! misplaced");
    expect(full).toHaveLength(2);
    expect(full.join("\n")).toContain("ok");
    expect(full.join("\n")).toContain("! misplaced");
  });

  it("lays the program board out as one six-column table with its two tail lines", () => {
    const phase = programPhase({
      waveDone: 2,
      waveTotal: 3,
      cells: [
        {
          key: "spec",
          rounds: [round({ op: "review", findings: { kind: "count", n: 31 } })],
        },
        {
          key: "plan",
          rounds: [
            ...cycles("review", 1, 2),
            round({
              op: "review",
              cycle: 3,
              findings: { kind: "count", n: 31 },
              blockers: { kind: "count", n: 1 },
            }),
          ],
        },
      ],
    });
    const rows = board.renderProgram(
      programValue({
        rows: [
          { kind: "in-flight", state: { kind: "absent", locked: false } },
          docRow("charter", {
            doc: { name: "p9-charter.md", version: "v1.0", title: null },
            rounds: [round({ op: "review" })],
          }),
        ],
        phases: [phase],
        registration: registrationOf({ done: { kind: "count", n: 2, latest: "P3" } }),
      }),
    );
    // The conclusion segment opens the body; the table then opens on the shared header — the
    // same six names the node board eats — and the charter row is the first six-cell line under
    // it. Its state cell is the absence glyph: a charter answers "how many rounds", not "how
    // far did it get".
    expect(rows[2]).toContain("current: —");
    expect(rows[2]).toContain("blockers: 1 (P9/plan)");
    const at = rows.findIndex((line) => cellsOf(line)[0] === "row");
    expect(cellsOf(rows[at] ?? "")).toEqual(HEADER_CELLS);
    expect(cellsOf(rows[at + 1] ?? "")).toEqual(["charter", "—", "v1.0", "review 1 ✓", "0", "0"]);
    // One column per fact: the third cell is the wave column in TASK counts, the round columns
    // are segmented per child line, and the blockers cell takes the first stuck child.
    expect(cellsOf(rows[at + 2] ?? "")).toEqual([
      "P9",
      "✔/○",
      "wave 2/3",
      "spec review 1 ✓ · plan review 3 ✗",
      "31/31",
      "1",
    ]);
    // The counting line names its latest Done row and prints no interval (the Done set may have
    // a hole, and `done 2 · P1…P3` would be read as three rows).
    expect(rows).toContain("  done 2 · latest P3");
    // The program board carries no tree FACT block, but the three CONTRACT rows stand on it as
    // they do on the node board — the holder sentence, the terminal and the declared `(none)`.
    const body = rows.join("\n");
    expect(body).toContain("in-flight:");
    expect(body).toContain("next:    done");
    expect(body).toContain("reason:  (none)");
    expect(body).not.toContain("orphan:");
    expect(rows[rows.length - 1]).toBe(words.legendTail("board"));
    // The `stuck:` section reads the SAME first stuck child the row's cell does, and names the
    // phase AND the child line: on this board a bare `plan` would name no phase.
    expect(body).toContain("stuck: P9/plan · review 3 · blockers 1");
  });

  it("folds the program board's table, header and `missing:` line on `brief`, and keeps the counting line", () => {
    const value = programValue({
      phases: [programPhase({ status: { design: ["pending"], plan: ["pending"] } })],
      registration: registrationOf({
        done: { kind: "count", n: 1, latest: "P1" },
        missing: [
          {
            id: "P1",
            file: "2026-01-01-p1-design.md",
            status: { design: ["done"], plan: ["pending"] },
          },
        ],
      }),
      observed: [
        {
          ...observation({
            kind: "misplaced",
            path: rel(".kairos/cdd/p9/charter-review-1.c1.rulings.md"),
            names: [rel(".kairos/cdd/p9/charter-review-1-a1.c1.rulings.md")],
          }),
          line: "charter",
        },
      ],
    });
    const brief = board.renderProgram(value, { detail: "brief" }).join("\n");
    const standard = board.renderProgram(value).join("\n");
    // The two families that fold at `brief` are the table (phase rows AND its head) and the
    // `missing:` defect line; the artifact rows and the legend fold with them.
    for (const folded of ["version/tasks/wave", "missing:", "art:", "progress:"]) {
      expect(brief, folded).not.toContain(folded);
      expect(standard, folded).toContain(folded);
    }
    expect(brief).not.toContain("phase");
    // The counting line is the one tail row EVERY depth prints (`done` is `brief`'s whole
    // tail), and the program terminal is this board's contract row.
    expect(brief).toContain("done 1 · latest P1");
    expect(brief).toContain("next:    done");
  });

  it("prints a phase row's six cells: the `#` label, the two readings side by side, and four reads", () => {
    // The status cell is the charter's two readings, never one composed value: the columns are
    // juxtaposed in their own order and a one-to-many column keeps every item.
    expect(programCellsOf(programPhase())[1]).toBe("✔/○");
    expect(
      programCellsOf(programPhase({ status: { design: ["pending"], plan: ["pending"] } }))[1],
    ).toBe("○/○");
    // A cell naming two documents answers two readings in ONE column, and the row is NOT Done
    // (its design column still reads a `[Pending]` item), so it keeps its place in the table.
    const twoNames = programCellsOf(
      programPhase({ status: { design: ["done", "pending"], plan: ["done"] } }),
    );
    expect(twoNames[1]).toBe("✔○/✔");
    expect(twoNames[0]).toBe("P9");
    // The label is the registration row's `#` cell, printed as it stands — never a derived
    // ordinal and never the slug.
    expect(programCellsOf(programPhase({ shortName: "P53" }))[0]).toBe("P53");
    // The third cell is the wave column in TASK counts, and a phase with no wave row prints the
    // absence glyph rather than `wave 0/0`.
    expect(programCellsOf(programPhase({ waveDone: 2, waveTotal: 3 }))[2]).toBe("wave 2/3");
    expect(programCellsOf(programPhase())[2]).toBe("—");
    // A row with no round at all prints the absence glyph in all three round columns — `0`
    // would read as "this phase is healthy".
    expect(programCellsOf(programPhase()).slice(3)).toEqual(["—", "—", "—"]);
  });

  it("segments a phase row's `rounds` cell per child line, and its `findings` cell in that same order", () => {
    const spec = {
      key: "spec" as const,
      rounds: [round({ op: "review", findings: { kind: "count", n: 31 } })],
    };
    const plan = {
      key: "plan" as const,
      rounds: [
        ...cycles("review", 1, 2),
        round({
          op: "review",
          cycle: 3,
          findings: { kind: "count", n: 31 },
          blockers: { kind: "count", n: 2 },
        }),
      ],
    };
    // Two child lines, each segment carrying its OWN prefix.
    const two = programCellsOf(programPhase({ cells: [spec, plan] }));
    expect(two[3]).toBe("spec review 1 ✓ · plan review 3 ✗");
    expect(two[4]).toBe("31/31");
    // The graded count prints ONCE, in its own column: the `rounds` cell holds no `+<n>`.
    expect(two[3]).not.toContain("31");
    // A branch line's segment joins the same set when it recorded a round.
    const three = programCellsOf(
      programPhase({
        cells: [
          spec,
          plan,
          {
            key: "branch",
            rounds: [round({ op: "review", findings: { kind: "count", n: 14 } })],
          },
        ],
      }),
    );
    expect(three[3]).toBe("spec review 1 ✓ · plan review 3 ✗ · branch review 1 ✓");
    expect(three[4]).toBe("31/31/14");
    // One child line with two verbs: the prefix is repeated on every segment, and a cycle count
    // is cycles, not attempts.
    const blocked = round({
      op: "review",
      findings: { kind: "count", n: 0 },
      blockers: { kind: "count", n: 1 },
    });
    const four = programCellsOf(
      programPhase({
        cells: [
          {
            key: "spec",
            rounds: [
              ...cycles("review", 1, 13),
              { ...blocked, cycle: 14 },
              ...cycles("fix", 1, 14),
            ],
          },
          {
            key: "plan",
            rounds: [...cycles("review", 1, 4), { ...blocked, cycle: 5 }, ...cycles("fix", 1, 4)],
          },
        ],
      }),
    );
    expect(four[3]).toBe("spec review 14 ✗ · spec fix 14 · plan review 5 ✗ · plan fix 4");
    // An empty child segment prints its prefix and the absence glyph; a child whose carrier
    // could not be read prints `?` in its OWN segment, never for the whole cell.
    const empty = programCellsOf(programPhase({ cells: [spec] }));
    expect(empty[3]).toBe("spec review 1 ✓ · plan —");
    expect(empty[4]).toBe("31/—");
    const unread = programCellsOf(
      programPhase({
        cells: [
          spec,
          { key: "plan", rounds: [round({ op: "review", findings: { kind: "unreadable" } })] },
        ],
      }),
    );
    expect(unread[4]).toBe("31/?");
    // No cell of a printed phase row is an empty string: every column answers something.
    for (const cell of [...two, ...empty]) expect(cell).not.toBe("");
  });

  it("takes the `blockers` cell from the FIRST stuck child line, an unreadable child included", () => {
    const blockersOf = (cells: BoardPhase["cells"]): string =>
      programCellsOf(programPhase({ cells }))[5] ?? "";
    const specRound = (blockers: BlockerState): BoardPhase["cells"] => [
      { key: "spec", rounds: [round({ op: "review", blockers })] },
    ];
    const planRound = (blockers: BlockerState): BoardPhase["cells"] => [
      { key: "plan", rounds: [round({ op: "review", blockers })] },
    ];
    // The five mutually exclusive bytes, one arm each.
    expect(blockersOf(specRound({ kind: "count", n: 2 }))).toBe("2");
    expect(blockersOf(specRound({ kind: "held" }))).toBe(words.boardWords().rulings);
    expect(blockersOf(specRound({ kind: "unreadable" }))).toBe("?");
    expect(blockersOf(specRound({ kind: "clear" }))).toBe("0");
    expect(blockersOf([])).toBe("—");
    // An earlier child whose last round could not be read is STUCK, so a later child's count can
    // never reach this cell: the unreadable child wins because it comes first.
    const earlierUnreadable: BoardPhase["cells"] = [
      { key: "spec", rounds: [round({ op: "review", blockers: { kind: "unreadable" } })] },
      { key: "plan", rounds: [round({ op: "review", blockers: { kind: "count", n: 2 } })] },
    ];
    expect(blockersOf(earlierUnreadable)).toBe("?");
    expect(programCellsOf(programPhase({ cells: earlierUnreadable })).join(" ")).not.toContain("2");
    // The neighbour: the stuck child is the earlier one and the unreadable carrier sits on a
    // later child, so the earlier child's count is the reading.
    const laterUnreadable: BoardPhase["cells"] = [
      { key: "spec", rounds: [round({ op: "review", blockers: { kind: "count", n: 2 } })] },
      { key: "plan", rounds: [round({ op: "review", blockers: { kind: "unreadable" } })] },
    ];
    expect(blockersOf(laterUnreadable)).toBe("2");
    expect(programCellsOf(programPhase({ cells: laterUnreadable })).join(" ")).not.toContain("?");
    // Nothing stuck: a row holding rounds prints `0`, and a row holding none prints `—`.
    expect(blockersOf(planRound({ kind: "clear" }))).toBe("0");
  });

  it("prints the registered phases and the `planned` rows in registration order, then the `unregistered` rows", () => {
    const value = programValue({
      // The round layer hands the phase rows over in the phase-number order already; the merge
      // exists so a `planned` row lands in its OWN place instead of after every document row.
      phases: [
        programPhase({ slug: "p2", shortName: "P2" }),
        programPhase({ slug: "p3", shortName: "P3" }),
      ],
      registration: registrationOf({
        planned: [{ id: "P1", ordinal: [1], status: { design: ["pending"], plan: ["pending"] } }],
      }),
    });
    const cells = phaseCellsOf(board.renderProgram(value));
    expect(cells.map((row) => row[0])).toEqual(["P1", "P2", "P3"]);
    // A `planned` phase has no round to count, so its last four cells are the absence glyph —
    // `0` would read as "this phase is healthy".
    expect(cells[0]?.slice(1)).toEqual(["○/○", "—", "—", "—", "—"]);
  });

  it("orders two rows by their carried ordinal, so neither a label sort nor a first-segment key answers", () => {
    // `P10` does not sort before `P2`: the merge reads the ordinals the carried values hand over
    // ([2] and [10]), where a sort on the label bytes puts `P10` first.
    const neighbour = phaseCellsOf(
      programBoard().renderProgram(
        programValue({
          phases: [
            programPhase({ slug: "p2", shortName: "P2", ordinal: [2] }),
            programPhase({ slug: "p10", shortName: "P10", ordinal: [10] }),
          ],
        }),
      ),
    );
    expect(neighbour.map((row) => row[0])).toEqual(["P2", "P10"]);
    // Two multi-segment ordinals never collapse onto their FIRST segment: [2, 9] and [2, 10] are
    // two keys, where a first-digit key would tie them and leave the phase row ahead of the
    // `planned` one the registration puts earlier.
    const multi = phaseCellsOf(
      programBoard().renderProgram(
        programValue({
          phases: [programPhase({ slug: "p2.10", shortName: "P2.10", ordinal: [2, 10] })],
          registration: registrationOf({
            planned: [
              {
                id: "P2.9",
                ordinal: [2, 9],
                status: { design: ["pending"], plan: ["pending"] },
              },
            ],
          }),
        }),
      ),
    );
    expect(multi.map((row) => row[0])).toEqual(["P2.9", "P2.10"]);
  });

  it("keeps the Done phases out of the table, and prints them on the counting line alone", () => {
    const value = programValue({
      phases: [
        programPhase({
          slug: "p1",
          shortName: "P1",
          done: true,
          status: { design: ["done"], plan: ["done"] },
        }),
        programPhase({ slug: "p2", shortName: "P2" }),
      ],
      registration: registrationOf({ done: { kind: "count", n: 1, latest: "P1" } }),
    });
    const rows = board.renderProgram(value);
    expect(phaseCellsOf(rows).map((cells) => cells[0])).toEqual(["P2"]);
    expect(rows).toContain("  done 1 · latest P1");
  });

  it("keeps a Done phase's row when a name its registration writes is missing from the tree", () => {
    // §2.3's ONE exception: the defect face outranks "a Done phase keeps no row", because the
    // missing file has no other carrier on this screen. The phase's own status cell is
    // deliberately the OPPOSITE reading: the row prints the `missing` value's two cells, so a
    // cell read through the phase would red here.
    const value = programValue({
      phases: [
        programPhase({
          slug: "p4",
          shortName: "P4",
          done: true,
          status: { design: ["pending"], plan: ["pending"] },
        }),
      ],
      registration: registrationOf({
        missing: [
          {
            id: "P4",
            file: "2026-01-01-p4-design.md",
            status: { design: ["done"], plan: ["done"] },
          },
        ],
        done: { kind: "count", n: 1, latest: "P4" },
      }),
    });
    const rows = board.renderProgram(value);
    expect(phaseCellsOf(rows)).toEqual([["P4", "✔/✔", "—", "—", "—", "—"]]);
    // The defect line precedes the counting line, and the Done row is counted there as well.
    expect(rows.filter((row) => row.startsWith("  missing:") || row.startsWith("  done"))).toEqual([
      "  missing: P4 (2026-01-01-p4-design.md)",
      "  done 1 · latest P4",
    ]);
  });

  it("prints the exception row's own cells when only one of the two is Done", () => {
    // The same §2.3 exception in the OTHER status combination: one cell Done, one `[Pending]`.
    // The phase's own readings are the opposite pair, so a status cell read through the phase
    // would print `○/✔` and red here instead of agreeing with itself by accident.
    const value = programValue({
      phases: [
        programPhase({
          slug: "p7",
          shortName: "P7",
          done: true,
          status: { design: ["pending"], plan: ["done"] },
        }),
      ],
      registration: registrationOf({
        missing: [
          {
            id: "P7",
            file: "2026-01-01-p7-design.md",
            status: { design: ["done"], plan: ["pending"] },
          },
        ],
        done: { kind: "count", n: 1, latest: "P7" },
      }),
    });
    const rows = programBoard().renderProgram(value);
    expect(phaseCellsOf(rows)).toEqual([["P7", "✔/○", "—", "—", "—", "—"]]);
    expect(rows.filter((row) => row.startsWith("  missing:") || row.startsWith("  done"))).toEqual([
      "  missing: P7 (2026-01-01-p7-design.md)",
      "  done 1 · latest P7",
    ]);
  });

  it("prints one `rel` row per unregistered document, after every registered row", () => {
    const unregistered = rel("docs/kairos/specs/2026-01-01-p9-design.md");
    const value = programValue({
      phases: [
        programPhase({ slug: "p2", shortName: "P2" }),
        // A document the registration table holds no row for: the phase read still enumerates
        // it, and the registration names its coordinate — the row carries no data cell.
        programPhase({
          slug: "p9",
          shortName: null,
          ordinal: null,
          status: { design: [], plan: [] },
          cells: [{ key: "spec", rounds: [round({ op: "review" })] }],
        }),
      ],
      registration: registrationOf({ unregistered: [{ rel: unregistered }] }),
    });
    const cells = phaseCellsOf(board.renderProgram(value));
    // The first cell is the document's OWN coordinate — the one byte that names it — so two
    // unregistered documents stay distinguishable; the `?` and `—` glyphs never appear there.
    expect(cells.map((row) => row[0])).toEqual(["P2", unregistered]);
    expect(cells[1]?.[0]).not.toBe("?");
    expect(cells[1]?.[0]).not.toBe("—");
    // The status cell stays EMPTY — there is no cell to read, and `—` would be a different
    // conclusion — so the row reads back as five cells rather than six.
    expect(cells[1]?.slice(1)).toEqual(["—", "—", "—", "—"]);
    // The neighbour: the same unregistered document on a registration read that reports it is
    // simply not a row at all — the family is the registration's reading, not the phase's.
    const quiet = programValue({
      phases: value.phases ?? [],
      registration: registrationOf(),
    });
    expect(phaseCellsOf(board.renderProgram(quiet)).map((row) => row[0])).toEqual(["P2"]);
  });

  it("prints the counting line in its three shapes, with `missing:` ahead of it and no interval", () => {
    const doneOf = (registration: BoardRegistration): readonly string[] =>
      board.renderProgram(programValue({ registration })).filter((row) => row.startsWith("  done"));
    // A Done set with a hole: the count and the last identity, never a range.
    expect(doneOf(registrationOf({ done: { kind: "count", n: 2, latest: "P3" } }))).toEqual([
      "  done 2 · latest P3",
    ]);
    // An empty Done set: the count alone, because `latest Pk` has no referent.
    expect(doneOf(registrationOf({ done: { kind: "count", n: 0 } }))).toEqual(["  done 0"]);
    // A table that did not read: the absence glyph, because an unknown is not a zero.
    expect(doneOf(registrationOf({ done: { kind: "unreadable" } }))).toEqual(["  done —"]);
    expect(doneOf(registrationOf())).toEqual(["  done 0"]);
  });

  it("prints no retired row byte on the program board, and eats the node board's own header", () => {
    const value = programValue({
      phases: [
        programPhase({
          cells: [
            {
              key: "spec",
              rounds: [round({ op: "review", notes: ["a note the child wrote"], regrade: "held" })],
            },
          ],
        }),
      ],
    });
    const rows = board.renderProgram(value);
    const body = rows.join("\n");
    // The four retired things: the notes count, the truncated title, the wave literal and the
    // `phase <slug>` prefix.
    for (const retired of ["notes", "title:", "wave W", "phase p9"]) {
      expect(body, retired).not.toContain(retired);
    }
    // ONE header row under one vocabulary: the two boards print the same six names in the same
    // order, because they read the same word table's one column list.
    const headerOf = (lines: readonly string[]): readonly string[] =>
      cellsOf(lines.find((line) => cellsOf(line)[0] === "row") ?? "");
    expect(headerOf(rows)).toEqual(HEADER_CELLS);
    expect(headerOf(rows)).toEqual(headerOf(board.render(boardValue())));
  });

  it("prints the wave row's label, its own closure marker and its task set as the third cell", () => {
    const markers = words.boardWords().progress.markers;
    const two = board
      .render(
        boardValue({
          rows: [
            { kind: "in-flight", state: { kind: "absent", locked: false } },
            waveRow([1], true, false),
            waveRow([2], false, false),
          ],
        }),
      )
      .filter((row) => row.includes("wave W"));
    // ONE frontier: the second wave is not current just because it is unstarted. The label
    // names the wave, the state cell is that row's own closure, and the third cell is the task
    // set — a wave has no version, so nothing here can be read as one.
    expect(cellsOf(two[0] ?? "")).toEqual(["wave W1", markers.current, "{1}", "—", "—", "—"]);
    expect(cellsOf(two[1] ?? "")).toEqual(["wave W2", markers.pending, "{2}", "—", "—", "—"]);
    // A closed wave is done whatever its frontier cell says, and the frontier may sit past it.
    const passed = board
      .render(
        boardValue({
          rows: [
            { kind: "in-flight", state: { kind: "absent", locked: false } },
            waveRow([1], false, true),
            waveRow([2], true, false),
          ],
        }),
      )
      .filter((row) => row.includes("wave W"));
    expect(cellsOf(passed[0] ?? "")[1]).toBe(markers.done);
    expect(cellsOf(passed[1] ?? "")[1]).toBe(markers.current);
    // A tree with no wave line prints the absence row, never nothing at all — and every one of
    // its cells is the absence glyph, because not one of them has a value.
    const none = board.render(
      boardValue({ rows: [{ kind: "in-flight", state: { kind: "absent", locked: false } }] }),
    );
    const absent = none.find((row) => row.startsWith("  wave")) ?? "";
    expect(cellsOf(absent)).toEqual(["wave", "—", "—", "—", "—", "—"]);
  });

  it("prints a document row's six cells, with the version alone in the third and no state", () => {
    const rows = board.render(
      boardValue({
        rows: [
          { kind: "in-flight", state: { kind: "absent", locked: false } },
          { kind: "next", hop: FIX_HOP },
          docRow("charter", {
            doc: { name: "p9-charter.md", version: "v1.0", title: null },
          }),
          docRow("phase-spec", {
            doc: { name: "p9-design.md", version: "v2.3", title: null },
            rounds: [round({ op: "review", findings: { kind: "count", n: 1 } })],
          }),
          docRow("plan", {
            doc: { name: "p9.md", version: "v1.0", title: null },
            rounds: [round({ op: "review" })],
          }),
          waveRow([1], false, true, [round(), round({ op: "review", notes: ["a note"] })]),
          branchRow("open"),
        ],
      }),
    );
    const lineOf = (label: string): readonly string[] =>
      cellsOf(rows.find((row) => row.startsWith(`  ${label}`)) ?? "");
    // A phase specification is the `spec` line, never its `--type` spelling; the third cell is
    // the registered VERSION alone — a document line has no status column, because 「which
    // cell says where it got to」 has one answer on this table and it is the wave line's
    // progress symbol — and the state cell answers 「how far did it go」 with the absence glyph,
    // because that is not the question a document line answers.
    expect(lineOf("charter")).toEqual(["charter", "—", "v1.0", "—", "—", "—"]);
    expect(lineOf("spec")).toEqual([
      "spec",
      "—",
      "v2.3",
      `review 1 ${words.boardWords().tokens.judgement.passed}`,
      "1",
      "0",
    ]);
    const body = rows.join("\n");
    // The graded findings count is not a token suffix: the name lives on the header and the
    // number in its own cell, so a `<mark>+N` never appears on the row.
    expect(body).not.toMatch(/✓\+\d/);
    // The branch row's state cell is `<marker> <word>` and its third cell is the absence glyph
    // — a branch has no version, no task set and no wave, and an empty cell would break the
    // column comparison the table promises.
    expect(lineOf("branch")).toEqual([
      "branch",
      `○ ${words.boardWords().states.open}`,
      "—",
      "—",
      "—",
      "—",
    ]);
  });

  it("aligns every row of a block on the same column boundaries", () => {
    const rows = board
      .render(
        boardValue({
          rows: [
            { kind: "in-flight", state: { kind: "absent", locked: false } },
            docRow("phase-spec", { rounds: [round({ op: "review", cycle: 3 })] }),
            docRow("plan"),
            waveRow([1, 2], false, true, [round({ op: "implement", cycle: 1 })]),
            branchRow("closed"),
          ],
        }),
      )
      .filter(
        (row) =>
          row.startsWith("  ") &&
          !row.startsWith("  in-flight") &&
          // The three contract rows are one family of their own and share none of the table's
          // column boundaries — the absent-hop tree prints the pair, so both are excluded.
          !row.startsWith("  next:") &&
          !row.startsWith("  reason:") &&
          // The conclusion segment is a section of its own, not a table row: its two cells are
          // joined by the board's list separator and share none of the six column boundaries.
          !row.startsWith("  current:"),
      );
    // The header is the block's first line and every row below it starts its cells at the same
    // columns — the vertical comparison §2.1 promises, judged on the bytes.
    expect(cellsOf(rows[0] ?? "")).toEqual(HEADER_CELLS);
    for (const row of rows) expect(columnsOf(row)).toEqual(columnsOf(rows[0] ?? ""));
  });

  it("groups a verb's rounds into ONE cycle segment — a failure opens no second segment", () => {
    // A failed attempt is a round the flow refused, so its blocking state is `held` — the
    // judgement glyph reads that cell, not the `passed` flag. The unit is the CYCLE: two
    // cycles whose last one took three attempts print one segment naming two cycles and `(a3)`.
    const held: BlockerState = { kind: "held" };
    const rowOf = (rounds: readonly BoardRound[]): string =>
      board.render(boardValue({ rows: [waveRow([1], true, false, rounds)] })).join("\n");
    expect(
      cellsOf(
        rowOf([
          round(),
          round({ cycle: 2, passed: false, blockers: held }),
          round({ cycle: 2, attempt: 2 }),
          round({ cycle: 2, attempt: 3 }),
        ])
          .split("\n")
          .find((row) => row.startsWith("  wave")) ?? "",
      )[3],
    ).toBe("implement 2 (a3)");
    // The neighbour arms: two attempts print `(a2)`, one attempt prints none of it.
    expect(
      cellsOf(
        rowOf([round(), round({ cycle: 2, attempt: 2 })])
          .split("\n")
          .find((row) => row.startsWith("  wave")) ?? "",
      )[3],
    ).toBe("implement 2 (a2)");
    expect(
      cellsOf(
        rowOf([round({ cycle: 1 }), round({ cycle: 2 })])
          .split("\n")
          .find((row) => row.startsWith("  wave")) ?? "",
      )[3],
    ).toBe("implement 2");
    // Two ops print two segments, joined by the ONE capsule separator — the number is the op's
    // CYCLE COUNT, so five review cycles print `review 5` and the fix rounds' last cycle names
    // its own attempt count.
    const two = rowOf([
      round({ op: "review", cycle: 1 }),
      round({ op: "review", cycle: 2 }),
      round({ op: "review", cycle: 3 }),
      round({ op: "review", cycle: 4 }),
      round({ op: "review", cycle: 5 }),
      round({ op: "fix", cycle: 1 }),
      round({ op: "fix", cycle: 2 }),
      round({ op: "fix", cycle: 3 }),
      round({ op: "fix", cycle: 4, attempt: 1 }),
      round({ op: "fix", cycle: 4, attempt: 2 }),
      round({ op: "fix", cycle: 4, attempt: 3 }),
    ]);
    expect(cellsOf(two.split("\n").find((row) => row.startsWith("  wave")) ?? "")[3]).toBe(
      `review 5 ${words.boardWords().tokens.judgement.passed} · fix 4 (a3)`,
    );
    expect(two).not.toContain("✗→✓");
    expect(two).not.toContain("→");
  });

  it("prints one segment's judgement BEFORE its attempt superscript", () => {
    // §2.5 shapes a segment `<op> <cycles> [judgement] [(a<n>)]`, so a review cycle that took
    // two attempts and closed with no blocking finding reads `review 1 ✓ (a2)`: the judgment
    // and the superscript have one order, and the only fixture that shows it is the one where
    // both are present.
    const rows = board.render(
      boardValue({
        rows: [
          waveRow([1], false, false, [
            round({ op: "review", attempt: 1 }),
            round({ op: "review", attempt: 2 }),
          ]),
        ],
      }),
    );
    const cell = cellsOf(rows.find((row) => row.startsWith("  wave")) ?? "")[3];
    expect(cell).toBe(`review 1 ${words.boardWords().tokens.judgement.passed} (a2)`);
  });

  it("prints the judgement glyph on `review` segments alone, from the blocking state", () => {
    // The glyph and the flag answer two different questions: a review that returned blocking
    // findings still COMPLETED its target action (`targetAction` is "no hard violation"), so
    // `passed` is true on the very round the legend calls `✗`.
    const rowOf = (blockers: BlockerState, op: BoardRound["op"] = "review"): string =>
      board
        .render(
          boardValue({
            rows: [waveRow([1], false, false, [round({ op, passed: true, blockers })])],
          }),
        )
        .filter((row) => row.startsWith("  wave"))
        .join("\n");
    expect(rowOf({ kind: "count", n: 2 })).toContain("review 1 ✗");
    expect(rowOf({ kind: "held" })).toContain("review 1 ✗");
    expect(rowOf({ kind: "unreadable" })).toContain("review 1 ✗");
    // The neighbour arm: one `clear` round on the same fixture prints the passing glyph.
    expect(rowOf({ kind: "clear" })).toContain("review 1 ✓");
    // The chart above reads the wave LINE alone, so the legend's own glyphs cannot answer for
    // it.
    // …and the judgement's domain is `review` alone: a work round's segment carries the cycle
    // count and the attempt superscript, never a verdict it cannot have.
    for (const op of ["implement", "fix"] as const) {
      const segment = rowOf({ kind: "count", n: 2 }, op);
      expect(segment).not.toContain(words.boardWords().tokens.judgement.passed);
      expect(segment).not.toContain(words.boardWords().tokens.judgement.failed);
    }
  });

  it("reads the `blockers` cell off the row's LAST round, and findings off every round", () => {
    const rowOf = (rounds: readonly BoardRound[]): readonly string[] =>
      cellsOf(
        board
          .render(boardValue({ rows: [waveRow([1], false, false, rounds)] }))
          .find((row) => row.startsWith("  wave")) ?? "",
      );
    // One carrier with a blocker and two warnings: findings counts all three graded entries,
    // blockers counts the blocking one — two readings, neither derived from the other.
    expect(
      rowOf([
        round({
          op: "review",
          findings: { kind: "count", n: 3 },
          blockers: { kind: "count", n: 1 },
        }),
      ]),
    ).toEqual(["wave W1", "○", "{1}", "review 1 ✗", "3", "1"]);
    // The last round alone decides the blocking cell: a later clean review clears the reading,
    // while the findings column keeps the total of every round the row holds.
    expect(
      rowOf([
        round({
          cycle: 1,
          op: "review",
          findings: { kind: "count", n: 2 },
          blockers: { kind: "count", n: 2 },
        }),
        round({
          cycle: 2,
          op: "review",
          findings: { kind: "count", n: 0 },
          blockers: { kind: "clear" },
        }),
      ]),
    ).toEqual(["wave W1", "○", "{1}", "review 2 ✓", "2", "0"]);
    // A round a ruling stopped prints the ruling byte, never a count.
    expect(rowOf([round({ op: "fix", blockers: { kind: "held" } })]).at(-1)).toBe(
      words.boardWords().rulings,
    );
    // An unreadable carrier is `?` on BOTH cells — never `0`, which is a conclusion it cannot
    // support; a zero-round row prints the absence glyph on both.
    expect(
      rowOf([round({ findings: { kind: "unreadable" }, blockers: { kind: "unreadable" } })]).slice(
        -2,
      ),
    ).toEqual([words.boardWords().absence.unreadable, words.boardWords().absence.unreadable]);
    expect(rowOf([]).slice(-2)).toEqual([
      words.boardWords().absence.none,
      words.boardWords().absence.none,
    ]);
  });

  it("prints the note segment on the node board alone, and only at `--detail full`", () => {
    const notes = ["the guard is missing"];
    const nodeValue = boardValue({
      rows: [waveRow([1], false, true, [round({ op: "review", notes })])],
    });
    expect(board.render(nodeValue, { detail: "full" }).join("\n")).toContain("notes +1");
    expect(board.render(nodeValue).join("\n")).not.toContain("notes");
    // The program board never opens them — the charter row's token is the same composition, so
    // the scope has to travel with it.
    const programValue = boardValue({
      rows: [
        docRow("charter", {
          doc: { name: "p9-charter.md", version: "v1.0", title: null },
          rounds: [round({ op: "review", notes })],
        }),
      ],
    });
    expect(board.renderProgram(programValue, { detail: "full" }).join("\n")).not.toContain("notes");
    // …and the round's BODY does not change with the depth: only the note segment does.
    const shallow = board.render(nodeValue).join("\n");
    const deep = board.render(nodeValue, { detail: "full" }).join("\n");
    expect(shallow).toContain("review 1 ✓");
    expect(deep).toContain("review 1 ✓");
    expect(FOLDED_BOARD).toEqual({ detail: "standard" });
  });

  it("hands the regrade note through untouched — no composition at a render site", () => {
    const note = regradeNote(1, ["a second-order guard"], en) ?? "";
    const value = boardValue({
      rows: [waveRow([1], false, true, [round({ op: "review", regrade: note })])],
    });
    expect(board.render(value, { detail: "full" }).join("\n")).toContain(note);
  });

  it("places the note after the judgement mark and before the note count, and folds its reason", () => {
    const { tokens } = words.boardWords();
    const rowOf = (regrade: string | undefined): string =>
      board
        .render(
          boardValue({
            rows: [
              waveRow([1], false, false, [
                round({
                  op: "review",
                  findings: { kind: "count", n: 2 },
                  notes: ["a note"],
                  ...(regrade === undefined ? {} : { regrade }),
                }),
              ]),
            ],
          }),
          { detail: "full" },
        )
        .join("\n");
    // No downgrade: the segment is ZERO bytes, so the mark and the note count sit adjacent.
    expect(rowOf(undefined)).toContain(`review 1 ✓ ${tokens.notes} +1`);
    // An owing round: the note rides between the mark and ` notes +M`.
    const mark = regradeNote(1, [], en) ?? "";
    expect(rowOf(mark)).toContain(`review 1 ✓ ${mark} ${tokens.notes} +1`);
    // A stated reason: the FOLDED sentence replaces nothing and splits nothing.
    const stated = regradeNote(1, ["the guard is\nsecond-order"], en) ?? "";
    expect(stated).not.toContain("\n");
    expect(rowOf(stated)).toContain(`review 1 ✓ ${stated} ${tokens.notes} +1`);
  });
});

describe("the board's `stuck:` section and conclusion", () => {
  const board = new BoardView(words, route);

  /** The tree's free occupancy row — every fixture below carries one, so the fact block and the
   *  contract rows have the row they read. */
  const occupancy = (): BoardRow => ({
    kind: "in-flight",
    state: { kind: "absent", locked: false },
  });

  /** A review round that blocks — the report row's first branch. */
  const blocking = (
    over: Partial<BoardRound> = {},
    rows: BoardRound["blockerRows"] = [],
  ): BoardRound =>
    round({
      op: "review",
      cycle: 3,
      passed: false,
      findings: { kind: "count", n: 2 },
      blockers: { kind: "count", n: 2 },
      blockerRows: rows,
      ...over,
    });

  /** The conclusion segment's bytes — the ONE line every depth prints. */
  const conclusionOf = (rows: readonly string[]): string =>
    rows.find((row) => row.startsWith("  current:")) ?? "";

  /** One printed row's six cells, read back off its label. */
  const rowCellsOf = (rows: readonly string[], label: string): readonly string[] =>
    cellsOf(rows.find((row) => row.startsWith(`  ${label} `)) ?? "");

  /** One board's last non-empty line — where the legend's position is judged. */
  const tailOf = (rows: readonly string[]): string =>
    [...rows].reverse().find((row) => row.trim() !== "") ?? "";

  it("prints the review branch's count and its continuation rows, three at most", () => {
    const findings: BoardRound["blockerRows"] = [
      { section: "§4.1", line: 12, summary: "the count is derived twice" },
      { summary: "no home for the phrase" },
      { section: "§2.5" },
      { section: "§9.9", line: 1, summary: "never printed" },
    ];
    const rows = board.render(
      boardValue({
        rows: [occupancy(), docRow("phase-spec", { rounds: [blocking({}, findings)] })],
        current: "spec",
      }),
    );
    expect(rows).toContain("  stuck: spec · review 3 · blockers 2");
    // Two cells on one row, one space between them: the position carries its `:line` only when
    // the child wrote a line, and a missing half drops WHOLE — no bare colon, no trailing space.
    expect(rows).toContain("  - §4.1:12 the count is derived twice");
    expect(rows).toContain("  - no home for the phrase");
    expect(rows).toContain("  - §2.5");
    expect(rows.filter((row) => row.startsWith("  - "))).toHaveLength(3);
    expect(rows.join("\n")).not.toContain("never printed");
    // The row's own column carries the SAME round's count: one number, two faces.
    expect(rowCellsOf(rows, "spec")[5]).toBe("2");
  });

  it("drops the continuation row when neither cell is told", () => {
    const rows = board.render(
      boardValue({
        rows: [
          occupancy(),
          docRow("phase-spec", { rounds: [blocking({}, [{}, { summary: "the one real cell" }])] }),
        ],
        current: "spec",
      }),
    );
    expect(rows.filter((row) => row.startsWith("  - "))).toEqual(["  - the one real cell"]);
  });

  it("prints the position's section without a line when the child wrote no line", () => {
    /** The continuation rows one blocking finding prints. */
    const rowsOf = (finding: BoardRound["blockerRows"][number]): readonly string[] =>
      board
        .render(
          boardValue({
            rows: [occupancy(), docRow("phase-spec", { rounds: [blocking({}, [finding])] })],
            current: "spec",
          }),
        )
        .filter((row) => row.startsWith("  - "));
    // §4.1's general rule: the half a row does not carry is the colon and its number. The
    // position segment still prints, so the row reads section then summary, one space between.
    expect(rowsOf({ section: "§2.5", summary: "the count is derived twice" })).toEqual([
      "  - §2.5 the count is derived twice",
    ]);
    // The neighbour differs in ONE cell: with the line written, the colon and its number appear
    // and the two segments keep their one space.
    expect(rowsOf({ section: "§2.5", line: 12, summary: "the count is derived twice" })).toEqual([
      "  - §2.5:12 the count is derived twice",
    ]);
  });

  it("holds the ruling branch off the END WORD, never the op", () => {
    const lines = (one: BoardRound): readonly string[] =>
      board
        .render(
          boardValue({
            rows: [occupancy(), docRow("plan", { rounds: [one] })],
            current: "plan",
          }),
        )
        .filter((row) => row.includes("stuck:") || row.startsWith("  current:"));
    // A work round stopped by a ruling is a carrier too: the family is read off the stop word.
    expect(
      lines(round({ op: "implement", cycle: 2, passed: false, blockers: { kind: "held" } })),
    ).toEqual([
      "  current: plan · blockers: held by rulings",
      "  stuck: plan · implement 2 · held by rulings",
    ]);
    expect(
      lines(round({ op: "fix", cycle: 4, passed: false, blockers: { kind: "held" } })),
    ).toContain("  stuck: plan · fix 4 · held by rulings");
    // A REVIEW round can end in the same family — the quantifier slot swaps, the op stays.
    const review = lines(
      round({ op: "review", cycle: 1, passed: false, blockers: { kind: "held" } }),
    );
    expect(review).toContain("  stuck: plan · review 1 · held by rulings");
    // No count and no continuation row: the carrier produces no findings on this branch.
    expect(review.join("\n")).not.toContain("blockers 2");
    expect(review.join("\n")).not.toContain("  - ");
  });

  it("treats an unreadable carrier as stuck, printing no continuation row", () => {
    const rows = board.render(
      boardValue({
        rows: [
          occupancy(),
          docRow("plan", {
            rounds: [
              round({
                op: "review",
                passed: false,
                findings: { kind: "unreadable" },
                blockers: { kind: "unreadable" },
              }),
            ],
          }),
        ],
        current: "plan",
      }),
    );
    expect(rows).toContain("  stuck: plan · review 1 · carriers unreadable");
    expect(rows.filter((row) => row.startsWith("  - "))).toHaveLength(0);
    // `?` is a reading, not the absence glyph — the same round answers both faces.
    expect(conclusionOf(rows)).toBe("  current: plan · blockers: ?");
  });

  it("clears the section when a later round passes — the selector reads the LAST round", () => {
    const rows = board.render(
      boardValue({
        rows: [
          occupancy(),
          docRow("plan", {
            rounds: [
              round({ op: "implement", cycle: 1, passed: false, blockers: { kind: "held" } }),
              round({ op: "review", cycle: 2 }),
            ],
          }),
        ],
        current: "plan",
      }),
    );
    expect(rows.join("\n")).not.toContain("stuck:");
    expect(conclusionOf(rows)).toBe("  current: plan · blockers: 0");
  });

  it("takes the node board's first stuck row in display order, a wave row included", () => {
    const rows = board.render(
      boardValue({
        rows: [
          occupancy(),
          docRow("charter"),
          docRow("phase-spec", { rounds: [round({ op: "review", cycle: 1 })] }),
          docRow("plan"),
          waveRow([1], false, true, [round({ op: "review", cycle: 1 })]),
          waveRow([2], false, true),
          waveRow([3], true, false, [blocking()]),
          branchRow("open"),
        ],
        current: "plan",
      }),
    );
    // A wave row carries its own rounds, so it is a candidate; the healthy rows above it are not.
    expect(rows).toContain("  stuck: wave W3 · review 3 · blockers 2");
    expect(rowCellsOf(rows, "wave W3")[5]).toBe("2");
    expect(conclusionOf(rows)).toBe("  current: plan · blockers: 2 (wave W3)");
  });

  it("never falls back to `current:` when a LATER phase row is the one stuck", () => {
    const healthy = programPhase({
      shortName: "P54",
      ordinal: [54],
      cells: [{ key: "plan", rounds: [round({ op: "review", cycle: 1 })] }],
    });
    const stuck = programPhase({
      shortName: "P55",
      ordinal: [55],
      cells: [{ key: "plan", rounds: [blocking()] }],
    });
    const rows = board.renderProgram(programValue({ phases: [healthy, stuck], current: "P54" }));
    expect(rows).toContain("  stuck: P55/plan · review 3 · blockers 2");
    expect(conclusionOf(rows)).toBe("  current: P54 · blockers: 2 (P55/plan)");
  });

  it("reports a `charter` row stuck while the read document is healthy — both boards", () => {
    const node = board.render(
      boardValue({
        rows: [
          occupancy(),
          docRow("charter", { rounds: [blocking()] }),
          docRow("phase-spec", { rounds: [round({ op: "review", cycle: 2 })] }),
          docRow("plan"),
        ],
        current: "spec",
      }),
    );
    expect(node).toContain("  stuck: charter · review 3 · blockers 2");
    expect(rowCellsOf(node, "charter")[5]).toBe("2");
    expect(rowCellsOf(node, "spec")[5]).toBe("0");
    expect(conclusionOf(node)).toBe("  current: spec · blockers: 2 (charter)");
    // The program board's candidate set opens with the same row, and its label has no phase
    // child to name: it is `charter`, exactly as on the node board.
    const program = board.renderProgram(
      programValue({
        rows: [occupancy(), docRow("charter", { rounds: [blocking()] })],
        phases: [
          programPhase({
            shortName: "P54",
            ordinal: [54],
            cells: [{ key: "plan", rounds: [round({ op: "review", cycle: 1 })] }],
          }),
        ],
        current: "P54",
      }),
    );
    expect(program).toContain("  stuck: charter · review 3 · blockers 2");
    expect(conclusionOf(program)).toBe("  current: P54 · blockers: 2 (charter)");
  });

  it("prints the stuck `charter` row when every phase is Done — the first arm over the third", () => {
    const rows = board.renderProgram(
      programValue({
        rows: [occupancy(), docRow("charter", { rounds: [blocking()] })],
        phases: [
          programPhase({
            shortName: "P54",
            ordinal: [54],
            done: true,
            status: { design: ["done"], plan: ["done"] },
          }),
        ],
        registration: registrationOf({ done: { kind: "count", n: 1, latest: "P54" } }),
        current: null,
      }),
    );
    expect(conclusionOf(rows)).toBe("  current: — · blockers: 2 (charter)");
    expect(rows).toContain("  stuck: charter · review 3 · blockers 2");
    expect(rows.join("\n")).not.toContain("blockers: —");
    expect(rows.join("\n")).not.toContain("blockers: 0");
  });

  it("prints `current: — · blockers: —` when no row is current and none is stuck", () => {
    const docRel = "docs/kairos/specs/2026-01-01-x-p56-design.md";
    const rows = board.renderProgram(
      programValue({
        phases: [
          programPhase({
            shortName: "P54",
            ordinal: [54],
            done: true,
            status: { design: ["done"], plan: ["done"] },
          }),
        ],
        registration: registrationOf({
          done: { kind: "count", n: 1, latest: "P54" },
          unregistered: [{ rel: docRel as unknown as RepoPath }],
        }),
        current: null,
      }),
    );
    expect(conclusionOf(rows)).toBe("  current: — · blockers: —");
    expect(rows.join("\n")).not.toContain("stuck:");
    expect(rows.join("\n")).not.toContain("blockers: 0");
    // The `unregistered` row prints its own `rel` in the table and nowhere else.
    expect(conclusionOf(rows)).not.toContain("2026-01-01-x-p56-design");
    expect(rows.join("\n")).toContain(docRel);
  });

  it("keeps an `unregistered` row out of the report-row set — its cell stays `—`", () => {
    const docRel = "docs/kairos/specs/2026-01-01-x-p56-design.md";
    const registered = programPhase({
      shortName: "P54",
      ordinal: [54],
      cells: [{ key: "plan", rounds: [round({ op: "review", cycle: 1 })] }],
    });
    // The excluded row carries the only blocking round on this board; its `findings` are zero so
    // the count cannot reach a cell from the other side either.
    const unregistered = programPhase({
      shortName: null,
      ordinal: null,
      cells: [
        {
          key: "plan",
          rounds: [blocking({ findings: { kind: "count", n: 0 } }, [{ summary: "x" }])],
        },
      ],
    });
    const rows = board.renderProgram(
      programValue({
        phases: [registered, unregistered],
        registration: registrationOf({ unregistered: [{ rel: docRel as unknown as RepoPath }] }),
        current: "P54",
      }),
    );
    // The row's state cell stays empty (there is no cell to read), so it reads back as five
    // cells: the `rel`, then four absence glyphs.
    expect(cellsOf(rows.find((row) => row.includes(docRel)) ?? "").slice(1)).toEqual([
      "—",
      "—",
      "—",
      "—",
    ]);
    expect(rows.join("\n")).not.toContain("stuck:");
    expect(conclusionOf(rows)).toBe("  current: P54 · blockers: 0");
    // The exclusion is a decision, not a consequence of the row holding no round: the count it
    // carries appears on NO face of this board.
    expect(rows.join("\n")).not.toMatch(/\b2\b/);
  });

  it("reads `current:` off the value, and keeps both cells on ONE line", () => {
    const rows = [
      occupancy(),
      docRow("phase-spec", { rounds: [round({ op: "review", cycle: 1 })] }),
      docRow("plan"),
    ];
    // The same rows, two targets: `current:` is the value's, never a guess off the printed rows.
    const spec = board.render(boardValue({ rows, current: "spec" }));
    const plan = board.render(boardValue({ rows, current: "plan" }));
    expect(conclusionOf(spec)).toBe("  current: spec · blockers: 0");
    // A row with no round answers the absence glyph — `0` is the read-and-zero byte alone.
    expect(conclusionOf(plan)).toBe("  current: plan · blockers: —");
    expect(conclusionOf(spec)).toBe(
      `  ${WORDS.board.conclusion.current} spec${words.capsuleSeparator()}${WORDS.board.conclusion.blockers} 0`,
    );
    expect(
      spec.filter(
        (row) =>
          row.startsWith("  current:") ||
          row.startsWith("  blockers:") ||
          row.startsWith("  next:"),
      ).length,
    ).toBe(2);
  });

  it("places the conclusion first below the header at `brief`, between the fact block and the table at `standard`", () => {
    const value = boardValue({
      rows: [occupancy(), docRow("plan", { rounds: [round({ op: "review", cycle: 1 })] })],
      facts: { ...NO_FACTS, orphans: ["draft.json"] },
      current: "plan",
    });
    const brief = board.render(value, { detail: "brief" });
    expect(brief.slice(1).find((row) => row.trim() !== "")).toBe("  current: plan · blockers: 0");
    const standard = board.render(value);
    const at = standard.findIndex((row) => row.startsWith("  current:"));
    // One blank column is the board's separator between sections: the fact block's last row sits
    // above it, the table's head below it.
    expect(standard[at - 1]).toBe("");
    expect(standard[at - 2]).toContain("orphan: draft.json");
    expect(standard[at + 1]).toBe("");
    expect(cellsOf(standard[at + 2] ?? "")).toEqual(HEADER_CELLS);
  });

  it("stands the `stuck:` section after the table and before the artifact rows", () => {
    const rows = board.render(
      boardValue({
        rows: [occupancy(), docRow("plan", { rounds: [blocking()] })],
        observed: [
          observation({
            kind: "misplaced",
            path: rel(".kairos/cdd/p9/plan-review-1.c1.rulings.md"),
            names: [rel(".kairos/cdd/p9/plan-review-1-a1.c1.rulings.md")],
          }),
        ],
        current: "plan",
      }),
    );
    const index = (needle: string): number => rows.findIndex((row) => row.includes(needle));
    expect(index("stuck:")).toBeGreaterThan(index("branch"));
    expect(index("stuck:")).toBeLessThan(index("art:"));
    expect(index("next:")).toBeGreaterThan(index("art:"));
    // `brief` prints no `stuck:` section at all — the conclusion's one reading answers instead.
    const brief = board
      .render(boardValue({ rows: [occupancy(), docRow("plan", { rounds: [blocking()] })] }), {
        detail: "brief",
      })
      .join("\n");
    expect(brief).not.toContain("stuck:");
    expect(brief).toContain("blockers: 2");
  });

  it("closes the board on the legend at `standard` and `full`, and prints none at `brief`", () => {
    const node = boardValue({ rows: [occupancy(), docRow("plan")], current: "plan" });
    for (const detail of ["standard", "full"] as const) {
      expect(tailOf(board.render(node, { detail })).startsWith("progress:"), detail).toBe(true);
      expect(tailOf(board.renderProgram(programValue(), { detail })).startsWith("progress:")).toBe(
        true,
      );
    }
    expect(board.render(node, { detail: "brief" }).join("\n")).not.toContain("progress:");
    expect(board.renderProgram(programValue(), { detail: "brief" }).join("\n")).not.toContain(
      "progress:",
    );
  });

  it("prints the folded row set at `brief` — both boards", () => {
    const node = board.render(
      boardValue({
        rows: [
          occupancy(),
          { kind: "next", hop: FIX_HOP },
          docRow("plan", { rounds: [blocking()] }),
        ],
        facts: { ...NO_FACTS, orphans: ["draft.json"] },
        observed: [
          observation({ kind: "ok", path: rel(".kairos/cdd/p9/plan-review-1.c1.rulings.json") }),
        ],
        current: "plan",
      }),
      { detail: "brief" },
    );
    expect(node[0]).toBe("cdd inspect board: p9");
    expect(node[2]).toBe("  current: plan · blockers: 2");
    const nodeBody = node.join("\n");
    for (const folded of ["version/tasks/wave", "stuck:", "art:", "orphan:", "notes:"])
      expect(nodeBody, folded).not.toContain(folded);
    for (const row of ["in-flight:", "next:", "reason:"]) {
      expect(
        node.filter((line) => line.startsWith(`  ${row}`)),
        row,
      ).toHaveLength(1);
    }
    // The node board prints no `done` line: its row set has no charter registration in it.
    expect(nodeBody).not.toContain("done");

    const program = board.renderProgram(
      programValue({
        phases: [
          programPhase({
            shortName: "P54",
            ordinal: [54],
            cells: [{ key: "plan", rounds: [blocking()] }],
          }),
        ],
        registration: registrationOf({
          done: { kind: "count", n: 1, latest: "P53" },
          missing: [
            {
              id: "P53",
              file: "2026-01-01-p53-design.md",
              status: { design: ["done"], plan: ["pending"] },
            },
          ],
        }),
        current: "P54",
      }),
      { detail: "brief" },
    );
    expect(program[2]).toContain("current: P54");
    const programBody = program.join("\n");
    expect(programBody).toContain("done 1 · latest P53");
    for (const folded of ["version/tasks/wave", "missing:", "stuck:", "art:"])
      expect(programBody, folded).not.toContain(folded);
    for (const row of ["in-flight:", "next:    done", "reason:  (none)"]) {
      expect(
        program.filter((line) => line.startsWith(`  ${row}`)),
        row,
      ).toHaveLength(1);
    }
  });

  it("answers an unreadable charter table with one note line, no state column and `done —`", () => {
    const rows = board.renderProgram(
      programValue({
        // A document that paired with no registration row: the table prints no phase row at all.
        phases: [
          programPhase({ shortName: null, ordinal: null, status: { design: [], plan: [] } }),
        ],
        registration: registrationOf({ done: { kind: "unreadable" } }),
        current: null,
      }),
    );
    const body = rows.join("\n");
    const note = rows.findIndex((row) => row.startsWith("  phases: unreadable"));
    expect(note).toBeGreaterThan(-1);
    expect(rows[note]).toBe(`  ${words.boardWords().charterUnreadable}`);
    // The counting line degrades to the same absent byte, and `done 0` never appears.
    expect(body).toContain("done —");
    expect(body).not.toContain("done 0");
    // Zero phase rows: `?` never forms a state column, and the `unregistered` family is silent.
    expect(phaseCellsOf(rows)).toHaveLength(0);
    expect(body).not.toContain("unregistered");
    expect(conclusionOf(rows)).toBe("  current: — · blockers: —");
    // Its place is the `stuck:` slot: after the table region, before the contract rows.
    expect(rows.findIndex((row) => row.startsWith("  done "))).toBeLessThan(note);
    expect(rows.findIndex((row) => row.startsWith("  in-flight:"))).toBeGreaterThan(note);
  });

  it("reads the SAME first stuck child in the cell and in the section", () => {
    const phase = programPhase({
      cells: [
        {
          key: "spec",
          rounds: [
            round({
              op: "review",
              passed: false,
              findings: { kind: "unreadable" },
              blockers: { kind: "unreadable" },
            }),
          ],
        },
        // A LATER child blocking: the earlier unreadable one outranks it, and its count is printed
        // on no face of this board.
        { key: "plan", rounds: [blocking({ findings: { kind: "count", n: 0 } })] },
      ],
    });
    const rows = board.renderProgram(programValue({ phases: [phase], current: "P9" }));
    expect(phaseCellsOf(rows)[0]?.[5]).toBe("?");
    expect(rows).toContain("  stuck: P9/spec · review 1 · carriers unreadable");
    // The report row is the stuck CHILD line, not the phase row `current:` names — so the
    // reading says whose it is.
    expect(conclusionOf(rows)).toBe("  current: P9 · blockers: ? (P9/spec)");
    expect(rows.join("\n")).not.toMatch(/\b2\b/);
  });
  it("prints all three contract rows on a tree with no hop — one order, one row each", () => {
    // The contract family is §1.1's: three rows on both boards at every depth. The count is the
    // section's, never the hop's — an absent hop degrades BOTH value slots and drops no row.
    const noHop = { kind: "next", hop: null } as unknown as BoardRow;
    const value = boardValue({ rows: [occupancy(), noHop, docRow("plan")], current: "plan" });
    const brief = board.render(value, { detail: "brief" });
    expect(brief).toContain("  next:    (none)");
    expect(brief).toContain("  reason:  (none)");
    for (const row of ["in-flight:", "next:", "reason:"]) {
      expect(
        brief.filter((line) => line.startsWith(`  ${row}`)),
        row,
      ).toHaveLength(1);
    }
    // The one order: the holder opens the section and the pair closes it, at every depth.
    const body = board.render(value);
    const index = (needle: string): number => body.findIndex((row) => row.startsWith(needle));
    expect(index("  in-flight:")).toBeLessThan(index("  current:"));
    expect(index("  current:")).toBeLessThan(index("  next:"));
    expect(index("  next:")).toBeLessThan(index("  reason:"));
    expect(body.filter((row) => row.startsWith("  reason:"))).toHaveLength(1);
  });

  it("reads a row's rounds off the ledger when its document head did not read", () => {
    const rows = board.render(
      boardValue({
        rows: [occupancy(), docRow("phase-spec", { doc: null, rounds: [blocking()] })],
        current: "spec",
      }),
    );
    // The two header cells are the unreadable glyph — `?` is a conclusion about a carrier, and
    // the absence glyph is not it — while the three round cells read the ledger the section reads.
    expect(rowCellsOf(rows, "spec")).toEqual(["spec", "?", "?", "review 1 ✗", "2", "2"]);
    // One row, one reading: the table's `blockers` cell and the section's count agree.
    expect(rows).toContain("  stuck: spec · review 3 · blockers 2");
    expect(conclusionOf(rows)).toBe("  current: spec · blockers: 2");
  });

  it("walks the table's own phase row set — a Done phase is no report row", () => {
    const done = programPhase({
      shortName: "P54",
      ordinal: [54],
      done: true,
      status: { design: ["done"], plan: ["done"] },
      cells: [{ key: "branch", rounds: [blocking()] }],
    });
    const counted = board.renderProgram(
      programValue({
        phases: [done],
        registration: registrationOf({ done: { kind: "count", n: 1, latest: "P54" } }),
        current: null,
      }),
    );
    // The tail line counts a Done phase, so the table folds its row — and the search that names
    // the report row walks the SAME set, so it cannot name a row the reader cannot find above.
    expect(phaseCellsOf(counted)).toHaveLength(0);
    expect(counted.join("\n")).not.toContain("stuck:");
    expect(conclusionOf(counted)).toBe("  current: — · blockers: —");
    // The neighbour arm: §2.3's `missing` exception prints that very row, so the search sees it.
    const defective = board.renderProgram(
      programValue({
        phases: [done],
        registration: registrationOf({
          done: { kind: "count", n: 0 },
          missing: [
            {
              id: "P54",
              file: "2026-01-01-p54-design.md",
              status: { design: ["done"], plan: ["pending"] },
            },
          ],
        }),
        current: "P54",
      }),
    );
    expect(phaseCellsOf(defective)).toHaveLength(1);
    expect(defective).toContain("  stuck: P54/branch · review 3 · blockers 2");
  });
});

describe("the brief", () => {
  const brief = new BriefRenderer();

  /** A two-task `####`-shape plan with a `## Constraints` section — the projection and the
   *  mirror's shared input. Document order is 1 then 2, so a pin can request `[2, 1]` and see
   *  whose order the brief follows. */
  const PLAN = [
    "---",
    "title: A plan",
    "doc-type: plan",
    "version: v1.0",
    "---",
    "",
    "## Constraints",
    "",
    "- keep the engine single-authored",
    "",
    "### Task 1: the first",
    "",
    "#### Objective",
    "do the first thing",
    "",
    "#### Steps",
    "- touch a file — checkable: the file exists",
    "",
    "### Task 2: the second",
    "",
    "#### Objective",
    "do the second thing",
    "",
    "#### Steps",
    "- touch the other file — checkable: the file exists",
    "",
  ].join("\n");

  /** The plan's ONE parse, as the caller hands it over — the short renderer owns no parser. */
  const blocksOf = () => BriefRenderer.blocksOf(PLAN);

  it("projects the same plan to the same bytes twice — no render state rides the reviewed digest", () => {
    const first = brief.taskBody(PLAN, blocksOf(), [1]);
    expect(brief.taskBody(PLAN, blocksOf(), [1])).toBe(first);
    const pair = brief.taskBody(PLAN, blocksOf(), [1, 2]);
    expect(brief.taskBody(PLAN, blocksOf(), [1, 2])).toBe(pair);
  });

  it("opens the projection on the first requested `### Task …` heading — zero preamble", () => {
    const body = brief.taskBody(PLAN, blocksOf(), [1]);
    expect(body.split("\n")[0]).toBe("### Task 1: the first");
    expect(body).not.toMatch(/^---/);
    expect(body).not.toContain("## Constraints");
  });

  it("slices a block's `####` children whole — the boundary is the next rank-3 heading", () => {
    const body = brief.taskBody(PLAN, blocksOf(), [1]);
    expect(body).toContain("#### Objective\ndo the first thing");
    expect(body).toContain("#### Steps\n- touch a file — checkable: the file exists");
    expect(body).not.toContain("### Task 2");
  });

  it("appends the `## Constraints` mirror and then the notes tail, each verbatim", () => {
    const body = brief.taskBody(PLAN, blocksOf(), [1]);
    const bytes = brief.render(PLAN, blocksOf(), [1], ["the round left one note"]);
    expect(bytes.startsWith(`${body}\n\n## Constraints`)).toBe(true);
    expect(bytes).toContain("- keep the engine single-authored");
    expect(bytes.endsWith("\n## Notes\nthe round left one note\n")).toBe(true);
    // No notes: the file closes on the mirror instead of an empty heading.
    const bare = brief.render(PLAN, blocksOf(), [1]);
    expect(bare.endsWith("## Constraints\n\n- keep the engine single-authored\n")).toBe(true);
    expect(bare).not.toContain("## Notes");
  });

  it("keeps the CALLER's order — a reversed request is not re-sorted into document order", () => {
    const reversed = brief.taskBody(PLAN, blocksOf(), [2, 1]);
    expect(reversed.split("\n")[0]).toBe("### Task 2: the second");
    expect(reversed.indexOf("### Task 2")).toBeLessThan(reversed.indexOf("### Task 1"));
    // The unreversed request answers the other order: the INPUT moved it, not the plan.
    const ordered = brief.taskBody(PLAN, blocksOf(), [1, 2]);
    expect(ordered.indexOf("### Task 1")).toBeLessThan(ordered.indexOf("### Task 2"));
  });

  it("blocks both products when a requested task is absent — one refusal, two consumers", () => {
    expect(() => brief.taskBody(PLAN, blocksOf(), [1, 5])).toThrow(/task 5 not found/);
    expect(() => brief.render(PLAN, blocksOf(), [1, 5])).toThrow(/task 5 not found/);
  });
});

/** The passing preview's fact set for a wave implement round — the read's own values, on
 *  the repo-relative basis. */
const wavePass = (over: Partial<PreviewPass> = {}): PreviewPass => ({
  frame: passFrame(),
  commandPath: "round implement",
  host: "pi",
  brief: ".kairos/cdd/p9/tasks-1-brief.md",
  writes: [
    ".kairos/cdd/p9/tasks-1-implement-1.json",
    ".kairos/cdd/p9/tasks-1-implement-1-report.md",
    ".kairos/cdd/p9/tasks-1-implement-1-test-evidence.json",
  ],
  ledger: { row: 'progress.waves["1"]', op: "implement" },
  ...over,
});

describe("the preview", () => {
  const preview = new Preview(words, route);

  it("renders the pass block as the header plus five rows, with no route and no checked face", () => {
    const rows = preview.passBlock(wavePass());
    expect(rows[0]).toBe("cdd round implement: preview (no repo changes)");
    const labels = rows.slice(1).map((row) => row.trim().split(":")[0]);
    expect(labels).toEqual(["step", "reads", "would write", "would record", "child"]);
    expect(rows.join("\n")).not.toContain("next:");
    expect(rows.join("\n")).not.toContain("checked:");
    expect(rows.join("\n")).toContain("pi -p --mode text");
    expect(rows.join("\n")).toContain("would re-render from the current plan");
  });

  it("prints the recorded passing cell byte for byte", () => {
    // The frozen face 7 (`f7.preview.passing.stdout`): the names the round WOULD write are
    // repo-relative, the carrier is the draft the child lands (never the sealed `final`),
    // and the ledger row is the document's own key. A renderer that composed any of those —
    // or that appended a slot the naming rule does not prescribe — reds here.
    expect(preview.passBlock(wavePass()).join("\n")).toBe(
      [
        "cdd round implement: preview (no repo changes)",
        "  step:        implement round 1 — wave 1",
        "  reads:       .kairos/cdd/p9/tasks-1-brief.md (would re-render from the current plan)",
        "  would write: .kairos/cdd/p9/tasks-1-implement-1.json · .kairos/cdd/p9/tasks-1-implement-1-report.md · .kairos/cdd/p9/tasks-1-implement-1-test-evidence.json",
        '  would record: progress.waves["1"].rounds += { op: implement, cycle: 1, attempt: 1 }',
        "  child:       pi -p --mode text --no-session --exclude-tools bg_*",
      ].join("\n"),
    );
  });

  it("updates pi's child row with the deny flag and appends no deny flag to claude's argv", () => {
    // pi's declared flag and comma-joined value token appear exactly where the frame puts
    // them; claude's env-variable branch appends zero deny argv tokens.
    const childRowOf = (host: string): string | undefined =>
      preview.passBlock(wavePass({ host })).find((row) => row.trimStart().startsWith("child:"));
    expect(childRowOf("pi")).toBe(
      "  child:       pi -p --mode text --no-session --exclude-tools bg_*",
    );
    const claudeRow = childRowOf("claude");
    expect(claudeRow).toBe(
      "  child:       claude -p --output-format text --dangerously-skip-permissions --exclude-dynamic-system-prompt-sections --no-session-persistence",
    );
    expect(claudeRow).not.toContain("--exclude-tools");
    expect(childRowOf("")).toBe("  child:       ");
  });

  it("prints a document round's two write slots and its own ledger row key", () => {
    // The doc-shape arm: a `fix` round on a phase specification prescribes NO evidence file
    // (`ArtifactIdentity.prescribedOf` drops it, and the renderer never adds one), and the
    // row key is the document word — the same spelling the persisted document holds.
    const rows = preview.passBlock(
      wavePass({
        frame: docFixFrame(),
        brief: "docs/kairos/specs/p9-design.md",
        writes: [
          ".kairos/cdd/p9/phase-spec-fix-1.json",
          ".kairos/cdd/p9/phase-spec-fix-1-report.md",
        ],
        ledger: { row: 'progress.waves["phase-spec"]', op: "fix" },
      }),
    );
    expect(rows[3]).toBe(
      "  would write: .kairos/cdd/p9/phase-spec-fix-1.json · .kairos/cdd/p9/phase-spec-fix-1-report.md",
    );
    expect(rows[4]).toBe(
      '  would record: progress.waves["phase-spec"].rounds += { op: fix, cycle: 1, attempt: 1 } · reviewedRevision(doc)',
    );
    expect(rows.join("\n")).not.toContain("test-evidence");
  });

  it("prints the refs table as a material row in the brief's own bytes, and none when absent", () => {
    // The pair the acceptance names: the passing block's material row and the paragraph the
    // landed brief appends are ONE value (`PreviewPass.refs` / `BriefLanding.refs`), so the row
    // prints that value verbatim behind the label column's two-space indent — never a second
    // rendering of the table. `AdvanceReads#brief` appends the very same `table` bytes as its
    // own paragraph, which is why a re-derived row could disagree about a single character.
    const table = "refs: 2 resolved · 0 unresolved — docs/kairos/gone.md (line 4)";
    const withTable = preview.passBlock(wavePass({ refs: table }));
    expect(withTable.at(-1)).toBe(`  ${table}`);
    // The row set is otherwise unchanged: without a table the block is the header plus five
    // rows, and the material row is the ONE row a present table adds.
    const bare = preview.passBlock(wavePass());
    expect(bare).toHaveLength(6);
    expect(withTable).toHaveLength(bare.length + 1);
    expect(withTable.slice(0, bare.length)).toEqual(bare);
    // An EMPTY table is the absent cell, not a row of nothing (`refsOf` answers "" for a round
    // with no target document).
    expect(preview.passBlock(wavePass({ refs: "" }))).toEqual(bare);
  });

  it("appends the orphan drafts to the reads row, and zero bytes when there are none", () => {
    const bare = preview.passBlock(wavePass({ host: "" }));
    expect(bare[2]).not.toContain("orphan drafts");
    const withOrphans = preview.passBlock(wavePass({ host: "", orphans: ["a.json", "b.json"] }));
    expect(withOrphans[2]?.endsWith(" · orphan drafts: a.json · b.json")).toBe(true);
    expect(withOrphans[0]).toBe(bare[0]);
  });

  it("renders the lock row for a live holder and leaves a dead record to the checked face", () => {
    const summary = words.checkedSummary(0, 0, 0);
    const free = preview.heldBlock("round implement", { kind: "absent", locked: false }, []);
    expect(free[1]).toBe(`  lock: ${words.inFlightWords().free}`);
    expect(free[2]).toBe(summary);
    const held = preview.heldBlock(
      "round implement",
      { kind: "held", record: holder(), alive: true, targetGone: [] },
      [],
    );
    expect(held[1]).toBe(`  lock: ${words.inFlightLock(holder())}`);
    expect(held).toHaveLength(3);
    // A DEAD record prints neither the identity row nor a hint: one state, one home — the
    // `checked:` face's `in-flight:` row names it (and it is printed unconditionally, so the
    // title alone is left with no rows checked). The fourth state rides the same row's own
    // reading, so the block is byte-identical whether a target fact is missing or not.
    const dead = preview.heldBlock(
      "round implement",
      { kind: "held", record: holder(), alive: false, targetGone: [] },
      [],
    );
    expect(dead).toEqual(["cdd round implement: preview (no repo changes)", summary]);
    const gone = preview.heldBlock(
      "round implement",
      { kind: "held", record: holder(), alive: false, targetGone: ["plan"] },
      [],
    );
    expect(gone).toEqual(dead);
  });

  it("prints no identity row for a record absent while its carrier stands — and the free row without one", () => {
    // The tree claims no HOLDER either way, so the identity row has nothing to name; the two
    // absences still differ. With the carrier on disk the block is byte-identical to a dead
    // record's — the lock row would name a holder that does not exist — while a bare absence
    // prints the free row: not every absence is a holder's ghost.
    const summary = words.checkedSummary(0, 0, 0);
    const carrierOnly = preview.heldBlock("round implement", { kind: "absent", locked: true }, []);
    expect(carrierOnly).toEqual(["cdd round implement: preview (no repo changes)", summary]);
    const free = preview.heldBlock("round implement", { kind: "absent", locked: false }, []);
    expect(free[1]).toBe(`  lock: ${words.inFlightWords().free}`);
  });

  it("appends the corrupt-lock sentence after the lock row when the lock is still on disk", () => {
    const rows = preview.heldBlock("round implement", { kind: "corrupt", locked: true }, []);
    expect(rows.slice(0, 3)).toEqual([
      "cdd round implement: preview (no repo changes)",
      `  lock: ${words.inFlightWords().lockOnly}`,
      words.inFlightWords().corruptLocked,
    ]);
    expect(rows.at(-1)).toBe(words.checkedSummary(0, 0, 0));
    expect(
      preview.heldBlock("round implement", { kind: "corrupt", locked: false }, []),
    ).toHaveLength(3);
  });

  it("renders the blocked block from the route face's body and details, checked at the tail", () => {
    const verdict: PreFlightVerdict = {
      ok: false,
      gate: "doc-contract",
      reason: "doc-contract",
      details: ["presence@title: the title is missing"],
      order: [],
      checked: [{ row: "tree-clean", reading: { kind: "ran" } }],
    };
    const rows = preview.blockedBlock(
      "round review",
      { body: route.refusalBody(verdict), details: route.refusalDetails(verdict) },
      verdict.checked,
    );
    expect(rows[0]).toBe("cdd round review: preview (no repo changes)");
    expect(rows[1]).toBe(`  ${words.refusalWords().token}  ${route.refusalBody(verdict)}`);
    expect(rows[2]).toBe("  presence@title: the title is missing");
    expect(rows.slice(3)).toEqual(route.checkedBlock(verdict.checked));
  });

  it("carries the same checked bytes a real dispatch prints, at the tail of both refusal blocks", () => {
    const checked: readonly CheckedRow[] = [{ row: "tree-clean", reading: { kind: "ran" } }];
    const block = route.checkedBlock(checked);
    expect(
      preview
        .heldBlock("round implement", { kind: "absent", locked: false }, checked)
        .slice(-block.length),
    ).toEqual(block);
    expect(
      preview
        .blockedBlock("round implement", { body: "body", details: [] }, checked)
        .slice(-block.length),
    ).toEqual(block);
  });

  it("folds the held and blocked tails by default and restores the full block under `all`", () => {
    const checked: readonly CheckedRow[] = [
      { row: "tree-clean", reading: { kind: "ran" } },
      { row: "link", reading: { kind: "rule", result: "failed", count: 1 } },
    ];
    const folded = ["checked: 1 passed · 1 failed · 0 skipped", "  link: failed"];
    const full = ["checked:", "  tree-clean", "  link: failed"];
    const held = preview.heldBlock("round implement", { kind: "absent", locked: false }, checked);
    expect(held.slice(-folded.length)).toEqual(folded);
    const heldAll = preview.heldBlock(
      "round implement",
      { kind: "absent", locked: false },
      checked,
      false,
      "all",
    );
    expect(heldAll.slice(-full.length)).toEqual(full);
    const blocked = preview.blockedBlock("round implement", { body: "body", details: [] }, checked);
    expect(blocked.slice(-folded.length)).toEqual(folded);
    const blockedAll = preview.blockedBlock(
      "round implement",
      { body: "body", details: [] },
      checked,
      false,
      "all",
    );
    expect(blockedAll.slice(-full.length)).toEqual(full);
    // The pass block carries no checked tail at all — the diagnostic stream owns those rows.
    expect(preview.passBlock(wavePass({})).some((line) => line.startsWith("checked:"))).toBe(false);
  });
});

describe("the init face's four exits", () => {
  const renderer = new InitRenderer(words);
  const steps: readonly ProvisionStep[] = [
    { packageName: "superpowers", tier: "core", argv: ["claude", "plugin", "install", "a"] },
    { packageName: "kairos", tier: "core", argv: ["pi", "plugin", "install", "b"] },
  ];
  const facts = (): InitFacts => ({ host: "claude", shape: "install", recommended: false, steps });

  it("sends the preview block and the green summary to stdout", () => {
    const preview = renderer.preview(facts());
    expect(preview.every((line) => line.stream === "stdout")).toBe(true);
    expect(preview.map((line) => line.text)).toEqual([
      "would run: claude plugin install a",
      "would run: pi plugin install b",
      "init: 2 steps (claude · install) — dry run, nothing executed",
    ]);
    const green = renderer.green(facts());
    expect(green.every((line) => line.stream === "stdout")).toBe(true);
    expect(green[0]?.text).toBe("init: 2 steps ok (claude · install)");
  });

  it("renders one progress line per step, before that step's spawn", () => {
    expect(renderer.progress(facts(), 0).text).toBe(
      "init[1/2] claude · superpowers · plugin install a",
    );
    expect(renderer.progress(facts(), 1).stream).toBe("stdout");
  });

  it("sends the first-failure report's lines to stderr with the code it was handed", () => {
    const lines = renderer.failure(facts(), 1, 3);
    expect(lines.every((line) => line.stream === "stderr")).toBe(true);
    expect(lines[0]?.text).toBe("init[2/2] · pi plugin install b · exit 3");
    expect(renderer.failure(facts(), 1, 9)[0]?.text).toContain("exit 9");
    expect(lines).toHaveLength(1);
    const update = renderer.failure({ ...facts(), shape: "update" }, 0, 1);
    expect(update).toHaveLength(2);
    expect(update[1]?.text).toContain("without --update first");
  });

  it("renders one step line per step on both exits, differing only in the step and summary forms", () => {
    const preview = renderer.preview(facts()).map((line) => line.text);
    const progress = steps.map((_step, index) => renderer.progress(facts(), index).text);
    expect(preview.slice(0, steps.length)).toHaveLength(progress.length);
    for (const [index, line] of preview.slice(0, steps.length).entries()) {
      expect(line.startsWith("would run: ")).toBe(true);
      expect(progress[index]?.startsWith(`init[${index + 1}/2] `)).toBe(true);
      expect(line).not.toBe(progress[index]);
    }
    // The summary lines are the one other difference: the preview closes dry, the run closes ok.
    expect(preview.at(-1)).not.toBe(renderer.green(facts()).at(0)?.text);
  });

  it("renders the empty-tier info row identically on the preview and the green exit", () => {
    const recommended: InitFacts = { ...facts(), recommended: true, steps: [] };
    const preview = renderer.preview(recommended).map((line) => line.text);
    const green = renderer.green(recommended).map((line) => line.text);
    expect(preview.at(-1)).toBe("init: no recommended packages for claude");
    expect(green.at(-1)).toBe(preview.at(-1));
    expect(preview).toHaveLength(2);
    expect(green).toHaveLength(2);
  });
});

describe("the usage face", () => {
  /** One recorded usage-line call. */
  const recorded: string[] = [];
  const face = new UsageFace({
    words,
    usageLine: (commandPath) => {
      recorded.push(commandPath);
      return `Usage: cdd ${commandPath} [options]`;
    },
  });

  it("declares one row per union member, with a resolvable producer on every row", () => {
    // The member set is the union's own projection, so this compares the TABLE against the
    // members it serves — never the table against a hand-written subset of itself.
    expect(Object.keys(USAGE_BYTES).sort()).toEqual(Object.keys(USAGE_MEMBERS).sort());
    for (const member of Object.values(USAGE_MEMBERS)) {
      expect(USAGE_BYTES[member], member).toBeDefined();
      const row = USAGE_BYTES[member];
      const [module, symbol] = row.producer.split("#");
      expect(module?.length ?? 0).toBeGreaterThan(0);
      expect(symbol?.length ?? 0).toBeGreaterThan(0);
    }
    expect(Object.keys(FAILURE_REASONS).sort()).toEqual(Object.keys(FAILURE_VALUES).sort());
    for (const value of Object.values(FAILURE_VALUES)) {
      expect(FAILURE_REASONS[value], value).toBeInstanceOf(Function);
    }
  });

  it("prints the usage-shaped family as the injected line plus one error row", () => {
    const members: Record<string, unknown> = {
      "missing-tasks": { kind: "missing-tasks" },
      "missing-skeleton-target": { kind: "missing-skeleton-target" },
      "extra-target": { kind: "extra-target", target: "x.md" },
      "missing-plan-or-spec": { kind: "missing-plan-or-spec" },
      "unknown-task": { kind: "unknown-task", command: "implement", task: 7 },
      "dry-run-scope": { kind: "dry-run-scope", command: "board" },
      "read-failure": { kind: "read-failure", target: "docs/a.md" },
      "write-failure": { kind: "write-failure", target: "docs/b.md" },
      "base-conflict": { kind: "base-conflict", existing: "develop" },
    };
    for (const [name, reason] of Object.entries(members)) {
      recorded.length = 0;
      const report = face.report({ kind: "usage", reason: reason as never }, "round implement");
      expect(report.exitCode, name).toBe(2);
      expect(report.stream, name).toBe("stderr");
      const lines = report.text.split("\n").filter((line) => line !== "");
      expect(lines).toHaveLength(2);
      expect(lines[0], name).toBe("Usage: cdd round implement [options]");
      expect(lines[1], name).toMatch(/^error: /);
      expect(recorded, name).toEqual(["round implement"]);
      if (name === "unknown-task") {
        expect(lines[1]).toBe("error: cdd round implement: task 7 not found in the plan");
      }
    }
    expect(
      face.report(
        { kind: "usage", reason: { kind: "base-conflict", existing: "develop" } },
        "base set",
      ).text,
    ).toContain("error: cdd base set: base already set to develop — pass --force to override");
    expect(
      face.report(
        { kind: "usage", reason: { kind: "read-failure", target: "docs/a.md" } },
        "review",
      ).text,
    ).toContain("error: cannot read file: docs/a.md");
  });

  it("prints the single-line family with no usage line and no error prefix", () => {
    const misses = [
      { flag: "--plan", target: "docs/a.md" },
      { flag: "--spec", target: "docs/b.md" },
    ];
    recorded.length = 0;
    const unmatched = face.report(
      { kind: "usage", reason: { kind: "board-unmatched", misses } },
      "inspect board",
    );
    expect(unmatched.text).toBe(
      "cdd inspect board: no docs match --plan docs/a.md and --spec docs/b.md\n",
    );
    const unreadable = face.report(
      { kind: "usage", reason: { kind: "board-unreadable", flag: "--plan", target: "docs/a.md" } },
      "inspect board",
    );
    expect(unreadable.text).toBe("cdd inspect board: cannot read --plan docs/a.md\n");
    expect(unreadable.exitCode).toBe(2);
    const absent = face.report(
      { kind: "usage", reason: { kind: "base-absent", target: ".kairos/cdd/p9/base.json" } },
      "base get",
    );
    expect(absent.text).toBe(
      "cdd base get: missing or corrupt base artifact at .kairos/cdd/p9/base.json\n",
    );
    expect(recorded).toEqual([]);
  });

  it("translates every declared failure value into the one member that prints its bytes", () => {
    const values: readonly (readonly [FailureValue, string])[] = [
      [{ kind: "read-failure", target: "a.md" }, "read-failure"],
      [{ kind: "write-failure", target: "b.md" }, "write-failure"],
      [{ kind: "base-conflict", existing: "develop" }, "base-conflict"],
      [{ kind: "absent", target: "base.json" }, "base-absent"],
      [{ kind: "corrupt", target: "base.json" }, "base-absent"],
      [{ kind: "missing-target" }, "missing-skeleton-target"],
      [{ kind: "extra-target", target: "x.md" }, "extra-target"],
    ];
    for (const [value, member] of values) {
      expect(UsageFace.translate(value).kind, value.kind).toBe(member);
      const report = face.report(value, "cdd");
      expect(report.stream, value.kind).toBe(
        USAGE_BYTES[member as never] === undefined ? "?" : "stderr",
      );
      expect(report.text, value.kind).not.toBe("\n");
    }
    // The base artifact's two read variants land on ONE member, each carrying its own target.
    for (const target of ["one.json", "two.json"]) {
      expect(face.report({ kind: "absent", target }, "base get").text).toContain(`at ${target}`);
      expect(face.report({ kind: "corrupt", target }, "base get").text).toContain(`at ${target}`);
    }
    // The document slice's two values land on the two skeleton rows.
    expect(face.report({ kind: "missing-target" }, "schema get").text).toContain(
      "missing <target>",
    );
    // The row names the SHAPE the json face takes, never the caller's path: `unexpected
    // <target>` is the declared spelling, and the value adds nothing a reader repairs against.
    expect(face.report({ kind: "extra-target", target: "x.md" }, "schema get").text).toContain(
      "unexpected <target>",
    );
  });

  it("keeps the usage line out of this file — the injected face is its only source", () => {
    const source = readFileSync(path.join(RENDER_ROOT, "usage.ts"), "utf8");
    expect(source).not.toContain("Usage: ");
    expect(face.confirm("docs/a.md")).toEqual({
      stream: "stdout",
      text: "docs/a.md\n",
      exitCode: 0,
    });
  });
});

describe("the surface door", () => {
  it("hands every renderer to one caller over ONE word table", async () => {
    const cli = new Cli({ clock: CLOCK });
    expect(cli.route).toBeInstanceOf(RouteRenderer);
    expect(cli.board).toBeInstanceOf(BoardView);
    expect(cli.capsule).toBeInstanceOf(Capsule);
    // The capsule and the board read the SAME route face, so their `next:` bytes agree.
    const capsuleRows = cli.capsuleRows({
      status: "CHANGES_REQUESTED",
      handoff: "h",
      hop: FIX_HOP,
    });
    const boardRows = cli.boardRows(boardValue());
    expect(capsuleRows[1]).toBe(`next: ${route.nextValue(FIX_HOP)}`);
    expect(boardRows.join("\n")).toContain(`  next:    ${route.nextValue(FIX_HOP)}`);
    // The prompt bands arrive through the same door: a consumer byte never reaches into the
    // render folder, and both entries read the ONE declared table.
    expect(cli.prompts).toBeInstanceOf(PromptBandsRenderer);
    for (const mode of WORK_MODES) {
      expect(cli.prompt(mode)).toBe(new PromptBandsRenderer().prompt(mode));
    }
    for (const type of TARGET_TYPE_VALUES) {
      expect(cli.review(type)).toBe(new PromptBandsRenderer().review(type));
      expect(cli.review(type)).toContain(`**Criteria — ${type}:**`);
    }
  });

  it("routes a misuse through the usage face and names the brief off the frame", async () => {
    const cli = new Cli({ clock: CLOCK, usageLine: (path) => `Usage: cdd ${path}` });
    expect(
      cli.usageReport({ kind: "usage", reason: { kind: "read-failure", target: "a.md" } }).text,
    ).toContain("cannot read file: a.md");
    expect(
      cli.usageReport({ kind: "usage", reason: { kind: "missing-plan-or-spec" } }, "inspect board")
        .text,
    ).toBe("Usage: cdd inspect board\nerror: cdd inspect board: pass --plan and/or --spec\n");
    expect(cli.briefName(passFrame())).toBe("tasks-1-brief.md");
  });
});

describe("the render folder's wording discipline", () => {
  /** Every prose row of the word table, flat — the strings a renderer must READ, never copy. */
  const proseRows = (): readonly string[] => {
    const rows: string[] = [];
    const walk = (value: unknown): void => {
      if (typeof value === "string") {
        if (value.includes(" ") && value.length > 20) rows.push(value);
        return;
      }
      if (Array.isArray(value)) {
        for (const entry of value) walk(entry);
        return;
      }
      if (typeof value === "object" && value !== null) {
        for (const entry of Object.values(value)) walk(entry);
      }
    };
    walk({ ...words.boardWords(), ...words.refusalWords(), ...words.checkedWords() });
    walk(words.inFlightWords());
    walk(words.artifactWords());
    return rows;
  };

  it("carries no copy of a word-table row in the render modules that read the table", () => {
    const readers = renderSources().filter(
      (source) => !["templates.ts", "init.ts"].includes(source.rel),
    );
    expect(readers.length).toBeGreaterThan(0);
    for (const row of proseRows()) {
      for (const source of readers) {
        expect(source.text.includes(row), `${source.rel} restates a word-table row`).toBe(false);
      }
    }
  });
});

describe("the zh-CN render arm", () => {
  it("renders human sentences from zh-CN while frozen tokens stay en byte-equal", () => {
    const zh = Messages.of("zh-CN").translate;
    const zhWords = new Words({ clock: CLOCK, translate: zh });
    const enRoute = new RouteRenderer(words);
    const zhRoute = new RouteRenderer(zhWords);
    const zhCapsule = new Capsule(zhWords, zhRoute);
    expect(zhWords.capsuleAbsentCarrier()).toBe("（无 — 本轮未写交接载体）");
    const [statusLine] = zhCapsule.emit({ status: "APPROVED", handoff: "", hop: null });
    expect(statusLine).toBe("status: APPROVED · handoff: （无 — 本轮未写交接载体）");
    expect(zhRoute.programBoardRows()).toEqual(enRoute.programBoardRows());
    expect(zhRoute.boardRows(null)).toEqual(enRoute.boardRows(null));
    expect(zhWords.checkedWarned(2)).toBe("warned — 2 条警告");
    expect(zhWords.planFreezeClause([3, 7])).toBe(" 除区块 {3, 7} 外");
    const init = new InitRenderer(zhWords).preview({
      host: "pi",
      shape: "install",
      recommended: false,
      steps: [{ packageName: "x", tier: "core", argv: ["pi", "install"] }],
    });
    expect(init.map((line) => line.text)).toEqual([
      "将运行: pi install",
      "init: 1 步（pi · install）— 试运行，未执行任何操作",
    ]);
    const zhPreview = new Preview(zhWords, zhRoute);
    const previewStep = zhPreview.passBlock(wavePass())[1] ?? "";
    expect(previewStep).toContain("implement 第 1 轮 — wave 1");
    expect(previewStep).not.toContain(" round ");
    const zhFace = new UsageFace({
      words: zhWords,
      usageLine: (commandPath) => `Usage: cdd ${commandPath} [options]`,
    });
    const unmatched = zhFace.report(
      {
        kind: "usage",
        reason: {
          kind: "board-unmatched",
          misses: [
            { flag: "--plan", target: "missing1.md" },
            { flag: "--spec", target: "missing2.md" },
          ],
        },
      },
      "inspect board",
    );
    expect(unmatched.text).toBe(
      "cdd inspect board: 没有文档匹配 --plan missing1.md、--spec missing2.md\n",
    );
    expect(unmatched.text).not.toContain(" and ");
    // Frozen tokens and labels stay byte-equal to the en table.
    expect(zhWords.capsuleSeparator()).toBe(words.capsuleSeparator());
    expect(zhWords.boardWords().progress.markers).toEqual(words.boardWords().progress.markers);
    expect(zhWords.boardWords().program.cells).toEqual(words.boardWords().program.cells);
    expect(zhWords.boardWords().program.join).toBe(words.boardWords().program.join);
  });
});
