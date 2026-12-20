// packages/cdd-engine/src/run/index.ts
// `run/` — one phase's run, and its entry.
//
// INVARIANT (the slice's one sentence, from the phase spec): facts first, and every
// advance is derived from them — what the ledger records is the only thing `next:` can be,
// and at any instant the tree holds at most one round in flight and at most one refusal.
//
// Four segments carry that invariant, each with its own:
//   ledger/   — the facts and the identity: a round's coordinate, the wave lines, the
//               document review lines, the branch line, the digest a round reviewed, the
//               artifact identities. Its sentence: one fact, one home — one record written
//               from one place.
//   gate/     — refusal and authorization: the one closed gate row set (the structural
//               legs and the pre-dispatch stations), the tree-level refusal fact with
//               its two expiry triggers, and the takeover's three legs. Its sentence: a
//               refusal is a fact about the TREE, never about a round, and at most one
//               stands at a time.
//   dispatch/ — the child: the dispatch's input contract and its pre-frame value
//               assembly, the handoff contract and its read-back, the liveness judge, the
//               budget and the three termination causes, and the tree's in-flight record
//               (zero records before the child exists; no residue after). Its sentence:
//               the engine authorises and attributes, it never signals.
//   advance/  — the frontier and `next:`: the pipeline and wave frontiers, the closure
//               judgment, the `next:` / `reason:` assembly (the frontier is the ledger's
//               projection, never a second judgment). Lands in a later wave.
//
// `run/index.ts` is the slice's ONE entrance. It exposes the fact layer's READ face, the
// gate the round machinery consults before a child exists, and the dispatch segment's
// faces (the child, the value assembly, the handoff and the in-flight record); the round
// verbs and the frontier arrive with `advance/`. The class knows no path spelling (`env/`),
// no markdown (`docs/`) and no byte (`surface/`): the gate, the refusal record, the lock and
// the in-flight record arrive CONSTRUCTED by the composition root, so this file composes
// nothing and spells nothing. Three dependencies are the narrow exceptions that keep a fact
// value factual: `env/`'s `RepoPath` brand, the criteria slice's ONE downgrade-note composer
// (the same one the capsule's summary line calls — a board token that re-composed it would be
// the second home), and the `Handoff` findings projection (the round read-back's own). The
// board's own value assembly lives here too: it turns the ledger's reads into the cells a
// render face connects, and it reaches a document's declared facts, a charter's phase
// documents, its registration table and the document index's completeness through the
// INJECTED `BoardReads` seam, never by reading a file itself. Two facts pair a phase document
// with a registration row — the row's `#` cell and the slug's ordinal — and the ordinal is the
// ONLY key: a cell's file name feeds the `missing` reading and never a pairing.

import type { Translate } from "../docs/index.ts";
import { regradeNote, reviewKindOf } from "../docs/judging/criteria.ts";
import type { RepoPath } from "../env/paths/root.ts";
import type { LineRowRefusal } from "./advance/drift-station.ts";
import type {
  BoardMiss,
  DocFacts,
  Frame,
  FrameFacts,
  FrameRequest,
  FrameScene,
  ReadFailure,
  Usage,
} from "./advance/frame.ts";
import { type AdvanceOutcome, Lifecycle, type LifecycleReads } from "./advance/lifecycle.ts";
import type { LinePhase, LineState } from "./advance/line-phase.ts";
import type { NextHop } from "./advance/next.ts";
import type { Pipeline } from "./advance/pipeline.ts";
import { frozenHopOf, frozenSetOf } from "./advance/reads.ts";
import { TargetFaces, type TargetType } from "./advance/target-faces.ts";
import type { WaveBoard, WaveVerdict } from "./advance/wave.ts";
import type { Child } from "./dispatch/child.ts";
import { Handoff, type RoundFinding } from "./dispatch/handoff.ts";
import type { InFlight, InFlightState } from "./dispatch/inflight.ts";
import type { CheckedRow, PreFlight, PreFlightVerdict } from "./gate/preflight.ts";
import type { Refusal, RefusalState } from "./gate/refusal.ts";
import { Artifacts } from "./ledger/artifacts.ts";
import { CarrierLine } from "./ledger/carrier-line.ts";
import { RoundIdentity } from "./ledger/identity.ts";
import type { ArtifactObservation, RoundRecordInit, RoundWrite } from "./ledger/ledger.ts";
import {
  type BranchLine,
  type CrashedRound,
  type DocLine,
  Ledger,
  type LedgerDocument,
  type LedgerOptions,
  type NodeRound,
  type RoundFamily,
  type RoundRecord,
  type WaveLine,
} from "./ledger/ledger.ts";
import type { Drift, ReviewedIdentity } from "./ledger/reviewed.ts";

export {
  type BoardMiss,
  type DocFacts,
  Frame,
  type FrameFacts,
  type FrameLines,
  type FrameOptions,
  type FrameOutcome,
  type FrameReads,
  type FrameRequest,
  type FrameScene,
  type ReadFailure,
  type Usage,
  type UsageReason,
  type WorkVerb,
} from "./advance/frame.ts";
export {
  type AdvanceOutcome,
  type BriefLanding,
  type CapsuleFacts,
  Lifecycle,
  type LifecycleLedger,
  type LifecycleOptions,
  type LifecycleReads,
  type StepResult,
} from "./advance/lifecycle.ts";
export {
  type CarriedFacts,
  type CarriedRead,
  type DocumentText,
  type LineIdentity,
  LinePhase,
  type LinePhaseOptions,
  type LineReads,
  type LineState,
} from "./advance/line-phase.ts";
export type { PipelineFaceState, PipelineVerdict } from "./advance/next.ts";
export {
  DISPATCH_REASON,
  type DispatchReason,
  type DispatchReasonLeg,
  type DispatchReasonRow,
  type DocClassVerdict,
  type Hop,
  type HopInput,
  NEXT_HOP_REASON,
  type NextHop,
  NextRoutes,
  type PhaseFaceKey,
  PIPELINE_FACES,
  PIPELINE_NEXT,
  type PipelineEntry,
  type PipelineKey,
  type RoundFacts,
  type Route,
  type RouteHop,
  WAVE_GATE_REASON,
  type WaveGateReason,
} from "./advance/next.ts";
export {
  type DocClassRead,
  Pipeline,
  type PipelineInput,
  type PipelineOptions,
} from "./advance/pipeline.ts";
export {
  type AuditFace,
  type ReviewLead,
  type RouteTarget,
  TARGET_FACES,
  type TargetFace,
  TargetFaces,
} from "./advance/target-faces.ts";
export {
  WaveGate,
  type WaveInput,
  type WavePhaseRow,
  type WaveVerb,
  type WaveVerdict,
} from "./advance/wave.ts";
export {
  BUDGET,
  Child,
  type ChildOptions,
  type DispatchFrame,
  type DispatchLog,
  type DispatchOutcome,
  type DispatchPromptRecord,
  ROUND_PHASES,
  type RoundPhase,
  type TerminationCause,
} from "./dispatch/child.ts";
export {
  CONTRACT_VIOLATION,
  HANDOFF_KEYS,
  Handoff,
  type HandoffConclusion,
  type HandoffKey,
  type HandoffPlane,
  type HandoffRead,
  type JudgedRecord,
  PLANE_REQUIRED,
  PLANE_SLOTS,
  type RoundFinding,
  type RoundSeverity,
  WORK_STATUSES,
} from "./dispatch/handoff.ts";
export {
  type AcquireOutcome,
  InFlight,
  type InFlightBody,
  type InFlightOptions,
  type InFlightRecord,
  type InFlightState,
  type LivenessRead,
  type Occupancy,
  type StartRead,
  TARGET_FACTS,
  type TargetFact,
} from "./dispatch/inflight.ts";
export {
  CpuAdvance,
  LIVENESS_READS,
  LIVENESS_SIGNALS,
  type LivenessContext,
  LivenessJudge,
  type LivenessLeg,
  type LivenessReads,
  type LivenessSignal,
  type LivenessSignalEntry,
  type LivenessVerdict,
  LogGrowth,
  type Sample,
  Sampler,
  type SignalReading,
  type TickReadings,
  Watch,
  type WatchOptions,
} from "./dispatch/liveness.ts";
export {
  type ArtifactSnapshot,
  type DispatchIdentity,
  type DispatchSceneFacts,
  DispatchValues,
} from "./dispatch/values.ts";
export type { Takeover, TakeoverAnswer } from "./gate/authority.ts";
export { Authority } from "./gate/authority.ts";
export {
  type CheckedReading,
  type CheckedRow,
  type DispatchRowReading,
  type DocJudgment,
  type InFlightReading,
  type InFlightWord,
  type PlanLedgerTarget,
  PRE_FLIGHT_GATE_NAMES,
  PRE_FLIGHT_REASONS,
  PreFlight,
  type PreFlightContext,
  type PreFlightGateName,
  type PreFlightOptions,
  type PreFlightReason,
  type PreFlightVerdict,
  ROW_STATIONS,
  type RowStation,
  type SkipReason,
  STRUCTURE_ROWS,
  type StructureRow,
  type TreeRead,
} from "./gate/preflight.ts";
export {
  Refusal,
  type RefusalBody,
  type RefusalFacts,
  type RefusalPublish,
  type RefusalState,
} from "./gate/refusal.ts";
export {
  PRUNE_BLOCKED_PRIORITY,
  PRUNE_BLOCKED_TOKENS,
  PRUNE_ENTRY_CLASSES,
  type PruneBlockedToken,
  type PruneEntry,
  type PruneEntryClass,
  type PruneEntryStatus,
  type PruneFace,
  PruneScan,
  type PruneScanOptions,
  WORKSPACE_BLOCKED_PRIORITY,
} from "./prune/scan.ts";
export type {
  ArtifactObservation,
  BranchLine,
  CrashedRound,
  DocLine,
  Drift,
  LedgerDocument,
  NodeRound,
  ReviewedIdentity,
  RoundFamily,
  RoundRecord,
  WaveLine,
};

