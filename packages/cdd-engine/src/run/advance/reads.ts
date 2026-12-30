// packages/cdd-engine/src/run/advance/reads.ts
// The advance segment's PRODUCTION reads: every fact one dispatch step asks for, assembled
// from the graph the composition root hands in.
//
// INVARIANT — one step, one assembly: the pre-dispatch station rows and the dispatch frame
// are composed from ONE value record per frame (`DispatchValues.compose`), so the cells the
// gate judges and the cells the child receives can never be two different readings of one
// dispatch. Nothing here derives a fact a sibling already owns: the round identity comes from
// the frame, the artifact names from `ArtifactIdentity`, the log coordinate from the
// workspace, the host from `env/process`, the plan text from the injected read, the git facts
// from `env/vcs`, and the round-context declarations from the injected prompt band.
//
// The pre-dispatch stations are judged HERE because this is the producer of their input
// face: `no-host` reads the detected host, `carrier` reads the requested carrier's integrity,
// `dispatch-input` reads the round-context declarations' exigibility arms against the value
// record, `artifact` reads the ruling sidecar's own name judgment, and `skill-ref` resolves
// every reference key to an install row of the plugin roster. All of them answer the same
// closed `RowStation` vocabulary the gate refuses on.
//
// Rule zero (over the 200-line class limit): this class is the one adapter from the assembled
// four slices to ONE interface (`LifecycleReads`). Every member reads the same handful of
// collaborators, and splitting it would hand each half its own copy of the workspace, the
// ledger and the value assembly — the drift the one-assembly invariant exists to forbid. The
// material cells (`refs:` · `reach:` · `hot:`) ride here for the same reason: their own
// producers are this step's reads, and the token judgment they share lives in
// `ReferenceTable`, which owns the one invariant they need (one document, one judgment).
//
// Module-level exports are types, the catalog keys the material sections are named by, the ONE
// frame-free derivation this segment hands its producers (and its one attachment point), and the
// classes — zero behaviour-carrying bare functions.

import {
  type DocBodyProjection,
  docBodyOf,
  docBodyProjectionOf,
} from "../../docs/grammar/doc-body.ts";
import { MarkdownDocument } from "../../docs/grammar/markdown-document.ts";
import { TaskBlocks } from "../../docs/grammar/task-blocks.ts";
import type { DocType } from "../../docs/identity/types.ts";
import { declaredTypeOf, type JudgeInput, judgeInputOf, type Translate } from "../../docs/index.ts";
import type { FixDisposition } from "../../docs/judging/completion.ts";
import type { LedgerFacts } from "../../docs/judging/invariants.ts";
import { LedgerTaskSetRule } from "../../docs/judging/invariants.ts";
import { TaskGraph } from "../../docs/judging/task-graph.ts";
import type { DocWorld } from "../../docs/world.ts";
import type { Paths } from "../../env/index.ts";
import type { RepoPath } from "../../env/paths/root.ts";
import type { Clock } from "../../env/process/clock.ts";
import { isHostId } from "../../env/process/host.ts";
import { PluginRoster } from "../../env/provision/plugins.ts";
import type { GitClient } from "../../env/vcs/git.ts";
import { RoundLogLayout } from "../../env/workspace/round-log.ts";
import type { Workspace, WriteOutcome } from "../../env/workspace/workspace.ts";
import { assembleDispatchFrame, type PromptBandLine } from "../dispatch/frame-assembly.ts";
import { Handoff, type JudgedRecord, type RoundFinding } from "../dispatch/handoff.ts";
import type { InFlightState } from "../dispatch/inflight.ts";
import { type ArtifactSnapshot, DispatchValues } from "../dispatch/values.ts";
import type {
  DispatchRowReading,
  DocJudgment,
  PlanLedgerTarget,
  PreFlightContext,
  RouteHead,
} from "../gate/preflight.ts";
import { type ArtifactRead, ArtifactReads } from "../ledger/artifact-reads.ts";
import { ArtifactIdentity, type Artifacts } from "../ledger/artifacts.ts";
import { CarrierLine } from "../ledger/carrier-line.ts";
import { ROUND_OPS, RoundIdentity, type RoundOp } from "../ledger/identity.ts";
import type { Ledger, RoundEnd, RoundLogTail, RoundRecord, WaveLine } from "../ledger/ledger.ts";
import { docTextDiffOf } from "./doc-text-diff.ts";
import type { FrameFacts } from "./frame.ts";
import {
  type BriefLanding,
  type DispatchFrameRead,
  type DocGrowthRead,
  type DocRevisionsRead,
  type EvidenceFile,
  Lifecycle,
  type LifecycleReads,
  type SnapshotRead,
} from "./lifecycle.ts";
import type { CarriedFacts, LinePhase } from "./line-phase.ts";
import type { NextHop } from "./next.ts";
import type { Pipeline } from "./pipeline.ts";
import { TargetFaces, type TargetType } from "./target-faces.ts";

/** The brief's three material labels — the catalog keys each appended section is named by. */
const REFS_LABEL_KEY = "surface.render.material.refs.label";
const REACH_LABEL_KEY = "surface.render.material.reach.label";
const HOT_LABEL_KEY = "surface.render.material.hot.label";

/** The changed-line list's ceiling — past it the list stops and names the total. */
const REACH_LINE_LIMIT = 12;

/** The finding count one `hot:` section must reach before it prints. The gate counts FINDINGS,
 *  never rounds: one round landing three findings on a section is the stronger signal. */
const HOT_THRESHOLD = 3;

/**
 * THE frozen-set derivation — frame-free and pure: the target type, the judged document's own
 * bytes and the ledger's wave rows in, the document's task ids whose task set a wave has
 * CLOSED out. Every producer of a `next:` value and the dispatch face itself call THIS
 * function, so the set the gate declares and the set the instruction carries cannot be two
 * readings.
 *
 * Two DIFFERENT facts answer two different questions, and neither may read the other: whether
 * a wave closed is the historical snapshot's own shape (`WaveLine#planTasks` is null while the
 * wave is open and non-null once it closed, written once by `Ledger#closeWave`), while WHICH
 * blocks that closure froze is the wave row's own task ids (`WaveLine#taskIds`, off the line
 * word). The snapshot's CONTENT is the plan's whole task set at closure time, never the blocks
 * the closure covered — reading it would freeze every block the plan already declared,
 * including waves never dispatched. The current closure state (`LinePhase#waveClosedAt`) is a
 * third reading and deliberately unused: a recomputed wave layer would flip a block back to
 * unfrozen and launder the very edit the freeze refuses.
 *
 * The TARGET TYPE is the gate, and the empty answer is a fact about the target rather than
 * about the document: only a `plan` target derives a set, so a `phase-spec` / `standalone-spec` /
 * `charter` target — even one whose `plan:` names a plan full of task blocks — answers the
 * empty set, as does a `wave` / `branch` target. No read face is opened here either: the
 * caller hands the text it already holds, so the derivation opens no file, reads no clock and
 * touches no ledger of its own.
 */
export const frozenSetOf = (
  type: TargetType,
  text: string | null,
  waves: readonly WaveLine[],
): readonly number[] => {
  if (type !== "plan" || text === null) return [];
  const closed = new Set<number>();
  for (const line of waves) {
    if (line.planTasks === null) continue;
    for (const id of line.taskIds) closed.add(id);
  }
  if (closed.size === 0) return [];
  return TaskBlocks.parse(text)
    .blocks()
    .map((block) => block.id)
    .filter((id) => closed.has(id))
    .sort((left, right) => left - right);
};

/**
 * The hop CARRYING the frozen-block set its own dispatch derived — the ONE attachment point, so
 * the capsule, both refusals and the board's `next:` row hand out the same cell off the same
 * derivation. The VALUE's shape is declared beside its other cells (`next.ts#NextHop`); this is
 * where a producer fills it, so the value's file carries no assembly and the set enters through
 * the producers that read the tree.
 *
 * An EMPTY set stays ABSENT: a face with nothing frozen hands out the hop it always handed out,
 * which is the value-side twin of "an empty set prints nothing".
 */
export const frozenHopOf = (hop: NextHop, blocks: readonly number[]): NextHop =>
  blocks.length === 0 ? hop : { ...hop, frozen: blocks };

/** One round-context declaration's exigibility arm, as the prompt band declares it. */
export interface ExigibleArmRead {
  readonly types: "always" | readonly string[];
  readonly when?: "program" | "identity";
}

/** One round-context line, as the prompt band declares it — the two cells the frame assembly
 *  reads plus the two the station row reads. */
export interface ContextDeclarationRead extends PromptBandLine {
  readonly path?: true;
  readonly requiredOn: readonly ExigibleArmRead[];
  readonly written?: "engine";
}

/** The prompt band face this file reads — the render face's own renderer satisfies it. */
export interface PromptBandReads {
  modes(): readonly string[];
  reviewTypes(): readonly string[];
  bandOf(
    family: "work" | "review",
    key: string,
  ): {
    readonly fixed: readonly string[];
    readonly returning: readonly string[];
    readonly layout: readonly ContextDeclarationRead[];
  };
  clauses(): Readonly<Record<string, string>>;
}

/** The brief face this file reads — `surface/render/brief.ts#BriefRenderer` satisfies it. */
export interface BriefReads {
  name(frame: FrameFacts): string;
  taskBody(text: string, blocks: TaskBlocks, tasks: readonly number[]): string;
  render(
    text: string,
    blocks: TaskBlocks,
    tasks: readonly number[],
    notes?: readonly string[],
  ): string;
}

/** The document face this file reads — the concrete `Documents` satisfies it. */
export type DocumentJudgment = Pick<DocJudgment, "judge" | "judgeLedger" | "ruleRows" | "closedAt">;

/** The station rows' wording — the word table's own cells, injected so this file spells no
 *  sentence. `identityWords` renders one round coordinate in the words plane's spelling. */
