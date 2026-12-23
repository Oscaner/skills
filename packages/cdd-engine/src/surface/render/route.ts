// packages/cdd-engine/src/surface/render/route.ts
// The route face — the ONE place a `next:` line, a `reason:` row and the `checked:` block
// are spelled.
//
// INVARIANT — one fact, one assembly point: the capsule's `next:` and the board's `next:`
// are the SAME renderer's bytes for the SAME `NextHop`, the line gate's refusal line and the
// dry-run preview's refusal body are the same function of the same verdict, and the
// `checked:` rows the real dispatch prints are the rows a preview prints. A second
// assembly point anywhere is how two faces start disagreeing about one hop.
//
// The renderer reads the word table and nothing else: no ledger, no clock, no document, no
// file. Every sentence it prints is a row of `words` (the route vocabulary, the refusal
// vocabulary, the checked vocabulary, the in-flight recovery sentences), so the only bytes
// this file owns are the layout — the column widths and the joins between a row's own cells.
//
// The parts, and who reads them:
//   · `nextValue` / `reasonValue` — the hop's two VALUES, and `reasonValue` the FAILURE face's
//     as well (the round's stop word, its ending sentence and its log coordinate);
//   · `capsuleRows` — the capsule's `next:` / `reason:` rows;
//   · `boardRows` — the board's own two columns for the same hop (always two rows);
//   · `checkedBlock` — the `checked:` block over the caller's row set (the row set is
//     CARRIED by the verdict that produced it — this file never re-derives which rules ran):
//     by default one counting summary line plus the non-passing rows only, or the full
//     heading-plus-rows shape under `all`;
//   · `refusalBody` / `refusalDetails` — the refusal's one line and its detail rows, with
//     the wave-board's three sections for the `split` cause (read from `graph.ts`, which is
//     the only place a wave board is laid out);
//   · `lineRefusalText` — the task face's own refusal line
//     (`cdd <verb>: cannot dispatch a <phase> round — <reject>`).
//
// Module-level exports are types, the declared flag table and the class — zero bare
// functions.

import { REFS } from "../../env/process/host.ts";
import type { LineRowRefusal } from "../../run/advance/drift-station.ts";
import { NEXT_HOP_REASON, type NextHop, type Route } from "../../run/advance/next.ts";
import type { RouteTarget } from "../../run/advance/target-faces.ts";
import type { WaveVerdict } from "../../run/advance/wave.ts";
import type { TargetFact } from "../../run/dispatch/inflight.ts";
import type {
  CheckedReading,
  CheckedRow,
  PreFlightGateName,
  PreFlightReason,
  PreFlightVerdict,
} from "../../run/gate/preflight.ts";
import { PLAN_FREEZE_ROW } from "../../run/gate/preflight.ts";
import type { StopWord } from "../../run/ledger/ledger.ts";
import type { Words } from "../words/words.ts";
import { type GraphTree, GraphView } from "./graph.ts";

/** One argv-channel row — the flag spelling a literal renders. The channel is the parse's
 *  own declaration; this file reads the spelling and never hard-codes a second one. */
export interface RouteChannelRow {
  readonly flag?: string;
}

/** The argv channel, as this face reads it. A key with no row falls back to `--<key>`, so a
 *  literal never lands a bare word where a flag belongs. */
export type RouteChannels = Readonly<Record<string, RouteChannelRow>>;

/** The board's two value columns — `next:` and `reason:` start their values at the same
 *  one, which is why the labels carry their own trailing space run. */
const BOARD_NEXT = "  next:    ";
const BOARD_REASON = "  reason:  ";

/** The `(none)` degradation the board prints when no hop exists — a value, never a blank. */
const BOARD_NO_NEXT = "(none)";

/** How many hex digits of a recorded / current digest a drift diagnosis prints — the same
 *  width the shipped engine chose, so an operator's two reports of one movement read alike. */
const DRIFT_HASH_PREFIX = 12;

/** One line-leg refusal, as this face reads it: the wave gate's five rows, the drift
 *  station's `doc-drift` row (with the diagnosis its hop target answers), or the closed
 *  line's own token. */
