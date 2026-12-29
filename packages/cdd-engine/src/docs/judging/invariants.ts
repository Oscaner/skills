// packages/cdd-engine/src/docs/judging/invariants.ts
// The invariant strategy family: every structural judgment of a document is ONE strategy
// class, and the rule table (`judging/rules.ts`) is the list — each declared row names
// exactly one class here, and the class's `name` is verbatim the row id.
//
//   doc scope    — presence · declared-section · domain · crosslink · section-order ·
//                  continuity · residue · hollow · file-existence · sibling-scan ·
//                  link-shape · slug-ref · cross-doc-chain · section-scoped-domain ·
//                  phase-design-spec-is-phase-spec;
//                 the change-history family — change-history-version-unique ·
//                  change-history-header-columns · change-history-row-shape ·
//                  change-history-row-not-in-other-table · list-marker-not-doubled;
//                 the identity legs — task-id-unique · phase-id-unique · decision-id-unique;
//                 the decision index — decision-index-row-shape · decision-address-unique;
//                 the table shapes — phase-inventory-row-shape;
//                 the dependency cell — dependency-cell-grammar;
//                 the record face — record-not-doc-root-entry;
//                 the shape gate — change-history-date-shape;
//                 the graph legs — wave-width-at-most-three · single-create ·
//                  dangling-task-ref · depends-on-cycle · change-history-newest-last;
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

import path from "node:path";
import type { RepoPath } from "../../env/paths/root.ts";
import type { FrontMatter } from "../grammar/frontmatter.ts";
import { frontmatterOf } from "../grammar/frontmatter.ts";
import { Lineage } from "../grammar/lineage.ts";
import type { HeadingBranch, MarkdownTree } from "../grammar/markdown-tree.ts";
import { TaskBlocks } from "../grammar/task-blocks.ts";
import type { TaskBlock } from "../grammar/types.ts";
import { docTypeSpellingOf } from "../identity/declared-type.ts";
import {
  type ChainLink,
  type CharterParsed,
  type DesignGroup,
  DocParser,
  type ParsedDoc,
  type ParsedTable,
  type SectionBlock,
} from "../identity/doc-parse.ts";
import type { DocShape, DocSkeleton, DocSlices, ElementSlice } from "../identity/project.ts";
import {
  DEPENDENCY_CLASSES,
  DEPENDENCY_HEADS,
  type DependencyHeadRow,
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
import type { DocumentIndex, DocumentWorld } from "./closure.ts";
import { docNamespaceOf, docRootNamesOf } from "./closure.ts";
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

/** The table section heading anchors of the charter the hollow rule reads. */
const CHARTER_TABLE_NAMES = [
  "Issue inventory",
  "Phase inventory",
  "Decision index",
  "Change history",
];

/** Home surfaces the presence rule judges — the structural doc surface (table
 *  rows/columns/tokens are judged by hollow / section-scoped strategies). */
const PRESENCE_HOMES: ReadonlySet<string> = new Set([
  "frontmatter",
  "section",
  "facet",
  "task-block",
  "task-field",
  "task-step",
  "design-body",
  "conditional",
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

  /** The doc's `## Change history` table — the ONE lineage read face all four doc types
   *  expose. The record keeps the header and the body rows verbatim: a row whose cell count
   *  disagrees with the header is judged by `change-history-row-shape`, never repaired or
   *  dropped here. */
  protected changeHistory(ctx: JudgeContext): ParsedTable {
    return ctx.parsed.tables["Change history"];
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

  /** The charter's table section heading anchors (registry-declared). */
  protected charterTableHeadings(ctx: JudgeContext): readonly string[] {
    if (ctx.docKey !== "charter") return [];
    return ctx.registries.charter.elements
      .filter(
        (element) =>
          element.home === "section" &&
          element.anchor.startsWith("## ") &&
          CHARTER_TABLE_NAMES.some((name) => element.anchor.includes(name)),
      )
      .map((element) => element.anchor);
  }

  /** The `[text](target)` targets of one line — the ONE link read of the rule plane (the
   *  chain cells are the only surface that carries links). */
  protected linksOnLine(line: string): readonly ChainLink[] {
    const links: ChainLink[] = [];
    for (const match of line.matchAll(MARKDOWN_LINK_GLOBAL)) {
      links.push({ target: match[2] });
    }
    return links;
  }

  /** The link TEXT of the first `[text](target)` on one line — the marker read of the
   *  decision `#` cell, whose link label is the row's identity. Null on a line that carries
   *  no link. */
  protected linkTextOnLine(line: string): string | null {
    const match = MARKDOWN_LINK.exec(line);
    return match === null ? null : (match[1] ?? "").trim();
  }

  /** The Decision-index `#` cells in row order — the ONE read of the decision marker column,
   *  whose single link is both the row's identity and its record address. Empty when the
   *  document carries no index. */
  protected decisionMarkerCells(ctx: JudgeContext): readonly string[] {
    const data = this.record(ctx, "charter");
    if (data === null) return [];
    return data.tables["Decision index"].rows.map((row) => row[0] ?? "");
  }
}

/** The one `[text](target)` grammar of the rule plane — the chain and marker reads compile
 *  it, so a link's shape has a single expression. */
const MARKDOWN_LINK = /\[([^\]]*)\]\(([^)]+)\)/;

/** The global form of the same grammar — the multi-link read of one line. */
const MARKDOWN_LINK_GLOBAL = new RegExp(MARKDOWN_LINK.source, "g");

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
        if (ctx.head.value(element.anchor) !== null) continue;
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

/** The DECLARED `## Decision index` column set — the index header must equal it cell for cell
 *  (after `trim`), and every data row must carry its width. Four columns: the decision side
 *  has no `Record` column of its own, because the address lives inside the `#` cell's link. */
export const DECISION_INDEX_COLUMNS = ["#", "Decision", "Ruling", "Status"] as const;

/** The DECLARED `## Phase inventory` column set — same contract as the index: the header must
 *  equal it cell for cell (after `trim`), and every data row must carry its width. Seven
 *  columns, because `Scope` became `Conclusion` and `Acceptance criteria` became `Record`. */
export const PHASE_INVENTORY_COLUMNS = [
  "#",
  "Phase",
  "Conclusion",
  "Design spec",
  "Implementation plan",
  "Record",
  "Dependency",
] as const;

/** The declared shape of one charter table: where its parse record lives, the column set its
 *  header must equal, and the labels its findings carry. */
interface TableShape {
  /** The parsed-table key this shape judges. */
  readonly table: keyof CharterParsed["tables"];
  /** The declared column set, in column order. */
  readonly columns: readonly string[];
  /** The table's name as the finding prose spells it (`Decision-index`). */
  readonly title: string;
  /** The finding's field. */
  readonly field: string;
}

/** The two shape arms ONE charter table owes: its declared row width and its header's column
 *  set, read off the parser's table record (never a second per-line scan: the record already
 *  joins the headerless continuation runs a blank line detaches). Both are SHAPE facts the
 *  cell patterns cannot express: a row whose cell count disagrees with the declared columns (a
 *  dropped or hard-wrapped cell), and a header that does not carry the declared column set byte
 *  for byte (a renamed or reordered column silently redefines every row).
 *
 *  The header arm is what makes a NAME-KEYED cell read safe. `CharterParser.#phaseRows` takes
 *  the `Record` and `Dependency` cells by header name, so a header that kept the migration-era
 *  names would resolve neither: the two faces reading those cells would judge nothing while
 *  the contract reported zero findings. A lookup by name is only safe when the name is itself
 *  a judged fact — that is this arm. An absent section is not a shape defect: presence owns
 *  the missing table and `hollow` the present-but-empty one. */
abstract class TableShapeInvariant extends Invariant {
  /** The declared shape this judgment holds the table to. */
  protected abstract readonly shape: TableShape;

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const data = this.record(ctx, "charter");
    if (data === null) return [];
    const table = data.tables[this.shape.table];
    // The parse record's empty table carries no heading: the section is absent, not broken.
    if (table.heading === "") return [];
    return [...this.#headerFindings(ctx, table), ...this.#widthFindings(ctx, table)];
  }

  /** The header arm: the table's own column line, cell for cell, after `trim`. */
  #headerFindings(ctx: JudgeContext, table: ParsedTable): FindingDraft[] {
    const header = table.headerRow;
    if (header === null) return [];
    const declared = this.shape.columns;
    const cells = header.map((cell) => cell.trim());
    const conforms =
      cells.length === declared.length && cells.every((cell, index) => cell === declared[index]);
    if (conforms) return [];
    return [
      this.finding(
        ctx,
        this.shape.field,
        "judging.table.headerColumns",
        { title: this.shape.title, cells: cells.join(" | "), declared: declared.join(" | ") },
        `write the header as | ${declared.join(" | ")} | — the column set is declared, not free-form`,
      ),
    ];
  }

  /** The width arm: every data row against the declared column count. */
  #widthFindings(ctx: JudgeContext, table: ParsedTable): FindingDraft[] {
    const declared = this.shape.columns;
    return table.rows
      .filter((row) => row.length !== declared.length)
      .map((row) =>
        this.finding(
          ctx,
          this.shape.field,
          "judging.table.rowShape",
          { title: this.shape.title, cells: row.length, width: declared.length },
          "keep the row on one line with one cell per declared column — a hard-wrapped cell parses as a row of its own",
        ),
      );
  }
}

