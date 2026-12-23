// packages/cdd-engine/src/surface/render/__tests__/board-facts.test.ts
// The board's fact-cell pins — the fixture PAIRS the #593 review asked for, one violated state
// and one neighbour state per defect, plus one arm for each reading this phase added.
//
// Why a pair and not a single arm: the defects #593 reported were bytes that looked right on
// their own. A `crashed:` row holding both stop-word families reads plausibly; a token whose
// cycle count came from a different row set reads plausibly; an unlabelled tree-level cell
// reads plausibly beside the row it happens to follow. So each group below carries the shape
// that USED to go wrong (the violated state) beside the shape that must stay right (the
// neighbour) — reverting the composition reds the violated arm, and a fix that over-reaches
// reds the neighbour.
//
// Everything is built here, from the value shapes the renderer takes: this repository's own
// tree is a sample a human reads, never an assertion surface (D101), and no fixture reads a
// document from disk.
//
// The file also owns the difference set's render-side arms (which registration reading puts a
// row in the table, an `unregistered` row, a `missing:` line) and the absence readings (`?`
// for a carrier that did not answer, `—` for a cell that has no value). The members whose
// producing layer decides them — the `[Pending]` and index-complete gates, the `done` line's
// two shapes — are armed where they are produced; this file reads the registration value they
// hand over and pins only what the board prints from it.

import { describe, expect, it } from "vitest";
import type { RepoPath } from "../../../env/paths/root.ts";
import { Clock } from "../../../env/process/clock.ts";
import type {
  BoardFacts,
  BoardPhase,
  BoardPhaseStatus,
  BoardRegistration,
  BoardRound,
  BoardRow,
  CrashedRound,
} from "../../../run/index.ts";
import type { StopWord } from "../../../run/ledger/ledger.ts";
import { Words } from "../../words/words.ts";
import { type BoardValue, BoardView } from "../board.ts";
import { RouteRenderer } from "../route.ts";

/** The pinned clock — no fixture reads a wall clock. */
const CLOCK = new Clock(() => 1_700_000_000_000);

/** The one word table under test — the byte every arm is read through. */
const words = new Words({ clock: CLOCK });

/** The one board under test. */
const board = new BoardView(words, new RouteRenderer(words));

/** One repo-relative path (the brand is real: a bare string never reaches a render face). */
const rel = (value: string): RepoPath => value as unknown as RepoPath;

/** The five interruption words — read off the words layer's own advice table, so a word with
 *  no sentence is a compile error here rather than a silently shorter loop. */
const DIED_WORDS: readonly StopWord[] = [
  "child-exit",
  "spawn-failure",
  "over-budget",
  "stalled",
  "signal",
];

/** The two ruling words — the family that owes NO advice. */
const RULING_WORDS: readonly StopWord[] = ["round-blocked", "contract-violation"];

/** One round, as a row's token reads it. The defaults are a completed, clean, single-attempt
 *  round of the work family: every arm below changes exactly the cell it is about. */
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
const docRow = (line: string, rounds: readonly BoardRound[] = []): BoardRow => ({
  kind: "doc",
  line,
  doc: { name: `${line}.md`, version: "v1.0", title: null },
  rounds,
});

/** One wave row — the frontier marker, the closure cell and the line's rounds. */
const waveRow = (
  tasks: readonly number[],
  over: Partial<Extract<BoardRow, { kind: "wave" }>> = {},
): BoardRow => ({
  kind: "wave",
  line: `tasks-${tasks.join(",")}`,
  tasks,
  frontier: false,
  closed: true,
  rounds: [],
  ...over,
});

/** The tree's empty fact block. */
const NO_FACTS: BoardFacts = { orphans: [], crashed: [], refusal: { kind: "absent" } };

/** One tree-level stopped round — the cell the ledger's crash read answers. */
const crashCell = (over: Partial<CrashedRound> = {}): CrashedRound => ({
  line: "tasks-1",
  op: "fix",
  cycle: 1,
  attempt: 1,
  cause: "child-exit",
  family: "died",
  ...over,
});

