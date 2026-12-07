// packages/cdd-engine/src/__tests__/phase-order.test.ts
// The phase row's two sources, read as values: the ordinal that pairs a phase document with a
// charter registration row, the order that pairing implies, the four cell forms the status
// column reads, and the three absence readings (planned · unregistered · missing) with the ONE
// precondition they share.
//
// Every arm here drives a value the round layer produces (a `BoardOutcome`, a
// `BoardCharterReads`) — no repository, no document of this project's own (D101).

import { describe, expect, it } from "vitest";
import { Boot } from "../bin.ts";
import { ClosedDocument } from "../docs/judging/closure.ts";
import type { RepoPath } from "../env/paths/root.ts";
import type { NextHop } from "../run/advance/next.ts";
import {
  type BoardCharterReads,
  type BoardCharterRow,
  type BoardHit,
  type BoardMissingLine,
  type BoardOutcome,
  type BoardPhase,
  type BoardPhaseEntry,
  type BoardPlannedRow,
  type BoardRegistration,
  type BoardRound,
  type BoardRow,
  Run,
} from "../run/index.ts";

/** The empty hop — a board row carries one, never null. */
const NO_HOP: NextHop = {
  face: null,
  target: null,
  hop: null,
  to: null,
  reason: "task-open",
  route: null,
};

/** One passing round — the member marker the wave cell counts. */
const passing = (op: BoardRound["op"] = "implement"): BoardRound => ({
  op,
  cycle: 1,
  attempt: 1,
  passed: true,
  findings: { kind: "count", n: 0 },
  blockers: { kind: "clear" },
  blockerRows: [],
  notes: [],
});

/** One registration row, as the document face hands it over. */
const row = (id: string, design: string, plan: string): BoardCharterRow =>
  Boot.registrationRowOf({
    id,
    designCell: design,
    planCell: plan,
    recordCell: "",
    dependencyCell: "",
  });

/** A `✔ Done（<file> · <date>）` cell. */
const doneCell = (file: string): string => `✔ Done（\`${file}\` · 2026-11-01）`;

/** One document the index carries under a bare file name — its coordinate and the phase
 *  ordinal its declared slug pairs a registration row by. */
const hit = (rel: string, ordinal: readonly number[] | null): BoardHit => ({
  rel: rel as RepoPath,
  ordinal,
});

/** The index read a charter hands the board: a name resolves to every document whose BARE file
 *  name is exactly that name — the exact-basename match the production reader makes, so "both
 *  files of one phase are on the tree" is a fixture fact instead of prose. */
const indexOf =
  (documents: readonly BoardHit[]) =>
  (name: string): readonly BoardHit[] =>
    documents.filter((document) => (document.rel as string).split("/").pop() === name);

/** One phase document's own board read — the rows a program row is assembled from. */
const boardOf = (over: readonly BoardRow[] = []): BoardOutcome => ({
  kind: "board",
  slug: "2026-01-01-x-p2-design",
  rows: [
    { kind: "in-flight", state: { kind: "absent", locked: false } },
    { kind: "next", hop: NO_HOP },
    ...over,
  ],
  facts: { orphans: [], crashed: [], refusal: { kind: "absent" } },
  observed: [],
  phases: [],
  registration: null,
  current: null,
});

/** One phase entry — the slug, its coordinate, its ordinal and its own board read. */
const entry = (over: Partial<BoardPhaseEntry> = {}): BoardPhaseEntry => ({
  slug: "2026-01-01-x-p2-design",
  rel: "docs/kairos/specs/2026-01-01-x-p2-design.md" as RepoPath,
  ordinal: [2],
  board: boardOf(),
  ...over,
});

/** One charter registration read — the rows plus the two qualifying facts. */
const charterOf = (over: Partial<BoardCharterReads> = {}): BoardCharterReads => ({
  rows: [],
  readable: true,
  complete: true,
  hitsOf: () => [],
  ...over,
});