/** decision-index-row-shape — the `## Decision index` table's own shape. */
export class DecisionIndexRowShapeInvariant extends TableShapeInvariant {
  readonly name = "decision-index-row-shape";
  protected readonly shape: TableShape = {
    table: "Decision index",
    columns: DECISION_INDEX_COLUMNS,
    title: "Decision-index",
    field: "## Decision index",
  };
}

/** phase-inventory-row-shape — the `## Phase inventory` table's own shape. A charter that
 *  keeps the pre-rename header would otherwise never reach a judgment: the `Phase inventory
 *  columns` element's locator matches the declared line, so a stale one locates no candidate,
 *  while the parser's name-keyed cell reads answer "" for both renamed columns. */
export class PhaseInventoryRowShapeInvariant extends TableShapeInvariant {
  readonly name = "phase-inventory-row-shape";
  protected readonly shape: TableShape = {
    table: "Phase inventory",
    columns: PHASE_INVENTORY_COLUMNS,
    title: "Phase-inventory",
    field: "Phase inventory",
  };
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

/** phase-id-unique — every Phase-inventory phase id registers exactly once (charter). */
export class PhaseIdUniqueInvariant extends Invariant {
  readonly name = "phase-id-unique";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const data = this.record(ctx, "charter");
    if (data === null) return [];
    const findings: FindingDraft[] = [];
    const seenPhases = new Set<string>();
    for (const phase of data.chain.phases) {
      const lower = phase.id.toLowerCase();
      if (seenPhases.has(lower)) {
        findings.push(
          this.finding(
            ctx,
            "Phase inventory",
            "judging.phaseId.duplicate",
            { id: phase.id },
            "keep each phase id in exactly one Phase-inventory row",
          ),
        );
      }
      seenPhases.add(lower);
    }
    return findings;
  }
}

/** decision-id-unique — every Decision-index marker registers exactly once. The marker is the
 *  LINK TEXT of the `#` cell (the cell's link is the row's identity AND its address), read
 *  off the raw cell: two rows carrying `D5` make every human reference to that ruling
 *  ambiguous. No judgment resolves a marker against anything, so this leg judges only that
 *  the marker set is a set. */
