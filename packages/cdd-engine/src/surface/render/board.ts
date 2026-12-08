// packages/cdd-engine/src/surface/render/board.ts
// The board — one tree's progress, laid out from VALUES.
//
// INVARIANT — the board CONNECTS facts and judges none: every row it prints comes from the
// value the round layer handed it (the tree's identity, the in-flight state, the one next
// hop, the document lines with their header cells and round facts, the wave lines, the branch
// line, the tree's three fact families, the charter's phase rows and the artifact observation
// set), and every word it prints is a row of the word table. It reads no ledger, opens no
// file and resolves no name, so a board can never disagree with the command that produced the
// facts.
//
// Two render paths, one class, because a program board is the same board read at the
// charter's altitude:
//   · the NODE board — this tree's rows: the fact block (the occupancy row and the three
//     observation families), one row per document line and per wave line, the branch row, the
//     `stuck:` section and the artifact observations of the tree's own rounds;
//   · the PROGRAM board — the charter's altitude: the charter's own row, one row per phase the
//     charter's registration table and the document index jointly enumerate (the registered
//     phases, the `planned` rows, the `unregistered` rows), the two tail lines (`missing:` and
//     `done`), the charter-unreadable note, the `stuck:` section and the charter's own
//     artifact rows. It prints no tree fact block: the charter row is that board's whole
//     header.
// Both paths print the conclusion segment, the three contract rows and the same legend, and
// both carry the `stuck:` section from `standard` up; the observation blocks (the artifact
// rows, and the node board's note block at `full`) hang between that section and the contract
// rows. The two paths differ only in the rows between them, and the ONE order every section
// stands in is stated once, in the paragraph below.
//
// The program board JUDGES one row set and no cell: which phases reach the table is read off
// the phase's own `done` cell (the round layer's judgment, never re-derived here) and off the
// registration's `missing` lines (the §2.3 exception), while the four tail/row families read
// the registration value the round layer handed over. This face spells no filing decision and
// counts no wave member.
//
// One row's cells are its FACTS, never a pre-rendered string: every row is six cells — the
// label, the state, the version / task set / wave, the rounds, the findings and the blockers —
// and the two boards print them under ONE header row of six column names. A line's round cell
// is composed HERE (the display site): one segment per verb in the declared order, each naming
// that verb's CYCLE count, its last cycle's judgement (`review` only) and attempt superscript,
// with the two appends — the downgrade note and `notes +M` — riding the segment they belong to,
// in that order. A failed attempt is not a second segment. The graded findings count has a
// column of its own, so it appears exactly once per row.
//
// The sections below the header stand in ONE order, the same on both boards: the tree fact
// block (node board alone), the conclusion segment, the table region with its tail lines, the
// charter-unreadable note (program board alone), the `stuck:` section, the artifact observation
// rows, then the three contract rows (`in-flight:` · `next:` · `reason:`) and the legend. Each
// section is one block, and one blank column separates two blocks.
//
// The three render attachments, each with a named input:
//   · the tree fact block (`BoardFacts`) — the orphan drafts, the TWO stop-word rows (the
//     interruption family, whose cells carry their advice, and the ruling family, whose cells
//     do not) and the standing refusal, each already read by the ledger / refusal layer;
//   · the artifact observation set (`ArtifactObservation[]`) — `standard` prints the ANOMALOUS
//     rounds only, `full` prints every observation with its round coordinate;
//   · the charter's phase rows (`BoardPhase[]`) — the program board's own cells.
//
// Two round selectors, one question each: the row's LAST round (`#lastRoundOf`, the key
// `(cycle, attempt, op)`) answers the `blockers` column and the `stuck:` section, while one
// op's last cycle (`#lastCycleOf`) answers the rounds column's judgement and superscript.
// Neither is a second source; both read the same `BoardRound` cells.
//
// ONE selector picks the report row — the row the `stuck:` section and the conclusion's
// `blockers:` cell both read, so the two faces can never disagree: the first row in display
// order whose last round blocks, else the `current:` row, else no row at all.
//
// One depth axis, and it judges nothing: `BoardDetail` is `brief` · `standard` · `full`, and a
// renderer reads it as the question "how much of this tree does the reader get".
//
// Module-level exports are the types, the default depth value and the class — zero bare
// functions.

import {
  displayReason,
  REGRADE_NOTE_SEPARATOR,
  reviewKindOf,
} from "../../docs/judging/criteria.ts";
import type { NextHop } from "../../run/advance/next.ts";
import type { InFlightState } from "../../run/dispatch/inflight.ts";
import type { RefusalState } from "../../run/gate/refusal.ts";
import {
  type ArtifactObservation,
  type BlockerRow,
  type BoardDoc,
  type BoardFacts,
  type BoardPhase,
  type BoardPhaseStatus,
  type BoardPlannedRow,
  type BoardRegistration,
  type BoardRound,
  type BoardRow,
  type PhaseReading,
  Run,
} from "../../run/index.ts";
import type { ArtifactRead } from "../../run/ledger/artifact-reads.ts";
import { BRANCH_LINE_WORD, RoundIdentity } from "../../run/ledger/identity.ts";
import type { CrashedRound, RoundFamily } from "../../run/ledger/ledger.ts";
import type { PhaseCellKey, Words } from "../words/words.ts";
import type { RouteRenderer } from "./route.ts";

/** The label column of the board's row block — `  ` plus the label padded to this width.
 *  `overall` is the longest verb the board prints, so every value starts in one column. */
const LABEL_WIDTH = 9;

/** The continuation column of an `art:` block — the value column of the rows beneath one
 *  `art:` header. */
const CONTINUATION = "           ";

/** The board's header — the command's own name, the same word the command surface spells. */
const HEADER = "cdd board";

/** The board's blank column — the one separator between a board's sections. */
const BLANK = "";

/** The table's column gap — one separator between two padded columns, so a cell starts in the
 *  same place on every row of a block. */
const COLUMN_GAP = "  ";

/** The DECLARED verb order — the table's segment order AND the tie-break the row's last-round
 *  selector uses (`implement → review → fix`: two rounds sharing one cycle were dispatched in
 *  this order, so the later word is the later round). An undeclared verb appends after these,
 *  never dropped. */
const OP_ORDER: readonly string[] = ["implement", "review", "fix"];

/** The `stuck:` section's continuation limit — the carrier's blocking findings arrive already
 *  projected to at most this many by the round layer, and this is the section's own last word:
 *  a round handed more prints three, in the carrier's order. */
const CONTINUATION_LIMIT = 3;

/** What the board PRINTS — one depth axis, and nothing it judges. */
export interface BoardDisplay {
  /** The depth the reader asked for, stated by ROW FAMILY — the families the screen carries,
   *  never the module that folds them. The three stops: `brief` (the header, the conclusion
   *  segment, the contract rows, and, on the program board alone, the done tail line and the
   *  charter-unreadable note) · `standard` (every row, the `stuck:` section and the anomalous
   *  artifact rows; the default) · `full` (every artifact observation, plus the node board's
   *  note count and its note observation block). */
  readonly detail: BoardDetail;
}

/** The one depth axis — three named stops, never a pair of booleans. */
export type BoardDetail = "brief" | "standard" | "full";

/** The folded default — the standard face. */
export const FOLDED_BOARD: BoardDisplay = { detail: "standard" };

/** The board's whole input: the tree's identity plus the fact cells one round-layer read
 *  produced. */
export interface BoardValue {
  /** The tree's workspace identity — the header's one value. */
  readonly slug: string;
  /** The carried rows — the occupancy, the one hop, every document line, every wave line and
   *  the branch line. */
  readonly rows: readonly BoardRow[];
  /** The tree's three fact families. */
  readonly facts: BoardFacts;
  /** The artifact observation set, already ordered by `(cycle, attempt)`. */
  readonly observed: readonly ArtifactObservation[];
  /** The charter's phase rows — a program board's own cells, empty on a node board. */
  readonly phases?: readonly BoardPhase[];
  /** The charter registration table's four carried readings — a program board's own. Absent
   *  (or null) on a value whose tree read no registration table, which the board prints as
   *  "not read" rather than as an empty table. */
  readonly registration?: BoardRegistration | null;
  /** The `current:` identity cell — the node board's read document label, the program board's
   *  first not-Done registered row label; null when no such row exists. */
  readonly current: string | null;
}

/** Which of the two layouts a board renders. */
export type BoardShape = "node" | "program";

