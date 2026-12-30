// packages/cdd-engine/src/docs/judging/invariants.ts
// The invariant strategy family: every structural judgment of a document is ONE strategy
// class, and the rule table (`judging/rules.ts`) is the list — each declared row names
// exactly one class here, and the class's `name` is verbatim the row id.
//
//   doc scope    — presence · declared-section · domain · crosslink · section-order ·
//                  continuity · hollow · cross-doc-chain;
//                 the change-history family — change-history-version-unique ·
//                  change-history-header-columns · change-history-row-shape ·
//                  change-history-row-not-in-other-table · change-history-date-shape ·
//                  change-history-newest-last;
//                 the identity leg — task-id-unique;
//                 the observation leg — list-marker-not-doubled;
//                 the graph legs — wave-width-at-most-three · single-create ·
//                  dangling-task-ref · depends-on-cycle;
//   ledger scope — closed-wave-fits-depends-on-layers · planned-tasks-vs-recorded-tasks
//                  (a `LedgerRule`, judged with the ledger fact bundle).
//
// Each doc strategy is one subclass of `abstract Invariant { evaluate(ctx) }`; each ledger
// rule extends `LedgerRuleBase` (`evaluate(ctx, ledger)`) — two scopes, two entry shapes.
// The judgment data is always the declared registries plus the derived parse face (never
// hand-written structure prose), and every text read goes through `grammar/` and
// `identity/`: no strategy opens a file, none scans a raw line to decide structure.
//
// Dispatch is the coordinator's data-driven per-doc-type composition (`judging/judge.ts`) —
// zero switch-case here, zero exported behaviour-carrying bare functions.
//
// Rule zero (over the 200-line class limit): this module holds the WHOLE family on purpose —
// "the registry and the family it points at live together" is this phase's design decision,
// and splitting the family per concern would reintroduce the registry-directory it removed.

import type { RepoPath } from "../../env/paths/root.ts";
import type { FrontMatter } from "../grammar/frontmatter.ts";
import { Lineage } from "../grammar/lineage.ts";
import type { HeadingBranch, MarkdownTree } from "../grammar/markdown-tree.ts";
import { TaskBlocks } from "../grammar/task-blocks.ts";
import type { TaskBlock } from "../grammar/types.ts";
import { docTypeValueConformsTo } from "../identity/declared-type.ts";
import {
  DocParser,
  type ParsedDoc,
  type ParsedTable,
  type SectionBlock,
} from "../identity/doc-parse.ts";
import type { DocShape, DocSkeleton, DocSlices, ElementSlice } from "../identity/project.ts";
import {
  FILE_LABEL_ROWS,
  type FileLabelRow,
  PLACEHOLDER_FORMS,
  type PlaceholderFormRow,
} from "../identity/registry.ts";
import type {
  DeclaredRegistries,
  DocType,
  ElementLocation,
  ElementRegistry,
  RegistryElement,
} from "../identity/types.ts";
import type { Translate } from "../index.ts";
import { DecisionRelations, type DocumentIndex, type DocumentWorld } from "./closure.ts";
import type { ResolvedNode, SelectorEngine } from "./selectors.ts";
import { PathShape } from "./shape-rules.ts";
import { MAX_TASKS_PER_WAVE } from "./wave-width.ts";

// ---------------------------------------------------------------------------
// judgment records + the context
// ---------------------------------------------------------------------------

/** One finding DRAFT — what a strategy hands back: a single invariant violation bound to
 *  a document + field. The tier is deliberately ABSENT: a strategy judges whether a
 *  condition holds, the rule declaration says what a hit costs, and only the coordinator
 *  joins the two. */
export interface FindingDraft {
  /** The doc coordinate the finding refers to. */
  path: RepoPath;
  /** The anchored field the finding refers to (an anchor token or a section name). */
  field: string;
  /** The one-line finding message (what is wrong). */
  message: string;
  /** The actionable fix. */
  fix: string;
  /** The invariant name that produced the finding. */
  kind: string;
}

/** One STAMPED finding — a draft plus the tier its rule declaration carries. The gate
 *  refuses on `block` and annotates on `warn`; nothing else reads the tier. */
export interface Finding extends FindingDraft {
  readonly severity: "block" | "warn";
}

/** One edge-validation issue as the caller injects it — the graph's PUBLIC `validate()`
 *  output plus its ONE rendered detail line (`TaskGraph.detailLine`). The rule plane never
 *  imports the graph authority, so the fact arrives exactly as the plan's topological
 *  layers already do, and the rendered line travels WITH it: this plane and the gate's
 *  `details` row print one template owned by one author. */
export interface InjectedGraphIssue {
  /** The failure class (`cycle` is this plane's own; the others are the gate's). */
  readonly kind: string;
  /** The offending task id. */
  readonly task: number;
  /** The graph's one-line issue message. */
  readonly message: string;
  /** The graph's actionable fix. */
  readonly fix: string;
  /** The rendered `{kind}@T{task}: {message}` line. */
  readonly detail: string;
}

/** The judgment context — everything a strategy reads, assembled by the coordinator. */
export interface JudgeContext {
  /** The doc-type record key of the document under judgment. */
  readonly docKey: DocType;
  /** The parsed structural record of the document. */
  readonly parsed: ParsedDoc;
  /** The document's typed front-matter head — the head facts judge THIS record, never a
   *  body line scan: front matter is data, not body structure. */
  readonly head: FrontMatter;
  /** The document's repo-relative coordinate (message attribution + the doc's own dir). */
  readonly path: RepoPath;
  /** The derived parse face of the judged doc type. */
  readonly slices: DocSlices;
  /** The derived section skeleton of the judged doc type. */
  readonly shape: DocShape;
  /** The judged doc type's skeleton projection — the slot classification the placeholder
   *  exemption reads. */
  readonly skeleton: DocSkeleton;
  /** The four declared registries — the element-level judgment data. */
  readonly registries: DeclaredRegistries;
  /** The dispatch phase id — enables the phase-registration check. */
  readonly phaseId?: string;
  /** The judged document's markdown tree — the ONE structure parse: the strategies resolve
   *  their elements' declared locations against it through `selector`. */
  readonly tree: MarkdownTree;
  /** The tree's locator face — the same parse, read as resolved nodes. */
  readonly selector: SelectorEngine;
  /** The injected document world — text reads only, never a filesystem. */
  readonly world: DocumentWorld;
  /** The document index over that world — the slug / doc-type relation. */
  readonly index: DocumentIndex;
  /** The slugs the decisions ledger carries a row for — the only owners whose `supersedes`
   *  edge counts toward currency. Empty when no ledger is wired. */
  readonly landedDecisions: ReadonlySet<string>;
  /** The translation port every finding message is resolved through. */
  readonly translate: Translate;
  /** The plan's topological layers (one task-id set per layer), injected by the caller —
   *  the graph is the ONE derivation authority, so a layer-reading rule never re-derives
   *  batches. Absent on a call site that carries no plan graph: the layer-reading rule then
   *  yields zero findings and its checked row renders the visible degradation. */
  readonly taskLayers?: readonly (readonly number[])[];
  /** The plan's edge-validation issues, injected by the caller — the graph's own verdict,
   *  never a second derivation. Absent on a call site that carries no graph: the rule then
   *  yields zero findings. */
  readonly graphIssues?: readonly InjectedGraphIssue[];
}

/** The ledger fact bundle — the cross-ledger rules' second judgment input. It rides the
 *  dedicated ledger entry, never a `JudgeContext` field: one entry, one judgment (a doc
 *  judgment never silently runs ledger rules). */
export interface LedgerFacts {
  /** The plan's current task ids (the document under judgment). */
  readonly planTasks: readonly number[];
  /** The task ids the ledger already recorded at least one round for. */
  readonly recordedTasks: readonly number[];
  /** The ledger's CLOSED waves, each as its task-id set. */
  readonly closedWaves: readonly (readonly number[])[];
  /** The ledger's OPEN waves — the wave rows that are not closed yet. The layering rule
   *  reads THESE: a closed wave is settled history whose layer fit was judged at its own
   *  dispatch, so a later plan edit must not retro-flag a wave that already shipped. */
  readonly openWaves: readonly (readonly number[])[];
  /** The wave rows' `planTasks` snapshots (the append-vs-stall observation). */
  readonly snapshots: readonly {
    readonly wave: string;
    readonly planTasks: readonly number[];
  }[];
  /** The plan's topological layers (one task-id set per layer) — the sole input of the
   *  layering rule. */
  readonly layers: readonly (readonly number[])[];
}

/** The ledger-scope judgment entry — two arguments, one per fact source. It hands back
 *  DRAFTS: the tier is stamped by the coordinator, never filled here. */
export interface LedgerRule {
  readonly name: string;
  evaluate(ctx: JudgeContext, ledger: LedgerFacts): FindingDraft[];
}

// ---------------------------------------------------------------------------
// the abstract strategy base
// ---------------------------------------------------------------------------

/** Home surfaces the presence rule judges — the structural doc surface (table
 *  rows/columns/tokens are judged by the hollow strategy). */
const PRESENCE_HOMES: ReadonlySet<string> = new Set([
  "frontmatter",
  "section",
  "task-block",
  "task-field",
  "task-step",
]);

/**
 * Invariant — the abstract strategy: one class, one structural judgment. Subclasses
 * implement `evaluate(ctx)` and read all judgment data from the declared registries plus
 * the parse face carried by the context. The base class's ONE injection is the placeholder-form
 * set it exempts; a subclass that needs a reader of its own declares it the same way
 * (`SingleCreateInvariant#admits`) and for the same one reason — a synthetic fixture must run
 * the same judgment with one value varied.
 */
export abstract class Invariant {
  /** The declared placeholder forms this strategy exempts — the exemption's ONE read face.
   *  A row set handed in moves the exemption for that strategy alone (the same relation
   *  `Projector` holds to a doctored registry); the composition root passes nothing and every
   *  production strategy reads the declared table. */
  readonly #placeholderForms: readonly PlaceholderFormRow[];

