// packages/cdd-engine/src/surface/words/words.ts
// The ONE word table of the consumer surface.
//
// INVARIANT — one fact, one home, one rendering: every byte a consumer reads of a fact this
// engine states is declared here ONCE, and a renderer only CONNECTS the table. A second
// spelling anywhere else is a defect with no visible symptom — both copies look right alone
// and drift apart silently — so the segment's guard scans for exactly that.
//
// The families, one per face:
//   · `capsule`  — the capsule's stations, slots and status vocabulary;
//   · `refusal`  — the `CDD_BLOCKED:` face: the anchor, the refusal stations (the
//                  gate's own `RowStation` SET, keyed by that type so a station the gate
//                  adopts cannot be missing here), the six refusal reasons (two of them
//                  references into the in-flight family — the held report and the
//                  corrupt-lock sentence), and the `refused:` row the board and the
//                  preview share;
//   · `checked`  — the `checked:` face's heading, the per-rule result words and one skip row
//                  per declared yield reason;
//   · `inFlight` — the held report, the takeover hints, the fourth state's clause cells, the
//                  two corrupt shapes, the lock rows and the three recovery sentences;
//   · `summary`  — the capsule's summary cell: the fix round's disposition counts;
//   · `board`    — the progress markers and the two legend tails (one progress template, two
//                  scopes: the node board adds the judgement explanations and the fix note),
//                  the three section titles, the tree fact block, the six display columns and
//                  their names, the conclusion segment's two cells, the two absence glyphs,
//                  the interruption family's advice table, the notes observation block and the
//                  preview's `reads:` row;
//   · `artifacts`— the `art:` row: its label, its joins, the coordinate form, the four state
//                  words (`ok` · `absent` · `misplaced` · `invalid`, one per artifact read
//                  state) and the continuation labels the BOARD prints;
//   · `refusal.artifact` — the gate's own continuation rows. Deliberately a SECOND group:
//                  the gate's rows are `  derived:  <value>` and the board's are
//                  `           derived  <value>` — two byte contracts, so the two label sets
//                  are declared apart rather than one standing in for the other;
//   · `route`    — the `next:` classifier's words and the skill-ref instruction template.
//
// NOT here, by the same rule: the re-grade note's mark, separator, reason fold and synthesis
// live with the criteria that judge it (`docs/judging/criteria.ts`), and the board connects
// that composition into its token tail. A note row here would be a second copy of one
// judgment.
//
// The re-grade note is the only entry in this header about a rule that is NOT the table's:
// it is named so the next reader does not add it.
//
// The clock is injected: the in-flight report's `{startedAt}` and `{uptime}` are computed
// through it, so this file reads no wall clock of its own and a pinned clock pins the row.
//
// Module-level exports are types, the declared data and the class — zero
// behaviour-carrying bare functions.

import { RETIRED_DOC_TYPE_SPELLINGS } from "../../docs/identity/declared-type.ts";
import type { Translate } from "../../docs/index.ts";
import type { Clock } from "../../env/process/clock.ts";
import type { TargetFact } from "../../run/dispatch/inflight.ts";
import type {
  PreFlightGateName,
  PreFlightReason,
  RowStation,
  SkipReason,
} from "../../run/gate/preflight.ts";
import type { CrashedRound, StopWord } from "../../run/ledger/ledger.ts";
import { Messages } from "./messages.ts";

// ---------------------------------------------------------------------------
// capsule
// ---------------------------------------------------------------------------

/** The capsule emit keys — the pinned `status · handoff` order. */
export type CapsuleKey = "status" | "handoff";

/** One capsule slot, in the order the capsule prints them. */
export type CapsuleSlot = "status" | "summary" | "next" | "reason";

/** One route station kind — the addressed channels of the command surface. */
export type StationKind = "next" | "reason" | "blocked" | "warn" | "cliMissing";

/** The `next:` classifier's words. `handoffRef` is an INSTRUCTION phrase (route to a
 *  skill), never a pseudo-command; `{ref}` carries the per-host reference form. */
export type RouteWordKind =
  | "done"
  | "review"
  | "fix"
  | "implement"
  | "handoffRef"
  | "docType"
  | "docTypeValue"
  | "slugMissing"
  | "slugInvalid"
  | "slugDuplicated"
  | "slugUnreadable"
  | "frontmatterParse";

/** One workspace-key refusal — the closed set the pre-command identity gate answers: no
 *  declared slug, a value outside the grammar, a slug two documents declare, or a target
 *  whose bytes never read. */
export type SlugRefusal =
  | { readonly kind: "missing" }
  | { readonly kind: "illegal"; readonly slug: string }
  | { readonly kind: "duplicated"; readonly slug: string }
  | { readonly kind: "unreadable"; readonly target: string };

/** The capsule family. */
export interface CapsuleWords {
  readonly keys: {
    readonly success: readonly CapsuleKey[];
    readonly failure: readonly CapsuleKey[];
    readonly handoff: CapsuleKey;
  };
  /** The failure statuses — the words whose capsule prints `status` alone. This is the ROW
   *  SET's selector, not the round's judgment: whether a round failed is a fact about its
   *  ending and its conclusion, and `run/advance/lifecycle.ts#Lifecycle#failedOf` answers that
   *  one. */
  readonly failureStatuses: readonly string[];
  /** The six-value status vocabulary — every conclusion word a round can print, so a word
   *  outside it is a word no face may render. */
  readonly statuses: readonly string[];
  /** The `·` separator of the capsule line. */
  readonly separator: string;
  /** The three slots' own words. `summary` is the capsule's content cell (no `:`). */
  readonly slots: Readonly<Record<"status" | "handoff" | "summary", string>>;
  /** The two route stations' labels — the `: `-suffixed anchors. */
  readonly lines: Readonly<Record<"next" | "reason", string>>;
  /** The printed slot order — the capsule contract's sequence. */
  readonly order: readonly CapsuleSlot[];
  /** The explicit absence of a carrier — the `handoff:` cell's ONE declared value for a round
   *  that wrote none, so the slot states the absence instead of printing an empty half. */
  readonly absentCarrier: string;
  /** The `reason:` row's grammar beyond its label: the two fixed prefixes a reader can find
   *  (the line's own `reason: ` and the coordinate cell's `log: `) are declared here or in
   *  `lines`, and `sanitizedSeparator` is the byte a free-text cell's own separator is
   *  rewritten to — the row keeps exactly the separators ITS cell order declares. */
  readonly reason: {
    readonly logPrefix: string;
    readonly sanitizedSeparator: string;
  };
  /** The stderr anchors of the diagnostics channels. */
  readonly stations: Readonly<Record<StationKind, string>>;
}

// ---------------------------------------------------------------------------
// refusal
// ---------------------------------------------------------------------------

/** The gate's artifact report rows — the `derived:` / `found:` / `identity:` / `reason:`
 *  continuation contract. Two-space column, colon inside it: the §2.4 bytes, distinct from
 *  the board's own continuation labels below. */
export interface ArtifactReportWords {
  /** The carrier leg's reason word over the row — the sidecar answers no carrier, or the
   *  carrier's bytes disagree with the record. The sidecar's own bytes are never parsed. */
  readonly invalid: string;
  /** The misplaced sidecar's conclusion line. */
  readonly reason: string;
  readonly derived: string;
  readonly found: string;
  readonly identity: string;
  /** The join between several found names. */
  readonly foundJoin: string;
  /** The empty found set. */
  readonly emptyFound: string;
  /** The repair instruction — fixed text: the engine only refuses. */
  readonly repair: readonly string[];
}

