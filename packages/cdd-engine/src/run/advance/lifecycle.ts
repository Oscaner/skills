// packages/cdd-engine/src/run/advance/lifecycle.ts
// One dispatch step: frontier → gate → dispatch → read-back → bookkeeping → next routing.
//
// INVARIANT — one `advance` call is ONE step of ONE dispatch: it consumes at most one
// attempt, books at most one round, and advances the frontier by at most one cell. The
// target type's difference never appears here as a branch — it is the `target-faces` row the
// step reads.
//
// Four anchor points this file owns, and no other caller may move them:
//
//   · THE SETTLE POINT. `PreFlight#settle` is called exactly once per step, AFTER `vet`
//     returns and BEFORE the takeover authorization is consulted. The order is the whole
//     point: a dispatch that cleared the structural leg has invalidated every structural
//     refusal the tree was carrying (the facts the record stated no longer hold), so the
//     approved dispatch clears the door's fact and a refused one lands the record its own
//     verdict carries. Moving the settle after the authorization would let a `tree-clean`
//     record outlive its fact through a dispatch that never refused on the structural leg.
//     `previewOf` never comes here — a preview calls `vet` and stops, which is why
//     `--dry-run` writes nothing.
//
//   · THE BRIEF LANDS BEFORE THE DISPATCH, ONCE, ON THE TASK FACE ALONE. The rendered
//     brief's bytes reach the dispatch's workspace through the injected write face, and the
//     returned repository coordinate is what `INPUT_WAVE_BRIEF` prints. The artifact is the
//     target row's batch cell, so a doc or branch dispatch lands nothing — no brief on disk
//     that no cell reads, and a preview names none. A failed write is the SAME shape as a
//     failed skeleton landing: no child starts, no cycle and no attempt moves, and the
//     declared value goes back untouched (its bytes belong to the render face).
//
//   · THE DISPATCH BASELINE IS MEASURED ONCE, AND WRITTEN TWICE. The HEAD the dispatch
//     starts from is read at one point in the step (after the last refusal, before the
//     in-flight record exists) and recorded on BOTH writes — the in-flight record and the
//     round record — because two facts are read off it: the round's own range (`touchedDoc`)
//     and the group baseline a completion judgment names. A step that read it twice, or wrote
//     it to one record and not the other, would leave the judgment and the postmortem talking
//     about two different HEADs.
//
//   · THE EVIDENCE READ HAS ONE PRODUCER AND TWO CONSUMERS. The test-evidence file is read
//     once, in the booking, and its verdict fills the completion criterion's `evidenceOk` cell
//     and the round's hard entry — a round never pays for two reads of one file, and a round
//     can never be refused on evidence the criterion called green.
//
//   · THE ENDING IS COMPOSED ONCE AND QUOTED, NEVER RE-DERIVED. The booking composes the
//     record's `end` value (the stop word, the log's coordinate, the tail ONE read answered)
//     before the graded entries, and both hard entries that speak about how the round stopped
//     take their message from that same value's `endNoteOf`. A second read of the log, or a
//     second sentence, would let a record and the capsule print two stories about one ending.
//
//   · THE CARRIER READ-BACK IS CHECKED. The round's findings and work status arrive through
//     the dispatch segment's checked read (a digest mismatch throws there), so a tampered
//     carrier is never judged as if the round had produced those bytes.
//
//   · THE REVIEWED DIGEST IS BOUND TO ITS OWN LINE, ON A COMPLETED ROUND. A round's input
//     is bound at the booking, under the LINE's word (never the document path — the ledger keys
//     a row by the line, and a path-keyed row would answer a line that is not a target type at
//     all), and only when the booked verdict holds its target action. Each line kind has ONE
//     cell: a document line records `doc_hash`, a wave line records the task-only `brief`
//     projection that landed for that dispatch. `review` and `branch-review` bind the digest
//     they judged; `fix` binds the digest it PRODUCED, so its own edits cannot reopen the line
//     it just closed — which is why a fix binds only when its own commits touched the input it
//     judges: a fix that edited nothing produced no digest, and recording the bytes some
//     out-of-round movement left behind would launder them as reviewed; an implement round binds
//     nothing. An UNMEASURABLE range is not that case — nothing was measured, so the binding
//     stands and the round books `WRITE_BACK_UNMEASURED`.
//
//   · THE LINE LEG RUNS BEFORE THE LANDING, AND BEFORE THE TREE'S OCCUPANCY. The wave gate is
//     the task face's own pre-flight: a request its five rows refuse is never dispatched, and the
//     refusal rides the same read-only `checked` rows a preview reports for the same tree. The
//     applicability is the target row's audit cell, never a type word, so a doc or branch face is
//     not judged by a task gate at all. The order of those two legs is `preDispatchOf`'s alone,
//     because a preview forecasts it and a second spelling would let the forecast name a step the
//     dispatch never takes.
//
// Failure values are declared and nothing here spells a sentence: a refusal is the gate's
// verdict, a hold is the in-flight record's state, and a usage is the frame's own union.
//
// Module-level exports are types and the class — zero behaviour-carrying bare functions.

/** The write-back gate's own observation — a round whose touched-document read came back
 *  unmeasured binds the CURRENT bytes and books this fact, so the blindness is on record
 *  instead of passing as "untouched". The old tree's sentence, byte for byte: an operator
 *  reading a ledger row should not have to learn a second wording for the same blindness. */
const WRITE_BACK_UNMEASURED =
  "the reviewed-revision write-back could not measure whether this round touched the document (no dispatch baseline or an unreadable repository) — the current bytes were bound";

/** The freeze gate's own refusal — a round that DECLARED frozen blocks while neither revision
 *  of the target document could be read has not measured the freeze, so it is not a round that
 *  kept it: the blindness refuses the round instead of passing as "unchanged". The three-state
 *  revision read (`run/advance/reads.ts#AdvanceReads#docRevisionsOf`) keeps "cannot tell" apart
 *  from an empty answer, and this is the entry that carries the distinction to the booking. */
const FREEZE_UNMEASURED = `${PLAN_FREEZE_ROW} could not measure the target document's frozen blocks (no dispatch baseline, or a revision that answered no bytes) — the freeze was not judged, so the round does not pass`;

/** The record side's own ending, asserted at the ONE face-construction site. Every record this
 *  tree books carries `end`, so the record half of `DispatchFace.end` has exactly one reading:
 *  a record written by an older tree (whose `end` column did not exist) is that reader's to
 *  interpret, and the capsule never sees one. */
const RECORD_END_ABSENT =
  "cdd: the booked round declares no `end` — a record written by this tree always states how " +
  "the round stopped";

/** The round-state hard entry — a round that committed while leaving no report to read. The
 *  two trigger shapes are one fact about one round, so they share one sentence; the ROW the
 *  report face prints is the capsule's own bytes
 *  (`surface/render/capsule.ts` renders the `surface.render.capsule.committedWithoutReport`
 *  catalog key through `Words#translate`), and neither face composes the other's wording. */
const COMMITTED_WITHOUT_REPORT_NOTE =
  "the round committed without leaving a report to read — its log tail held no line, or a document line reported fixes while its document did not move";

import { docBodyOf } from "../../docs/grammar/doc-body.ts";
import { type FrozenFace, TaskBlocks } from "../../docs/grammar/task-blocks.ts";
import type { Translate } from "../../docs/index.ts";
import {
  CompletionCriteria,
  type CompletionFacts,
  DispositionsCriterion,
  type FixDisposition,
  type FixSummary,
} from "../../docs/judging/completion.ts";
import { regradeNote } from "../../docs/judging/criteria.ts";
import type { Finding } from "../../docs/judging/invariants.ts";
import type { WriteOutcome } from "../../env/workspace/workspace.ts";
import type { Child, DispatchFrame, RoundPhase, TerminationCause } from "../dispatch/child.ts";
import type { DispatchAssemblyOutcome } from "../dispatch/frame-assembly.ts";
import {
  CONTRACT_VIOLATION,
  type EvidenceRead,
  Handoff,
  type HandoffConclusion,
  type RoundFinding,
} from "../dispatch/handoff.ts";
import type { InFlight, InFlightState } from "../dispatch/inflight.ts";
import type { Authority } from "../gate/authority.ts";
import type {
  CheckedRow,
  PreFlight,
  PreFlightContext,
  PreFlightVerdict,
} from "../gate/preflight.ts";
import { PLAN_FREEZE_ROW } from "../gate/preflight.ts";
import type {
  CrashedRound,
  EndedCause,
  NodeRound,
  RoundDocGrowth,
  RoundEnd,
  RoundLogTail,
  RoundRecord,
  RoundRecordInit,
  RoundViolation,
  StopWord,
} from "../ledger/ledger.ts";
import { ReviewedIdentity } from "../ledger/reviewed.ts";
import type { DriftStation, LineRowRefusal } from "./drift-station.ts";
import type { FrameFacts, UsageReason } from "./frame.ts";
import type { CarriedFacts } from "./line-phase.ts";
import type { LineRows } from "./line-rows.ts";
import { type NextHop, NextRoutes, type RoundFacts, type Route } from "./next.ts";
import type { TargetType } from "./target-faces.ts";
import { TargetFaces } from "./target-faces.ts";
import type { WaveBoard, WaveGate, WaveInput, WaveVerdict } from "./wave.ts";

/** The dispatch's own result, as the step reports it — the child's exit, the log's
 *  coordinate and how the round ended. */
export interface StepResult {
  /** The child's exit code; null when it never spawned. */
  readonly code: number | null;
  /** The round log's repository coordinate. */
  readonly log: string;
  /** The termination cause, or null when the round ended by itself. */
  readonly termination: string | null;
  /** The brief's landed repository coordinate — the value `INPUT_WAVE_BRIEF` prints; empty
   *  off the task face, where no brief lands. */
  readonly brief: string;
  /** The round this step booked. */
  readonly round: RoundRecord;
  /** The route the booked round selects. */
  readonly route: Route | null;
}

/** The capsule's summary facts — the ONE note a judge round contributes and the ONE pair of
 *  counts a fix round contributes. Both fill the capsule's single summary ROW; the cells stay
 *  apart so neither face composes the other's value. An absent cell means the row is not
 *  rendered at all (zero empty slot, zero shifted slot). */