  /** The invariant's name — the finding attribution label, verbatim the rule id. */
  abstract readonly name: string;

  /** A strategy is declared by its row alone: the base class's one inert fact is the
   *  placeholder-form set it exempts. A subclass declares its own reader where it has one
   *  (`SingleCreateInvariant#admits`), never a second judgment datum. */
  constructor(placeholderForms: readonly PlaceholderFormRow[] = PLACEHOLDER_FORMS) {
    this.#placeholderForms = placeholderForms;
  }

  /** Run the strategy — the single evaluation entry. */
  abstract evaluate(ctx: JudgeContext): FindingDraft[];

  /** The single finding-construction point: a catalog key and its named parameters resolve
   *  through the injected translation port into the draft's message. */
  protected finding(
    ctx: JudgeContext,
    field: string,
    key: string,
    params: Readonly<Record<string, string | number>>,
    fix: string,
  ): FindingDraft {
    return { path: ctx.path, field, message: ctx.translate(key, params), fix, kind: this.name };
  }

  /** Whether a value's raw form marks it as a holder placeholder (no existence or domain
   *  judgment). The ONE placeholder contract every strategy shares, and it is DECLARED: the
   *  declared form rows are the whole source, so the three faces that call this (a chain link
   *  target, a slug value and a front-matter slot's fill) read one table and none of them
   *  keeps a literal of its own.
   *
   *  An EMPTY value is exempt WITHOUT a row, and deliberately so: absence is not a word. A
   *  missing value is `presence`'s judgment, so a row here would put every absent value on the
   *  word face — the exemption answers "is this a holder form", never "is this missing". */
  protected isPlaceholder(target: string): boolean {
    const trimmed = target.trim();
    if (trimmed === "") return true;
    return this.#placeholderForms.some((row) => row.pattern.test(trimmed));
  }

  /** The judged doc type's declared registry. */
  protected registry(ctx: JudgeContext): ElementRegistry {
    return ctx.registries[ctx.docKey];
  }

  /** The judged doc type's registered elements in registry order. */
  protected elementsOf(ctx: JudgeContext): readonly RegistryElement[] {
    return this.registry(ctx).elements;
  }

  /** One element's derived slice, undefined when the doc type does not register it. */
  protected sliceOf(ctx: JudgeContext, anchor: string): ElementSlice | undefined {
    return ctx.slices.slices.find((slice) => slice.anchor === anchor);
  }

  /** The judged document's declared element of one anchor. */
  protected elementOf(ctx: JudgeContext, anchor: string): RegistryElement | undefined {
    return this.elementsOf(ctx).find((element) => element.anchor === anchor);
  }

  /** The occurrences of one element's DECLARED location — the ONE occurrence read of the
   *  judgment plane: a node of the tree, never a raw line scan. An unregistered anchor (or
   *  an absent surface) resolves to zero nodes. */
  protected occurrenceNodes(ctx: JudgeContext, anchor: string): readonly ResolvedNode[] {
    const element = this.elementOf(ctx, anchor);
    if (element === undefined) return [];
    return ctx.selector.occurrences(element.selector);
  }

  /** The occurrence texts of one element's declared location. */
  protected occurrenceTexts(ctx: JudgeContext, anchor: string): readonly string[] {
    return this.occurrenceNodes(ctx, anchor).map((node) => node.text);
  }

  /** The value-CARRYING occurrences of an element — a node whose literal anchor mention
   *  stays entirely inside an inline-code span cites the token, it does not carry its
   *  value (the code-span boundary is read off the tree's own inline-code node spans, never
   *  a first/last-backtick guess). */
  protected carrierNodes(ctx: JudgeContext, anchor: string): readonly ResolvedNode[] {
    return this.occurrenceNodes(ctx, anchor).filter((node) => {
      if (!node.text.includes(anchor)) return true;
      return node.bare.includes(anchor);
    });
  }

  /** The judged document's typed parse record, narrowed by the doc type. */
  protected record<K extends ParsedDoc["docType"]>(
    ctx: JudgeContext,
    docType: K,
  ): Extract<ParsedDoc, { docType: K }> | null {
    return ctx.parsed.docType === docType
      ? (ctx.parsed as Extract<ParsedDoc, { docType: K }>)
      : null;
  }

  /** The plan's task blocks, in document order — the parse record's own extraction: this
   *  reader performs no second parse of the tree. A strategy that needs the grammar's block
   *  INSTANCE (the `DependsOn` reader) takes `TaskBlocks.of(ctx.tree, …)` itself and owns that
   *  cost at its own site. */
  protected tasks(ctx: JudgeContext): readonly TaskBlock[] {
    return this.record(ctx, "plan")?.taskBlocks ?? [];
  }

  /** The doc's `## Change history` table — the ONE lineage read face every doc type with a
   *  register exposes; a decision carries no register, so it reads the empty table. The record
   *  keeps the header and the body rows verbatim: a row whose cell count disagrees with the
   *  header is judged by `change-history-row-shape`, never repaired or dropped here. */
  protected changeHistory(ctx: JudgeContext): ParsedTable {
    return ctx.parsed.docType === "decision" ? EMPTY_TABLE : ctx.parsed.tables["Change history"];
  }

  /** The version token of a lineage row — the FIRST cell read ANCHORED: the cell must BE the
   *  version, never merely carry one (an in-cell prose mention of `spec v0.4` is not an
   *  identity). */
  protected lineageVersion(row: readonly string[]): string | null {
    const cell = (row[0] ?? "").trim();
    return /^v\d+\.\d+$/.test(cell) ? cell : null;
  }

  /** The change-history rows that ARE lineage rows — the ones whose cell count matches the
   *  table's column header. A row whose cells disagree with the header (a hard-wrapped cell)
   *  is a SHAPE fact — reported by `change-history-row-shape`, never silently read as a
   *  lineage identity. */
  protected lineageRows(ctx: JudgeContext): readonly (readonly string[])[] {
    const table = this.changeHistory(ctx);
    const width = table.headerRow?.length ?? 0;
    if (width === 0) return [];
    return table.rows.filter((row) => row.length === width);
  }

  /** The numeric comparison rank of a version token — the lineage's newest row is a NUMERIC
   *  read (`v0.10` outranks `v0.9`), never a lexical one. The ordering itself lives in ONE
   *  place (`Lineage.rankOf`), so this plane holds no second `major · minor` expression. */
  protected versionRank(version: string): number {
    return Lineage.rankOf(version);
  }

  /** The doc's Change-history row versions, in row order — the ONE lineage identity read
   *  the duplicate and order rules share. */
  protected historyVersions(ctx: JudgeContext): readonly string[] {
    return this.lineageRows(ctx)
      .map((row) => this.lineageVersion(row))
      .filter((version) => version !== null) as readonly string[];
  }
}

/** The empty change register a decision reads — no section, no header, no rows. */
const EMPTY_TABLE: ParsedTable = { heading: "", headerRow: null, rows: [] };

// ---------------------------------------------------------------------------
// the ledger scope
// ---------------------------------------------------------------------------

/**
 * LedgerRuleBase — the two cross-ledger rules' shared seam. Kept separate from `Invariant`
 * on purpose: a ledger rule's entry takes the ledger fact bundle as a SECOND argument, so it
 * can never ride the doc-scope composition (two scopes, two entry shapes).
 */
export abstract class LedgerRuleBase implements LedgerRule {
  abstract readonly name: string;

  /** Run the rule over the doc judgment context + the ledger fact bundle. */
  abstract evaluate(ctx: JudgeContext, ledger: LedgerFacts): FindingDraft[];

  /** The single finding-construction point (one home per scope): a catalog key and its named
   *  parameters resolve through the injected translation port into the draft's message. */
  protected finding(
    ctx: JudgeContext,
    field: string,
    key: string,
    params: Readonly<Record<string, string | number>>,
    fix: string,
  ): FindingDraft {
    return { path: ctx.path, field, message: ctx.translate(key, params), fix, kind: this.name };
  }
}

/** closed-wave-fits-depends-on-layers — an OPEN wave stays inside one DependsOn layer. The
 *  rule reads the ledger's open waves alone: a closed wave is settled history whose layer
 *  fit was judged at its own dispatch, so a later plan edit never retro-flags it — only a
 *  wave still dispatchable can be corrected by the plan itself. The read is a SUBSET one: a
 *  wave whose members all sit in one layer fits even when it does not fill that layer. */
export class LedgerLayeringRule extends LedgerRuleBase {
  readonly name = "closed-wave-fits-depends-on-layers";

  evaluate(ctx: JudgeContext, ledger: LedgerFacts): FindingDraft[] {
    const findings: FindingDraft[] = [];
    for (const wave of ledger.openWaves) {
      if (wave.length === 0) continue;
      const fits = ledger.layers.some((layer) => wave.every((id) => layer.includes(id)));
      if (fits) continue;
      const layers = ledger.layers.map((layer) => `{${layer.join(",")}}`).join(" ");
      findings.push(
        this.finding(
          ctx,
          "open Waves",
          "judging.ledger.openWave",
          { wave: wave.join(","), layers },
          "keep a wave on one topological layer — add the missing DependsOn edges so the batch is one layer",
        ),
      );
    }
    return findings;
  }
}

/** planned-tasks-vs-recorded-tasks — the ledger's recorded tasks must still exist in the
 *  plan. ONE direction only: a plan always LEADS the ledger (every undispatched task sits in
 *  the plan), so neither task numbering nor dependency layers can tell "the next wave" from
 *  "a stranded task". The one real disagreement is a recorded task the plan no longer
 *  carries. */
export class LedgerTaskSetRule extends LedgerRuleBase {
  readonly name = "planned-tasks-vs-recorded-tasks";

  evaluate(ctx: JudgeContext, ledger: LedgerFacts): FindingDraft[] {
    const findings: FindingDraft[] = [];
    const planned = new Set(ledger.planTasks);
    for (const id of ledger.recordedTasks) {
      if (planned.has(id)) continue;
      findings.push(
        this.finding(
          ctx,
          "Task id",
          "judging.ledger.plannedTaskMissing",
          { id },
          "restore the task block or remove the ledger row",
        ),
      );
    }
    return findings;
  }