export class DecisionIdUniqueInvariant extends Invariant {
  readonly name = "decision-id-unique";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    const seen = new Set<string>();
    for (const cell of this.decisionMarkerCells(ctx)) {
      const marker = this.linkTextOnLine(cell);
      if (marker === null || marker === "") continue;
      const key = marker.toLowerCase();
      if (seen.has(key)) {
        findings.push(
          this.finding(
            ctx,
            "Decision index",
            "judging.decisionId.duplicate",
            { marker },
            "keep each decision marker in exactly one Decision-index row",
          ),
        );
      }
      seen.add(key);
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
        const raw = ctx.head.value(element.anchor);
        if (raw === null) continue;
        // The skeleton's own placeholders (`:::fill <slot>` / `<…>`) are holder states, not
        // values — the strict scalar shapes judge a CONCRETE value. The exemption is SCOPED
        // to the keys the skeleton actually fills, so a hand-written placeholder on a truth
        // key (a fixed version / date / status literal) stays a finding.
        if (DomainInvariant.#skeletonFills(ctx, element.anchor) && this.isPlaceholder(raw)) {
          continue;
        }
        const rawPattern = element.valuePattern;
        if (rawPattern === undefined) continue;
        // The `doc-type` key's value domain has ONE home (`declared-type.ts#declaredTypeOf`), and
        // its retired-spelling normalization belongs to that home: judging the raw head value
        // against the current vocabulary would refuse a document whose only difference is the
        // retired word, which the declared-type read answers as the current type. Every other
        // front-matter key is judged as written.
        const value = element.anchor === "doc-type" ? docTypeSpellingOf(raw) : raw;
        if (!new RegExp(rawPattern).test(value)) {
          findings.push(
            this.finding(
              ctx,
              element.anchor,
              "judging.domain.outside",
              { value },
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
    if (ctx.docKey === "charter") return this.#charterCrosslinks(ctx);
    if (ctx.docKey === "plan") return this.#planCrosslinks(ctx);
    return [];
  }

  /** The charter's in-doc reference surfaces: issue rows + dependency cells. */
  #charterCrosslinks(ctx: JudgeContext): FindingDraft[] {
    const data = this.record(ctx, "charter");
    if (data === null) return [];
    const findings: FindingDraft[] = [];
    const ids = new Set(data.chain.phases.map((phase) => phase.id.toLowerCase()));
    for (const row of data.tables["Issue inventory"].rows) {
      const phaseCell = row[0]?.trim() ?? "";
      if (phaseCell !== "" && !ids.has(phaseCell.toLowerCase())) {
        findings.push(
          this.finding(
            ctx,
            "Issue inventory",
            "judging.issueInventory.phaseUnknown",
            { phase: JSON.stringify(phaseCell) },
            "set the Issue-inventory Phase column to a registered phase id",
          ),
        );
      }
    }
    // Phase-row dependency cells: every `depends-on` clause TARGET must be a registered
    // phase id. The clause read is the dependency grammar's own — an annotation is free text
    // (`§3.1`: reasons are preserved verbatim, and those reasons name phase numbers), so a
    // number the annotation merely mentions is never a dependency assertion.
    for (const phase of data.chain.phases) {
      for (const token of DependencyClauses.targets(phase.dependencyCell)) {
        if (!ids.has(token.toLowerCase())) {
          findings.push(
            this.finding(
              ctx,
              "Phase inventory",
              "judging.phaseInventory.dependencyUnknown",
              { phase: phase.id, token },
              `register ${token} in the Phase inventory or fix the dependency cell`,
            ),
          );
        }
      }
    }
    return findings;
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
// the dependency cell — the clause grammar of one cell
// ---------------------------------------------------------------------------

/** One dependency clause as the declared grammar reads it. */
export interface DependencyClause {
  /** The clause as written (trimmed). */
  readonly text: string;
  /** The clause's spelled form: `depends-on` carries a target, `none` is the `‖` form, and
   *  null means the clause's leading form is neither. */
  readonly kind: "depends-on" | "none" | null;
  /** The `P<n>` target of a `depends-on` clause — null on the other forms. */
  readonly target: string | null;
  /** Whether the whole clause falls inside the declared grammar. */
  readonly valid: boolean;
}

/**
 * DependencyClauses — the ONE read of a `Dependency` cell's clause grammar. Invariant: the
 * cell is split at the separators OUTSIDE parentheses (an annotation is free text and carries
 * the separator itself), each clause is read against the declared literal, and the annotation
 * is never read for a number — the grammar's only target is the one a `depends-on` head
 * spells.
 *
 * ONE paren model serves both halves. The splitter (where a ` · ` separates two clauses) and
 * the reader (where a clause's body opens and closes) walk the same depth step, so a cell one
 * of them keeps whole is never read by the other as something else. Both paren widths count:
 * 「括号一律全角」 is the writing rule, not a judgment — an annotation written with an ASCII
 * pair is still one annotation, and a paren left unclosed is a depth that never returns to
 * zero under the same one model, whoever typed it.
 *
 * The two JUDGMENT vocabularies — the head words and the class words — are declared beside the
 * element registries (`identity/registry.ts#DEPENDENCY_HEADS` · `#DEPENDENCY_CLASSES`), never
 * written into this class: an observed spelling is read against those rows before it is judged,
 * so no head or class word exists as a code literal. Each declared word is read at its OWN slot
 * and nowhere else — there is no whole-body recognition pass, so a declared word never edits
 * prose that merely carries the same spelling.
 *
 * This grammar cannot live on the element's `valuePattern`: any pattern over free text is a
 * coarse "contains" filter that would refuse every legal annotation along with the illegal
 * clause. That is why the cell's declared value shape is a locator only and the judgment is
 * this class, reading the raw cell text.
 */
// biome-ignore lint/complexity/noStaticOnlyClass: the clause grammar is a declared static reader set — the repo's zero-bare-function discipline admits no standalone parser.
export class DependencyClauses {
  /** The clause separators, tested one character at a time: only a ` · ` at paren depth ZERO
   *  separates two clauses — a separator inside `<annotation>` belongs to the annotation. */
  static readonly SEPARATOR = " · ";

  /** Every clause of one cell, in written order. */
  static of(cell: string): readonly DependencyClause[] {
    return DependencyClauses.#split(cell).map((text) => DependencyClauses.#parse(text));
  }

  /** The `depends-on` targets of one cell, in written order — the ONLY numbers the grammar
   *  reads out of a cell. A clause outside the grammar still yields its target: the shape
   *  finding and the resolution finding are two faces, not one. */
  static targets(cell: string): readonly string[] {
    const targets: string[] = [];
    for (const clause of DependencyClauses.of(cell)) {
      if (clause.kind !== "depends-on" || clause.target === null) continue;
      targets.push(clause.target);
    }
    return targets;
  }

  /** Whether one cell mixes the `‖` form with `depends-on` clauses — `‖` stands for the cell
   *  with no hard dependency and therefore appears alone. */
  static mixesForms(clauses: readonly DependencyClause[]): boolean {
    return (
      clauses.some((clause) => clause.kind === "none") &&
      clauses.some((clause) => clause.kind === "depends-on")
    );
  }

  /** The ONE paren model of this class: a character's contribution to the paren depth, both
   *  widths present. The splitter and the reader read it through `#depthStep` and nothing
   *  else, so the two can no longer hold two answers to "is this parenthesis structural". It
   *  stays a CODE table, not a declaration row: it accepts both paren widths and refuses no
   *  spelling, so it is a width model rather than a judgment word — nothing is recognized or
   *  rejected by it. */
  static readonly PAREN_DEPTH: ReadonlyMap<string, 1 | -1> = new Map<string, 1 | -1>([
    ["（", 1],
    ["(", 1],
    ["）", -1],
    [")", -1],
  ]);

  /** One character's paren-depth step — the single reader of `PAREN_DEPTH`. */
  static #depthStep(char: string): 1 | -1 | 0 {
    return DependencyClauses.PAREN_DEPTH.get(char) ?? 0;
  }

  /** The clauses of one cell — the separator split at depth ZERO, per the class's one paren
   *  model: a separator inside ANY paren body belongs to the annotation, not between clauses. */
  static #split(cell: string): readonly string[] {
    const out: string[] = [];
    let current = "";
    let depth = 0;
    for (let at = 0; at < cell.length; at += 1) {
      const char = cell[at] ?? "";
      const step = DependencyClauses.#depthStep(char);
      if (step > 0) depth += step;
      else if (step < 0 && depth > 0) depth += step;
      if (depth === 0 && cell.startsWith(DependencyClauses.SEPARATOR, at)) {
        out.push(current);
        current = "";
        at += DependencyClauses.SEPARATOR.length - 1;
        continue;
      }
      current += char;
    }
    out.push(current);
    return out.map((clause) => clause.trim()).filter((clause) => clause !== "");
  }

  /** One clause read — the head form, its target, and whether the whole clause holds. */
  static #parse(text: string): DependencyClause {
    const parts = DependencyClauses.#partsOf(text);
    if (parts === null) return { text, kind: null, target: null, valid: false };
    const head = DependencyClauses.#headOf(parts.head);
    if (head === null) return { text, kind: null, target: null, valid: false };
    const valid =
      head.kind === "none"
        ? parts.body.trim().length > 0
        : DependencyClauses.#classAndAnnotationHold(parts.body);
    return { text, kind: head.kind, target: head.target, valid };
  }

  /** One clause's head and its paren body — the body must be the clause's LAST span, so a
   *  trailing token after the closing paren is outside the grammar. The body opens at the
   *  declared `（` and closes where the class's one depth model returns to zero, which is what
   *  keeps this reader on the same model as the splitter that handed it this clause. */
  static #partsOf(text: string): { readonly head: string; readonly body: string } | null {
    const open = text.indexOf("（");
    if (open < 0) return null;
    let depth = 0;
    for (let at = open; at < text.length; at += 1) {
      const step = DependencyClauses.#depthStep(text[at] ?? "");
      if (step > 0) depth += step;
      else if (step < 0) {
        depth += step;
        if (depth > 0) continue;
        if (text.slice(at + 1).trim() !== "") return null;
        return { head: text.slice(0, open).trim(), body: text.slice(open + 1, at) };
      }
    }
    return null;
  }