export type LineVerdict = WaveVerdict | LineRowRefusal;

/** One refusal, as this face reads it: the structure leg's verdict, the wave gate's, or the
 *  line leg's drift row. */
export type RefusalVerdict = PreFlightVerdict | LineVerdict;

/** The `checked:` block's display mode — `failed` (the default) folds every passing row
 *  into the one counting summary line and keeps the non-passing rows; `all` prints the full
 *  heading-plus-rows block. */
export type CheckedDisplay = "failed" | "all";

/** One counted classification of a `CheckedRow` — the three summary counts, or `null` for a
 *  row the summary does not count (a `warned` rule, an `in-flight` non-free state, a
 *  `plan-ledger` ahead row and a `plan-freeze` block row). */
type CheckedTally = "passed" | "failed" | "skipped" | null;

/** The failure face's two cells, exactly as `run/advance/lifecycle.ts#DispatchFace.stop`
 *  carries them: the RECORD side's stop word (the `reason:` row's first cell) and the round's
 *  ending sentence (its message cell). The render side takes both from this value — it judges
 *  neither and falls back to nothing. */
export interface RouteStop {
  readonly cause: StopWord;
  readonly note: string;
}

/**
 * RouteRenderer — the route face's whole byte surface (see the file's header). Invariant:
 * every method answers bytes derived from the word table plus the values it is handed, so
 * two faces reading one fact print one row.
 *
 * Rule zero (over the 200-line class limit): every sentence a hop or a refusal prints has ONE
 * composition point here; splitting it by consuming face would give `next:` two spellings,
 * which is the drift this class exists to make impossible.
 */
export class RouteRenderer {
  readonly #words: Words;
  readonly #host: string;
  readonly #channels: RouteChannels;
  readonly #graph: GraphView;

  constructor(
    words: Words,
    opts: { readonly host?: string; readonly channels?: RouteChannels } = {},
  ) {
    this.#words = words;
    this.#host = opts.host ?? "";
    this.#channels = opts.channels ?? {};
    this.#graph = new GraphView(words);
  }

  /** The `next:` VALUE of one hop; `null` when the hop is absent (the failure face) or when
   *  the present hop stands for no dispatchable route. A hop carrying a frozen-block set ends
   *  with the declared parenthetical (`(plan-freeze: {3, 7})`), so the capsule, the board and
   *  both refusal faces print one set one way — the row name is the gate's declared value and
   *  the block list is the words layer's, so this face spells neither. An absent set appends
   *  nothing. */
  nextValue(hop: NextHop | null): string | null {
    const value = this.#routeValue(hop);
    if (value === null || hop?.frozen === undefined || hop.frozen.length === 0) return value;
    return `${value} ${this.#words.planFreezeRow(PLAN_FREEZE_ROW, hop.frozen)}`;
  }

