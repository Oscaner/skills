// packages/cdd-engine/src/docs/index.ts
// A document's shape is judged by the registry, and every judgment reads text only.
//
// `Documents` is the material slice's one entry. It turns a repository coordinate into a
// parsed document, hands out a document type's registry and answers a derived projection.
// This wave delivers the READ faces only, over an INJECTED text reader:
//
//   · the reader is `env.workspace#readText`, which spells its target against the
//     repository root, so a `docs/**` coordinate reads the document it names;
//   · this slice owns no filesystem: no `node:fs` import appears anywhere under
//     `docs/`, and a different reader therefore reads a different document through the
//     same coordinate. That is the property the injection exists for — a judgment has
//     to be reproducible over a fabricated repository, not only over the one on disk;
//   · a read failure is returned AS IT ARRIVED, never swallowed into an empty document
//     and never rethrown. The wording of the consumer's `cannot read file: <rel>` byte
//     belongs to the render face; this slice answers the value;
//   · a declaration failure is a value too: `projectOf` answers `extra-target` when the
//     json face was handed a path it does not take. This slice never names the round's
//     usage vocabulary — `docs/` knows no round and imports no `run/`, so the word that
//     a failure renders as belongs to the face that knows the command.
//
// Four segments are in place: `grammar/` (the markdown tree, the body projection, the
// lineage read, the front matter and the task-block grammar, all pure text reads) ·
// `identity/` (the three document types and their declared registries, the location
// vocabulary, the six derived projections, the three parse faces and the `SKILL.md`
// anatomy contract) ·
// `judging/` (the tier and lens tables the review prompt folds in, the completion criteria,
// the wave-width ceiling over the graph's own decomposition, the task graph itself, the rule
// table and the strategy family it points at, the coordinator, the locator engine, the WARN
// observation face, the path grammar, the document index and its proven-closure reading,
// the downgrade note's display composition, and the finding line every surface prints) ·
// `skeleton/` (the three families' byte
// rendering). A skeleton write goes through the INJECTED writer for the same reason a read
// goes through the injected reader: this slice owns no filesystem, and the day it renders
// under is a construction fact, never a clock read.
//
// Judging reads the repository through TWO injected seams and no third: the single-target
// text reader (`parse`) and the document world (the indexed documents, one read face, an
// existence probe, one directory listing, the three doc roots and the scan's completeness
// fact). The default world derives from the reader alone — it answers the coordinate it was
// handed and indexes nothing — so a `Documents` built without one refuses a doc judgment
// with ONE `no-world` finding: a missing injection is a missing injection, never a clean
// repository. The ledger entry judges its injected fact bundle and reads no document set,
// so it is not refused. The composition root injects the real world (`env/` behind the port).

import { DOC_ROOT_SEGMENTS } from "../env/paths/doc-roots.ts";
import type { RepoPath } from "../env/paths/root.ts";
import { DocSyntaxError } from "./grammar/doc-syntax.ts";
import { frontmatterOf } from "./grammar/frontmatter.ts";
import type { MarkdownDocument } from "./grammar/markdown-document.ts";
import { MarkdownTree } from "./grammar/markdown-tree.ts";
import type { DeclaredTypeMiss } from "./identity/declared-type.ts";
import { declaredTypeOf } from "./identity/declared-type.ts";
import { Projector } from "./identity/project.ts";
import { declaredRegistries } from "./identity/registry.ts";
import { DOC_TYPE_VALUES, type DocType, type ElementRegistry } from "./identity/types.ts";
import {
  type DecisionLedgerPort,
  DecisionRelations,
  type DocumentWorld,
} from "./judging/closure.ts";
import {
  type CodeReviewKind,
  CRITERIA,
  type LensQuestionRow,
  type ReviewCriteria,
  type ReviewKind,
} from "./judging/criteria.ts";
import type { Finding, LedgerFacts } from "./judging/invariants.ts";
import { Judge, type JudgeInput, judgeInputOf } from "./judging/judge.ts";
import { LintPass, type Warn } from "./judging/lint.ts";
import type { RuleDeclaration } from "./judging/rules.ts";
import { TaskGraph } from "./judging/task-graph.ts";
import { SkeletonAssembler, type TextWriteOutcome, type TextWriter } from "./skeleton/assembler.ts";