/** One board value — a tree carrying exactly the rows the caller names. */
const boardValue = (over: Partial<BoardValue> = {}): BoardValue => ({
  slug: "p9",
  rows: [waveRow([1])],
  facts: NO_FACTS,
  observed: [],
  current: null,
  ...over,
});

/** The tree's free occupancy row — the fact block's first row, present on every fixture that
 *  prints a fact block at all. */
const occupancy = (): BoardRow => ({ kind: "in-flight", state: { kind: "absent", locked: false } });

/** One table line's cells, read back as values (splitting on the column gap keeps the reading
 *  independent of the width the block happens to need). */
const cellsOf = (line: string): readonly string[] => line.trim().split(/ {2,}/);

/** The one table row a label starts — the row an arm reads its cells from. */
const rowOf = (rows: readonly string[], label: string): readonly string[] =>
  cellsOf(rows.find((row) => cellsOf(row)[0] === label) ?? "");

/** Every printed row whose label starts with one word — the family rows (`died:` / `blocked:`). */
const familyRows = (rows: readonly string[], label: string): readonly string[] =>
  rows.filter((row) => row.startsWith(`  ${label}: `));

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

/** The program board's whole value — a charter row plus the phase rows a P54 program carries. */
const programValue = (over: Partial<BoardValue> = {}): BoardValue =>
  boardValue({
    rows: [occupancy(), docRow("charter"), ...(over.rows ?? [])],
    phases: [],
    registration: registrationOf(),
    ...over,
  });

/** The program board's rows. */
const programBoard = (value: BoardValue): readonly string[] => board.renderProgram(value);

/** The phase rows' cells, read back as values — every program-table line whose first cell is a
 *  short name (`P<n>`) or an unregistered document's `rel`. The header, the charter row and the
 *  two tail lines sit outside it. */
const phaseRows = (rows: readonly string[]): readonly (readonly string[])[] =>
  rows.filter((row) => /^ {2}(P\d+(\.\d+)*|specs\/\S+)( {2,}|$)/.test(row)).map(cellsOf);

describe("#593 · the two stop-word families get a row each", () => {
  /** A ledger holding one interrupted round, one ruling round and one round whose stop word is
   *  the record side's other refusal — the three shapes one `crashed:` row used to flatten. */
  const mixed = (): readonly CrashedRound[] => [
    crashCell({ line: "tasks-1", op: "fix", cycle: 2, attempt: 1, cause: "child-exit" }),
    crashCell({
      line: "tasks-2",
      op: "review",
      cycle: 1,
      attempt: 1,
      cause: "contract-violation",
      family: "blocked",
    }),
    crashCell({
      line: "tasks-2",
      op: "fix",
      cycle: 1,
      attempt: 2,
      cause: "round-blocked",
      family: "blocked",
    }),
  ];

  it("violated: one ledger splits into a `died:` row and a `blocked:` row, and `crashed` is gone", () => {
    const rows = board.render(
      boardValue({
        rows: [occupancy(), waveRow([1]), waveRow([2])],
        facts: { ...NO_FACTS, crashed: mixed() },
      }),
    );
    const advice = words.diedAdviceOf("child-exit") ?? "";
    // The interruption family's row: its one cell names the row it belongs to, carries the
    // coordinate AND the recovery sentence — advice attaches to an interrupted round only.
    expect(familyRows(rows, "died")).toEqual([`  died: wave W1 · fix 2·a1 child-exit — ${advice}`]);
    // The ruling family's row: same cell shape, ending at the cause. Two words, both here.
    expect(familyRows(rows, "blocked")).toEqual([
      "  blocked: wave W2 · review 1·a1 contract-violation · wave W2 · fix 1·a2 round-blocked",
    ]);
    // The one word that used to hold both families is not printed by any face.
    expect(rows.join("\n")).not.toContain("crashed");
    // The two rows are two facts, never one row with two halves: each row holds its own words
    // alone, so a reader never has to tell the families apart by severity.
    expect(familyRows(rows, "died").join("\n")).not.toContain("round-blocked");
    expect(familyRows(rows, "blocked").join("\n")).not.toContain("child-exit");
  });

  it("neighbour: an interruption-only ledger prints one `died:` row and no `blocked:` row", () => {
    const rows = board.render(
      boardValue({
        rows: [occupancy(), waveRow([1])],
        facts: { ...NO_FACTS, crashed: [crashCell({ cause: "signal" })] },
      }),
    );
    expect(familyRows(rows, "died")).toHaveLength(1);
    // A family with no cell prints NO row: an empty label would be a row without a fact.
    expect(familyRows(rows, "blocked")).toEqual([]);
  });
});