/** The `dispatch-input` station's one line — `{row} · {token} · {reason}` per failing cell,
 *  so a refused dispatch is repaired in one pass. */
export interface DispatchInputWords {
  readonly station: string;
  readonly segment: string;
  readonly separator: string;
}

/** The refusal family — the `CDD_BLOCKED:` face and the `refused:` row. */
export interface RefusalWords {
  /** The stderr anchor. */
  readonly prefix: string;
  /** The station → conclusion join. */
  readonly join: string;
  /** The pre-dispatch stations' own words, keyed by the gate's set: a station the gate
   *  adopts must be named here or the table does not type-check. */
  readonly stations: Readonly<Record<RowStation, string>>;
  /** The `skill-ref` station's sentence template — `{keys}` renders the reference keys that
   *  resolve to no install row. The keys are named because the station's whole judgment is
   *  "which key has no home", and a bare station name would withhold it. */
  readonly skillRef: string;
  /** The fixed-sentence reasons' words, keyed by the gate's own reason set minus the
   *  count-bearing `graph` reason: that one has no fixed sentence and is read through
   *  `Words#refusalReason("graph", { count })`. The `held` row is the in-flight report's
   *  TEMPLATE — a renderer fills it through `Words#inFlightHeld` and never prints it raw —
   *  and `corrupt-record` is the in-flight family's corrupt-lock sentence: one fact, one
   *  spelling, so both rows reference the family. */
  readonly reasons: Readonly<Record<Exclude<PreFlightReason, "graph">, string>>;
  /** The `refused:` row's token — the board and the preview share it. */
  readonly token: string;
  /** The two-space value gap the preview prints after the token. */
  readonly gap: string;
  /** A refusal record on disk that cannot be read — a fact, never "no refusal". */
  readonly corrupt: string;
  readonly dispatchInput: DispatchInputWords;
  readonly artifact: ArtifactReportWords;
  /** The `no-host` station's sentence — the one pre-dispatch row whose conclusion is a
   *  whole sentence rather than a fill of the round's own facts. */
  readonly noHost: string;
  /** The takeover request that no leg could authorize — the double-gap sentence. It is the
   *  ONE refusal body with no ROW behind it: its verdict passed the structure leg, so it
   *  carries no `gate`, and this cell is the whole declared answer. */
  readonly doubleGap: string;
  /** The carrier-mismatch station's token (the sentence itself is the carrier line's). */
  readonly carrier: string;
}

// ---------------------------------------------------------------------------
// checked
// ---------------------------------------------------------------------------

/** The checked family — the `checked:` face. The two count-bearing rows have no fixed
 *  field here: read `warned` through `Words#checkedWarned(count)` and `planAhead` through
 *  `Words#checkedPlanAhead(count)`, so the catalog's ICU plural always receives a number. */
export interface CheckedWords {
  /** The block's heading row. */
  readonly heading: string;
  /** The rule ran and found nothing. */
  readonly passed: string;
  /** The rule ran and found a blocking finding. */
  readonly failed: string;
  /** One row per declared yield reason — keyed by the gate's own set, so a new yield cannot
   *  render as a blank row. */
  readonly skipped: Readonly<Record<SkipReason, string>>;
  /** The plan-freeze row's SECOND shape — the capability sentence's narrowing,
   *  ` except blocks {3, 7}`. The clause's leading space is this row's own byte, because the
   *  template's slot has to vanish WHOLE when nothing is frozen: an empty set prints nothing,
   *  never a stray gap. `{blocks}` is `checkedPlanFreeze`'s braces-and-join, so the block list
   *  keeps its one spelling. */
  readonly planFreezeClause: string;
  /** The row's THIRD shape — the parenthetical a `next:` value ends with,
   *  `(plan-freeze: {3, 7})`. `{row}` is the gate's declared row NAME, handed in as a value by
   *  the caller (this table never spells the name), and `{blocks}` is the same join. */
  readonly planFreezeRow: string;
  /** The in-flight gate row's six state words. The fourth state (a stale holder whose
   *  target is gone) does NOT ride a row of its own: it renders through
   *  `inFlight.targetGone`, and a row here would be a second spelling of it. `carrierOnly`
   *  is a different fact, not that state's second spelling: the record is absent while its
   *  carrier still stands, so the tree is neither free nor unreadable. */
  readonly inFlight: Readonly<
    Record<"free" | "carrierOnly" | "held" | "stale" | "corruptLocked" | "corruptUnlocked", string>
  >;
  /** The takeover step the `carrier-only` row's reader may take. Its OWN cell because the
   *  row beside it is a fact and this is advice: a face whose request already carried the
   *  flag prints the fact alone, never the flag it just used. */
  readonly carrierOnlyStep: string;
}

// ---------------------------------------------------------------------------
// in-flight
// ---------------------------------------------------------------------------

/** The fourth state's clause cells — one per target fact, the separator, the lead and the
 *  takeover sentence the row ends with. A cell renders only where its fact read out
 *  missing. */
export interface TargetGoneWords {
  readonly lead: string;
  readonly cells: Readonly<Record<TargetFact, string>>;
  readonly separator: string;
  readonly takeover: string;
}

/** The in-flight family — the held report and everything a reader says about it. */
export interface InFlightWords {
  /** The held report (`{pid}` · `{command}` · `{startedAt}` · `{uptime}` · `{wave}` ·
   *  `{slug}` fill slots). */
  readonly held: string;
  /** The takeover hint — the holder is gone and the target still stands. */
  readonly stealable: string;
  readonly targetGone: TargetGoneWords;
  readonly corruptLocked: string;
  readonly corruptUnlocked: string;
  /** The `lock:` row of one holder record. */
  readonly lockHeld: string;
  /** A lock with no readable record behind it. */
  readonly lockOnly: string;
  readonly free: string;
  /** The three canonical recovery sentences (byte-stable: the shipped skills quote them). */
  readonly recovery: readonly [string, string, string];
}

// ---------------------------------------------------------------------------
// board
// ---------------------------------------------------------------------------

/** One tree-fact row's label — the row word every member of the block carries. The two
 *  stop-word rows are the block's only LIST rows: their cells join on the board's one list
 *  separator (`Words.capsuleSeparator()`), so neither declares a join byte of its own. */
export interface BoardFactRowWords {
  /** The row's label, colon included (`died:`). */
  readonly label: string;
}

/** The orphan row — the ONE tree-fact row whose value is not a list of cells: the draft's name
 *  and the sentence that says why it has no round are joined by an em dash, deliberately a
 *  byte of its own. It is spelled here, as an extension of the row word, so the two list rows
 *  cannot inherit a join they must not have. */
export interface BoardFactOrphanWords extends BoardFactRowWords {
  /** The em dash between the draft's name and the sentence. */
  readonly join: string;
  /** The sentence an orphan draft's row ends with. */
  readonly unowned: string;
}

/** The tree fact block — one row word per printed row, and the ONE cell shape the two
 *  stop-word rows share. */
export interface BoardFactWords {
  /** `orphan: {name} — no recorded round owns it`. */
  readonly orphan: BoardFactOrphanWords;
  /** `died: {cell} · {cell}` — the INTERRUPTION family: every cell carries its advice. */
  readonly died: BoardFactRowWords;
  /** `blocked: {cell} · {cell}` — the RULING family: a cell ends at its cause. */
  readonly blocked: BoardFactRowWords;
  /** The ONE cell shape the two rows share — `<row> · <op> <cycle>·a<attempt> <cause>`. The
   *  rows differ only by the tail the `died:` family appends. */
  readonly round: string;
  /** That tail — ` — {advice}`, filled from `diedAdvice`. */
  readonly advice: string;
}