  /** The hop's own value, before the frozen-set parenthetical — the route literal, the
   *  terminal word or the declared absence clause. */
  #routeValue(hop: NextHop | null): string | null {
    if (hop === null) return null;
    if (hop.hop !== null && hop.route !== null) return this.render(hop.route, hop.target);
    if (hop.to !== null) return this.render({ kind: "handoff", entry: hop.to }, hop.target);
    if (hop.reason === NEXT_HOP_REASON.docClassBlocked) {
      return `${this.#words.station("blocked")} ${this.#words.routeWord("docType")}`;
    }
    return this.#words.routeWord("done");
  }

  /** The `reason:` VALUE — the named fact that selected a hop, and, on the FAILURE face, the
   *  round's ending at the very same row. The cell order is the contract: the head cell (the
   *  hop's reason, else the stop word), then the ending sentence when the round stopped, then
   *  the log coordinate behind its fixed `log: ` prefix. A caller that supplies nothing the row
   *  could say answers `null` — no row, never an empty one. */
  reasonValue(hop: NextHop | null, stop?: RouteStop, logPath?: string): string | null {
    const cells: string[] = [];
    const head = hop?.reason ?? stop?.cause;
    if (head !== undefined) cells.push(head);
    if (stop !== undefined) cells.push(this.#noteCell(stop.note));
    if (logPath !== undefined && logPath !== "") {
      cells.push(`${this.#words.capsuleLogPrefix()}${logPath}`);
    }
    return cells.length === 0 ? null : cells.join(this.#words.capsuleSeparator());
  }

  /** One free-text cell, scrubbed before it joins a row: every line break and control
   *  character becomes a space (a row is one line), and the row's own separator becomes the
   *  declared alternative — a note can never forge a cell the row did not declare. */
  #noteCell(note: string): string {
    const separator = this.#words.capsuleSeparator();
    return note
      .replace(/[\p{Cc}\p{Cf}]+/gu, " ")
      .split(separator)
      .join(this.#words.capsuleNoteSeparator());
  }

  /** The capsule's route rows: `next: <value>` when the hop renders one, then the `reason:`
   *  row. The two rows are read off the SAME hop, so they cannot disagree. A round that ENDED
   *  has no hop and still owns its `reason:` row — it reports how the round ended and where its
   *  log lies — so an absent hop suppresses the `next:` row alone, never the pair: the `reason:`
   *  row prints whenever a hop rendered a value or the failure face supplied its stop cell. */
  capsuleRows(hop: NextHop | null, stop?: RouteStop, logPath?: string): readonly string[] {
    const value = this.nextValue(hop);
    const reason = this.reasonValue(hop, stop, logPath);
    const rows: string[] = [];
    if (value !== null) rows.push(`${this.#words.capsuleLine("next")} ${value}`);
    if (reason !== null && (value !== null || stop !== undefined)) {
      rows.push(`${this.#words.capsuleLine("reason")} ${reason}`);
    }
    return rows;
  }

  /** The board's contract pair for one hop — `next:` then `reason:`, ALWAYS two rows. The row
   *  SET belongs to §1.1's contract family (three rows on both boards, at every depth), so the
   *  count never follows the hop: an absent hop prints the declared `(none)` degradation in each
   *  value slot instead of dropping a row, and a reader finds the pair by position on any tree.
   *  The one row this face cannot answer is `in-flight:` — the occupancy cell the board composes
   *  itself, from a value this renderer never sees. */
  boardRows(hop: NextHop | null): readonly string[] {
    return this.#boardPair(this.nextValue(hop), hop === null ? null : this.reasonValue(hop));
  }

  /** The PROGRAM board's pair for the same two rows: a program has no hop, so both cells are
   *  the declared degradations — the program terminal word for `next:` and the no-hop literal
   *  for `reason:`. The `reason:` row is printed on purpose: the three contract rows stand on
   *  both boards, at every depth, so a reader finds them by position instead of remembering
   *  which board carries which. */
  programBoardRows(): readonly string[] {
    return this.#boardPair(this.#words.routeWord("done"), null);
  }

  /** One board contract pair, in the board's own two columns — the ONE composition of those
   *  prefixes and of the `(none)` degradation, so the node board and the program board print the
   *  same two-row shape and a missing value can never collapse it. */
  #boardPair(next: string | null, reason: string | null): readonly string[] {
    return [`${BOARD_NEXT}${next ?? BOARD_NO_NEXT}`, `${BOARD_REASON}${reason ?? BOARD_NO_NEXT}`];
  }

  /** The `checked:` block — the ONE renderer of the checked face, in two display modes.
   *  `failed` (the default) opens with the counting summary line the words plane composes and
   *  then prints only the non-passing rows, filtered in place from the input row set so their
   *  relative order is the caller's; a row set with no non-passing row prints the summary
   *  alone. `all` prints the full heading-plus-rows block byte for byte. The reading's word
   *  selection is the word table's: a gate row prints its own label, a rule row its result,
   *  a yield its declared reason. `takeover` is the requesting command's own flag: a row that
   *  offers a step (`carrier-only`'s takeover) omits it when the request already carried it,
   *  so one output never prescribes the flag it was given. */
  checkedBlock(
    checked: readonly CheckedRow[],
    takeover = false,
    display: CheckedDisplay = "failed",
  ): readonly string[] {
    const words = this.#words;
    if (display === "all") {
      return [
        words.checkedWords().heading,
        ...checked.map((row) => `  ${RouteRenderer.#rowLine(words, row, takeover)}`),
      ];
    }
    const counts = RouteRenderer.#countsOf(checked);
    const summary = words.checkedSummary(counts.passed, counts.failed, counts.skipped);
    const rows = checked
      .filter((row) => RouteRenderer.#isNonPassing(row.reading))
      .map((row) => `  ${RouteRenderer.#rowLine(words, row, takeover)}`);
    return [summary, ...rows];
  }

  /** The three summary counts over one row set, classified over the closed `CheckedReading`
   *  set: `ran`, a `free` in-flight state and a `passed` rule count as passed; `skipped`
   *  counts as skipped; a `failed` rule counts as failed. Every other reading is counted by
   *  none of the three and still prints below the summary line. */
  static #countsOf(checked: readonly CheckedRow[]): {
    readonly passed: number;
    readonly failed: number;
    readonly skipped: number;
  } {
    let passed = 0;
    let failed = 0;
    let skipped = 0;
    for (const row of checked) {
      const tally = RouteRenderer.#tallyOf(row.reading);
      if (tally === "passed") passed += 1;
      else if (tally === "failed") failed += 1;
      else if (tally === "skipped") skipped += 1;
    }
    return { passed, failed, skipped };
  }

  /** One reading's summary count — exhaustive over the closed `CheckedReading` set, `null`
   *  for the readings the counts do not carry. */
  static #tallyOf(reading: CheckedReading): CheckedTally {
    switch (reading.kind) {
      case "ran":
        return "passed";
      case "in-flight":
        return reading.state === "free" ? "passed" : null;
      case "rule":
        if (reading.result === "passed") return "passed";
        if (reading.result === "failed") return "failed";
        return null;
      case "skipped":
        return "skipped";
      case "plan-ledger":
      case "plan-freeze":
        return null;
      default: {
        const unclassified: never = reading;
        throw new Error(
          `RouteRenderer: "${String(unclassified)}" is not a declared checked reading`,
          { cause: unclassified },
        );
      }
    }
  }

  /** Whether one reading is a non-passing row the default display keeps below the summary:
   *  a `failed` or `warned` rule, a non-`free` in-flight state, a `plan-ledger` ahead row and
   *  a `plan-freeze` block row. Exhaustive over the closed `CheckedReading` set. */
  static #isNonPassing(reading: CheckedReading): boolean {
    switch (reading.kind) {
      case "ran":
      case "skipped":
        return false;
      case "in-flight":
        return reading.state !== "free";
      case "rule":
        return reading.result !== "passed";
      case "plan-ledger":
        return reading.ahead > 0;
      case "plan-freeze":
        return reading.blocks.length > 0;
      default: {
        const unclassified: never = reading;
        throw new Error(
          `RouteRenderer: "${String(unclassified)}" is not a declared checked reading`,
          { cause: unclassified },
        );
      }
    }
  }

  /** One checked row's line — the row's own label plus its value, except the plan-ledger
   *  row whose declared word already begins with that label (printing it twice would read as
   *  two rows of one fact). */
  static #rowLine(words: Words, row: CheckedRow, takeover: boolean): string {
    const reading = row.reading;
    if (reading.kind === "plan-ledger") {
      return words.checkedPlanAhead(reading.ahead);
    }
    if (reading.kind === "ran") return row.row;
    return `${row.row}: ${RouteRenderer.#valueOf(words, reading, takeover)}`;
  }

  /** One reading's value word — the cells that stand beside a row's own label. */
  static #valueOf(words: Words, reading: CheckedReading, takeover: boolean): string {
    const checked = words.checkedWords();
    if (reading.kind === "skipped") return words.checkedSkip(reading.reason);
    if (reading.kind === "in-flight") {
      return RouteRenderer.#inFlightWord(words, reading, takeover);
    }
    // The block-number spelling lives in the words layer alone: this face composes the row
    // label and the value's join, never the set's own braces. The `plan-freeze` discriminant
    // here shares its spelling with the gate ROW's name and stays unwelded: renaming the row
    // moves that one declaration and leaves this arm alone, and the reverse holds too.
    if (reading.kind === "plan-freeze") return words.checkedPlanFreeze(reading.blocks);
    if (reading.kind === "rule") {
      if (reading.result === "passed") return checked.passed;
      if (reading.result === "failed") return checked.failed;
      return words.checkedWarned(reading.count);
    }
    return "";
  }

  /** The in-flight row's six words. The fourth state is the in-flight family's own naked
   *  line (the same renderer the board and the preview read), never a seventh word here;
   *  `carrier-only` IS the sixth — a record absent while its carrier stands — so it maps to
   *  the table's own row rather than riding the target-gone fallback, and the takeover step
   *  rides beside it only while the request carried no flag. */
  static #inFlightWord(
    words: Words,
    reading: Extract<CheckedReading, { kind: "in-flight" }>,
    takeover: boolean,
  ): string {
    const checked = words.checkedWords().inFlight;
    const { state } = reading;
    if (state === "free") return checked.free;
    if (state === "carrier-only") return words.inFlightAbsence(true, takeover);
    if (state === "held") return checked.held.replace("{pid}", String(reading.pid ?? 0));
    if (state === "stale") return words.inFlightStale(reading.pid ?? 0);
    if (state === "corrupt-locked") return checked.corruptLocked;
    if (state === "corrupt-unlocked") return checked.corruptUnlocked;
    return words.inFlightTargetGone((reading.targetGone ?? []) as readonly TargetFact[]);
  }

  /** The refusal's ONE line, without the channel anchor: `<token> · <sentence>` — or, on the
   *  verdict that carries no row, the word table's double-gap sentence alone.
   *
   *  TWO ANCHOR FACES read this body, and which one prints it is decided by the ROW:
   *  `surface/index.ts#writeStructureBlocked` puts the `CDD_BLOCKED:` anchor in front of the
   *  rows that own that channel (`CDD_BLOCKED_GATES`) and the `cdd <verb>:` command anchor in
   *  front of the two that keep their own face (`graph` · `plan-ledger`). The no-gate verdict
   *  takes the command anchor: it is not a row refusing, so no channel owns it. That absence
   *  is NOT an error — a `--cutover` dispatch whose takeover no leg authorizes answers a
   *  structure leg that PASSED, and its sentence is the declared `Words#refusalDoubleGap`
   *  (`surface.refusal.doubleGap`).
   *  `fill` is the template's own value where the reason word carries one — a graph refusal's
   *  violation count, or the filled holder report a `held` refusal prints (the gate's own
   *  reading carries the pid, never the holder's command line). An absent fill never leaves a
   *  `{slot}` in the byte: the row falls back to the closed form the checked face prints. */
  refusalBody(verdict: RefusalVerdict, fill?: string | null): string {
    if (RouteRenderer.isLine(verdict)) return RouteRenderer.#lineCause(verdict);
    const stage = RouteRenderer.#rowWord(verdict.gate, this.#words);
    if (verdict.gate === undefined) return stage;
    const sentence = this.#reasonSentence(verdict, fill ?? null);
    return sentence === null ? stage : `${stage}${this.#words.refusalWords().join}${sentence}`;
  }

  /** One structure refusal's row word — an EXHAUSTIVE read of the gate's closed row set, so a
   *  row that joins the vocabulary does not compile here until it names its word. `undefined`
   *  is a DECLARED arm, not a default: it is the double-gap takeover, a legal verdict that
   *  passed the structure leg and therefore carries no row. The `default` arm receives `never`
   *  at compile time and exists only for a value constructed outside the set (`as`), which a
   *  closed union cannot forbid at runtime — it throws WITH the offending value as the cause,
   *  so a byte never degrades into the string `undefined`. */
  static #rowWord(gate: PreFlightGateName | undefined, words: Words): string {
    switch (gate) {
      case undefined:
        return words.refusalDoubleGap();
      case "tree-clean":
      case "in-flight":
      case "graph":
      case "plan-ledger":
      case "doc-contract":
      case "route":
      // The row NAME, read from its one declaration so a rename moves no renderer here.
      case PLAN_FREEZE_ROW:
      case "no-host":
      case "carrier":
      case "dispatch-input":
      case "artifact":
      case "skill-ref":
        return words.refusalRow(gate);
      default: {
        const unclassified: never = gate;
        throw new Error(
          `RouteRenderer: "${String(unclassified)}" is not a declared pre-flight row`,
          { cause: unclassified },
        );
      }
    }
  }

  /** The refusal's detail rows, already indented as the channel prints them. The wave gate's
   *  `split` cause is the ONE cause that carries the wave board (the three sections
   *  `graph.ts` lays out); every other cause prints the details the verdict carries. A `route`
   *  refusal appends ONE further row — the step the refusal demands — after every row above.
   *  Two conditions pin two different facts: the ROW fixes the scope (no other row's recovery
   *  sentence names a step), and the presence of the carried hop is the gate's own decision
   *  (`#refuse` fills it for this row alone), not a property of the hop's shape. The value is
   *  `nextValue`'s — this row is a third caller of the ONE producer, never a second spelling;
   *  and it is not added to `PreFlightVerdict#details`, whose first member is the REFUSAL
   *  RECORD's conclusion (the board's standing-refusal row prints that cell). */
  refusalDetails(verdict: RefusalVerdict, tree: GraphTree | null = null): readonly string[] {
    if (RouteRenderer.isLine(verdict)) {
      return !("leg" in verdict) && verdict.reason === "split" && tree !== null
        ? this.#graph
            .render(tree)
            .split("\n")
            .map((line) => `  ${line}`)
        : [];
    }
    // A station refusal's conclusion is the station's OWN body: its first line rides the
    // anchor (`refusalBody`), and every further line is printed VERBATIM — the rows carry
    // their own indentation (`  derived:` / `  found:` / `  repair:`), so re-indenting them
    // here would move a byte the words plane owns.
    const station = RouteRenderer.#stationDetailOf(verdict);
    const carried = (verdict.details ?? []).map((detail) => `  ${detail}`);
    const rows = station === null ? carried : [...station.slice(1), ...carried];
    const hop = RouteRenderer.#hopCarried(verdict.next);
    const next = hop === null ? null : this.nextValue(hop);
    if (verdict.gate === "route" && next !== null) {
      return [...rows, `  ${this.#words.capsuleLine("next")} ${next}`];
    }
    return rows;
  }

  /** The hop one `route` refusal carries, read back into this face's own type. The gate
   *  segment TRANSPORTS the cell without naming a single one of its cells — its boundary test
   *  forbids reaching `run/advance`, and that ban covers type-only imports — so the narrowing
   *  happens here, once, at the only place the value is ever read. The claim is safe by
   *  construction rather than by the `as`: `run/advance/reads.ts#AdvanceReads.preflight` is the
   *  cell's ONE producer and fills it with the frame's own hop, and no other writer exists. */
  static #hopCarried(cell: unknown): NextHop | null {
    return cell === undefined || cell === null ? null : (cell as NextHop);
  }

  /** Whether one verdict is a LINE-leg refusal — the wave gate's (its `open` cell), the drift
   *  station's or the closed line's (both carry the `leg` discriminant). All three answer the
   *  same one-line shape and none carries the structure leg's `details`, so every reader
   *  branches on this predicate rather than on one type's cell. */
  static isLine(verdict: RefusalVerdict): verdict is LineVerdict {
    return "open" in verdict || "leg" in verdict;
  }

  /** One station refusal's detail body, split into its lines; null for a named reason (its
   *  sentence is the word table's) and for a line-leg verdict. */
  static #stationDetailOf(verdict: RefusalVerdict): readonly string[] | null {
    if (RouteRenderer.isLine(verdict)) return null;
    if (verdict.reason !== undefined) return null;
    const detail = verdict.record?.detail;
    return detail === undefined || detail.length === 0 ? null : detail.split("\n");
  }

  /** The task face's refusal line — `cdd <verb>: cannot dispatch a <phase> round — <reject>`,
   *  with the hop's executable `next:` appended when the hop renders one. */
  lineRefusalText(
    verb: string,
    phase: string,
    verdict: LineVerdict,
    hop: NextHop | null = null,
  ): string {
    const cause = RouteRenderer.#lineCause(verdict);
    const value = this.nextValue(hop);
    const reject =
      value === null ? cause : `${cause} · ${this.#words.capsuleLine("next")} ${value}`;
    return this.#words.translate("surface.render.route.lineRefusal", { verb, phase, reject });
  }

  /** The one route → literal face: the complete executable command (a line hop), the
   *  pipeline entry (a handoff), or the bare terminal word. Both the capsule and the board
   *  reach the literal through `nextValue`, so their bytes cannot fork. */
  render(route: Route, target?: RouteTarget | null): string {
    switch (route.kind) {
      case "done":
        return this.#words.routeWord("done");
      case "handoff":
        return this.#handoffText(route, target);
      case "next-wave":
        return `${this.#words.routeWord("implement")} ${this.#flag("plan")} ${this.#planOf(target)} ${this.#flag("tasks")} ${route.tasks}`;
      case "review":
        return this.#reviewText(target);
      case "fix":
        return this.#fixText(route, target);
    }
  }

  /** The line leg's cause cell — the wave gate's token, or the drift row's token plus the
   *  diagnosis its HOP TARGET answered (`layer` · `line` · both digest ends). The prefix width
   *  is this face's, so the diagnosis VALUE carries no truncated hash of its own; a drift row
   *  whose target moved nowhere prints the bare token. */
  static #lineCause(verdict: LineVerdict): string {
    if (!("leg" in verdict)) {
      return "reason" in verdict && verdict.reason !== undefined ? verdict.reason : "split";
    }
    const drift = verdict.drift;
    if (drift === undefined) return verdict.reason;
    const prefix = (hash: string): string => hash.slice(0, DRIFT_HASH_PREFIX);
    return `${verdict.reason} · layer=${drift.layer} · line=${drift.line} · recorded=${prefix(
      drift.recorded,
    )} · current=${prefix(drift.current)}`;
  }

  /** The sentence behind one named reason. A station refusal carries no reason word at all
   *  (its conclusion is the gate's own detail rows), and the two in-flight reasons never print
   *  a `{slot}`: `held` takes the caller's filled report or the checked face's closed row, and
   *  `corrupt-record` is already a whole sentence. */
  #reasonSentence(verdict: PreFlightVerdict, fill: string | null): string | null {
    const reason: PreFlightReason | undefined = verdict.reason ?? undefined;
    // A station row carries no reason word: its conclusion is the detail body's FIRST line,
    // which the record already holds (the gate derived it once).
    if (reason === undefined) return RouteRenderer.#stationDetailOf(verdict)?.[0] ?? null;
    if (reason === "graph") {
      return this.#words.refusalReason(reason, { count: Number(fill ?? "0") });
    }
    if (reason === "held") return fill ?? RouteRenderer.#heldRow(this.#words, verdict);
    return this.#words.refusalReason(reason);
  }

  /** The closed held row — the checked face's own word, filled with the pid the verdict's
   *  reading carries. A verdict that names no holder reads the absence word the word table
   *  selects: `carrier-only` when the lock carrier still stands, the free sentence when nothing
   *  claims the tree. The absent arm has no production input today (the gate answers
   *  `reason: "held"` only for a held or corrupt reading); it follows the projection anyway so
   *  that whoever gives it an input cannot answer `free` for a tree the same output's
   *  `checked:` row calls `carrier-only`. */
  static #heldRow(words: Words, verdict: PreFlightVerdict): string {
    const inFlight = words.checkedWords().inFlight;
    const holding = verdict.holding;
    if (holding === undefined) return inFlight.free;
    if (holding.kind === "held") return inFlight.held.replace("{pid}", String(holding.pid));
    if (holding.kind === "corrupt") {
      return holding.locked ? inFlight.corruptLocked : inFlight.corruptUnlocked;
    }
    return words.inFlightAbsence(holding.locked);
  }

  /** One declared flag's spelling (`--<key>` when the channel declares no row). */
  #flag(key: string): string {
    return this.#channels[key]?.flag ?? `--${key}`;
  }

  /** The plan path of a literal; the `<plan>` placeholder when the frame carries none. */
  #planOf(target?: RouteTarget | null): string {
    return target?.plan === undefined ? "<plan>" : target.plan;
  }

  /** The review hop's literal — `review --type <type> <type-arg>`. */
  #reviewText(target?: RouteTarget | null): string {
    const verb = this.#words.routeWord("review");
    const type = target?.type ?? null;
    if (type === "wave") {
      return `${verb} ${this.#flag("type")} wave ${this.#flag("tasks")} ${target?.id ?? ""} ${this.#flag("plan")} ${this.#planOf(target)}`;
    }
    if (type === "plan") {
      return `${verb} ${this.#flag("type")} plan ${this.#flag("plan")} ${target?.id ?? ""}`;
    }
    if (type === "branch") {
      return `${verb} ${this.#flag("type")} branch ${this.#flag("plan")} ${this.#planOf(target)}`;
    }
    if (type === null) return verb;
    return `${verb} ${this.#flag("type")} ${type} ${this.#flag("spec")} ${target?.id ?? ""}`;
  }

  /** The one-way fix hop's literal — `fix --type <type> <type-arg> --reviews <path>`, plus
   *  the declared readback sentence when the hop carries the sidecar it consumed. The
   *  sentence is the word table's row with the route's own `rulings` path in its slot, and a
   *  hop that carries none omits it whole — this face derives no name and prints no empty
   *  slot. */
  #fixText(route: Extract<Route, { kind: "fix" }>, target?: RouteTarget | null): string {
    if (route.reviews === undefined) return this.#words.routeWord("fix");
    const verb = this.#words.routeWord("fix");
    const type = target?.type ?? null;
    const id = target?.id ?? "";
    const reviews = route.reviews;
    const readback =
      route.rulings === undefined ? "" : ` ${this.#words.fixReadbackWord(route.rulings)}`;
    if (type === "wave") {
      return `${verb} ${this.#flag("type")} wave ${this.#flag("tasks")} ${id} ${this.#flag("plan")} ${this.#planOf(target)} ${this.#flag("reviews")} ${reviews}${readback}`;
    }
    if (type === "plan") {
      return `${verb} ${this.#flag("type")} plan ${this.#flag("plan")} ${id} ${this.#flag("reviews")} ${reviews}${readback}`;
    }
    if (type === "branch") {
      return `${verb} ${this.#flag("type")} branch ${this.#flag("plan")} ${this.#planOf(target)} ${this.#flag("reviews")} ${reviews}${readback}`;
    }
    if (type === null) {
      return `${verb} ${this.#flag("reviews")} ${reviews}${readback}`;
    }
    return `${verb} ${this.#flag("type")} ${type} ${this.#flag("spec")} ${id} ${this.#flag("reviews")} ${reviews}${readback}`;
  }

  /** The face-to-face handoff — the pipeline entry: a skill reference fills the declared
   *  instruction phrase with the host's own form, a literal fills its `<plan>` slot, and the
   *  terminal reads the bare word. */
  #handoffText(route: Extract<Route, { kind: "handoff" }>, target?: RouteTarget | null): string {
    const entry = route.entry;
    if (entry.kind === "done") return this.#words.routeWord("done");
    if (entry.kind === "literal") return entry.literal.replace("<plan>", this.#planOf(target));
    const table: Readonly<
      Record<string, Readonly<Record<string, string | undefined>> | undefined>
    > = REFS;
    const row = table[entry.ref];
    const form = row === undefined ? undefined : (row[this.#host] ?? row.claude);
    if (form === undefined) return this.#words.routeWord("done");
    return this.#words.handoffRefWord(form);
  }
}