  /** How many planned tasks the ledger has not recorded yet — the `plan leads ledger` info
   *  count (a prompt, never a finding). */
  static planAhead(ledger: LedgerFacts): number {
    const recorded = new Set(ledger.recordedTasks);
    return ledger.planTasks.filter((id) => !recorded.has(id)).length;
  }
}

// ---------------------------------------------------------------------------
// presence — the required surface registers exactly once
// ---------------------------------------------------------------------------

/** presence — every required structural element of the declared registry must occur, and a
 *  heading-style anchor must register once. */
export class PresenceInvariant extends Invariant {
  readonly name = "presence";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    for (const element of this.elementsOf(ctx)) {
      if (element.presence !== "required") continue;
      if (!PRESENCE_HOMES.has(element.home)) continue;
      // The task-block sections are judged PER BLOCK below (`taskFieldPresence`), so a
      // legacy-shape plan (whose fields carry no `#### Key` line) is never reported as a
      // whole-document absence.
      if (element.home === "task-field" && element.anchor.startsWith("#### ")) continue;
      const slice = this.sliceOf(ctx, element.anchor);
      if (slice === undefined) continue;
      if (this.#derivedPresenceHolds(ctx, element, slice)) continue;
      // The front-matter-home elements judge the typed head record — NEVER the body line
      // scan: front matter is data, and a body-line mention of a key is not an occurrence.
      if (slice.home === "frontmatter") {
        if (PresenceInvariant.#presentOnHead(ctx, element)) continue;
        findings.push(
          this.finding(
            ctx,
            element.anchor,
            "judging.presence.missing",
            {
              anchor: element.anchor,
              clause: PresenceInvariant.#declaredClause(ctx, element),
            },
            `add the "${element.anchor}" key to the document's front matter`,
          ),
        );
        continue;
      }
      if (this.occurrenceNodes(ctx, element.anchor).length === 0) {
        findings.push(
          this.finding(
            ctx,
            element.anchor,
            "judging.presence.missing",
            {
              anchor: element.anchor,
              clause: PresenceInvariant.#declaredClause(ctx, element),
            },
            `add the "${element.anchor}" ${element.home} element to the document`,
          ),
        );
      }
    }
    findings.push(...this.#taskFieldPresence(ctx));
    // The registration-uniqueness leg folded into presence (one rule = one strategy): a
    // required element that registers MORE than once is the duplicate side of the same
    // "registers exactly once" judgment the missing side above reports.
    findings.push(...this.#headingUniqueness(ctx));
    return findings;
  }

  /** Whether a front-matter element is present on the head. A list element is present when it
   *  carries at least one string item — an empty list reads as missing; a head value whose
   *  list shape is broken is the `domain` face's finding, so presence does not repeat it. */
  static #presentOnHead(ctx: JudgeContext, element: RegistryElement): boolean {
    if (element.cardinality !== "list") return ctx.head.value(element.anchor) !== null;
    const raw = ctx.head.raw(element.anchor);
    if (raw === undefined) return false;
    if (typeof raw === "string") return true;
    if (Array.isArray(raw) && raw.every((item) => typeof item === "string")) return raw.length > 0;
    return true;
  }

  /** Heading-style anchors: a duplicated heading line text is a duplicate registration. */
  #headingUniqueness(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    const seenLine = new Set<string>();
    for (const element of this.elementsOf(ctx)) {
      if (!element.anchor.startsWith("#")) continue;
      // A task-block section heading repeats once per task block by design — its `#### Key`
      // identity is judged per block, never as a whole-document duplicate.
      if (element.home === "task-field") continue;
      const slice = this.sliceOf(ctx, element.anchor);
      if (slice === undefined) continue;
      for (const line of this.occurrenceTexts(ctx, element.anchor)) {
        const trimmed = line.trim();
        const key = `${element.anchor}::${trimmed}`;
        if (seenLine.has(key)) {
          findings.push(
            this.finding(
              ctx,
              element.anchor,
              "judging.presence.duplicateHeading",
              { trimmed },
              `keep "${trimmed}" in exactly one place`,
            ),
          );
        }
        seenLine.add(key);
      }
    }
    return findings;
  }

  /** A required surface whose occurrence is established by the parsed structure rather than
   *  a token scan — the plan's `Task id token` only ever appears inside the `### Task N:`
   *  headings, so it is present iff a task block exists; a token inside a required field
   *  (`File path token`) is present iff its owning field carries a value line. */
  #derivedPresenceHolds(ctx: JudgeContext, element: RegistryElement, slice: ElementSlice): boolean {
    if (slice.home === "task-block" && !slice.anchor.startsWith("#")) {
      return this.tasks(ctx).length > 0;
    }
    if (slice.home === "task-field" && !slice.anchor.startsWith("#### ")) {
      const parent = element.selector.from;
      if (parent === "root") return false;
      return ctx.selector
        .occurrences(parent)
        .some((field) => field.lines.some((line) => line.trim() !== ""));
    }
    return false;
  }

  /** The per-task-block required field keys — derived from the plan registry's task-field
   *  section elements (the `#### Key` headings). The reader normalizes the legacy bullet
   *  shape into the same keys, so one declaration enforces both shapes per block. */
  #requiredFieldKeys(ctx: JudgeContext): readonly string[] {
    return this.elementsOf(ctx)
      .filter((element) => element.home === "task-field" && element.anchor.startsWith("#### "))
      .map((element) => element.anchor.slice("#### ".length));
  }

  /** The per-task-block field surface — every required task-field key of a plan. The repair
   *  names the declared `#### Key` shape and never a bullet form: the section set of a
   *  heading-shaped block is read from its headings alone, so a `- **Key**:` line could not
   *  satisfy the element it was offered for. */
  #taskFieldPresence(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "plan") return [];
    const findings: FindingDraft[] = [];
    for (const block of this.tasks(ctx)) {
      const keys = new Set(block.sections.map((section) => section.key));
      for (const key of this.#requiredFieldKeys(ctx)) {
        if (keys.has(key)) continue;
        const element = this.elementOf(ctx, `#### ${key}`);
        const clause = element === undefined ? "" : PresenceInvariant.#declaredClause(ctx, element);
        findings.push(
          this.finding(
            ctx,
            `**${key}**`,
            "judging.presence.missingTaskField",
            { id: block.id, key, clause },
            `add the "#### ${key}" heading to the task block`,
          ),
        );
      }
    }
    return findings;
  }

  /** The declared shape and host section a rejection delivers — the element's own
   *  `valuePattern`, verbatim, plus the nearest heading literal above its declared location.
   *  Two unreadable cells answer with the other alone: a location that starts at the document
   *  root (a front-matter key, a task block's reserved section, a step leaf) has
   *  no heading to name, and an element that declares no value shape has no shape half. */
  static #declaredClause(ctx: JudgeContext, element: RegistryElement): string {
    const shape = element.valuePattern === undefined ? null : element.valuePattern;
    const host = PresenceInvariant.#hostSection(element.selector.from);
    if (shape !== null && host !== null) {
      return ctx.translate("judging.presence.clauseShapeUnder", { pattern: shape, host });
    }
    if (shape !== null) return ctx.translate("judging.presence.clauseShape", { pattern: shape });
    if (host !== null) return ctx.translate("judging.presence.clauseHost", { host });
    return "";
  }

  /** The nearest heading literal above one location — the host section a repair names. The
   *  read walks the declared scope chain, so a table row (whose `from` is a table, several
   *  hops below its section) and a prose bullet (whose `from` IS its heading) answer through
   *  one pass. A task block's `#### Key` field is a heading literal too, so a value line under
   *  it names that field. A pattern match names no literal and is skipped. */
  static #hostSection(scope: "root" | ElementLocation): string | null {
    let current: "root" | ElementLocation = scope;
    while (current !== "root") {
      const literal = PresenceInvariant.#headingLiteral(current);
      if (literal !== null) return literal;
      current = current.from;
    }
    return null;
  }

  /** The heading literal one location declares, when it declares one. */
  static #headingLiteral(location: ElementLocation): string | null {
    if (typeof location.match !== "string") return null;
    if (location.walk === "heading") return location.match;
    if (location.walk === "taskField" && location.match.startsWith("#")) return location.match;
    return null;
  }
}

// ---------------------------------------------------------------------------
// declared-section — the structure a declared section has to claim
// ---------------------------------------------------------------------------

/** declared-section — every heading and every head body block is claimed by a declared
 *  section of the document type's registry. The candidate set is derived from the TREE, never
 *  from the registry: the registry's anchors would accept themselves, so a candidate list read
 *  off them could never report anything. Two halves, one judgment — a heading of any rank that
 *  no declared location accepts (directly or through an ancestor), and body text sitting before
 *  the document's first `## ` heading. */
export class DeclaredSectionInvariant extends Invariant {
  readonly name = "declared-section";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    return [...this.#unclaimedHeadings(ctx), ...this.#headBody(ctx)];
  }