describe("the pairing key: one ordinal, two spellings", () => {
  it("derives the same number from a `-design` slug tail and a registration `#` cell", () => {
    // The repository's real phase slugs end in `-p<n>-design`; a reader that only accepted the
    // bare tail would answer null for every one of them and fall back to rel order.
    expect(Boot.phaseOrdinalOf("2026-12-05-engine-doc-tooling-p54-design")).toEqual([54]);
    expect(Boot.phaseOrdinalOf("2026-10-10-engine-doc-tooling-p1")).toEqual([1]);
    expect(Boot.phaseOrdinalOf("P53")).toEqual([53]);
    expect(Boot.phaseOrdinalOf("P5.2")).toEqual([5, 2]);
    // A slug carrying no `-p<n>` tail has no ordinal at all — it cannot pair with any row.
    expect(Boot.phaseOrdinalOf("2026-01-01-some-programme")).toBeNull();
    expect(Boot.phaseOrdinalOf("overall")).toBeNull();
  });

  it("derives a registration row's `#` cell through that same one derivation", () => {
    // The board's `#` cell reads the ONE derivation a phase slug reads — it holds no second
    // regex over the cell — so a spelling that derivation learns (a `-design` tail is one)
    // can never be understood by the slug path and missed by the pairing it feeds.
    expect(row("P53", "", "").ordinal).toEqual([53]);
    expect(row("P5.2", "", "").ordinal).toEqual([5, 2]);
    expect(row("P7 ", "", "").ordinal).toEqual([7]);
    expect(row("no-number", "", "").ordinal).toBeNull();
  });

  it("orders numbered phases numerically, and unnumbered ones after them by rel", () => {
    const order = [
      {
        rel: "docs/kairos/specs/b-p10-design.md" as RepoPath,
        ordinal: Boot.phaseOrdinalOf("b-p10-design"),
      },
      { rel: "docs/kairos/specs/z-loose.md" as RepoPath, ordinal: Boot.phaseOrdinalOf("z-loose") },
      {
        rel: "docs/kairos/specs/a-p2-design.md" as RepoPath,
        ordinal: Boot.phaseOrdinalOf("a-p2-design"),
      },
      {
        rel: "docs/kairos/specs/c-p1-design.md" as RepoPath,
        ordinal: Boot.phaseOrdinalOf("c-p1-design"),
      },
      {
        rel: "docs/kairos/specs/y-another.md" as RepoPath,
        ordinal: Boot.phaseOrdinalOf("y-another"),
      },
    ];
    // Numeric, not lexicographic: `p2` sits between `p1` and `p10`, and the two unnumbered
    // documents follow the numbered ones in rel order.
    expect([...order].sort(Boot.phaseCompare).map((row) => row.rel.split("/").pop())).toEqual([
      "c-p1-design.md",
      "a-p2-design.md",
      "b-p10-design.md",
      "y-another.md",
      "z-loose.md",
    ]);
  });
});