export { docBodyOf } from "./grammar/doc-body.ts";
export {
  type ExtractionMap,
  type Home,
  type HomeElement,
  HomeExtractor,
} from "./grammar/extract.ts";
export { FrontMatter, FrontMatterError, frontmatterOf } from "./grammar/frontmatter.ts";
export { Lineage } from "./grammar/lineage.ts";
export { MarkdownDocument } from "./grammar/markdown-document.ts";
export { type HeadingBranch, MarkdownTree } from "./grammar/markdown-tree.ts";
export {
  type FrozenFace,
  TaskBlockGrammar,
  TaskBlocks,
} from "./grammar/task-blocks.ts";
export {
  type DeclaredTypeMiss,
  type DeclaredTypeRead,
  declaredTypeOf,
} from "./identity/declared-type.ts";
export {
  type ChainRoot,
  type DecisionParsed,
  DecisionParser,
  DocParser,
  DocSyntaxError,
  docTypeParsers,
  type ParsedDoc,
  type ParsedTable,
  type PlanParsed,
  PlanParser,
  type SectionBlock,
  type SpecParsed,
  SpecParser,
} from "./identity/doc-parse.ts";
export {
  type DocReference,
  type DocSchema,
  type DocShape,
  type DocSkeleton,
  type DocSlices,
  type DocTokens,
  type ElementSlice,
  Projector,
} from "./identity/project.ts";
export {
  declaredRegistries,
  isLegalSlug,
  SLUG_VALUE_PATTERN,
} from "./identity/registry.ts";
export {
  type DeclaredRegistries,
  DOC_TYPE_VALUES,
  type DocType,
  type ElementLocation,
  type ElementRegistry,
  type Presence,
  type RefKind,
  type RegistryElement,
  TARGET_TYPE_VALUES,
  type TargetType,
} from "./identity/types.ts";
export {
  type DecisionComparison,
  type DecisionEdges,
  type DecisionLedgerPort,
  DecisionRelations,
  type DocRootPaths,
  DocumentIndex,
  type DocumentWorld,
  type IndexedDocument,
} from "./judging/closure.ts";
export {
  COMPLETION_CRITERIA,
  CommitsCriterion,
  CompletionCriteria,
  type CompletionCriterion,
  type CompletionFacts,
  type CompletionObservation,
  type CompletionVerb,
  type CompletionVerdict,
  DispositionsCriterion,
  FIX_EMPTY_INPUT,
  FIX_LEGACY_INPUT,
  FIX_ZERO_COMMITS,
  FindingsCriterion,
  type FixDecision,
  type FixDisposition,
  type FixSummary,
  IMPLEMENT_CARRIER_ABSENT,
  IMPLEMENT_VERIFICATION_WAVE,
  type RequestedFinding,
} from "./judging/completion.ts";
export {
  CALIBRATION_TAIL,
  type CodeReviewKind,
  CRITERIA,
  CRITERIA_BODIES,
  type CriteriaFace,
  type CriteriaRow,
  type CriteriaTier,
  CriteriaTiers,
  displayReason,
  isCodeReviewKind,
  LENS_QUESTIONS,
  type LensQuestionRow,
  LensQuestions,
  REGRADE_MARK,
  REGRADE_NOTE_SEPARATOR,
  REVIEW_BODY_TEXT,
  REVIEW_CODE_KINDS,
  ReviewCriteria,
  type ReviewKind,
  RUBRIC_PREAMBLE,
  RUBRIC_SLOTS,
  regradeNote,
  reviewGuideOf,
  reviewKindOf,
  SEVERITY_RUBRIC,
  TIER_ORDER,
} from "./judging/criteria.ts";
export {
  CHANGE_HISTORY_COLUMNS,
  type FileClaim,
  type FileDeclaration,
  FileDeclarations,
  type FileVerb,
  type Finding,
  type FindingDraft,
  type InjectedGraphIssue,
  type Invariant,
  type JudgeContext,
  type LedgerFacts,
  type LedgerRule,
  LedgerRuleBase,
  LedgerTaskSetRule,
} from "./judging/invariants.ts";
export {
  type DocRuleBinding,
  Judge,
  type JudgeInput,
  type JudgeOptions,
  judgeInputOf,
} from "./judging/judge.ts";
export { JudgingLine } from "./judging/judging-line.ts";
export { LintPass, type Warn } from "./judging/lint.ts";
export {
  LAYER_RULE,
  type ReadingFacts,
  type ReadingYield,
  skipReasonOf,
} from "./judging/reading.ts";
export {
  type DocRuleDeclaration,
  type LedgerRuleDeclaration,
  RULE_REGISTRY,
  type RuleDeclaration,
  type RuleSeat,
} from "./judging/rules.ts";
export {
  type Candidate,
  type ResolvedNode,
  SelectorEngine,
} from "./judging/selectors.ts";
export { type PathForm, PathShape } from "./judging/shape-rules.ts";
export {
  GRAPH_ISSUE_CLASSES,
  type GraphIssue,
  type GraphIssueClass,
  TaskGraph,
} from "./judging/task-graph.ts";
export { MAX_TASKS_PER_WAVE, WaveWidth, type WideWave } from "./judging/wave-width.ts";
export {
  SkeletonAssembler,
  type SkeletonAssemblerOptions,
  type TextWriteOutcome,
  type TextWriter,
} from "./skeleton/assembler.ts";