  /** The first half — every heading node of the document, any rank, judged once against the
   *  registry the judgment was handed. The ancestor chain is the predicate's second half: a
   *  heading under a declared section is claimed by that ancestor. The chain is read from the
   *  tree's own nesting (`MarkdownTree#branches`), never rebuilt here — rank nesting has one
   *  home, so this rule cannot drift from what the tree considers an ancestor. */
  #unclaimedHeadings(ctx: JudgeContext): FindingDraft[] {
    const registry = this.registry(ctx);
    const findings: FindingDraft[] = [];
    const walk = (branches: readonly HeadingBranch[], ancestors: readonly string[]): void => {
      for (const branch of branches) {
        const text = branch.heading.text;
        if (!DocParser.headingClaimed(registry, text, ancestors)) {
          findings.push(
            this.finding(
              ctx,
              text,
              "judging.declaredSection.unclaimed",
              { text },
              "move the heading under a declared section, or declare the section in the document type's registry",
            ),
          );
        }
        walk(branch.children, [...ancestors, text]);
      }
    };
    walk(ctx.tree.branches(), []);
    return findings;
  }

  /** The second half — the body blocks before the document's first `## ` heading are ONE
   *  location (the head region), so the region reports once however many blocks it holds.
   *  Heading lines belong to the first half, so no heading is reported by both halves; fence
   *  contents are prose here and a `## ` quoted inside one is never the first section. */
  #headBody(ctx: JudgeContext): FindingDraft[] {
    const firstSection = ctx.tree.sections()[0]?.line ?? Number.POSITIVE_INFINITY;
    const document = ctx.tree.document;
    const carries = document.topNodes().some((node) => {
      if (node.type === "heading" || node.type === "yaml") return false;
      if ((node.position?.start?.line ?? Number.POSITIVE_INFINITY) >= firstSection) return false;
      return document.textOf(node).trim() !== "";
    });
    if (!carries) return [];
    return [
      this.finding(
        ctx,
        "(document head)",
        "judging.declaredSection.headBody",
        {},
        "move the body text under a declared section — a document's body starts at its first `## ` section",
      ),
    ];
  }
}

// ---------------------------------------------------------------------------
// the change-history family
// ---------------------------------------------------------------------------

/** change-history-version-unique — a change-history version label registers once. */
export class ChangeHistoryVersionUniqueInvariant extends Invariant {
  readonly name = "change-history-version-unique";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    const seenVersions = new Set<string>();
    for (const version of this.historyVersions(ctx)) {
      if (seenVersions.has(version)) {
        findings.push(
          this.finding(
            ctx,
            "Change history",
            "judging.changeHistory.duplicateVersion",
            { version },
            "keep each lineage version in exactly one Change-history row",
          ),
        );
      }
      seenVersions.add(version);
    }
    return findings;
  }
}

/** change-history-row-shape — a Change-history body row whose cell count disagrees with the
 *  table's column header is a rendering defect (a hard-wrapped cell parsed as its own row).
 *  The row is REPORTED, never silently dropped from the lineage read. */
export class ChangeHistoryRowShapeInvariant extends Invariant {
  readonly name = "change-history-row-shape";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const table = this.changeHistory(ctx);
    const width = table.headerRow?.length ?? 0;
    if (width === 0) return [];
    const findings: FindingDraft[] = [];
    for (const row of table.rows) {
      if (row.length === width) continue;
      findings.push(
        this.finding(
          ctx,
          "Change history",
          "judging.changeHistory.rowShape",
          { cells: row.length, width },
          "keep the row on one line — a hard-wrapped cell parses as a row of its own",
        ),
      );
    }
    return findings;
  }
}

/** The DECLARED `## Change history` column set — the header must equal it cell for cell
 *  (after `trim`). The row-shape leg judges a row against whatever the header declares; this
 *  declaration is what makes the header itself a judged fact. */
export const CHANGE_HISTORY_COLUMNS = ["Version", "date", "summary", "author"] as const;

/** change-history-header-columns — the `## Change history` header must BE the declared column
 *  set: a grown, dropped or renamed column silently redefines what every row means, so it is
 *  reported once, independently of the row widths. */
export class ChangeHistoryHeaderColumnsInvariant extends Invariant {
  readonly name = "change-history-header-columns";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const header = this.changeHistory(ctx).headerRow;
    if (header === null || header.length === 0) return [];
    const cells = header.map((cell) => cell.trim());
    const declared = CHANGE_HISTORY_COLUMNS;
    const conforms =
      cells.length === declared.length && cells.every((cell, index) => cell === declared[index]);
    if (conforms) return [];
    return [
      this.finding(
        ctx,
        "Change history",
        "judging.changeHistory.headerColumns",
        { cells: cells.join(" | "), declared: declared.join(" | ") },
        `write the header as | ${declared.join(" | ")} | — the column set is declared, not free-form`,
      ),
    ];
  }
}

/** change-history-row-not-in-other-table — a change-history row stays in its table. Any
 *  table row OUTSIDE `## Change history` whose first cell carries a version token (`v1.2`) is
 *  a lineage row parked in the wrong table. */
export class RowHomeInvariant extends Invariant {
  readonly name = "change-history-row-not-in-other-table";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    const own = this.sliceOf(ctx, "## Change history");
    for (const section of ctx.parsed.sections) {
      if (own?.valuePattern?.test(section.heading) === true) continue;
      const table = ctx.selector.tableUnder(section.heading);
      const rows = [
        ...(table?.header === null || table === null ? [] : [table.header]),
        ...(table?.body ?? []),
      ];
      for (const row of rows) {
        const first = row[0] ?? "";
        if (!/^v\d+\.\d+$/.test(first)) continue;
        findings.push(
          this.finding(
            ctx,
            section.heading,
            "judging.changeHistory.rowOutside",
            { heading: section.heading, first },
            "move the row back into the ## Change history table",
          ),
        );
      }
    }
    return findings;
  }
}

/** change-history-newest-last — the Change-history version sequence is MONOTONIC. The id is
 *  HISTORICAL: it names the retired "the newest row is last" assertion this row succeeds;
 *  what it judges is monotonicity, and DIRECTION never enters the judgment — the corpus
 *  writes both orders, and each table's own direction is legal. */
export class ChangeHistoryNewestLastInvariant extends Invariant {
  readonly name = "change-history-newest-last";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const versions = this.historyVersions(ctx);
    const findings: FindingDraft[] = [];
    let direction = 0;
    for (let index = 1; index < versions.length; index += 1) {
      const left = versions[index - 1] ?? "";
      const right = versions[index] ?? "";
      const step = Math.sign(this.versionRank(right) - this.versionRank(left));
      if (step === 0) continue;
      if (direction === 0) {
        direction = step;
        continue;
      }
      if (step === direction) continue;
      findings.push(
        this.finding(
          ctx,
          "Change history",
          "judging.changeHistory.versionDirection",
          { right, left },
          "move the row so the table reads in one direction (ascending or descending), or correct its version",
        ),
      );
    }
    return findings;
  }
}

/** change-history-date-shape — the Change-history date cell is an ISO date. The registry's
 *  `Change history date` element declares the pattern, and its location matches on that same
 *  pattern — so a violation never reaches the location and `domain` can never report it.
 *  This rule judges the cell directly, and the element's `valuePattern` stays the ONE source
 *  of the value shape. */
export class ChangeHistoryDateShapeInvariant extends Invariant {
  readonly name = "change-history-date-shape";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const pattern = this.elementOf(ctx, "Change history date")?.valuePattern;
    if (pattern === undefined) return [];
    const iso = new RegExp(pattern);
    const findings: FindingDraft[] = [];
    for (const row of this.changeHistory(ctx).rows) {
      const cell = (row[1] ?? "").trim();
      if (iso.test(cell)) continue;
      findings.push(
        this.finding(
          ctx,
          "Change history",
          "judging.changeHistory.dateShape",
          { cell: cell === "" ? ctx.translate("judging.changeHistory.emptyDate") : cell },
          "write the date cell as an ISO date (YYYY-MM-DD) — the Change history date element's declared valuePattern",
        ),
      );
    }
    return findings;
  }
}

// ---------------------------------------------------------------------------
// the identity legs
// ---------------------------------------------------------------------------

/** task-id-unique — every `### Task N:` id registers exactly once (plan). */
export class TaskIdUniqueInvariant extends Invariant {
  readonly name = "task-id-unique";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "plan") return [];
    const findings: FindingDraft[] = [];
    const seenIds = new Set<number>();
    for (const block of this.tasks(ctx)) {
      if (seenIds.has(block.id)) {
        findings.push(
          this.finding(
            ctx,
            "### Task N:",
            "judging.taskId.duplicate",
            { id: block.id },
            "keep each task id in exactly one task block",
          ),
        );
      }
      seenIds.add(block.id);
    }
    return findings;
  }
}

// ---------------------------------------------------------------------------
// domain — every value an anchor carries conforms to its declared shape
// ---------------------------------------------------------------------------

