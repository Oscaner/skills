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
//   · the NODE board — the tree's occupancy and its fact block, one row per document line and
//     per wave line, the branch row, then the `next:` / `reason:` pair;
//   · the PROGRAM board — the charter's own row, one row per phase the charter's registration
//     table and the document index jointly enumerate (the registered phases, the `planned`
//     rows, the `unregistered` rows), then the two tail lines (`missing:` and `done`) and the
//     program's own terminal (`next:    done`). It prints no tree fact block: the charter row
//     is that board's whole header.
// Both paths print the same artifact block and the same legend; they differ only in the rows
// between them.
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
// The three render attachments, each with a named input:
//   · the tree fact block (`BoardFacts`) — the orphan drafts, the TWO stop-word rows (the
//     interruption family, whose cells carry their advice, and the ruling family, whose cells
//     do not) and the standing refusal, each already read by the ledger / refusal layer;
//   · the artifact observation set (`ArtifactObservation[]`) — `standard` prints the ANOMALOUS
//     rounds only, `full` prints every observation with its round coordinate;
//   · the charter's phase rows (`BoardPhase[]`) — the program board's own cells.
//
// Two round selectors, one question each: the row's LAST round (`#lastRoundOf`, the key
// `(cycle, attempt, op)`) answers the `blockers` column and — later — the `stuck:` section,
// while one op's last cycle (`#lastCycleOf`) answers the rounds column's judgement and
// superscript. Neither is a second source; both read the same `BoardRound` cells.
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
  type BoardDoc,
  type BoardFacts,
  type BoardPhase,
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