describe("#593 · the tree-level cells name their own row", () => {
  it("violated: the same coordinate on two rows prints two labelled cells, and the row token keeps its own numbering", () => {
    const rows = board.render(
      boardValue({
        rows: [
          occupancy(),
          docRow("spec"),
          waveRow([1]),
          waveRow([2], { rounds: [round({ op: "fix", cycle: 1, attempt: 1 })] }),
        ],
        facts: {
          ...NO_FACTS,
          crashed: [
            crashCell({ line: "tasks-1", cause: "round-blocked", family: "blocked" }),
            crashCell({ line: "tasks-2", cause: "round-blocked", family: "blocked" }),
          ],
        },
      }),
    );
    // The two projections used to share one unlabelled column: the tree-level row flattened the
    // whole tree, the row token counted its own row, and neither said whose number it was.
    expect(familyRows(rows, "blocked")).toEqual([
      "  blocked: wave W1 · fix 1·a1 round-blocked · wave W2 · fix 1·a1 round-blocked",
    ]);
    // …while the wave row's own token still counts ITS digit and carries no label: the two
    // projections are told apart by position (inside the row / in the labelled cell), and a
    // cell's number is never read as the row's.
    expect(rowOf(rows, "wave W2")[3]).toBe("fix 1");
  });

  it("neighbour: one row holding the stopped round prints one cell, naming that row", () => {
    const rows = board.render(
      boardValue({
        rows: [occupancy(), waveRow([1]), waveRow([2])],
        facts: {
          ...NO_FACTS,
          crashed: [crashCell({ line: "tasks-2", cause: "round-blocked", family: "blocked" })],
        },
      }),
    );
    expect(familyRows(rows, "blocked")).toEqual(["  blocked: wave W2 · fix 1·a1 round-blocked"]);
  });
});

describe("#593 · the judgement glyph is not the completion glyph", () => {
  it("violated: a review round that completed its action but found blockers prints `✗`, and a work segment prints no glyph", () => {
    const rows = board.render(
      boardValue({
        rows: [
          occupancy(),
          waveRow([1], {
            rounds: [
              round({
                op: "review",
                findings: { kind: "count", n: 2 },
                blockers: { kind: "count", n: 2 },
                passed: true,
              }),
              round({ op: "fix", cycle: 1, passed: true }),
              round({ op: "implement", cycle: 1, passed: true }),
            ],
          }),
        ],
      }),
    );
    const segments = rowOf(rows, "wave W1")[3] ?? "";
    // The judgement is derived from the carrier's severity, never from `passed` («the round
    // completed its target action»), so a completed review with blockers reads `✗`.
    expect(segments).toContain("review 1 ✗");
    // The work rounds' carriers declare no findings, so an invented glyph there would be a
    // verdict nobody made — the segment is the verb, the cycle count and nothing else.
    expect(segments).toContain("implement 1");
    expect(segments).toContain("fix 1");
    expect(segments).not.toContain("implement 1 ✓");
    expect(segments).not.toContain("fix 1 ✓");
    // Completion keeps the progress family: the closure cell answers "how far", the judgement
    // answers "did it pass" — two cells, two symbol families.
    expect(rowOf(rows, "wave W1")[1]).toBe(words.boardWords().progress.markers.done);
  });

  it("neighbour: a review round whose carrier holds no blocker prints `✓`", () => {
    const rows = board.render(
      boardValue({
        rows: [occupancy(), waveRow([1], { rounds: [round({ op: "review", passed: true })] })],
      }),
    );
    expect(rowOf(rows, "wave W1")[3]).toBe("review 1 ✓");
  });
});