export interface CapsuleFacts {
  /** The composed note (`docs/judging/criteria.ts#regradeNote`'s own value). */
  readonly summary?: string;
  /** The fix round's two disposition counts — DATA, from the same table the round's criterion
   *  judged: the template (`fixed N · rejected M`) and its slot order belong to the render
   *  face, which fills them from this cell. Absent off the fix face. */
  readonly dispositionCounts?: FixSummary;
}

/** The dispatch's RENDERABLE face — the cells the capsule prints and only the step holds. The
 *  surface renders one capsule from this value and composes nothing: a face without them would
 *  have to invent the round's conclusion word and its hop, which is the one thing a render
 *  face must never do. */
export interface DispatchFace {
  /** The round's conclusion word, one member per PRODUCER of it: a work carrier's own declared
   *  status (`BLOCKED` withholds the round's target action); a judge carrier's findings rolled
   *  up through the dispatch segment's ONE conclusion
   *  (`run/dispatch/handoff.ts#Handoff#conclusionOf`); or `UNREAD`, which is the absence of the
   *  judge read face's conclusion slot (`run/advance/reads.ts#CarrierReads#factsOf`'s `concluded`
   *  cell) — a carrier that was read but declared no findings handed nothing over to roll up.
   *  Only that face sets the slot, so the work plane's absence of the cell is not a state of
   *  its own. */
  readonly status: HandoffConclusion | "BLOCKED" | "UNREAD";
  /** How the round ENDED — the record's `end` carried over unchanged, and REQUIRED here while
   *  optional on the record: the booking always composes one (`Lifecycle#faceOf` asserts the
   *  cell at that single construction site), and a record that predates the column is the
   *  old-record reader's business, never the capsule's. It is the third fact the failure
   *  predicate reads, so a round that stopped is a failure even when its carrier concluded. */
  readonly end: RoundEnd;
  /** The failure family's TWO outputs in ONE cell: the record side's closed stop word (the
   *  `reason:` row's first slot) and the round's ending sentence (that same row's message
   *  slot). `cause` answers the RECORD side's crash word — the stopping facts plus the two
   *  refusal words `round-blocked` and `contract-violation`, which is why a BLOCKED or an
   *  UNREAD round fits here without an assertion, and why a reader never has to judge
   *  `end.cause` first. It is the ledger's own answer (`Ledger#crashedOf`, taken through the
   *  `LifecycleLedger#crashedOf` seam) and `note` is the very sentence the round's hard entry
   *  quoted (`LifecycleReads#endNoteOf`), so the capsule re-derives neither. PRESENT exactly
   *  when the round FAILED — the one predicate `Lifecycle#failedOf` answers, and every branch
   *  of it books a hard entry at the same construction site (a non-`completed` ending, the
   *  `round-blocked` refusal and the judge plane's unread conclusion). So the cell follows
   *  `failed`, never the ledger's "a hard entry exists" reading: ABSENT on every succeeded
   *  round, the `completed` round the criterion refused included — that round prints the
   *  success shape, its refusal delivered by `targetAction` and the board's `died:` / `blocked:`
   *  rows, so the success `reason:` row keeps its two cells instead of ending in the log's last
   *  line. */
  readonly stop?: { readonly cause: StopWord; readonly note: string };
  /** The round's carrier coordinate — the `handoff:` slot. Empty when the ledger answers no
   *  path for the record (a round that wrote no carrier, or a step wired without the read). */
  readonly handoff: string;
  /** Whether the failure face wrote a crash record — the failure capsule's second key, and only
   *  that: it decides whether `handoff` joins the row set of a word INSIDE
   *  `surface/words/words.ts#WORDS.capsule.failureStatuses`. The new tree keeps no crash
   *  writer, so an engine round answers `false`; a failure word outside that row set
   *  (`UNREAD`, the judge plane's) prints the success pair either way, coordinate included,
   *  because a carrier the round did write is never reported as absent. */
  readonly crashRecord: boolean;
  /** The line's ONE next hop — the very object the board's `next:` row renders, so the two
   *  faces cannot state two hops. Null on the failure face: a failed round prints no `next:`
   *  row, and the `reason:` row it does print reports the ending as an after-the-fact. The
   *  rule is one-way and holds at this one write point — `failed ⇒ hop === null`, the same
   *  predicate `Lifecycle#failedOf` answers — never "a null hop means the round failed". */
  readonly hop: NextHop | null;
  /** The round's own target-document growth — the record's `docGrowth` cell carried over
   *  unchanged, because the key's PRESENCE is the one fact that says a measurement happened.
   *  The capsule's `doc:` row is printed off this cell; the surface re-measures nothing and
   *  asks no second question about presence. */
  readonly doc?: RoundDocGrowth;
  /** Whether the round COMMITTED WITHOUT LEAVING A REPORT — the round-state row's one fact,
   *  judged once at the settlement and printed by the capsule between the growth row and the
   *  route rows. Present only when the round hit one of the two trigger shapes; a normal round
   *  omits the cell, so the row is MISSING rather than empty. The round still ran to the end —
   *  the fact rides `targetAction` like every other refusal of a completed round, so the status
   *  line, the `checked:` face and the exit code keep their shapes. */
  readonly committedWithoutReport?: true;
}

/** One step's answer — the closed set the facade hands the shell. */
export type AdvanceOutcome =
  | {
      readonly kind: "dispatch";
      readonly result: StepResult;
      readonly capsule: CapsuleFacts;
      /** The capsule's own cells — the status line, its summary and its route rows. */
      readonly face: DispatchFace;
      readonly checked: readonly CheckedRow[];
    }
  /** The structural leg refused before the dispatch. */
  | {
      readonly kind: "blocked";
      readonly leg: "structure";
      readonly verdict: PreFlightVerdict;
      readonly checked: readonly CheckedRow[];
    }
  /** The line leg refused before the dispatch — the wave gate's five rows (carrying the wave
   *  board its `split` cause prints), the drift station's `doc-drift` row, or the closed
   *  line's own row. */
  | {
      readonly kind: "blocked";
      readonly leg: "line";
      readonly verdict: WaveVerdict | LineRowRefusal;
      readonly checked: readonly CheckedRow[];
      readonly tree: WaveBoard | null;
      readonly hop: NextHop | null;
    }
  /** The in-flight gate holds the tree — the record's own state value rides along. */
  | {
      readonly kind: "held";
      readonly state: InFlightState;
      readonly checked: readonly CheckedRow[];
    }
  | { readonly kind: "usage"; readonly reason: UsageReason }
  | { readonly kind: "read-failure"; readonly target: string }
  | { readonly kind: "write-failure"; readonly target: string };

/** The frame read's whole answer: the assembled frame, the empty-render refusal, or the
 *  `no-host` refusal of an environment the frame cannot be built in. */
export type DispatchFrameRead = DispatchAssemblyOutcome | { readonly kind: "no-host" };

/** The brief landing: the workspace-relative name, the bytes the injected renderer produced
 *  (one render, zero second spelling of the name here) and the task-only PROJECTION those
 *  bytes were rendered from. */
export interface BriefLanding {
  readonly name: string;
  readonly content: string;
  /** The task-only projection the brief was rendered from — the stable digest a wave round
   *  binds. The landed bytes also carry the round-context section, which changes with every
   *  dispatch, so hashing THEM would read drift for every wave line after its next round.
   *  Absent when the projection cannot be derived: present facts only, so the binding then
   *  records nothing rather than a digest no later round could match. */
  readonly reviewed?: string;
  /** The `refs:` table — `refsOf`'s answer, the table itself rather than a second parse of any
   *  bytes. Absent when the round has no target document to scan (no document, no table). */
  readonly refs?: string;
  /** The `reach:` section — the changed tokens and the OTHER lines that still mention them.
   *  Wave faces only (a brief lands nowhere else), and absent when there is nothing to report:
   *  no range, or a range that changed no token. */
  readonly reach?: string;
  /** The `hot:` rows — this line's own review carriers aggregated by section, one row per
   *  section the evidence crossed the print threshold on. Wave faces only. */
  readonly hot?: string;
}

/** One target document's growth across one explicit range — the three answers a range read can
 *  give. `absent` (no baseline or no target document) and `unreadable` (the repository or the
 *  path cannot be measured) are NOT a zero change: only `range` with zero counts is that, and
 *  folding them together would report a document nobody measured as untouched. */
export type DocGrowthRead =
  | {
      readonly kind: "range";
      readonly added: number;
      readonly removed: number;
      /** The 1-based lines of the CURRENT document the range covers — where the `reach:`
       *  section takes its changed tokens from. */
      readonly changedLines: readonly number[];
    }
  | { readonly kind: "unreadable" }
  | { readonly kind: "absent" };

/** Both revisions of the round's target document — the dispatch baseline and the round's own
 *  end, read through ONE relativized coordinate (`touchedDoc`'s own basis). `unreadable` is
 *  the repository/path that could not be read; `absent` is a face with no target document or
 *  no baseline. A revision that does not CARRY the path answers the empty text rather than a
 *  skip: a deleted block is a changed block, so the judgment must see the absence. */
export type DocRevisionsRead =
  | {
      readonly kind: "revisions";
      /** The repo-relative coordinate BOTH reads were made at — one path, never two. */
      readonly path: string;
      /** The document's bytes at the dispatch baseline (empty when the revision lacks it). */
      readonly base: string;
      /** The document's bytes at the round's end (empty when the revision lacks it). */
      readonly head: string;
    }
  | { readonly kind: "unreadable" }
  | { readonly kind: "absent" };

/** The dispatch snapshot's read: absent when the frame binds no document, else the snapshot
 *  name and the projected body bytes (null when the bound document could not be read). */
export type SnapshotRead =
  | { readonly kind: "absent" }
  | { readonly name: string; readonly text: string | null };

/** The landed brief — the repository coordinate the write face answered and the projection the
 *  round binds. A review round binds that projection as the digest it reviewed, so the landing
 *  is handed to the booking rather than re-rendered there; the landed BYTES are not a cell, so a
 *  later round compares the projection instead of the round-context section that moved. */
interface LandedBrief {
  readonly path: string;
  readonly reviewed?: string;
}

/** The evidence gate's input: the file's workspace coordinate (the artifact identity's own
 *  name) and its read-back. One read answers two consumers — the criterion's `evidenceOk` cell
 *  and the round's hard entry — so a round never pays for two reads of one file. */
export interface EvidenceFile {
  readonly target: string;
  readonly read: EvidenceRead;
}