/** What the board PRINTS — one depth axis, and nothing it judges. */
export interface BoardDisplay {
  /** The depth the reader asked for, stated by ROW FAMILY (which families the screen carries,
   *  never which module folds them): `brief` keeps the header and the contract rows and folds
   *  the table, the `stuck:` section, the fact block, the artifact rows and the legend;
   *  `standard` is the default face — every row, the `stuck:` section and the anomalous
   *  artifact rows; `full` adds the node board's note bodies and every artifact observation. */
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

/**
 * BoardView — the board's ONE renderer. Invariant: one facts value renders one board, and the
 * display switches change what is printed, never what is judged (see the file's header).
 *
 * Rule zero (over the 200-line class limit): the two layouts share the fact block, the legend,
 * the token grammar and the artifact inventory — splitting per path would give the token
 * composition two sites, which is the one thing this class exists to prevent.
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
    const rows = [
      this.#header(value),
      BLANK,
      ...this.#factRows(value, display),
      ...this.#nodeRows(value, display),
    ];
    // The legend explains the glyphs a board prints; `brief` prints none of them, so it
    // carries no legend — the row-family table's third folded family.
    return display.detail === "brief" ? rows : [...rows, BLANK, this.#words.legendTail("board")];
  }

  /** The program board — the charter's altitude: the charter row, its grouped phase rows,
   *  and the program's terminal. */
  renderProgram(value: BoardValue, display: BoardDisplay = FOLDED_BOARD): readonly string[] {
    const rows = [this.#header(value), BLANK, ...this.#programRows(value, display)];
    return display.detail === "brief" ? rows : [...rows, BLANK, this.#words.legendTail("board")];
  }

  /** The header — the command word and the tree's own identity. */
  #header(value: BoardValue): string {
    return `${HEADER}: ${value.slug}`;
  }

  /** The tree fact block — occupancy, orphans, the two stop-word rows, the standing refusal. The
   *  block is set off from the document rows by one blank column whenever it carries more
   *  than the free occupancy sentence: a held or corrupt lock, a lock carrier whose record is
   *  gone, an orphan, a stopped round or a standing refusal each open the block, so the
   *  reader sees where the facts end. The depth is judged PER ROW, never per reader: the
   *  occupancy row is a contract row (`in-flight:` prints at every depth), while the
   *  observation rows below it are the fact block, which `brief` folds away. */
  #factRows(value: BoardValue, display: BoardDisplay): readonly string[] {
    const rows: string[] = [];
    const occupancy = value.rows.find((row) => row.kind === "in-flight");
    if (occupancy !== undefined && occupancy.kind === "in-flight") {
      rows.push(this.#inFlightRow(occupancy.state));
    }
    if (display.detail === "brief") return rows;
    // A dead or live holder occupies the tree exactly like an orphan or a crash does, so it
    // opens the block too — and so does a lock carrier whose record is gone: something claims
    // the tree either way. Only the state with no holder and no carrier prints the free
    // sentence inside the flow.
    const held =
      occupancy !== undefined && (occupancy.state.kind !== "absent" || occupancy.state.locked);
    const facts = value.facts;
    for (const orphan of facts.orphans) {
      const row = this.#words.boardWords().facts.orphan;
      rows.push(`  ${row.label} ${orphan}${row.join}${row.unowned}`);
    }
    rows.push(...this.#crashRows(value, "died"));
    rows.push(...this.#crashRows(value, "blocked"));
    rows.push(...this.#refusalRows(facts.refusal));
    const more =
      held ||
      facts.orphans.length > 0 ||
      facts.crashed.length > 0 ||
      facts.refusal.kind !== "absent";
    return more ? [...rows, BLANK] : rows;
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

  /** The node board's own rows: every document line, every wave line, the branch row, the
   *  artifact block, then the hop's two rows. The document, wave and branch rows are ONE table
   *  — the six columns of §2.5 under the shared header — so they are assembled as cells in the
   *  ONE ordered slot list's order (`#tableOrderOf`) and laid out once; the artifact block and
   *  the route rows are not table rows. */
  #nodeRows(value: BoardValue, display: BoardDisplay): readonly string[] {
    const rows = this.#tableOrderOf(value).map((slot) => this.#tableCellsOf(slot, display));
    const table = this.#tableBlock(rows, display);
    const artifacts = this.#artifactRows(value.observed, display);
    if (artifacts.length > 0) table.push(BLANK, ...artifacts);
    return [...table, BLANK, ...this.#route.boardRows(this.#hopOf(value))];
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

  /** The program board's own rows: the charter row and the phase rows laid out as ONE table
   *  (they share the header's six columns), then the table's two tail lines, the program
   *  seat's artifact block, and the program's terminal. The `brief` face prints neither the
   *  table nor the `missing:` defect line — its row family keeps the counting line alone. */
  #programRows(value: BoardValue, display: BoardDisplay): readonly string[] {
    const charter = this.#charterRowOf(value);
    const registration = value.registration ?? null;
    const rows: string[] = [];
    if (display.detail !== "brief") {
      rows.push(
        ...this.#tableBlock(
          [
            ...(charter === null ? [] : [this.#docCellsOf(charter, display, false)]),
            ...this.#registeredCells(value, registration),
            ...this.#unregisteredCells(registration),
          ],
          display,
        ),
        ...this.#missingRows(registration),
      );
    }
    rows.push(...this.#doneRows(registration));
    const seat =
      charter === null
        ? []
        : this.#artifactRows(
            value.observed.filter((observation) => observation.line === charter.line),
            display,
          );
    if (seat.length > 0) rows.push(BLANK, ...seat);
    rows.push(BLANK, `  next:    ${this.#words.routeWord("done")}`);
    return rows;
  }

  /** The program board's charter row — the ONE document line whose doc kind is `overall`,
   *  found through the same kind mapping the node board's labels use. */
  #charterRowOf(value: BoardValue): Extract<BoardRow, { kind: "doc" }> | null {
    return (
      value.rows.find(
        (row): row is Extract<BoardRow, { kind: "doc" }> =>
          row.kind === "doc" && reviewKindOf(Run.docTypeOf(row.line)) === "overall",
      ) ?? null
    );
  }

  /** The registered family — one row per phase the table prints, merged with the `planned`
   *  rows on the ordinal the carried values hand over: that number is the ordinal the
   *  registration pairs a document with a row by, so it is also the key this merge sorts on.
   *  The two lists arrive in that order already; the merge exists because `planned` rows belong
   *  in their own position rather than pushed to the end of the table. Two families can never
   *  share an ordinal — a `planned` row is precisely a registration row no document pairs
   *  with. A phase row the registration names a missing file for reads its status off the
   *  `missing` line's own two cells (§2.3's one exception). */
  #registeredCells(value: BoardValue, registration: BoardRegistration | null): readonly RowCells[] {
    const defects = new Map((registration?.missing ?? []).map((line) => [line.id, line]));
    const phases = (value.phases ?? []).flatMap((phase) => {
      const paired = phase.shortName;
      // A phase whose registration row is missing is the `unregistered` family's row, and a
      // Done phase is counted by the tail line alone — unless its own registration names a
      // file the tree does not hold (§2.3's one exception, a defect face).
      if (paired === null) return [];
      const defect = defects.get(paired);
      if (phase.done && defect === undefined) return [];
      return [
        {
          at: phase.ordinal,
          row: this.#phaseCells(phase, defect === undefined ? phase.status : defect.status),
        },
      ];
    });
    const planned = (registration?.planned ?? []).map((row) => ({
      at: row.ordinal,
      row: this.#plannedCells(row),
    }));
    return [...phases, ...planned]
      .sort((left, right) => Run.compareOrdinal(left.at, right.at))
      .map((slot) => slot.row);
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
      return {
        label: this.#labelOf(row.line),
        state: this.#absence(),
        provenance: this.#unreadable(),
        rounds: this.#absence(),
        findings: this.#absence(),
        blockers: this.#absence(),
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
    return kind === "overall" || kind === "plan" ? lines[kind] : lines.spec;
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

  /** THE table: the six column names (when the depth carries a table) and one line per row,
   *  every cell padded to its column's widest value so a reader can compare two rows down a
   *  column. The widths are the BLOCK's — a value wider than its column pushes the cells after
   *  it, and no value is ever truncated. The last column is unpadded: trailing blanks are not a
   *  cell. */
  #tableBlock(rows: readonly RowCells[], display: BoardDisplay): string[] {
    if (display.detail === "brief")
      return rows.map((row) => this.#tableLine(BoardView.#cellsOf(row), []));
    const table = [this.#headerCells(), ...rows.map(BoardView.#cellsOf)];
    const widths = BoardView.#widthsOf(table);
    return table.map((line) => this.#tableLine(line, widths));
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
   *  `notes +M` whose bodies print at `full` on the node board only — `withNotes` is that
   *  scope, and the program board passes `false`. */
  #segmentTailOf(ofOp: readonly BoardRound[], display: BoardDisplay, withNotes: boolean): string {
    const notes = [...new Set(ofOp.flatMap((round) => round.regrade ?? []))];
    const note = notes.length === 0 ? "" : ` ${notes.join(REGRADE_NOTE_SEPARATOR)}`;
    const rows = ofOp.flatMap((round) => round.notes);
    if (!withNotes || display.detail !== "full" || rows.length === 0) return note;
    const tokens = this.#words.boardWords().tokens;
    const count = tokens.count.replace("{count}", String(rows.length));
    const bodies = rows.map((row) => `${REGRADE_NOTE_SEPARATOR}${displayReason(row)}`).join("");
    return `${note} ${tokens.notes} ${count}${bodies}`;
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