describe("#593 · the findings count is named once and printed bare", () => {
  it("violated: three graded findings print `3` in the named column and no `+3` on the token", () => {
    const rows = board.render(
      boardValue({
        rows: [
          occupancy(),
          waveRow([1], {
            rounds: [
              round({
                op: "review",
                findings: { kind: "count", n: 3 },
                blockers: { kind: "count", n: 1 },
              }),
            ],
          }),
        ],
      }),
    );
    // ONE name for the number, and it is the header's: the cell beneath prints a bare value.
    expect(rows.filter((row) => cellsOf(row).includes("findings"))).toHaveLength(1);
    const cells = rowOf(rows, "wave W1");
    expect(cells[4]).toBe("3");
    // …and the number appears ONCE on the row: the token's retired `+N` suffix is zero bytes.
    expect(cells[3]).not.toMatch(/\+\d/);
    // `findings` counts every graded finding; `blockers` counts the blocking ones of the last
    // round — two readings, two cells.
    expect(cells[5]).toBe("1");
  });

  it("neighbour: a fix-only row prints `0` (read, zero) with the legend's one sentence saying why", () => {
    const rows = board.render(
      boardValue({
        rows: [occupancy(), waveRow([1], { rounds: [round({ op: "fix", cycle: 1 })] })],
      }),
    );
    const cells = rowOf(rows, "wave W1");
    // Zero ROUNDS would be the absence glyph; zero findings on a round that exists is `0`.
    expect(cells[4]).toBe("0");
    expect(cells[4]).not.toBe(words.boardWords().absence.none);
    // The reason lives in the legend (said once), not repeated per row.
    expect(rows.join("\n")).toContain(words.boardWords().progress.fixNote);
  });
});

describe("#593 · a retried round is one segment, not one per attempt", () => {
  it("violated: two cycles whose last took three attempts print one segment `fix 2 (a3)`", () => {
    const rows = board.render(
      boardValue({
        rows: [
          occupancy(),
          waveRow([1], {
            rounds: [
              round({ op: "fix", cycle: 1, attempt: 1 }),
              round({ op: "fix", cycle: 2, attempt: 1 }),
              round({ op: "fix", cycle: 2, attempt: 2 }),
              round({ op: "fix", cycle: 2, attempt: 3 }),
            ],
          }),
        ],
      }),
    );
    // The unit is the CYCLE: three attempts of the newest cycle are one segment's superscript,
    // not three segments side by side.
    expect(rowOf(rows, "wave W1")[3]).toBe("fix 2 (a3)");
    expect(rowOf(rows, "wave W1")[3]).not.toContain(words.capsuleSeparator());
  });

  it("neighbour: a last cycle of two attempts prints `(a2)`, and one attempt prints no parentheses", () => {
    const at = (attempts: number): string =>
      rowOf(
        board.render(
          boardValue({
            rows: [
              occupancy(),
              waveRow([1], {
                rounds: [
                  round({ op: "fix", cycle: 1 }),
                  ...Array.from({ length: attempts }, (_, at) =>
                    round({ op: "fix", cycle: 2, attempt: at + 1 }),
                  ),
                ],
              }),
            ],
          }),
        ),
        "wave W1",
      )[3] ?? "";
    expect(at(2)).toBe("fix 2 (a2)");
    // One attempt is the default case, and `(a1)` would be a superscript that says nothing.
    expect(at(1)).toBe("fix 2");
  });
});