describe("the registration cell's four forms", () => {
  it("reads a Done registration, a hotfix delivery, a `[Pending]` step and an empty cell", () => {
    expect(Boot.cellReadsOf(doneCell("2026-01-01-x-p2-design.md"))).toEqual({
      readings: ["done"],
      files: ["2026-01-01-x-p2-design.md"],
    });
    // A hotfix row's file slot is a delivery identifier, not a document: it reads Done and it
    // names nothing, so it can never produce a `missing` line.
    expect(Boot.cellReadsOf("✔ Done（hotfix delivery 3 · 2026-11-02）")).toEqual({
      readings: ["done"],
      files: [],
    });
    expect(Boot.cellReadsOf("[Pending]")).toEqual({ readings: ["pending"], files: [] });
    expect(Boot.cellReadsOf("   ")).toEqual({ readings: ["unread"], files: [] });
  });

  it("keeps both items of a one-to-many cell, in the cell's own order", () => {
    const two = Boot.cellReadsOf(`✔ Done（\`a.md\` · \`b.md\` · 2026-11-01）`);
    expect(two.readings).toEqual(["done", "done"]);
    expect(two.files).toEqual(["a.md", "b.md"]);
  });

  it("reads that grammar from the ONE place the closure reading reads it", () => {
    // Which tokens of a cell are document names is not this reader's question: the form is
    // defined once, so the status column and the closure reading of the SAME cell cannot
    // disagree about it.
    const twoNames = `✔ Done（\`a.md\` · \`b.md\` · 2026-11-01）`;
    expect(ClosedDocument.filesOf(twoNames)).toEqual(["a.md", "b.md"]);
    expect(ClosedDocument.filesOf(twoNames)).toEqual(Boot.cellReadsOf(twoNames).files);
    // The marker's whitespace is typography, not content: a no-space registration is the same
    // form on both sides — the shape one reader used to accept and the other did not.
    const tight = `✔Done（\`a.md\` · 2026-11-01）`;
    expect(Boot.cellReadsOf(tight)).toEqual({ readings: ["done"], files: ["a.md"] });
    expect(ClosedDocument.filesOf(tight)).toEqual(["a.md"]);
    // A `[Pending]` step names nothing on either side, whatever it quotes.
    expect(ClosedDocument.filesOf("[Pending]（`a.md`）")).toEqual([]);
    // The hotfix cell is the one divergence left, and it is a question rather than a grammar:
    // the cell names no document, so the status column reads a done step while closure — which
    // proves a document's identity — has nothing to prove.
    const hotfix = "✔ Done（hotfix delivery 3 · 2026-11-02）";
    expect(Boot.cellReadsOf(hotfix)).toEqual({ readings: ["done"], files: [] });
    expect(ClosedDocument.filesOf(hotfix)).toEqual([]);
  });
});

describe("the two document columns on a phase row", () => {
  it("prints the charter's readings and never the phase specification's own `status:`", () => {
    const entryOf = entry({
      board: boardOf([
        {
          kind: "doc",
          line: "phase-spec",
          doc: { name: "x.md", version: "v1.0", title: "the spec" },
          rounds: [],
        },
      ]),
    });
    const rowOf = row("P2", doneCell("2026-01-01-x-p2-design.md"), "[Pending]");
    const phase = Run.phaseOf(entryOf, rowOf);
    // The two columns are the charter's cells; `Draft` — the document's own declared status —
    // appears nowhere in the value, because that field is retired as a reading.
    expect(phase?.status).toEqual({ design: ["done"], plan: ["pending"] });
    expect(phase?.shortName).toBe("P2");
    // The row sorts on the number its own registration row carries, as a number array.
    expect(phase?.ordinal).toEqual([2]);
  });

  it("answers no cell at all for a document with no registration row", () => {
    const phase = Run.phaseOf(entry(), null);
    expect(phase?.shortName).toBeNull();
    expect(phase?.status).toEqual({ design: [], plan: [] });
    // No paired row, no registration position: null, never `0`.
    expect(phase?.ordinal).toBeNull();
  });

  it("counts the wave cell's two numbers off the wave row's LAST `review` round, never `passed`", () => {
    // W1 ran a single `implement` round (its `passed` flag is true, but that is not the
    // judgement), W2 has not opened: no member of either wave is Done.
    const implemented = entry({
      board: boardOf([
        {
          kind: "wave",
          line: "tasks-1,2",
          tasks: [1, 2],
          frontier: false,
          closed: true,
          rounds: [passing("implement")],
        },
        { kind: "wave", line: "tasks-3", tasks: [3], frontier: true, closed: false, rounds: [] },
      ]),
    });
    expect(Run.phaseOf(implemented, null)?.waveDone).toBe(0);
    expect(Run.phaseOf(implemented, null)?.waveTotal).toBe(3);
    // The neighbour: W1's last round is a `review` round whose blockers read clear, so its two
    // members are Done — 2 of 3. The row closure of a wave is a different fact and does not
    // enter this cell.
    const reviewed = entry({
      board: boardOf([
        {
          kind: "wave",
          line: "tasks-1,2",
          tasks: [1, 2],
          frontier: false,
          closed: true,
          rounds: [passing("review")],
        },
        { kind: "wave", line: "tasks-3", tasks: [3], frontier: true, closed: false, rounds: [] },
      ]),
    });
    expect(Run.phaseOf(reviewed, null)?.waveDone).toBe(2);
    expect(Run.phaseOf(reviewed, null)?.waveTotal).toBe(3);
    // A `review` round whose `passed` is true but whose blockers are not clear still counts
    // none of its members — the judgement wins over the flag.
    const blocked = entry({
      board: boardOf([
        {
          kind: "wave",
          line: "tasks-1,2",
          tasks: [1, 2],
          frontier: false,
          closed: true,
          rounds: [{ ...passing("review"), blockers: { kind: "count", n: 2 } }],
        },
      ]),
    });
    expect(Run.phaseOf(blocked, null)?.waveDone).toBe(0);
    // No wave row at all answers no numbers — "no wave" is not `0/0`.
    expect(Run.phaseOf(entry(), null)?.waveDone).toBeNull();
    expect(Run.phaseOf(entry(), null)?.waveTotal).toBeNull();
  });
});