/** The translation port — the single declaration of the human-facing message lookup.
 *  Producers in `docs/`, `run/` and the surface slice resolve a catalog key through this one
 *  signature; the adapter lives at the edge and the composition root wires one instance. */
export type Translate = (key: string, params?: Record<string, string | number>) => string;

/** A document's text, as one read face answers it. */
export interface RepoText {
  /** The success discriminator. */
  readonly kind: "text";
  /** The coordinate that was read. */
  readonly target: RepoPath;
  /** The document's bytes. */
  readonly value: string;
}

/** A read that produced no text — the declared failure, carrying the coordinate. */
export interface ReadFailure {
  /** The failure discriminator. */
  readonly kind: "read-failure";
  /** The coordinate that could not be read. */
  readonly target: RepoPath;
}

/** The text reader this slice is constructed with — `env.workspace#readText` in
 *  production, a fabricated reader in a test. */
export type DocumentReader = (target: RepoPath) => RepoText | ReadFailure;

/** A parsed document: the tree and the index over the same one parse. */
export interface ParsedDocument {
  /** The success discriminator. */
  readonly kind: "document";
  /** The coordinate that was parsed. */
  readonly target: RepoPath;
  /** The document read as a heading tree. */
  readonly tree: MarkdownTree;
  /** The document index behind that tree. */
  readonly index: MarkdownDocument;
}

/** The parse outcome — a document, or the reader's failure unchanged. */
export type ParseResult = ParsedDocument | ReadFailure;

/** A projection read's outcome: the derived bytes, or the declared refusal to render
 *  them because the json face takes no target. */
export type ProjectionResult =
  | { readonly kind: "projection"; readonly text: string }
  | { readonly kind: "extra-target"; readonly target: RepoPath };

/** A skeleton landing's declared outcome: the writer's own answer, or the refusal to write
 *  because the command named no target. The last value names a KIND of refusal only — the
 *  word a consumer prints for it belongs to the face that knows the command. */
export type SkeletonWrite = TextWriteOutcome | { readonly kind: "missing-target" };

/** Why the freeze face cannot be keyed on its document's head — the head's YAML does not
 *  parse, its `doc-type:` is not `decision`, or it declares no `slug:`. */
export type DecisionHeadMiss = "unparsable-front-matter" | "not-decision" | "missing-slug";

/**
 * One decision's freeze face — the closed answer `decision board` prints, read with no rule
 * row walked: the declared slug, the findings the ledger comparison answered, the two
 * independent readings (`readings` — the ledger-status row and the currency row, both
 * printed, neither taking priority) and the decision's declared relations. A target whose
 * bytes cannot be read, whose head does not parse, whose `doc-type:` is not `decision`, or
 * whose head declares no slug answers its own refusal arm instead of an empty freeze face.
 */
export type DecisionFreezeFace =
  | {
      readonly kind: "freeze";
      /** The decision's declared slug. */
      readonly slug: string;
      /** The ledger comparison's freeze findings (digest mismatch, unreadable ledger) — empty
       *  when the ledger row matches the bytes or names no row. */
      readonly findings: readonly Finding[];
      /** The readings the freeze face prints, in their own order. */
      readonly readings: readonly string[];
      /** The decision slugs this decision declares it supersedes. */
      readonly supersedes: readonly string[];
      /** The decision slugs this decision declares related to itself. */
      readonly related: readonly string[];
    }
  | {
      readonly kind: "unusable-head";
      readonly target: RepoPath;
      readonly reason: DecisionHeadMiss;
    }
  | ReadFailure;