/** One slot of the node board's table, in the place it prints in: a document line, a wave line,
 *  the branch line — or the wave family's ABSENCE, the `wave` row a tree with no wave line still
 *  carries. The LINE rides on the slot because the branch row's word is derived here and not by
 *  the row: one list, so a rank and a printed row cannot read two sequences. */
type TableSlot =
  | {
      readonly kind: "doc";
      readonly line: string;
      readonly row: Extract<BoardRow, { kind: "doc" }>;
    }
  | {
      readonly kind: "wave";
      readonly line: string;
      readonly label: string;
      readonly row: Extract<BoardRow, { kind: "wave" }>;
    }
  | {
      readonly kind: "branch";
      readonly line: string;
      readonly row: Extract<BoardRow, { kind: "branch" }>;
    }
  | { readonly kind: "absent-wave" };

/** One table row's six cells, in the header's declared column order. A row is built as CELLS
 *  and laid out once, so the column count and the column order cannot drift between rows. */
interface RowCells {
  /** The row label (`overall` / `spec` / `plan` / `wave W1` / `branch`). */
  readonly label: string;
  /** The state cell — progress glyphs on a wave row, `<marker> <word>` on the branch row, and
   *  the absence glyph on a document row, which answers a different question. */
  readonly state: string;
  /** The third cell: a document row's version, a wave row's task set, a phase row's
   *  `wave <done>/<total>`. Never omitted — a row without a value prints the absence glyph. */
  readonly provenance: string;
  /** The round segments, or the absence glyph when the row holds no round. */
  readonly rounds: string;
  /** The graded findings total, `?` when a carrier could not be read, the absence glyph when
   *  there is no round to count. */
  readonly findings: string;
  /** The blocking reading of the row's LAST round — the five bytes of §2.5. */
  readonly blockers: string;
}

/** One phase row the program table prints — the phase, the label it prints under (the
 *  registration's `#` cell), the status the row reads and the ordinal it sorts on. ONE row set:
 *  `#registeredCells` lays its cells out and the report-row search walks it, so the two faces
 *  cannot disagree about which phases the board carries. */
interface PhaseRow {
  readonly phase: BoardPhase;
  readonly label: string;
  readonly at: readonly number[] | null;
  readonly status: BoardPhaseStatus;
}

/** The first stuck sub-row judgement — a discriminated union, so ONE accessor answers both
 *  halves the `blockers` cell needs: the stuck sub-row with its round (`?` is a reading and
 *  counts as stuck), or the absence of one together with whether the row holds any round. */
type StuckSubRow =
  | {
      readonly kind: "stuck";
      readonly subRow: PhaseCellKey;
      readonly round: BoardRound;
    }
  | { readonly kind: "none"; readonly holdsRound: boolean };

/** One report row's stuck arm — the label the section prints (`<row>`, in the board's own
 *  vocabulary) and the ONE round that blocks there. Null, on the accessor, means no row block:
 *  the section prints nothing and the `blockers:` cell falls back to the `current:` row. */
interface StuckRow {
  readonly label: string;
  readonly round: BoardRound;
}

/** One note body and the round that wrote it — the observation block's cell before the words
 *  layer shapes it. The round rides along because its coordinate is the cell's own head. */
interface NoteCell {
  readonly round: BoardRound;
  readonly body: string;
}

/**
 * BoardView — the board's ONE renderer. Invariant: one facts value renders one board, and the
 * display switches change what is printed, never what is judged (see the file's header).
 *
 * Rule zero (over the 200-line class limit): the two layouts share the fact block, the legend,
 * the token grammar, the artifact inventory and the report-row selector — splitting per path
 * would give the token composition (and the `stuck:` / `blockers:` reading the selector answers)
 * two sites, which is the one thing this class exists to prevent.
 */
export class BoardView {
  readonly #words: Words;
  readonly #route: RouteRenderer;

  constructor(words: Words, route: RouteRenderer) {
    this.#words = words;
    this.#route = route;
  }

  /** The node board — the tree at one document's altitude. */
  render(value: BoardValue, display: BoardDisplay = FOLDED_BOARD): readonly string[] {
    return BoardView.#joined([
      [this.#header(value)],
      this.#factRows(value, display),
      this.#conclusionRows(value, "node"),
      ...this.#nodeSections(value, display),
      this.#contractRows(value, display),
      ...(display.detail === "brief" ? [] : [[this.#words.legendTail("board")]]),
    ]);
  }

  /** The program board — the charter's altitude: the conclusion segment, the charter row with
   *  its grouped phase rows, the program's terminal, and the same three contract rows. */
  renderProgram(value: BoardValue, display: BoardDisplay = FOLDED_BOARD): readonly string[] {
    return BoardView.#joined([
      [this.#header(value)],
      this.#conclusionRows(value, "program"),
      ...this.#programSections(value, display),
      ...(display.detail === "brief" ? [] : [[this.#words.legendTail("board")]]),
    ]);
  }

  /** The board's ONE block join: a block that carries nothing vanishes (so an absent section
   *  leaves no blank behind), and one blank column separates two blocks that stand — including
   *  the header's own. This is the board's separator rule, spelled once. */
  static #joined(sections: readonly (readonly string[])[]): readonly string[] {
    return sections
      .filter((section) => section.length > 0)
      .flatMap((section, at) => (at === 0 ? section : [BLANK, ...section]));
  }

  /** The header — the command word and the tree's own identity. */
  #header(value: BoardValue): string {
    return `${HEADER}: ${value.slug}`;
  }

  /** The tree fact block — occupancy, orphans, the two stop-word rows, the standing refusal. The
   *  block is ONE section: its rows are not separated from each other, and the board's one block
   *  join sets it off from its neighbours. The depth is judged PER ROW, never per reader: the
   *  occupancy row is a contract row (`in-flight:` prints at every depth, here at `standard` and
   *  `full` and in the contract rows at `brief`), while the observation rows below it are the
   *  fact block, which `brief` folds away. */
  #factRows(value: BoardValue, display: BoardDisplay): readonly string[] {
    // `brief` prints no fact block: the occupancy row it used to carry is a CONTRACT row there
    // and stands with the other two, below the conclusion (§1.1's folded row family).
    if (display.detail === "brief") return [];
    const rows: string[] = [];
    const occupancy = this.#occupancyOf(value);
    if (occupancy !== null) rows.push(this.#inFlightRow(occupancy));
    const facts = value.facts;
    for (const orphan of facts.orphans) {
      const row = this.#words.boardWords().facts.orphan;
      rows.push(`  ${row.label} ${orphan}${row.join}${row.unowned}`);
    }
    rows.push(...this.#crashRows(value, "died"));
    rows.push(...this.#crashRows(value, "blocked"));
    rows.push(...this.#refusalRows(facts.refusal));
    return rows;
  }

  /** The tree's occupancy, when the carried rows hold one — the ONE read of that row, shared by
   *  the fact block that opens with it and the contract rows that print it at `brief`. */
  #occupancyOf(value: BoardValue): InFlightState | null {
    const row = value.rows.find((entry) => entry.kind === "in-flight");
    return row !== undefined && row.kind === "in-flight" ? row.state : null;
  }

  /** The conclusion segment — ONE line, two cells joined by the board's one separator: where the
   *  tree stands (`current:`) and the blocking reading of the report row (`blockers:`). Every
   *  depth prints it, so it is the first section below the header at `brief` and the section
   *  between the fact block and the table elsewhere. */
  #conclusionRows(value: BoardValue, shape: BoardShape): readonly string[] {
    const words = this.#words.boardWords().conclusion;
    const current = value.current ?? this.#absence();
    const blockers = this.#reportBlockersOf(value, shape);
    return [
      `  ${words.current} ${current}${this.#words.capsuleSeparator()}${words.blockers} ${blockers}`,
    ];
  }

  /** The conclusion's `blockers:` cell — the ONE selector's reading, in its three arms: a stuck
   *  row's count (with that row's label when it is not the `current:` row), else the `current:`
   *  row's own `blockers` cell, else the absence glyph. The stuck arm precedes the absence arm,
   *  so a charter whose every phase is Done still reports its stuck `overall` row. */
  #reportBlockersOf(value: BoardValue, shape: BoardShape): string {
    const stuck = this.#reportStuckOf(value, shape);
    if (stuck === null) return this.#currentCellOf(value, shape) ?? this.#absence();
    const reading = this.#blockersReading(stuck.round.blockers) ?? "0";
    if (stuck.label === value.current) return reading;
    const attribution = this.#words.boardWords().conclusion.attribution;
    return `${reading} ${attribution.replace("{row}", stuck.label)}`;
  }

  /** The `blockers` cell of the row `current:` names — the fallback arm of the selector, read off
   *  the SAME cell the table prints for that row. Null when no row carries that label: the third
   *  arm, where the conclusion prints the absence glyph and no `stuck:` section appears. */
  #currentCellOf(value: BoardValue, shape: BoardShape): string | null {
    const current = value.current;
    if (current === null) return null;
    if (shape === "program") {
      const phase = (value.phases ?? []).find((row) => row.shortName === current);
      if (phase !== undefined) return this.#phaseBlockersCell(phase);
      // A `planned` row is registered with no document behind it: no round exists to count, so
      // its cell is the absence glyph, exactly as the table prints it.
      const planned = (value.registration?.planned ?? []).some((row) => row.id === current);
      return planned ? this.#absence() : null;
    }
    for (const slot of this.#tableOrderOf(value)) {
      if (slot.kind === "absent-wave") continue;
      const cells = this.#tableCellsOf(slot, FOLDED_BOARD);
      if (cells.label === current) return cells.blockers;
    }
    return null;
  }

  /** One stop-word family's row — the cells of exactly that family, each naming the row it
   *  belongs to, in the order the table above prints those rows. Zero cells print NO row: the
   *  family is absent, never an empty label. The row word and the cell's own shape come from the
   *  words layer, the cells join on the board's ONE list separator (the capsules' own byte, so a
   *  second ` · ` never arises), and the advice a `died:` cell carries is that table's too — this
   *  face composes no byte of its own. */
  #crashRows(value: BoardValue, family: RoundFamily): readonly string[] {
    const ofFamily = value.facts.crashed.filter((cell) => cell.family === family);
    if (ofFamily.length === 0) return [];
    const cells = this.#cellsInRowOrder(value, ofFamily);
    const row = this.#words.boardWords().facts[family];
    const tokens = cells.map((cell) =>
      this.#words.boardCrashCell(this.#rowLabelOf(value, cell.line), cell),
    );
    return [`  ${row.label} ${tokens.join(this.#words.capsuleSeparator())}`];
  }