  /** One clause's head — a declared HEAD spelling, then its `P<n>` target. The words come from
   *  the declaration, so a spelling the table does not carry is outside the grammar. */
  static #headOf(
    head: string,
  ): { readonly kind: "depends-on" | "none"; readonly target: string | null } | null {
    const declared = DependencyClauses.#headRowOf(head);
    if (declared === null) return null;
    if (declared.row.kind === "none") {
      return declared.rest === "" ? { kind: "none", target: null } : null;
    }
    const target = /^(P\d+(?:\.\d+)*)$/.exec(declared.rest)?.[1];
    return target === undefined ? null : { kind: "depends-on", target };
  }

  /** The declared head row one head text opens with, plus the text after it. The longest
   *  declared spelling wins at the position, so one declared head cannot shadow another. */
  static #headRowOf(
    text: string,
  ): { readonly row: DependencyHeadRow; readonly rest: string } | null {
    const spellings = DEPENDENCY_HEADS.map((row) => ({
      row,
      spelling: row.canonical,
    })).sort((left, right) => right.spelling.length - left.spelling.length);
    for (const { row, spelling } of spellings) {
      if (!text.startsWith(spelling)) continue;
      return { row, rest: text.slice(spelling.length).trim() };
    }
    return null;
  }

  /** Whether a `depends-on` clause's body reads `<class>：<annotation>` with a DECLARED class and
   *  a non-empty annotation. The first colon separates the two; a colon inside the annotation
   *  belongs to it, and the class spelling is read against the declaration, so an undeclared
   *  spelling stays outside the grammar. */
  static #classAndAnnotationHold(body: string): boolean {
    const at = body.search(/[：:]/);
    if (at < 0) return false;
    const declared = body.slice(0, at).trim();
    const annotation = body.slice(at + 1).trim();
    return DependencyClauses.#classOf(declared) !== null && annotation.length > 0;
  }

  /** The canonical class one spelling stands for — a declared canonical form. Null when the
   *  spelling is outside the declared class vocabulary. */
  static #classOf(spelling: string): string | null {
    for (const row of DEPENDENCY_CLASSES) {
      if (row.canonical === spelling) return row.canonical;
    }
    return null;
  }
}

/** dependency-cell-grammar — every `Dependency` cell's value falls inside the declared clause
 *  grammar, read off the RAW cell text. This is the one shape the declaration cannot carry
 *  (free text on a clause grammar), so the element's `valuePattern` stays a locator: `domain`
 *  only reads that locator's own minimal shape (a cell is non-empty), and the grammar lives
 *  here. A value pattern spelled as the grammar would refuse every legal annotation, and a
 *  cell it left empty is already the declared locator's finding.
 */