/** The notes observation block — the node board's ONLY note-body face. One cell per note,
 *  printed after the table: a body inside a cell would widen the table with the depth, and the
 *  same board must lay out the same columns at `standard` and `full`. */
export interface NoteWords {
  /** The family's announce word. */
  readonly label: string;
  /** One cell's shape — the row the note belongs to, the round's coordinate and the body. The
   *  body is appended through the `died:` family's own em-dash tail, so a note body and a
   *  recovery sentence stand in one place on the screen and share one byte. */
  readonly line: string;
}

/** The board's progress vocabulary — the glyphs, the two scopes, the row annotation and the
 *  ONE legend template the two boards fill. */
export interface ProgressWords {
  readonly markers: Readonly<Record<"done" | "current" | "pending", string>>;
  /** The one word the two boards differ by — the LEGEND's scope word, and nothing else. */
  readonly scopes: Readonly<Record<"board" | "graph", string>>;
  /** The current wave's ROW annotation (`← <annotation>`) — a different word from the
   *  legend's scope, so the two cells can never be read as one. */
  readonly annotation: string;
  /** The progress line's ONE template — the three markers and the scope word filled in. Both
   *  boards print this line; only the node board adds the judgement and the fix note. */
  readonly legend: string;
  /** One explanation per JUDGEMENT glyph — the node board's legend only. The progress glyphs
   *  answer "how far", these answer "did it pass", so they are a second sentence family, not
   *  a second spelling of `markers`. */
  readonly judgement: Readonly<Record<"passed" | "failed", string>>;
  /** The node board's one sentence about the fix round: its carrier declares no findings, so
   *  a clean `findings` cell on a fix-only row is a zero, never an absence. Said once in the
   *  legend rather than repeated per row. */
  readonly fixNote: string;
}

/** One round token's vocabulary — the judgement glyph column and its two appends. */
export interface BoardTokenWords {
  /** The two judgement glyphs a review segment can carry: its carrier holds no blocking
   *  finding, or it does. Completion is the progress family's word (`✔` / `▶` / `○`), never
   *  this one. */
  readonly judgement: Readonly<Record<"passed" | "failed", string>>;
  /** The re-dispatch parenthetical (`(a{attempt})`) — `attempt === 1` prints none of it. */
  readonly attempts: string;
  /** A count cell (`+{count}`) — the note rows' segment is its only surviving filler: the
   *  graded findings count moved to its own named column and carries no `+`. */
  readonly count: string;
  /** The folded note segment's word (`notes +M`). */
  readonly notes: string;
}

/** The SUB-ROW keys — one per line a phase row summarises. This is the second vocabulary:
 *  it names which child line a cell describes (`spec` / `plan` / `branch`) and never which
 *  display column it prints in. */
export type PhaseCellKey = "spec" | "plan" | "branch";

/** One display column of the two boards' shared table — the header's own vocabulary. The first
 *  column is `row`: its cells name a row (`P<n>` · `charter` · `spec` · `plan` · `wave W<n>` ·
 *  `branch`), and only one of those families is a phase, so the key and its value are `row`. */
export type BoardColumn = "row" | "status" | "provenance" | "rounds" | "findings" | "blockers";

/** The program board's row words — the six display columns with their ONE name each, the column
 *  order, the child order a phase row's segments follow, the joins between those cells, and the
 *  table's two tail lines. The board's `title:` annotation and its prose row are not here: the
 *  table replaced them, and the charter's registration table is a title's one home. */
export interface BoardProgramWords {
  /** The status a phase row prints when its document declares none. */
  readonly pending: string;
  /** One display name per column — the header row's ONE home, printed once per screen so a
   *  cell below it prints a bare value. */
  readonly columns: Readonly<Record<BoardColumn, string>>;
  /** The column ORDER — the shared table's sequence, read by both boards' header. */
  readonly cells: readonly BoardColumn[];
  /** The SUB-ROW order a phase row's cells follow — `spec` → `plan` → `branch`, the second
   *  vocabulary beside `cells`. Declared with the display columns so a reader of the table can
   *  tell which words name a column and which name a child line. */
  readonly subRows: readonly PhaseCellKey[];
  /** The join between two of those columns — the row's own separator, never a note
   *  composer's. */
  readonly join: string;
  /** The join between two `findings` segments (`31/31`) — the column's own byte, and a
   *  different fact from the segment join above: one row's segments are sub-rows, not rounds. */
  readonly findingsJoin: string;
  /** A phase row's third cell — the wave column in TASK counts (`{done}` of `{total}`),
   *  counted by the round layer and printed, never re-counted here. */
  readonly wave: string;
  /** The table's counting tail line — `{n}` is the Done row count or the absence glyph when the
   *  registration table did not read (an unknown never prints as `0`). */
  readonly done: string;
  /** The identity the counting line appends — printed ONLY when the Done set has a last row, so
   *  an empty set keeps the count alone rather than a dangling separator. */
  readonly latest: string;
  /** One `missing:` tail line — the `#` cell that names the file and the file name itself. */
  readonly missing: string;
}

/** The two absence glyphs of the boards — one conclusion each: a value whose carrier could
 *  not be read (`?`), and a row that carries no value at all (`—`). Two conclusions, two
 *  bytes; neither borrows the other. */
export interface BoardAbsenceWords {
  readonly unreadable: string;
  readonly none: string;
}

/** The `stuck:` section's bytes — one line shell, the three quantifier positions its four
 *  branches print, and the continuation row's prefix and position cell. The four branches are
 *  one selection (a row's last round), so they share ONE line: only the quantifier slot
 *  changes between a count, a ruling and an unreadable carrier. */
export interface StuckWords {
  /** The section's label — the one word that announces it. */
  readonly label: string;
  /** The line, in the order the section fixes: the row, the round's coordinate, the
   *  quantifier. The row and the cycle are values; the rest is this row's own bytes. */
  readonly line: string;
  /** The review branch's quantifier — the blocking count. The ruling branch reuses
   *  `BoardWords.rulings`: one answer, spelled once. */
  readonly blockers: string;
  /** The unreadable-carrier branch's quantifier — the round could not be read at all. */
  readonly unreadable: string;
  /** The continuation row's prefix — the row's own indent plus its list marker. */
  readonly continuation: string;
  /** A continuation row's position cell: the section, and the line only when the child wrote
   *  one, so a row with no line never prints a bare colon. */
  readonly position: string;
}

/** The `died:` family's recovery advice — one sentence per INTERRUPTION word, closed over the
 *  five stop words that mean "the round was cut off". The `blocked:` family carries none: a
 *  round a ruling stopped is a result, and advice on a result reads as an accident. */
export type DiedAdviceWords = Readonly<
  Record<Exclude<StopWord, "round-blocked" | "contract-violation">, string>
>;