/** domain — every value an anchor literal carries must conform to its declared shape. */
export class DomainInvariant extends Invariant {
  readonly name = "domain";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    for (const element of this.elementsOf(ctx)) {
      const slice = this.sliceOf(ctx, element.anchor);
      if (slice === undefined) continue;
      // The front-matter-home elements judge the typed head SCALAR (the registered value
      // patterns are scalar shapes). Absence is presence's surface; a present scalar outside
      // the declared shape is the finding. The pattern is read from the REGISTRY ELEMENT:
      // the projection deliberately stops both slice RegExp compilations for front matter.
      if (slice.home === "frontmatter") {
        // The skeleton's own placeholders (`:::fill <slot>` / `<…>`) are holder states, not
        // values — the strict shapes judge a CONCRETE value. The exemption is SCOPED to the
        // keys the skeleton actually fills, so a hand-written placeholder on a truth key (a
        // fixed version / date literal) stays a finding.
        const rawPattern = element.valuePattern;
        if (element.cardinality === "list") {
          const raw = ctx.head.raw(element.anchor);
          // Absence is presence's surface; a value that is neither a string nor a sequence of
          // strings is this list shape's own finding — never silently dropped.
          if (raw === undefined) continue;
          const items = DomainInvariant.#listItemsOf(raw);
          if (items === null) {
            findings.push(
              this.finding(
                ctx,
                element.anchor,
                "judging.domain.outside",
                { value: JSON.stringify(raw) },
                `write the front-matter ${element.anchor} as one string or a list of strings — its declared list shape`,
              ),
            );
            continue;
          }
          if (rawPattern === undefined) continue;
          const pattern = new RegExp(rawPattern);
          for (const item of items) {
            if (DomainInvariant.#skeletonFills(ctx, element.anchor) && this.isPlaceholder(item)) {
              continue;
            }
            if (pattern.test(item)) continue;
            findings.push(
              this.finding(
                ctx,
                element.anchor,
                "judging.domain.outside",
                { value: item },
                `make every ${element.anchor} item match ${rawPattern}`,
              ),
            );
          }
          continue;
        }
        const raw = ctx.head.value(element.anchor);
        if (raw === null) continue;
        if (DomainInvariant.#skeletonFills(ctx, element.anchor) && this.isPlaceholder(raw)) {
          continue;
        }
        if (rawPattern === undefined) continue;
        // The `doc-type` key's value domain has ONE home (`declared-type.ts`): every current
        // vocabulary word matches the registered pattern, and the expand window also admits a
        // retired spelling whose successor is the dispatched docKey.
        const patternConforms = new RegExp(rawPattern).test(raw);
        const expandConforms =
          element.anchor === "doc-type" && docTypeValueConformsTo(raw, ctx.docKey);
        if (!patternConforms && !expandConforms) {
          findings.push(
            this.finding(
              ctx,
              element.anchor,
              "judging.domain.outside",
              { value: raw },
              `make the front-matter ${element.anchor} value match ${rawPattern}`,
            ),
          );
        }
        continue;
      }
      if (slice.valuePattern === undefined) continue;
      // The element is judged by the SHAPE of the lines that carry it structurally — a table
      // row or a heading must match its declared pattern. A prose citation (a backticked
      // code-span mention) is not a carrier and is never judged as a value.
      for (const node of this.carrierNodes(ctx, element.anchor)) {
        if (slice.valuePattern.test(node.text)) continue;
        // The declared value may sit in a captured sub-span of the located node — the task id
        // inside its `### Task N:` heading. The node is the locator, the capture is the value
        // the declared shape judges.
        if (DomainInvariant.#capturesShape(element.selector.match, node.text, slice.valuePattern)) {
          continue;
        }
        findings.push(
          this.finding(
            ctx,
            element.anchor,
            "judging.domain.outside",
            { value: node.text.trim() },
            `make the node match ${slice.valuePattern.source}`,
          ),
        );
      }
    }
    return findings;
  }

  /** Whether the element's locator capture the declared shape accepts — a value that lives
   *  inside the located node (the task id in its heading). */
  static #capturesShape(
    match: string | RegExp | undefined,
    text: string,
    pattern: RegExp,
  ): boolean {
    if (!(match instanceof RegExp)) return false;
    const capture = match.exec(text);
    if (capture === null || capture.length < 2) return false;
    const value = capture[1];
    return value !== undefined && pattern.test(value);
  }

  /** One head value read as the list a declared list shape expects: a single string answers
   *  one item, a string sequence answers its elements, and any other value — a mapping, a
   *  number, a sequence carrying a non-string — answers null. */
  static #listItemsOf(raw: unknown): readonly string[] | null {
    if (typeof raw === "string") return [raw];
    if (Array.isArray(raw) && raw.every((item) => typeof item === "string")) {
      return raw as readonly string[];
    }
    return null;
  }

  /** Whether the skeleton fills the front-matter anchor with a placeholder — the
   *  projection's own slot classification (the link slots' `<…>` scalar and the content
   *  slots' `:::fill`), so the exemption covers exactly the keys that can legally carry a
   *  holder form. */
  static #skeletonFills(ctx: JudgeContext, anchor: string): boolean {
    const slot = ctx.skeleton.frontmatter.find((entry) => entry.anchor === anchor);
    if (slot === undefined) return false;
    return slot.slot === "link" || slot.slot === "content";
  }
}

// ---------------------------------------------------------------------------
// crosslink — in-document reference resolution
// ---------------------------------------------------------------------------

/** crosslink — in-document reference resolution against the doc's own identity sets. */
export class CrosslinkInvariant extends Invariant {
  readonly name = "crosslink";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey === "plan") return this.#planCrosslinks(ctx);
    return [];
  }

  /** The plan's in-doc reference surfaces: the DependsOn ids — the single structural
   *  reference gate. Prose task mentions are NOT consumed here: the WARN-only observation
   *  belongs to the reference lint, never a hard finding. */
  #planCrosslinks(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "plan") return [];
    const findings: FindingDraft[] = [];
    const blocks = this.tasks(ctx);
    // The edges come from the grammar's ONE `DependsOn` reader — the same reader the two
    // graph legs take — so this rule and the graph can never disagree about which ids a block
    // declares. The context carries the tree, not a `TaskBlocks` instance: this is the one
    // block parse the rule pays for, taken once and asked per block.
    const grammar = TaskBlocks.of(ctx.tree, "plan");
    const ids = new Set(blocks.map((block) => block.id));
    for (const block of blocks) {
      for (const id of grammar.dependsOnOf(block)) {
        if (ids.has(id)) continue;
        findings.push(
          this.finding(
            ctx,
            `Task ${block.id}`,
            "judging.crosslink.planDependencyUnknown",
            { id: block.id, target: id },
            "set DependsOn to a task id present in the plan (or `none`)",
          ),
        );
      }
    }
    return findings;
  }
}

// ---------------------------------------------------------------------------
// section order · continuity · residue · hollow
// ---------------------------------------------------------------------------

/** section-order — rank-2 headings follow the declared registry sequence. */
export class SectionOrderInvariant extends Invariant {
  readonly name = "section-order";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    const anchors = this.elementsOf(ctx)
      .filter((element) => element.anchor.startsWith("## "))
      .map((element) => element.anchor);
    let previous = -1;
    for (const section of ctx.parsed.sections) {
      const match = this.#registryAnchorFor(section, anchors, ctx);
      if (match === null) continue;
      if (match.index < previous) {
        findings.push(
          this.finding(
            ctx,
            section.heading,
            "judging.sectionOrder.outOfOrder",
            { heading: section.heading },
            `move the section to its registry position (${match.index + 1} of the declared sequence)`,
          ),
        );
      }
      previous = Math.max(previous, match.index);
    }
    return findings;
  }

  /** The registry anchor a doc section heading conforms to (null when unregistered). */
  #registryAnchorFor(
    section: SectionBlock,
    anchors: readonly string[],
    ctx: JudgeContext,
  ): { anchor: string; index: number } | null {
    for (let index = 0; index < anchors.length; index += 1) {
      const anchor = anchors[index] ?? "";
      const slice = this.sliceOf(ctx, anchor);
      if (slice?.valuePattern?.test(section.heading) === true) return { anchor, index };
      if (slice === undefined && section.heading.startsWith(anchor)) return { anchor, index };
    }
    return null;
  }
}

/** continuity — numbered surfaces are 1-indexed and contiguous. */
export class ContinuityInvariant extends Invariant {
  readonly name = "continuity";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey === "plan") return this.#taskContinuity(ctx);
    return [];
  }

  /** Plan task ids must be exactly 1..N. */
  #taskContinuity(ctx: JudgeContext): FindingDraft[] {
    const blocks = this.tasks(ctx);
    if (blocks.length === 0) return [];
    const findings: FindingDraft[] = [];
    blocks.forEach((block, index) => {
      const expected = index + 1;
      if (block.id === expected) return;
      findings.push(
        this.finding(
          ctx,
          `Task ${block.id}`,
          "judging.numbering.taskContiguous",
          { id: block.id, position: index + 1 },
          "renumber the tasks so they run exactly 1..N without gaps or duplicates",
        ),
      );
    });
    return findings;
  }
}

/** hollow — a structural surface that is present but carries no content. */
export class HollowInvariant extends Invariant {
  readonly name = "hollow";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "plan") return [];
    const findings: FindingDraft[] = [];
    for (const block of this.tasks(ctx)) {
      if (block.sections.length > 0) continue;
      findings.push(
        this.finding(
          ctx,
          `Task ${block.id}`,
          "judging.hollow.task",
          { id: block.id },
          "fill the task block with its Objective/Files/Consumes/Produces/Steps/Acceptance/DependsOn fields or delete it",
        ),
      );
    }
    return findings;
  }
}

/** list-marker-not-doubled — a list item carries exactly one leading marker. A bullet whose
 *  content starts with another bullet marker (`- - x`, `* + y`) is a doubled marker, not
 *  nested content. The read is the tree's `listItem` walk: an item whose first child is
 *  itself a list. A thematic break parses as a separator, so the tree exempts it by
 *  construction. */
export class ListMarkerInvariant extends Invariant {
  readonly name = "list-marker-not-doubled";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    return ctx.selector
      .doubledMarkerItems()
      .map((node) =>
        this.finding(
          ctx,
          "list-marker",
          "judging.listMarker.doubled",
          { text: node.text },
          "merge the doubled list marker into a single marker",
        ),
      );
  }
}

/** cross-doc-chain — the identity chain resolves. The chain is expressed in identity keys
 *  only: a plan is chained to the identity document sharing its `slug:`. A document that has
 *  no chain root is judged by no arm here. */
export class CrossDocChainInvariant extends Invariant {
  readonly name = "cross-doc-chain";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey === "plan") return this.#planChain(ctx);
    return [];
  }

  /** The plan chain face — the plan's identity chain is the identity document sharing its
   *  `slug:`: a plan with no same-slug identity document has no design spec to dispatch
   *  against, and the finding names the `slug` key. The positive half is a same-slug `spec`. */
  #planChain(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "plan") return [];
    const slug = ctx.head.slug;
    // A placeholder or missing slug is presence's surface, never this arm's.
    if (slug === null || this.isPlaceholder(slug)) return [];
    // An identity question, never a first pick: n ≥ 1 is an identity, so the chain never
    // claims "no identity document" over an ambiguous set.
    if (ctx.index.hasIdentity(slug)) return [];
    // The index's silence is not the disk's: a scan that discarded a candidate (an
    // unreadable document, one carrying no recognized doc type) cannot answer an absence,
    // so this arm is silent over an incomplete scan — zero refusal, the undecided read.
    if (!ctx.index.complete()) return [];
    return [
      this.finding(
        ctx,
        "slug",
        "judging.planSlug.noIdentity",
        { slug },
        `add a spec document declaring slug: ${slug} (its doc-type: spec)`,
      ),
    ];
  }
}