describe("the three absence readings under their one precondition", () => {
  it("prints a `planned` row for a `[Pending]` registration whose document is absent", () => {
    const registration = Run.registrationOf(
      [],
      charterOf({ rows: [row("P2", "[Pending]", "")], hitsOf: () => [] }),
    );
    expect(registration.planned).toEqual([
      { id: "P2", ordinal: [2], status: { design: ["pending"], plan: ["unread"] } },
    ]);
    // Nothing named a file, so no `missing` line can exist — and the same `[Pending]` row with
    // its document on the tree is a normal row, not a `planned` one and not `unregistered`.
    expect(registration.missing).toEqual([]);
    expect(registration.unregistered).toEqual([]);
    const present = Run.registrationOf(
      [entry()],
      charterOf({ rows: [row("P2", "[Pending]", "")] }),
    );
    expect(present.planned).toEqual([]);
    expect(present.unregistered).toEqual([]);
  });

  it("prints `unregistered` for a document no registration row pairs with, after the rows", () => {
    const registration = Run.registrationOf(
      [
        entry({ rel: "docs/kairos/specs/b.md" as RepoPath, ordinal: [9] }),
        entry({ rel: "docs/kairos/specs/a.md" as RepoPath, ordinal: null }),
      ],
      charterOf({ rows: [row("P2", doneCell("x.md"), "[Pending]")] }),
    );
    // Neither document pairs: the unnumbered one has no key, the numbered one has no row. Both
    // are `unregistered`, ordered by rel — the row set never orders them by registration.
    expect(registration.unregistered).toEqual([
      { rel: "docs/kairos/specs/a.md" },
      { rel: "docs/kairos/specs/b.md" },
    ]);
    expect(registration.planned).toEqual([]);
  });

  it("prints one `missing` line per name the tree does not hold, and none for a hotfix cell", () => {
    const registration = Run.registrationOf(
      [entry({ ordinal: [2], rel: "docs/kairos/specs/2026-01-01-x-p2-design.md" as RepoPath })],
      charterOf({
        rows: [
          row("P2", doneCell("gone.md"), "[Pending]"),
          row(
            "P3",
            "✔ Done（hotfix delivery 2 · 2026-11-02）",
            "✔ Done（hotfix delivery 2 · 2026-11-02）",
          ),
        ],
        hitsOf: () => [],
      }),
    );
    // The line carries the row's two document cells, so the §2.3 exception row reads its
    // status off THIS value instead of the phase's own.
    expect(registration.missing).toEqual([
      { id: "P2", file: "gone.md", status: { design: ["done"], plan: ["pending"] } },
    ]);
    // The hotfix row names no document, so it is neither missing nor planned: its two cells
    // are Done registrations of a delivery, and reporting delivered work as unwritten would be
    // the opposite mistake. The counting line still counts it.
    expect(registration.planned).toEqual([]);
    expect(registration.done).toEqual({ kind: "count", n: 1, latest: "P3" });
  });

  it("keeps a name healthy when it resolves to ANOTHER file of this row's own phase", () => {
    // The `Design spec` cell writes the phase document without the `-design` tail; this row
    // pairs with the `-design` file. The index holds both files — one phase, two spellings —
    // and the name the cell wrote resolves to exactly one document, whose key is this row's
    // own: healthy. Judged on the hit's ordinal key, never on the hit's identity as a file.
    const index = indexOf([
      hit("docs/kairos/specs/2026-01-01-x-p2.md", [2]),
      hit("docs/kairos/specs/2026-01-01-x-p2-design.md", [2]),
    ]);
    const registration = Run.registrationOf(
      [entry({ ordinal: [2], rel: "docs/kairos/specs/2026-01-01-x-p2-design.md" as RepoPath })],
      charterOf({
        rows: [row("P2", doneCell("2026-01-01-x-p2.md"), "[Pending]")],
        hitsOf: index,
      }),
    );
    expect(registration.missing).toEqual([]);
    // The row is an ordinary registered row: neither "not written yet" nor unpaired.
    expect(registration.planned).toEqual([]);
    expect(registration.unregistered).toEqual([]);
    // The OTHER branch, one fact apart: with only the `-design` file on the tree the name the
    // cell wrote resolves to no document at all, and that empty hit set is an absence.
    const designOnly = Run.registrationOf(
      [entry({ ordinal: [2], rel: "docs/kairos/specs/2026-01-01-x-p2-design.md" as RepoPath })],
      charterOf({
        rows: [row("P2", doneCell("2026-01-01-x-p2.md"), "[Pending]")],
        hitsOf: indexOf([hit("docs/kairos/specs/2026-01-01-x-p2-design.md", [2])]),
      }),
    );
    expect(designOnly.missing).toEqual([
      { id: "P2", file: "2026-01-01-x-p2.md", status: { design: ["done"], plan: ["pending"] } },
    ]);
  });

  it("judges a name missing unless it resolves to exactly one document — this row's own", () => {
    const paired = hit("docs/kairos/specs/2026-01-01-x-p2-design.md", [2]);
    const other = hit("docs/kairos/specs/2026-01-01-x-p9-design.md", [9]);
    const missingOf = (hits: readonly BoardHit[]): readonly BoardMissingLine[] =>
      Run.registrationOf(
        [entry({ ordinal: [2], rel: "docs/kairos/specs/2026-01-01-x-p2-design.md" as RepoPath })],
        charterOf({ rows: [row("P2", doneCell("b.md"), "[Pending]")], hitsOf: () => hits }),
      ).missing;
    // The health neighbour: the unique hit carries this row's ordinal, so the name is healthy.
    // It judges the hit-COUNT side alone, so relaxing that side to "one hit is enough" leaves
    // it green while the arm below reds.
    expect(missingOf([paired])).toEqual([]);
    // The absence control: a unique hit on another phase's document is an absence — the tree
    // holds a `b.md`, just not this row's.
    expect(missingOf([other])).toEqual([
      { id: "P2", file: "b.md", status: { design: ["done"], plan: ["pending"] } },
    ]);
    // Several documents carrying the name prove nothing about this row's own: still missing.
    expect(missingOf([paired, other])).toHaveLength(1);
    // A row carrying no ordinal has no document to pair with: the name is missing too.
    expect(
      Run.registrationOf(
        [],
        charterOf({ rows: [row("P2", doneCell("b.md"), "[Pending]")], hitsOf: () => [] }),
      ).missing,
    ).toHaveLength(1);
  });

  it("prints no `planned` row for a phase whose one closed cell is a hotfix delivery", () => {
    // One cell a closed delivery, the other still `[Pending]`, no document on the tree and none
    // to pair with. A delivered step with no document is not "not written yet", so the row
    // enters no difference set — and the exclusion is `some`, not the Done fold's `every`,
    // which is why one closed cell is enough to keep it out.
    const delivered = Run.registrationOf(
      [],
      charterOf({
        rows: [row("P3", "✔ Done（hotfix delivery 2 · 2026-11-02）", "[Pending]")],
        hitsOf: () => [],
      }),
    );
    expect(delivered.planned).toEqual([]);
    expect(delivered.missing).toEqual([]);
    expect(delivered.unregistered).toEqual([]);
    // The counting line counts no half-closed row (Done is the two-cell fold), and it does not
    // turn the delivery into an absence either: it reads a bare zero, not `unreadable`. The
    // board's byte face (§ the hotfix-Done arm in `surface/render/__tests__/board-facts.test.ts`)
    // is handed this same zero — it prints the count, never a second answer for this shape.
    expect(delivered.done).toEqual({ kind: "count", n: 0 });
    // The neighbour differs in ONE cell: the same row with its design cell back at `[Pending]`
    // has written nothing at all, so it IS `planned`.
    const unwritten = Run.registrationOf(
      [],
      charterOf({ rows: [row("P3", "[Pending]", "[Pending]")], hitsOf: () => [] }),
    );
    expect(unwritten.planned).toEqual([
      { id: "P3", ordinal: [3], status: { design: ["pending"], plan: ["pending"] } },
    ]);
  });

  it("cancels every absence reading over an incomplete index, and keeps the rows", () => {
    const rows = [row("P2", "[Pending]", ""), row("P3", doneCell("gone.md"), "[Pending]")];
    const incomplete = Run.registrationOf(
      [entry({ ordinal: [7], rel: "docs/kairos/specs/seven.md" as RepoPath })],
      charterOf({ rows, complete: false, hitsOf: () => [] }),
    );
    // Undecided is not absent: `planned`, `unregistered` and `missing` are all empty, while the
    // counting line still reads (the table itself reads fine).
    expect(incomplete.planned).toEqual([]);
    expect(incomplete.unregistered).toEqual([]);
    expect(incomplete.missing).toEqual([]);
    expect(incomplete.done.kind).toBe("count");
  });

  it("counts the Done rows and names the last one — empty, holed and unreadable", () => {
    const two = Run.registrationOf(
      [],
      charterOf({
        rows: [
          row("P1", doneCell("a.md"), doneCell("b.md")),
          row("P2", "[Pending]", "[Pending]"),
          row("P3", doneCell("c.md"), doneCell("d.md")),
        ],
      }),
    );
    // A hole in the Done set is not an interval: the line carries the count and the latest
    // identity only.
    expect(two.done).toEqual({ kind: "count", n: 2, latest: "P3" });
    // An empty registration table prints a bare count — `latest` has no referent.
    expect(Run.registrationOf([], charterOf()).done).toEqual({ kind: "count", n: 0 });
    // A table that did not read answers `unreadable`, never zero rows Done.
    expect(Run.registrationOf([], charterOf({ rows: [], readable: false })).done).toEqual({
      kind: "unreadable",
    });
  });
});