/** The lifecycle's write face over the fact layer — the events one step lands, each through
 *  the ledger's ONE writer. */
export interface LifecycleLedger {
  recordRound(line: string, init: RoundRecordInit): RoundRecord;
  closeWave(line: string, planTasks: readonly number[]): void;
  recordDocReview(line: string, doc: string, body: string): void;
  /** Record the digest a FIX round produced — the same `doc_hash` cell a review writes, with
   *  the line's review-batch counter untouched: a fix moves the digest it edited, but it opens
   *  no review batch. */
  recordReviewedDoc(line: string, doc: string, body: string): void;
  /** Record the digest a WAVE line reviewed — its task-only brief projection. Each line kind
   *  has ONE reviewed cell: a document line's digest is the ledger's own `doc_hash`
   *  (`recordDocReview` / `recordReviewedDoc`), a wave line's is this `brief` identity, and no
   *  line writes both. */
  recordReviewed(line: string, reviewed: ReviewedIdentity): void;
  /** The carrier coordinate the booked round wrote, as the `handoff:` slot prints it. ONE
   *  read: the ledger resolves a record's carrier path and this segment never spells one. The
   *  LINE comes with the record because a carrier's name embeds its line (the same reason the
   *  carried read takes it). Absent leaves the slot with the empty coordinate rather than a
   *  path no writer produced. */
  readonly handoffOf?: (line: string, record: RoundRecord) => string;
  /** The crashed rounds as cells — the SAME read the board's `died:` / `blocked:` rows take,
   *  so one record has ONE stop word. This cell delegates the whole fallback rule (the record's
   *  own `end.cause` first, else the first HARD violation's cause, both through the one total
   *  map) to `run/ledger/ledger.ts#Ledger#crashedOf`, and `#faceOf` only takes its answer: a
   *  step that re-derived the word here would let the capsule's `reason:` row and the board
   *  print two words for one ending. The input is the round WITH its row (`NodeRound`), because
   *  the dedupe key and the cell's own label take the row along; this caller knows no label and
   *  hands the empty one, which prints on no surface. */
  readonly crashedOf?: (records: readonly NodeRound[]) => readonly CrashedRound[];
}

/** The step's reads and side-effect seams — every one of them is a fact the composition root
 *  wires from `env/`, `docs/` or `surface/`, so this file assembles nothing itself. */
export interface LifecycleReads {
  /** The gate context of this dispatch (the plan graph, the ledger fact bundle, the document
   *  target and the station rows). */
  readonly preflight: (frame: FrameFacts, holding: InFlightState) => PreFlightContext;
  /** The child's frame — the argv, the environment and the log's coordinate — or the
   *  refusal of an EMPTY rendered prompt, which names the brief the round was measured
   *  against, or the `no-host` refusal of an environment that moved between the gate and
   *  this read. The assembly is the dispatch segment's own; this segment forwards its answer
   *  and translates nothing. */
  readonly dispatchFrame: (frame: FrameFacts, briefPath: string) => DispatchFrameRead;
  /** The brief's name, its bytes and the task-only projection the wave line's reviewed digest
   *  hashes (one render, three cells). Asynchronous because the `reach:` cell needs a range read
   *  and the repository is a subprocess: the LEFT end of that range is the previous recorded
   *  round's baseline, so the step's own `HEAD` read point does not move. */
  readonly brief: (frame: FrameFacts) => Promise<BriefLanding>;
  /** The workspace's text write face (workspace basis). */
  readonly writeText: (name: string, content: string) => WriteOutcome;
  /** The snapshot name one frame's dispatch owns — pure frame identity, never a document read. */
  readonly snapshotNameOf: (frame: FrameFacts) => string;
  /** The snapshot the dispatch lands before the child starts: the bound document projected onto
   *  its body, or `absent` when the frame binds no document. */
  readonly snapshotOf: (frame: FrameFacts) => SnapshotRead;
  /** The checked carrier read of the round this frame dispatched. */
  readonly carried: (frame: FrameFacts) => Promise<CarriedFacts>;
  /** The findings of the most recent judged record carrying a non-empty set — the regrade
   *  judgment's reference. */
  readonly priorFindings: (frame: FrameFacts) => readonly RoundFinding[];
  /** The plan's task set, read at the closure point (a wave row's historical snapshot). */
  readonly planTasks: () => readonly number[];
  /** The reviewed document's CURRENT bytes, for the review line's digest binding; null when
   *  the frame has no document. These are the FILE's bytes: the binding projects them onto the
   *  reviewed body (`docs/grammar/doc-body.ts#docBodyOf`) before recording, which is the same
   *  slice the drift read compares. */
  readonly docText: (frame: FrameFacts) => string | null;
  /** Whether the tree holds a record a dispatch may take over — the abort takeover's
   *  AUTHORIZATION cell: a record that reads dead, an unreadable one, or a leftover carrier
   *  with no record behind it. Identity takes no part here (see `namesThisRound`). */
  readonly takeable: (holding: InFlightState) => boolean;
  /** Whether a standing record NAMES the round this frame dispatches — the abort's COUNT cell.
   *  It decides whether the takeover lands on the abort counter and nothing else. */
  readonly namesThisRound: (frame: FrameFacts, holding: InFlightState) => boolean;
  /** Whether the drifted line asks for a reopen — the takeover's second leg's factual cell. */
  readonly reopenRequested: (frame: FrameFacts) => boolean;
  /** The requesting review's carrier, as a fix round reads it: the findings its dispositions
   *  must cover and the two coordinates the fix hop carries. Empty off the fix face. */
  readonly requesting: (frame: FrameFacts) => {
    readonly findings: readonly RoundFinding[];
    readonly reviews?: string;
    readonly rulings?: string;
  };
  /** The commits the round's group produced since its baseline. Asynchronous because the
   *  repository is: a git read is a subprocess, and a synchronous seam would force the
   *  production adapter to pre-measure a fact nobody asked for yet. */
  readonly commits: (base: string) => Promise<number>;
  /** The group's RECORDED dispatch baseline — the EARLIEST round record's `dispatchBase` on
   *  this line, and the HEAD a zero-commit refusal names. Null while no record carries one (a
   *  group's first dispatch, before this step writes its own record): the step then falls back
   *  to the HEAD it just measured, which IS the record the booking is about to write. */
  readonly groupBase: (frame: FrameFacts) => string | null;
  /** The HEAD this dispatch starts from — the round's own dispatch baseline, read ONCE per
   *  step (in `advance`, after the last refusal and before the in-flight record exists). Both
   *  records carry this one value and `touchedDoc` measures its range against it, so the step
   *  never invents a baseline a record does not hold. Null on a tree with no HEAD (a non-repo,
   *  or a branch with no commit yet). */
  readonly head: () => Promise<string | null>;
  /** Whether THIS round's own bytes moved the input the round binds — a document line's
   *  document, a wave line's plan. The comparison is the baseline snapshot's body against the
   *  current document's projected body, and `null` means nothing was measured (no baseline, no
   *  bound document, or an unreadable snapshot/current side). */
  readonly touchedDoc: (frame: FrameFacts, base: string | null) => Promise<boolean | null>;
  /** The round's test-evidence file as the evidence gate reads it. Read once in the booking;
   *  a face that owes no evidence file is never asked. */
  readonly evidence: (frame: FrameFacts) => EvidenceFile;
  /** The tail of the round log at a repo-relative coordinate — the bytes a stopped round is
   *  read through, beside the word that says how it stopped. The two limits, the head cut and
   *  the two answer states belong to the read (`run/advance/reads.ts#AdvanceReads#logTailOf`),
   *  so the step asks for a tail and spells none of it. */
  readonly logTailOf: (log: string) => RoundLogTail;
  /** The ONE sentence a round's ENDING is explained by — the message both hard entries that
   *  quote the ending book (`round-blocked` and the stop word), and the very bytes the capsule's
   *  `reason:` cell prints. The two empty tails have two sentences, divided by the ANSWER's arm
   *  rather than by the log's size, and a tail that read with content answers its LAST non-blank
   *  line, cut to a character ceiling. One producer: a face that prints this sentence reads it
   *  here and composes none of its own. */
  readonly endNoteOf: (end: RoundEnd) => string;
  /** The target document's growth across ONE explicit range. Three answers, never two: a range
   *  (`added` · `removed` · `changedLines`), `unreadable` (nothing could be measured) and
   *  `absent` (no baseline, or no target document). The baseline is an ARGUMENT — a snapshot
   *  coordinate — because the two readers ask different questions of the same read: the booking
   *  measures THIS round's range from its own snapshot, while the `reach:` cell measures from the
   *  previous recorded round's snapshot. */
  readonly docGrowthOf: (frame: FrameFacts, base: string | null) => Promise<DocGrowthRead>;
  /** Both revisions of the round's target document — the dispatch snapshot and the current
   *  document, both projected onto their bodies through ONE coordinate. Three answers, never
   *  two: `revisions`, `absent` (no target document, or no baseline) and `unreadable` (a snapshot
   *  or current document that exists but could not be read). A missing current document hands
   *  the empty text: a deleted document is a changed document, so the judgment reads the absence
   *  instead of skipping it. */
  readonly docRevisionsOf: (frame: FrameFacts, base: string | null) => Promise<DocRevisionsRead>;
  /** The `refs:` table of the document THIS round judges — the ONE producer, so the brief and
   *  the `--dry-run` row cannot disagree about which reference is stale. Empty when the frame
   *  carries no target document (no document, no table). */
  readonly refsOf: (frame: FrameFacts) => string;
  /** The line's ONE next hop for this frame — the very object the board's `next:` row
   *  renders (`run/advance/pipeline.ts#Pipeline#hopOf` over the frame's own pipeline cells),
   *  so the capsule and the board state one hop. Absent → the capsule prints no route row
   *  rather than a hop no face would agree with. */
  readonly hopOf?: (frame: FrameFacts) => NextHop | null;
}