export class DependencyCellGrammarInvariant extends Invariant {
  readonly name = "dependency-cell-grammar";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const data = this.record(ctx, "charter");
    if (data === null) return [];
    const findings: FindingDraft[] = [];
    for (const phase of data.chain.phases) {
      const clauses = DependencyClauses.of(phase.dependencyCell);
      if (clauses.length === 0) continue;
      for (const clause of clauses) {
        if (clause.valid) continue;
        findings.push(
          this.finding(
            ctx,
            "Dependency cell",
            "judging.dependencyCell.outsideGrammar",
            { phase: phase.id, clause: clause.text },
            "write each clause as `depends-on P<n>（hard|satisfied：<reason>）`, or the whole cell as `‖（<reason>）` when it has no hard dependency",
          ),
        );
      }
      if (!DependencyClauses.mixesForms(clauses)) continue;
      findings.push(
        this.finding(
          ctx,
          "Dependency cell",
          "judging.dependencyCell.mixedForm",
          { phase: phase.id },
          "write `‖（<reason>）` alone — it stands for the cell that carries no hard dependency",
        ),
      );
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
    if (ctx.docKey === "phase-spec") return this.#groupContinuity(ctx);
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

  /** Phase-spec design groups (and their items) must be 1-indexed and contiguous. */
  #groupContinuity(ctx: JudgeContext): FindingDraft[] {
    const data = this.record(ctx, "phase-spec");
    if (data === null || data.design.length === 0) return [];
    const findings: FindingDraft[] = [];
    data.design.forEach((group, index) => {
      if (Number(group.number) !== index + 1) {
        findings.push(
          this.finding(
            ctx,
            "### N. group heading",
            "judging.numbering.designGroupContiguous",
            { group: group.number, position: index + 1 },
            "renumber the design groups so they run exactly 1..N",
          ),
        );
      }
      this.#itemContinuity(ctx, group, group.number, findings);
    });
    return findings;
  }

  #itemContinuity(
    ctx: JudgeContext,
    group: DesignGroup,
    groupNumber: string,
    findings: FindingDraft[],
  ): void {
    group.items.forEach((item, index) => {
      if (item.number === `${groupNumber}.${index + 1}`) return;
      findings.push(
        this.finding(
          ctx,
          "#### N.M item heading",
          "judging.numbering.designItemDrift",
          { groupNumber, item: item.number, position: index + 1 },
          "renumber the items within each group so they run N.1..N.M",
        ),
      );
    });
  }
}

/** residue — conditional content leaves zero residue when its condition does not hold. */
export class ResidueInvariant extends Invariant {
  readonly name = "residue";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    let owner: string | null = null;
    for (const element of this.elementsOf(ctx)) {
      if (element.home === "conditional" && element.anchor.startsWith("## ")) {
        owner = element.anchor;
        continue;
      }
      if (element.home !== "conditional" || owner === null) continue;
      const slice = this.sliceOf(ctx, element.anchor);
      if (slice === undefined || slice.valuePattern === undefined) continue;
      if (this.occurrenceNodes(ctx, owner).length > 0) continue; // the condition holds
      if (this.occurrenceNodes(ctx, element.anchor).length === 0) continue;
      findings.push(
        this.finding(
          ctx,
          element.anchor,
          "judging.conditional.residue",
          { anchor: element.anchor, owner },
          `remove the ${element.anchor} content or add the ${owner} section`,
        ),
      );
    }
    return findings;
  }
}

/** hollow — a structural surface that is present but carries no content. */
export class HollowInvariant extends Invariant {
  readonly name = "hollow";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    return [...this.#tableHollow(ctx), ...this.#taskHollow(ctx), ...this.#designHollow(ctx)];
  }