/**
 * One document's judged reading — the closed answer `cdd check` prints, and the ONE gate it
 * walks. The three arms are the three things a target read can be:
 *   · `judged` — the declared type, every stamped finding, the two document facts the yield
 *     rows print, and the plan face's graph-issue lines;
 *   · `read-failure` — the target produced no text (the reader's own value, unchanged);
 *   · `declared-type-miss` — the document head declares no usable type, carrying the reason
 *     (and, on `unknown-value`, the raw word a refusal names).
 */
export type DocumentJudgment =
  | {
      readonly kind: "judged";
      /** The document's declared type — the face its rule rows were read from. */
      readonly docKey: DocType;
      /** The coordinate that was judged. */
      readonly path: RepoPath;
      /** Every finding the declared rule rows produced, stamped by their own tier. */
      readonly findings: readonly Finding[];
      /** Whether the plan's topological layers reached the layer-reading rule. */
      readonly layersAvailable: boolean;
      /** The plan face's edge-validation issues, rendered by `TaskGraph#detailLine` — empty
       *  off the plan face, on a plan whose blocks do not parse, and on a clean graph. */
      readonly graphIssues: readonly string[];
      /** The non-failing readings the decision face prints (landing state, relation currency,
       *  weak-link and driven-by notes), already rendered through the injected translator. */
      readonly readings: readonly string[];
    }
  | ReadFailure
  | {
      readonly kind: "declared-type-miss";
      /** Why the head declares no usable type. */
      readonly reason: DeclaredTypeMiss;
      /** The declared value, on `unknown-value` alone. */
      readonly raw?: string;
    };

/** The material slice's construction facts. */
export interface DocumentsOptions {
  /** The text reader — `env.workspace#readText` in production. */
  readonly readText: DocumentReader;
  /** The day every skeleton renders under — `env.process.clock#dayOf` read ONCE at the
   *  composition root. Required, no default: this slice never reads a clock. */
  readonly today: string;
  /** The one text write face — `env.workspace#writeTextAt` in production. */
  readonly textWriter: TextWriter;
  /** The document world the judgment reads through. Absent → the reader-only world, which
   *  indexes nothing and reports itself incomplete: `judge` then refuses with one `no-world`
   *  finding instead of reading the empty set as a clean repository. The composition root
   *  injects the real one (`env/` behind this port). */
  readonly world?: DocumentWorld;
  /** The translation port every human-facing message is resolved through. */
  readonly translate: Translate;
  /** The decisions ledger the decision face compares its freeze digest against. Absent →
   *  every decision reads as not landed. */
  readonly decisionLedger?: DecisionLedgerPort;
}

/**
 * Documents — the material slice's entry. Invariant: a document's shape is judged by the
 * registry, and every judgment reads text only — so this class holds a reader, a writer, one
 * day and one document world, and nothing it answers comes from the filesystem or the clock
 * directly.
 *
 * Rule zero (over the 200-line class limit): every member is a READ of the same three
 * construction facts (the tree parse, the projected registries, the judgment over the
 * injected world), so a split would move surface area without removing a single variation.
 */
export class Documents {
  readonly #readText: DocumentReader;
  readonly #translate: Translate;
  readonly #projector = new Projector(declaredRegistries);
  readonly #criteria: ReviewCriteria = CRITERIA;
  readonly #skeleton: SkeletonAssembler;
  readonly #world: DocumentWorld;
  readonly #decisionLedger: DecisionLedgerPort | undefined;
  /** Whether no world was injected — the construction fact `judge` refuses on. */
  readonly #degraded: boolean;
  readonly #judge: Judge;
  readonly #lint = new LintPass();