/** The construction facts. */
export interface LifecycleOptions {
  readonly gate: PreFlight;
  /** The translation port completion and regrade messages resolve through. */
  readonly translate: Translate;
  readonly authority: Authority;
  readonly inflight: InFlight;
  readonly child: Child;
  readonly ledger: LifecycleLedger;
  readonly reads: LifecycleReads;
  /** The wave gate — the task face's line leg, judged by this step and reported by a
   *  preview from the SAME verdict. */
  readonly waveGate: WaveGate;
  /** The wave gate's input for one frame (the plan's graph, the closed set, the wave rows and
   *  the phase read). */
  readonly waveInput: (frame: FrameFacts) => WaveInput;
  /** The doc-drift station — the line leg's first row (a document above the request moved).
   *  Required, not optional: a dispatch entry that could forget to judge it would ship the
   *  "build on bytes nobody reviewed" face as a silently allowed dispatch. */
  readonly drift: DriftStation;
  /** The line leg's document ROWS — the row a line at another phase owes, and the closure's
   *  own token. Required for the same reason as the drift station: an entry that skipped them
   *  would answer the shipped engine's refusal with nothing at all. */
  readonly lineRows: LineRows;
}

/** The line leg's whole refusal — the verdict the render face prints, the wave board its
 *  `split` cause carries, and the hop the refusal prescribes. The verdict is the drift
 *  station's value or the wave gate's; both answer the same one-line refusal shape. The hop is
 *  the row's OWN when it prescribes one (`brief-drift` names the drifted batch's review), and
 *  the caller's frontier hop otherwise — the ONE cell the `next:` prints, so a refusal can
 *  never name a round its verdict does not. */
export interface LineRefusal {
  readonly verdict: WaveVerdict | LineRowRefusal;
  readonly tree: WaveBoard | null;
  readonly hop?: NextHop | null;
}

/** The legs a passing structure gate still leaves, in the order the real dispatch consults
 *  them: the line leg refuses BEFORE the tree's occupancy is asked. One request can be refused
 *  by both — a carrier-only tree with a request the wave gate will not admit — and the order is
 *  the whole answer there: the real dispatch answers the line refusal and never reaches the
 *  occupancy, so the `--cutover` step the carrier word prescribes would sweep nothing.
 *
 *  `carrier-only` is the one leg the FLAG decides rather than the gate: an absent record passes
 *  the structure leg with or without `--cutover`, so a takeover of it is authorized already
 *  (the carrier is the residue a takeover exists for). The leg is therefore answered only for
 *  the UNFLAGGED tree — the shape a forecast must not claim to be free. */
export type PreDispatchLeg =
  | { readonly kind: "line-refused"; readonly refusal: LineRefusal }
  | { readonly kind: "carrier-only" }
  | { readonly kind: "go" };

/**
 * Lifecycle — one dispatch step. Invariant: one call consumes at most one attempt, books at
 * most one round and moves the frontier at most one cell (see the file's header).
 *
 * Rule zero (over the 200-line class limit): the class stays whole because its members ARE
 * the one step's order — gate, settle, line leg, landing, dispatch, verdict, booking, route;
 * splitting it would let a caller run a prefix of the step and book a round it never judged.
 */
export class Lifecycle {
  readonly #gate: PreFlight;
  readonly #authority: Authority;
  readonly #inflight: InFlight;
  readonly #child: Child;
  readonly #ledger: LifecycleLedger;
  readonly #reads: LifecycleReads;
  readonly #waveGate: WaveGate;
  readonly #waveInput: (frame: FrameFacts) => WaveInput;
  readonly #drift: DriftStation;
  readonly #rows: LineRows;
  readonly #translate: Translate;
  readonly #routes = new NextRoutes();

  constructor(opts: LifecycleOptions) {
    this.#gate = opts.gate;
    this.#translate = opts.translate;
    this.#authority = opts.authority;
    this.#inflight = opts.inflight;
    this.#child = opts.child;
    this.#ledger = opts.ledger;
    this.#reads = opts.reads;
    this.#waveGate = opts.waveGate;
    this.#waveInput = opts.waveInput;
    this.#drift = opts.drift;
    this.#rows = opts.lineRows;
  }

  /** The line leg's judgment for one frame — the drift station's row first (the most
   *  upstream cause wins: a request whose document moved must not be told its batch is
   *  split), then the wave gate's five rows, then the closure. Null when the frame's row
   *  audits no task graph, nothing above it moved AND the line holds a dispatchable round.
   *  ONE producer: `advance` refuses on it and a preview reports the same verdict, so the two
   *  entries never give two conclusions for one tree. */
  lineRefusalOf(frame: FrameFacts): LineRefusal | null {
    // The diagnosis the drift row prints is the HOP's own (the command the refusal names),
    // so the station is handed the very hop the outcome carries.
    const hop = this.#reads.hopOf?.(frame) ?? null;
    const drift = this.#drift.refusalOf({ type: frame.type, pipeline: frame.pipeline, hop });
    // A row that prescribes a round of its own (the drifted batch's review) replaces the
    // frontier hop the caller handed in, so the refusal's cause and its `next:` name one line.
    if (drift !== null) return { verdict: drift, tree: null, hop: drift.hop ?? hop };
    const wave = this.waveVerdictOf(frame);
    if (wave !== null && !wave.ok) return { verdict: wave, tree: this.waveTreeOf(frame) };
    // The line's own document rows run LAST, and in the shipped order: a moved document ABOVE
    // the request is the drift station's, a batch the wave gate refuses keeps its own five rows,
    // then a line that MOVED owes the round the frontier names (`elsewhereOf`), and only a line
    // with nothing owed answers its closure. Both rows are refusals, so neither state can reach
    // the landing.
    if (frame.state === "reopened") return { verdict: this.#rows.elsewhereOf(hop), tree: null };
    // An OPEN line sitting at another phase owes the round the frontier names, not the one this
    // request asked for — the shipped engine's lookahead refusal, which prints the HOP's own
    // reason (`task-open` · `pending-fix` · …) beside the command that would run it. The wave
    // face reaches its equivalent row through the gate above (`wrong-phase`), so this arm names
    // the verb mismatch for every face the gate does not judge.
    if (frame.state === "open" && !Lifecycle.#atRequestedPhaseOf(frame)) {
      return { verdict: this.#rows.elsewhereOf(hop), tree: null };
    }
    return frame.state === "closed" ? { verdict: this.#rows.closedOf(frame), tree: null } : null;
  }

  /** The pre-dispatch legs for one frame and its read-only `checked` rows, in the producer's own
   *  order. ONE owner for that order: `advance` refuses on the line arm and a preview forecasts
   *  this producer, so neither face can spell a different sequence — and a tree that also carries
   *  a `carrier-only` reading is answered by the line refusal on both, because the real dispatch
   *  never reaches the occupancy. The `carrier-only` arm is the occupancy's: `#dispatch` asks it
   *  (through `occupy`), which is why `advance` does not branch on it here — and the arm is the
   *  forecast's alone, answered only while the request carries no takeover: under `--cutover`
   *  the same dispatch sweeps that carrier and records a round, so a preview claiming otherwise
   *  would prescribe a flag the caller already passed. */
  preDispatchOf(frame: FrameFacts, checked: readonly CheckedRow[]): PreDispatchLeg {
    const refusal = this.lineRefusalOf(frame);
    if (refusal !== null) return { kind: "line-refused", refusal };
    const carrierOnly = !frame.cutover && Lifecycle.#carrierOnly(checked);
    return carrierOnly ? { kind: "carrier-only" } : { kind: "go" };
  }

  /** Whether the checked face names the `carrier-only` state — the record is absent while its
   *  carrier still stands. Read off the reading the gate produced, so no face can disagree with
   *  the `checked:` row about one tree. */
  static #carrierOnly(checked: readonly CheckedRow[]): boolean {
    return checked.some(
      (row) =>
        row.row === "in-flight" &&
        row.reading.kind === "in-flight" &&
        row.reading.state === "carrier-only",
    );
  }

  /** Whether the OPEN round the line names is the round this request asks for — the command
   *  folded to its verb (the branch line's review lead included) and compared with the LINE's
   *  own open phase, never with the phase the request composes for itself: a request that
   *  compares against its own identity always agrees with itself, which is exactly the round
   *  it must not be given. */
  static #atRequestedPhaseOf(frame: FrameFacts): boolean {
    const requested = Lifecycle.#waveVerbOf(frame);
    const open = frame.openPhase;
    const owed = open === "branch-review" ? "review" : open;
    return owed === requested;
  }

  /** The line leg's judgment for one frame, or null when the frame's row audits no task
   *  graph (the wave gate is the task face's own pre-flight). ONE producer: `advance` refuses
   *  on it and a preview reports the same verdict, so the two entries never give two
   *  conclusions for one tree. */
  waveVerdictOf(frame: FrameFacts): WaveVerdict | null {
    if (!TargetFaces.isTaskGraph(frame.type)) return null;
    return this.#waveGate.vet(
      new Set(frame.tasks),
      Lifecycle.#waveVerbOf(frame),
      this.#waveInput(frame),
    );
  }

  /** The wave board a `split` refusal prints — the plan's own decomposition, the ledger's
   *  closed set and the plan's coordinate, all read from the SAME wave input the gate just
   *  judged, so the board and the verdict describe one reading. */
  waveTreeOf(frame: FrameFacts): WaveBoard | null {
    const input = this.#waveInput(frame);
    if (frame.planPath === null) return null;
    return { plan: frame.planPath, waves: input.graph.batches(), done: input.closed };
  }