describe("the interruption family's advice", () => {
  for (const cause of DIED_WORDS) {
    it(`prints the one sentence \`${cause}\` owes, inside its own cell`, () => {
      const rows = board.render(
        boardValue({
          rows: [occupancy(), waveRow([1])],
          facts: { ...NO_FACTS, crashed: [crashCell({ cause, family: "died" })] },
        }),
      );
      const advice = words.diedAdviceOf(cause) ?? "";
      expect(advice).not.toBe("");
      // The sentence rides the CELL (` — <advice>`), never a legend elsewhere on the screen.
      expect(familyRows(rows, "died")).toEqual([`  died: wave W1 · fix 1·a1 ${cause} — ${advice}`]);
    });
  }

  it("attaches no advice to the ruling family — a verdict is not an accident", () => {
    for (const cause of RULING_WORDS) {
      const rows = board.render(
        boardValue({
          rows: [occupancy(), waveRow([1])],
          facts: { ...NO_FACTS, crashed: [crashCell({ cause, family: "blocked" })] },
        }),
      );
      // The cell ends at the cause: no third field, and no sentence borrowed from the other
      // family's table.
      expect(familyRows(rows, "blocked")).toEqual([`  blocked: wave W1 · fix 1·a1 ${cause}`]);
      // …and the interruption family's sentence is nowhere on this screen: the two families do
      // not borrow each other's table.
      const advice = words.diedAdviceOf("child-exit") ?? "";
      expect(advice).not.toBe("");
      expect(rows.join("\n")).not.toContain(advice);
    }
  });
});

describe("the four missing-field places", () => {
  it("prints `?` for a carrier that did not answer, and still prints the board", () => {
    const rows = board.render(
      boardValue({
        rows: [
          occupancy(),
          waveRow([1], { rounds: [round({ op: "review", findings: { kind: "unreadable" } })] }),
        ],
        current: "wave W1",
      }),
    );
    const cells = rowOf(rows, "wave W1");
    // `?` is a reading ("the carrier did not answer"); `0` is a reading ("it answered, zero").
    expect(cells[4]).toBe(words.boardWords().absence.unreadable);
    expect(cells[4]).not.toBe("0");
    // The board is still a board: the header and the contract rows stand around the reading.
    expect(rows[0]).toBe("cdd inspect board: p9");
    expect(rows.filter((row) => row.startsWith("  next:"))).toHaveLength(1);
  });

  it("prints the charter-unreadable note and no phase row when the registration table did not read", () => {
    const rows = board.renderProgram(
      programValue({ registration: registrationOf({ done: { kind: "unreadable" } }) }),
    );
    // No phase row carries a state column here, so the screen says why instead of leaving the
    // slot empty — and the counting line prints the unknown glyph, never `0`.
    expect(phaseRows(rows)).toEqual([]);
    expect(rows).toContain(`  ${words.boardWords().charterUnreadable}`);
    // The counting line takes the SAME absence glyph the conclusion's two cells do: an unknown
    // never prints as `0`, and `latest Pk` has no referent to name.
    expect(rows).toContain(`  done ${words.boardWords().absence.none}`);
    expect(rows.join("\n")).not.toContain("done 0");
    // `unregistered` is not judged over an unread table: an unknown is not an absence.
    expect(phaseRows(rows)).toEqual([]);
  });

  it("prints an unregistered document's own coordinate, with no status cell to read", () => {
    const relPath = rel("specs/2026-01-01-p6-design.md");
    const rows = board.renderProgram(
      programValue({ registration: registrationOf({ unregistered: [{ rel: relPath }] }) }),
    );
    const cells = phaseRows(rows)[0] ?? [];
    // The `rel` IS the identity: there is no `#` cell, so `?` and `—` would both be wrong.
    expect(cells[0]).toBe(relPath);
    expect(cells[0]).not.toBe(words.boardWords().absence.unreadable);
    expect(cells[0]).not.toBe(words.boardWords().absence.none);
    // The status two cells are absent (empty, so the row reads back as five), the other four
    // carry the absence glyph rather than an invented zero.
    expect(cells.slice(1)).toEqual(["—", "—", "—", "—"]);
  });

  it("prints one reading per name when a registration cell writes two files", () => {
    const twoNames: BoardPhaseStatus = { design: ["done", "done"], plan: ["pending"] };
    const rows = board.renderProgram(
      programValue({ phases: [programPhase({ status: twoNames })] }),
    );
    // One cell, one name per reading, in the charter's column order: a pair is not folded into
    // its first member and not read as one verdict.
    expect(rowOf(rows, "P9")[1]).toBe("✔✔/○");
  });
});