/** The board family. */
export interface BoardWords {
  /** The three section titles. */
  readonly titles: Readonly<Record<"graph" | "waveBoard" | "progress", string>>;
  readonly progress: ProgressWords;
  readonly facts: BoardFactWords;
  /** The conclusion segment's two cells — the one line every depth prints, and the words the
   *  `blockers` column shares (one word, one fact, two places on the board). The third cell is
   *  the shell a reading's row label rides in when that row is not the `current:` row. */
  readonly conclusion: Readonly<Record<"current" | "blockers" | "attribution", string>>;
  /** The two absence glyphs — see `BoardAbsenceWords`. */
  readonly absence: BoardAbsenceWords;
  /** The `blockers` cell's ruling byte — a round a ruling stopped reads this instead of a
   *  count, and the `stuck:` section uses the same sentence, so the two faces cannot drift.
   *  It is not a word family: it is one answer, spelled once. */
  readonly rulings: string;
  /** The `stuck:` section's bytes — see `StuckWords`. */
  readonly stuck: StuckWords;
  /** The notes observation block — see `NoteWords`. */
  readonly note: NoteWords;
  /** The program board's ONE line when the charter's registration table did not read: no phase
   *  row exists there, so the table has no state column to print and this line is what the
   *  `stuck:` slot carries instead. */
  readonly charterUnreadable: string;
  /** The interruption family's advice, one sentence per word. */
  readonly diedAdvice: DiedAdviceWords;
  /** The row label words — a phase specification and a single specification are both the
   *  `spec` line, and a wave row's label is this word plus its ordinal (`wave W1`). */
  readonly lines: Readonly<Record<"charter" | "spec" | "plan" | "wave", string>>;
  /** The board's ONE absence word — a document row whose document does not read and a wave
   *  segment with no wave row both print it. */
  readonly absent: string;
  /** The two line-state words the branch row prints. */
  readonly states: Readonly<Record<"closed" | "open", string>>;
  readonly tokens: BoardTokenWords;
  readonly program: BoardProgramWords;
  /** The preview's `reads:` row and its orphan-draft suffix. */
  readonly reads: {
    readonly label: string;
    readonly orphanDrafts: string;
    readonly join: string;
  };
}

// ---------------------------------------------------------------------------
// artifacts
// ---------------------------------------------------------------------------

/** The `art:` row's family — the BOARD's continuation contract, deliberately distinct from
 *  `refusal.artifact`'s colon row. */
export interface ArtifactWords {
  readonly label: string;
  /** The row's own cells' join (`<line> · <kind>`). */
  readonly join: string;
  /** The coordinate an observed round's row ends its head with (`--detail full`). */
  readonly coordinate: string;
  /** The gap between the head and the state word. */
  readonly gap: string;
  /** The four state words — one per artifact read state. */
  readonly states: Readonly<Record<"ok" | "absent" | "misplaced" | "invalid", string>>;
  /** The prefix the two ANOMALOUS states carry (health and absence carry none). */
  readonly anomalyPrefix: string;
  /** The continuation rows' labels (no colon, the board's own column). */
  readonly continuation: Readonly<Record<"derived" | "found" | "reason", string>>;
}

// ---------------------------------------------------------------------------
// check
// ---------------------------------------------------------------------------

/** The usage-class refusals the `check` command's definition domain names — one byte per
 *  refused invocation shape. These are the COMMAND's own lines, never rows of the closed
 *  usage table (`surface/render/usage.ts`): that table maps a reason KIND, and these name the
 *  flag, the target or the declared value the caller has to repair.
 */
export type CheckUsageKind =
  | "missingTarget"
  | "bothTargets"
  | "unreadableTarget"
  | "unknownDocType"
  | "retiredDocType"
  | "absentDocType"
  | "unparsableFrontMatter";

/** The check face's own words — the command's group titles, its conclusion row and the
 *  usage-class lines its definition domain answers with exit 2. */
export interface CheckWords {
  /** The two severity group titles. A group prints its title only when it carries a row, so
   *  an empty group prints nothing at all. */
  readonly groups: Readonly<Record<"block" | "warn", string>>;
  /** The conclusion row — the exit code stated once, in words, and nothing besides. */
  readonly conclusion: string;
  /** The two conclusion words, keyed by the verdict the exit code carries. */
  readonly verdicts: Readonly<Record<"pass" | "fail", string>>;
  /** The usage-class lines — one per refused invocation shape. */
  readonly usage: Readonly<Record<CheckUsageKind, string>>;
}

// ---------------------------------------------------------------------------
// the table
// ---------------------------------------------------------------------------

/** The fix round's disposition summary catalog key — ONE template. The two counts and their
 *  filling are the criteria's; only the word face lives here. It shares the capsule's summary
 *  cell with the re-grade note. */
export const FIX_DISPOSITIONS_SUMMARY = "surface.summary.fixDispositions";

// ---------------------------------------------------------------------------
// the in-flight family
// ---------------------------------------------------------------------------

/** The in-flight family — declared ahead of the table because two of its rows ARE other
 *  facts' words: the gate's `held` refusal carries the held report (filled from the
 *  record's own cells), and its `corrupt-record` refusal carries the corrupt-lock
 *  sentence. Referencing them keeps one spelling per fact; a row repeated here would be a
 *  second sentence no face could print.
 *
 *  A recovery hint names the path the AUTHORITY authorises, never the path this reader
 *  happened to walk: the takeover rests on liveness alone, so a dead record naming another
 *  round is swept by whatever dispatch comes next. The hint therefore prescribes the flag,
 *  not the command that died — its old "re-run the same command" spelling read as a
 *  condition the authority does not impose, and a reader with a voided round concluded the
 *  only way out was to run the round they had just cancelled. What decides the authority is
 *  an arm, not this sentence (`a takeover of a record naming ANOTHER round sweeps it
 *  without counting`); a test over the spelling below would pass any rephrasing and prove
 *  nothing. */
const IN_FLIGHT = {
  targetGone: {
    separator: " · ",
  },
} as const;

/** The one word table — the FROZEN face: protocol tokens, row labels, templates and
 *  labels stay literal; every human-facing sentence is a catalog entry reached through the
 *  injected translation port. */