  /** Run one step of one dispatch. */
  async advance(frame: FrameFacts): Promise<AdvanceOutcome> {
    const holding = await this.#inflight.inspect();
    const verdict = await this.#gate.vet(this.#reads.preflight(frame, holding));
    // THE settle point: after the judgment, before the takeover authorization.
    this.#gate.settle(verdict);
    if (!verdict.ok) return Lifecycle.#refused(verdict, holding);
    // The takeover is the EXPLICIT flag's path, and only its path: without `--cutover` the
    // legs are not consulted at all, so an ordinary dispatch is never stopped by the
    // double-gap row (that row is what a takeover request earns when no leg holds). Leg ① is
    // carried out of this block as TWO named answers, not as the request flag: `authorized`
    // is the liveness authorization (a record that does not read as a live holder), and
    // `booksAbort` is identity's one question (did the record name this round). The identity
    // read has to happen HERE because `holding` is in scope only here — `#dispatch` receives
    // the two booleans and reads no record of its own. The right side narrows on `kind` so the
    // cell reads as a boolean — `blocked` has already returned, and the `structure` arm is
    // still in the union.
    let authorized = false;
    let booksAbort = false;
    if (frame.cutover) {
      const authorization = this.#authority.takeover({
        verdict,
        takeable: this.#reads.takeable(holding),
        reopenRequested: this.#reads.reopenRequested(frame),
      });
      if (authorization.kind === "blocked") {
        return { kind: "blocked", leg: "structure", verdict, checked: verdict.checked };
      }
      authorized = authorization.kind === "allowed" && authorization.aborted;
      booksAbort = this.#reads.namesThisRound(frame, holding);
    }
    // The line leg, on the same read-only `checked` rows: a request the line leg refuses is
    // never dispatched, and the response is the same refusal a preview answers. The ORDER comes
    // from `preDispatchOf` — a tree that also carries a `carrier-only` reading is still answered
    // by this refusal, exactly as a preview answers it.
    const stage = this.preDispatchOf(frame, verdict.checked);
    if (stage.kind === "line-refused") {
      const refused = stage.refusal;
      return {
        kind: "blocked",
        leg: "line",
        verdict: refused.verdict,
        checked: verdict.checked,
        tree: refused.tree,
        // The row's own hop when it prescribes one (the drifted batch's review), the frontier
        // hop otherwise — the ONE cell the refusal's `next:` prints.
        hop: refused.hop ?? this.#reads.hopOf?.(frame) ?? null,
      };
    }
    const landing = await this.#land(frame);
    if (landing.kind === "write-failure") return landing;
    // THE DISPATCH BASELINE — measured once, written twice. It anchors this round's own range
    // (`touchedDoc`) and, on a group's first round, is the group baseline its completion
    // judgment names, so it is taken HERE: after the last refusal and before the in-flight
    // record exists. Reading it anywhere else would let the record and the judgment disagree
    // about the HEAD this dispatch started from.
    const base = await this.#reads.head();
    // THE FRAME, READ ONCE, BEFORE THE OCCUPANCY: an empty render never becomes a spawn, so
    // the refusal is answered here — zero lock, zero in-flight record, zero child. The value
    // it borrows is the existing `write-failure` arm, whose target on this chain is the brief
    // the round was measured against (the brief HAS landed by now; what failed is the prompt).
    const assembled = this.#reads.dispatchFrame(frame, landing.landed.path);
    if (assembled.kind === "no-host") {
      // No harness detected at the frame read. The structural leg owns that fact, so the SAME
      // context is judged again (a pure read) and its `no-host` station answers the refusal
      // every other face prints — an undeclared environment never becomes a crash, and it
      // never takes the lock or a child process either.
      const station = await this.#gate.vet(this.#reads.preflight(frame, holding));
      if (!station.ok) return Lifecycle.#refused(station, holding);
      return { kind: "write-failure", target: String(landing.landed.path) };
    }
    if (assembled.kind === "empty-prompt") {
      return { kind: "write-failure", target: String(assembled.briefPath) };
    }
    return this.#dispatch(frame, landing.landed, verdict, base, assembled.frame, {
      authorized,
      booksAbort,
    });
  }

  /** Land the brief and the dispatch snapshot, or answer the declared failure — the writes
   *  before the child exists. The brief is the TASK face's artifact, so a doc or branch
   *  dispatch lands none; the snapshot lands for every frame carrying a bound document. The
   *  write order is fixed: brief first (wave face only), then snapshot. */
  async #land(
    frame: FrameFacts,
  ): Promise<{ kind: "landed"; landed: LandedBrief } | AdvanceOutcomeFail> {
    let landed: LandedBrief = { path: "" };
    if (TargetFaces.advancesBatch(frame.type)) {
      const brief = await this.#reads.brief(frame);
      const outcome = this.#reads.writeText(brief.name, brief.content);
      if (outcome.kind === "write-failure") {
        return { kind: "write-failure", target: String(outcome.target) };
      }
      landed = { path: String(outcome.target), reviewed: brief.reviewed };
    }
    const snapshot = this.#reads.snapshotOf(frame);
    if ("name" in snapshot && snapshot.text !== null) {
      const outcome = this.#reads.writeText(snapshot.name, snapshot.text);
      if (outcome.kind === "write-failure") {
        return { kind: "write-failure", target: String(outcome.target) };
      }
    }
    return { kind: "landed", landed };
  }

  /** Dispatch inside the tree's occupancy, then book and route the round. */
  async #dispatch(
    frame: FrameFacts,
    landed: LandedBrief,
    verdict: PreFlightVerdict,
    base: string | null,
    dispatchFrame: DispatchFrame,
    takeover: { readonly authorized: boolean; readonly booksAbort: boolean },
  ): Promise<AdvanceOutcome> {
    const record = await this.#inflight.recordOf({
      pid: process.pid,
      command: frame.command,
      slug: frame.slug,
      wave: TargetFaces.advancesBatch(frame.type) ? frame.tasks.join(",") : null,
      phase: frame.phase,
      cycle: frame.round,
      attempt: frame.attempt,
      plan: frame.planPath,
      // The same measured HEAD the booked round records: a crash postmortem reads this cell
      // to know where the dead round started, and a step that invented a second baseline here
      // would leave the two records disagreeing about one dispatch.
      dispatchBase: base,
    });
    const occupancy = await this.#inflight.occupy(
      record,
      () => this.#child.dispatch(dispatchFrame),
      {
        ending: (outcome) =>
          outcome.code === 0 && outcome.termination === null ? "normal" : "abnormal",
        // The two named answers the step computed — never the bare `frame.cutover`. The
        // request alone could not speak for liveness (a live holder's record would be
        // displaced) nor for identity (which round the counter books).
        ...takeover,
      },
    );
    if (occupancy.kind === "held") {
      const state = await this.#inflight.inspect();
      return { kind: "held", state, checked: verdict.checked };
    }
    const carried = await this.#reads.carried(frame);
    const booked = await this.#book(frame, carried, landed, {
      findings: Lifecycle.#baselineOf(verdict.findings ?? []),
      code: occupancy.value.code,
      termination: occupancy.value.termination,
      log: occupancy.value.log,
      base,
      frozen: Lifecycle.#frozenBlocksOf(verdict.checked),
    });
    return {
      kind: "dispatch",
      result: {
        code: occupancy.value.code,
        log: String(occupancy.value.log),
        termination: occupancy.value.termination,
        brief: landed.path,
        round: booked.round,
        route: booked.route,
      },
      capsule: booked.capsule,
      face: booked.face,
      checked: verdict.checked,
    };
  }

  /** Book the round and its line's derived facts. The route is read AFTER the booking, so a
   *  closing round answers the closure the ledger now records rather than the state before
   *  it. The VERDICT is derived here, from the dispatch's own result and the round's graded
   *  entries — a round that withheld its target action is never booked as completed. */
  async #book(
    frame: FrameFacts,
    carried: CarriedFacts,
    landed: LandedBrief,
    dispatch: {
      readonly findings: readonly RoundFinding[];
      readonly code: number | null;
      readonly termination: TerminationCause | null;
      /** The round log's coordinate — the file the stop word's tail is read from. */
      readonly log: string;
      /** The dispatch baseline this round records — the group's start when no earlier record
       *  carries one. */
      readonly base: string | null;
      /** The frozen task blocks the gate DECLARED for this round — the `capability:`
       *  sentence's `except blocks {…}` set. Empty when the target document declares no
       *  frozen `### Task` block, which then judges no block at all. */
      readonly frozen: readonly number[];
    },
  ): Promise<{
    round: RoundRecord;
    route: Route | null;
    capsule: CapsuleFacts;
    face: DispatchFace;
  }> {
    // The two reads the booking owns happen ONCE, before the record is written: the round's
    // own-bytes fact (the binding's gate, and the blindness it books) and the evidence read
    // (the criterion's `evidenceOk` cell AND the round's hard entry). The document reads take
    // this round's snapshot coordinate, never the git dispatch baseline.
    const snapshotBase = this.#reads.snapshotNameOf(frame);
    const touched = await this.#touchedOf(frame, snapshotBase);
    const evidence = Lifecycle.#owesEvidence(frame) ? this.#reads.evidence(frame) : null;
    // The completion facts are assembled ONCE too: the criterion judges them and the capsule's
    // fix counts read the SAME pair back, so a row the round was never judged on is not
    // counted on the summary line either.
    const facts = await this.#completionFactsOf(frame, carried, dispatch.base, evidence);
    // THE ROUND'S ENDING IS COMPOSED ONCE, BEFORE THE ENTRIES THAT QUOTE IT. The log's tail is
    // read here and nowhere else, and both hard entries that speak about how the round stopped
    // take their message from THIS value — the same one the record writes — so a record and its
    // capsule can never explain one ending two ways.
    const end: RoundEnd = {
      cause: Lifecycle.#stopWordOf(dispatch),
      logPath: dispatch.log,
      logTail: this.#reads.logTailOf(dispatch.log),
    };
    // The growth cell is measured ONCE, from this round's snapshot, and written only when a
    // range was actually read: `absent` and `unreadable` leave the key out rather than landing a
    // `+0/−0` that would read as "measured, nothing changed".
    const growth = await this.#reads.docGrowthOf(frame, snapshotBase);
    // The round's two SILENCES, judged here because this is the one place the round's own
    // ending, its growth and its disposition table are all in hand. ONE read feeds both the
    // summary row and the fingerprint, so the row a reader sees and the fact the judgment
    // reads cannot disagree about `fixed N`.
    const counts = Lifecycle.#fixCountsOf(frame, facts);
    const committedWithoutReport = Lifecycle.committedWithoutReportOf({
      type: frame.type,
      end,
      growth,
      counts,
      // The tree-side operand is the COMMIT COUNT since the group's recorded baseline — the
      // group's first recorded `dispatchBase`, never this dispatch's HEAD: "the round's commits"
      // and "the commits since a HEAD this round just measured" are two different facts, and the
      // completion bundle already measured the former (`#completionFactsOf` reads the same
      // `commits(groupBase)`). A document line reads NO commit coordinate at all (its two shapes
      // read the document's own text movement), so `groupBase` is not even read there. A group
      // that recorded no baseline answers `null` and therefore ZERO — an unmeasured range is not
      // a commit.
      groupCommits: TargetFaces.isDocShape(frame.type)
        ? 0
        : Lifecycle.#groupCommitsOf(this.#reads.groupBase(frame), facts),
    });
    // The frozen blocks' OUTPUT CHECK — the judgment face of `plan-freeze`. It runs here
    // because this is where the round's own bytes exist; the declaration face could not judge
    // them (the round's edit did not exist at dispatch time).
    const frozen = await this.#frozenViolationsOf(frame, snapshotBase, dispatch.frozen);
    const violations = [
      ...this.#violationsOf(carried, dispatch.findings, end),
      ...this.#dispatchViolationsOf(end),
      ...this.#completionOf(frame, facts),
      ...Lifecycle.#evidenceOf(evidence),
      ...Lifecycle.#writeBackOf(touched),
      ...frozen,
      ...Lifecycle.#committedWithoutReportViolation(committedWithoutReport),
    ];
    const round = this.#ledger.recordRound(frame.key, {
      op: Lifecycle.opOf(frame.phase),
      cycle: frame.round,
      attempt: frame.attempt,
      // The dispatch baseline belongs to the RECORD, not to a local: it is the group baseline
      // the completion judgment reads back on every later round of this line.
      dispatchBase: dispatch.base,
      // The round's OWN ending: the word it stopped under, the coordinate of its log and the
      // tail that one read answered. Three cells, one key — a "how did it end" a reader can
      // read instead of infer, and an absent key when the record predates this column.
      end,
      ...(growth.kind === "range"
        ? { docGrowth: { added: growth.added, removed: growth.removed } }
        : {}),
      verdict: {
        treeClean: true,
        targetAction: !violations.some((violation) => violation.grade === "hard"),
      },
      violations,
    });
    const route = this.#routes.routeOf(
      this.#roundFactsOf(frame, carried, this.#readyBatchOf(frame)),
    );
    if (
      NextRoutes.routeClosed(route) &&
      round.verdict.targetAction &&
      TargetFaces.advancesBatch(frame.type)
    ) {
      this.#ledger.closeWave(frame.key, this.#reads.planTasks());
    }
    this.#bindReviewed(frame, landed, round.verdict.targetAction, touched);
    return {
      round,
      route,
      capsule: this.#capsuleOf(frame, carried, counts),
      face: this.#faceOf(frame, carried, round, committedWithoutReport),
    };
  }

  /** The capsule's own cells — the round's conclusion word, how it ended, the failure family's
   *  two outputs on a failed round, its carrier coordinate and the line's one hop. The word is
   *  the carrier's own (`BLOCKED` / `APPROVED` on a work round), else the judge carrier's
   *  findings rolled up by the dispatch segment's ONE conclusion; `end` is the record's own
   *  cell read at its one construction site; `stop` is the ledger's answer taken through the
   *  seam and supplied ONLY on the failure family; the hop is the injected pipeline assembly,
   *  and the FAILURE face carries none, because a capsule that ended a round prints no `next:`
   *  row (the route's absence is the crossing). The growth cell is carried over from the record
   *  UNJUDGED: the key's presence is the whole presence rule, and a face that re-decided it
   *  would be a second answer to one question. */
  #faceOf(
    frame: FrameFacts,
    carried: CarriedFacts,
    round: RoundRecord,
    committedWithoutReport: boolean,
  ): DispatchFace {
    // THE RECORD'S ENDING IS READ HERE, ONCE, AND ASSERTED AT THE SAME SITE. The face requires
    // the cell and the record leaves it optional, so this assertion is the WHOLE narrowing
    // between the two — no second read, no re-derivation, no default word for a record that
    // declares none.
    const end = round.end;
    if (end === undefined) throw new Error(RECORD_END_ABSENT);
    const status = Lifecycle.#conclusionOf(carried);
    // ONE predicate decides both failure-face cells: the stop cell is supplied iff the round
    // FAILED, never on the ledger's "a hard entry exists" reading — a `completed` round the
    // criterion refused is a succeeded round (its refusal rides `targetAction` and the board's
    // `died:` / `blocked:` rows), so its `reason:` row keeps the success family's two cells
    // instead of quoting the log's last free-text line as a conclusion.
    const failed = Lifecycle.failedOf({ status, end });
    const stop = failed ? this.#stopOf(round, end) : undefined;
    return {
      status,
      end,
      ...(stop === undefined ? {} : { stop }),
      handoff: this.#ledger.handoffOf?.(frame.key, round) ?? "",
      crashRecord: false,
      // The one-way rule: a failed round prints no `next:` row, so the hop cell is null here
      // and nowhere else — a null hop on a succeeded round is an UNWIRED read the surface
      // refuses by name.
      hop: failed ? null : (this.#reads.hopOf?.(frame) ?? null),
      doc: round.docGrowth,
      ...(committedWithoutReport ? { committedWithoutReport: true as const } : {}),
    };
  }

  /** The failure family's two cells, taken — never recomputed. The stop word comes from the
   *  seam that delegates to the ledger's ONE fallback rule, and the note is the very sentence
   *  the round's hard entry quoted. Called only for a round that FAILED (that predicate is the
   *  presence rule at the construction site), and every branch of it books a hard entry, so an
   *  empty answer is left unset rather than filled with a word nobody produced — this read
   *  never falls back to `end.cause` on its own account. */
  #stopOf(
    round: RoundRecord,
    end: RoundEnd,
  ): { readonly cause: StopWord; readonly note: string } | undefined {
    // This call site answers ONE word and reads no label: the capsule's `reason:` row prints
    // the cause alone, so the row cell stays empty rather than borrowing the board's. Only the
    // board's own call (`Run#boardOf`) supplies real labels — and an empty label prints on no
    // surface, because a cell only reaches one through that board call.
    const crash = this.#ledger.crashedOf?.([{ line: "", record: round }])[0];
    if (crash === undefined) return undefined;
    return { cause: crash.cause, note: this.#reads.endNoteOf(end) };
  }

  /** Whether one round FAILED — three facts, each with its own producer, and a legal round can
   *  reach this answer through any of them: the round's ending stopped somewhere other than
   *  `completed` (the record's own `end.cause`); its work carrier declared `BLOCKED`; or a
   *  judge carrier handed no conclusion over (`UNREAD`). Every other reading is a success.
   *
   *  Read off the round's own two cells, never off the word table's `failureStatuses`: that row
   *  set answers which cells a status LINE prints, so a round judged by it is judged by the
   *  shape of its own line — `UNREAD` renders the success pair and would print as one. Both
   *  faces that carry the round's exit (this one, which nulls the hop, and
   *  `surface/index.ts#reportCapsule`, which picks the bytes and the code) read THIS answer, so
   *  no round can be one face's success and the other's failure. */
  static failedOf(face: Pick<DispatchFace, "status" | "end">): boolean {
    return face.end.cause !== "completed" || face.status === "BLOCKED" || face.status === "UNREAD";
  }

  /** The round's conclusion word. The work carrier DECLARES it (`BLOCKED` withholds the
   *  round's target action); a judge carrier declares findings instead, so the word is their
   *  roll-up — the two planes' ONE source, never a second judgment. A judge carrier that
   *  declared no findings slot handed nothing over to roll up, and that fact reaches this read
   *  as the absence of the conclusion cell: `UNREAD`, checked as `concluded === false` and
   *  never against a plane (the work read face sets no such cell, so the condition cannot fire
   *  on a work round). */
  static #conclusionOf(carried: CarriedFacts): DispatchFace["status"] {
    if (carried.status === "BLOCKED") return "BLOCKED";
    if (carried.concluded === false) return "UNREAD";
    return Handoff.conclusionOf(carried.findings ?? []);
  }

  /** The round's own-bytes fact, measured only where a binding could read it: an implement
   *  round binds nothing, so it is not measured and books nothing. */
  async #touchedOf(frame: FrameFacts, base: string | null): Promise<boolean | null | undefined> {
    if (Lifecycle.opOf(frame.phase) === "implement") return undefined;
    return this.#reads.touchedDoc(frame, base);
  }

  /** Bind the digest this round reviewed to its OWN line — the one written fact a drift
   *  reopen reads back. Each line kind has ONE cell: a document line records `doc_hash`, a
   *  wave line records the task-only `brief` projection that landed for that dispatch, and no
   *  line writes both.
   *
   *  A `review` / `branch-review` binds the digest it JUDGED, and only on a COMPLETED round: an
   *  incomplete review handed over no conclusion, so it reviewed nothing. A `fix` is in the set
   *  because it EDITS the input it judges — without its own binding a completed fix would leave
   *  the pre-fix revision on record and its own bytes would read as an out-of-round drift the
   *  moment it closed its line — so it binds the digest it PRODUCED, on TWO states: the round
   *  completed, or (the state this method's `fix` arm was narrowed to cover) the round's OWN
   *  commits touched the document it judged even though it completed nothing. The second state
   *  is the same fact from the other side: the round's bytes are on disk, and leaving the
   *  pre-fix digest behind makes the next dispatch answer `doc-drift` for an edit this very
   *  round made — a loop no reader can close, because the round it blames is over. What it
   *  never covers is a `fix` whose commits touched NOTHING of that input: a fix that edited
   *  nothing produced no digest, and binding the current bytes anyway would record an
   *  out-of-round movement as reviewed and close a line no round has read. An UNMEASURABLE
   *  range is not that case: nothing was measured, so the current bytes are bound and the
   *  round has booked `WRITE_BACK_UNMEASURED`. `implement` binds nothing on any state — it judges no input, so
   *  `#touchedOf` does not even measure one. Only a review OPENS a batch: a fix moves the
   *  recorded digest and leaves the line's review-batch counter alone. */
  #bindReviewed(
    frame: FrameFacts,
    landed: LandedBrief,
    completed: boolean,
    touched: boolean | null | undefined,
  ): void {
    const op = Lifecycle.opOf(frame.phase);
    if (op === "implement") return;
    // The `fix` arm's second state — see the docstring. Everything else binds on completion
    // alone, which is the ONE predicate this method's two states share.
    if (!completed && op !== "fix") return;
    if (op === "fix" && touched === false) return;
    if (TargetFaces.advancesBatch(frame.type)) {
      // The cell's coordinate layer is the PLAN the task-only brief renders from — the layer
      // every cell the shipped engine wrote holds (its writer booked the plan path, and its
      // comparator reads that layer as the identity's first). The landed brief's own
      // coordinate names ONE dispatch's carrier (`tasks-18-brief.md`), so persisting it would
      // leave the column with two meanings and leave `sameAs` unable to recognise the same
      // brief across engines. Only present facts land: no plan, no binding.
      if (landed.reviewed === undefined || frame.planPath === null) return;
      this.#ledger.recordReviewed(
        frame.key,
        ReviewedIdentity.record("brief", frame.planPath, landed.reviewed),
      );
      return;
    }
    const text = frame.doc === null ? null : this.#reads.docText(frame);
    if (frame.doc === null || text === null) return;
    // The bound digest is the document's reviewed BODY — the projection that strips the
    // front-matter head and the `## Change history` register, which is the slice `LinePhase`'s
    // drift read compares and the slice every consumer workspace's cell was digested from. A
    // raw binding would leave a line reopening on the next registration write. The coordinate
    // handed over beside it is the document's PATH, never the line's word: the cell's first
    // layer is the path on the one repo-relative basis (every cell the shipped engine wrote
    // holds one), so a word there would make one column carry two meanings.
    const body = docBodyOf(text);
    if (op === "fix") this.#ledger.recordReviewedDoc(frame.key, frame.doc, body);
    else this.#ledger.recordDocReview(frame.key, frame.doc, body);
  }

  /** The ready batch a closure reads — the plan's next open wave once THIS round's wave is
   *  done: the wave gate's OWN frontier derivation over the closure set plus this round's
   *  tasks (no second decomposition, no second sort). Empty off the batch faces, where the
   *  closure answers `done` because no batch continues the run. */
  #readyBatchOf(frame: FrameFacts): readonly number[] {
    if (!TargetFaces.advancesBatch(frame.type) || frame.graph === null) return [];
    const closed = new Set(this.#waveInput(frame).closed);
    for (const task of frame.tasks) closed.add(task);
    return this.#waveGate.derivedWave(frame.graph, closed);
  }

  /** The capsule's summary fact of ONE round — the ONE composition of the downgrade note, and the
   *  ONE derivation of the fix round's counts. A judge round feeds the two partitions of the
   *  carrier's findings (each read from the dispatch segment's own judgment) to the criterion
   *  slice's `regradeNote`, and an absent note leaves the cell out entirely; a fix round hands
   *  over the two counts of the SAME table-and-request pair its criterion judged, and the words
   *  stay on the render face. The two cells never cross: a work round composes no note, a judge
   *  round counts no disposition. */
  #capsuleOf(
    frame: FrameFacts,
    carried: CarriedFacts,
    counts: FixSummary | undefined,
  ): CapsuleFacts {
    if (frame.phase === "fix") return counts === undefined ? {} : { dispositionCounts: counts };
    if (frame.phase !== "review" && frame.phase !== "branch-review") return {};
    const current = carried.findings ?? [];
    const prior = this.#reads.priorFindings(frame);
    const owing = Handoff.downgrades(prior, current).length;
    const note = regradeNote(owing, Handoff.regradeReasons(prior, current), this.#translate);
    return note === undefined ? {} : { summary: note };
  }

  /** The fix round's two disposition counts — the ONE derivation, from the same
   *  table-and-request pair its criterion judged, so the summary row the reader sees and the
   *  fingerprint `committedWithoutReportOf` reads are the same numbers. `undefined` when the
   *  round is not a fix round, or when its carrier declared no disposition row at all: a round
   *  that answered nothing contributes no summary (`fixed 0 · rejected 0` would announce a table
   *  that is not there), and the fingerprint reads that absence as "no report", not as zero. */
  static #fixCountsOf(frame: FrameFacts, facts: CompletionFacts): FixSummary | undefined {
    if (frame.phase !== "fix") return undefined;
    const dispositions = facts.dispositions ?? {};
    if (Object.keys(dispositions).length === 0) return undefined;
    return DispositionsCriterion.summaryOf(dispositions, facts.requested ?? []);
  }

  /** The round's commit count since its group's RECORDED baseline. Two facts answer zero — a
   *  group that recorded no baseline (a group's first dispatch, whose own record is the one
   *  about to be written) and an unmeasured commit count (the document line reads none) — and
   *  neither is a commit: the round-state row is not printed on a measurement nobody took. */
  static #groupCommitsOf(recordedBase: string | null, facts: CompletionFacts): number {
    return recordedBase === null || facts.commits === null ? 0 : facts.commits;
  }

  /**
   * The round-state fact `round: committed without a report` prints — TWO trigger shapes, judged
   * apart because they state two different silences:
   *
   *   ① the round's log tail was READ and held no line (an empty output) while the tree carries
   *     work since the group's recorded baseline — the tree-side operand is the DOCUMENT's own
   *     text movement on a document line, and the group's commit count on every other line (a
   *     wave round's plan is judged by its commits; a document's completion is never a commit
   *     judgment);
   *   ② a DOCUMENT line's round reported `fixed N > 0` beside a measured `doc: +0/−0` — the
   *     fingerprint of a report that disagrees with the document it claims to have changed.
   *
   * Both document-line shapes read ONE base: the document's own text movement. Shape ②'s
   * applicability is the LINE, read off the cheap shape rather than off the bytes: an
   * implementation round's document face is read-only, so its `doc:` cell names a plan it never
   * wrote and the byte pair is the NORM there — it carries no difference and triggers nothing.
   *
   * Neither "could not read" state is a trigger: an unreadable tail is not an empty one, an
   * unmeasured growth (`absent` / `unreadable`) is not a moved or unmoved document, and a
   * baseline the group never recorded (or a repository that cannot be read) answers zero
   * commits. A measured `doc:` cell is required for both document-line shapes — the absence of
   * the measurement is not a zero change.
   */
  static committedWithoutReportOf(input: {
    readonly type: TargetType;
    readonly end: RoundEnd;
    readonly growth: DocGrowthRead;
    readonly counts: FixSummary | undefined;
    readonly groupCommits: number;
  }): boolean {
    const emptyOutput = input.end.logTail.kind === "tail" && input.end.logTail.lines.length === 0;
    if (!TargetFaces.isDocShape(input.type)) {
      return emptyOutput && input.groupCommits > 0;
    }
    if (input.growth.kind !== "range") return false;
    const moved = input.growth.added > 0 || input.growth.removed > 0;
    if (emptyOutput && moved) return true;
    return !moved && (input.counts?.fixed ?? 0) > 0;
  }

  /** The round-state hard entry — the SAME fact the capsule row prints, booked so the round does
   *  not close as a success: `targetAction` follows the hard entries, exactly as it does for the
   *  criterion's own refusals. The message explains the fact; the row's bytes are the render
   *  face's, and neither composes the other. */
  static #committedWithoutReportViolation(committed: boolean): readonly RoundViolation[] {
    if (!committed) return [];
    return [{ grade: "hard", cause: CONTRACT_VIOLATION, message: COMMITTED_WITHOUT_REPORT_NOTE }];
  }

  /** The APPROVED gate's document findings as round findings — the baseline observation a
   *  round carries. The two severities are different vocabularies (`block` / `warn` versus
   *  `blocker` / `warn` / `nit`), so the fold happens here and nowhere else. */
  static #baselineOf(findings: readonly Finding[]): readonly RoundFinding[] {
    return findings.map((finding) => ({
      severity: finding.severity === "block" ? ("blocker" as const) : ("warn" as const),
      summary: finding.message,
    }));
  }

  /** The round's graded violations: a breaching carrier is the hard one, and every BLOCK
   *  finding the APPROVED gate already reported is a SOFT baseline observation (the round
   *  owns only what it added). A judge round's findings never become violations here — its
   *  conclusion is the carrier's own. The `round-blocked` message is NOT this method's own
   *  sentence: it is the round's ending read once, so the record and the capsule print one
   *  string (an instance member because that read is). */
  #violationsOf(
    carried: CarriedFacts,
    gateFindings: readonly RoundFinding[],
    end: RoundEnd,
  ): readonly RoundViolation[] {
    const violations: RoundViolation[] = [];
    for (const finding of gateFindings) {
      violations.push({ grade: "soft", cause: "doc-contract", message: finding.summary ?? "" });
    }
    if (carried.status === "BLOCKED") {
      violations.push({
        grade: "hard",
        cause: "round-blocked",
        message: this.#reads.endNoteOf(end),
      });
    }
    return violations;
  }

  /** The round's stop word — the ONE derivation, over the dispatch's own two cells. Four
   *  branches cover every `(code, termination)` pair: a termination cause claims the word first
   *  (the engine ended the round); then a child that never spawned; then a non-zero exit; and
   *  only a round that exited 0 with no termination cause is `completed`. Nothing else can be
   *  the fifth answer, which is why no arm falls through. */
  static #stopWordOf(dispatch: {
    readonly code: number | null;
    readonly termination: TerminationCause | null;
  }): EndedCause {
    if (dispatch.termination !== null) return dispatch.termination;
    if (dispatch.code === null) return "spawn-failure";
    return dispatch.code !== 0 ? "child-exit" : "completed";
  }

  /** The dispatch's own hard fact: the round's stop word, ONE graded entry — a round whose
   *  child exited non-zero once carried `child-exit` here whatever else happened, and the
   *  `code === null` branch spelled `child-exit` where the word is `spawn-failure`. The word is
   *  the record's own (`end.cause`), so the ledger's `end.cause` and this violation can never
   *  name two ends, and a pair of conditions landing on the same word books one entry, not
   *  two. Its message is the round's ending read once (`endNoteOf`), the same bytes the
   *  `round-blocked` entry and the capsule's `reason:` cell carry. A round that ran to the end
   *  books nothing. */
  #dispatchViolationsOf(end: RoundEnd): readonly RoundViolation[] {
    if (end.cause === "completed") return [];
    return [{ grade: "hard", cause: end.cause, message: this.#reads.endNoteOf(end) }];
  }

  /** The round's completion judgment — the frame's OWN verb, judged by that verb's criterion
   *  in `docs/judging/completion.ts` over the facts this segment assembles. A callback answers
   *  at most one refusal plus the soft observations, and the refusal is the hard entry that
   *  withholds the booking's `targetAction`: a review round that persisted no judge carrier and
   *  an implement round that committed nothing are refused here, never completed by omission. */
  #completionOf(frame: FrameFacts, facts: CompletionFacts): readonly RoundViolation[] {
    const verdict = CompletionCriteria.judge(Lifecycle.opOf(frame.phase), facts, this.#translate);
    if (verdict.kind === "violation") {
      return [{ grade: "hard", cause: CONTRACT_VIOLATION, message: verdict.message }];
    }
    return verdict.observations.map((observation) => ({
      grade: "soft" as const,
      cause: CONTRACT_VIOLATION,
      message: observation.message,
    }));
  }

  /** The facts the round's criterion reads — assembled HERE, the one place that holds the
   *  ledger, the carrier read and the git read. The verb-specific cells are filled for the
   *  verb that reads them: an implement round's commit and wave cells, a judge round's carrier
   *  findings, a fix round's disposition table and the request it must cover. */
  async #completionFactsOf(
    frame: FrameFacts,
    carried: CarriedFacts,
    base: string | null,
    evidence: EvidenceFile | null,
  ): Promise<CompletionFacts> {
    // A DOCUMENT line reads NO commit coordinate: its completion is not a commit judgment, so
    // `groupBase` stays null and `commits` stays null without asking the reads for either.
    const docShape = TargetFaces.isDocShape(frame.type);
    // ONE baseline for the whole bundle: the group's RECORDED baseline, else the HEAD this
    // dispatch just measured and the booking is about to write — a group's first round has no
    // record yet, and without the fallback every group would refuse on a baseline it never
    // lacked.
    const groupBase = docShape ? null : (this.#reads.groupBase(frame) ?? base);
    const facts: CompletionFacts = {
      // A group that measured no baseline counts nothing: the criterion refuses on `groupBase`
      // first (counting needs a HEAD to count from), and a document line never reads a commit.
      commits: groupBase === null ? null : await this.#reads.commits(groupBase),
      groupBase,
      carrierWritten: carried.status !== null || carried.findings !== null,
      // The judge plane's ONE conclusion cell, beside the carrier's presence: a parsed judge
      // carrier that declared no conclusion slot hands nothing over, and `false` is the only
      // answer the criterion needs. Absent on the work read face, so this read never asks a
      // plane — and ABSENT reads as declared (`#conclusionOf`'s optimistic default for the same
      // cell), so one carrier cannot hand two conclusions to two readers. `docs/` still imports
      // nothing from `run/`.
      concluded: carried.concluded !== false,
      findings: carried.findings,
      waveTasks: frame.tasks,
      // The empty-`Files` cell is the PLAN's own declaration, read once at the frame assembly
      // (`FrameScene#emptyFileTasks`) and carried here: a wave whose every member declares no
      // file change IS the verification shape, so that shape stays reachable instead of reading
      // every such wave as "committed nothing".
      emptyFileTasks: frame.emptyFileTasks,
      // The evidence gate's OWN result, from the ONE read the booking performed: a face that
      // owes no evidence file has nothing to gate, and a file that is missing, malformed or
      // off-contract is NOT green — the same value also booked its hard entry, so the refusal
      // and this cell can never disagree about one file.
      evidenceOk: evidence === null || evidence.read.kind === "ok",
    };
    if (Lifecycle.opOf(frame.phase) !== "fix") return facts;
    const requesting = this.#reads.requesting(frame);
    const dispositions = carried.dispositions ?? null;
    return {
      ...facts,
      dispositions,
      requested: requesting.findings,
      matchedBySummary: Lifecycle.#pairedBySummary(requesting.findings, dispositions),
    };
  }

  /** The evidence gate's graded entry — the SAME read the criterion's `evidenceOk` cell
   *  consumed, mapped through the contract's own refusal builder so the bytes stay one
   *  spelling. A face that owes no evidence file books nothing. */
  static #evidenceOf(evidence: EvidenceFile | null): readonly RoundViolation[] {
    if (evidence === null) return [];
    const violation = Handoff.evidenceViolationOf(evidence.read, evidence.target);
    return violation === null ? [] : [violation];
  }

  /** Whether this round's face owes a test-evidence file: a WORK round (implement · fix) on a
   *  non-document target. Both cells come from a declaration — the verb's carrier plane and the
   *  target row's audit face — so no branch here re-spells the verb or the type. */
  static #owesEvidence(frame: FrameFacts): boolean {
    return (
      Handoff.planeOf(Lifecycle.opOf(frame.phase)) === "work" && !TargetFaces.isDocShape(frame.type)
    );
  }

  /** The write-back blindness as a graded entry — SOFT, because the round still concluded: it
   *  binds the current bytes and states why it could not measure its own movement. */
  static #writeBackOf(touched: boolean | null | undefined): readonly RoundViolation[] {
    if (touched !== null) return [];
    return [{ grade: "soft", cause: CONTRACT_VIOLATION, message: WRITE_BACK_UNMEASURED }];
  }

  /** The frozen blocks the gate DECLARED — read back off the `plan-freeze` checked row, the
   *  ONE derivation both faces share. A face that printed no block (the row's bare-name
   *  reading, i.e. a target document that declares no frozen `### Task` block) judges none —
   *  the declaration is the only input, so the narrowing is unconditional and no round can
   *  widen it. A ruling that re-scopes a closed task is the orchestrator's own edit and never
   *  travels through a round, which is why it has no signal here. */
  static #frozenBlocksOf(checked: readonly CheckedRow[]): readonly number[] {
    const row = checked.find(
      (candidate) => candidate.row === PLAN_FREEZE_ROW && candidate.reading.kind === "plan-freeze",
    );
    return row === undefined || row.reading.kind !== "plan-freeze" ? [] : [...row.reading.blocks];
  }

  /** The frozen blocks' OUTPUT CHECK — every block the `capability:` sentence named must keep
   *  its own bytes between the dispatch baseline and the round's end, its heading line through
   *  its last line. Line numbers never enter the comparison (a block that moved down the
   *  document is unchanged), while a deletion, a rewrite or an in-range insertion anywhere in
   *  the slice books a HARD `contract-violation` that names the block. A range that could not
   *  be read books its own HARD entry: an unmeasured freeze is not a passed one, so `unreadable`
   *  and `absent` never fold into "no violation". */
  async #frozenViolationsOf(
    frame: FrameFacts,
    base: string | null,
    blocks: readonly number[],
  ): Promise<readonly RoundViolation[]> {
    if (frame.type !== "plan" || blocks.length === 0) return [];
    const revisions = await this.#reads.docRevisionsOf(frame, base);
    if (revisions.kind !== "revisions") {
      return [{ grade: "hard", cause: CONTRACT_VIOLATION, message: FREEZE_UNMEASURED }];
    }
    const before = TaskBlocks.parse(revisions.base);
    const after = TaskBlocks.parse(revisions.head);
    const violations: RoundViolation[] = [];
    for (const id of blocks) {
      if (Lifecycle.#sameFace(before.frozenFaceOf(id), after.frozenFaceOf(id))) continue;
      violations.push({
        grade: "hard",
        cause: CONTRACT_VIOLATION,
        message: `task ${id} is frozen — its block's bytes may not change after its task set closed (the difference belongs in the phase record, never in the plan)`,
      });
    }
    return violations;
  }

  /** Whether two frozen faces are the SAME bytes — the block's whole byte slice, compared
   *  verbatim. The block's line range is its own fact and never a comparison cell: a block whose
   *  coordinates shift because a line was inserted above it is unchanged. */
  static #sameFace(left: FrozenFace, right: FrozenFace): boolean {
    if (left.kind !== right.kind) return false;
    if (left.kind === "absent" || right.kind === "absent") return true;
    return JSON.stringify(left.bytes) === JSON.stringify(right.bytes);
  }

  /** Whether the round paired at least one requested finding by its summary rather than by its
   *  ordinal in the requesting carrier — a bookkeeping fact about the table's spelling, never a
   *  gate. Read through the criterion's own pairing predicate, so this observation and the
   *  coverage judgment can never disagree about which key a row sits under. */
  static #pairedBySummary(
    requested: readonly RoundFinding[],
    dispositions: Readonly<Record<string, FixDisposition>> | null,
  ): boolean {
    const keys = Object.keys(dispositions ?? {});
    return requested.some(
      (finding, index) => DispositionsCriterion.pairOf(index, finding, keys) === "summary",
    );
  }

  /** The round facts the count table reads. */
  #roundFactsOf(
    frame: FrameFacts,
    carried: CarriedFacts,
    readyBatch: readonly number[],
  ): RoundFacts {
    return {
      phase: frame.phase,
      status: carried.status,
      findings: this.#judgedFindingsOf(frame, carried),
      readyBatch,
      ...(carried.requesting === undefined ? {} : { requesting: carried.requesting }),
    };
  }

  /** The findings the count table judges: a judge round's own carrier, or — on the FIX face —
   *  the SOURCE review's input findings (C5-1). A work carrier declares no `findings` slot, so
   *  reading the fix carrier's own field would judge an empty set and close a line whose
   *  blockers were never re-reviewed. */
  #judgedFindingsOf(frame: FrameFacts, carried: CarriedFacts): readonly RoundFinding[] | null {
    if (frame.phase !== "fix") return carried.findings;
    return this.#reads.requesting(frame).findings;
  }

  /** The wave gate's verb of one frame — the branch face's review rides `review`. */
  static #waveVerbOf(frame: FrameFacts): "implement" | "review" | "fix" {
    // The COMMAND the caller typed, never the line's derived phase: a request that asked for
    // `implement` on a line already at review is exactly what the `wrong-phase` row exists to
    // refuse, and reading the phase here would make the request agree with itself.
    if (frame.command === "implement" || frame.command === "review" || frame.command === "fix") {
      return frame.command;
    }
    return "review";
  }

  /** The ledger op one phase word books under — the ONE fold, so a reader stating what a
   *  round would record reads it here instead of re-deriving it. */
  static opOf(phase: RoundPhase): "implement" | "review" | "fix" {
    return phase === "branch-review" ? "review" : phase;
  }

  /** A refused dispatch: the in-flight gate's refusal is a HOLD (the record's own state),
   *  every other row is a BLOCK. Both carry the same read-only `checked` rows — the same
   *  derivation an approved dispatch carries. */
  static #refused(verdict: PreFlightVerdict, holding: InFlightState): AdvanceOutcome {
    if (verdict.gate === "in-flight")
      return { kind: "held", state: holding, checked: verdict.checked };
    return { kind: "blocked", leg: "structure", verdict, checked: verdict.checked };
  }
}

/** The landing's failure arm — named so `#land`'s signature says which value it may answer. */
type AdvanceOutcomeFail = { readonly kind: "write-failure"; readonly target: string };