  /** The charter's table sections: one that is present with zero data rows is hollow. */
  #tableHollow(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "charter") return [];
    const findings: FindingDraft[] = [];
    for (const anchor of this.charterTableHeadings(ctx)) {
      const [section] = this.occurrenceNodes(ctx, anchor);
      if (section === undefined) continue;
      const table = ctx.selector.tableUnder(section.text);
      if ((table?.body.length ?? 0) > 0) continue;
      findings.push(
        this.finding(
          ctx,
          anchor,
          "judging.hollow.table",
          { anchor },
          "either add the table's data rows or remove the empty section",
        ),
      );
    }
    return findings;
  }

  /** A task block that carries no keyed sections is a hollow shell. */
  #taskHollow(ctx: JudgeContext): FindingDraft[] {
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

  /** The phase-spec skeleton: a present Design with no groups, or an empty conditional
   *  section. */
  #designHollow(ctx: JudgeContext): FindingDraft[] {
    const data = this.record(ctx, "phase-spec");
    if (data === null) return [];
    const findings: FindingDraft[] = [];
    const designSlice = this.sliceOf(ctx, "## Design");
    if (
      designSlice !== undefined &&
      this.occurrenceNodes(ctx, "## Design").length > 0 &&
      data.design.length === 0
    ) {
      findings.push(
        this.finding(
          ctx,
          "## Design",
          "judging.hollow.design",
          {},
          "add the double-layer design outline (### N. groups with #### N.M items) or remove the section",
        ),
      );
    }
    for (const section of data.sections) {
      if (section.heading.trim().length === 0) continue;
      const bodyCount = section.lines.filter((line) => line.trim().length > 0).length;
      if (bodyCount > 0) continue;
      findings.push(
        this.finding(
          ctx,
          section.heading,
          "judging.hollow.section",
          { heading: section.heading },
          "add the section's content or remove the empty section",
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

// ---------------------------------------------------------------------------
// the context-seam strategies
// ---------------------------------------------------------------------------

/** The chain-link target shape contract (D2, shape judged at the boundary): a link target
 *  must be a BARE relative path (the repo-root form `docs/kairos/charters/…-charter.md` or a
 *  doc-relative file name) — never a markdown-link shell (`[label](path)`), a URL or a
 *  collation token (whitespace / parens / angle brackets). The ONE expression of the shape
 *  rule: `of()` yields either the accepted (trimmed) target or the reason the shape is
 *  invalid; the chain strategies judge the shape BEFORE any resolution, so a malformed fill
 *  reports the shape rule once and the confusing resolution cascade never fires. */
export class LinkTargetShape {
  /** The accepted, trimmed target — null when the shape is invalid. */
  readonly target: string | null;
  /** The shape-rule reason the target is invalid — null when accepted. */
  readonly reason: string | null;

  private constructor(target: string | null, reason: string | null) {
    this.target = target;
    this.reason = reason;
  }

  /** Judge one raw target — a bare relative path accepts; any collation token rejects with
   *  the shape rule. */
  static of(raw: string): LinkTargetShape {
    const trimmed = raw.trim();
    // The rejected collation tokens — whitespace, a markdown-link shell's brackets / parens
    // (`[label](path)`), stray angle brackets and the `://` URL scheme. The path separators
    // `/` and `:` alone stay legal for a relative spelling (a bare relative path carries
    // both) — only the URL-scheme pairing rejects. A LEADING `/` is rejected too: a chain
    // target names a repository coordinate, so an absolute spelling is a shape defect and
    // this face is its ONE owner (the resolution faces never probe an absolute path that
    // happens to exist).
    if (trimmed.startsWith("/") || /[\s()[\]<>]|:\/\//.test(trimmed)) {
      return new LinkTargetShape(
        null,
        "the value must be a bare relative path (e.g. `docs/kairos/charters/…-charter.md` or `xxx-charter.md`), not an absolute path, a markdown link or a URL",
      );
    }
    return new LinkTargetShape(trimmed, null);
  }
}

/** The chain link's FAMILY — a document link names a document of this repository's doc
 *  families (a sibling of the judged document), a RECORD link names a record file, which
 *  belongs to no family at all. The family is what the sibling rule exempts; it is read off
 *  the CELL the link was written in, never off the target's spelling. */
export type ChainLinkFamily = "doc" | "record";

/** One chain link of the judged document, with the source cell and the family it belongs to. */
export interface ChainLinkEntry {
  /** The cell the link was written in (the finding's field). */
  readonly source: string;
  /** The parsed link (its target). */
  readonly link: ChainLink;
  /** Whether the link names a document of a doc family or a record file. */
  readonly family: ChainLinkFamily;
}

/** file-existence — every chain link target of the doc resolves to an existing file. */
export class FileExistenceInvariant extends Invariant {
  readonly name: string = "file-existence";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    for (const { source, link } of this.chainLinks(ctx)) {
      if (this.isPlaceholder(link.target)) continue;
      const shape = LinkTargetShape.of(link.target);
      // D2: a malformed target is the link-shape face's call — the resolution faces never
      // feed it to the path resolution as a literal.
      if (shape.target === null) continue;
      const resolved = FileExistenceInvariant.targetPath(ctx.path, shape.target, (rel) =>
        ctx.world.exists(rel),
      );
      if (ctx.world.exists(resolved)) continue;
      findings.push(
        this.finding(
          ctx,
          source,
          "judging.chain.fileExistence",
          { target: shape.target },
          `fix the link target (repo-root form ${docNamespaceOf(ctx.world.roots())}/... or a file-relative path)`,
        ),
      );
    }
    return findings;
  }

  /** The chain links of the judged doc type — the four sources the chain resolves: the
   *  Phase-inventory Design-spec and Implementation-plan cells (a doc family each), the
   *  phase's Record cell and the Decision-index `#` cell (both RECORD links, whose target is
   *  a record file rather than a document). The doc-level chain keys (`program:` and the
   *  retired path keys) never appear here: a slug reference is not a path. */
  protected chainLinks(ctx: JudgeContext): readonly ChainLinkEntry[] {
    const links: ChainLinkEntry[] = [];
    const data = this.record(ctx, "charter");
    if (data === null) return links;
    for (const phase of data.chain.phases) {
      for (const link of this.linksOnLine(phase.designCell)) {
        links.push({ source: `Phase inventory · ${phase.id}`, link, family: "doc" });
      }
      for (const link of this.linksOnLine(phase.planCell)) {
        links.push({ source: `Phase inventory · ${phase.id}`, link, family: "doc" });
      }
      for (const link of this.linksOnLine(phase.recordCell)) {
        links.push({ source: `Phase inventory · ${phase.id}`, link, family: "record" });
      }
    }
    for (const cell of this.decisionMarkerCells(ctx)) {
      for (const link of this.linksOnLine(cell)) {
        links.push({ source: "Decision index", link, family: "record" });
      }
    }
    return links;
  }

  /** The ONE chain-link target-resolution chain over repo coordinates: the repo-root reading
   *  when it exists, else the doc-dir (file-relative) reading. `exists` is the caller's world
   *  probe — the resolution is the shared fact, the read is injected. When neither reading
   *  exists the doc-dir path is answered (the caller owns the truly-missing case). An
   *  absolute spelling never reaches this reading: `LinkTargetShape` rejects it as a shape
   *  defect before any resolution. */
  static targetPath(
    docPath: RepoPath,
    target: string,
    exists: (rel: RepoPath) => boolean,
  ): RepoPath {
    const fromRoot = PathShape.relOf(target);
    if (exists(fromRoot)) return fromRoot;
    return PathShape.relOf(path.posix.join(path.posix.dirname(docPath), target));
  }
}

/** link-shape — every chain link target of the doc is a bare relative path (D2). The shape
 *  rule reports ONCE here (single-responsibility strategy — the shared `LinkTargetShape`
 *  declaration): a malformed fill is judged BEFORE any resolution, so the file-existence /
 *  sibling-scan faces silently skip malformed targets. */
export class LinkShapeInvariant extends FileExistenceInvariant {
  readonly name = "link-shape";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    for (const { source, link } of this.chainLinks(ctx)) {
      if (this.isPlaceholder(link.target)) continue;
      const shape = LinkTargetShape.of(link.target);
      if (shape.target !== null) continue;
      findings.push(
        this.finding(
          ctx,
          source,
          "judging.chain.linkShape",
          { target: link.target },
          shape.reason ?? "",
        ),
      );
    }
    return findings;
  }
}

/** sibling-scan — every cross-linked doc must be a same-family sibling of this doc. */
export class SiblingScanInvariant extends FileExistenceInvariant {
  readonly name = "sibling-scan";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    const baseline = new Set<string>();
    for (const root of SiblingScanInvariant.#scanRoots(ctx)) {
      for (const entry of ctx.world.list(root)) {
        if (entry.endsWith(".md")) baseline.add(entry);
      }
    }
    for (const { source, link, family } of this.chainLinks(ctx)) {
      // A RECORD link is not a family member: its basename is never in the sibling baseline,
      // so judging it here would report one finding per record address the charter carries.
      // The record face keeps its own halves (`file-existence` · `link-shape`) and its own
      // ban on a direct doc-root entry.
      if (family === "record") continue;
      if (this.isPlaceholder(link.target)) continue;
      const shape = LinkTargetShape.of(link.target);
      // D2: a malformed target is the link-shape face's call — the sibling face never
      // basenames a markdown shell.
      if (shape.target === null) continue;
      const basename = path.posix.basename(shape.target);
      if (baseline.has(basename)) continue;
      findings.push(
        this.finding(
          ctx,
          source,
          "judging.chain.sibling",
          { basename },
          `link to a sibling doc under the same ${docRootNamesOf(ctx.world.roots())} family`,
        ),
      );
    }
    return findings;
  }

  /** The doc's own dir + the three declared doc-root dirs — the same-family scan roots, all
   *  already repo-relative coordinates (the world resolved them once). */
  static #scanRoots(ctx: JudgeContext): readonly RepoPath[] {
    const roots = ctx.world.roots();
    return [
      PathShape.relOf(path.posix.dirname(ctx.path)),
      roots.charters,
      roots.specs,
      roots.plans,
    ];
  }
}