export interface StationWording {
  /** The station → conclusion join (` · `). */
  readonly join: string;
  /** The `no-host` station's whole sentence. */
  readonly noHost: string;
  /** The `skill-ref` station's sentence template — `{keys}` is the unresolved key list. */
  readonly skillRef: string;
  readonly dispatchInput: {
    readonly station: string;
    readonly segment: string;
    readonly separator: string;
  };
  readonly artifact: {
    readonly invalid: string;
    readonly reason: string;
    readonly derived: string;
    readonly found: string;
    readonly identity: string;
    readonly foundJoin: string;
    readonly emptyFound: string;
    readonly repair: readonly string[];
  };
  /** The capability sentence's frozen-block clause, composed by the words plane — ` except
   *  blocks {3, 7}`, and the empty string when nothing is frozen. This segment carries the
   *  result; it spells neither the clause nor the block list. */
  planFreezeClause(blocks: readonly number[]): string;
  identityWords(round: RoundIdentity): string;
}

/** One round's coordinate — the three cells a carrier's name is rendered from. A booked
 *  record carries them, and a round that is still being booked carries them on its frame. */
export interface RoundCoordinate {
  readonly op: "implement" | "review" | "fix";
  readonly cycle: number;
  readonly attempt: number;
}

/** The requesting carrier one fix frame resolves — the three-branch priority's answer. `path`
 *  is the carrier the dispatch names (`null` when a record resolves none, and off the fix
 *  face); `record` is the same-cycle review record it answers, `null` on the flag and family
 *  branches; `identity` is the coordinate its ruling sidecar is named from. */
export interface RequestingCarrierRead {
  readonly path: string | null;
  readonly record: RoundRecord | null;
  readonly identity: RoundIdentity | null;
}

/**
 * CarrierReads — one line's checked carrier read. Invariant: a record's carrier path is the
 * name its own round identity renders (the finalized carrier, else the draft the round wrote),
 * and the bytes are judged by `Handoff`'s read-back with a digest check on the record's own
 * digest — a tampered carrier throws, never reads as the round's facts.
 */
export class CarrierReads {
  readonly #workspace: Workspace;

  constructor(opts: { readonly workspace: Workspace }) {
    this.#workspace = opts.workspace;
  }

  /** The carrier path a round resolves, repo-relative; null when neither name is on disk. */
  pathOf(line: string, record: RoundCoordinate): RepoPath | null {
    const identity = CarrierReads.identityOf(line, record);
    for (const kind of ["final", "draft"] as const) {
      const rel = this.#workspace.relOf(ArtifactIdentity.nameOf(identity, kind));
      if (this.#textOf(rel) !== null) return rel;
    }
    return null;
  }

  /** One record's carrier facts, as the line walk reads them. The PERSISTED carrier is read
   *  for its facts, not judged: the strict draft read-back (`Handoff.read`) belongs to the
   *  round that just dispatched, while a line's history may hold carriers an older engine
   *  wrote with fewer cells — a line that refused to route over them would read a finished
   *  round as unfinished. The digest check is the board's round-token read and the dispatch
   *  station's, never this walk's. */
  factsOf(line: string, record: RoundCoordinate): CarriedFacts {
    const path = this.pathOf(line, record);
    const text = path === null ? null : this.#textOf(path);
    if (path === null || text === null) return CarrierReads.#unread(record);
    let draft: unknown;
    try {
      draft = JSON.parse(text);
    } catch {
      return CarrierReads.#unread(record);
    }
    const identity = CarrierReads.identityOf(line, record);
    const status = (draft as { readonly status?: unknown } | null)?.status;
    return {
      readable: true,
      findings: record.op === "review" ? Handoff.findingsOf(draft) : null,
      status: status === "APPROVED" || status === "BLOCKED" ? status : null,
      // The judge plane's ONE conclusion cell, set HERE and nowhere else: a parsed draft that
      // does not declare `findings` in its own shape handed over no conclusion, whatever else
      // it wrote. The work plane sets no such cell — its `status` already carries that fact, so
      // a reader comparing planes would be writing the same condition twice.
      ...(record.op === "review"
        ? { concluded: Handoff.declaresConclusion(draft, Handoff.planeOf(record.op)) }
        : {}),
      ...(record.op === "review"
        ? {
            requesting: {
              reviews: String(path),
              rulings: String(this.#workspace.relOf(ArtifactIdentity.nameOf(identity, "rulings"))),
            },
          }
        : {}),
      ...(record.op === "fix"
        ? {
            dispositions: CarrierReads.#dispositionsOf(
              (draft as { dispositions?: unknown }).dispositions,
            ),
          }
        : {}),
    };
  }

  /** The facts of a carrier that was NOT read — the coordinate resolved no file, or the bytes
   *  do not parse. A judge round states the FALSE conclusion cell explicitly (nothing declared
   *  a conclusion because nothing was read); the work plane declares none. */
  static #unread(record: RoundCoordinate): CarriedFacts {
    return {
      findings: null,
      status: null,
      readable: false,
      ...(record.op === "review" ? { concluded: false } : {}),
    };
  }

  /** The round identity one line/record pair spells. */
  static identityOf(line: string, record: RoundCoordinate): RoundIdentity {
    return new RoundIdentity({
      line,
      op: record.op,
      cycle: record.cycle,
      attempt: record.attempt,
    });
  }

  /** One repo-relative file's text, through the workspace's ONE material read. */
  #textOf(rel: RepoPath): string | null {
    const read = this.#workspace.readText(rel);
    return read.kind === "text" ? read.value : null;
  }

  /** One draft's dispositions as the fix criterion reads them — the declared decision
   *  vocabulary only; a row whose status is anything else is handed over unchanged so the
   *  criterion's own shape refusal names it (this read judges no table). */
  static #dispositionsOf(value: unknown): Readonly<Record<string, FixDisposition>> | null {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
    const rows: Record<string, FixDisposition> = {};
    for (const [key, row] of Object.entries(value as Record<string, unknown>)) {
      const cell = (row ?? {}) as { readonly status?: unknown; readonly reason?: unknown };
      rows[key] = {
        status: (cell.status === "rejected" ? "rejected" : "fixed") as FixDisposition["status"],
        ...(typeof cell.reason === "string" ? { reason: cell.reason } : {}),
      };
    }
    return rows;
  }
}

/** One code-span token of a document: its text and the 1-based line it sits on. */
export interface CodeSpan {
  readonly token: string;
  readonly line: number;
}

/**
 * ReferenceTable — one document's `refs:` table. Invariant: every token that passes the shape
 * test is judged exactly ONCE and lands on exactly one side of the table, so the brief's
 * section and the `--dry-run` row are one answer printed twice, never two judgments.
 *
 * The shape is the document's own spelling, not a grammar: `path(#segment)*` where the path
 * holds a `/` and ends with a known extension. That is the rule that keeps a member access
 * (`end.cause`) and a bare file name (`progress.json`) out of the table entirely — they are
 * neither resolved nor unresolved, because the table counts the FILES AND SYMBOLS a document
 * references, not every dotted word it happens to contain.
 */
export class ReferenceTable {
  /** The known tails a token's path must end with. */
  static readonly EXTENSIONS: readonly string[] = [".ts", ".md", ".json", ".yml"];

  /** The two bases a path is tried against, in this order: the repository root first, then the
   *  engine slice's own root (a spec spells `run/advance/reads.ts`, a plan spells
   *  `packages/cdd-engine/src/run/advance/reads.ts`, and both are legal in one table). Only
   *  these two: a third guess would judge a coordinate no reader of the document could
   *  reproduce. */
  static readonly BASES: readonly string[] = ["", "packages/cdd-engine/src"];

  readonly #world: DocWorld;
  readonly #text: string;
  readonly #translate: Translate;

  constructor(opts: {
    readonly world: DocWorld;
    readonly text: string;
    readonly translate: Translate;
  }) {
    this.#world = opts.world;
    this.#text = opts.text;
    this.#translate = opts.translate;
  }

  /** Every token one text's INLINE-CODE spans carry, in document order, filtered to the
   *  reference shape — the ONE extraction both `refs:` and `reach:` read. The spans come from
   *  the parsed document, never from a first-backtick guess. */
  static spansOf(text: string): readonly CodeSpan[] {
    const spans: CodeSpan[] = [];
    for (const node of MarkdownDocument.parse(text).collect("inlineCode")) {
      const line = node.position?.start?.line;
      const token = typeof node.value === "string" ? node.value.trim() : "";
      if (line === undefined || ReferenceTable.#shapeOf(token) === null) continue;
      spans.push({ token, line });
    }
    return spans;
  }

  /** The table's bytes: the counts line, then one row per unresolved token with its host line.
   *  The label is the CALLER's (the brief prepends it, the preview's own row is the same
   *  bytes), so the table stays one value both faces print byte for byte. */
  table(): string {
    const judged = new Map<string, { readonly line: number; readonly resolved: boolean }>();
    for (const span of ReferenceTable.spansOf(this.#text)) {
      if (judged.has(span.token)) continue;
      judged.set(span.token, { line: span.line, resolved: this.#resolves(span.token) });
    }
    const rows = [...judged.entries()];
    const unresolved = rows.filter(([, row]) => !row.resolved);
    const head = this.#translate("surface.render.material.refs.head", {
      resolved: rows.length - unresolved.length,
      unresolved: unresolved.length,
    });
    if (unresolved.length === 0) return head;
    const items = unresolved.map(([token, row]) =>
      this.#translate("surface.render.material.refs.item", { token, line: row.line }),
    );
    return `${head} — ${items.join("; ")}`;
  }

  /** Whether one token is on record: the path (on one of the two bases) and, when the token
   *  names a member, every segment as a plain substring of that file's text. Substring only —
   *  this judges what the file CONTAINS, never what any class scope says about it. */
  #resolves(token: string): boolean {
    const shape = ReferenceTable.#shapeOf(token);
    if (shape === null) return false;
    const rel = this.#pathOf(shape.path);
    if (rel === null) return false;
    if (shape.segments.length === 0) return true;
    const text = this.#world.read(rel);
    if (text === null) return false;
    return shape.segments.every((segment) => ReferenceTable.#segmentLivesIn(segment, text));
  }

  /** The first base that holds the path. */
  #pathOf(tokenPath: string): RepoPath | null {
    for (const base of ReferenceTable.BASES) {
      const rel = (base === "" ? tokenPath : `${base}/${tokenPath}`) as RepoPath;
      if (this.#world.exists(rel)) return rel;
    }
    return null;
  }

  /** One segment's presence: the trailing call / index brackets come off first (they name an
   *  invocation or a lookup, never a declaration), a segment that strips to nothing takes no
   *  part in the judgment, and a dotted segment is judged part by part. */
  static #segmentLivesIn(segment: string, text: string): boolean {
    const bare = ReferenceTable.#bareOf(segment);
    if (bare === "") return true;
    return bare
      .split(".")
      .filter((part) => part !== "")
      .every((part) => text.includes(part));
  }

  /** A segment with its trailing `(...)` and `[...]` groups removed — repeatedly, so
   *  `#member(args)[index]` reads as `member`. */
  static #bareOf(segment: string): string {
    let bare = segment;
    for (;;) {
      const next = bare.replace(/\([^()]*\)$/, "").replace(/\[[^[\]]*\]$/, "");
      if (next === bare) return bare;
      bare = next;
    }
  }