export const WORDS = {
  capsule: {
    keys: {
      success: ["status", "handoff"],
      failure: ["status"],
      handoff: "handoff",
    },
    failureStatuses: ["BLOCKED", "TIMEOUT"],
    statuses: ["APPROVED", "BLOCKED", "CHANGES_REQUESTED", "REVIEW_FIX", "TIMEOUT", "UNREAD"],
    separator: " · ",
    slots: { status: "status", handoff: "handoff", summary: "summary" },
    lines: { next: "next:", reason: "reason:" },
    order: ["status", "summary", "next", "reason"],
    reason: { logPrefix: "log: ", sanitizedSeparator: " / " },
    stations: {
      next: "next:",
      reason: "reason:",
      blocked: "CDD_BLOCKED:",
      warn: "CDD_WARN:",
      cliMissing: "CDD_CLI_MISSING:",
    },
  },
  refusal: {
    prefix: "CDD_BLOCKED:",
    join: " · ",
    stations: {
      "no-host": "no-host",
      carrier: "carrier",
      "dispatch-input": "dispatch-input",
      artifact: "artifact",
      "skill-ref": "skill-ref",
    },
    token: "refused:",
    gap: "  ",
    dispatchInput: {
      station: "dispatch-input",
      segment: "{row} · {token} · {reason}",
      separator: "; ",
    },
    artifact: {
      derived: "  derived:  {derived}",
      found: "  found:    {found}",
      identity: "  identity: {identity}",
      foundJoin: " · ",
      emptyFound: "(none)",
    },
    carrier: "carrier-mismatch",
  },
  checked: {
    heading: "checked:",
    passed: "passed",
    failed: "failed",
  },
  check: {
    groups: { block: "block:", warn: "warn:" },
    conclusion: "cdd inspect check: {verdict}",
    verdicts: { pass: "passed", fail: "failed" },
  },
  inFlight: IN_FLIGHT,
  board: {
    progress: {
      markers: { done: "✔", current: "▶", pending: "○" },
    },
    facts: {
      orphan: { label: "orphan:", join: " — " },
      died: { label: "died:" },
      blocked: { label: "blocked:" },
      round: "{row} · {op} {cycle}·a{attempt} {cause}",
      advice: " — {advice}",
    },
    reads: { join: " · " },
    conclusion: { current: "current:", blockers: "blockers:", attribution: "({row})" },
    stuck: {
      label: "stuck:",
      line: "{row} · {op} {cycle} · {quantifier}",
      continuation: "  - ",
      position: "{section}:{line}",
    },
    note: { label: "notes:", line: "{row} · {op} {cycle}·a{attempt}" },
    absence: { unreadable: "?", none: "—" },
    lines: { charter: "charter", spec: "spec", plan: "plan", wave: "wave" },
    states: { closed: "closed", open: "open" },
    tokens: {
      judgement: { passed: "✓", failed: "✗" },
      attempts: "(a{attempt})",
      count: "+{count}",
      notes: "notes",
    },
    program: {
      pending: "Pending",
      cells: ["row", "status", "provenance", "rounds", "findings", "blockers"],
      subRows: ["spec", "plan", "branch"],
      join: " · ",
      findingsJoin: "/",
      wave: "wave {done}/{total}",
      done: "done {n}",
      latest: " · latest {id}",
      missing: "missing: {id} ({file})",
    },
  },
  artifacts: {
    label: "art:",
    join: " · ",
    coordinate: "c{cycle}·a{attempt}",
    gap: "   ",
    states: { ok: "ok", absent: "absent", misplaced: "misplaced", invalid: "invalid" },
    anomalyPrefix: "! ",
    continuation: { derived: "derived", found: "found", reason: "reason" },
  },
  route: {
    done: "done",
    review: "round review",
    fix: "round fix",
    implement: "round implement",
    handoffRef: "route to {ref} skill",
    fixReadback: "(confirm the reviews handoff · if a finding needs a ruling, record it at {path})",
    docType:
      "the doc declares no `doc-type:` key — add `doc-type: <charter|phase-spec|standalone-spec|plan>` to the doc's front-matter (spec §12 · D34) and re-run",
    docTypeValue:
      "the doc declares `doc-type: {value}`, which is outside the declared domain — use one of {domain} and re-run",
    slugMissing:
      "the doc declares no `slug:` key — add `slug: <workspace-key>` to the doc's front-matter (the identity key the board and every work command share) and re-run",
    slugInvalid:
      'the doc\'s `slug:` value "{slug}" is illegal — use 1–128 characters, an alphanumeric first character, then alphanumerics, `.`, `_`, or `-` (the slug is the workspace directory name), then re-run',
    slugDuplicated:
      'the slug "{slug}" is declared by more than one document — keep exactly one identity document and at most one plan per slug, then re-run',
    slugUnreadable:
      "the target document {target} is unreadable — its declared `slug:` is the workspace key",
    frontmatterParse:
      "the doc's front-matter is not valid YAML: {reason} on line {line}, column {column} (`{source}`) — quote values that start with `[` or `{` (a YAML flow-sequence start) and re-run",
  },
} as const;

// ---------------------------------------------------------------------------
// guard
// ---------------------------------------------------------------------------

/** One guard-ban row — a retired token the live faces must not carry. */
export interface GuardBanWord {
  readonly token: string;
}

/** The retired-vocabulary ban rows, one family per retired mechanism. The shape family is
 *  the consumer-skill surface's concern and rides no engine scan; it is declared here so
 *  the ban vocabulary has ONE home for every consumer that needs it. */
export const GUARD_BAN_WORDS = {
  stale: [
    { token: "cursor-agent" },
    { token: "@ts-ignore" },
    { token: "@ts-expect-error" },
    { token: "build.config" },
    { token: "dev:stub" },
    { token: "@typescript/typescript6" },
    { token: "globalSetup" },
    { token: ".mjs" },
  ],
  gate: [{ token: "CDD_GATE" }, { token: "cdd-gate-core" }, { token: "gateDecide" }],
  shape: [
    { token: "3-line return block" },
    { token: "4th line counters" },
    { token: "return block" },
  ],
} as const satisfies Readonly<Record<string, readonly GuardBanWord[]>>;

/** One guard-ban family. */
export type GuardFamily = keyof typeof GUARD_BAN_WORDS;

/**
 * Words — the word table's access face. Invariant: every accessor answers a row of `WORDS`
 * (or a row of it filled), so a caller never holds a second copy of a byte this table owns.
 */
export class Words {
  readonly #clock: Clock;
  readonly #translate: Translate;

  constructor(opts: { readonly clock: Clock; readonly translate?: Translate }) {
    this.#clock = opts.clock;
    this.#translate = opts.translate ?? Messages.english().translate;
  }

  /** The catalog lookup the render faces reach through this one word facade. */
  translate(key: string, params?: Record<string, string | number>): string {
    return this.#translate(key, params);
  }

  /** The capsule emit keys of one status class, in the pinned order. */
  capsuleKeys(status: string, withHandoff: boolean): readonly CapsuleKey[] {
    const rows = WORDS.capsule.keys;
    const failure = (WORDS.capsule.failureStatuses as readonly string[]).includes(status);
    if (!failure) return rows.success;
    return withHandoff ? [...rows.failure, rows.handoff] : rows.failure;
  }

  /** The capsule line's `·` separator. */
  capsuleSeparator(): string {
    return WORDS.capsule.separator;
  }

  /** The printed slot order — `status` → summary → `next:` → `reason:`. */
  capsuleOrder(): readonly CapsuleSlot[] {
    return WORDS.capsule.order;
  }

  /** One capsule slot's word (`status` · `handoff` · `summary`). */
  capsuleSlot(slot: "status" | "handoff" | "summary"): string {
    return WORDS.capsule.slots[slot];
  }

  /** One route line label (`next:` · `reason:`). */
  capsuleLine(line: "next" | "reason"): string {
    return WORDS.capsule.lines[line];
  }

  /** The explicit absence of a carrier — the `handoff:` cell's declared value. */
  capsuleAbsentCarrier(): string {
    return this.#translate("surface.capsule.absentCarrier");
  }

  /** The `reason:` row's coordinate prefix (`log: `). */
  capsuleLogPrefix(): string {
    return WORDS.capsule.reason.logPrefix;
  }

  /** The byte a free-text `reason:` cell's own separator is rewritten to. */
  capsuleNoteSeparator(): string {
    return WORDS.capsule.reason.sanitizedSeparator;
  }

  /** The status vocabulary — the six handoff-conclusion values. */
  statusVocab(): readonly string[] {
    return WORDS.capsule.statuses;
  }

  /** One stderr/route station by its semantic kind. */
  station(kind: StationKind): string {
    return WORDS.capsule.stations[kind];
  }

  /** The out-of-tree warning's whole sentence — the `warn` station's one row, filled with the
   *  repo-relative spelling the path basis produced. */
  outsideRepo(path: string): string {
    return this.#translate("surface.warn.outsideRepo", { path });
  }

  /** The capsule's summary cell for a fix round — the one template, filled with the two
   *  counts the criteria supply. */
  dispositionsSummary(fixed: number, rejected: number): string {
    return this.#translate("surface.summary.fixDispositions", { fixed, rejected });
  }

  /** One identity refusal's sentence — the workspace key has no source, a value outside the
   *  declared slug grammar, a slug two documents declare, or a target the read could not
   *  reach. The four are the closed set the pre-command identity gate answers. */
  slugRefusal(verdict: SlugRefusal): string {
    switch (verdict.kind) {
      case "missing":
        return WORDS.route.slugMissing;
      case "illegal":
        return WORDS.route.slugInvalid.replace("{slug}", verdict.slug);
      case "duplicated":
        return WORDS.route.slugDuplicated.replace("{slug}", verdict.slug);
      case "unreadable":
        return WORDS.route.slugUnreadable.replace("{target}", verdict.target);
    }
  }