/** record-not-doc-root-entry — a record link never names a DIRECT entry of one of the three
 *  document roots. A direct `.md` entry feeds the world scan's single shallow read of each
 *  root, which cannot recognize a record (a record carries no `doc-type`) ⇒ the candidate is
 *  discarded ⇒ the scan is incomplete ⇒ every judgment that reads an absence degrades
 *  silently. A file in a SUBdirectory of a root is never seen by that read, so the ban stops
 *  at the direct entry — it is not a ban on the prefix. */
export class RecordNotDocRootEntryInvariant extends FileExistenceInvariant {
  readonly name = "record-not-doc-root-entry";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const roots = ctx.world.roots();
    const banned = new Set<string>([
      PathShape.relOf(roots.charters),
      PathShape.relOf(roots.specs),
      PathShape.relOf(roots.plans),
    ]);
    const findings: FindingDraft[] = [];
    for (const { source, link, family } of this.chainLinks(ctx)) {
      if (family !== "record") continue;
      if (this.isPlaceholder(link.target)) continue;
      const shape = LinkTargetShape.of(link.target);
      if (shape.target === null) continue;
      const resolved = FileExistenceInvariant.targetPath(ctx.path, shape.target, (rel) =>
        ctx.world.exists(rel),
      );
      if (!banned.has(path.posix.dirname(resolved))) continue;
      findings.push(
        this.finding(
          ctx,
          source,
          "judging.recordAddress.directRootEntry",
          { target: shape.target },
          "move the record out of the document root — a direct `.md` entry there is read as a document, cannot declare a doc-type, and drops the scan's completeness",
        ),
      );
    }
    return findings;
  }
}

/** decision-address-unique — one ruling, one address. The Decision-index `#` cells carry the
 *  decision's record as a link, and the chain accepts two legal spellings of one file (the
 *  repo-root form and the file-relative form), so a STRING comparison would pass two rows that
 *  name the same record two ways. The judgment therefore compares the RESOLVED file identity —
 *  the same resolution `file-existence` uses — and reports the second row that reaches an
 *  address already taken. */
export class DecisionAddressUniqueInvariant extends FileExistenceInvariant {
  readonly name = "decision-address-unique";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    const taken = new Map<string, string>();
    for (const cell of this.decisionMarkerCells(ctx)) {
      for (const link of this.linksOnLine(cell)) {
        if (this.isPlaceholder(link.target)) continue;
        const shape = LinkTargetShape.of(link.target);
        if (shape.target === null) continue;
        const resolved = FileExistenceInvariant.targetPath(ctx.path, shape.target, (rel) =>
          ctx.world.exists(rel),
        );
        const first = taken.get(resolved);
        if (first === undefined) {
          taken.set(resolved, shape.target);
          continue;
        }
        findings.push(
          this.finding(
            ctx,
            "Decision index",
            "judging.decisionAddress.duplicate",
            { first, target: shape.target },
            "give each ruling its own record file — one ruling, one address",
          ),
        );
      }
    }
    return findings;
  }
}

/** phase-design-spec-is-phase-spec — a Phase-inventory row's Design-spec cell must point at a
 *  document declaring `doc-type: phase-spec`. A phase row registered in a program's ledger
 *  cannot borrow a bespoke `standalone-spec` as its design: either the design belongs to the
 *  program (and is therefore a phase-spec) or the row must leave the inventory. Present facts
 *  only: a cell with no single bare link target, a placeholder, or a target the world cannot
 *  read is NOT judged — a missing file is `file-existence`'s call. */
export class PhaseDesignSpecIsPhaseSpecInvariant extends Invariant {
  readonly name = "phase-design-spec-is-phase-spec";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "charter") return [];
    const data = this.record(ctx, "charter");
    if (data === null) return [];
    const findings: FindingDraft[] = [];
    for (const phase of data.chain.phases) {
      const docType = this.#targetDocType(ctx, phase.designCell);
      // `undefined` = not judged (no judgeable target); `null` = the target declares no
      // doc-type, which is red — the cell must point at a phase-spec.
      if (docType === undefined || docType === "phase-spec") continue;
      findings.push(
        this.finding(
          ctx,
          `Phase inventory · ${phase.id}`,
          "judging.phaseDesignSpec.notPhaseSpec",
          {
            phaseId: phase.id,
            declared: PhaseDesignSpecIsPhaseSpecInvariant.#declaredOf(ctx, docType),
          },
          "either register this design as a phase document (doc-type: phase-spec, with the program: key naming this program) or drop the row from the Phase inventory",
        ),
      );
    }
    return findings;
  }

  /** The doc-type the target actually declares, as the catalog sentence that names it. A
   *  target declaring no doc-type reads as that absence, never as an empty value. */
  static #declaredOf(ctx: JudgeContext, docType: string | null): string {
    return docType === null
      ? ctx.translate("judging.phaseDesignSpec.noDocType")
      : ctx.translate("judging.phaseDesignSpec.declaresDocType", { docType });
  }

  /** The `doc-type:` the cell's single link target declares — `undefined` when the cell
   *  carries no judgeable target (no single link, a placeholder, a malformed target shape, or
   *  an unreadable document), null when the readable target declares no doc-type. */
  #targetDocType(ctx: JudgeContext, cell: string): string | null | undefined {
    const links = this.linksOnLine(cell);
    if (links.length !== 1) return undefined;
    const link = links[0];
    if (link === undefined) return undefined;
    const shape = LinkTargetShape.of(link.target);
    if (shape.target === null || this.isPlaceholder(shape.target)) return undefined;
    const resolved = FileExistenceInvariant.targetPath(ctx.path, shape.target, (rel) =>
      ctx.world.exists(rel),
    );
    const content = ctx.world.read(resolved);
    if (content === null) return undefined;
    return frontmatterOf(content).head.docType;
  }
}