  /** A token's two halves, or null when the text is not a reference at all. */
  static #shapeOf(
    token: string,
  ): { readonly path: string; readonly segments: readonly string[] } | null {
    if (token === "" || /\s/.test(token)) return null;
    const [path, ...segments] = token.split("#");
    if (path === undefined || !path.includes("/")) return null;
    if (!ReferenceTable.EXTENSIONS.some((extension) => path.endsWith(extension))) return null;
    return { path, segments };
  }
}

/** The construction facts — every collaborator is the composition root's own instance. */
export interface AdvanceReadsOptions {
  readonly paths: Paths;
  readonly workspace: Workspace;
  readonly clock: Clock;
  readonly git: GitClient;
  readonly ledger: Ledger;
  readonly lines: LinePhase;
  readonly carriers: CarrierReads;
  readonly pipeline: Pipeline;
  readonly artifacts: Artifacts;
  readonly documents: DocumentJudgment;
  readonly world: DocWorld;
  readonly brief: BriefReads;
  readonly prompts: PromptBandReads;
  readonly wording: StationWording;
  /** The translation port for the material rows (`refs:` · `reach:` · `hot:`) this segment
   *  produces — injected from the composition root so the segment spells no sentence. */
  readonly translate: Translate;
  /** The dispatch host the one probe read ("" = no harness). */
  readonly host: () => string;
  /** The reference keys this dispatch must resolve to an install row — a READ, so the list the
   *  `skill-ref` station judges is an input of the step rather than a module reach inside it. */
  readonly refKeys: () => readonly string[];
  /** One repo-relative file's text, or null — the plan read. */
  readonly planText: (rel: RepoPath) => string | null;
  /** The base artifact's branch name, "" when absent. */
  readonly baseBranch: () => string;
}

/** One round-context cell the exigibility rows judged into a refusal. */
interface ExigibleCell {
  readonly token: string;
  readonly path: true | undefined;
  readonly written: "engine" | undefined;
  readonly reason: "target-absent" | "empty-value";
}

/**
 * AdvanceReads — the advance segment's production reads. Invariant: one step's value record is
 * composed once, and every read the step asks for answers from the collaborators it was
 * constructed with (see the file's header).
 */
export class AdvanceReads implements LifecycleReads {
  readonly #o: AdvanceReadsOptions;
  /** The frame the current step is reading — the cells whose read takes no frame (the plan's
   *  task set at closure) resolve against this ONE value, set by `preflight`. */
  #frame: FrameFacts | null = null;

  constructor(opts: AdvanceReadsOptions) {
    this.#o = opts;
  }

  // -------------------------------------------------------------------------
  // the gate context
  // -------------------------------------------------------------------------

  /** The gate context of one dispatch: the station rows, the plan/ledger bundle, the judged
   *  document, the frozen task blocks, the route head's step, the hop that step was read off
   *  and the tree's occupancy. The hop is carried as a VALUE: the bytes a `route` refusal
   *  prints are the surface's, never this segment's. */
  preflight(frame: FrameFacts, holding: InFlightState): PreFlightContext {
    this.#frame = frame;
    const artifact = this.#artifactOf(frame);
    // ONE read of the hop, handed to both cells that report it: the pair of words the
    // boundary compares and the hop a `route` refusal prints. A second `hopOf` here is how
    // the enforced step and the printed one start disagreeing.
    const hop = this.hopOf(frame);
    // The frozen set is read OFF that hop: the value the instruction carries and the cell the
    // gate declares are one derivation, never two.
    const frozen = hop.frozen ?? [];
    const values = this.#valuesOf(frame, this.#briefName(frame), artifact, frozen);
    return {
      type: frame.type,
      slug: frame.slug,
      op: AdvanceReads.#opOf(frame),
      cycle: frame.round,
      attempt: frame.attempt,
      ...(frame.cutover ? { cutover: true } : {}),
      inflight: AdvanceReads.#inflightOf(holding),
      graph: frame.graph,
      planLedger: this.#planLedgerOf(frame),
      doc: this.#docOf(frame),
      frozen,
      route: AdvanceReads.#routeHeadOf(hop),
      nextHop: hop,
      rows: this.#stationsOf(frame, values, artifact),
    };
  }