/** The fact layer's READ half — what a renderer or a gate may ask. The write half
 *  (recording a round, closing a wave, recording a ruling) belongs to the round machinery
 *  that lands with the dispatch segment, so this type is the boundary that keeps a reader
 *  from writing. */
export type FactReads = Pick<
  Ledger,
  | "read"
  | "rounds"
  | "nodeRecordsOf"
  | "crashedOf"
  | "waveLines"
  | "docLines"
  | "branchLine"
  | "planTasksOf"
  | "reviewedOf"
  | "docHashOf"
  | "docDriftOf"
  | "carrierPathOf"
  | "observedArtifacts"
  | "orphanHandoffs"
>;

/** One round, as a board line's token reads it: the record's own identity and judgement plus
 *  the cells the table's columns read — the graded findings count, the blocking state, the
 *  blocking findings themselves, the downgrade note and the child's own notes. Every cell is a
 *  READ VALUE the ledger produced; the token's bytes belong to the render face. */
export interface BoardRound {
  readonly op: RoundRecord["op"];
  readonly cycle: number;
  readonly attempt: number;
  /** Whether the round completed its target action. */
  readonly passed: boolean;
  /** The graded findings the round's carrier carries (never its contract violations), or the
   *  fact that the carrier could not be read at all — two conclusions, two cells (`?` / `0`). */
  readonly findings: FindingCount;
  /** The blocking state of THIS round — the four branches of the `blockers` column, one per
   *  byte it can print for a round that exists. */
  readonly blockers: BlockerState;
  /** The blocking findings, projected in the carrier's own order, at most three — the
   *  continuation rows a `stuck:` line shows. */
  readonly blockerRows: readonly BlockerRow[];
  /** The downgrade note this round owes, composed by the criteria slice's ONE composer. */
  readonly regrade?: string;
  /** The child's own notes, as the carrier declared them. */
  readonly notes: readonly string[];
}

/** One findings count as a column reads it: a number the carrier states, or the fact that the
 *  carrier could not be read. `0` is the first shape's zero, never this second one. */
export type FindingCount =
  | { readonly kind: "count"; readonly n: number }
  | { readonly kind: "unreadable" };

/** One round's blocking state — four of the five bytes the `blockers` column can print (the
 *  fifth, `—`, belongs to a row with no round at all, so no round carries it). `count` holds
 *  only when the round really blocks, so its `n` is never below one. */
export type BlockerState =
  | { readonly kind: "count"; readonly n: number }
  | { readonly kind: "held" }
  | { readonly kind: "unreadable" }
  | { readonly kind: "clear" };

/** One blocking finding as a continuation row reads it — the carrier's own three cells, each
 *  omitted when the child wrote none. */
export interface BlockerRow {
  readonly section?: string;
  readonly line?: number;
  readonly summary?: string;
}

/** One document line's header facts — the cells the row prints beside its label. The
 *  document's own `status:` is NOT one of them: a document line prints what the register says
 *  (its version), never a second reading of 「where is it」 — that question belongs to the wave
 *  line's progress symbol and the branch line's closure. */
export interface BoardDoc {
  /** The document's name (its path's last segment). */
  readonly name: string;
  /** The document's version cell — the register's newest row, ordered numerically; the
   *  head's declared `version:` answers only when the register carries no version row, and
   *  the cell is null when neither does. Derived at read time, never a stored second copy. */
  readonly version: string | null;
  /** The declared `title:`, or null — the program board's phase annotation. */
  readonly title: string | null;
}

/** One program-board cell — a key word and that line's rounds. */
export interface BoardPhaseCell {
  /** The cell's key word (`spec` · `plan` · `branch`) — the line it summarises. */
  readonly key: "spec" | "plan" | "branch";
  readonly rounds: readonly BoardRound[];
}

/** One phase cell's reading — the three conclusions a charter registration cell holds, as a
 *  WORD: the document is registered Done, the step is not closed yet (`[Pending]`), or the
 *  cell could not be read. The glyphs these words print belong to the render face; this
 *  layer names the conclusion, never a byte.
 *
 *  Deliberate deviation from the plan's shorthand `✔` / `○` / `?`: `run/` spells no byte (see
 *  the file's header), and the three glyphs already have a home in the words layer. */
export type PhaseReading = "done" | "pending" | "unread";

/** One phase row's status cell — one reading array per document column, in the charter's own
 *  column order (`Design spec` first). Two columns, never one composed value: the row prints
 *  them side by side, and which of the two a reading belongs to is the charter's fact, not
 *  this layer's judgment. */
export interface BoardPhaseStatus {
  /** The `Design spec` column's readings, one per file name the cell writes. */
  readonly design: readonly PhaseReading[];
  /** The `Implementation plan` column's readings, one per file name the cell writes. */
  readonly plan: readonly PhaseReading[];
}

/** One registration row's document cell, already resolved by the document face: the readings
 *  the row prints (one per file name the cell writes, or one for a cell that writes none) and
 *  the file names it writes. Names are the `missing` reading's only input — they never pair a
 *  row with a document (the ordinal does that). */
export interface BoardCharterCell {
  readonly readings: readonly PhaseReading[];
  readonly files: readonly string[];
}

/** One charter registration row, as the phase table reads it — the `#` cell (the short name,
 *  never derived), its ordinal (the ONE pairing key) and the two document cells. */
export interface BoardCharterRow {
  /** The `#` cell (`P53`) — the short name the phase row prints. */
  readonly id: string;
  /** The row's ordinal, or null when the id carries no number. */
  readonly ordinal: readonly number[] | null;
  readonly design: BoardCharterCell;
  readonly plan: BoardCharterCell;
}

/** One indexed document, as the `missing` reading meets it: the coordinate the index carries
 *  and the phase ordinal its declared slug pairs a registration row by. The ordinal is the
 *  identity — a cell names a file, and whether that file is THIS row's document is a question
 *  about the ordinal, never about the file name. */
export interface BoardHit {
  readonly rel: RepoPath;
  readonly ordinal: readonly number[] | null;
}

/** The charter's registration read — the ONE seam cell this wave adds. Invariant: every
 *  absence the board reports is judged over the TWO preconditions carried here, never over a
 *  row set alone — a table that did not read and an index that discarded a candidate both
 *  answer "undecided", and undecided is not "absent". */
export interface BoardCharterReads {
  /** The `## Phase inventory` rows, in registration order. */
  readonly rows: readonly BoardCharterRow[];
  /** Whether the table could be read at all. An unreadable table answers an EMPTY row set
   *  that no caller may read as "nothing is registered". */
  readonly readable: boolean;
  /** Whether the document index discarded nothing (`DocumentIndex.complete()`'s fact) — an
   *  absence over an incomplete index is undecided, not false. */
  readonly complete: boolean;
  /** The indexed documents carrying one bare file name — the HIT SET, not a count: the
   *  `missing` reading needs the hit's own coordinate, because a name is absent unless it
   *  matches exactly one document and that document is the row's own. */
  readonly hitsOf: (name: string) => readonly BoardHit[];
}

/** One phase the charter groups, as the enumeration hands it in: its own board read plus the
 *  two identity cells the pairing key needs. The composition root supplies it (a phase is its
 *  own workspace, so its rounds arrive as its own ledger read). */
export interface BoardPhaseEntry {
  /** The phase's declared slug. */
  readonly slug: string;
  /** The phase document's repo-relative coordinate — the `unregistered` ordering key. */
  readonly rel: RepoPath;
  /** The ordinal that pairs this document with a registration row, or null when the slug
   *  carries no `-p<n>` tail (then no row can be its row). */
  readonly ordinal: readonly number[] | null;
  readonly board: BoardOutcome;
}

/** One `planned` phase — a registration row that names no document and whose phase document
 *  is not on the tree. The label and the status cell are the row's own; the other four cells
 *  are `—`, because there is no round to count yet. */