/** decision-head-keys — a decision's front-matter key set is closed to the keys its registry
 *  declares: every undeclared key (including a third relation word) is a named finding. */
export class DecisionHeadKeysInvariant extends Invariant {
  readonly name = "decision-head-keys";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "decision") return [];
    const allowed = this.elementsOf(ctx)
      .filter((element) => element.home === "frontmatter")
      .map((element) => element.anchor);
    const allowedSet = new Set(allowed);
    const findings: FindingDraft[] = [];
    for (const key of ctx.head.keys()) {
      if (allowedSet.has(key)) continue;
      findings.push(
        this.finding(
          ctx,
          key,
          "judging.decisionHeadKeys.undeclared",
          { key, allowed: allowed.join(", ") },
          `remove the undeclared front-matter key "${key}" — a decision head declares only ${allowed.join(", ")}`,
        ),
      );
    }
    return findings;
  }
}

/** decision-relations — a decision's `supersedes` targets resolve to declared decisions and
 *  the edge set closes no cycle. `related` stays a weak link: its dangling targets are a
 *  reading, never a finding. */
export class DecisionRelationsInvariant extends Invariant {
  readonly name = "decision-relations";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "decision") return [];
    const slug = ctx.head.slug;
    if (slug === null || this.isPlaceholder(slug)) return [];
    const supersedes = ctx.head
      .values("supersedes")
      .filter((target) => !this.isPlaceholder(target));
    const related = ctx.head.values("related").filter((target) => !this.isPlaceholder(target));
    const relations = DecisionRelations.of(ctx.world, ctx.index, ctx.landedDecisions, {
      slug,
      supersedes,
      related,
    });
    const findings: FindingDraft[] = [];
    if (ctx.index.complete()) {
      for (const target of supersedes) {
        if (relations.has(target)) continue;
        findings.push(
          this.finding(
            ctx,
            "supersedes",
            "judging.decisionRelations.supersedesDangling",
            { target },
            `point supersedes at a declared decision record, or remove "${target}"`,
          ),
        );
      }
    }
    const cycle = relations.cycleOf(slug);
    if (cycle !== null) {
      findings.push(
        this.finding(
          ctx,
          "supersedes",
          "judging.decisionRelations.supersedesCycle",
          { cycle: cycle.join(" -> ") },
          "break the supersedes cycle — a decision cannot supersede itself directly or through a chain",
        ),
      );
    }
    return findings;
  }
}

/** driven-by-refs — every `driven-by` target on a spec resolves to a declared decision. */
export class DrivenByRefsInvariant extends Invariant {
  readonly name = "driven-by-refs";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "spec") return [];
    if (!ctx.index.complete()) return [];
    const targets = ctx.head.values("driven-by").filter((target) => !this.isPlaceholder(target));
    if (targets.length === 0) return [];
    const relations = DecisionRelations.of(ctx.world, ctx.index, ctx.landedDecisions);
    const findings: FindingDraft[] = [];
    for (const target of targets) {
      if (relations.has(target)) continue;
      findings.push(
        this.finding(
          ctx,
          "driven-by",
          "judging.drivenBy.dangling",
          { target },
          `point driven-by at a declared decision record (docs/kairos/decisions/), or add the decision it names`,
        ),
      );
    }
    return findings;
  }
}

// ---------------------------------------------------------------------------
// the graph legs
// ---------------------------------------------------------------------------

/** wave-width-at-most-three — the plan-scope preventive rule: no DependsOn layer of the plan
 *  may carry more than `MAX_TASKS_PER_WAVE` tasks. The layers arrive READY-MADE through
 *  `ctx.taskLayers` — the caller injects the graph's own decomposition, the single derivation
 *  authority. This rule therefore never re-derives batches and never imports the graph class.
 *
 *  A missing layer fact (a call site with no plan graph) yields ZERO findings: the degradation
 *  is visible on the caller's checked row, never turned into a refusal. */
export class WaveWidthInvariant extends Invariant {
  readonly name = "wave-width-at-most-three";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const layers = ctx.taskLayers;
    if (layers === undefined) return [];
    const findings: FindingDraft[] = [];
    for (const layer of layers) {
      if (layer.length <= MAX_TASKS_PER_WAVE) continue;
      const ids = [...layer].sort((left, right) => left - right);
      findings.push(
        this.finding(
          ctx,
          "DependsOn",
          "judging.dependsOnLayer.tooWide",
          { ids: ids.join(","), count: ids.length, max: MAX_TASKS_PER_WAVE },
          `chain the extra tasks through the plan's **DependsOn** edges so no layer carries more than ${MAX_TASKS_PER_WAVE} tasks`,
        ),
      );
    }
    return findings;
  }
}

/** dangling-task-ref — a `Consumes` / `Produces` row naming a task the plan does not declare.
 *  The candidate is the parenthesised `Task N` marker: a group may name several tasks (only
 *  the first carries the prefix), and every id inside it is judged on its own. A row with no
 *  marker is no candidate — prose that merely looks like a reference is never judged. */
export class DanglingTaskRefInvariant extends Invariant {
  readonly name = "dangling-task-ref";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "plan") return [];
    const declared = new Set(this.tasks(ctx).map((block) => block.id));
    const findings: FindingDraft[] = [];
    for (const block of this.tasks(ctx)) {
      for (const section of block.sections) {
        if (section.key !== "Consumes" && section.key !== "Produces") continue;
        for (const id of DanglingTaskRefInvariant.#referencedIds(section.lines)) {
          if (declared.has(id)) continue;
          findings.push(
            this.finding(
              ctx,
              `Task ${block.id}`,
              "judging.danglingTaskRef",
              { section: section.key, id },
              `point the ${section.key} row at a declared task, or declare the task it names`,
            ),
          );
        }
      }
    }
    return findings;
  }

  /** Every task id the field's markers name, in reading order. */
  static #referencedIds(lines: readonly string[]): readonly number[] {
    const ids: number[] = [];
    for (const line of lines) {
      for (const marker of line.matchAll(TASK_MARKER)) {
        for (const part of (marker[1] ?? "").split(REFERENCE_SEPARATOR)) {
          const id = Number(part.trim().replace(TASK_PREFIX, "").trim());
          if (Number.isInteger(id) && id > 0) ids.push(id);
        }
      }
    }
    return ids;
  }
}

/** The parenthesised task marker — `（Task 2 · 3 · 4）` and its ASCII form. The group starts
 *  with the literal `Task`, and every id after it may be bare. */
const TASK_MARKER = /[（(]\s*Task\s+([^）)]*)[）)]/g;

/** The separator between two ids inside one marker (`·` and the two commas). */
const REFERENCE_SEPARATOR = /[·・,，]/;

/** The one prefix a continuation id may still carry (`Task 43` beside `2 · 43`). */
const TASK_PREFIX = /^Task\s+/i;

/** depends-on-cycle — a `DependsOn` edge set that closes a cycle. The graph is a general
 *  DIRECTED graph, not a function graph: `DependsOn 3, 7` is two edges, so a cycle can close
 *  through the second. The judgment is never re-derived here — the caller injects the
 *  graph's own issues together with the ONE rendered detail line, so this row and the gate's
 *  `details` print the same bytes and the template has one author. */
export class DependsOnCycleInvariant extends Invariant {
  readonly name = "depends-on-cycle";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "plan") return [];
    return (ctx.graphIssues ?? [])
      .filter((issue) => issue.kind === "cycle")
      .map((issue) => ({
        path: ctx.path,
        field: `Task ${issue.task}`,
        message: issue.detail,
        fix: issue.fix,
        kind: this.name,
      }));
  }
}

// ---------------------------------------------------------------------------
// single-create — the plan's claimed-file declaration set
// ---------------------------------------------------------------------------

/** The VERB face's vocabulary — what a `Files` row's label says, five values with the `other`
 *  bucket catching every spelling the declared verb column does not carry (never a guess at
 *  what the spelling meant). */
export type FileVerb = "create" | "modify" | "test" | "delete" | "other";

/** The CLAIM face's answer — whether a row's path is claimed by the line that names it, and
 *  with which spelling. Deliberately a SECOND fact, wider than "created or modified": the
 *  claim face covers the whole declared label vocabulary (`identity/registry.ts#FILE_LABEL_ROWS`),
 *  so `Test:` and `Delete:` claim their path exactly as `Create:` and `Modify:` do.
 *
 *  The `outside` variant is the reader's answer for a label the vocabulary does not carry: it
 *  carries the comparison word, and the CONSUMER decides what that means — this reader answers a
 *  membership question, it never judges a spelling. It is a tagged variant rather than a
 *  literal member so the closed claim set stays a key domain: a record keyed by
 *  `Exclude<FileClaim, { kind: "outside" }>` compiles, and no row can declare the variant. */
export type FileClaim =
  | "create"
  | "modify"
  | "test"
  | "delete"
  | "none"
  | { readonly kind: "outside"; readonly word: string };

/** One `Files` row's declaration — the (verb, claim, path) triple one inline segment names. */
export interface FileDeclaration {
  /** The path token as written, minus the coordinate — the reader strips one `:N` / `:N-M`
   *  suffix (`PathShape#stripCoordinate`) and performs no other erasure, so a leading `./`
   *  and a trailing `/` reach this field as written. A consumer that wants the line back
   *  cannot read it: the field names the location, not the line. */
  readonly path: string;
  /** The verb face's reading of the row's label. */
  readonly verb: FileVerb;
  /** The claim face's reading of the row's label. */
  readonly claim: FileClaim;
}