  /** The route head's step, as the dispatch boundary compares it — the ONE assembly of that
   *  cell, read off the very hop the board's `next:` row renders (so the instruction a reader
   *  sees and the one the gate enforces are one object). The verb goes through the tree's ONE
   *  fold (`run/advance/lifecycle.ts#Lifecycle.opOf`), which is what makes a head naming
   *  `branch-review` and a request for `review` the same step; the target is reduced to its
   *  TYPE, because which batch a wave names is the wave gate's row. A head naming no step
   *  answers `null` — there is no second step to be out of turn with. */
  static #routeHeadOf(hop: NextHop): RouteHead | null {
    const step = hop.hop;
    if (step === null || hop.target === null) return null;
    return { op: Lifecycle.opOf(step), type: hop.target.type };
  }

  // -------------------------------------------------------------------------
  // the dispatch input
  // -------------------------------------------------------------------------

  /** The dispatch's frame, assembled from the ONE value record and refused by name when the
   *  rendered prompt is empty. */
  dispatchFrame(frame: FrameFacts, briefPath: string): DispatchFrameRead {
    // The host row is the frame's own input — a dispatch without a harness has no argv form.
    // The pre-flight's `no-host` station refuses that tree before this read, so the answer
    // here is the declared refusal of an environment that moved under the step, never an
    // index into a table the empty string does not key.
    const host = this.#o.host();
    if (!isHostId(host)) return { kind: "no-host" };
    const artifact = this.#artifactOf(frame);
    const values = this.#valuesOf(
      frame,
      briefPath,
      artifact,
      frozenSetOf(frame.type, this.docText(frame), this.#o.ledger.waveLines()),
    );
    const identity = this.#identityOf(frame);
    const stem = ArtifactIdentity.nameOf(identity, "log").slice(0, -RoundLogLayout.SUFFIX.length);
    const workspace = this.#workspaceOf(frame);
    const log = workspace.roundLogOf(stem);
    // The prompt record's coordinate is a pure query — no directory is created until the
    // child's write entry actually runs.
    const promptRecord = workspace.promptRecordOf(stem);
    return assembleDispatchFrame({
      frame,
      briefPath: briefPath as RepoPath,
      values,
      prompts: this.#o.prompts,
      host,
      cwd: this.#o.paths.root.absolute,
      log: { file: this.#o.paths.root.resolve(log), path: log },
      promptRecord: {
        file: promptRecord.file,
        path: promptRecord.path,
        write: (text: string): void => {
          workspace.writePromptRecord(stem, text);
        },
      },
    });
  }

  /** The brief's six cells: its name, its bytes, the task-only projection a wave round binds,
   *  and the three MATERIAL sections appended at the render's end (`refs:` → `reach:` → `hot:`,
   *  each its own paragraph). Asynchronous because `reach:` needs a range read and the
   *  repository is a subprocess. The renderer's fourth parameter carries none of the three: the
   *  notes section is a different fact, and the production path passes `[]`, so anchoring on
   *  that heading would anchor on a heading no landed brief prints. */
  async brief(frame: FrameFacts): Promise<BriefLanding> {
    const text = frame.planText ?? "";
    const blocks = TaskGraph.blocksOrNull(text);
    const reviewed =
      blocks === null ? undefined : this.#o.brief.taskBody(text, blocks, frame.tasks);
    const rendered = blocks === null ? text : this.#o.brief.render(text, blocks, frame.tasks, []);
    const { refs, reach, hot } = await this.#materialsOf(frame);
    const sections = [refs, reach, hot].filter(
      (section): section is string => section !== undefined,
    );
    return {
      name: this.#briefName(frame),
      content:
        sections.length === 0 ? rendered : `${rendered.trimEnd()}\n\n${sections.join("\n\n")}\n`,
      ...(reviewed === undefined ? {} : { reviewed }),
      ...(refs === undefined ? {} : { refs }),
      ...(reach === undefined ? {} : { reach }),
      ...(hot === undefined ? {} : { hot }),
    };
  }

  /** The three material sections of one brief — each ABSENT when the round has nothing to say,
   *  so an absent cell shortens the brief by one paragraph instead of printing an empty row.
   *  `refs` is the table of the document this round judges; `reach` and `hot` are the wave
   *  face's own materials, because a brief lands nowhere else. */
  async #materialsOf(frame: FrameFacts): Promise<{ refs?: string; reach?: string; hot?: string }> {
    const refs = this.refsOf(frame);
    const section = refs === "" ? undefined : refs;
    if (!TargetFaces.advancesBatch(frame.type))
      return section === undefined ? {} : { refs: section };
    const reach = await this.#reachOf(frame);
    const hot = this.#hotOf(frame);
    return {
      ...(section === undefined ? {} : { refs: section }),
      ...(reach === "" ? {} : { reach }),
      ...(hot === "" ? {} : { hot }),
    };
  }

  /** The `reach:` section — the tokens this range CHANGED and the other lines of the same
   *  document that still mention them. Four landings, and they are not folded: `absent` (no
   *  earlier baseline, or no target document) prints nothing; `unreadable` prints a section
   *  that says the range could not be read; a range that changed no token prints nothing (that
   *  is not an empty list, it is no change to report); and a range that changed tokens prints
   *  one line per token, whose list MAY be empty ("nothing else mentions this" is a fact). */
  async #reachOf(frame: FrameFacts): Promise<string> {
    const growth = await this.docGrowthOf(frame, this.#earlierBaseOf(frame));
    if (growth.kind === "absent") return "";
    const label = this.#o.translate(REACH_LABEL_KEY);
    if (growth.kind === "unreadable") {
      return `${label} ${this.#o.translate("surface.render.material.reach.unreadable")}`;
    }
    const text = this.docText(frame);
    if (text === null || growth.changedLines.length === 0) return "";
    const spans = ReferenceTable.spansOf(text);
    const changed = new Set(growth.changedLines);
    const tokens = [
      ...new Set(spans.filter((span) => changed.has(span.line)).map((span) => span.token)),
    ];
    return tokens
      .map(
        (token) =>
          `${label} ${this.#o.translate("surface.render.material.reach.changed", {
            token,
            mentions: this.#mentionsOf(spans, token, changed),
          })}`,
      )
      .join("\n");
  }

  /** The OTHER lines of one document that mention one token — the list is bounded, and a
   *  bounded list names its total so a long document cannot grow the row. */
  #mentionsOf(spans: readonly CodeSpan[], token: string, changed: ReadonlySet<number>): string {
    const lines = [
      ...new Set(
        spans
          .filter((span) => span.token === token && !changed.has(span.line))
          .map((span) => span.line),
      ),
    ].sort((left, right) => left - right);
    if (lines.length === 0) return this.#o.translate("surface.render.material.reach.none");
    const shown = lines.slice(0, REACH_LINE_LIMIT);
    const rest =
      lines.length > shown.length
        ? ` · … · ${this.#o.translate("surface.render.material.reach.total", {
            count: lines.length,
          })}`
        : "";
    return `${shown.join(" · ")}${rest}`;
  }

  /** The `hot:` rows — this LINE's own review carriers, aggregated by section. The gate reads
   *  the finding COUNT and never the round count (one round landing three findings on a
   *  section is the stronger signal), while both numbers print; a finding's `line` rides the row
   *  for display and never enters the key, because it stops meaning anything the moment the
   *  document is edited. */
  #hotOf(frame: FrameFacts): string {
    if (frame.doc === null) return "";
    interface Bucket {
      count: number;
      readonly rounds: Set<string>;
      readonly lines: Set<number>;
    }
    const buckets = new Map<string, Bucket>();
    for (const record of this.#recordsOf(frame)) {
      if (record.op !== "review" || !AdvanceReads.#before(record, frame)) continue;
      const round = `${record.cycle}.${record.attempt}`;
      for (const finding of this.#findingsOf(frame, record) ?? []) {
        const section = finding.section;
        if (section === undefined) continue;
        const bucket = buckets.get(section) ?? { count: 0, rounds: new Set(), lines: new Set() };
        bucket.count += 1;
        bucket.rounds.add(round);
        if (finding.line !== undefined) bucket.lines.add(finding.line);
        buckets.set(section, bucket);
      }
    }
    return [...buckets.entries()]
      .filter(([, bucket]) => bucket.count >= HOT_THRESHOLD)
      .sort(([leftSection, left], [rightSection, right]) =>
        left.count === right.count
          ? leftSection.localeCompare(rightSection)
          : right.count - left.count,
      )
      .map(([section, bucket]) => {
        const hits =
          bucket.lines.size === 0
            ? ""
            : ` · ${this.#o.translate("surface.render.material.hot.lines", {
                lines: [...bucket.lines].sort((a, b) => a - b).join(", "),
              })}`;
        return `${this.#o.translate(HOT_LABEL_KEY)} ${this.#o.translate(
          "surface.render.material.hot.line",
          {
            doc: String(frame.doc),
            section,
            findings: bucket.count,
            rounds: bucket.rounds.size,
          },
        )}${hits}`;
      })
      .join("\n");
  }

  /** The baseline `reach:` measures from — the snapshot coordinate of the record booked
   *  IMMEDIATELY before this frame on this line, rebuilt from that record's own op/cycle/attempt
   *  and the line key (never its `dispatchBase`). A nullable answer is the `absent` baseline: no
   *  earlier round has no snapshot to measure from. Never this round's own record (a brief is
   *  assembled before the round is booked, so its own snapshot does not exist yet). */
  #earlierBaseOf(frame: FrameFacts): string | null {
    // The shared `(cycle, op order, attempt)` key (D7) decides the previous round: the ledger's
    // own `(cycle, attempt)` order cannot separate ops booked at the same coordinate, so the
    // latest record strictly before this frame is chosen under that key, not by array position.
    const record = AdvanceReads.#latestBeforeOf(this.#recordsOf(frame), frame);
    if (record === undefined) return null;
    return ArtifactIdentity.nameOf(
      new RoundIdentity({
        line: frame.key,
        op: record.op,
        cycle: record.cycle,
        attempt: record.attempt,
      }),
      "snapshot",
    );
  }

  /** The dispatched brief's landing — the workspace's own text write face. */
  writeText(name: string, content: string): WriteOutcome {
    return this.#workspaceOf(this.#frame).writeText(name, content);
  }

  // -------------------------------------------------------------------------
  // the round's own facts
  // -------------------------------------------------------------------------

  /** The checked read of the round this frame dispatched — findings, work status and the fix
   *  facts, from the carrier the ledger resolved for it. A digest mismatch throws there. */
  async carried(frame: FrameFacts): Promise<CarriedFacts> {
    // The round being booked is not in the ledger yet — the carrier's coordinate is the
    // FRAME's own, which is the same identity the booking writes next.
    return this.#o.carriers.factsOf(this.#lineWordOf(frame), {
      op: AdvanceReads.#opOf(frame),
      cycle: frame.round,
      attempt: frame.attempt,
    });
  }

  /** The findings of the most recent judged record carrying a non-empty set — the regrade
   *  judgment's reference. */
  priorFindings(frame: FrameFacts): readonly RoundFinding[] {
    const earlier: JudgedRecord[] = [];
    for (const record of this.#recordsOf(frame)) {
      if (!AdvanceReads.#before(record, frame)) continue;
      earlier.push({ findings: this.#findingsOf(frame, record) });
    }
    return Handoff.priorFindingsOf(earlier);
  }

  /** The plan's task set, read at the closure point. */
  planTasks(): readonly number[] {
    const frame = this.#requireFrame();
    const blocks = TaskGraph.blocksOrNull(frame.planText ?? "");
    return blocks === null ? [] : blocks.blocks().map((block) => block.id);
  }

  /** The judged document's current FILE bytes — the review line's digest binding. */
  docText(frame: FrameFacts): string | null {
    return frame.doc === null ? null : this.#readRel(frame.doc);
  }

  /** The snapshot coordinate one frame's dispatch owns — pure frame identity (line, op, cycle,
   *  attempt), never the bound document. */
  snapshotNameOf(frame: FrameFacts): string {
    return ArtifactIdentity.nameOf(this.#identityOf(frame), "snapshot");
  }

  /** The snapshot the dispatch lands before the child starts: the bound document projected onto
   *  its reviewed body. A frame with no bound document answers `absent`; a bound document that
   *  cannot be read keeps its coordinate and answers `text: null`. */
  snapshotOf(frame: FrameFacts): SnapshotRead {
    if (frame.doc === null) return { kind: "absent" };
    const raw = this.docText(frame);
    return {
      name: this.snapshotNameOf(frame),
      text: raw === null ? null : docBodyOf(raw),
    };
  }

  /** The `refs:` table of the document this round JUDGES — the ONE production point, read by
   *  the brief's appended section and by the `--dry-run` row alike, so the two faces cannot
   *  disagree about which reference is stale (and a face prints the answer verbatim: it is a
   *  row already, label included). The bytes are `frame.doc`'s, never the brief's plan text: on
   *  a spec round the plan text is the slug-derived PLAN, not the spec under review. A frame
   *  with no target document answers the empty string — no document, no table. */
  refsOf(frame: FrameFacts): string {
    const text = this.docText(frame);
    if (text === null) return "";
    return `${this.#o.translate(REFS_LABEL_KEY)} ${new ReferenceTable({
      world: this.#o.world,
      text,
      translate: this.#o.translate,
    }).table()}`;
  }

  /** Whether the tree holds a record a dispatch may take over — the authorization's own fact,
   *  answered off the state's three arms: a record that reads DEAD (written by a holder that is
   *  gone), a record that cannot be READ at all, and a leftover carrier with no record behind
   *  it. Identity takes no part: a dead record naming another round is still takeable, and only
   *  the counter asks which round it named (`namesThisRound`). A LIVE holder answers false — the
   *  one reading this leg never crosses. */
  takeable(holding: InFlightState): boolean {
    if (holding.kind === "held") return !holding.alive;
    if (holding.kind === "corrupt") return true;
    return holding.locked;
  }

  /** Whether a standing record NAMES the round this frame dispatches — the four identity cells
   *  all equal. The answer decides one thing only: whether taking that record over is this
   *  round's abort, so the killed attempt lands on the counter that names it. It authorizes
   *  nothing; a record of another round is taken over all the same. */
  namesThisRound(frame: FrameFacts, holding: InFlightState): boolean {
    if (holding.kind !== "held") return false;
    const record = holding.record;
    return (
      record.slug === frame.slug &&
      record.phase === frame.phase &&
      record.cycle === frame.round &&
      record.attempt === frame.attempt
    );
  }

  /** Whether the drifted line asks for a reopen — the takeover's second leg. Drift alone is
   *  not enough: the line's LEDGER route must also sit at the pending fix the reopen resolves,
   *  read without the document so the drift-overridden `review` phase never masks it. */
  reopenRequested(frame: FrameFacts): boolean {
    const drifted =
      frame.type === "wave"
        ? this.#o.lines.briefDriftedAt(frame.key)
        : this.#o.lines.reopenedAt(frame.key, frame.type, frame.doc);
    if (!drifted) return false;
    return this.#o.lines.pendingFixAt(frame.key, frame.type);
  }

  /** The requesting review's carrier, as a fix round reads it — its findings and the two
   *  coordinates the fix hop carries. Empty off the fix face and when the carrier resolves no
   *  path (an unresolvable name has no findings to read). */
  requesting(frame: FrameFacts): {
    readonly findings: readonly RoundFinding[];
    readonly reviews?: string;
    readonly rulings?: string;
  } {
    const requester = this.#requesterOf(frame);
    if (requester?.path == null) return { findings: [] };
    const text = this.#readRel(requester.path);
    const read = text === null ? null : Handoff.read(text, "judge");
    return {
      findings: read !== null && read.kind === "compliant" ? Handoff.findingsOf(read.draft) : [],
      reviews: requester.path,
      ...(requester.identity === null
        ? {}
        : { rulings: String(this.#relOfName(requester.identity, "rulings")) }),
    };
  }

  // -------------------------------------------------------------------------
  // the git and evidence facts
  // -------------------------------------------------------------------------

  /** The commits this round's group produced since its baseline. */
  async commits(base: string): Promise<number> {
    return (await this.#o.git.commitsSince(base)).length;
  }

  /** The group's recorded dispatch baseline — the earliest round record's own cell. */
  groupBase(frame: FrameFacts): string | null {
    for (const record of this.#recordsOf(frame)) {
      if (record.dispatchBase !== null) return record.dispatchBase;
    }
    return null;
  }

  /** The HEAD this dispatch starts from — measured once per step. */
  async head(): Promise<string | null> {
    return this.#o.git.head();
  }

  /** Whether THIS round's own bytes moved the input the round binds: the baseline snapshot's
   *  body against the current document's projected body. `null` is the unmeasured state (no
   *  baseline, no bound document, or a side that exists but cannot be read). A missing current
   *  document is a change (a deletion), never `false`. */
  async touchedDoc(frame: FrameFacts, base: string | null): Promise<boolean | null> {
    if (frame.doc === null || base === null) return null;
    const snapshot = this.#snapshotBasisOf(frame, base);
    if (snapshot.kind !== "ok") return null;
    const current = this.#currentDocOf(frame);
    if (current.kind !== "ok") return null;
    if (current.deleted) return true;
    return current.body !== snapshot.body;
  }

  /** The target document's growth across ONE explicit range, measured from a baseline snapshot.
   *  The baseline is an ARGUMENT and never read off the frame: the two readers ask different
   *  questions of the same read (the booking this round's snapshot, the `reach:` cell the previous
   *  round's). Three answers, never two — `absent` (no baseline or no target document) and
   *  `unreadable` (a snapshot or current document that exists but cannot be read) both stay out
   *  of `range`, so a zero count can only ever mean a measured, unchanged document. The changed
   *  lines are mapped through the current projection back to the original document's 1-based
   *  lines. */
  async docGrowthOf(frame: FrameFacts, base: string | null): Promise<DocGrowthRead> {
    if (frame.doc === null || base === null) return { kind: "absent" };
    const snapshot = this.#snapshotBasisOf(frame, base);
    if (snapshot.kind !== "ok") return snapshot;
    const current = this.#currentDocOf(frame);
    if (current.kind !== "ok") return current;
    const diff = docTextDiffOf(snapshot.body, current.body);
    const changedLines =
      current.projection === null
        ? diff.changedLines
        : diff.changedLines.map((line) => current.projection!.lineOf(line));
    return { kind: "range", added: diff.added, removed: diff.removed, changedLines };
  }

  /** Both revisions of the round's target document — the dispatch snapshot and the current
   *  document, both projected onto their bodies. ONE relativized coordinate feeds the current
   *  read (the same basis `touchedDoc` measures), so a round is never judged on a path it did not
   *  touch. A missing current document answers the empty text: a deleted document is a changed
   *  document, so the judgment reads the absence rather than skipping it. */
  async docRevisionsOf(frame: FrameFacts, base: string | null): Promise<DocRevisionsRead> {
    if (frame.doc === null || base === null) return { kind: "absent" };
    const snapshot = this.#snapshotBasisOf(frame, base);
    if (snapshot.kind !== "ok") return snapshot;
    const current = this.#currentDocOf(frame);
    if (current.kind !== "ok") return current;
    return {
      kind: "revisions",
      path: String(this.#o.paths.root.relativize(frame.doc)),
      base: snapshot.body,
      head: current.body,
    };
  }

  /** Read the baseline snapshot's projected body: absent when the snapshot does not exist,
   *  unreadable when it exists but cannot be read. */
  #snapshotBasisOf(
    frame: FrameFacts,
    base: string,
  ):
    | { readonly kind: "ok"; readonly body: string }
    | { readonly kind: "absent" }
    | { readonly kind: "unreadable" } {
    const rel = this.#workspaceOf(frame).relOf(base);
    if (!this.#o.world.exists(rel)) return { kind: "absent" };
    const text = this.#readRel(rel);
    return text === null ? { kind: "unreadable" } : { kind: "ok", body: text };
  }

  /** Read the current document and project it once. A missing current document is the empty
   *  body with `deleted: true`; a document that exists but cannot be read is `unreadable`. */
  #currentDocOf(frame: FrameFacts):
    | {
        readonly kind: "ok";
        readonly body: string;
        readonly projection: DocBodyProjection | null;
        readonly deleted: boolean;
      }
    | { readonly kind: "unreadable" } {
    if (frame.doc === null) throw new Error("AdvanceReads: a document read ran without a document");
    const rel = this.#o.paths.root.relativize(frame.doc);
    if (!this.#o.world.exists(rel)) {
      return { kind: "ok", body: "", projection: null, deleted: true };
    }
    const raw = this.#readRel(rel);
    if (raw === null) return { kind: "unreadable" };
    const projection = docBodyProjectionOf(raw);
    return { kind: "ok", body: projection.body, projection, deleted: false };
  }

  /** The round's test-evidence file, read once — the artifact identity's own name. */
  evidence(frame: FrameFacts): EvidenceFile {
    const identity = this.#identityOf(frame);
    const name = ArtifactIdentity.nameOf(identity, "evidence");
    return {
      target: String(this.#o.workspace.relOf(name)),
      read: Handoff.evidenceOf(this.#o.workspace.readJson(name)),
    };
  }

  /** The tail of the round log at the coordinate the dispatch answered — a NEW read, because
   *  the stopping fact is only useful beside the bytes that explain it. TWO limits bind, and
   *  whichever binds first wins: the last `LOG_TAIL_LINES` lines, within `LOG_TAIL_BYTES` of
   *  UTF-8. A line too long for the whole ceiling keeps its HEAD (a prefix — a tail cut would
   *  print the middle of the failure), pulled back off a multi-byte boundary so no code point
   *  is split, and blank lines are kept as blank lines: they are where a log's structure lives.
   *  A coordinate that cannot be read answers the declared `unreadable` value, never an empty
   *  list — "the log held nothing" and "the log could not be read" are two facts. */
  logTailOf(log: string): RoundLogTail {
    const read = this.#o.workspace.readText(log as RepoPath);
    if (read.kind !== "text") return { kind: "unreadable" };
    return AdvanceReads.#tailOf(read.value);
  }

  /** The ONE sentence a round's ending is explained by — the message both hard entries that
   *  quote the ending book, and the very bytes the capsule's `reason:` cell prints. The two
   *  empty tails have two sentences, divided by the ANSWER's arm and never by the log's size:
   *  a tail that read with no non-blank line left the round without output, while a coordinate
   *  that could not be read says exactly that (the coordinate may come from `Child#openLog`'s
   *  fail-open arm, so the record points at the file without guaranteeing it opens). A tail
   *  WITH content answers its LAST non-blank line, cut to `END_NOTE_CHARS` CHARACTERS — a
   *  character ceiling, deliberately not the tail's own 4 KB byte ceiling: the two limits are
   *  different facts, and the note stays inside the line the tail kept. */
  endNoteOf(end: RoundEnd): string {
    if (end.logTail.kind === "unreadable") return AdvanceReads.END_NOTE_UNREADABLE;
    const last = [...end.logTail.lines].reverse().find((line) => line.trim() !== "");
    if (last === undefined) return AdvanceReads.END_NOTE_EMPTY;
    return [...last].slice(0, AdvanceReads.END_NOTE_CHARS).join("");
  }

  /** The character ceiling of one end note — see `endNoteOf` for why it is not a byte count. */
  static readonly END_NOTE_CHARS = 200;

  /** The empty-tail sentence: the tail READ and held no non-blank line. */
  static readonly END_NOTE_EMPTY = "the round left no output in its log tail";

  /** The unreadable-tail sentence: the coordinate answered no bytes at all. */
  static readonly END_NOTE_UNREADABLE =
    "the round log could not be read, so the last thing it said is unknown";

  /** The line ceiling of one tail — the reader's own declaration. */
  static readonly LOG_TAIL_LINES = 20;

  /** The byte ceiling of one tail, in UTF-8 bytes. */
  static readonly LOG_TAIL_BYTES = 4096;

  /** One log's last lines within both ceilings, blank lines kept. The walk runs BACKWARDS
   *  from the end, so the newest line always survives and the oldest dropped is the boundary
   *  the two limits meet. */
  static #tailOf(text: string): RoundLogTail {
    const lines = text.split("\n");
    // A trailing newline CLOSES the last line rather than opening an empty one.
    if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
    const kept: string[] = [];
    let bytes = 0;
    for (const line of lines.slice(-AdvanceReads.LOG_TAIL_LINES).reverse()) {
      const size = AdvanceReads.#utf8SizeOf(line);
      const joined = kept.length === 0 ? size : bytes + 1 + size;
      if (joined <= AdvanceReads.LOG_TAIL_BYTES) {
        kept.unshift(line);
        bytes = joined;
        continue;
      }
      // The first line that does not fit alone takes the whole ceiling as its head, and ends
      // the walk: everything earlier is older than the bytes the ceiling already bought.
      if (kept.length === 0) {
        kept.unshift(AdvanceReads.#headOf(line, AdvanceReads.LOG_TAIL_BYTES));
      }
      break;
    }
    return { kind: "tail", lines: kept };
  }

  /** One text's length in UTF-8 bytes — measured per code point, so a multi-byte character
   *  is never counted as one byte. */
  static #utf8SizeOf(text: string): number {
    let size = 0;
    for (const char of text) size += AdvanceReads.#utf8SizeOfChar(char);
    return size;
  }

  /** One code point's UTF-8 length. */
  static #utf8SizeOfChar(char: string): number {
    const code = char.codePointAt(0) ?? 0;
    if (code < 0x80) return 1;
    if (code < 0x800) return 2;
    return code < 0x10000 ? 3 : 4;
  }

  /** The HEAD of one line within a byte ceiling — a prefix cut at a code-point boundary, so
   *  the answer is always valid text and never half a character. */
  static #headOf(line: string, limit: number): string {
    let bytes = 0;
    let head = "";
    for (const char of line) {
      const size = AdvanceReads.#utf8SizeOfChar(char);
      if (bytes + size > limit) break;
      bytes += size;
      head += char;
    }
    return head;
  }

  /** The line's ONE next hop — the very object the board's `next:` row renders, carrying the
   *  frozen-block set this frame derives. The capsule and both refusals read their hop here, so
   *  the set travels with every value they print; an empty set travels as no cell at all. */
  hopOf(frame: FrameFacts): NextHop {
    return frozenHopOf(
      this.#o.pipeline.hopOf(frame.pipeline),
      frozenSetOf(frame.type, this.docText(frame), this.#o.ledger.waveLines()),
    );
  }

  // -------------------------------------------------------------------------
  // the value record and its station rows
  // -------------------------------------------------------------------------

  /** THE one pre-frame value record of this dispatch — the identity cell, the scene cell and
   *  the artifact snapshot collapsed onto one basis. */
  #valuesOf(
    frame: FrameFacts,
    briefPath: string,
    artifact: ArtifactSnapshot,
    frozen: readonly number[],
  ): Readonly<Record<string, string>> {
    const scene = this.#sceneOf(
      frame,
      briefPath,
      // The clause is the words plane's bytes (the sentence is consumer-visible), so the set is
      // composed there and the scene carries the finished clause rather than the ids.
      this.#o.wording.planFreezeClause(frozen),
    );
    return DispatchValues.compose(
      {
        // The VERB is the command's, never the line's derived phase: a fix request on a line
        // still at implement is refused by the line leg, but the prompt it would have carried
        // is composed first, and `INPUT_REVIEWS` is the fix face's own cell.
        op: AdvanceReads.#commandOpOf(frame.command),
        type: frame.type,
        // The ROW is the command's own mode, never the line's derived phase: a command that
        // asked for `implement` on a line already at review is judged against the round it
        // asked for (the wave gate then refuses the phase), and its prompt band follows the
        // same word.
        phase: frame.command,
        tasks: frame.tasks.join(","),
        cycle: frame.round,
        attempt: frame.attempt,
      },
      scene,
      artifact,
    );
  }

  /** Whether one wave frame has an input face at all — the plan's derived open batch is the
   *  wave the dispatch would run, and an empty one means the request names no batch: no `WAVE`
   *  cell, no brief, nothing for the station rows to judge. */
  static #hasOpenBatch(frame: FrameFacts, pipeline: Pipeline): boolean {
    if (frame.graph === null) return false;
    return frame.graph.frontier(pipeline.closedTasks()).length > 0;
  }

  /** The pre-dispatch stations, in the gate's declared order — every violation in one pass,
   *  so a refused round is repaired once instead of one row per dispatch. Null when the face
   *  has NO input face: a wave dispatch whose derived open batch is empty names no `WAVE`
   *  cell and no brief, so the station rows judge nothing and stand down (the line leg owns
   *  that request — a station refusing the empty cells would mask it). */
  #stationsOf(
    frame: FrameFacts,
    values: Readonly<Record<string, string>>,
    artifact: ArtifactSnapshot,
  ): readonly DispatchRowReading[] | null {
    if (frame.type === "wave" && !AdvanceReads.#hasOpenBatch(frame, this.#o.pipeline)) return null;
    const rows: DispatchRowReading[] = [];
    const host = this.#o.host();
    if (host === "") rows.push({ station: "no-host", detail: this.#o.wording.noHost });
    if (artifact.kind === "mismatch") {
      rows.push({ station: "carrier", detail: CarrierLine.of(artifact.carrier) });
    }
    const inputDetail = this.#dispatchInputOf(frame, values);
    if (inputDetail !== null) rows.push({ station: "dispatch-input", detail: inputDetail });
    const artifactDetail = this.#artifactDetailOf(artifact);
    if (artifactDetail !== null) rows.push({ station: "artifact", detail: artifactDetail });
    const unresolved = PluginRoster.unresolved(this.#o.refKeys());
    if (unresolved.length > 0) {
      rows.push({
        station: "skill-ref",
        detail: this.#o.wording.skillRef.replace("{keys}", unresolved.join(", ")),
      });
    }
    return rows;
  }

  /** The `dispatch-input` row: the round-context declarations' exigible cells, judged against
   *  the value record, every failing cell reported in one pass. */
  #dispatchInputOf(frame: FrameFacts, values: Readonly<Record<string, string>>): string | null {
    const band = this.#bandOf(values);
    if (band === null) return null;
    // The two DECLARED scene facts the arms read: the identity document declared a
    // `program:` literal, and it declared an IDENTITY shape (`doc-type:` other than the
    // plan's). A plan-only line declares no identity document, so the identity arms miss.
    const scene = { program: frame.program !== null, docType: frame.pipeline.specType !== null };
    const segments: string[] = [];
    for (const cell of AdvanceReads.#exigibleOf(band.layout, scene, frame.type)) {
      const reason = this.#reasonOfCell(cell, values);
      if (reason === null) continue;
      segments.push(
        this.#o.wording.dispatchInput.segment
          .replace("{row}", values.ROLE ?? "")
          .replace("{token}", cell.token)
          .replace("{reason}", reason),
      );
    }
    if (segments.length === 0) return null;
    // The station word is the VERDICT's (`gate`), never part of the detail: the record holds
    // the conclusion alone, and the door adds the row name exactly once.
    return segments.join(this.#o.wording.dispatchInput.separator);
  }

  /** Why one exigible cell fails, or null when it stands: an empty value earns the
   *  declaration's own word unless the engine writes that file, and a non-empty PATH cell is
   *  read once through the document world's existence face. */
  #reasonOfCell(cell: ExigibleCell, values: Readonly<Record<string, string>>): string | null {
    const value = values[cell.token] ?? "";
    if (value === "") return cell.written === "engine" ? null : cell.reason;
    if (cell.path !== true || cell.written === "engine") return null;
    return this.#o.world.exists(this.#o.paths.root.relativize(value)) ? null : "target-absent";
  }

  /** The `artifact` row's two shapes: a sidecar whose carrier leg fails — it answers no carrier,
   *  or the carrier's bytes disagree with the record — or a sidecar sitting off the name the
   *  record renders. The sidecar's own bytes are never parsed. */
  #artifactDetailOf(artifact: ArtifactSnapshot): string | null {
    if (artifact.kind !== "read") return null;
    const read = artifact.read;
    if (read.kind === "invalid") {
      return this.#o.wording.artifact.invalid.replace("{reason}", read.reason);
    }
    if (read.kind !== "misplaced") return null;
    return AdvanceReads.#artifactReportOf(this.#o.wording.artifact, {
      sidecarKind: "rulings",
      derived: String(read.path),
      found: read.names.map(String),
      identity: this.#o.wording.identityWords(this.#requesterIdentityOf()),
    });
  }

  /** The `misplaced` report — the one composition of the four continuation rows. */
  static #artifactReportOf(
    wording: StationWording["artifact"],
    facts: {
      readonly sidecarKind: string;
      readonly derived: string;
      readonly found: readonly string[];
      readonly identity: string;
    },
  ): string {
    const found =
      facts.found.length === 0 ? wording.emptyFound : facts.found.join(wording.foundJoin);
    return [
      wording.reason.replace("{kind}", facts.sidecarKind),
      wording.derived.replace("{derived}", facts.derived),
      wording.found.replace("{found}", found),
      wording.identity.replace("{identity}", facts.identity),
      ...wording.repair,
    ].join("\n");
  }

  /** The cells one row's declarations make exigible on this dispatch. Arms are CONJUNCTIVE
   *  within a cell: any hit makes it exigible, and a `program` hit is the `target-absent`
   *  reason (the charter the declaration names did not resolve). */
  static #exigibleOf(
    layout: readonly ContextDeclarationRead[],
    scene: { readonly program: boolean; readonly docType: boolean },
    type: TargetType,
  ): readonly ExigibleCell[] {
    const cells: ExigibleCell[] = [];
    for (const declaration of layout) {
      const token = /\{\{([A-Z0-9_]+)\}\}/.exec(declaration.line)?.[1];
      if (token === undefined) continue;
      const hits = declaration.requiredOn.filter((arm) => AdvanceReads.#armHits(arm, scene, type));
      if (hits.length === 0) continue;
      cells.push({
        token,
        path: declaration.path,
        written: declaration.written,
        reason: hits.some((arm) => arm.when === "program") ? "target-absent" : "empty-value",
      });
    }
    return cells;
  }

  /** Whether one declared arm is exigible: the type hit plus, when the arm carries one, its
   *  structural precondition read off the two DECLARED scene facts. */
  static #armHits(
    arm: ExigibleArmRead,
    scene: { readonly program: boolean; readonly docType: boolean },
    type: TargetType,
  ): boolean {
    const typed = arm.types === "always" || arm.types.includes(type);
    if (!typed) return false;
    if (arm.when === "program") return scene.program;
    if (arm.when === "identity") return scene.docType;
    return true;
  }

  /** The declared prompt band of this dispatch's value record, or null when the record names
   *  no declared row (an empty render, which the empty-prompt refusal owns). */
  #bandOf(
    values: Readonly<Record<string, string>>,
  ): { layout: readonly ContextDeclarationRead[] } | null {
    const role = values.ROLE ?? "";
    if (role === "review") {
      const type = values.TARGET_TYPE ?? "";
      return this.#o.prompts.reviewTypes().includes(type)
        ? this.#o.prompts.bandOf("review", type)
        : null;
    }
    return this.#o.prompts.modes().includes(role) ? this.#o.prompts.bandOf("work", role) : null;
  }

  // -------------------------------------------------------------------------
  // the artifact snapshot
  // -------------------------------------------------------------------------

  /** This dispatch's artifact judgment: the requested carrier's integrity, then the ruling
   *  sidecar the fix face reads. */
  #artifactOf(frame: FrameFacts): ArtifactSnapshot {
    const requester = this.#requesterOf(frame);
    const reviewsPath = requester?.path ?? null;
    // The bytes judged are the carrier the dispatch NAMES (the flag included), against the
    // digest the same-cycle record remembers — the shipped engine's pair: a flag pointing at
    // one carrier while the cycle's review recorded another is exactly the tamper this row
    // exists to state.
    if (requester !== null && requester.record !== null && reviewsPath !== null) {
      const text = this.#readRel(reviewsPath);
      const current = text === null ? null : CarrierLine.digestOf(AdvanceReads.#parseOrNull(text));
      const mismatch = CarrierLine.mismatch(requester.record.carrierDigest, current);
      if (mismatch !== null) {
        return {
          kind: "mismatch",
          reviewsPath,
          carrier: {
            // The diagnostic names the ABSOLUTE carrier a reader opens; the value's path
            // cells stay on the repository basis.
            line: this.#o.paths.root.resolve(reviewsPath as RepoPath),
            recorded: CarrierLine.sha8(mismatch.recorded),
            current: CarrierLine.sha8(mismatch.current),
          },
        };
      }
    }
    return { kind: "read", reviewsPath, read: this.#sidecarOf(requester) };
  }

  /** The ruling sidecar's read — the fix face alone carries one. The carrier reference is the
   *  requesting path with the digest the record remembers, `null` when it remembers none: the
   *  sidecar's own prose enters no judgment, so the reference buys exactly one comparison —
   *  the carrier's bytes still digesting to what the record froze. */
  #sidecarOf(requester: RequestingCarrierRead | null): ArtifactRead {
    if (requester?.path == null || requester.identity == null) return { kind: "absent" };
    const reads = new ArtifactReads({ artifacts: this.#o.artifacts, source: this.#sourceOf() });
    return reads.read(requester.identity, "rulings", {
      path: requester.path as RepoPath,
      digest: requester.record === null ? null : requester.record.carrierDigest,
    });
  }

  /** The workspace read faces the artifact reads are taken over. */
  #sourceOf(): {
    names(): readonly string[];
    readText(target: RepoPath): string | null;
    relOf(name: string): RepoPath;
  } {
    return {
      names: () =>
        this.#o.paths.listing.names(
          this.#workspaceOf(this.#frame).relOf("").replace(/\/$/, "") as RepoPath,
        ),
      readText: (target) => this.#readRel(target),
      relOf: (name) => this.#workspaceOf(this.#frame).relOf(name),
    };
  }

  /** The requesting carrier a fix frame resolves — the ONE three-branch priority the shipped
   *  engine states (`RequestingCarrier.path`): the explicit `--reviews` flag, then the
   *  carrier path the same-cycle review record remembers, then the review family's resolved
   *  name for the cycle. Two readers ask it (the dispatch's `INPUT_REVIEWS` cell and the
   *  completion criterion's input findings), so the order and the judgments live here alone.
   *
   *  `path` is null on a record that resolves no carrier (the dispatch-input gate words that
   *  `empty-value`) and off the fix face. `identity` is the coordinate a sidecar is named
   *  from: the record's own when there is a record, else the carrier's own attributed name —
   *  a `--reviews` value names a file whose round is readable off the name itself. */
  #requesterOf(frame: FrameFacts): RequestingCarrierRead | null {
    // The fix FACE is the command the caller typed, never the line's derived phase: a fix
    // request on a line still at implement is exactly the request the line leg refuses, and it
    // still carries the carrier its prompt names.
    if (frame.command !== "fix") return null;
    const record = this.#requestingRecordOf(frame);
    const path = this.#reviewsPathOf(frame, record);
    return { path, record, identity: this.#requestedIdentityOf(frame, path, record) };
  }

  /** The identity the requesting carrier's sidecar is named from — the record's own coordinate
   *  when there is a record, else the carrier NAME's attribution (a `--reviews` value names a
   *  file whose round is readable off the name itself). */
  #requestedIdentityOf(
    frame: FrameFacts,
    path: string | null,
    record: RoundRecord | null,
  ): RoundIdentity | null {
    if (record !== null) {
      return new RoundIdentity({
        line: frame.key,
        op: record.op,
        cycle: record.cycle,
        attempt: record.attempt,
      });
    }
    if (path === null) return null;
    const name = path.split("/").pop() ?? path;
    return this.#o.artifacts.attribute(name)?.round ?? null;
  }

  /** The three branches of the requesting carrier, in the shipped order. A record that resolves
   *  no carrier ends the walk (the unrecorded face, worded `empty-value`); only a cycle that
   *  records NO review falls back to the family name, which the gate can then word
   *  `target-absent` when that name is not on disk. The record branch asks the ledger for the
   *  carrier of a RECORD, whose accessor keys a line by its persisted ROW key — the frame holds
   *  the LINE word (`tasks-1`), so the ONE fold between the two spellings is applied here
   *  rather than left to the accessor's own re-derivation (which would spell `tasks-tasks-1`
   *  and resolve nothing). */
  #reviewsPathOf(frame: FrameFacts, record: RoundRecord | null): string | null {
    if (frame.reviews !== null) return frame.reviews;
    if (record === null) return String(this.#reviewFamilyPathOf(frame));
    const recorded = this.#o.ledger.carrierPathOf(
      frame.type,
      RoundIdentity.rowKeyOf(frame.key),
      record,
    );
    return recorded === "" ? null : String(recorded);
  }

  /** The review family's name for this frame's CYCLE — the "fall back with the cycle only"
   *  rule, resolved the way the shipped read resolves it: the round's CANONICAL carrier
   *  (`<line>-review-<cycle>[-a<attempt>].json`, the child's own draft) unless the finalized
   *  `.c<cycle>` sibling is on the disk face, which then wins as the round's answer. The
   *  FINAL-only spelling this read used to answer made a workspace recoverable in the shipped
   *  engine (`--cutover`'s draft-with-no-record state) read as an absent carrier here — a
   *  repair the engine cannot perform, because the bytes are on disk under the name it reads.
   *  It never carries the asking dispatch's attempt: a fix retried at attempt 2 would otherwise
   *  ask for an `-a2` name the cycle's review never wrote, and a cycle with no review record
   *  has no recorded attempt to inherit either. A final that cannot be read is not an answer —
   *  the canonical name stands, and the round's integrity check stays the carrier read's. */
  #reviewFamilyPathOf(frame: FrameFacts): RepoPath {
    const identity = new RoundIdentity({
      line: frame.key,
      op: "review",
      cycle: frame.round,
      attempt: 1,
    });
    const final = this.#o.workspace.relOf(ArtifactIdentity.nameOf(identity, "final"));
    if (this.#readRel(final) !== null) return final;
    return this.#o.workspace.relOf(ArtifactIdentity.nameOf(identity, "draft"));
  }

  /** The same-cycle review record this fix frame answers — the latest attempt of the
   *  same-contract line at the same cycle (a re-dispatched review supersedes its predecessor,
   *  the same rule the round-read gate applies). Null when the line records no review here. */
  #requestingRecordOf(frame: FrameFacts): RoundRecord | null {
    return this.#recordsOf(frame)
      .filter((record) => record.op === "review" && record.cycle === frame.round)
      .reduce<RoundRecord | null>(
        (newest, candidate) =>
          newest === null || candidate.attempt >= newest.attempt ? candidate : newest,
        null,
      );
  }

  /** The identity the `artifact` report names — the requesting carrier's own. */
  #requesterIdentityOf(): RoundIdentity {
    const frame = this.#requireFrame();
    const requester = this.#requesterOf(frame);
    if (requester?.identity != null) return requester.identity;
    return this.#identityOf(frame);
  }

  /** One round identity's artifact name, repo-relative. */
  #relOfName(identity: RoundIdentity, kind: "final" | "draft" | "rulings" | "evidence"): RepoPath {
    return this.#o.workspace.relOf(ArtifactIdentity.nameOf(identity, kind));
  }

  // -------------------------------------------------------------------------
  // the scene cells
  // -------------------------------------------------------------------------

  /** The round identity of one frame. */
  #identityOf(frame: FrameFacts): RoundIdentity {
    return new RoundIdentity({
      line: frame.key,
      op: AdvanceReads.#opOf(frame),
      cycle: frame.round,
      attempt: frame.attempt,
    });
  }

  /** The line's scene facts — every path cell on the ONE basis the record is composed on.
   *
   *  The three prescribed write paths are rendered by `ArtifactIdentity` as bare names and
   *  folded onto the workspace here, exactly as the evidence coordinate is: a bare name is not
   *  a shorter spelling of the path, it is a SECOND basis — the child resolves it against its
   *  own cwd (so the carrier lands at the repository root) while the engine reads
   *  `<workspace dir>/<name>`, and the two never meet. Composition's `#rel` cannot repair it:
   *  the fold is pure and a relative value passes through untouched, so the second basis has
   *  to be refused at the producer. */
  #sceneOf(
    frame: FrameFacts,
    briefPath: string,
    frozenClause: string,
  ): Parameters<typeof DispatchValues.compose>[1] {
    const identity = this.#identityOf(frame);
    const evidence = ArtifactIdentity.nameOf(identity, "evidence");
    return {
      repoRoot: this.#o.paths.root,
      docPath: frame.doc,
      planPath: frame.planPath,
      // The judged line's design-document anchor is the IDENTITY document's own path (the
      // same read the pipeline frontier names), never a link parsed out of the plan.
      specLink: frame.pipeline.specPath,
      charterLink: frame.charter,
      baseBranch: this.#o.baseBranch(),
      briefPath,
      workspaceDir: this.#o.workspace.path,
      workspaceId: frame.slug,
      reportPath: this.#o.workspace.relOf(ArtifactIdentity.nameOf(identity, "report")),
      evidencePath: TargetFaces.isDocShape(frame.type) ? "" : this.#o.workspace.relOf(evidence),
      handoffPath: this.#o.workspace.relOf(ArtifactIdentity.nameOf(identity, "final")),
      handoffSchema: this.#handoffSchemaOf(frame),
      frozenClause,
    };
  }

  /** The `### Handoff schema` section of this dispatch's prompt — the plane's writable subset
   *  (work rounds also carry the evidence contract). */
  #handoffSchemaOf(frame: FrameFacts): string {
    const op = AdvanceReads.#opOf(frame);
    const evidence = Handoff.planeOf(op) === "work" && !TargetFaces.isDocShape(frame.type);
    return Handoff.sectionText(Handoff.planeOf(op), evidence);
  }

  /** The brief's workspace-relative name — `BriefRenderer`'s own rule. */
  #briefName(frame: FrameFacts): string {
    return this.#o.brief.name(frame);
  }

  // -------------------------------------------------------------------------
  // the plan/ledger bundle and the judged document
  // -------------------------------------------------------------------------

  /** The plan/ledger row's two inputs; null when the face carries neither a plan read nor a
   *  plan-layered face. */
  #planLedgerOf(frame: FrameFacts): PlanLedgerTarget | null {
    if (!(frame.type === "plan" || frame.type === "wave" || frame.type === "branch")) return null;
    if (frame.planPath === null || frame.planText === null || frame.graph === null) return null;
    return {
      input: judgeInputOf("plan", frame.planPath as RepoPath, frame.planText, frame.graph),
      facts: this.#ledgerFactsOf(frame),
    };
  }

  /** The judged document's input; null off the doc faces and on a document that cannot be
   *  read (the row then renders `unreadable`). */
  #docOf(frame: FrameFacts): JudgeInput | null {
    if (!TargetFaces.isDocShape(frame.type) || frame.doc === null) return null;
    const text = this.#readRel(frame.doc);
    if (text === null) return null;
    const declared = declaredTypeOf(text);
    const docKey = declared.kind === "declared" ? declared.type : (frame.type as DocType);
    return judgeInputOf(docKey, frame.doc as RepoPath, text, frame.graph);
  }

  /** The plan/ledger fact bundle — one read of the ledger's wave rows. */
  #ledgerFactsOf(frame: FrameFacts): LedgerFacts {
    const waves = this.#o.ledger.waveLines();
    const closed = new Set<number>();
    for (const row of waves) {
      if (!this.#o.lines.waveClosedAt(RoundIdentity.splitLineWord(row.line).key)) continue;
      for (const task of row.taskIds) closed.add(task);
    }
    const ids = waves.map((row) => row.taskIds).filter((row) => row.length > 0);
    const planTasks = frame.graph === null ? [] : [...frame.graph.nodes()];
    return {
      planTasks,
      recordedTasks: AdvanceReads.#recordedTasksOf(waves),
      closedWaves: ids.filter((row) => row.every((task) => closed.has(task))),
      openWaves: ids.filter((row) => row.some((task) => !closed.has(task))),
      snapshots: waves.flatMap((row) =>
        row.planTasks === null || row.taskIds.length === 0
          ? []
          : [{ wave: RoundIdentity.splitLineWord(row.line).key, planTasks: [...row.planTasks] }],
      ),
      layers: frame.graph === null ? [] : frame.graph.batches(),
    };
  }

  /** The task ids the ledger recorded a COMPLETED round for — the plan/ledger agreement's
   *  recorded set, so a dispatched-but-failed round does not close the agreement. */
  static #recordedTasksOf(waves: readonly WaveLine[]): readonly number[] {
    const recorded: number[] = [];
    for (const row of waves) {
      if (!row.rounds.some((record) => record.verdict.targetAction)) continue;
      recorded.push(...row.taskIds);
    }
    return recorded;
  }

  /** The plan's ahead count — the `checked:` info row's cell. */
  static planAheadOf(facts: LedgerFacts): number {
    return LedgerTaskSetRule.planAhead(facts);
  }

  // -------------------------------------------------------------------------
  // the small shared readers
  // -------------------------------------------------------------------------

  /** The tree's occupancy as the gate's row reads it — the same three states, with the
   *  record's own target facts folded to their names. The `absent` arm carries the carrier
   *  fact through unchanged: a record that never landed still left one behind, and the gate
   *  has no other way to tell that tree from a free one. */
  static #inflightOf(state: InFlightState): PreFlightContext["inflight"] {
    if (state.kind === "absent") return { kind: "absent", locked: state.locked };
    if (state.kind === "corrupt") return { kind: "corrupt", locked: state.locked };
    return {
      kind: "held",
      pid: state.record.pid,
      command: state.record.command,
      startedAt: state.record.startedAt,
      wave: state.record.wave,
      slug: state.record.slug,
      cycle: state.record.cycle,
      attempt: state.record.attempt,
      alive: state.alive,
      targetGone: state.targetGone.map(String),
    };
  }

  /** The ledger op one frame's phase books under. */
  static #opOf(frame: FrameFacts): "implement" | "review" | "fix" {
    return frame.phase === "branch-review" ? "review" : frame.phase;
  }

  /** The round verb one COMMAND word names — `branch-review` folds to its own word's op, and
   *  every non-work word reads as a review (only the fix face consumes this cell). */
  static #commandOpOf(command: string): "implement" | "review" | "fix" {
    return command === "implement" || command === "fix" ? command : "review";
  }

  /** The line's record order — `(cycle, op order, attempt)` with op order
   *  `implement < review < fix` (D7). Two records sharing a `(cycle, attempt)` across ops
   *  (review and fix at one cycle) are ordered by op, so `#before` and `#earlierBaseOf` answer
   *  the same "before this frame". */
  static #orderOf(op: RoundOp, cycle: number, attempt: number): readonly [number, number, number] {
    return [cycle, ROUND_OPS.indexOf(op), attempt];
  }

  /** Lexicographic comparison over the shared record-order key. */
  static #compareOrder(
    left: readonly [number, number, number],
    right: readonly [number, number, number],
  ): number {
    for (const index of [0, 1, 2] as const) {
      const delta = left[index] - right[index];
      if (delta !== 0) return delta;
    }
    return 0;
  }

  /** Whether one record precedes this frame's round on the line, under the shared key. */
  static #before(record: RoundRecord, frame: FrameFacts): boolean {
    return (
      AdvanceReads.#compareOrder(
        AdvanceReads.#orderOf(record.op, record.cycle, record.attempt),
        AdvanceReads.#orderOf(AdvanceReads.#opOf(frame), frame.round, frame.attempt),
      ) < 0
    );
  }

  /** The latest record strictly before this frame under the shared line order (D7). */
  static #latestBeforeOf(
    records: readonly RoundRecord[],
    frame: FrameFacts,
  ): RoundRecord | undefined {
    const frameKey = AdvanceReads.#orderOf(AdvanceReads.#opOf(frame), frame.round, frame.attempt);
    let latest: RoundRecord | undefined;
    for (const record of records) {
      const key = AdvanceReads.#orderOf(record.op, record.cycle, record.attempt);
      if (AdvanceReads.#compareOrder(key, frameKey) >= 0) continue;
      if (latest === undefined) {
        latest = record;
        continue;
      }
      const latestKey = AdvanceReads.#orderOf(latest.op, latest.cycle, latest.attempt);
      if (AdvanceReads.#compareOrder(latestKey, key) < 0) latest = record;
    }
    return latest;
  }

  /** One carrier's parsed draft, or an empty object when the bytes do not parse (the carrier
   *  row's integrity judgment reads the digest, never the JSON). */
  static #parseOrNull(text: string): unknown {
    try {
      return JSON.parse(text);
    } catch {
      return {};
    }
  }

  /** The workspace every read is taken over — the frame's own slug when the step has one,
   *  else the composition root's workspace. */
  #workspaceOf(frame: FrameFacts | null): Workspace {
    if (frame === null) return this.#o.workspace;
    return frame.slug === this.#o.workspace.slug
      ? this.#o.workspace
      : this.#o.workspace.root.at(frame.slug);
  }

  /** The line's round records for one frame. */
  #recordsOf(frame: FrameFacts): readonly RoundRecord[] {
    return this.#o.ledger.rounds(frame.key);
  }

  /** One repo-relative file's text, through the ONE material read. */
  #readRel(rel: string): string | null {
    const read = this.#o.workspace.readText(rel as RepoPath);
    return read.kind === "text" ? read.value : null;
  }

  /** The current step's frame, refusing by name when a frame-free read runs before one. */
  #requireFrame(): FrameFacts {
    if (this.#frame === null)
      throw new Error("AdvanceReads: a frame-free read ran before any frame");
    return this.#frame;
  }

  /** The findings one record carries, read through the checked carrier. */
  #findingsOf(frame: FrameFacts, record: RoundRecord): readonly RoundFinding[] | null {
    return this.#o.carriers.factsOf(this.#lineWordOf(frame), record).findings;
  }

  /** The line word one frame's rounds hang on. */
  #lineWordOf(frame: FrameFacts): string {
    return frame.key;
  }
}