export interface BoardPlannedRow {
  /** The `#` cell (`P53`) — the row's label, never a derived ordinal. */
  readonly id: string;
  /** The row's ordinal — the SAME comparison key a phase row carries, so the merge that
   *  places this row in its own position sorts two comparable number arrays. */
  readonly ordinal: readonly number[] | null;
  readonly status: BoardPhaseStatus;
}

/** One `unregistered` document — a phase document on the tree with no registration row. Its
 *  `rel` is this row's label — the one byte that names it, and the only thing a reader can
 *  compare two such documents by. */
export interface BoardUnregisteredRow {
  readonly rel: RepoPath;
}

/** One `missing:` line — a registration row that names a file the tree does not hold. One
 *  absent name is one value. */
export interface BoardMissingLine {
  /** The `#` cell of the row that names the file. */
  readonly id: string;
  /** The file name the cell writes. */
  readonly file: string;
  /** The row's two document cells, as the row prints them — the §2.3 exception row's status
   *  cell reads this value instead of the phase's own, so one cell never has two carriers. */
  readonly status: BoardPhaseStatus;
}

/** The table's counting line — three shapes, because "no Done row", "some Done rows" and
 *  "the table did not read" are three different answers and only the middle one has a
 *  latest identity. */
export type BoardDoneLine =
  /** Done rows exist: their count and the `#` cell of the last one in registration order. */
  | { readonly kind: "count"; readonly n: number; readonly latest?: string }
  /** The registration table did not read — `n` is unknown, never zero. */
  | { readonly kind: "unreadable" };

/** The charter table's four carried readings — the phase rows' companions and the tail lines.
 *  One producer, because all four are judgments over the same pair (a registration table and
 *  a document index) and the two preconditions must gate them the same way. */
export interface BoardRegistration {
  readonly planned: readonly BoardPlannedRow[];
  readonly unregistered: readonly BoardUnregisteredRow[];
  readonly missing: readonly BoardMissingLine[];
  readonly done: BoardDoneLine;
}

/** One phase specification's program-board row. */
export interface BoardPhase {
  /** The phase's declared slug. */
  readonly slug: string;
  /** The phase's short name — the registration row's `#` cell, never derived; null when no
   *  row pairs with this document (a phase with no registration row produces no phase row —
   *  its row lands in the `unregistered` family and prints its own `rel`). */
  readonly shortName: string | null;
  /** The pairing key this document's row sorts on — the registration row's own ordinal, or
   *  null when no `-p<n>` tail pairs it with a row. The render face compares two of these as
   *  number arrays, so it never parses the `#` cell's bytes. */
  readonly ordinal: readonly number[] | null;
  /** The charter's two document cells, by column. Both arrays are empty when no row pairs
   *  with this document — the row then has no status to print. */
  readonly status: BoardPhaseStatus;
  /** Whether the charter registers this phase as DONE — both of its two document cells read
   *  Done. The judgment is `Run.#isDone`'s, forwarded here so the board's row filter reads one
   *  cell instead of re-deriving the rule from the two readings. False for a phase with no
   *  registration row: nothing is registered, so nothing is counted Done. */
  readonly done: boolean;
  /** The phase document's declared title, or null. */
  readonly title: string | null;
  /** The `version/tasks/wave` cell's first number: how many members of this phase's wave rows
   *  already hold a passing round. Null — together with `waveTotal` — when the phase has no
   *  wave row, because "no wave" is not `0/0`. */
  readonly waveDone: number | null;
  /** The member total of those wave rows, or null (see `waveDone`). */
  readonly waveTotal: number | null;
  /** The phase's own line cells, in the board's key order. */
  readonly cells: readonly BoardPhaseCell[];
}

/** One document line's own SEAT — the workspace its records and its carriers live in. A
 *  phase's own document rows are recorded in the phase's workspace; a CHARTER's `charter`
 *  row is recorded in the program's, so a node board reads that one line from there (the
 *  row, its notes and its findings come from one seat, never a records-from-here /
 *  carriers-from-there split). */
export interface DocSeat {
  /** The line's rounds, in `(cycle, attempt)` order. */
  readonly rounds: readonly RoundRecord[];
  /** One record's carrier path inside that seat. */
  readonly carrierPathOf: (record: RoundRecord) => RepoPath | "";
  /** One carrier's bytes, on the seat's basis. */
  readonly readText: (target: RepoPath) => string | null;
  /** The seat's own observed artifacts — the charter's carrier sidecars, read in the
   *  PROGRAM's workspace. The inventory's `art:` rows bind this line to this seat, so a node
   *  board that read them off its own workspace would report another seat's files. */
  readonly observedArtifacts: () => readonly ArtifactObservation[];
}

/** The board's reads the round layer cannot answer from ITS OWN ledger: one document's
 *  declared header cells, the phase specifications a charter groups (a phase is its own
 *  workspace, so its rounds live in its own ledger read), and the charter's own seat. The
 *  composition root supplies all three; a `Run` wired with none answers no header cell, no
 *  phase row and no charter row, never a fabricated one. */
export interface BoardReads {
  /** One document's declared facts; null when the document cannot be read. */
  readonly docFacts: (target: RepoPath) => DocFacts | null;
  /** Every phase specification the charter groups, each with its OWN board read and the two
   *  identity cells the pairing key reads. The read is asynchronous because a phase's board
   *  reads that phase's occupancy — the same one read every other board entry takes. */
  readonly phases: (charterSlug: string) => Promise<readonly BoardPhaseEntry[]>;
  /** The charter's own seat — where its `charter` row's rounds and carriers live. */
  readonly charterSeat: (charterSlug: string) => DocSeat;
  /** The charter's registration read — the `## Phase inventory` rows and the two facts that
   *  qualify every absence reading (whether the table read, whether the index is complete).
   *  The only way this layer reaches a charter: it reads no file itself. */
  readonly charterPhases: (charterSlug: string) => BoardCharterReads;
}

/** One board row, as a VALUE — the render face connects it, so no byte is spelled here. */
export type BoardRow =
  /** The tree's occupancy. */
  | { readonly kind: "in-flight"; readonly state: InFlightState }
  /** The `next:` consumption — the ONE hop both the capsule and the board read. */
  | { readonly kind: "next"; readonly hop: NextHop }
  /** One document line — its label word, the document's header cells and its rounds. */
  | {
      readonly kind: "doc";
      readonly line: string;
      /** The document's header cells; null when the document cannot be read. */
      readonly doc: BoardDoc | null;
      readonly rounds: readonly BoardRound[];
    }
  /** One wave line. */
  | {
      readonly kind: "wave";
      readonly line: string;
      readonly tasks: readonly number[];
      /** Whether this line is the tree's FRONTIER — the first wave still holding an open
       *  task. Exactly one wave answers true (none when every wave closed), and the board's
       *  `▶` marks this cell alone. */
      readonly frontier: boolean;
      readonly closed: boolean;
      readonly rounds: readonly BoardRound[];
    }
  /** The branch line — its state word and its rounds. */
  | { readonly kind: "branch"; readonly state: LineState; readonly rounds: readonly BoardRound[] };

/** The tree's fact block — the three families the board reports beside its rows. */
export interface BoardFacts {
  /** The workspace names no record claims. */
  readonly orphans: readonly string[];
  /** The stopped rounds, in `(cycle, attempt, row, op)` order — each cell already carries the
   *  row it belongs to and the family its stop word falls in, so a face reads it and judges
   *  nothing. The board prints them in the order of the rows it lays out (`wave W1` before
   *  `wave W2`), since a label is that face's word and not this one. */
  readonly crashed: readonly CrashedRound[];
  /** The tree-level refusal as THIS workspace sees it (a tree fact, never a round's). */
  readonly refusal: RefusalState;
}

/** `boardOf`'s declared answer. */
export type BoardOutcome =
  | {
      readonly kind: "board";
      /** The tree's workspace identity — the board header's one value. */
      readonly slug: string;
      readonly rows: readonly BoardRow[];
      readonly facts: BoardFacts;
      readonly observed: readonly ArtifactObservation[];
      /** The charter's phase rows — a PROGRAM board's rows, empty on a node board. */
      readonly phases: readonly BoardPhase[];
      /** The registration table's four carried readings — a PROGRAM board's own, null on a
       *  node board, which reads no registration table at all. */
      readonly registration: BoardRegistration | null;
      /** The `current:` identity cell — the node board's read document label, the program
       *  board's first not-Done registered row label. Null when no such row exists. */
      readonly current: string | null;
    }
  | Usage;