  /** The occupancy row — the holder's identity, the corrupt shapes, the `carrier-only` word
   *  when the lock carrier stands with no record behind it, or the free sentence. A DEAD
   *  holder adds the takeover hint the in-flight family's own renderer chooses. */
  #inFlightRow(state: InFlightState): string {
    if (state.kind === "absent") {
      return `  in-flight: ${this.#words.inFlightAbsence(state.locked)}`;
    }
    if (state.kind === "corrupt") {
      const inFlight = this.#words.inFlightWords();
      return `  in-flight: ${state.locked ? inFlight.corruptLocked : inFlight.corruptUnlocked}`;
    }
    const record = state.record;
    const dead = state.alive ? "" : ` — ${this.#words.inFlightTakeoverHint(state.targetGone)}`;
    const cells = [
      `pid ${record.pid}`,
      `op: ${record.phase ?? "dispatch"}`,
      record.cycle === null ? null : `cycle: ${record.cycle}`,
      record.attempt === null ? null : `attempt: ${record.attempt}`,
      `slug: ${record.slug}`,
      `wave: ${record.wave ?? "none"}`,
    ].filter((cell): cell is string => cell !== null);
    return `  in-flight: ${cells.join(" · ")}${dead}`;
  }

  /** The tree's standing refusal, as its own row: `absent` prints nothing, a corrupt record
   *  prints its own line, and a standing record prints the record's own cells — the station
   *  and the conclusion are DATA, so this row spells neither. The row is an observation: it
   *  joins no aggregation and moves no count. */
  #refusalRows(state: RefusalState): readonly string[] {
    if (state.kind === "absent") return [];
    const row = this.#words.refusalWords();
    if (state.kind === "corrupt") return [`  ${row.token} ${row.corrupt}`];
    const facts = state.facts;
    return [
      `  ${row.token} ${facts.op} ${facts.cycle}·a${facts.attempt} ${facts.station} · ${facts.detail}`,
    ];
  }

  /** The node board's table region as separate blocks: the six-column table, the `stuck:`
   *  section, the notes observation block, then the artifact observation rows. `brief` keeps
   *  none of them — its row family carries no table, no `stuck:` section, no note block and no
   *  artifact row. */
  #nodeSections(value: BoardValue, display: BoardDisplay): readonly (readonly string[])[] {
    if (display.detail === "brief") return [];
    return [
      this.#nodeRows(value, display),
      this.#stuckRows(value, "node", display),
      this.#noteRows(value, display),
      this.#artifactRows(value.observed, display),
    ];
  }

  /** The node board's table itself: every document line, every wave line and the branch row as
   *  ONE six-column block — the artifact block, the `stuck:` section and the note block are not
   *  table rows. */
  #nodeRows(value: BoardValue, display: BoardDisplay): readonly string[] {
    const slots = this.#tableOrderOf(value);
    const cells = slots.map((slot) => this.#tableCellsOf(slot, display));
    // The column width is read off the DEEPEST face, so the same board prints the same columns
    // at `standard` and at `full`: the `notes` count field is in the width at every depth, and
    // only its PRINTING moves with the depth (§2.1).
    const deepest =
      display.detail === "full"
        ? cells
        : slots.map((slot) => this.#tableCellsOf(slot, { detail: "full" }));
    return this.#tableBlock(cells, deepest);
  }

  /** The node board's notes observation block — ONE line per note body, in the table's own row
   *  order and, inside a row, in `(cycle, attempt, op)` order (the fact block's order), so the
   *  key a reader reads at the head of a cell is the key the block sorted on. The bodies print
   *  HERE and never in a cell, which is what keeps the table's width independent of the depth.
   *  `standard` folds the block, and the program board has no note face at all — not even its
   *  charter row's (`#roundsCell` is handed `withNotes: false` there). */
  #noteRows(value: BoardValue, display: BoardDisplay): readonly string[] {
    if (display.detail !== "full") return [];
    const label = this.#words.boardWords().note.label;
    return this.#tableOrderOf(value).flatMap((slot) => {
      if (slot.kind === "absent-wave") return [];
      const row = slot.kind === "wave" ? slot.label : this.#labelOf(slot.line);
      return this.#notesOf(slot.row.rounds).map(
        ({ round, body }) => `  ${label} ${this.#words.boardNoteCell(row, round, body)}`,
      );
    });
  }

  /** One row's note bodies with the round each belongs to, in `(cycle, attempt, op)` order — the
   *  comparison key the board's last-round selector uses, taken ascending because this block
   *  reads like the fact block. Two notes the carrier wrote in one round keep the carrier's own
   *  order: the fold is stable, so a round's own sequence is never re-sorted. */
  #notesOf(rounds: readonly BoardRound[]): readonly NoteCell[] {
    return rounds
      .flatMap((round) => round.notes.map((body) => ({ round, body: displayReason(body) })))
      .filter((cell) => cell.body !== "")
      .sort((left, right) => BoardView.#noteOrder(left.round, right.round));
  }

  /** Whether one note's round comes before another's on `(cycle, attempt, op)` — ascending, the
   *  declared verb order breaking the last tie. */
  static #noteOrder(left: BoardRound, right: BoardRound): number {
    if (left.cycle !== right.cycle) return left.cycle - right.cycle;
    if (left.attempt !== right.attempt) return left.attempt - right.attempt;
    return BoardView.#rankOf(left.op) - BoardView.#rankOf(right.op);
  }

  /** The table's slots in the order the board prints them — every document line, every wave
   *  line, then the branch line, each in `value.rows` order, and the wave family's ABSENCE in
   *  the wave slot when the tree holds no wave line. This list is the ONE owner of that order:
   *  `#nodeRows` walks it to lay the table out and `#tabularRanksOf` folds it into the ranks the
   *  fact block sorts by, so a printed row and the cell naming it cannot read two sequences. */
  #tableOrderOf(value: BoardValue): readonly TableSlot[] {
    const rows = value.rows;
    const docs: readonly TableSlot[] = rows.flatMap((row): readonly TableSlot[] =>
      row.kind === "doc" ? [{ kind: "doc", line: row.line, row }] : [],
    );
    const waves: readonly TableSlot[] = rows
      .flatMap((row) => (row.kind === "wave" ? [row] : []))
      .map(
        (row, at): TableSlot => ({
          kind: "wave",
          line: row.line,
          label: this.#waveLabelOf(at),
          row,
        }),
      );
    // The tree carries ONE branch line; the slot list takes the first, the same one the rule
    // rows and the round layer read.
    const branchRow = rows.find(
      (row): row is Extract<BoardRow, { kind: "branch" }> => row.kind === "branch",
    );
    const branch: readonly TableSlot[] =
      branchRow === undefined ? [] : [{ kind: "branch", line: BRANCH_LINE_WORD, row: branchRow }];
    const waveSlots: readonly TableSlot[] = waves.length === 0 ? [{ kind: "absent-wave" }] : waves;
    return [...docs, ...waveSlots, ...branch];
  }

  /** One table slot's cells — the slot decides which row builder answers it. Exhaustive over the
   *  four kinds, so a fifth kind is a compile error rather than a silently dropped row. */
  #tableCellsOf(slot: TableSlot, display: BoardDisplay): RowCells {
    switch (slot.kind) {
      case "doc":
        return this.#docCellsOf(slot.row, display, true);
      case "wave":
        return this.#waveCellsOf(slot.row, slot.label, display);
      case "branch":
        return this.#branchCells(slot.row, display);
      case "absent-wave":
        return this.#waveAbsenceCells();
    }
  }

  /** The program board's sections, in the board's ONE order: the phase table with its `missing:`
   *  defect line, the counting line, the charter-unreadable note, the `stuck:` section, the
   *  program seat's artifact rows, and the three contract rows. `brief` folds the table and the
   *  `missing:` line; every other family keeps the place it has at `standard`. */
  #programSections(value: BoardValue, display: BoardDisplay): readonly (readonly string[])[] {
    const charter = this.#charterRowOf(value);
    const registration = value.registration ?? null;
    const table: readonly string[] =
      display.detail === "brief"
        ? []
        : [
            ...this.#tableBlock([
              ...(charter === null ? [] : [this.#docCellsOf(charter, display, false)]),
              ...this.#registeredCells(value, registration),
              ...this.#unregisteredCells(registration),
            ]),
            ...this.#missingRows(registration),
          ];
    return [
      table,
      this.#doneRows(registration),
      this.#charterUnreadableRows(registration),
      this.#stuckRows(value, "program", display),
      this.#programArtifactRows(value, charter, display),
      this.#programContractRows(value),
    ];
  }

  /** The program seat's artifact rows — the charter's carrier sidecars, read in the program's
   *  workspace, so a node board never reports another seat's files. */
  #programArtifactRows(
    value: BoardValue,
    charter: Extract<BoardRow, { kind: "doc" }> | null,
    display: BoardDisplay,
  ): readonly string[] {
    if (charter === null) return [];
    return this.#artifactRows(
      value.observed.filter((observation) => observation.line === charter.line),
      display,
    );
  }

  /** The three contract rows on the program board: the tree's holder sentence, then the
   *  program's own terminal and its declared degradation. A program has no tree fact block, so
   *  all three stand together — the same three rows, the same order, as the node board's. */
  #programContractRows(value: BoardValue): readonly string[] {
    const occupancy = this.#occupancyOf(value);
    return [
      ...(occupancy === null ? [] : [this.#inFlightRow(occupancy)]),
      ...this.#route.programBoardRows(),
    ];
  }

  /** The three contract rows on the node board — `in-flight:` · `next:` · `reason:`, at every
   *  depth. The row COUNT is this section's, never the hop's: the pair the route face answers is
   *  two rows whether or not a hop read (each absent value slot carries the declared `(none)`
   *  degradation), so a tree with no hop still prints all three rows in the one order §1.1
   *  declares. At `standard` and `full` the occupancy row has already opened the fact block, so
   *  it is not printed twice; at `brief`, where no fact block stands, it takes its place
   *  here. */
  #contractRows(value: BoardValue, display: BoardDisplay): readonly string[] {
    const occupancy = display.detail === "brief" ? this.#occupancyOf(value) : null;
    return [
      ...(occupancy === null ? [] : [this.#inFlightRow(occupancy)]),
      ...this.#route.boardRows(this.#hopOf(value)),
    ];
  }

  /** The program board's charter row — the ONE document line whose doc kind is `overall`,
   *  found through the same kind mapping the node board's labels use. */
  #charterRowOf(value: BoardValue): Extract<BoardRow, { kind: "doc" }> | null {
    return (
      value.rows.find(
        (row): row is Extract<BoardRow, { kind: "doc" }> =>
          row.kind === "doc" && reviewKindOf(Run.docTypeOf(row.line)) === "charter",
      ) ?? null
    );
  }

  /** The registered family — one row per phase the table prints, merged with the `planned`
   *  rows on the ordinal the carried values hand over: that number is the ordinal the
   *  registration pairs a document with a row by, so it is also the key this merge sorts on.
   *  The two lists arrive in that order already; the merge exists because `planned` rows belong
   *  in their own position rather than pushed to the end of the table. Two families can never
   *  share an ordinal — a `planned` row is precisely a registration row no document pairs
   *  with. */
  #registeredCells(value: BoardValue, registration: BoardRegistration | null): readonly RowCells[] {
    const phases = this.#phaseRowsOf(value, registration).map((row) => ({
      at: row.at,
      row: this.#phaseCells(row.phase, row.status),
    }));
    const planned = (registration?.planned ?? []).map((row) => ({
      at: row.ordinal,
      row: this.#plannedCells(row),
    }));
    return [...phases, ...planned]
      .sort((left, right) => Run.compareOrdinal(left.at, right.at))
      .map((slot) => slot.row);
  }

  /** The phase rows the table prints, in registration order — the ONE row set, so a row the
   *  `stuck:` section can name is always a row the table above it prints. Two phases are not
   *  here, and both exclusions are §2.3's: a document the registration pairs with no row has no
   *  `#` cell (its row is the `unregistered` family's, printed from its own `rel`), and a Done
   *  phase is counted by the tail line alone — unless its own registration names a file the tree
   *  does not hold, which is §2.3's one exception and a defect face. That exception's row reads
   *  its status off the `missing` line's own two cells, never the phase's. */
  #phaseRowsOf(value: BoardValue, registration: BoardRegistration | null): readonly PhaseRow[] {
    const defects = new Map((registration?.missing ?? []).map((line) => [line.id, line]));
    return (value.phases ?? [])
      .flatMap((phase): readonly PhaseRow[] => {
        const label = phase.shortName;
        if (label === null) return [];
        const defect = defects.get(label);
        if (phase.done && defect === undefined) return [];
        return [
          {
            phase,
            label,
            at: phase.ordinal,
            status: defect === undefined ? phase.status : defect.status,
          },
        ];
      })
      .sort((left, right) => Run.compareOrdinal(left.at, right.at));
  }

  /** The `unregistered` family — the documents the registration table holds no row for. The
   *  row prints the document's own `rel` in the first cell: the one byte that names it, so two
   *  such documents are told apart and the `?` / `—` glyphs never appear there. Every data
   *  cell is the absence glyph and the status cell stays empty — there is no `#` cell to read.
   *  The family is the enumeration's own witness that a document went unregistered, and its
   *  order is the registration's, never a second sort of the tree. */
  #unregisteredCells(registration: BoardRegistration | null): readonly RowCells[] {
    return (registration?.unregistered ?? []).map(
      (row): RowCells => ({
        label: row.rel,
        state: "",
        provenance: this.#absence(),
        rounds: this.#absence(),
        findings: this.#absence(),
        blockers: this.#absence(),
      }),
    );
  }

  /** One document row's six cells. A document line answers 「it was reviewed how many rounds」,
   *  never 「how far did it get」: its state cell is the absence glyph and does not derive from
   *  any round, so `passed` feeds no progress symbol here. Its third cell is the registered
   *  version alone — the document's declared `status:` is not a readable fact at this altitude
   *  (P22 · D75, and `BoardDoc` does not carry it at all) and the name has no column of its own
   *  on a table whose label already names the line. */
  #docCellsOf(
    row: Extract<BoardRow, { kind: "doc" }>,
    display: BoardDisplay,
    withNotes: boolean,
  ): RowCells {
    const doc: BoardDoc | null = row.doc;
    if (doc === null) {
      // The document's own head did not read, so its two header cells take the unreadable glyph
      // (`?` is a conclusion about a carrier, never the absence glyph) while the three round
      // cells read the ledger's rounds as usual: the ledger is there, and the `stuck:` section
      // and the conclusion's `blockers:` cell read those same rounds, so one row never prints a
      // `—` beside the section's own count.
      return {
        label: this.#labelOf(row.line),
        state: this.#unreadable(),
        provenance: this.#unreadable(),
        rounds: this.#roundsCell(row.rounds, display, withNotes),
        findings: this.#findingsCell(row.rounds),
        blockers: this.#blockersCell(row.rounds),
      };
    }
    return {
      label: this.#labelOf(row.line),
      state: this.#absence(),
      provenance: doc.version ?? this.#absence(),
      rounds: this.#roundsCell(row.rounds, display, withNotes),
      findings: this.#findingsCell(row.rounds),
      blockers: this.#blockersCell(row.rounds),
    };
  }

  /** One document line's label — the line's DOC-KIND word: a phase specification and a
   *  single specification are both the `spec` line on a board, and the branch line keeps its
   *  own word (it is no document kind). ONE read: the document rows and the tree fact block's
   *  cells both print what this answers, so a row and its own cells cannot name it twice. */
  #labelOf(line: string): string {
    const kind = reviewKindOf(Run.docTypeOf(line));
    const lines = this.#words.boardWords().lines;
    if (kind === "branch") return line;
    return kind === "charter" || kind === "plan" ? lines[kind] : lines.spec;
  }

  /** One row's label, read off its line word — the ONE mapping for every row a fact cell can
   *  name: a document line through `#labelOf`, a wave line through its ordinal in this board's
   *  own wave rows, the branch line as its own word. A wave's line word (`tasks-1,2`) only
   *  carries its member set; the `W<n>` a reader sees is the row's position. A wave the plan no
   *  longer holds prints no row above, so its ordinal is not readable at all: the label is the
   *  wave word with the unreadable glyph, never a member set dressed as a wave number (a
   *  `{9}` would leave the reader guessing whether `9` is the ordinal or the task set). */
  #rowLabelOf(value: BoardValue, line: string): string {
    const known = this.#waveLabelsOf(value).get(line);
    if (known !== undefined) return known;
    const tasks = RoundIdentity.taskIdsOfWord(line);
    if (tasks.length === 0) return this.#labelOf(line);
    return `${this.#words.boardWords().lines.wave} ${this.#unreadable()}`;
  }

  /** The printed label of every wave row, keyed by its line word — read off the SAME slots the
   *  row table prints, so a wave row and a fact cell naming it cannot spell two labels. */
  #waveLabelsOf(value: BoardValue): ReadonlyMap<string, string> {
    const labelled = this.#tableOrderOf(value).flatMap((slot) =>
      slot.kind === "wave" ? [[slot.line, slot.label] as const] : [],
    );
    return new Map(labelled);
  }

  /** The `W<n>` label of the wave row at one position — the ONE derivation of that ordinal,
   *  read by the row table and by the fact block's cells alike. The row word itself
   *  (`tasks-<ids>`) only carries the member set. */
  #waveLabelOf(at: number): string {
    return `${this.#words.boardWords().lines.wave} W${at + 1}`;
  }

  /** The fact block's cell order — the ROW first, by the place the table above prints that row
   *  in, then the round's own sequence inside one row (`cycle`, `attempt`, then the declared
   *  verb order). The row key is the label the reader sees, never the ledger's line word: on
   *  the line `tasks-2` sits `wave W1` and on `tasks-10` sits `wave W2`, a byte order that says
   *  the opposite, so a block keyed by line words would contradict the rows right above it.
   *  A line the table prints no row for ranks after every printed row — it has no place above,
   *  and inventing one would put it between two rows the reader can see. */
  #cellsInRowOrder(value: BoardValue, cells: readonly CrashedRound[]): readonly CrashedRound[] {
    const ranks = this.#tabularRanksOf(value);
    const unrowed = ranks.size;
    const rankOf = (cell: CrashedRound): number => ranks.get(cell.line) ?? unrowed;
    return [...cells].sort(
      (left, right) =>
        rankOf(left) - rankOf(right) ||
        left.cycle - right.cycle ||
        left.attempt - right.attempt ||
        BoardView.#rankOf(left.op) - BoardView.#rankOf(right.op),
    );
  }

  /** The place each table row's LINE takes on the board — folded off the printed table's own
   *  slot list (`#tableOrderOf`, the same list `#nodeRows` walks), never a second grouping. The
   *  fact block ranks its cells by this map, so a cell and the row it names agree on which
   *  comes first even when the value's rows arrive in another order. The wave family's absence
   *  carries no line, so it ranks nothing. */
  #tabularRanksOf(value: BoardValue): ReadonlyMap<string, number> {
    const lines = this.#tableOrderOf(value).flatMap((slot) =>
      slot.kind === "absent-wave" ? [] : [slot.line],
    );
    return new Map(lines.map((line, at) => [line, at]));
  }

  /** One wave row's cells — the label names the wave (read off the slot list's own derivation),
   *  the state cell is the line's own closure (`✔` / `▶` / `○`), and the third cell is the task
   *  set: a wave has no version, and inventing one for its column would be inventing a fact. */
  #waveCellsOf(
    row: Extract<BoardRow, { kind: "wave" }>,
    label: string,
    display: BoardDisplay,
  ): RowCells {
    const markers = this.#words.boardWords().progress.markers;
    return {
      label,
      state: row.closed ? markers.done : row.frontier ? markers.current : markers.pending,
      provenance: `{${row.tasks.join(",")}}`,
      rounds: this.#roundsCell(row.rounds, display, true),
      findings: this.#findingsCell(row.rounds),
      blockers: this.#blockersCell(row.rounds),
    };
  }

  /** The wave family's ABSENCE — a tree with no wave line still prints one row: the absence is a
   *  printed cell, never a missing row. It takes the wave slot of `#tableOrderOf`, so the rank
   *  list and the printed table agree on where that row stands. */
  #waveAbsenceCells(): RowCells {
    return {
      label: this.#words.boardWords().lines.wave,
      state: this.#absence(),
      provenance: this.#absence(),
      rounds: this.#absence(),
      findings: this.#absence(),
      blockers: this.#absence(),
    };
  }

  /** The branch row, as CELLS — its state cell is `<marker> <word>`, the closure cell of the
   *  line the two boards never derive from a round. A branch has no version, no task set and
   *  no wave, so its third cell is the absence glyph, never an empty cell. */
  #branchCells(row: Extract<BoardRow, { kind: "branch" }>, display: BoardDisplay): RowCells {
    const markers = this.#words.boardWords().progress.markers;
    const states = this.#words.boardWords().states;
    const marker =
      row.state === "closed"
        ? markers.done
        : row.state === "reopened"
          ? markers.current
          : markers.pending;
    const word = row.state === "closed" ? states.closed : states.open;
    return {
      label: "branch",
      state: `${marker} ${word}`,
      provenance: this.#absence(),
      rounds: this.#roundsCell(row.rounds, display, true),
      findings: this.#findingsCell(row.rounds),
      blockers: this.#blockersCell(row.rounds),
    };
  }

  /** One program-board phase row's six cells. Every value is a READ: the label is the
   *  registration's `#` cell, the status is the charter's two cells side by side, the wave cell
   *  is the two TASK counts the round layer already counted, and the three round columns are
   *  composed per SUB-ROW (`spec → plan → branch`) so each segment names the child line it
   *  describes. */
  #phaseCells(phase: BoardPhase, status: BoardPhase["status"]): RowCells {
    return {
      label: phase.shortName ?? this.#unreadable(),
      state: this.#statusCell(status),
      provenance: this.#waveCell(phase),
      rounds: this.#phaseRoundsCell(phase),
      findings: this.#phaseFindingsCell(phase),
      blockers: this.#phaseBlockersCell(phase),
    };
  }

  /** One `planned` row — a registration row whose document the tree does not hold. Its short
   *  name and its two readings are the row's own; the other four cells are the absence glyph
   *  because there is no round to count yet, and `0` would read as "this phase is healthy". */
  #plannedCells(row: BoardPlannedRow): RowCells {
    return {
      label: row.id,
      state: this.#statusCell(row.status),
      provenance: this.#absence(),
      rounds: this.#absence(),
      findings: this.#absence(),
      blockers: this.#absence(),
    };
  }

  /** One phase row's sub-rows in the declared child order, each with the rounds it holds. A
   *  sub-row the phase holds no document for is still a segment (`plan —`); the `branch` one
   *  is not, because its segment appears only once that line recorded a round. */
  #subRowsOf(phase: BoardPhase): readonly { key: PhaseCellKey; rounds: readonly BoardRound[] }[] {
    const program = this.#words.boardWords().program;
    return program.subRows.map((key) => ({
      key,
      rounds: phase.cells.find((cell) => cell.key === key)?.rounds ?? [],
    }));
  }

  /** One phase row's wave cell — the wave column in TASK terms: how many members of this
   *  phase's wave rows already hold a passing round, out of their total. Both numbers were
   *  counted by the round layer (`waveDone` / `waveTotal`), so this face re-counts no wave; a
   *  phase with no wave row prints the absence glyph, never `wave 0/0`. */
  #waveCell(phase: BoardPhase): string {
    if (phase.waveDone === null || phase.waveTotal === null) return this.#absence();
    return this.#words
      .boardWords()
      .program.wave.replace("{done}", String(phase.waveDone))
      .replace("{total}", String(phase.waveTotal));
  }

  /** One phase row's `rounds` cell — one segment per sub-row holding a round, each carrying its
   *  OWN child prefix (`spec review 1 ✓ · plan review 3 ✗`); an empty `spec` / `plan` segment
   *  still prints its prefix and the absence glyph. A row holding no round at all prints the
   *  absence glyph for the whole cell, never three empty segments. */
  #phaseRoundsCell(phase: BoardPhase): string {
    const segments: string[] = [];
    let holds = false;
    for (const sub of this.#subRowsOf(phase)) {
      if (sub.rounds.length === 0) {
        if (sub.key !== "branch") segments.push(`${sub.key} ${this.#absence()}`);
        continue;
      }
      holds = true;
      // No notes at any depth on this board (§3.3): the charter row's tokens carry none either.
      for (const segment of this.#segmentsOf(sub.rounds, FOLDED_BOARD, false)) {
        segments.push(`${sub.key} ${segment}`);
      }
    }
    if (!holds) return this.#absence();
    return segments.join(this.#words.capsuleSeparator());
  }

  /** One phase row's `findings` cell — the SAME segment set and order as the rounds cell, one
   *  number per sub-row: the sum of that sub-row's graded findings, `?` when any carrier in it
   *  could not be read, the absence glyph for a sub-row with no round. */
  #phaseFindingsCell(phase: BoardPhase): string {
    const segments: string[] = [];
    let holds = false;
    for (const sub of this.#subRowsOf(phase)) {
      if (sub.rounds.length === 0) {
        if (sub.key !== "branch") segments.push(this.#absence());
        continue;
      }
      holds = true;
      segments.push(this.#findingsCell(sub.rounds));
    }
    if (!holds) return this.#absence();
    return segments.join(this.#words.boardWords().program.findingsJoin);
  }

  /** One phase row's `blockers` cell — the FIRST stuck sub-row in the declared order, read off
   *  that sub-row's LAST round alone. A sub-row whose last round could not be read is stuck
   *  too, so an earlier unreadable child outranks a later blocking one and a count from another
   *  child can never reach this cell. No sub-row stuck: `0` when the row holds any round, the
   *  absence glyph when it holds none. The sub-row set is walked once, by
   *  `#firstStuckSubRow` — the `stuck:` section reads the same accessor. */
  #phaseBlockersCell(phase: BoardPhase): string {
    const stuck = this.#firstStuckSubRow(phase);
    if (stuck.kind === "stuck") return this.#blockersReading(stuck.round.blockers) ?? "0";
    return stuck.holdsRound ? "0" : this.#absence();
  }

  /** The first stuck sub-row of one phase row — the ONE judgement both the `blockers` cell and
   *  the `stuck:` section read, so the sub-row set is traversed exactly once. Stuck means the
   *  sub-row's LAST round does not read clear (`?` counts as stuck, so an earlier unreadable
   *  child outranks a later blocking one). No sub-row stuck answers `none` with whether the
   *  row holds any round at all — the two bytes `0` and `—` are decided from that. */
  #firstStuckSubRow(phase: BoardPhase): StuckSubRow {
    let holdsRound = false;
    for (const sub of this.#subRowsOf(phase)) {
      if (sub.rounds.length === 0) continue;
      holdsRound = true;
      const last = this.#lastRoundOf(sub.rounds);
      if (last === null) continue;
      if (this.#blockersReading(last.blockers) !== null) {
        return { kind: "stuck", subRow: sub.key, round: last };
      }
    }
    return { kind: "none", holdsRound };
  }

  /** The `stuck:` section — the four branches of the ONE selection (the report row's last
   *  round), each printing its own quantifier slot and nothing else: a review round its blocking
   *  count and up to three continuation rows, a round a ruling stopped the ruling phrase (the
   *  key is the END WORD, never the op), and a carrier that could not be read the unreadable
   *  phrase with no continuation rows. Any other round prints no section at all: a recovered
   *  tree keeps no stale block. `brief` carries no section — its row family keeps the
   *  conclusion's one reading instead. */
  #stuckRows(value: BoardValue, shape: BoardShape, display: BoardDisplay): readonly string[] {
    if (display.detail === "brief") return [];
    const stuck = this.#reportStuckOf(value, shape);
    if (stuck === null) return [];
    const words = this.#words.boardWords().stuck;
    const round = stuck.round;
    const line = words.line
      .replace("{row}", stuck.label)
      .replace("{op}", round.op)
      .replace("{cycle}", String(round.cycle))
      .replace("{quantifier}", this.#stuckQuantifierOf(round.blockers));
    const head = `  ${words.label} ${line}`;
    // The continuation rows belong to the review branch alone: the other two print a phrase in
    // the quantifier slot and no rows beneath it. The carrier's own three-cell rows arrive
    // already capped at three, so this face decides only which are printable.
    return round.blockers.kind === "count"
      ? [head, ...this.#continuationRows(round.blockerRows)]
      : [head];
  }

  /** One round's quantifier slot — a count, the ruling phrase or the unreadable phrase. The
   *  fourth state (`clear`) never reaches this face: a clear round is not the report row. */
  #stuckQuantifierOf(blockers: BoardRound["blockers"]): string {
    const words = this.#words.boardWords();
    switch (blockers.kind) {
      case "count":
        return words.stuck.blockers.replace("{n}", String(blockers.n));
      case "held":
        return words.rulings;
      case "unreadable":
        return words.stuck.unreadable;
      case "clear":
        return "";
    }
  }

  /** One `stuck:` line's continuation rows — the carrier's blocking findings in the carrier's own
   *  order, two cells each: the position (the section, its line when the child wrote one) and the
   *  summary. A finding with neither cell prints no row: an empty list marker would read as a
   *  finding with no content. */
  #continuationRows(rows: readonly BlockerRow[]): readonly string[] {
    const words = this.#words.boardWords().stuck;
    return rows.slice(0, CONTINUATION_LIMIT).flatMap((row) => {
      const body = this.#continuationBody(row, words.position);
      return body === "" ? [] : [`${words.continuation}${body}`];
    });
  }

  /** One continuation row's body — the two cells with ONE space between them, and the half a row
   *  does not carry dropped whole: no position prints the summary alone, no summary prints the
   *  position alone (with no trailing space), neither prints nothing. */
  #continuationBody(row: BlockerRow, position: string): string {
    const at =
      row.section === undefined
        ? ""
        : row.line === undefined
          ? row.section
          : position.replace("{section}", row.section).replace("{line}", String(row.line));
    const summary = row.summary ?? "";
    if (at === "" || summary === "") return at === "" ? summary : at;
    return `${at} ${summary}`;
  }

  /** The report row's stuck arm — the ONE selector, one candidate set per board: the node board
   *  takes its rows in display order (`overall → spec → plan → wave W1… → branch`) and the
   *  program board takes the charter row first, then its registered phase rows in registration
   *  order. Null when no row blocks, which is the selector's second arm. */
  #reportStuckOf(value: BoardValue, shape: BoardShape): StuckRow | null {
    return shape === "program" ? this.#programStuckOf(value) : this.#nodeStuckOf(value);
  }

  /** The node board's first stuck row, in the order the table prints the rows — a wave row is
   *  in the candidate set (its carriers hold graded findings, and the table's own `blockers` cell
   *  reads it), and so is the `overall` row `--spec <phase>` opens on. */
  #nodeStuckOf(value: BoardValue): StuckRow | null {
    for (const slot of this.#tableOrderOf(value)) {
      if (slot.kind === "absent-wave") continue;
      const last = this.#lastRoundOf(slot.row.rounds);
      if (last === null || this.#blockersReading(last.blockers) === null) continue;
      const label = slot.kind === "wave" ? slot.label : this.#labelOf(slot.line);
      return { label, round: last };
    }
    return null;
  }

  /** The program board's first stuck row: the charter row (`overall`, which has no phase sub-row
   *  and so stands as its own label), then the phase rows in registration order — the SAME set
   *  `#phaseRowsOf` hands the table. A row the table folds away (a Done phase, or a document the
   *  registration pairs with no row) is therefore not a row this search can name: `stuck:` and
   *  `blockers:` point at a row the reader can find above them. */
  #programStuckOf(value: BoardValue): StuckRow | null {
    const charter = this.#charterRowOf(value);
    if (charter !== null) {
      const last = this.#lastRoundOf(charter.rounds);
      if (last !== null && this.#blockersReading(last.blockers) !== null) {
        return { label: this.#words.boardWords().lines.charter, round: last };
      }
    }
    for (const row of this.#phaseRowsOf(value, value.registration ?? null)) {
      const stuck = this.#firstStuckSubRow(row.phase);
      if (stuck.kind === "stuck") {
        return { label: `${row.label}/${stuck.subRow}`, round: stuck.round };
      }
    }
    return null;
  }

  /** The charter-unreadable note — the program board's ONE line when the registration table did
   *  not read: no phase row exists there, so the table has no state column to print and this
   *  sentence says why. It stands where a reader looks for the stuck point (after the table
   *  region, before `stuck:`) and every depth prints it, `brief` included. */
  #charterUnreadableRows(registration: BoardRegistration | null): readonly string[] {
    const read = registration !== null && registration.done.kind !== "unreadable";
    return read ? [] : [`  ${this.#words.boardWords().charterUnreadable}`];
  }

  /** The table's `missing:` tail — one line per registration name the tree does not hold, in the
   *  registration's own order. A defect line outranks the counting line it precedes (§1.1). */
  #missingRows(registration: BoardRegistration | null): readonly string[] {
    const template = this.#words.boardWords().program.missing;
    return (registration?.missing ?? []).map(
      (line) => `  ${template.replace("{id}", line.id).replace("{file}", line.file)}`,
    );
  }

  /** The table's counting line — `done <n>` with the identity appended only when the Done set
   *  has a last row, and the absence glyph (never `0`) when the registration table did not read.
   *  The one row family every depth prints, `brief` included. */
  #doneRows(registration: BoardRegistration | null): readonly string[] {
    const program = this.#words.boardWords().program;
    const line = registration?.done;
    if (line === undefined || line.kind === "unreadable") {
      return [`  ${program.done.replace("{n}", this.#absence())}`];
    }
    const head = program.done.replace("{n}", String(line.n));
    const latest = line.latest;
    return [
      `  ${latest === undefined ? head : `${head}${program.latest.replace("{id}", latest)}`}`,
    ];
  }

  /** One phase row's status cell — the charter's two columns beside each other, `/` between
   *  them and the items of one column juxtaposed. Nothing is composed into one glyph: a `✔`
   *  and a `○` are two readings of two cells. An empty status answers `""` — a document with
   *  no registration row has no cell to print (the row's own label already says so). */
  #statusCell(status: BoardPhase["status"]): string {
    const column = (readings: readonly PhaseReading[]): string =>
      readings.map((reading) => this.#reading(reading)).join("");
    const [design, plan] = [column(status.design), column(status.plan)];
    if (design === "" && plan === "") return "";
    return `${design}/${plan}`;
  }

  /** One reading's glyph — the three conclusions keep the words layer's three symbols, and the
   *  one that means "could not read" is the same `?` every other unreadable cell prints. */
  #reading(reading: PhaseReading): string {
    const words = this.#words.boardWords();
    switch (reading) {
      case "done":
        return words.progress.markers.done;
      case "pending":
        return words.progress.markers.pending;
      case "unread":
        return words.absence.unreadable;
    }
  }

  /** THE table: the six column names and one line per row, every cell padded to its column's
   *  widest value so a reader can compare two rows down a column. The widths are the BLOCK's —
   *  a value wider than its column pushes the cells after it, and no value is ever truncated.
   *  The last column is unpadded: trailing blanks are not a cell. Both callers skip this block
   *  at `brief` (that depth carries no table at all), so the head is unconditional here. */
  #tableBlock(rows: readonly RowCells[], widthRows: readonly RowCells[] = rows): string[] {
    const header = this.#headerCells();
    const widths = BoardView.#widthsOf([header, ...widthRows.map(BoardView.#cellsOf)]);
    return [header, ...rows.map(BoardView.#cellsOf)].map((line) => this.#tableLine(line, widths));
  }

  /** The header row's cells — the six column names, read off the words layer's ONE list, so a
   *  cell below prints a bare value and the name appears once per screen. */
  #headerCells(): readonly string[] {
    const program = this.#words.boardWords().program;
    return program.cells.map((column) => program.columns[column]);
  }

  /** One row's six values, in the header's declared column order. */
  static #cellsOf(row: RowCells): readonly string[] {
    return [row.label, row.state, row.provenance, row.rounds, row.findings, row.blockers];
  }

  /** The block's column widths — the widest value per column, with the label column's floor
   *  (`overall` is the longest word a label column prints) so the labels never shrink a header
   *  into the first value. */
  static #widthsOf(table: readonly (readonly string[])[]): readonly number[] {
    const widths = [LABEL_WIDTH, 0, 0, 0, 0, 0];
    for (const line of table) {
      line.forEach((cell, index) => {
        widths[index] = Math.max(widths[index] ?? 0, cell.length);
      });
    }
    return widths;
  }

  /** One line: the cells padded to their columns and joined by the ONE column gap. */
  #tableLine(cells: readonly string[], widths: readonly number[]): string {
    const padded = cells
      .map((cell, index) =>
        index === cells.length - 1 ? cell : cell.padEnd(widths[index] ?? cell.length),
      )
      .join(COLUMN_GAP);
    return `  ${padded}`.trimEnd();
  }

  /** One row's `rounds` cell — one segment per op in the declared verb order, the verb's
   *  CYCLE count, its last cycle's judgement (review only) and attempt superscript, joined by
   *  the ONE capsule separator. A failed attempt is not a second segment: a cycle that took
   *  three attempts is one `fix 2 (a3)`. A row with no round prints the absence glyph, never
   *  `0` — zero rounds is not zero findings. */
  #roundsCell(rounds: readonly BoardRound[], display: BoardDisplay, withNotes: boolean): string {
    if (rounds.length === 0) return this.#absence();
    return this.#segmentsOf(rounds, display, withNotes).join(this.#words.capsuleSeparator());
  }

  /** One row's round SEGMENTS, one per op in the declared verb order — the units the `rounds`
   *  cell joins, and the units a phase row prefixes with the child line it summarises, so a
   *  child holding two ops spells its prefix on BOTH segments. */
  #segmentsOf(
    rounds: readonly BoardRound[],
    display: BoardDisplay,
    withNotes: boolean,
  ): readonly string[] {
    const extra = [...new Set(rounds.map((round) => round.op))].filter(
      (op) => !OP_ORDER.includes(op),
    );
    const segments: string[] = [];
    for (const op of [...OP_ORDER, ...extra]) {
      const ofOp = rounds.filter((round) => round.op === op);
      if (ofOp.length === 0) continue;
      segments.push(this.#segmentOf(op, ofOp, display, withNotes));
    }
    return segments;
  }

  /** One op's segment — `op <cycles> [judgement] [(a<n>)]` in §2.5's order: the judgement
   *  BEFORE the attempt superscript, so a cycle that took two attempts and closed with no
   *  blocking finding reads `review 1 ✓ (a2)`. The two appends follow the whole segment
   *  (`#segmentTailOf`). */
  #segmentOf(
    op: string,
    ofOp: readonly BoardRound[],
    display: BoardDisplay,
    withNotes: boolean,
  ): string {
    const last = this.#lastCycleOf(ofOp);
    const cycles = new Set(ofOp.map((round) => round.cycle)).size;
    // The judgement's domain is `review` alone: a work round's carrier declares no findings,
    // so a glyph there would be an invented verdict.
    const mark = op === "review" && last !== null ? ` ${this.#markOf(last)}` : "";
    const attempt = this.#attemptSuffix(last);
    const tail = this.#segmentTailOf(ofOp, display, withNotes);
    return `${op} ${cycles}${mark}${attempt === "" ? "" : ` ${attempt}`}${tail}`;
  }

  /** One segment's two appends, in their fixed order: the downgrade note, then the child's
   *  `notes +M` count — the BODIES print in the observation block after the table (`#noteRows`),
   *  never in a cell. `withNotes` is the node board's scope; the program board passes `false`.
   *  The count has §3.3's three arms and no fourth: read with a non-zero count prints
   *  `notes +M`, read with none prints zero bytes (no invented `+0`), and an unreadable carrier
   *  prints `notes ?` — the same discriminant (`findings`) that answers the `findings` column,
   *  because one carrier answered both lists. */
  #segmentTailOf(ofOp: readonly BoardRound[], display: BoardDisplay, withNotes: boolean): string {
    const notes = [...new Set(ofOp.flatMap((round) => round.regrade ?? []))];
    const note = notes.length === 0 ? "" : ` ${notes.join(REGRADE_NOTE_SEPARATOR)}`;
    if (!withNotes || display.detail !== "full") return note;
    const tokens = this.#words.boardWords().tokens;
    if (ofOp.some((round) => round.findings.kind === "unreadable")) {
      return `${note} ${tokens.notes} ${this.#unreadable()}`;
    }
    const count = ofOp.flatMap((round) => round.notes).length;
    if (count === 0) return note;
    return `${note} ${tokens.notes} ${tokens.count.replace("{count}", String(count))}`;
  }

  /** One row's `findings` cell — the graded findings of EVERY round the row holds, because the
   *  column's segments follow the `rounds` column's own segment set. One unreadable carrier
   *  anywhere in the row prints `?` (a partial sum would read as a true total); no round at all
   *  prints the absence glyph; read and zero prints a bare `0`. */
  #findingsCell(rounds: readonly BoardRound[]): string {
    if (rounds.length === 0) return this.#absence();
    let total = 0;
    for (const round of rounds) {
      if (round.findings.kind === "unreadable") return this.#unreadable();
      total += round.findings.n;
    }
    return String(total);
  }

  /** One row's `blockers` cell — the FIVE bytes of §2.5, read off the row's LAST round only, so
   *  a later round always clears an earlier reading and a recovered tree keeps no stale count.
   *  A row with no round prints the absence glyph; `?` belongs to the round the row took. */
  #blockersCell(rounds: readonly BoardRound[]): string {
    const last = this.#lastRoundOf(rounds);
    if (last === null) return this.#absence();
    return this.#blockersReading(last.blockers) ?? "0";
  }

  /** One round's blocking reading, or null when that round does not block — the ONE map from
   *  the round layer's four states to the byte the `blockers` column prints. `?` is a reading
   *  (the carrier did not answer) and not the absence glyph: two conclusions, two bytes. */
  #blockersReading(blockers: BoardRound["blockers"]): string | null {
    switch (blockers.kind) {
      case "count":
        return String(blockers.n);
      case "held":
        return this.#words.boardWords().rulings;
      case "unreadable":
        return this.#unreadable();
      case "clear":
        return null;
    }
  }

  /** The row's LAST round — the comparison key `(cycle, attempt, op)`, the declared verb order
   *  breaking a tie because that is the order two rounds sharing one cycle are dispatched in
   *  (fix after review). It serves the `blockers` column (and, later, the `stuck:` section) and
   *  is NOT the selector the `rounds` column uses: the key names WHICH round is the last one,
   *  it never chooses between two candidates for the same question. Row-internal coordinates
   *  only — `(cycle, attempt)` is never compared across rows. */
  #lastRoundOf(rounds: readonly BoardRound[]): BoardRound | null {
    let last: BoardRound | null = null;
    for (const round of rounds) {
      if (last === null || BoardView.#later(round, last)) last = round;
    }
    return last;
  }

  /** One op's last cycle — the group's greatest cycle and, within it, its greatest attempt.
   *  It serves the `rounds` column's judgement and attempt superscript only, so the column's
   *  cycle COUNT is read beside it: a cycle whose attempts all failed still counts as one. */
  #lastCycleOf(ofOp: readonly BoardRound[]): BoardRound | null {
    let last: BoardRound | null = null;
    for (const round of ofOp) {
      if (
        last === null ||
        round.cycle > last.cycle ||
        (round.cycle === last.cycle && round.attempt > last.attempt)
      ) {
        last = round;
      }
    }
    return last;
  }

  /** Whether `left` sits after `right` on the key `(cycle, attempt, op)`. */
  static #later(left: BoardRound, right: BoardRound): boolean {
    if (left.cycle !== right.cycle) return left.cycle > right.cycle;
    if (left.attempt !== right.attempt) return left.attempt > right.attempt;
    return BoardView.#rankOf(left.op) > BoardView.#rankOf(right.op);
  }

  /** One op's place in the declared order — an op the order does not declare ranks first, so a
   *  tie it cannot break stays stable instead of being invented. */
  static #rankOf(op: string): number {
    return OP_ORDER.indexOf(op);
  }

  /** One round's re-dispatch superscript — an `a1` never appears. */
  #attemptSuffix(round: BoardRound | null): string {
    if (round === null || round.attempt === 1) return "";
    return this.#words.boardWords().tokens.attempts.replace("{attempt}", String(round.attempt));
  }

  /** The absence glyph — a row (or a cell) that carries no value at all. */
  #absence(): string {
    return this.#words.boardWords().absence.none;
  }

  /** The unreadable glyph — a value whose carrier could not be read. The other conclusion, so
   *  it never borrows the absence glyph. */
  #unreadable(): string {
    return this.#words.boardWords().absence.unreadable;
  }

  /** One round's judgement glyph — read off its BLOCKING state, never its `passed` flag: the
   *  legend defines `✓` as "no blocking finding", so a review round that returned blockers
   *  prints `✗` even though it completed its target action. `clear` is the glyph's only
   *  producer; `count` / `held` / `unreadable` all read as a failure. */
  #markOf(round: BoardRound): string {
    const judgement = this.#judgement();
    return round.blockers.kind === "clear" ? judgement.passed : judgement.failed;
  }

  /** The two judgement glyphs. */
  #judgement(): Readonly<{ passed: string; failed: string }> {
    return this.#words.boardWords().tokens.judgement;
  }

  /** The board's `art:` block — nothing at `brief`, the anomalous rounds at `standard`, every
   *  observed round at `full` (each naming its `(cycle, attempt)` coordinate). */
  #artifactRows(
    observed: readonly ArtifactObservation[],
    display: BoardDisplay,
  ): readonly string[] {
    if (display.detail === "brief") return [];
    const rows: string[] = [];
    for (const observation of observed) {
      const anomaly = BoardView.#anomalous(observation.read);
      if (display.detail !== "full" && !anomaly) continue;
      const coordinate =
        display.detail === "full"
          ? ` · ${this.#words
              .artifactWords()
              .coordinate.replace("{cycle}", String(observation.cycle))
              .replace("{attempt}", String(observation.attempt))}`
          : "";
      const words = this.#words.artifactWords();
      const head = `  ${words.label.padEnd(LABEL_WIDTH)}${observation.line}${words.join}${observation.kind}${coordinate}${words.gap}${this.#words.artifactState(BoardView.#stateOf(observation.read))}`;
      rows.push(head, ...this.#artifactFacts(observation.read));
    }
    return rows;
  }

  /** One `art:` block's continuation rows — the facts behind a sidecar that sits off its
   *  name or cannot be read. A healthy or absent round carries none. */
  #artifactFacts(read: ArtifactRead): readonly string[] {
    const labels = this.#words.artifactWords().continuation;
    const value = (label: string, fact: string): string =>
      `${CONTINUATION}${label.padEnd(LABEL_WIDTH)}${fact}`;
    if (read.kind === "misplaced") {
      return [value(labels.derived, read.path), value(labels.found, read.names.join(" · "))];
    }
    if (read.kind === "invalid") {
      return [value(labels.derived, read.path), value(labels.reason, read.reason)];
    }
    return [];
  }

  /** Whether one artifact read is the anomalous pair (the default face's whole filter). */
  static #anomalous(read: ArtifactRead): boolean {
    return read.kind === "misplaced" || read.kind === "invalid";
  }

  /** One artifact read's state word key. */
  static #stateOf(read: ArtifactRead): "ok" | "absent" | "misplaced" | "invalid" {
    return read.kind;
  }

  /** The one hop the board's `next:` row renders — read off the carried row, never derived
   *  here. */
  #hopOf(value: BoardValue): NextHop | null {
    const row = value.rows.find((entry) => entry.kind === "next");
    return row !== undefined && row.kind === "next" ? row.hop : null;
  }
}