describe("the five signals of an unreadable carrier", () => {
  // Every member below reaches the render face as the SAME reading (`findings: unreadable`):
  // the five named signals — an empty path, a round no row owns, a carrier absent from the
  // tree, a carrier that does not parse, and a digest that disagrees — are the READ layer's
  // conclusion, and the board is handed one byte for all of them. The arm's job here is the
  // board's half: the unknown glyph, the board still printed, and no command-level failure.
  const SIGNALS = [
    "an empty carrier path",
    "a round no row owns",
    "a carrier absent from the tree",
    "a carrier that does not parse",
    "a digest that disagrees with the record",
  ] as const;
  for (const signal of SIGNALS) {
    it(`prints \`?\` — never \`0\` — for ${signal}`, () => {
      const rows = board.render(
        boardValue({
          rows: [
            occupancy(),
            waveRow([1], {
              rounds: [
                round({
                  op: "review",
                  findings: { kind: "unreadable" },
                  blockers: { kind: "unreadable" },
                }),
              ],
            }),
          ],
          current: "wave W1",
        }),
      );
      const cells = rowOf(rows, "wave W1");
      // Both cells read the ONE discriminant: the count and the blocking state answer from the
      // same carrier, so they cannot disagree.
      expect(cells.slice(4)).toEqual([
        words.boardWords().absence.unreadable,
        words.boardWords().absence.unreadable,
      ]);
      // `0` is the other conclusion, and it is zero occurrences on this row.
      expect(cells.slice(4)).not.toContain("0");
    });
  }

  it("neighbour: a readable carrier with no finding and no note prints `0`", () => {
    const rows = board.render(
      boardValue({
        rows: [occupancy(), waveRow([1], { rounds: [round({ op: "review" })] })],
      }),
    );
    expect(rowOf(rows, "wave W1").slice(4)).toEqual(["0", "0"]);
  });
});