/** `previewOf`'s declared answer — the `--dry-run` face's whole value set. */
export type PreviewOutcome =
  /** The one dispatch that WOULD run: its frame, the host fact, the read input and the write
   *  facts, on the repo-relative basis, plus the same read-only `checked` rows the real
   *  dispatch will carry. Every name here is a fact the read produced — the render face joins
   *  them and spells none of them. */
  | {
      readonly kind: "pass";
      readonly frame: FrameFacts;
      readonly host: string;
      readonly brief: string;
      readonly writes: readonly string[];
      readonly ledger: RoundWrite;
      readonly checked: readonly CheckedRow[];
      /** The workspace names no recorded round claims — the `reads:` row's orphan-draft
       *  suffix, read off the SAME accessor the board's `orphan:` rows use. */
      readonly orphans: readonly string[];
      /** The `refs:` table of the document the round would judge — the SAME read the brief's
       *  appended section takes, so a line that lands no brief still gets its table. Empty
       *  when the round has no target document. */
      readonly refs: string;
    }
  /** The in-flight gate holds the tree, OR the tree carries a `carrier-only` reading — a record
   *  absent while its carrier still stands — and the request carries no takeover. The two
   *  producers share this variant because they share one answer (`--dry-run` writes nothing, and
   *  the tree is claimed either way), but only the first refuses: the second passes the structure
   *  leg (there is no holder to refuse), so `verdict` and the gate's name are absent on that path
   *  and nothing may read them. Under `--cutover` even that second answer is gone: the carrier is
   *  residue a takeover exists for, so the flag alone decides the route and the forecast takes the
   *  pass face the same command really takes. */
  | {
      readonly kind: "held";
      readonly state: InFlightState;
      readonly checked: readonly CheckedRow[];
    }
  /** The structural leg refused. */
  | {
      readonly kind: "blocked";
      readonly verdict: PreFlightVerdict;
      readonly checked: readonly CheckedRow[];
    }
  /** The line leg refused — the doc-drift station's row, the wave gate's five (with the wave
   *  board the `split` cause alone prints) or the closed line's own row. */
  | {
      readonly kind: "refused";
      readonly verdict: WaveVerdict | LineRowRefusal;
      readonly checked: readonly CheckedRow[];
      readonly tree: WaveBoard | null;
      readonly hop: NextHop | null;
    }
  | Usage
  | ReadFailure;

/** `Run`'s construction facts — the workspace every fact lands in, the workspace listing the
 *  orphan judgment scans, the artifact index when the caller wired one, and the two objects
 *  the composition root builds for the gate (the gate itself and the tree-level refusal
 *  record, which the release point clears through the same instance). */
export interface RunOptions extends LedgerOptions {
  /** The translation port regrade notes resolve through. */
  readonly translate: Translate;
  /** The one line walk every phase cell is read off. */
  readonly lines: LinePhase;
  /** The scene assembly the three argv-side commands share. */
  readonly frame: Frame;
  /** The pipeline frontier and its one hop assembly. */
  readonly pipeline: Pipeline;
  /** The one dispatch step — it also OWNS the line leg (the wave gate), so a preview asks it
   *  for the verdict the real dispatch refuses on instead of wiring a second gate. */
  readonly lifecycle: Lifecycle;
  /** The step's reads and side-effect seams — the SAME wiring a preview reads through, so a
   *  dry run and a real dispatch judge with one pre-flight context. */
  readonly stepReads: LifecycleReads;
  /** The brief's workspace-relative name — the preview's brief cell, the same spelling the
   *  landing produces. */
  readonly briefName: (frame: FrameFacts) => string;
  /** The dispatch host fact. */
  readonly host: () => string;
  /** The work tree's gate. */
  readonly gate: PreFlight;
  /** The tree's one refusal record — the same instance the gate writes. */
  readonly refusal: Refusal;
  /** The tree's one in-flight record — the same instance the release point clears through. */
  readonly inflight: InFlight;
  /** The child seam — the ONE spawn point a round's dispatch takes. */
  readonly child: Child;
  /** The board's document reads — one document's header cells and the phase specifications a
   *  charter groups. Absent leaves the board's header cells and phase rows out; it never
   *  fabricates one. */
  readonly board?: BoardReads;
}

/** One carrier's content cells — a DISCRIMINATED value, because "the carrier could not be
 *  read" and "the carrier read and holds nothing" are two conclusions: zero findings is a
 *  value of the second shape, and the `?` a cell prints reads the first. */
type CarrierContent =
  | { readonly kind: "unreadable" }
  | {
      readonly kind: "content";
      readonly findings: readonly RoundFinding[];
      readonly notes: readonly string[];
    };

/** The unread shape — one shared frozen value, so an absent, overwritten or unparseable
 *  carrier allocates nothing. */
const UNREADABLE_CARRIER: CarrierContent = { kind: "unreadable" };

/** How many blocking findings a `stuck:` line shows — the declared ceiling. The projection
 *  and its cap are one decision, so both live at this read face. */
const BLOCKER_ROWS = 3;

/** A node board's charter table — no phase row and no registration reading, because a node
 *  board reads no charter's registration table at all. One shared frozen value. */
const NODE_CHARTER = {
  phases: [] as readonly BoardPhase[],
  registration: null,
} as const;

/** The engine's own note families — dropped by BYTE PREFIX at this read face (never a
 *  substring: the same words mid-sentence are the child's own note), so a carrier the
 *  engine itself wrote can never pose as the child's observation. */
const ENGINE_NOTE_PREFIXES: readonly string[] = [
  "dropped decorative draft field(s)",
  "dropped non-declared draft field(s)",
  "artifact report: declared path ",
  "artifact test_evidence: declared path ",
];

/** One carrier's `notes` slot as the CHILD's observations — string rows only, blanks and the
 *  engine's own families dropped. The author's bytes are kept verbatim: folding belongs to
 *  the display site. */
const childNotesOf = (value: unknown): readonly string[] =>
  (Array.isArray(value) ? value : [])
    .filter((note): note is string => typeof note === "string")
    .filter((note) => note.trim().length > 0)
    .filter((note) => !ENGINE_NOTE_PREFIXES.some((prefix) => note.startsWith(prefix)));

/**
 * BoardCarriers — one line's carrier reads. Invariant: one record answers one content value,
 * read at most once, through the ledger's ONE path accessor, the ONE ownership judgment and
 * the ONE digest-checked read, so a token's `+N`, its notes segment and its downgrade input
 * can never come from three different reads.
 */
class BoardCarriers {
  readonly #records: readonly RoundRecord[];
  readonly #identities: readonly RoundIdentity[];
  readonly #pathOf: (record: RoundRecord) => RepoPath | "";
  readonly #text: (target: RepoPath) => string | null;
  readonly #translate: Translate;
  readonly #cache = new Map<RoundRecord, CarrierContent>();

  constructor(opts: {
    readonly records: readonly RoundRecord[];
    readonly line: string;
    readonly pathOf: (record: RoundRecord) => RepoPath | "";
    readonly text: (target: RepoPath) => string | null;
    readonly translate: Translate;
  }) {
    this.#translate = opts.translate;
    this.#records = opts.records;
    this.#identities = opts.records.map(
      (record) =>
        new RoundIdentity({
          line: opts.line,
          op: record.op,
          cycle: record.cycle,
          attempt: record.attempt,
        }),
    );
    this.#pathOf = opts.pathOf;
    this.#text = opts.text;
  }

  /** One record's content cells. */
  contentOf(record: RoundRecord): CarrierContent {
    const cached = this.#cache.get(record);
    if (cached !== undefined) return cached;
    const content = this.#freshOf(record);
    this.#cache.set(record, content);
    return content;
  }

  /** One record's downgrade note — its findings judged against the nearest EARLIER record on
   *  the line whose findings are non-empty (a clean neighbour never resets the reference), and
   *  composed by the criteria slice's ONE note composer. An unreadable carrier contributes and
   *  owes no findings — the one condition both ends of the walk read. */
  regradeOf(record: RoundRecord): string | undefined {
    const current = BoardCarriers.#findingsOf(this.contentOf(record));
    const prior = this.#priorOf(record);
    const owing = Handoff.downgrades(prior, current).length;
    return regradeNote(owing, Handoff.regradeReasons(prior, current), this.#translate);
  }

  /** One carrier's graded findings — the empty set for the unreadable shape. */
  static #findingsOf(content: CarrierContent): readonly RoundFinding[] {
    return content.kind === "content" ? content.findings : [];
  }

  /** The nearest earlier record's non-empty findings, newest first. */
  #priorOf(record: RoundRecord): readonly RoundFinding[] {
    const earlier = this.#records
      .filter((other) => BoardCarriers.#earlier(other, record))
      .sort((left, right) =>
        left.cycle === right.cycle ? right.attempt - left.attempt : right.cycle - left.cycle,
      );
    for (const other of earlier) {
      const findings = BoardCarriers.#findingsOf(this.contentOf(other));
      if (findings.length > 0) return findings;
    }
    return [];
  }

  /** Whether `other` precedes `record` on the line. */
  static #earlier(other: RoundRecord, record: RoundRecord): boolean {
    return other.cycle === record.cycle
      ? other.attempt < record.attempt
      : other.cycle < record.cycle;
  }

  /** The read behind `contentOf` — the five unreadable signals answer the `unreadable` shape
   *  and nothing else does: a record that resolves no path, whose path a later round
   *  overwrote, a carrier that is not on the tree, bytes that do not parse, and a digest that
   *  no longer matches the record. The last one arrives as the carrier read's own `unreadable`
   *  arm — this function DISPATCHES on it and keeps no second state bit, so a tampered carrier
   *  is one more shape of "could not read" and never a hard stop at the command boundary.
   *  Bytes that DID read answer `content` even when both lists are empty — "read and empty"
   *  is not "unread". */
  #freshOf(record: RoundRecord): CarrierContent {
    const index = this.#records.indexOf(record);
    const path = this.#pathOf(record);
    if (path === "" || !this.#owned(index)) return UNREADABLE_CARRIER;
    const checked = CarrierLine.read(this.#text(path), path, record.carrierDigest);
    if (checked.kind !== "text") return UNREADABLE_CARRIER;
    let value: unknown;
    try {
      value = JSON.parse(checked.text);
    } catch {
      return UNREADABLE_CARRIER;
    }
    return {
      kind: "content",
      findings: Handoff.findingsOf(value),
      notes: childNotesOf((value as { notes?: unknown } | null)?.notes),
    };
  }

  /** Whether this record still owns its carrier path — the ONE ownership judgment, over the
   *  line's own records, so a legacy record a later round overwrote counts zero. The path is
   *  the caller's: the judgment re-reads it through the same accessor for every candidate. */
  #owned(index: number): boolean {
    const self = this.#identities[index];
    if (self === undefined) return false;
    return Artifacts.ownerOf(this.#identities, self, (identity) => {
      const at = this.#identities.indexOf(identity);
      const candidate = this.#records[at];
      return candidate === undefined ? "" : this.#pathOf(candidate);
    });
  }
}