  /** One round coordinate in the words plane's own spelling — the `identity:` row the
   *  artifact report carries. The facts are the round's four cells, so the caller hands the
   *  identity over and this table owns the byte. */
  identityWords(facts: {
    readonly line: string;
    readonly op: string;
    readonly cycle: number;
    readonly attempt: number;
  }): string {
    return `line=${facts.line} · op=${facts.op} · cycle=${facts.cycle} · attempt=${facts.attempt}`;
  }

  /** The whole refusal family. */
  refusalWords(): RefusalWords {
    const literal = WORDS.refusal;
    return {
      prefix: literal.prefix,
      join: literal.join,
      stations: literal.stations,
      skillRef: this.#translate("surface.refusal.skillRef", { keys: "{keys}" }),
      reasons: {
        "dirty-tree": this.#translate("surface.refusal.reasons.dirty-tree"),
        held: this.refusalReason("held"),
        "corrupt-record": this.#translate("surface.refusal.reasons.corrupt-record"),
        "doc-contract": this.#translate("surface.refusal.reasons.doc-contract"),
        "not-your-turn": this.#translate("surface.refusal.reasons.not-your-turn"),
      },
      token: literal.token,
      gap: literal.gap,
      corrupt: this.#translate("surface.refusal.corrupt"),
      dispatchInput: literal.dispatchInput,
      artifact: {
        invalid: this.#translate("surface.refusal.artifact.invalid", { reason: "{reason}" }),
        reason: this.#translate("surface.refusal.artifact.reason", { kind: "{kind}" }),
        derived: literal.artifact.derived,
        found: literal.artifact.found,
        identity: literal.artifact.identity,
        foundJoin: literal.artifact.foundJoin,
        emptyFound: literal.artifact.emptyFound,
        repair: this.#translate("surface.refusal.artifact.repair").split("\n"),
      },
      carrier: literal.carrier,
      noHost: this.#translate("surface.refusal.noHost"),
      doubleGap: this.#translate("surface.refusal.doubleGap"),
    };
  }

  /** One pre-dispatch station's word. */
  refusalStation(station: RowStation): string {
    return WORDS.refusal.stations[station];
  }

  /** One gate ROW's word — the stations have rows in the table; the structure legs are their
   *  own names (the gate's closed vocabulary IS the printed word). */
  refusalRow(row: PreFlightGateName): string {
    return (WORDS.refusal.stations as Readonly<Record<string, string>>)[row] ?? row;
  }

  /** The double-gap takeover's sentence — the refusal body of a verdict that carries no row. */
  refusalDoubleGap(): string {
    return this.#translate("surface.refusal.doubleGap");
  }