/**
 * FileDeclarations — the `Files` row read the `single-create` rule judges. Invariant: one
 * line yields one declaration per the path tokens it can read, each carrying the reading of the
 * label its own segment states — or, for a bare continuation, the last label the line stated —
 * so a `Test:` segment never re-labels the paths it follows.
 *
 * A token's claim is a fact of the prose, never of the token's shape — and the fact is judged
 * by the CONSUMER, never here. The vocabulary decides a label's CLAIM, never its OWNERSHIP: a
 * segment that STATES a label owns itself and everything after it, so `Create: `a.ts` · 测试
 * `t1.ts` · `t2.ts`` declares `a.ts` and hands the two test paths `none` — never the `Create:`
 * from further back, because a test list is not a creation. A BARE continuation segment
 * (`·` · `；` · `、` · `;`) states no label of its own, so it carries the last stated label and IS
 * a declaration. A parenthetical CITATION neither claims its tokens nor re-labels the segments
 * after it; its tokens come back with claim `none` on the `other` face, exactly as a stated
 * label's tokens come back with that label's claim, so `frame.ts#emptyFilesOf` still sees a
 * `Files` row that names paths. The separator split therefore runs outside parentheses and
 * outside inline-code spans: a `；` inside a citation — or a `·` inside a path — never cuts a
 * segment. A parenthetical span is lifted OUT of its segment as that segment's cited text, so a
 * label written around one (`Modify (diagram evidence):`) stays one label and its declarations
 * survive.
 *
 * Both faces read the declared label table (`identity/registry.ts#FILE_LABEL_ROWS`), one column
 * each, and only at the label slot: no word of the vocabulary is a code literal, and a declared
 * spelling is read there and nowhere else — there is no whole-body recognition pass, so a label
 * word never edits prose carrying the same spelling. The reader answers MEMBERSHIP; what an
 * undeclared spelling means is the consumer's judgment (`outside` below).
 *
 * That verdict reaches a declaration only for a spelling the line STATES — the colon form whose
 * label is a RUN of words: letters, digits, `_` and `-`, space-separated, compared by its first
 * word through `#labelWordOf`. `Foo: x` states one, and so does `New file: `a.ts``, whose
 * comparison word is the `new` the table does not carry — that spelling prints the one finding.
 * A bare opening word (`新增 `b.ts``) never states one (`stated: false`): prose opens with a word
 * too, so reading every one as a misspelled label would report the row's own prose. A label
 * carrying punctuation, a quote or markdown emphasis (`以及那条判「…：`, `改完再验**：`) states
 * none either — there the colon closed a clause of prose, so the segment records `none` and
 * prints nothing rather than judging punctuation; `#labelOf` carries that shape test. `claimOf`
 * answers membership for ANY label, so the gate belongs to the LINE reader: widening it means
 * widening this one, never reading the verdict as unconditional.
 *
 * The read lives beside its only consumer: the block grammar normalizes the section shapes
 * and the claim face reads the row's own spelling, so a second reader would be the drift this
 * family exists to prevent.
 */
// biome-ignore lint/complexity/noStaticOnlyClass: the `Files` row reader is a declared static reader set — the repo's zero-bare-function discipline admits no standalone parser.
export class FileDeclarations {
  /** The inline segment separators of one `Files` value line, tested one character at a time
   *  by the segment walk — a separator inside a paren or a quoted span never splits. */
  static readonly SEPARATORS = /[;；、·]/;

  /** The legacy cross-form's field wrapper — `- **Files**: <value>` — stripped so the value
   *  face sees the same text a `#### Files` heading's line carries. */
  static readonly FIELD_MARKER = /^\*\*[^*]+\*\*\s*[:：]\s*/;

  /** The optional line label a `Files` segment may carry, COLON form — `Create:` ·
   *  `Modify (diagram evidence):` · `Modify（diagram evidence）：`. A label carries no dot and no
   *  slash: a
   *  path-shaped token before a colon (`cli.ts:41`) is a coordinate, never a verb. */
  static readonly ROW_LABEL = /^([^:：`/.]{1,40}?)\s*[:：]\s*/;

  /** The whole shape a stated label's TEXT takes — one or more words of letters, digits, `_` and
   *  `-`, space-separated. A label may carry several words and is compared by its first, so a
   *  multi-word spelling (`New file:`) is one the vocabulary can judge. What this shape excludes
   *  is punctuation, a quote or markdown emphasis: a segment carrying one of those ends a clause
   *  of prose with its colon rather than stating a label. */
  static readonly LABEL_TEXT = /^[\p{L}\p{N}_-]+(?:\s+[\p{L}\p{N}_-]+)*$/u;

  /** The leading label in its BARE-word form (`- Create `x``) — the first word, taken
   *  whenever it is shaped like a label rather than like a value. */
  static readonly WORD_LABEL = /^([^:：`/.\s]{1,40})\s+/;

  /** The placeholder spellings a `Files` value line may carry INSTEAD of a path. */
  static readonly PLACEHOLDERS: ReadonlySet<string> = new Set(["", "none", "(none)"]);

  /** One block's declarations — every path its `Files` section names, in document and inline
   *  order. */
  static of(block: TaskBlock): readonly FileDeclaration[] {
    const section = block.sections.find((entry) => entry.key === "Files");
    if (section === undefined) return [];
    const declarations: FileDeclaration[] = [];
    for (const line of section.lines) {
      declarations.push(...FileDeclarations.#ofLine(line));
    }
    return declarations;
  }

  /** The verb face's reading of one label — the declared verb column over the label's first
   *  word, lowercased, with one trailing colon peeled. A spelling whose row declares no verb
   *  column — the bucket and every claim-only alias — reads `other`, and so does a spelling the
   *  table does not carry at all. */
  static verbOf(label: string): FileVerb {
    const row = FileDeclarations.#rowOf(label);
    return (row?.verb ?? "other") as FileVerb;
  }

  /** The claim face's reading of one label — the declared claim column, or the `outside`
   *  verdict carrying the comparison word when the table does not carry the spelling. The two
   *  columns are read apart on purpose: `Add:` states `other` and claims `create`. */
  static claimOf(label: string): FileClaim {
    const row = FileDeclarations.#rowOf(label);
    if (row !== undefined) return row.claim as FileClaim;
    return { kind: "outside", word: FileDeclarations.#labelWordOf(label) };
  }

  /** Whether a claim is the reader's out-of-vocabulary verdict rather than a claim. A consumer
   *  reads this BEFORE the claim, because the verdict answers "is this spelling declared", not
   *  "does this row claim its path". */
  static isOutside(claim: FileClaim): claim is { readonly kind: "outside"; readonly word: string } {
    return typeof claim === "object";
  }

  /** The declared row one label names — the ONE normalization both faces share: first word,
   *  lowercased, one trailing colon peeled, then a lookup on the spelling column. `Other` and
   *  `other` therefore reach the same row. */
  static #rowOf(label: string): FileLabelRow | undefined {
    const word = FileDeclarations.#labelWordOf(label);
    return FILE_LABEL_ROWS.find((row) => row.spelling === word);
  }

  /** The label's comparison word — its first space-separated word, lowercased, with one
   *  trailing colon (`:` or `：`) peeled. */
  static #labelWordOf(label: string): string {
    return (label.trim().split(/\s+/)[0] ?? "").toLowerCase().replace(/[:：]$/, "");
  }