/**
 * Run — one phase's run. Invariant: facts first, and every advance is derived from them
 * (see the file's header). This wave's surface is the fact layer's read face plus the gate
 * the round machinery consults; the round verbs arrive with the segments that own them.
 *
 * Rule zero (over the 200-line class limit): the split considered is the board projection
 * (`#charterOf` · `#rowsOf` · `#roundsOf` · `#docOf` · the registration readings) — the one
 * block no caller composes with. Moving it out would hand a second object the same ledger,
 * in-flight and pipeline reads this class's invariants bind, and the fact layer would then be
 * assembled twice; the cohesion of one assembly outweighs the line count.
 */
export class Run {
  /** The fact layer's read face. */
  readonly facts: FactReads;

  /** The work tree's gate. */
  readonly gate: PreFlight;

  /** The tree's one in-flight record. */
  readonly inflight: InFlight;

  /** The child seam. */
  readonly child: Child;

  readonly #ledger: Ledger;
  readonly #refusal: Refusal;
  readonly #lines: LinePhase;
  readonly #frame: Frame;
  readonly #pipeline: Pipeline;
  readonly #lifecycle: Lifecycle;
  readonly #stepReads: LifecycleReads;
  readonly #briefName: (frame: FrameFacts) => string;
  readonly #host: () => string;
  readonly #board: BoardReads | null;
  readonly #workspace: LedgerOptions["workspace"];
  readonly #translate: Translate;

  constructor(opts: RunOptions) {
    this.#ledger = new Ledger(opts);
    this.#translate = opts.translate;
    this.#refusal = opts.refusal;
    this.facts = this.#ledger;
    this.gate = opts.gate;
    this.inflight = opts.inflight;
    this.child = opts.child;
    this.#lines = opts.lines;
    this.#frame = opts.frame;
    this.#pipeline = opts.pipeline;
    this.#lifecycle = opts.lifecycle;
    this.#stepReads = opts.stepReads;
    this.#briefName = opts.briefName;
    this.#host = opts.host;
    this.#board = opts.board ?? null;
    this.#workspace = opts.workspace;
  }

  /** Book one round — the round machinery's ONE write entry, so a caller outside the step
   *  (a recovery, a pin) books through the same writer the step uses. */
  recordRound(line: string, init: RoundRecordInit): RoundRecord {
    return this.#ledger.recordRound(line, init);
  }

  /** The tree's occupancy NOW — the three-state read every gate and report face shares. */
  async inflightOf(): Promise<InFlightState> {
    return this.inflight.inspect();
  }

  /** One dispatch step. The scene assembly happens ONCE here: the shell hands the argv-side
   *  input in, and the frame's usage / read-failure values go back unchanged. A line whose rounds
   *  lie on the closure side is NOT a usage value: its frame carries the closure, the step's
   *  pre-flight judges the request, and the line leg answers the closure with its own row — so
   *  the tree's gates speak before the closure does, exactly as the shipped engine orders them. */
  async advance(request: FrameRequest): Promise<AdvanceOutcome> {
    const assembled = this.#frame.of(request);
    if (assembled.kind === "usage") return assembled;
    if (assembled.kind === "read-failure") return assembled;
    return this.#lifecycle.advance(assembled);
  }