/** slug-ref — a `slug-ref` value names an on-disk identity document by `slug:`. The value is
 *  a SLUG, never a path, so this face judges it by identity lookup alone (zero path
 *  resolution, zero filename derivation); the skeleton's placeholder forms ride the shared
 *  `isPlaceholder` exemption so a freshly rendered document is never blocked by the hard gate
 *  its own skeleton emitted. */
export class SlugRefInvariant extends Invariant {
  readonly name = "slug-ref";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    const findings: FindingDraft[] = [];
    for (const element of this.elementsOf(ctx)) {
      if (element.refKind !== "slug-ref" || element.home !== "frontmatter") continue;
      const value = ctx.head.value(element.anchor);
      if (value === null || this.isPlaceholder(value)) continue;
      if (SlugRefInvariant.#resolves(ctx, value)) continue;
      findings.push(
        this.finding(
          ctx,
          element.anchor,
          "judging.slugRef.unresolved",
          { anchor: element.anchor, value },
          `name the slug: of an existing charter document (${value} resolves to nothing)`,
        ),
      );
    }
    return findings;
  }

  /** Whether the reference resolves — a `slug-ref` value names an on-disk document by its
   *  `slug:`, never by a path. The registry declares exactly ONE slug-ref key (`program`),
   *  whose target class is the charter, so the lookup is the index's charter read. A second
   *  slug-ref key would have to carry its target class into this resolution. */
  static #resolves(ctx: JudgeContext, value: string): boolean {
    return ctx.index.charterOf(value) !== null;
  }
}

/** cross-doc-chain — the identity chain resolves. The chain is expressed in identity keys
 *  only: a plan is chained to the identity document sharing its `slug:`, and a dispatch phase
 *  must be registered in the parent charter's inventory. Two arms, one per chain-root face; a
 *  document that is neither roots no chain and is judged by no arm here. */
export class CrossDocChainInvariant extends Invariant {
  readonly name = "cross-doc-chain";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey === "charter") return this.#charterChain(ctx);
    if (ctx.docKey === "plan") return this.#planChain(ctx);
    return [];
  }

  /** The charter chain-root face: a dispatch phase must be registered in the inventory. */
  #charterChain(ctx: JudgeContext): FindingDraft[] {
    if (ctx.phaseId === undefined) return [];
    const data = this.record(ctx, "charter");
    if (data === null) return [];
    const registered = new Set(data.chain.phases.map((phase) => phase.id.toLowerCase()));
    if (registered.has(ctx.phaseId.toLowerCase())) return [];
    return [
      this.finding(
        ctx,
        "Phase inventory",
        "judging.dispatchPhase.unregistered",
        { phaseId: ctx.phaseId },
        `register phase ${ctx.phaseId} in the Phase inventory`,
      ),
    ];
  }

  /** The plan chain face — the plan's identity chain is the identity document sharing its
   *  `slug:`: a plan with no same-slug identity document has no design spec to dispatch
   *  against, and the finding names the `slug` key. The positive half is any identity
   *  document (charter / phase-spec / standalone-spec) carrying the same slug. */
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
        `add a spec document declaring slug: ${slug} (its doc-type is charter / phase-spec / standalone-spec)`,
      ),
    ];
  }
}

/** section-scoped-domain — a value shape is enforced only inside its owning section. */
export class SectionScopedDomainInvariant extends Invariant {
  readonly name = "section-scoped-domain";

  evaluate(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey === "charter") return this.#issueScopedRefs(ctx);
    if (ctx.docKey === "phase-spec") return this.#designScoping(ctx);
    return [];
  }

  /** Issue-ref forms are judged only within `## Issue inventory` (a content-wide rule would
   *  misfire on legacy `## Requirement inventory` tables whose ref cells are prose). */
  #issueScopedRefs(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "charter") return [];
    const slice = this.sliceOf(ctx, "Issue ref cell");
    if (slice?.valuePattern === undefined) return [];
    const findings: FindingDraft[] = [];
    const [issueHead] = this.occurrenceNodes(ctx, "## Issue inventory");
    const table = issueHead === undefined ? null : ctx.selector.tableUnder(issueHead.text);
    for (const row of table?.body ?? []) {
      const ref = row[1]?.trim() ?? "";
      if (ref === "" || ref.toLowerCase() === "none") continue;
      if (slice.valuePattern.test(ref)) continue;
      findings.push(
        this.finding(
          ctx,
          "Issue inventory",
          "judging.issueRef.outsideDomain",
          { ref },
          "use the anchored `#NNN#issuecomment-<digits>` / bare `#NNN` / `[#NNN]` / `none` or a parenthetical note",
        ),
      );
    }
    return findings;
  }

  /** `### N.` design-group headings may appear only inside `## Design`. */
  #designScoping(ctx: JudgeContext): FindingDraft[] {
    if (ctx.docKey !== "phase-spec") return [];
    const element = this.elementOf(ctx, "### N. group heading");
    if (element === undefined || element.valuePattern === undefined) return [];
    const [design] = this.occurrenceNodes(ctx, "## Design");
    const section = ctx.tree.sections().find((entry) => entry.line === design?.line);
    const findings: FindingDraft[] = [];
    for (const heading of ctx.tree.headings()) {
      if (!ctx.selector.matches(element.selector, heading.text)) continue;
      // A group heading inside the Design section is the surface's own content; the finding
      // is the heading that sits OUTSIDE it.
      if (section !== undefined && heading.line >= section.line) {
        if (heading.line <= section.line + section.lines.length) continue;
      }
      findings.push(
        this.finding(
          ctx,
          "### N. group heading",
          "judging.designGroup.outsideDesign",
          { text: heading.text.trim() },
          "move the group heading under ## Design (design-body surface only)",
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