  /** One segment's label in either form — the colon form first, then the opening bare word. The
   *  two forms answer differently at an UNDECLARED spelling: a colon STATES a label, so an
   *  undeclared spelling there is a misspelled label; a bare first word only ACTS as a label when
   *  the declaration carries it, because a prose segment (`新增 `x``) opens with a word that is
   *  not a label at all.
   *
   *  A colon label is `stated` when the whole label is a RUN of words — letters, digits, `_` and
   *  `-`, space-separated. `Foo: x` states one, and so does `New file: x`, whose comparison word
   *  is the `new` the vocabulary does not carry; a word run states a label in whatever language
   *  it is written, and the skeleton carries one, so a non-English spelling there is a misspelling
   *  its consumer reports. A label carrying punctuation, a quote or markdown emphasis
   *  (`以及那条判「…：`, `改完再验**：`) states none: there the colon closed a clause of prose, and
   *  reporting it would judge punctuation rather than a label. */
  static #labelOf(
    segment: string,
  ): { readonly label: string; readonly rest: string; readonly stated: boolean } | null {
    const colon = FileDeclarations.ROW_LABEL.exec(segment);
    if (colon !== null) {
      return {
        label: colon[1] ?? "",
        rest: segment.slice(colon[0].length),
        stated: FileDeclarations.LABEL_TEXT.test(colon[1] ?? ""),
      };
    }
    const bare = FileDeclarations.WORD_LABEL.exec(segment);
    if (bare === null) return null;
    return { label: bare[1] ?? "", rest: segment.slice(bare[0].length), stated: false };
  }

  /** One `Files` value line's declarations — the bullet and the legacy field wrapper
   *  stripped, the line split into segments, and each segment read on both faces. A segment
   *  stating a label lends THAT label to the bare continuations after it, whatever its claim —
   *  the vocabulary decides the claim, never the ownership. The tokens a parenthetical span
   *  quotes are citations of the segment they sit in: a citation neither claims its tokens nor
   *  lends anything, and its tokens still come back. */
  static #ofLine(line: string): readonly FileDeclaration[] {
    const body = line
      .replace(/^[-*+](?:\s+|$)/, "")
      .replace(FileDeclarations.FIELD_MARKER, "")
      .trim();
    if (FileDeclarations.PLACEHOLDERS.has(body.toLowerCase())) return [];
    const declarations: FileDeclaration[] = [];
    let verb: FileVerb = "other";
    let claim: FileClaim = "none";
    for (const segment of FileDeclarations.#segmentsOf(body)) {
      const label = FileDeclarations.#labelOf(segment.text);
      // A labelled segment reads on its OWN label, and a label the line STATES owns the bare
      // continuations after it whatever its claim: the vocabulary decides the claim, never the
      // ownership, so a `测试`/`Note:` label lends `none` and never a `Create:` from further back.
      const face: FileVerb = label === null ? verb : FileDeclarations.verbOf(label.label);
      const stated: FileClaim = label === null ? claim : FileDeclarations.claimOf(label.label);
      // A bare word is a label only when the declaration carries it: reading every prose
      // segment's opening word as a misspelled label would report the row's own prose. The
      // colon form states a label outright, so an undeclared spelling THERE is the reader's
      // `outside` verdict and only that form reaches the consumer as one.
      const recorded: FileClaim =
        label !== null && FileDeclarations.isOutside(stated) && !label.stated ? "none" : stated;
      if (label !== null) {
        verb = face;
        // The `outside` verdict answers a membership question, never a claim: it lends `none`
        // to the bare continuations after it, exactly as a stated `Other:` does.
        claim = FileDeclarations.isOutside(stated) ? "none" : stated;
      }
      for (const target of FileDeclarations.#tokensOf(label === null ? segment.text : label.rest)) {
        declarations.push({ path: target, verb: face, claim: recorded });
      }
      // A citation's tokens come back with claim `none`, whatever its form — the exclusion is
      // the gate's, and the record is what keeps the row a declaration for the second consumer.
      for (const cited of segment.cited) {
        for (const target of FileDeclarations.#tokensOf(cited)) {
          declarations.push({ path: target, verb: "other", claim: "none" });
        }
      }
    }
    return declarations;
  }

  /** One `Files` value line's segments — the separator split, with each parenthetical span kept
   *  as its segment's CITED text (a `；` inside it is prose, not a separator) and each
   *  inline-code span kept intact (a `·` inside a path is part of the path). The span's own
   *  delimiters never reach the segment text: a citation says what it is through its claim, not
   *  through punctuation, so no segment can carry a token the document does not state and a
   *  label like `Modify (diagram evidence):` stays one label. */
  static #segmentsOf(
    body: string,
  ): readonly { readonly text: string; readonly cited: readonly string[] }[] {
    const segments: { text: string; cited: string[] }[] = [];
    let current = "";
    let citation = "";
    let cited: string[] = [];
    let parens = 0;
    let quoted = false;
    const flush = (): void => {
      const text = current.trim();
      if (text.length > 0 || cited.length > 0) segments.push({ text, cited });
      current = "";
      cited = [];
    };
    for (const char of body) {
      if (char === "`") quoted = !quoted;
      const opens = !quoted && (char === "(" || char === "（");
      const closes = !quoted && (char === ")" || char === "）");
      if (opens) {
        parens += 1;
        if (parens === 1) citation = "";
        else citation += char;
        continue;
      }
      if (closes && parens > 0) {
        parens -= 1;
        if (parens === 0) {
          cited.push(citation.trim());
          citation = "";
        } else citation += char;
        continue;
      }
      if (parens > 0) {
        citation += char;
        continue;
      }
      if (!quoted && FileDeclarations.SEPARATORS.test(char)) {
        flush();
        continue;
      }
      current += char;
    }
    flush();
    return segments;
  }

  /** One segment's path tokens — the quoted spans are the declaration when the segment quotes
   *  its paths, and an unquoted value (already split at the separators) is one token. Each
   *  token loses its coordinate suffix HERE, once, and keeps every other byte: the admission
   *  and the claim key below read this one spelling, so `a.ts:41` and `a.ts` never split a
   *  claim. */
  static #tokensOf(value: string): readonly string[] {
    const remainder = value.trim();
    if (FileDeclarations.PLACEHOLDERS.has(remainder.toLowerCase())) return [];
    const spans = [...remainder.matchAll(/`([^`]+)`/g)]
      .map((match) => (match[1] ?? "").trim())
      .filter((token) => token.length > 0);
    // A segment that quotes its paths declares exactly those; a quoted placeholder declares
    // none of them.
    const tokens = spans.length === 0 ? [remainder] : spans;
    return tokens
      .filter((token) => !FileDeclarations.PLACEHOLDERS.has(token.toLowerCase()))
      .map((token) => PathShape.stripCoordinate(token));
  }
}

/** single-create — one path is CREATED once, and its `Create:` row comes before every other
 *  declaring row. The judgment needs two answers the `Files` reader keeps apart: the VERB face
 *  says what a row's label states, and the CLAIM face says whether the row claims its path at
 *  all. The claim face covers the whole declared label vocabulary — a `Test:` or a `Delete:` row
 *  claims its path exactly as `Modify:` does, and a spelling whose row carries a claim alone
 *  (`Add:` · `modified`) claims what that row declares — so two spellings of one defect get one
 *  verdict. A label the vocabulary does not carry is the third answer: it claims no path, and
 *  this rule prints the one finding that says so.
 *
 *  The rule reads the declaration SET, never a line count: a path declared twice on one row is
 *  one declaration, a path restated as `Modify:` after its `Create:` is the normal increment,
 *  and only two states are refused — more than one `Create:` row, and a `Create:` row that
 *  sits after a task which already declared the path.
 *
 *  The DOMAIN is token identity over two written forms, one sentence: a FILE (no trailing
 *  `/`, read by the path grammar) and a SLICE (a trailing `/` behind at least one non-empty
 *  segment, so the bare `/` names no slice and a pattern like `<slug>/` names a rule for
 *  deriving a path rather than a location). The judgment never asks which file inside a slice
 *  belongs to which wave — that question needs the code to exist, so no containment algebra
 *  is derived here; `docs/adr/` and `docs/adr/x.ts` are two tokens. The domain rides an
 *  injectable reader so the plan's synthetic fixture can run the same judgment with the slice
 *  form switched off, proving the wider domain adds no finding (the corpus is not a fixture).
 */
export class SingleCreateInvariant extends Invariant {
  readonly name = "single-create";

  /** The admission reader — which written token names a location this rule judges. */
  readonly #admits: (token: string) => boolean;

  constructor(admits: (token: string) => boolean = SingleCreateInvariant.declared) {
    super();
    this.#admits = admits;
  }

  /** The DECLARED domain, default form: the file grammar `PathShape.pathOf` and the slice
   *  shape this rule owns. */
  static declared(token: string): boolean {
    return PathShape.pathOf(token) !== null || SingleCreateInvariant.#sliceOf(token) !== null;
  }

  /** The SLICE form's read — the prefix a trailing `/` leaves, or null for the bare `/`, for
   *  an empty segment (`a//`) and for a pattern. */
  static #sliceOf(token: string): string | null {
    if (!token.endsWith("/") || PathShape.isPattern(token)) return null;
    const prefix = token.slice(0, -1);
    if (prefix === "" || prefix.includes(":")) return null;
    if (prefix.split("/").some((segment) => segment.length === 0)) return null;
    return prefix;
  }

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "plan") return [];
    const findings: FindingDraft[] = [];
    const outside = new Set<string>();
    for (const [claimed, tasks] of this.#claimSets(ctx, outside)) {
      findings.push(...this.#judgePath(ctx, claimed, tasks));
    }
    for (const word of outside) findings.push(this.#outsideFinding(ctx, word));
    return findings;
  }

  /** The claim set every path-level judgment reads [...]. A path is counted once per task:
   *  an inline restatement of the same row is one declaration. Tokens outside the declared
   *  domain (`<slug>`, a bare word, a `#`-member, the bare `/`) name no location and claim
   *  nothing. This admission is also where the prose fact is judged: the reader hands back a
   *  citation's token with claim `none`, so the citation exclusion lives HERE, not in the
   *  reader — `frame.ts#emptyFilesOf` keeps reading the row as a file change. A spelling the
   *  label vocabulary does not carry claims NO path either, and its comparison word is
   *  collected for the one finding it produces. */
  #claimSets(
    ctx: JudgeContext,
    outside: Set<string>,
  ): ReadonlyMap<string, ReadonlyMap<number, boolean>> {
    const paths = new Map<string, Map<number, boolean>>();
    for (const block of this.tasks(ctx)) {
      for (const declaration of FileDeclarations.of(block)) {
        if (FileDeclarations.isOutside(declaration.claim)) {
          outside.add(declaration.claim.word);
          continue;
        }
        if (declaration.claim === "none") continue;
        if (!this.#admits(declaration.path)) continue;
        const tasks = paths.get(declaration.path) ?? new Map<number, boolean>();
        tasks.set(block.id, (tasks.get(block.id) ?? false) || declaration.verb === "create");
        paths.set(declaration.path, tasks);
      }
    }
    return paths;
  }

  /** The one finding an out-of-vocabulary label produces — printed once per WORD, so two rows
   *  that write the same label report it once. The word is the claim face's own comparison
   *  word, so the message and the dedupe key are the same spelling. */
  #outsideFinding(ctx: JudgeContext, word: string): FindingDraft {
    return this.finding(
      ctx,
      "Files",
      "judging.fileLabel.outsideVocabulary",
      { word },
      "write the label as one of the declared spellings (Create: · Modify: · Test: · Delete:), or drop it",
    );
  }

  /** One path's verdict — the canonical `Create:` rows against every earlier declaring task.
   *  Only the `Create:` spelling counts as a creating row: an `Add:` claim makes a later
   *  `Create:` late, but two `Add:` rows never claim to have created anything. */
  #judgePath(
    ctx: JudgeContext,
    claimed: string,
    tasks: ReadonlyMap<number, boolean>,
  ): readonly FindingDraft[] {
    const creates = [...tasks]
      .filter(([, creates]) => creates)
      .map(([task]) => task)
      .sort((left, right) => left - right);
    if (creates.length > 1) {
      return [
        this.finding(
          ctx,
          "Files",
          "judging.singleCreate.duplicateCreates",
          { claimed, creates: creates.join(", ") },
          "keep one Create: row per path — the row that first claims the path owns its creation",
        ),
      ];
    }
    const owner = creates[0];
    if (owner === undefined) return [];
    const earlier = [...tasks.keys()].filter((task) => task < owner).sort((a, b) => a - b);
    if (earlier.length === 0) return [];
    return [
      this.finding(
        ctx,
        "Files",
        "judging.singleCreate.lateCreate",
        {
          owner,
          claimed,
          earlier: earlier
            .map((task) => ctx.translate("judging.singleCreate.lateCreateItem", { task }))
            .join(ctx.translate("judging.singleCreate.lateCreateJoin")),
        },
        "move the Create: row to the first task that claims the path, and let later tasks declare Modify:",
      ),
    ];
  }
}