  /** The `--dry-run` face — the ONE producer of a preview. Three pure reads and nothing
   *  else: the frame assembly, the read-only pre-flight and the line leg's own verdict. No
   *  settle, no brief landing, no lock, no spawn, no ledger write. */
  async previewOf(request: FrameRequest): Promise<PreviewOutcome> {
    const assembled = this.#frame.of(request);
    if (assembled.kind === "usage") return assembled;
    if (assembled.kind === "read-failure") return assembled;
    const frame = assembled;
    const holding = await this.inflight.inspect();
    const verdict = await this.gate.vet(this.#stepReads.preflight(frame, holding));
    if (!verdict.ok) {
      return verdict.gate === "in-flight"
        ? { kind: "held", state: holding, checked: verdict.checked }
        : { kind: "blocked", verdict, checked: verdict.checked };
    }
    // The legs a passing structure gate still leaves, asked of the ONE owner of their order.
    // The line leg comes first, exactly as the real dispatch consults it, so a tree the wave gate
    // will not admit is answered by that refusal even when it also carries a `carrier-only`
    // reading — the `--cutover` step that word prescribes would sweep nothing there. The
    // `carrier-only` reading itself passes the structure leg (there is no holder to refuse) but
    // the tree is not free, so the preview routes it to the held face — while the request carries
    // no takeover. Under `--cutover` the same dispatch sweeps that carrier and records a round,
    // so that tree takes the pass face and `would record:` is claimed exactly where it lands.
    // Every arm reads on the checked face the gate just produced, never on the occupancy a second
    // time, so the route and the `checked:` row cannot name different states.
    const stage = this.#lifecycle.preDispatchOf(frame, verdict.checked);
    if (stage.kind === "line-refused") {
      return {
        kind: "refused",
        verdict: stage.refusal.verdict,
        checked: verdict.checked,
        tree: stage.refusal.tree,
        // The row's own hop when it prescribes one (the drifted batch's review), the frontier
        // hop otherwise — the ONE cell the refusal's `next:` prints.
        hop: stage.refusal.hop ?? this.#stepReads.hopOf?.(frame) ?? null,
      };
    }
    if (stage.kind === "carrier-only") {
      return { kind: "held", state: holding, checked: verdict.checked };
    }
    return {
      kind: "pass",
      frame,
      host: this.#host(),
      // The brief's cell follows the SAME target-row cell the landing reads: off the task
      // face no brief lands, so a preview names none — and on it the cell is the read
      // input's repo-relative coordinate, the same basis every other name here takes.
      brief: TargetFaces.advancesBatch(frame.type)
        ? String(this.#workspace.relOf(this.#briefName(frame)))
        : "",
      writes: this.#ledger.writeSetOf(
        frame.key,
        Lifecycle.opOf(frame.phase),
        frame.round,
        frame.attempt,
      ),
      ledger: { row: Ledger.rowCoordinateOf(frame.key), op: Lifecycle.opOf(frame.phase) },
      checked: verdict.checked,
      // The read input's orphan cell: the drafts this workspace holds that no record owns.
      // The preview names them because the round it forecasts would read that workspace, and
      // a re-attachment the operator can only see on a board is one the forecast hides.
      orphans: this.#ledger.orphanHandoffs(),
      // The material the round carries before it is dispatched: the SAME `refsOf` answer the
      // brief appends, so a line that lands no brief (a doc or branch line) still gets the
      // table, and neither face judges a reference the other did not.
      refs: this.#stepReads.refsOf(frame),
    };
  }

  /** The board's three declared cells, read off the fact layer alone. The four failure arms
   *  answer the argv-side miss first (a combination miss, then the ordered miss list), so a
   *  shell that hands in an unmatched coordinate gets a value rather than a judgment. */
  async boardOf(request: FrameRequest): Promise<BoardOutcome> {
    if (request.plan === undefined && request.spec === undefined) {
      return { kind: "usage", reason: { kind: "missing-plan-or-spec" } };
    }
    const misses: readonly BoardMiss[] = this.#frame.missesOf(request);
    if (misses.length > 0) return { kind: "usage", reason: { kind: "board-unmatched", misses } };
    const assembled = this.#frame.of(request);
    if (assembled.kind === "read-failure") {
      return {
        kind: "usage",
        reason: {
          kind: "board-unreadable",
          flag: request.plan === undefined ? "--spec" : "--plan",
          target: assembled.target,
        },
      };
    }
    if (assembled.kind === "usage") return assembled;
    // A closed line is a perfectly good board: the SCENE is all the board reads, and the
    // dispatch cells (phase, round, attempt) are the step's own.
    const scene = assembled;
    const holding = await this.inflight.inspect();
    const documents = this.#ledger.read();
    const rows = this.#rowsOf(scene, holding);
    const charter = await this.#charterOf(scene);
    return {
      kind: "board",
      slug: scene.slug,
      rows,
      facts: {
        orphans: this.#ledger.orphanHandoffs(),
        crashed: this.#ledger.crashedOf(this.#ledger.nodeRecordsOf(documents)),
        refusal: this.#refusal.read(scene.slug),
      },
      observed: this.#observedOf(scene, rows),
      phases: charter.phases,
      registration: charter.registration,
      current: Run.currentOf(scene.type, charter),
    };
  }

  /** The `current:` identity cell — the row the board treats as the tree's own position. A
   *  node board answers the read document's row label; a program board the first not-Done
   *  registered row in the merged display order (a `planned` row is a registered row, so it
   *  takes its own position). The `unregistered` family never participates: its `rel` prints
   *  in the table and nowhere else. Null when no such row exists.
   *
   *  Which board this cell belongs to is decided by the charter's phase row set — the SAME
   *  fact the display face picks the layout from — and never by the target's type: a charter
   *  whose phase documents are all absent answers no phase row, so it renders as the node
   *  board and this cell is that board's read-document label. Keying on the type instead would
   *  answer a `null` (or a registration row's id) to a board that prints neither. */
  static currentOf(
    type: TargetType,
    charter: {
      readonly phases: readonly BoardPhase[];
      readonly registration: BoardRegistration | null;
    },
  ): string | null {
    if (charter.phases.length === 0) return reviewKindOf(type);
    const rows: readonly { readonly ordinal: readonly number[] | null; readonly label: string }[] =
      [
        ...charter.phases.flatMap((phase) =>
          phase.done || phase.shortName === null
            ? []
            : [{ ordinal: phase.ordinal, label: phase.shortName }],
        ),
        ...(charter.registration?.planned ?? []).map((row) => ({
          ordinal: row.ordinal,
          label: row.id,
        })),
      ];
    let current: { readonly ordinal: readonly number[] | null; readonly label: string } | null =
      null;
    for (const row of rows) {
      if (current === null || Run.compareOrdinal(row.ordinal, current.ordinal) < 0) current = row;
    }
    return current?.label ?? null;
  }

  /** The ordinal comparison — segment by segment as numbers, so two multi-segment ordinals
   *  never collapse onto one key. A null ordinal ranks after every numbered one: a row that
   *  carries no number has no registration position to take. ONE comparison, read by the
   *  program board's row merge and by `current` alike. */
  static compareOrdinal(left: readonly number[] | null, right: readonly number[] | null): number {
    if (left === null || right === null) return left === right ? 0 : left === null ? 1 : -1;
    const width = Math.max(left.length, right.length);
    for (let index = 0; index < width; index += 1) {
      const delta = (left[index] ?? 0) - (right[index] ?? 0);
      if (delta !== 0) return delta;
    }
    return 0;
  }

  /** The board's artifact inventory — the row set bound to the seats it belongs to: the
   *  FIRST document row (the `charter` line, whatever word a legacy ledger keyed it under) to
   *  the program's seat, every other row to this node's. A charter row read off the node's
   *  workspace reports files nobody wrote there, and a node row read off the program's misses
   *  the ones that were. The two seats are told apart by POSITION because the board prints one
   *  charter row and it is the first; the sort keeps one `(cycle, attempt)` order across both.
   */
  #observedOf(scene: FrameScene, rows: readonly BoardRow[]): readonly ArtifactObservation[] {
    // The charter row is the FIRST document row, and its SEAT is the program's workspace —
    // resolved from the line's own coordinate, never from a printed header cell.
    const [charterLine] = Run.#docLinesOf(scene);
    const charter = charterLine === undefined ? null : this.#charterSeatOf(charterLine.doc);
    const observations = [
      ...(charter === null ? [] : charter.observedArtifacts()),
      ...this.#ledger.observedArtifacts(Run.#observedLinesOf(rows)),
    ];
    return observations.sort(
      (left, right) => left.cycle - right.cycle || left.attempt - right.attempt,
    );
  }