  constructor(opts: DocumentsOptions) {
    this.#readText = opts.readText;
    this.#translate = opts.translate;
    this.#decisionLedger = opts.decisionLedger;
    this.#degraded = opts.world === undefined;
    this.#world = opts.world ?? Documents.#readerWorld(opts.readText);
    this.#skeleton = new SkeletonAssembler({
      projection: this.#projector.skeleton(),
      today: opts.today,
      textWriter: opts.textWriter,
    });
    this.#judge = new Judge({
      world: this.#world,
      translate: this.#translate,
      landedDecisions: opts.decisionLedger?.landedSlugs() ?? new Set(),
    });
  }

  /** The reader-only world — the default when no world is injected. It answers the one
   *  coordinate the reader can read, holds no index and reports itself INCOMPLETE, so a
   *  judgment that needs the document set reads an empty, undecided set rather than a clean
   *  repository; `judge` refuses such an instance with one `no-world` finding before any rule
   *  reads it. */
  static #readerWorld(readText: DocumentReader): DocumentWorld {
    const textOf = (rel: RepoPath): string | null => {
      const read = readText(rel);
      return read.kind === "text" ? read.value : null;
    };
    return {
      documents: () => [],
      read: textOf,
      exists: (rel) => textOf(rel) !== null,
      list: () => [],
      roots: () => ({
        decisions: DOC_ROOT_SEGMENTS.decisions as RepoPath,
        specs: DOC_ROOT_SEGMENTS.specs as RepoPath,
        plans: DOC_ROOT_SEGMENTS.plans as RepoPath,
      }),
      complete: () => false,
    };
  }

  /** The refusal a missing world earns — the ONE finding outside the declared rule set that
   *  this entry owns. It names the construction fact, never a repository defect: an empty
   *  index is not evidence that a document has no identity pair. */
  #noWorld(path: RepoPath): Finding {
    return {
      path,
      field: "world",
      message: this.#translate("judging.noWorld"),
      fix: "construct Documents with the document world (the composition root fills it from the repository scan)",
      kind: "no-world",
      severity: "block",
    };
  }

  /** Parse one repository coordinate. The reader's failure value is returned as it
   *  arrived; a successful read is parsed once and both faces (tree and index) come
   *  from that one parse. */
  parse(target: RepoPath): ParseResult {
    const read = this.#readText(target);
    if (read.kind !== "text") return read;
    const tree = MarkdownTree.parse(read.value);
    return { kind: "document", target, tree, index: tree.document };
  }

  /** One document type's declared registry. An unknown type throws — a type word the
   *  declaration does not carry is never answered with an empty registry. */
  registryOf(type: DocType): ElementRegistry {
    if (!(DOC_TYPE_VALUES as readonly string[]).includes(type)) {
      throw new Error(`unknown document type: ${String(type)}`);
    }
    return declaredRegistries[type];
  }

  /** One derived projection — the schema face's bytes (`<group> schema`'s json output). The
   *  SAME type answers the SAME bytes twice by construction: the projection is derived
   *  from the declared registries on every read, never cached and never edited. A target
   *  is refused before any rendering: the json face takes no path. */
  projectOf(type: DocType, target?: RepoPath): ProjectionResult {
    this.registryOf(type);
    if (target !== undefined) return { kind: "extra-target", target };
    return {
      kind: "projection",
      text: `${JSON.stringify(this.#projector.schema()[type], null, 2)}\n`,
    };
  }

  /** One CODE-face kind's criteria text — the body with its numbered lens list, the bytes
   *  the prompt's `**Criteria — <type>:**` line carries. The parameter is the code-face key
   *  set: a document face has no criteria text here, and passing one is a compile error
   *  rather than a runtime refusal, because no caller can reach it with one. */
  criteriaOf(kind: CodeReviewKind): string {
    return this.#criteria.textOf(kind);
  }

  /** One review kind's lens questions, in declaration order. */
  lensQuestionsOf(kind: ReviewKind): readonly LensQuestionRow[] {
    return this.#criteria.lensQuestionsOf(kind);
  }

  /** One document type's skeleton BYTES — no trailing newline, so a caller that compares
   *  bytes compares the rendering itself. */
  skeletonOf(type: DocType): string {
    this.registryOf(type);
    return this.#skeleton.compose(type);
  }

  /** The skeleton LANDING — `target` absent is a declared refusal (`missing-target`),
   *  answered before any write; a target is rendered, given exactly one trailing newline and
   *  handed to the injected writer, whose own outcome is returned unchanged. The command's
   *  argv path arrives verbatim, so the shell carries no judgment about it. */
  skeletonAt(type: DocType, target: RepoPath | undefined): SkeletonWrite {
    this.registryOf(type);
    if (target === undefined) return { kind: "missing-target" };
    return this.#skeleton.assembleAt(type, target);
  }

  /** One document's JUDGMENT — the declared rule rows applicable to its type, stamped by
   *  their own tier. A construction without a document world refuses with one `no-world`
   *  finding: the chain rules read that set, and an absent injection must not read as an
   *  empty repository. */
  judge(input: JudgeInput): readonly Finding[] {
    this.registryOf(input.docKey);
    if (this.#degraded) return [this.#noWorld(input.path)];
    return this.#judge.judge(input);
  }

  /** The ledger-scope judgment — the same document plus the ledger fact bundle, judged by the
   *  declared ledger rows alone. A doc judgment never runs these, and they never run there. */
  judgeLedger(input: JudgeInput, ledger: LedgerFacts): readonly Finding[] {
    this.registryOf(input.docKey);
    return this.#judge.judgeLedger(input, ledger);
  }

  /**
   * One document's judgment, read from its own coordinate — the ONE gate a `check`
   * invocation walks: read the target, read the type its head DECLARES, build the plan's
   * graph (the plan face alone), assemble the judgment input and judge. Every step belongs to
   * this slice, so the shell neither reads a file nor builds a graph nor spells a rule row.
   *
   * A target that produced no text answers the reader's own failure value; a head that
   * declares no usable type answers the declared-type reader's closed reason, never a default
   * type — any default would judge a rule set the document never declared.
   */
  judgeTarget(target: RepoPath): DocumentJudgment {
    const read = this.#readText(target);
    if (read.kind !== "text") return read;
    const declared = declaredTypeOf(read.value);
    if (declared.kind !== "declared") {
      return {
        kind: "declared-type-miss",
        reason: declared.reason,
        ...(declared.raw === undefined ? {} : { raw: declared.raw }),
      };
    }
    const graph = this.#graphOf(declared.type, read.value);
    const issues = graph === null ? [] : graph.validate();
    // A plan with a graph issue answers at best a PARTIAL decomposition — `batches()` halts on
    // an unsatisfiable dependency, and a cycle, a self-loop and a phantom id are three
    // spellings of that same halt. Feeding it to the layer rule would let that rule judge a
    // plan the graph row has already refused, so the layers are withheld on ANY issue and the
    // yield row says so.
    const usable = graph !== null && issues.length === 0;
    const input = judgeInputOf(declared.type, target, read.value, usable ? graph : null);
    const findings = [...this.judge(input)];
    const readings = this.#readingsOf(declared.type, read.value, target, findings);
    return {
      kind: "judged",
      docKey: declared.type,
      path: target,
      findings,
      layersAvailable: declared.type !== "plan" || input.taskLayers !== undefined,
      graphIssues: issues.map((issue) => TaskGraph.detailLine(issue)),
      readings,
    };
  }

  /**
   * One decision document's freeze face — the slug, the ledger comparison's findings and the
   * relation readings, read WITHOUT walking a rule row. A decision whose contract would fail
   * still answers its freeze state, because no contract judgment runs here; the ledger
   * comparison and the relation reads are the same ones `judgeTarget` folds in, so the two
   * faces cannot disagree about a freeze state. The face is keyed by the declared slug, so a
   * head that does not parse, declares a doc-type other than `decision`, or declares no slug
   * answers the `unusable-head` refusal.
   */
  freezeFaceOf(target: RepoPath): DecisionFreezeFace {
    const read = this.#readText(target);
    if (read.kind !== "text") return read;
    const declared = declaredTypeOf(read.value);
    if (declared.kind === "miss" && declared.reason === "unparsable-front-matter") {
      return { kind: "unusable-head", target, reason: "unparsable-front-matter" };
    }
    if (declared.kind !== "declared" || declared.type !== "decision") {
      return { kind: "unusable-head", target, reason: "not-decision" };
    }
    const head = frontmatterOf(read.value).head;
    const slug = head.slug;
    if (slug === null || slug.length === 0) {
      return { kind: "unusable-head", target, reason: "missing-slug" };
    }
    const findings: Finding[] = [];
    const readings = this.#readingsOf("decision", read.value, target, findings);
    const relations = (key: string): readonly string[] =>
      head
        .values(key)
        .map((value) => value.trim())
        .filter((value) => value !== "");
    return {
      kind: "freeze",
      slug,
      findings,
      readings,
      supersedes: relations("supersedes"),
      related: relations("related"),
    };
  }

  /** The decision face's freeze comparison and the relation readings both document faces
   *  print — the one assembly site so the check command reads one value. */
  #readingsOf(
    docKey: DocType,
    content: string,
    target: RepoPath,
    findings: Finding[],
  ): readonly string[] {
    if (docKey !== "decision" && docKey !== "spec") return [];
    let head: ReturnType<typeof frontmatterOf>["head"];
    try {
      head = frontmatterOf(content).head;
    } catch {
      return [];
    }
    const readings: string[] = [];
    const landed = this.#decisionLedger?.landedSlugs() ?? new Set<string>();
    if (docKey === "decision") {
      const slug = head.slug;
      if (slug === null || slug.length === 0) return readings;
      const comparison = this.#decisionLedger?.compare(slug, content) ?? {
        kind: "absent" as const,
      };
      if (comparison.kind === "mismatch") {
        findings.push({
          path: target,
          field: "slug",
          message: this.#translate("judging.decisionFreeze.mismatch", {
            slug,
            recorded: comparison.recorded,
            current: comparison.current,
          }),
          fix: "a landed decision is frozen — restore the landed bytes or record a new decision that supersedes it",
          kind: "decision-freeze",
          severity: "block",
        });
      }
      if (comparison.kind === "unreadable") {
        findings.push({
          path: target,
          field: "slug",
          message: this.#translate("judging.decisionFreeze.unreadable"),
          fix: "repair .kairos/decisions.json so the decision's freeze state can be compared",
          kind: "decision-freeze",
          severity: "block",
        });
      }
      if (comparison.kind === "absent") {
        readings.push(this.#translate("surface.check.reading.decisionNotLanded", { slug }));
      }
      const supersedes = head.values("supersedes").filter((value) => value.trim() !== "");
      const related = head.values("related").filter((value) => value.trim() !== "");
      const graph = DecisionRelations.of(this.#world, this.#judge.index, landed, {
        slug,
        supersedes,
        related,
      });
      const by = graph.supersededBy(slug);
      readings.push(
        by.length === 0
          ? this.#translate("surface.check.reading.decisionCurrent", { slug })
          : this.#translate("surface.check.reading.decisionSupersededBy", {
              slug,
              by: by.join(", "),
            }),
      );
      for (const candidate of related) {
        if (graph.has(candidate)) continue;
        readings.push(
          this.#translate("surface.check.reading.relatedDangling", {
            slug,
            target: candidate,
          }),
        );
      }
      return readings;
    }
    const relations = DecisionRelations.of(this.#world, this.#judge.index, landed);
    for (const dep of head.values("driven-by")) {
      if (dep.trim() === "") continue;
      const by = relations.supersededBy(dep);
      if (by.length === 0) continue;
      readings.push(
        this.#translate("surface.check.reading.drivenByNotCurrent", {
          slug: dep,
          by: by.join(", "),
        }),
      );
    }
    return readings;
  }

  /** The plan face's task graph, built through the ONE nullable extraction — `null` on every
   *  other document type and on a plan whose block grammar breaks. */
  #graphOf(type: DocType, text: string): TaskGraph | null {
    if (type !== "plan") return null;
    const blocks = TaskGraph.blocksOrNull(text);
    return blocks === null ? null : new TaskGraph(blocks, this.#translate);
  }

  /** The WARN observation face — the reference lint over the SAME parse context the judgment
   *  built. Its warnings never enter a verdict: forcing one changes no finding count. A
   *  document the parse face refuses has nothing to observe — the judgment owns that refusal
   *  (one `doc-syntax` finding), so this face answers no observation instead of throwing out
   *  of a gate that already has the verdict. Any OTHER break is a programming one and
   *  rethrows. */
  lintOf(input: JudgeInput): readonly Warn[] {
    this.registryOf(input.docKey);
    try {
      return this.#lint.run(this.#judge.contextOf(input));
    } catch (error) {
      if (error instanceof DocSyntaxError) return [];
      throw error;
    }
  }

  /** Every declared rule row (both scopes) the judgment walks, in table order — the
   *  pre-flight renders its `checked:` face from these rows, never from a second list. */
  ruleRows(): readonly RuleDeclaration[] {
    return this.#judge.ruleRows();
  }
}