  /** One named refusal reason's word. `held` answers the held report's template (the
   *  caller fills it through `inFlightHeld`) and `corrupt-record` the corrupt-lock
   *  sentence — neither is a second spelling of the in-flight row. `graph` is
   *  count-bearing with no fixed default: the caller supplies the number the catalog's ICU
   *  plural selects on. */
  refusalReason(reason: "graph", params: { readonly count: number }): string;
  refusalReason(
    reason: Exclude<PreFlightReason, "graph">,
    params?: Record<string, string | number>,
  ): string;
  refusalReason(reason: PreFlightReason, params: Record<string, string | number> = {}): string {
    if (reason === "held") {
      return this.#translate("surface.refusal.reasons.held", {
        pid: "{pid}",
        command: "{command}",
        startedAt: "{startedAt}",
        uptime: "{uptime}",
        wave: "{wave}",
        cycle: "{cycle}",
        attempt: "{attempt}",
        slug: "{slug}",
        ...params,
      });
    }
    if (reason === "graph") {
      return this.#translate("surface.refusal.reasons.graph", { count: Number(params.count ?? 0) });
    }
    return this.#translate(`surface.refusal.reasons.${reason}`, params);
  }

  /** The whole checked family. */
  checkedWords(): CheckedWords {
    const literal = WORDS.checked;
    return {
      heading: literal.heading,
      passed: literal.passed,
      failed: literal.failed,
      skipped: {
        "no-doc-target": this.#translate("surface.checked.skipped.no-doc-target"),
        "doc-not-judged": this.#translate("surface.checked.skipped.doc-not-judged"),
        "unreadable-doc": this.#translate("surface.checked.skipped.unreadable-doc"),
        "closed-document": this.#translate("surface.checked.skipped.closed-document"),
        "no-plan-layers": this.#translate("surface.checked.skipped.no-plan-layers"),
        "no-ledger-facts": this.#translate("surface.checked.skipped.no-ledger-facts"),
      },
      planFreezeClause: this.#translate("surface.checked.planFreezeClause", { blocks: "{blocks}" }),
      planFreezeRow: this.#translate("surface.checked.planFreezeRow", {
        row: "{row}",
        blocks: "{blocks}",
      }),
      inFlight: {
        free: this.#translate("surface.checked.inFlight.free"),
        carrierOnly: this.#translate("surface.checked.inFlight.carrierOnly"),
        held: this.#translate("surface.checked.inFlight.held", { pid: "{pid}" }),
        stale: this.#translate("surface.checked.inFlight.stale", { pid: "{pid}" }),
        corruptLocked: this.#translate("surface.checked.inFlight.corruptLocked"),
        corruptUnlocked: this.#translate("surface.checked.inFlight.corruptUnlocked"),
      },
      carrierOnlyStep: this.#translate("surface.checked.carrierOnlyStep"),
    };
  }

  /** The default folded block's ONE summary line — the checked heading, a space, then the
   *  translated count template. The heading is the table's and the count words are the
   *  catalog's, so the renderer prints this line whole and spells no prefix or separator. */
  checkedSummary(passed: number, failed: number, skipped: number): string {
    return `${WORDS.checked.heading} ${this.#translate("surface.checked.summary", { passed, failed, skipped })}`;
  }

  /** One rule row's warned word — ICU plural over the count. */
  checkedWarned(count: number): string {
    return this.#translate("surface.checked.warned", { count });
  }

  /** The plan-ledger info row — its count filled through the catalog. */
  checkedPlanAhead(count: number): string {
    return this.#translate("surface.checked.planAhead", { count });
  }

  /** One declared yield reason's row. */
  checkedSkip(reason: SkipReason): string {
    return this.#translate(`surface.checked.skipped.${reason}`);
  }

  /** The `plan-freeze` row's declared block set — `{3, 7}`. The braces and the list join are
   *  this layer's, so a block list has ONE spelling and route.ts composes none of it. */
  checkedPlanFreeze(blocks: readonly number[]): string {
    return `{${blocks.join(", ")}}`;
  }

  /** The capability sentence's frozen-block clause — ` except blocks {3, 7}`, and the empty
   *  string when nothing is frozen. This is the same row's SECOND shape, composed over
   *  `checkedPlanFreeze` rather than re-spelling the list: the sentence is consumer-visible
   *  bytes, so the words plane produces them whole and the dispatch segment carries the
   *  result. */
  planFreezeClause(blocks: readonly number[]): string {
    if (blocks.length === 0) return "";
    return this.#translate("surface.checked.planFreezeClause", {
      blocks: this.checkedPlanFreeze(blocks),
    });
  }

  /** The frozen set's THIRD shape — the parenthetical a `next:` value ends with. The row NAME
   *  arrives as a value, so a rename of that gate row moves its one declaration and no
   *  renderer; the braces and the join stay `checkedPlanFreeze`'s. */
  planFreezeRow(row: string, blocks: readonly number[]): string {
    return this.#translate("surface.checked.planFreezeRow", {
      row,
      blocks: this.checkedPlanFreeze(blocks),
    });
  }

  /** The whole check family. */
  checkWords(): CheckWords {
    const literal = WORDS.check;
    return {
      groups: literal.groups,
      conclusion: literal.conclusion,
      verdicts: literal.verdicts,
      usage: {
        missingTarget: this.#translate("surface.check.usage.missingTarget"),
        bothTargets: this.#translate("surface.check.usage.bothTargets"),
        unreadableTarget: this.#translate("surface.check.usage.unreadableTarget", {
          target: "{target}",
        }),
        unknownDocType: this.#translate("surface.check.usage.unknownDocType", { raw: "{raw}" }),
        retiredDocType: this.#translate("surface.check.usage.retiredDocType", {
          raw: "{raw}",
          type: "{type}",
        }),
        absentDocType: this.#translate("surface.check.usage.absentDocType"),
        unparsableFrontMatter: this.#translate("surface.check.usage.unparsableFrontMatter"),
      },
    };
  }

  /** One severity group's title. */
  checkGroup(kind: "block" | "warn"): string {
    return WORDS.check.groups[kind];
  }

  /** The conclusion row — the exit code stated once, in words. */
  checkConclusion(verdict: "pass" | "fail"): string {
    return WORDS.check.conclusion.replace("{verdict}", WORDS.check.verdicts[verdict]);
  }

  /** One usage-class refusal, with its one fill slot (`{target}` or `{raw}`). A line that
   *  carries no slot is handed back unchanged — the fill is the table's, never a caller's. */
  checkUsage(kind: CheckUsageKind, value = ""): string {
    if (kind === "unreadableTarget") {
      return this.#translate("surface.check.usage.unreadableTarget", { target: value });
    }
    if (kind === "unknownDocType") {
      return this.#translate("surface.check.usage.unknownDocType", { raw: value });
    }
    if (kind === "retiredDocType") {
      return this.#translate("surface.check.usage.retiredDocType", {
        raw: value,
        type: RETIRED_DOC_TYPE_SPELLINGS[value] ?? "",
      });
    }
    return this.#translate(`surface.check.usage.${kind}`);
  }

  /** The whole in-flight family. */
  inFlightWords(): InFlightWords {
    return {
      held: this.#translate("surface.inFlight.held", {
        pid: "{pid}",
        command: "{command}",
        startedAt: "{startedAt}",
        uptime: "{uptime}",
        wave: "{wave}",
        cycle: "{cycle}",
        attempt: "{attempt}",
        slug: "{slug}",
      }),
      stealable: this.#translate("surface.inFlight.stealable"),
      targetGone: {
        lead: this.#translate("surface.inFlight.targetGone.lead"),
        cells: {
          plan: this.#translate("surface.inFlight.targetGone.cells.plan"),
          workspace: this.#translate("surface.inFlight.targetGone.cells.workspace"),
        },
        separator: WORDS.inFlight.targetGone.separator,
        takeover: this.#translate("surface.inFlight.targetGone.takeover"),
      },
      corruptLocked: this.#translate("surface.inFlight.corruptLocked"),
      corruptUnlocked: this.#translate("surface.inFlight.corruptUnlocked"),
      lockHeld: this.#translate("surface.inFlight.lockHeld", {
        pid: "{pid}",
        command: "{command}",
        startedAt: "{startedAt}",
        wave: "{wave}",
        slug: "{slug}",
      }),
      lockOnly: this.#translate("surface.inFlight.lockOnly"),
      free: this.#translate("surface.inFlight.free"),
      recovery: [
        this.#translate("surface.inFlight.recovery.0"),
        this.#translate("surface.inFlight.recovery.1"),
        this.#translate("surface.inFlight.recovery.2"),
      ],
    };
  }

  /** The held report of one record — the single filler of the row's slots. The two instants
   *  are the injected clock's: `startedAt` formatted, `uptime` the holder process's age in
   *  whole minutes. The round cells take the declared `none` word when the record names no
   *  round — the same answer the wave cell gives, never a printed `null`. */
  inFlightHeld(facts: {
    readonly pid: number;
    readonly command: string;
    readonly startedAt: number;
    readonly wave: string | null;
    readonly cycle: number | null;
    readonly attempt: number | null;
    readonly slug: string;
  }): string {
    const uptimeMinutes = Math.max(0, Math.floor((this.#clock.now() - facts.startedAt) / 60_000));
    return this.#translate("surface.inFlight.held", {
      pid: facts.pid,
      command: facts.command,
      startedAt: this.#clock.isoOf(facts.startedAt),
      uptime: `${uptimeMinutes}m`,
      wave: facts.wave ?? "none",
      cycle: facts.cycle ?? "none",
      attempt: facts.attempt ?? "none",
      slug: facts.slug,
    });
  }

  /** The absent record's word — the ONE selector of the absence sentence. A record that is
   *  absent while its carrier still stands is NOT free (something claims the tree), so the
   *  three faces that print an absence — the route's held row, the board's `in-flight:` row and
   *  the CLI's held report — ask here instead of spelling the choice a fourth time. The
   *  takeover step is appended only while the request carried no takeover: the row states the
   *  fact, the step is advice, and the caller holding the flag decides whether to give it — a
   *  face that already passed `--cutover` never prescribes the flag it just used. */
  inFlightAbsence(locked: boolean, takeoverAuthorized = false): string {
    const checked = this.checkedWords();
    const { carrierOnly, free } = checked.inFlight;
    if (!locked) return free;
    return takeoverAuthorized ? carrierOnly : `${carrierOnly} ${checked.carrierOnlyStep}`;
  }

  /** The stale holder's word — the ONE filler of the `{pid}` slot. The preview's `checked:`
   *  row and both hold refusals read it, so one state has one sentence and one filler. */
  inFlightStale(pid: number): string {
    return this.#translate("surface.checked.inFlight.stale", { pid });
  }

  /** The fourth state's naked line — the ONE renderer the four observation faces read. Only
   *  the cells that read out missing render, and no `held` prefix: the caller owns the row's
   *  own spelling. */
  inFlightTargetGone(gone: readonly TargetFact[]): string {
    const row = this.inFlightWords().targetGone;
    const cells = gone.map((fact) => row.cells[fact]);
    return `${row.lead} ${cells.join(row.separator)} — ${row.takeover}`;
  }

  /** The dead holder's takeover hint — the fourth state's line when a target fact read out
   *  missing, else the ordinary `stealable` sentence. */
  inFlightTakeoverHint(gone: readonly TargetFact[]): string {
    return gone.length > 0 ? this.inFlightTargetGone(gone) : this.inFlightWords().stealable;
  }

  /** The preview / board lock row of one holder record. */
  inFlightLock(record: {
    readonly pid: number;
    readonly command: string;
    readonly startedAt: number;
    readonly wave: string | null;
    readonly slug: string;
  }): string {
    return this.#translate("surface.inFlight.lockHeld", {
      pid: record.pid,
      command: record.command,
      startedAt: this.#clock.isoOf(record.startedAt),
      wave: record.wave ?? "none",
      slug: record.slug,
    });
  }

  /** The whole board family. */
  boardWords(): BoardWords {
    const literal = WORDS.board;
    return {
      titles: {
        graph: this.#translate("surface.board.titles.graph"),
        waveBoard: this.#translate("surface.board.titles.waveBoard"),
        progress: this.#translate("surface.board.titles.progress"),
      },
      progress: {
        markers: literal.progress.markers,
        scopes: {
          board: this.#translate("surface.board.progress.scopes.board"),
          graph: this.#translate("surface.board.progress.scopes.graph"),
        },
        annotation: this.#translate("surface.board.progress.annotation"),
        legend: this.#translate("surface.board.progress.legend", {
          done: "{done}",
          current: "{current}",
          pending: "{pending}",
          scope: "{scope}",
        }),
        judgement: {
          passed: this.#translate("surface.board.progress.judgement.passed"),
          failed: this.#translate("surface.board.progress.judgement.failed"),
        },
        fixNote: this.#translate("surface.board.progress.fixNote"),
      },
      facts: {
        orphan: {
          ...literal.facts.orphan,
          unowned: this.#translate("surface.board.facts.orphan.unowned"),
        },
        died: literal.facts.died,
        blocked: literal.facts.blocked,
        round: literal.facts.round,
        advice: literal.facts.advice,
      },
      conclusion: literal.conclusion,
      absence: literal.absence,
      rulings: this.#translate("surface.board.rulings"),
      stuck: {
        ...literal.stuck,
        blockers: this.#translate("surface.board.stuck.blockers", { n: "{n}" }),
        unreadable: this.#translate("surface.board.stuck.unreadable"),
      },
      note: literal.note,
      charterUnreadable: this.#translate("surface.board.charterUnreadable"),
      diedAdvice: {
        "child-exit": this.#translate("surface.board.diedAdvice.child-exit"),
        "spawn-failure": this.#translate("surface.board.diedAdvice.spawn-failure"),
        "over-budget": this.#translate("surface.board.diedAdvice.over-budget"),
        stalled: this.#translate("surface.board.diedAdvice.stalled"),
        signal: this.#translate("surface.board.diedAdvice.signal"),
      },
      lines: literal.lines,
      absent: this.#translate("surface.board.absent"),
      states: literal.states,
      tokens: literal.tokens,
      program: {
        ...literal.program,
        columns: {
          row: this.#translate("surface.board.program.columns.row"),
          status: this.#translate("surface.board.program.columns.status"),
          provenance: this.#translate("surface.board.program.columns.provenance"),
          rounds: this.#translate("surface.board.program.columns.rounds"),
          findings: this.#translate("surface.board.program.columns.findings"),
          blockers: this.#translate("surface.board.program.columns.blockers"),
        },
      },
      reads: {
        label: this.#translate("surface.board.reads.label"),
        orphanDrafts: this.#translate("surface.board.reads.orphanDrafts"),
        join: literal.reads.join,
      },
    };
  }

  /** One board's legend tail — the ONE progress template filled from the declared markers
   *  and that board's scope word; the node board then appends the two judgement glyphs'
   *  explanations and the one fix sentence. The wave board carries the progress glyphs alone
   *  (it prints no round), so the two scopes differ by more than the scope word here and the
   *  declared rows say which glyphs each one explains. */
  legendTail(scope: "board" | "graph"): string {
    const progress = this.boardWords().progress;
    const base = this.#translate("surface.board.progress.legend", {
      done: progress.markers.done,
      current: progress.markers.current,
      pending: progress.markers.pending,
      scope: progress.scopes[scope],
    });
    if (scope !== "board") return base;
    const judgement = WORDS.board.tokens.judgement;
    return [
      base,
      `${judgement.passed} ${progress.judgement.passed}`,
      `${judgement.failed} ${progress.judgement.failed}`,
      progress.fixNote,
    ].join(WORDS.capsule.separator);
  }

  /** The current wave's row annotation (`← <word>`) — never the legend's scope word. */
  currentWaveAnnotation(): string {
    return this.#translate("surface.board.progress.annotation");
  }

  /** One stop word's recovery advice, or null for a word the interruption table does not
   *  hold. The table IS the closed set (`DiedAdviceWords`), so null means exactly the two
   *  ruling words — but the FAMILY is not decided here: `run/ledger/ledger.ts#Ledger.familyOf`
   *  is that one partition, and this accessor only answers the table's own read. */
  diedAdviceOf(cause: StopWord): string | null {
    const table: Readonly<Partial<Record<StopWord, string>>> = this.boardWords().diedAdvice;
    return table[cause] ?? null;
  }

  /** One tree-level round cell — the shared `<row> · <op> <cycle>·a<attempt> <cause>` shape,
   *  filled once, with the interruption family's advice appended where the ledger put the word
   *  in `died`. The family is the LEDGER's answer (the one partition) and the sentence is this
   *  table's: a `blocked` cell cannot print advice, and a `died` cell cannot print without one
   *  unless the table itself lost the word. */
  boardCrashCell(row: string, cell: CrashedRound): string {
    const facts = WORDS.board.facts;
    const shaped = facts.round
      .replace("{row}", row)
      .replace("{op}", cell.op)
      .replace("{cycle}", String(cell.cycle))
      .replace("{attempt}", String(cell.attempt))
      .replace("{cause}", cell.cause);
    const advice = cell.family === "died" ? this.diedAdviceOf(cell.cause) : null;
    return advice === null ? shaped : shaped + facts.advice.replace("{advice}", advice);
  }

  /** One notes observation cell — `<row> · <op> <cycle>·a<attempt> — <body>`, the row being the
   *  one the note belongs to and the body arriving already folded (the board's ONE fold). The
   *  coordinate is the fact block's own cell position, so a note and a stopped round name their
   *  round the same way — `attempt` included, which is what keeps two attempts of one cycle two
   *  different cells instead of two identical bytes. */
  boardNoteCell(
    row: string,
    round: { readonly op: string; readonly cycle: number; readonly attempt: number },
    body: string,
  ): string {
    const note = WORDS.board.note;
    const facts = WORDS.board.facts;
    const shaped = note.line
      .replace("{row}", row)
      .replace("{op}", round.op)
      .replace("{cycle}", String(round.cycle))
      .replace("{attempt}", String(round.attempt));
    return shaped + facts.advice.replace("{advice}", body);
  }

  /** The whole artifact family. */
  artifactWords(): ArtifactWords {
    return WORDS.artifacts;
  }

  /** One artifact row state word — the anomaly prefix rides the two anomalous states and
   *  never the healthy or absent one. */
  artifactState(state: "ok" | "absent" | "misplaced" | "invalid"): string {
    const word = WORDS.artifacts.states[state];
    const anomalous = state === "misplaced" || state === "invalid";
    return anomalous ? `${WORDS.artifacts.anomalyPrefix}${word}` : word;
  }

  /** One route classifier word. */
  routeWord(kind: RouteWordKind): string {
    return WORDS.route[kind];
  }

  /** The pipeline skill-ref instruction phrase, filled with the per-host reference form. */
  handoffRefWord(ref: string): string {
    return WORDS.route.handoffRef.replace("{ref}", ref);
  }

  /** The fix hop's readback sentence, with the rulings sidecar's path in its slot. */
  fixReadbackWord(path: string): string {
    return WORDS.route.fixReadback.replace("{path}", path);
  }

  /** The guard ban rows of one family. */
  guardBanWords(family: GuardFamily): readonly GuardBanWord[] {
    return GUARD_BAN_WORDS[family];
  }

  /** Every banned token, flat — the one scan set the guards consume. */
  guardBanTokens(): readonly string[] {
    return Object.values(GUARD_BAN_WORDS).flatMap((family) => family.map((row) => row.token));
  }
}