  /** The node seat's observed line words — the board's own rows MINUS the charter's line
   *  (that line is read in the program's workspace, whatever word the board prints it under,
   *  and a program board prints it more than once). A row the board does not print is not
   *  observed: the inventory is the face's own row set, never the ledger's whole table. */
  static #observedLinesOf(rows: readonly BoardRow[]): readonly string[] {
    const charter = rows.find(
      (row): row is Extract<BoardRow, { kind: "doc" }> => row.kind === "doc",
    );
    const words: string[] = [];
    for (const row of rows) {
      if (row.kind === "wave") words.push(RoundIdentity.lineWordOfRowKey(row.line));
      if (row.kind === "doc" && row.line !== charter?.line) words.push(row.line);
    }
    const branch = rows.some((row) => row.kind === "branch") ? ["branch"] : [];
    return [...words, ...branch];
  }

  /** The charter table — a program board's phase rows and its four carried readings, and
   *  nothing at all on a node board. The phase rows are assembled HERE from each phase's own
   *  board read plus the registration row its ordinal pairs it with; the injected seam only
   *  says which phases exist and what the charter registered. */
  async #charterOf(scene: FrameScene): Promise<{
    readonly phases: readonly BoardPhase[];
    readonly registration: BoardRegistration | null;
  }> {
    if (scene.type !== "charter" || this.#board === null) return NODE_CHARTER;
    const entries = await this.#board.phases(scene.slug);
    const charter = this.#board.charterPhases(scene.slug);
    const phases: BoardPhase[] = [];
    for (const entry of entries) {
      const row = Run.#rowOf(entry, charter);
      const phase = Run.phaseOf(entry, row);
      if (phase !== null) phases.push(phase);
    }
    return { phases, registration: Run.registrationOf(entries, charter) };
  }

  /** The registration row one phase document pairs with — the ordinal is the ONLY key (a
   *  cell's file name never pairs, §2.4), so a slug carrying no `-p<n>` tail pairs with no row
   *  at all and its document lands in `unregistered`. */
  static #rowOf(entry: BoardPhaseEntry, charter: BoardCharterReads): BoardCharterRow | null {
    const key = Run.#ordinalKey(entry.ordinal);
    if (key === null) return null;
    return charter.rows.find((row) => Run.#ordinalKey(row.ordinal) === key) ?? null;
  }

  /** The ONE spelling the two sides of the union meet on — an ordinal as a comparable key. */
  static #ordinalKey(ordinal: readonly number[] | null): string | null {
    return ordinal === null ? null : ordinal.join(".");
  }

  /** One phase's program row, from that phase's OWN board read and the registration row its
   *  ordinal pairs it with — the same facts a node board prints, read at the charter's
   *  altitude. Null when the phase's own read answered a usage value (a phase whose documents
   *  do not resolve is not a row). */
  static phaseOf(entry: BoardPhaseEntry, row: BoardCharterRow | null): BoardPhase | null {
    const own = entry.board;
    if (own.kind !== "board") return null;
    const docs = own.rows.filter(
      (row): row is Extract<BoardRow, { kind: "doc" }> => row.kind === "doc",
    );
    const spec = docs.find((row) => row.line === "phase-spec" || row.line === "single-spec");
    const plan = docs.find((row) => row.line === "plan");
    const branch = own.rows.find(
      (row): row is Extract<BoardRow, { kind: "branch" }> => row.kind === "branch",
    );
    const waves = own.rows.filter(
      (row): row is Extract<BoardRow, { kind: "wave" }> => row.kind === "wave",
    );
    const cells: BoardPhaseCell[] = [];
    if (spec !== undefined) cells.push({ key: "spec", rounds: spec.rounds });
    if (plan !== undefined) cells.push({ key: "plan", rounds: plan.rounds });
    if (branch !== undefined) cells.push({ key: "branch", rounds: branch.rounds });
    const counts = Run.#waveCountsOf(waves);
    return {
      slug: entry.slug,
      shortName: row?.id ?? null,
      // The ordinal the phase row sorts on — the very number the pairing key met on, so a
      // multi-segment ordinal (`[2, 9]`) never collapses onto its first segment. A phase no
      // row pairs with answers null: it has no registration position to take.
      ordinal: row === null ? null : entry.ordinal,
      status: { design: row?.design.readings ?? [], plan: row?.plan.readings ?? [] },
      done: row === null ? false : Run.#isDone(row),
      title: spec?.doc?.title ?? null,
      waveDone: counts?.done ?? null,
      waveTotal: counts?.total ?? null,
      cells,
    };
  }

  /** The `version/tasks/wave` cell's two numbers, projected off the phase's wave rows — the
   *  member set and its passing marker come from ONE row, so the two numbers cannot be counted
   *  off two different readings: `<total>` is the member total of every wave row, `<done>` the
   *  members of the rows whose `review` family's last round judged the wave clear. A wave row
   *  with no `review` round counts no member of its own — `passed` is not the judgement.
   *  Null when the phase has no wave row. */
  static #waveCountsOf(
    waves: readonly Extract<BoardRow, { kind: "wave" }>[],
  ): { readonly done: number; readonly total: number } | null {
    if (waves.length === 0) return null;
    let done = 0;
    let total = 0;
    for (const wave of waves) {
      total += wave.tasks.length;
      const review = Run.#lastRoundOfOp(wave.rounds, "review");
      if (review !== null && review.blockers.kind === "clear") done += wave.tasks.length;
    }
    return { done, total };
  }

  /** One line's LAST round of one op — the comparison key `(cycle, attempt)`, the op being
   *  fixed by the caller. The wave cell's judgement reads the `review` family's last round, so
   *  the selector lives beside the cell that reads it. */
  static #lastRoundOfOp(rounds: readonly BoardRound[], op: BoardRound["op"]): BoardRound | null {
    let last: BoardRound | null = null;
    for (const round of rounds) {
      if (round.op !== op) continue;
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

  /** The charter table's four carried readings, judged over the SAME pair and gated by the
   *  SAME precondition: an absence (and a `planned` status, which asserts an absence) needs
   *  both a table that read and an index that discarded nothing. Over anything less the three
   *  absence readings are undecided, so none of them is produced — while a registered phase
   *  still prints its own row with the four data cells it reads (§2.3). */
  static registrationOf(
    entries: readonly BoardPhaseEntry[],
    charter: BoardCharterReads,
  ): BoardRegistration {
    const decided = charter.readable && charter.complete;
    const docKeys = Run.#ordinalKeysOf(entries);
    const rowKeys = Run.#ordinalKeysOf(charter.rows);
    return {
      planned: Run.#plannedRowsOf(charter, docKeys, decided),
      unregistered: Run.#unregisteredOf(entries, rowKeys, decided),
      missing: Run.#missingOf(charter, decided),
      done: Run.#doneLineOf(charter),
    };
  }

  /** One side of the union's ordinal keys — the comparable form both sets meet on, so a
   *  document's key and a row's key are spelled by the same reader. */
  static #ordinalKeysOf(
    items: readonly { readonly ordinal: readonly number[] | null }[],
  ): ReadonlySet<string> {
    const keys = new Set<string>();
    for (const item of items) {
      const key = Run.#ordinalKey(item.ordinal);
      if (key !== null) keys.add(key);
    }
    return keys;
  }

  /** `missing` — the registration naming a file the tree does not hold. The criterion is a
   *  CONJUNCTION over the hit SET, not a bare zero: the name is missing unless it resolves to
   *  exactly one document and that document is the one this row pairs with by ordinal. Zero
   *  hits, several hits and a unique hit on another phase's document all read missing; an
   *  undecided tree yields none. The row's two document cells ride on the line so the §2.3
   *  exception row's status cell reads THIS value instead of the phase's own. */
  static #missingOf(charter: BoardCharterReads, decided: boolean): readonly BoardMissingLine[] {
    if (!decided) return [];
    const lines: BoardMissingLine[] = [];
    for (const row of charter.rows) {
      for (const file of [...row.design.files, ...row.plan.files]) {
        if (Run.#isMissing(charter.hitsOf(file), row.ordinal)) {
          lines.push({
            id: row.id,
            file,
            status: { design: row.design.readings, plan: row.plan.readings },
          });
        }
      }
    }
    return lines;
  }

  /** Whether one name is missing from the tree: exactly one document carries it AND that
   *  document's phase ordinal is the row's own. Both sides are compared as ordinal keys, so a
   *  multi-segment ordinal never collapses onto its first segment. */
  static #isMissing(hits: readonly BoardHit[], own: readonly number[] | null): boolean {
    if (hits.length !== 1) return true;
    const key = Run.#ordinalKey(own);
    return key === null || Run.#ordinalKey(hits[0]?.ordinal ?? null) !== key;
  }

  /** `planned` — "registered, not written yet": no cell names a file AND no cell carries a
   *  Done registration (a hotfix delivery is a closed step with no document, and calling it
   *  `planned` would report delivered work as unwritten), and no document pairs with the row.
   *  A row whose cells name a file is a `missing` case, not a `planned` one — the defect
   *  outranks the status. */
  static #plannedRowsOf(
    charter: BoardCharterReads,
    docKeys: ReadonlySet<string>,
    decided: boolean,
  ): readonly BoardPlannedRow[] {
    if (!decided) return [];
    const rows: BoardPlannedRow[] = [];
    for (const row of charter.rows) {
      const key = Run.#ordinalKey(row.ordinal);
      if (key !== null && docKeys.has(key)) continue;
      if (Run.#anyDone(row)) continue;
      if (row.design.files.length > 0 || row.plan.files.length > 0) continue;
      rows.push({
        id: row.id,
        ordinal: row.ordinal,
        status: { design: row.design.readings, plan: row.plan.readings },
      });
    }
    return rows;
  }

  /** `unregistered` — a document the table holds no row for, in rel order so the row set never
   *  orders them by registration; an unnumbered slug has no key and therefore no row. Only a
   *  table that read can prove a row absent. */
  static #unregisteredOf(
    entries: readonly BoardPhaseEntry[],
    rowKeys: ReadonlySet<string>,
    decided: boolean,
  ): readonly { readonly rel: RepoPath }[] {
    if (!decided) return [];
    return entries
      .filter((entry) => {
        const key = Run.#ordinalKey(entry.ordinal);
        return key === null || !rowKeys.has(key);
      })
      .map((entry) => ({ rel: entry.rel }))
      .sort((left, right) => (left.rel < right.rel ? -1 : left.rel > right.rel ? 1 : 0));
  }

  /** The counting line — two Done cells (a `✔ Done（…）` registration, hotfix rows included)
   *  make a Done row; the last one in registration order is the identity the line names. An
   *  unreadable table answers "unknown", never `0`. */
  static #doneLineOf(charter: BoardCharterReads): BoardDoneLine {
    if (!charter.readable) return { kind: "unreadable" };
    const done = charter.rows.filter(Run.#isDone);
    const latest = done[done.length - 1]?.id;
    if (done.length === 0 || latest === undefined) return { kind: "count", n: 0 };
    return { kind: "count", n: done.length, latest };
  }

  /** Whether one registration row is Done — BOTH of its document cells read `done`. */
  static #isDone(row: BoardCharterRow): boolean {
    return [row.design, row.plan].every(
      (cell) => cell.readings.length > 0 && cell.readings.every((reading) => reading === "done"),
    );
  }

  /** Whether ANY of a row's two cells reads Done — the `planned` reading's exclusion, because
   *  a step with a Done registration (a file name or a hotfix delivery) is not "not written
   *  yet" whichever of its two halves says so. */
  static #anyDone(row: BoardCharterRow): boolean {
    return [row.design, row.plan].some((cell) => cell.readings.includes("done"));
  }

  /** The board's rows: the occupancy, the ONE next hop, every document line, every wave line
   *  and the branch line — each cell a fact, none a judgment. The hop is a PRODUCER of the
   *  `next:` value, so it carries the frozen-block set this board's own read face derives: the
   *  target type and the judged document's path are the scene's, the document's bytes are the
   *  step reads' own (`LifecycleReads#docText` — no second read face), and the wave rows are
   *  the ledger's. A board whose target is not a plan derives the empty set and carries no
   *  cell at all. */
  #rowsOf(scene: FrameFacts, holding: InFlightState): readonly BoardRow[] {
    const rows: BoardRow[] = [
      { kind: "in-flight", state: holding },
      {
        kind: "next",
        hop: frozenHopOf(
          this.#pipeline.hopOf(scene.pipeline),
          frozenSetOf(scene.type, this.#stepReads.docText(scene), this.#ledger.waveLines()),
        ),
      },
    ];
    for (const line of Run.#docLinesOf(scene)) {
      // A CHARTER's row is recorded in the program's workspace, not this node's: the seat
      // answers the row's rounds AND its carriers, so the tokens describe the program's own
      // history instead of the node's (`charter` never has a row here). Any other document
      // line is the node's own.
      const seat = line.word === "charter" ? this.#charterSeatOf(line.doc) : null;
      rows.push({
        kind: "doc",
        line: line.word,
        doc: this.#docOf(line.doc),
        rounds:
          seat === null
            ? this.#roundsOf(line.word, this.#ledger.rounds(line.word))
            : this.#roundsOfSeat(seat),
      });
    }
    for (const row of this.#waveRowsOf(scene)) rows.push(row);
    // The branch line is a FIXED row of the node board — a branch that recorded no round is
    // still a line the board reports (its state word, and no tokens).
    const branch = this.#ledger.branchLine();
    rows.push({
      kind: "branch",
      state: this.#lines.stateOf("branch", "branch", scene.pipeline.planPath),
      rounds: branch === null ? [] : this.#roundsOf(branch.line, branch.rounds),
    });
    return rows;
  }

  /** The board's wave rows — the PLAN's own decomposition, each wave paired with the ledger
   *  row that recorded it (matched by its task set). The plan is what names a wave, so a wave
   *  nobody dispatched yet still prints its row (`○`), and a ledger row whose task set no
   *  longer appears in the plan is not a wave of this tree. Only when the plan reads nothing
   *  (no graph) does the ledger's own row set stand in — the board reports what it can see. */
  #waveRowsOf(scene: FrameScene): readonly BoardRow[] {
    const recorded = this.#ledger.waveLines();
    const byTasks = new Map<string, WaveLine>();
    for (const line of recorded) byTasks.set([...line.taskIds].sort(Run.#asc).join(","), line);
    const waves =
      scene.graph === null
        ? recorded.map((line) => ({ tasks: line.taskIds, line }))
        : scene.graph.batches().map((batch) => ({
            tasks: [...batch].sort(Run.#asc),
            line: byTasks.get([...batch].sort(Run.#asc).join(",")),
          }));
    const rows: BoardRow[] = [];
    let frontier = true;
    for (const wave of waves) {
      const lineWord = RoundIdentity.lineWordOf("wave", wave.tasks.join(","));
      const closed =
        wave.line === undefined ? false : this.#lines.waveClosedAt(wave.tasks.join(","));
      // Exactly one row carries `▶`: the FIRST wave still holding an open task.
      const isFrontier = frontier && !closed;
      if (isFrontier) frontier = false;
      rows.push({
        kind: "wave",
        line: lineWord,
        tasks: wave.tasks,
        frontier: isFrontier,
        closed,
        rounds: wave.line === undefined ? [] : this.#roundsOf(wave.line.line, wave.line.rounds),
      });
    }
    return rows;
  }

  /** The board's ordinal sort — numeric, so `{2, 10}` reads in task order. */
  static #asc(left: number, right: number): number {
    return left - right;
  }

  /** The charter's seat when the board was wired with one — read off the charter document's
   *  own declared slug (the charter row's document IS the key), null when the document
   *  declares none or the seat read is unwired. */
  #charterSeatOf(doc: string | null): DocSeat | null {
    const board = this.#board;
    if (board === null || doc === null) return null;
    const slug = board.docFacts(doc as RepoPath)?.slug ?? null;
    if (slug === null || slug.length === 0) return null;
    return board.charterSeat(slug);
  }

  /** One SEAT's rounds as the board's tokens read them — the same cells `#roundsOf` composes,
   *  with the carrier path and bytes taken from the seat the records live in. */
  #roundsOfSeat(seat: DocSeat): readonly BoardRound[] {
    const carriers = new BoardCarriers({
      records: seat.rounds,
      line: "charter",
      pathOf: (record) => seat.carrierPathOf(record),
      text: (target) => seat.readText(target),
      translate: this.#translate,
    });
    return seat.rounds.map((record) => Run.#roundOf(record, carriers));
  }

  /** One line's rounds, as the board's tokens read them — the record's own cells plus the
   *  carrier content the ledger's ONE read answers. The downgrade note is composed by the
   *  criteria slice's one composer, never here. */
  #roundsOf(word: string, records: readonly RoundRecord[]): readonly BoardRound[] {
    const carriers = new BoardCarriers({
      records,
      line: word,
      pathOf: (record) => {
        const { type, key } = Run.#carrierTargetOf(word);
        const rel = this.#ledger.carrierPathOf(type, key, record);
        // The carrier's diagnostic line names the deck's OWN absolute coordinate (the file a
        // reader opens), never a workspace-relative spelling.
        return rel === "" ? "" : (this.#workspace.resolve(rel.split("/").pop() ?? "") as never);
      },
      text: (target) => {
        const read = this.#workspace.readText(target);
        return read.kind === "text" ? read.value : null;
      },
      translate: this.#translate,
    });
    return records.map((record) => Run.#roundOf(record, carriers));
  }

  /** One record's board cells — the ONE projection both a node line and a charter seat use.
   *  The two severity-derived cells (`findings` and `blockers`) and the blocking rows are
   *  produced HERE and nowhere else. */
  static #roundOf(record: RoundRecord, carriers: BoardCarriers): BoardRound {
    const content = carriers.contentOf(record);
    const blocking = Run.#blockingOf(content);
    const regrade = carriers.regradeOf(record);
    return {
      op: record.op,
      cycle: record.cycle,
      attempt: record.attempt,
      passed: record.verdict.targetAction,
      findings:
        content.kind === "content"
          ? { kind: "count", n: content.findings.length }
          : { kind: "unreadable" },
      blockers: Run.#blockersOf(record, content, blocking),
      blockerRows: blocking.slice(0, BLOCKER_ROWS).map(Run.#blockerRowOf),
      ...(regrade === undefined ? {} : { regrade }),
      notes: content.kind === "content" ? content.notes : [],
    };
  }

  /** The blocking findings a carrier holds, in the carrier's own order — the ONE severity
   *  read, so the count and the summary rows can never disagree. */
  static #blockingOf(content: CarrierContent): readonly RoundFinding[] {
    if (content.kind !== "content") return [];
    return content.findings.filter((finding) => finding.severity === "blocker");
  }

  /** One round's blocking state — the four branches in their written order: a review round's
   *  blocking count, then the family a ruling stopped the round in, then the unreadable
   *  carrier, then the clear round. The family is read off the ONE partition in the ledger,
   *  and the key is the STOP WORD — never the op (`implement` and `fix` rounds are stopped by
   *  rulings too). */
  static #blockersOf(
    record: RoundRecord,
    content: CarrierContent,
    blocking: readonly RoundFinding[],
  ): BlockerState {
    if (record.op === "review" && blocking.length > 0) {
      return { kind: "count", n: blocking.length };
    }
    const stop = Ledger.stopWordOf(record);
    if (stop !== null && Ledger.familyOf(stop) === "blocked") return { kind: "held" };
    if (content.kind === "unreadable") return { kind: "unreadable" };
    return { kind: "clear" };
  }

  /** One blocking finding's continuation cells — the carrier's three, absent ones omitted. */
  static #blockerRowOf(finding: RoundFinding): BlockerRow {
    return {
      ...(finding.section === undefined ? {} : { section: finding.section }),
      ...(finding.line === undefined ? {} : { line: finding.line }),
      ...(finding.summary === undefined ? {} : { summary: finding.summary }),
    };
  }

  /** One document line's header cells — read through the injected document face, or null when
   *  that face is unwired or the document does not read. */
  #docOf(target: string | null): BoardDoc | null {
    if (target === null || this.#board === null) return null;
    const facts = this.#board.docFacts(target as RepoPath);
    if (facts === null) return null;
    return {
      name: target.split("/").pop() ?? target,
      version: facts.version,
      title: facts.title,
    };
  }

  /** The `(type, key)` a line word's carriers resolve through — the wave line's ids are its
   *  own key, every other line word is both. */
  static #carrierTargetOf(word: string): { readonly type: string; readonly key: string } {
    const { kind, key } = RoundIdentity.splitLineWord(word);
    return { type: kind === "wave" ? "wave" : word, key };
  }

  /** A document line's target type — the line word IS the type word for a document line, so
   *  no second table is needed. */
  static docTypeOf(line: string): TargetType {
    return line as TargetType;
  }

  /** The three document lines a node board prints, in the board's order — the charter row,
   *  the judged document's row (its declared type word) and the plan's row. A line whose
   *  document the scene never resolved still gets its row: the absence is a printed cell,
   *  never a missing row, so a board's row set is the same on every tree. */
  static #docLinesOf(
    scene: FrameScene,
  ): readonly { readonly word: string; readonly doc: string | null }[] {
    return [
      {
        word: "charter",
        doc: scene.type === "charter" ? scene.doc : scene.charter,
      },
      { word: scene.pipeline.specType ?? "phase-spec", doc: scene.pipeline.specPath },
      { word: "plan", doc: scene.pipeline.planPath },
    ];
  }

  /** The tree's refusal as THIS workspace sees it — the phase's own standing refusal, or
   *  `absent` when another slug's record stands (that one is the other phase's fact). The
   *  unfiltered read (`Refusal#readRaw`) belongs to the release point, which clears the
   *  tree's fact rather than one workspace's view of it. */
  refusalOf(slug: string): RefusalState {
    return this.#refusal.read(slug);
  }
}