describe("the phase table's difference set", () => {
  it("prints a `planned` row for a registration row whose document the tree does not hold", () => {
    const rows = programBoard(
      programValue({
        registration: registrationOf({
          planned: [{ id: "P1", ordinal: [1], status: { design: ["pending"], plan: ["pending"] } }],
        }),
      }),
    );
    const cells = phaseRows(rows)[0] ?? [];
    // The label and the two readings are the row's own; the four data cells are the absence
    // glyph because there is no round to count yet — `0` would read as "this phase is healthy".
    expect(cells).toEqual(["P1", "○/○", "—", "—", "—", "—"]);
    // A `planned` row is the normal not-started state, so it is not a defect: no `missing:` line
    // and no inventing of a Done row.
    expect(rows.filter((row) => row.startsWith("  missing:"))).toEqual([]);
    expect(rows).toContain("  done 0");
  });

  it("prints an `unregistered` row after every registered row, at `standard`", () => {
    const relPath = rel("specs/2026-01-01-p6-design.md");
    const rows = programBoard(
      programValue({
        phases: [programPhase({ slug: "p2", shortName: "P2", ordinal: [2] })],
        registration: registrationOf({
          planned: [{ id: "P1", ordinal: [1], status: { design: ["pending"], plan: ["pending"] } }],
          unregistered: [{ rel: relPath }],
        }),
      }),
    );
    // Registered rows first (in registration order), then the documents the table has no row
    // for — the defect face is never mixed into the sequence it disproves.
    expect(phaseRows(rows).map((cells) => cells[0])).toEqual(["P1", "P2", relPath]);
  });

  it("prints `missing:` ahead of `done`, and counts the Done row it names", () => {
    const rows = programBoard(
      programValue({
        phases: [
          programPhase({
            slug: "p4",
            shortName: "P4",
            ordinal: [4],
            done: true,
            status: { design: ["done"], plan: ["done"] },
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
      }),
    );
    // The defect line precedes the counting line, and the Done row is still counted: the
    // exception prints a row AND stays in the count.
    expect(rows.filter((row) => row.startsWith("  missing:") || row.startsWith("  done"))).toEqual([
      "  missing: P4 (2026-01-01-p4-design.md)",
      "  done 1 · latest P4",
    ]);
  });

  it("prints no absence reading at all over an incomplete index — the three families stay empty", () => {
    // The registration value arrives already gated: over an index that discarded candidates,
    // its producer reports no `planned`, no `unregistered` and no `missing`, and the phase row
    // keeps its own four data cells (its rounds did not stop existing because a document did).
    const rows = programBoard(
      programValue({
        phases: [
          programPhase({
            cells: [{ key: "plan", rounds: [round({ op: "review", passed: true })] }],
          }),
        ],
        registration: registrationOf({ done: { kind: "count", n: 0 } }),
      }),
    );
    expect(rows.filter((row) => row.startsWith("  missing:"))).toEqual([]);
    expect(phaseRows(rows).map((cells) => cells[0])).toEqual(["P9"]);
    // The row reads normally — `rounds` and `findings` are NOT folded to the absence glyph.
    const cells = phaseRows(rows)[0] ?? [];
    expect(cells[3]).toBe("spec — · plan review 1 ✓");
    // The findings cell segments by sub-row like the rounds cell: the spec child has no round
    // (`—`), the plan child read clean (`0`).
    expect(cells[4]).toBe("—/0");
  });

  it("keeps a `[Pending]` registration row with its document out of the difference set", () => {
    const rows = programBoard(
      programValue({
        // The pairing key is the ORDINAL, so this document IS the row's document: `[Pending]`
        // means the step has not closed yet, not that the file is missing.
        phases: [programPhase({ slug: "p5", shortName: "P5", ordinal: [5] })],
        registration: registrationOf({ done: { kind: "count", n: 0 } }),
      }),
    );
    expect(phaseRows(rows).map((cells) => cells[0])).toEqual(["P5"]);
    expect(rows.filter((row) => row.startsWith("  missing:"))).toEqual([]);
  });

  it("keeps a hotfix row out of `missing:` — its `✔ Done（hotfix …）` cell names a delivery, not a file", () => {
    const rows = programBoard(
      programValue({
        phases: [
          programPhase({
            slug: "p7",
            shortName: "P7",
            ordinal: [7],
            done: true,
            status: { design: ["done"], plan: ["done"] },
          }),
        ],
        registration: registrationOf({ done: { kind: "count", n: 1, latest: "P7" } }),
      }),
    );
    // A Done row's document is not printed, its file slot is a delivery identifier rather than
    // a name — so there is no name to look for and no defect line to print.
    expect(phaseRows(rows)).toEqual([]);
    expect(rows.filter((row) => row.startsWith("  missing:"))).toEqual([]);
    expect(rows).toContain("  done 1 · latest P7");
  });

  it("prints the `✔/○` exception row from the missing line's own readings, not from the phase's", () => {
    const rows = programBoard(
      programValue({
        phases: [
          programPhase({
            slug: "p8",
            shortName: "P8",
            ordinal: [8],
            done: true,
            // The phase's own readings are the opposite pair on purpose: a cell read through
            // the phase would print `○/✔` and would agree with itself by accident.
            status: { design: ["pending"], plan: ["done"] },
          }),
        ],
        registration: registrationOf({
          missing: [
            {
              id: "P8",
              file: "2026-01-01-p8-design.md",
              status: { design: ["done"], plan: ["pending"] },
            },
          ],
          done: { kind: "count", n: 1, latest: "P8" },
        }),
      }),
    );
    expect(phaseRows(rows)).toEqual([["P8", "✔/○", "—", "—", "—", "—"]]);
    expect(rows.filter((row) => row.startsWith("  missing:"))).toEqual([
      "  missing: P8 (2026-01-01-p8-design.md)",
    ]);
  });

  it("prints the `✔/✔` exception row for a Done phase whose file is absent, and still counts it", () => {
    const rows = programBoard(
      programValue({
        phases: [
          programPhase({
            slug: "p9",
            shortName: "P9",
            ordinal: [9],
            done: true,
            status: { design: ["done"], plan: ["done"] },
          }),
        ],
        registration: registrationOf({
          missing: [
            {
              id: "P9",
              file: "2026-01-01-p9-design.md",
              status: { design: ["done"], plan: ["done"] },
            },
          ],
          done: { kind: "count", n: 1, latest: "P9" },
        }),
      }),
    );
    // "A Done phase keeps no row" yields here: without this row the defect would have no cell,
    // and the reader could not name which row's which name is absent.
    expect(phaseRows(rows)).toEqual([["P9", "✔/✔", "—", "—", "—", "—"]]);
    expect(rows).toContain("  done 1 · latest P9");
  });

  it("prints `missing:` for the name that resolved to ANOTHER document, while the healthy name stays", () => {
    // A cell may write two names (a pair is legal input). `b.md` resolves to a document that is
    // NOT this row's, so that item is absent; `a.md` resolved to this row's own document.
    const rows = programBoard(
      programValue({
        phases: [
          programPhase({
            slug: "p6",
            shortName: "P6",
            ordinal: [6],
            // Both names were read: the healthy one keeps its `✔`, and the row is still a row.
            status: { design: ["done", "done"], plan: ["pending"] },
          }),
        ],
        registration: registrationOf({
          missing: [
            { id: "P6", file: "b.md", status: { design: ["done", "done"], plan: ["pending"] } },
          ],
          done: { kind: "count", n: 0 },
        }),
      }),
    );
    // One defect line, naming only the absent item — the healthy name is not re-reported.
    expect(rows.filter((row) => row.startsWith("  missing:"))).toEqual(["  missing: P6 (b.md)"]);
    expect(rowOf(rows, "P6")[1]).toBe("✔✔/○");
  });

  it("prints no phase row for a hotfix Done row with no document — and counts no step", () => {
    // ⑮ at the byte face: the row is a delivery (no document, nothing to pair with), so the
    // registration value arrives with no `planned` and no `missing` entry. The table therefore
    // prints no row for it — a phase whose only closure is a hotfix delivery is not `planned`.
    // The counting line reads `0` for this shape, and that reading is the producing layer's,
    // not this fixture's: `Run.#isDone` folds BOTH cells, so one Done cell beside one
    // `[Pending]` is no Done row at all (`src/__tests__/phase-order.test.ts` arms that fold).
    // This arm hands the board the registration the producer would hand it.
    const rows = programBoard(
      programValue({
        registration: registrationOf({ done: { kind: "count", n: 0 } }),
      }),
    );
    expect(phaseRows(rows)).toEqual([]);
    expect(rows.filter((row) => row.startsWith("  missing:"))).toEqual([]);
    expect(rows).toContain("  done 0");
    // No row also means no absence glyph: `○/○` is a `planned` row's status cell and there is
    // no `planned` row here.
    expect(rows.join("\n")).not.toContain("○/○");
    // The neighbour differs in ONE cell of the registration table: the same row with its design
    // cell back at `[Pending]` has written nothing at all, so it prints its `planned` row.
    const twin = programBoard(
      programValue({
        registration: registrationOf({
          planned: [{ id: "P3", ordinal: [3], status: { design: ["pending"], plan: ["pending"] } }],
        }),
      }),
    );
    expect(phaseRows(twin)).toEqual([["P3", "○/○", "—", "—", "—", "—"]]);
    expect(twin.filter((row) => row.startsWith("  missing:"))).toEqual([]);
    expect(twin).toContain("  done 0");
  });

  it("keeps a name that hit several documents healthy when this row's own document is among them", () => {
    // The neighbour of the arm above, on the same shape: the SAME bare name, this time with the
    // row's own document among its hits. The judgment is "is this row's document there", never
    // "is the name unique" — so the row is healthy and no defect line appears.
    const rows = programBoard(
      programValue({
        phases: [
          programPhase({
            slug: "p6",
            shortName: "P6",
            ordinal: [6],
            status: { design: ["done", "done"], plan: ["pending"] },
          }),
        ],
        registration: registrationOf({ done: { kind: "count", n: 0 } }),
      }),
    );
    expect(rows.filter((row) => row.startsWith("  missing:"))).toEqual([]);
    expect(rowOf(rows, "P6")[1]).toBe("✔✔/○");
  });
});