describe("the charter's registration read", () => {
  it("tells a table with no `phase` column apart from a table with no rows", () => {
    const header = (columns: readonly string[]): string =>
      [
        "---",
        "title: X",
        "doc-type: overall",
        "slug: p54",
        "---",
        "",
        "## Phase inventory",
        "",
        `| ${columns.join(" | ")} |`,
        `|${columns.map(() => "---").join("|")}|`,
        "",
      ].join("\n");
    // The `phase` column is the table's own gate: without it the parser answers no row, and
    // the board must read that as "the table did not read", never as "nothing is registered".
    expect(Boot.registrationOf(header(["#", "Design spec", "Implementation plan"]))).toEqual({
      rows: [],
      readable: false,
    });
    const read = Boot.registrationOf(
      `${header(["#", "Phase", "Design spec", "Implementation plan"])}| P2 | a title | ${doneCell("x.md")} | [Pending] |\n`,
    );
    expect(read.readable).toBe(true);
    expect(read.rows.map((entry) => entry.id)).toEqual(["P2"]);
    expect(read.rows[0]?.ordinal).toEqual([2]);
    // An unreadable document answers the same undecided fact as a headerless table.
    expect(Boot.registrationOf(null)).toEqual({ rows: [], readable: false });
  });
});

describe("the `current:` identity cell", () => {
  const phase = (
    shortName: string | null,
    ordinal: readonly number[] | null,
    done = false,
  ): BoardPhase => ({
    slug: shortName ?? "p9",
    shortName,
    ordinal,
    status: { design: [], plan: [] },
    done,
    title: null,
    waveDone: null,
    waveTotal: null,
    cells: [],
  });

  const planned = (id: string, ordinal: readonly number[] | null): BoardPlannedRow => ({
    id,
    ordinal,
    status: { design: ["pending"], plan: ["pending"] },
  });

  const registration = (rows: readonly BoardPlannedRow[]): BoardRegistration => ({
    planned: rows,
    // An unregistered document is present in every arm: its `rel` prints in the table and
    // never becomes `current`.
    unregistered: [{ rel: "docs/kairos/specs/2026-01-01-x-p9-design.md" as RepoPath }],
    missing: [],
    done: { kind: "count", n: 0 },
  });

  it("takes the first not-Done registered row in the merged order — a `planned` row included", () => {
    // P1 is a `planned` row (registered, no document) and P2 has its document: P1 comes first.
    expect(
      Run.currentOf("overall", {
        phases: [phase("P2", [2])],
        registration: registration([planned("P1", [1])]),
      }),
    ).toBe("P1");
    // The ordinals are multi-segment: [2, 9] sorts before [2, 10], which a first-digit key
    // would collapse onto one position.
    expect(
      Run.currentOf("overall", {
        phases: [phase("P2.10", [2, 10])],
        registration: registration([planned("P2.9", [2, 9])]),
      }),
    ).toBe("P2.9");
  });

  it("answers null when every registered row is Done, and never takes an `unregistered` document", () => {
    expect(
      Run.currentOf("overall", {
        phases: [phase("P2", [2], true)],
        registration: registration([]),
      }),
    ).toBeNull();
    // The unregistered document sits in the registration value and in no row family that can
    // become `current` — with no not-Done row, the cell is null, not the document's `rel`.
    expect(
      Run.currentOf("overall", {
        phases: [phase("P2", [2], true)],
        registration: registration([]),
      }),
    ).not.toBe("docs/kairos/specs/2026-01-01-x-p9-design.md");
  });

  it("answers the read document's row label on a node board", () => {
    expect(Run.currentOf("phase-spec", { phases: [], registration: null })).toBe("spec");
    expect(Run.currentOf("single-spec", { phases: [], registration: null })).toBe("spec");
    expect(Run.currentOf("plan", { phases: [], registration: null })).toBe("plan");
    // A charter with no phase row is a NODE board too — the display face picks the layout off
    // the same row set — so its own label is the answer, not the program board's `null`.
    expect(Run.currentOf("overall", { phases: [], registration: null })).toBe("overall");
  });

  it("reads the layout off the phase row set, never off the target's type", () => {
    // A `[Pending]` registration row makes no phase row: no document pairs with it, so the
    // board is still a node board and `P1` is an identity that board never prints.
    expect(
      Run.currentOf("overall", {
        phases: [],
        registration: registration([planned("P1", [1])]),
      }),
    ).toBe("overall");
    // The neighbour: ONE live phase row moves the same charter onto the program board, where
    // the merged row order answers — and it answers with no registration table to read.
    expect(
      Run.currentOf("overall", {
        phases: [phase("P54", [54])],
        registration: null,
      }),
    ).toBe("P54");
  });
});
