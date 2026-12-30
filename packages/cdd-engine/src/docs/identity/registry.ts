// packages/cdd-engine/src/docs/identity/registry.ts
// The declared registries: one typed element table per document type.
//
// A registry is simultaneously the judgment data (which anchors exist, on which surface,
// with which presence and value shape) and the derivation source of every projection
// face (`project.ts`) — no hand-written duplicate of an anchor exists anywhere. The
// elements are declared flat, one row per element, in the order a conforming document
// carries them: the projections, the parser's section walk and the skeleton's slot order
// all read that one order. One cell is a generation fact rather than a judgment fact —
// `skeleton: "omit"` on an element whose key the generated skeleton must not carry. The
// cell records the decision only; each skipped key states its reason beside its own row
// (`version`), so the projection holds no exclusion rule of its own.
//
// Rule zero (over the 200-line class limit): this module is a DATA table, not a class.
// It exceeds the limit because a registry is methodology contract data — one row per
// declared element — and splitting the three registries into three modules would buy
// navigation cost without removing a single variation.
//
// The same file carries the WORD declarations beside the element registries: the `Files`
// label vocabulary. They are judgment-slot data — a reader reads a spelling against them at
// its own slot before it judges — and they are not recognition rows: the skeleton has no
// locale path, so a declared word never rewrites a whole body and never edits prose that
// merely carries the same spelling. Beside them sit the placeholder FORMS — the shapes a
// holder value carries, read by the judgment plane's one exemption (`Invariant#isPlaceholder`)
// rather than by a reader that normalizes a spelling.
//
// `Loc` is the location factory (a composed query reads as one expression at its row).

import type { DeclaredRegistries, ElementLocation, RegistryElement, When } from "./types.ts";
import { DOC_TYPE_VALUES } from "./types.ts";

/** The legal `slug:` value shape — 1–128 characters, an alphanumeric first character,
 *  then alphanumerics / `.` / `_` / `-`. The pattern rejects the directory-escape values
 *  (`.` · `..`, path separators, whitespace) and the Windows reserved characters at the
 *  value surface, because a slug doubles as a workspace directory name. */
export const SLUG_VALUE_PATTERN = "^(?=.{1,128}$)[A-Za-z0-9][A-Za-z0-9._-]*$";

/** The legal `DependsOn id` value shape — one positive task id. The task-block reader's
 *  id domain compiles this SAME source string, so the graph's edge domain and the shape
 *  rule's token domain cannot drift apart. */
export const TASK_ID_VALUE_PATTERN = "^[1-9]\\d*$";

/** One compiled slug-domain reading — the declared pattern's single compilation. */
const SLUG_VALUE = new RegExp(SLUG_VALUE_PATTERN);

/** Whether a value is a legal slug — the ONE reading of the declared domain (a workspace
 *  directory name and a `driven-by` reference share it). */
export const isLegalSlug = (value: string): boolean => SLUG_VALUE.test(value);

/**
 * Loc — the location factory. One static per walk; each takes the scope it starts from
 * (a parent location or the document root) plus its match and guard, and returns the
 * composed `ElementLocation`.
 */
// biome-ignore lint/complexity/noStaticOnlyClass: the location factory is a pure data surface — the zero-bare-function discipline admits no standalone builder functions, and it holds no state.
class Loc {
  /** The document-root scope. */
  static readonly ROOT: "root" = "root";

  /** A front-matter key locator — the declared key name, located in the head block. */
  static frontmatter(key: string): ElementLocation {
    return { from: Loc.ROOT, walk: "frontmatter", match: key };
  }

  /** A heading locator — a literal heading line (or a heading-prefix pattern). */
  static heading(
    match: string | RegExp,
    from: "root" | ElementLocation = Loc.ROOT,
  ): ElementLocation {
    return { from, walk: "heading", match };
  }

  /** The table under a section heading scope. */
  static table(
    from: "root" | ElementLocation = Loc.ROOT,
    match?: string | RegExp,
  ): ElementLocation {
    return match === undefined ? { from, walk: "table" } : { from, walk: "table", match };
  }

  /** The rows of a table selection — `tableBody` drops the column-header row. */
  static row(
    from: "root" | ElementLocation,
    match?: string | RegExp,
    when: When = "tableBody",
  ): ElementLocation {
    const location: ElementLocation = { from, walk: "row", when };
    return match === undefined ? location : { ...location, match };
  }

  /** The cells of a row selection; `column` is the 1-based ordinal inside the row. */
  static cell(
    from: "root" | ElementLocation,
    match: string | RegExp,
    column?: number,
  ): ElementLocation {
    const location: ElementLocation = { from, walk: "cell", match };
    return column === undefined ? location : { ...location, column };
  }

  /** The list items of a scope (the bullet surfaces: constraint deltas, legends). */
  static list(
    from: "root" | ElementLocation = Loc.ROOT,
    match?: string | RegExp,
    when?: When,
  ): ElementLocation {
    const location: ElementLocation =
      when === undefined ? { from, walk: "list" } : { from, walk: "list", when };
    return match === undefined ? location : { ...location, match };
  }

  /** One task block's reserved field — the `#### Key` section and its value lines. */
  static taskField(
    match: string | RegExp,
    from: "root" | ElementLocation = Loc.ROOT,
    when?: When,
  ): ElementLocation {
    const location: ElementLocation =
      when === undefined ? { from, walk: "taskField" } : { from, walk: "taskField", when };
    return { ...location, match };
  }

  /** One task block's step leaf. */
  static taskStep(match?: string | RegExp, when?: When): ElementLocation {
    const location: ElementLocation =
      when === undefined
        ? { from: Loc.ROOT, walk: "taskStep" }
        : { from: Loc.ROOT, walk: "taskStep", when };
    return match === undefined ? location : { ...location, match };
  }
}
/** The declaration clause every registry table satisfies: one row states EVERY element
 *  field, except the `skeleton` and `cardinality` cells, which stay optional so a row that
 *  emits its key as a scalar writes nothing at all. `Required<RegistryElement>` would make
 *  those cells mandatory and force an explicit `emit` on every row — the exact inverse of the
 *  declared default. */
type RegistryRow = Required<Omit<RegistryElement, "skeleton" | "cardinality">> &
  Pick<RegistryElement, "skeleton" | "cardinality">;

const SPEC = [
  // spec — the lightest registry: the head block and the prose sections. A spec is driven by
  // one or more landed decision records (`driven-by`, a required slug list).
  {
    anchor: "title",
    presence: "required",
    valuePattern: "^.+$",
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("title"),
  },
  {
    anchor: "doc-type",
    presence: "required",
    valuePattern: `^(${DOC_TYPE_VALUES.join("|")})$`,
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("doc-type"),
  },
  {
    anchor: "version",
    presence: "optional",
    valuePattern: "^v\\d+\\.\\d+$",
    refKind: "version-lineage",
    home: "frontmatter",
    selector: Loc.frontmatter("version"),
    skeleton: "omit",
  },
  {
    anchor: "date",
    presence: "required",
    valuePattern: "^\\d{4}-\\d{2}-\\d{2}$",
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("date"),
  },
  {
    anchor: "slug",
    presence: "required",
    valuePattern: SLUG_VALUE_PATTERN,
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("slug"),
  },
  {
    anchor: "author",
    presence: "required",
    valuePattern: "^.+$",
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("author"),
  },
  // The decision records that drive this spec — one or more D slugs, in either the scalar or
  // the sequence spelling. The list shape is declared here; the read face is `values`.
  {
    anchor: "driven-by",
    presence: "required",
    valuePattern: SLUG_VALUE_PATTERN,
    cardinality: "list",
    refKind: "slug-ref",
    home: "frontmatter",
    selector: Loc.frontmatter("driven-by"),
  },
  {
    anchor: "issues",
    presence: "optional",
    valuePattern: "^.+$",
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("issues"),
  },
  // The prose body surface — the four sections in document order.
  {
    anchor: "## Background & root cause",
    presence: "required",
    valuePattern: "^## Background & root cause$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Background & root cause"),
  },
  {
    anchor: "## Design decisions",
    presence: "required",
    valuePattern: "^## Design decisions$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Design decisions"),
  },
  {
    anchor: "## Acceptance",
    presence: "required",
    valuePattern: "^## Acceptance$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Acceptance"),
  },
  // The alternative surface — RECOMMENDED: emitted into the skeleton, never required.
  {
    anchor: "## Rejected approaches",
    presence: "recommended",
    valuePattern: "^## Rejected approaches$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Rejected approaches"),
  },
  {
    anchor: "## Constraints",
    presence: "required",
    valuePattern: "^## Constraints$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Constraints"),
  },
  // Change history — the version-lineage surface (same shape as the plan's).
  {
    anchor: "## Change history",
    presence: "required",
    valuePattern: "^## Change history$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Change history"),
  },
  {
    anchor: "Change history row",
    presence: "required",
    valuePattern: "^\\|\\s*v\\d+\\.\\d+\\s*\\|",
    refKind: "version-lineage",
    home: "table",
    selector: Loc.table(Loc.heading("## Change history"), /^\|\s*v\d+\.\d+\s*\|/),
  },
  {
    anchor: "Version token",
    presence: "required",
    valuePattern: "^v\\d+\\.\\d+$",
    refKind: "version-lineage",
    home: "table",
    selector: Loc.cell(
      Loc.row(Loc.table(Loc.heading("## Change history"), /^\|\s*v\d+\.\d+\s*\|/)),
      /^v\d+\.\d+$/,
      1,
    ),
  },
  {
    anchor: "Change history date",
    presence: "required",
    valuePattern: "^\\d{4}-\\d{2}-\\d{2}$",
    refKind: "none",
    home: "table",
    selector: Loc.cell(
      Loc.row(Loc.table(Loc.heading("## Change history"), /^\|\s*v\d+\.\d+\s*\|/)),
      /^\d{4}-\d{2}-\d{2}$/,
      2,
    ),
  },
] as const satisfies readonly RegistryRow[];
const PLAN = [
  // plan — the head block, the reserved task-block fields and the change register.
  // Header block — YAML front-matter keys (the frontmatter-home anchor IS the
  // front-matter key name). Plan deliberately omits `author` — no plan head
  // carries that row (the per-type presence contract of §2.3).
  {
    anchor: "title",
    presence: "required",
    valuePattern: "^.+$",
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("title"),
  },
  {
    anchor: "doc-type",
    presence: "required",
    valuePattern: `^(${DOC_TYPE_VALUES.join("|")})$`,
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("doc-type"),
  },
  {
    anchor: "version",
    presence: "optional",
    valuePattern: "^v\\d+\\.\\d+$",
    refKind: "version-lineage",
    home: "frontmatter",
    selector: Loc.frontmatter("version"),
    skeleton: "omit",
  },
  {
    anchor: "date",
    presence: "required",
    valuePattern: "^\\d{4}-\\d{2}-\\d{2}$",
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("date"),
  },
  {
    anchor: "slug",
    presence: "required",
    valuePattern: SLUG_VALUE_PATTERN,
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("slug"),
  },
  {
    anchor: "base",
    presence: "optional",
    valuePattern: "^.+$",
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("base"),
  },
  // Constraint surface (Form A delta-only).
  {
    anchor: "## Constraints",
    presence: "required",
    valuePattern: "^## Constraints$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Constraints"),
  },
  {
    anchor: "Constraint delta bullet",
    presence: "required",
    valuePattern: "^- ",
    refKind: "none",
    home: "section",
    selector: Loc.list(Loc.heading("## Constraints"), /^- /),
  },
  {
    anchor: "Constraint delta sub-heading",
    presence: "optional",
    valuePattern: "^### ",
    refKind: "none",
    home: "section",
    selector: Loc.heading(/^### /, Loc.heading("## Constraints")),
  },
  // Task blocks — the `### Task N:` heading and its number identity. The heading
  // shape accepts the TITLED form (`### Task N: <title>` — the tree-wide canonical
  // form; the parse face anchors on `^### Task (\d+):`); the bare heading is one
  // instance of the same pattern, never a second form.
  {
    anchor: "### Task N:",
    presence: "required",
    valuePattern: "^### Task \\d+:( .*)?$",
    refKind: "none",
    home: "task-block",
    selector: Loc.heading(/^### Task \d+:/),
  },
  {
    anchor: "Task id token",
    presence: "required",
    valuePattern: "^\\d+$",
    refKind: "task-id",
    home: "task-block",
    selector: Loc.heading(/^### Task ([1-9]\d*):/),
  },
  // Task block sections — the seven reserved `#### Key` headings. The legacy bullet shape
  // (`- **Key**: …`) carries NO declaration of its own: the `PlanTaskBlocksReader` normalizes
  // it into the same block record, so the field key/token surface below judges both shapes by
  // one declaration.
  {
    anchor: "#### Objective",
    presence: "required",
    valuePattern: "^#### Objective$",
    refKind: "none",
    home: "task-field",
    selector: Loc.taskField("#### Objective"),
  },
  {
    anchor: "#### Files",
    presence: "required",
    valuePattern: "^#### Files$",
    refKind: "none",
    home: "task-field",
    selector: Loc.taskField("#### Files"),
  },
  {
    anchor: "File path token",
    presence: "required",
    valuePattern: "^[\\w./-]+",
    refKind: "none",
    home: "task-field",
    selector: Loc.taskField(/^[\w./-]+/, Loc.taskField("#### Files")),
  },
  {
    anchor: "#### Consumes",
    presence: "required",
    valuePattern: "^#### Consumes$",
    refKind: "none",
    home: "task-field",
    selector: Loc.taskField("#### Consumes"),
  },
  {
    anchor: "#### Produces",
    presence: "required",
    valuePattern: "^#### Produces$",
    refKind: "none",
    home: "task-field",
    selector: Loc.taskField("#### Produces"),
  },
  {
    anchor: "#### Steps",
    presence: "required",
    valuePattern: "^#### Steps$",
    refKind: "none",
    home: "task-field",
    selector: Loc.taskField("#### Steps"),
  },
  // Step leaves — execution steps and their verifiable outcomes.
  {
    anchor: "Step action",
    presence: "required",
    valuePattern: "^- ",
    refKind: "none",
    home: "task-step",
    selector: Loc.taskStep(/^- /),
  },
  {
    anchor: "Step checkable",
    presence: "required",
    valuePattern: "—\\s*checkable:\\s*\\S",
    refKind: "none",
    home: "task-step",
    selector: Loc.taskStep(/—+\s*checkable:\s*\S/),
  },
  {
    anchor: "#### Acceptance",
    presence: "required",
    valuePattern: "^#### Acceptance$",
    refKind: "none",
    home: "task-field",
    selector: Loc.taskField("#### Acceptance"),
  },
  {
    anchor: "#### DependsOn",
    presence: "required",
    valuePattern: "^#### DependsOn$",
    refKind: "none",
    home: "task-field",
    selector: Loc.taskField("#### DependsOn"),
  },
  {
    anchor: "DependsOn none",
    presence: "optional",
    valuePattern: "^(none|\\s*)$",
    refKind: "none",
    home: "task-field",
    selector: Loc.taskField(/^(none|\s*)$/, Loc.taskField("#### DependsOn")),
  },
  {
    anchor: "DependsOn id",
    presence: "optional",
    valuePattern: TASK_ID_VALUE_PATTERN,
    refKind: "task-id",
    home: "task-field",
    selector: Loc.taskField(/^[1-9]\d*$/, Loc.taskField("#### DependsOn")),
  },
  // Reference-lint token — prose mentions of a task id (a WARN-only observation
  // surface; the crosslink invariant does NOT consume this element — the
  // reference-lint pass is its only consumer).
  {
    anchor: "Task prose reference",
    presence: "optional",
    valuePattern: "\\b(?:Task|T)\\s*([1-9]\\d*)\\b(?!\\.\\d)",
    refKind: "task-id",
    home: "task-field",
    selector: Loc.taskField(/\b(?:Task|T)\s*([1-9]\d*)\b(?!\.\d)/),
  },
  // Change history — the version-lineage surface: the section heading plus the
  // row/version/date cells.
  {
    anchor: "## Change history",
    presence: "required",
    valuePattern: "^## Change history$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Change history"),
  },
  {
    anchor: "Change history row",
    presence: "required",
    valuePattern: "^\\|\\s*v\\d+\\.\\d+\\s*\\|",
    refKind: "version-lineage",
    home: "table",
    selector: Loc.table(Loc.heading("## Change history"), /^\|\s*v\d+\.\d+\s*\|/),
  },
  {
    anchor: "Version token",
    presence: "required",
    valuePattern: "^v\\d+\\.\\d+$",
    refKind: "version-lineage",
    home: "table",
    selector: Loc.cell(
      Loc.row(Loc.table(Loc.heading("## Change history"), /^\|\s*v\d+\.\d+\s*\|/)),
      /^v\d+\.\d+$/,
      1,
    ),
  },
  {
    anchor: "Change history date",
    presence: "required",
    valuePattern: "^\\d{4}-\\d{2}-\\d{2}$",
    refKind: "none",
    home: "table",
    selector: Loc.cell(
      Loc.row(Loc.table(Loc.heading("## Change history"), /^\|\s*v\d+\.\d+\s*\|/)),
      /^\d{4}-\d{2}-\d{2}$/,
      2,
    ),
  },
] as const satisfies readonly RegistryRow[];
const DECISION = [
  // decision — one landed decision record: the head block, two relation lists and four prose
  // sections. A decision is frozen once landed, so it carries no `version` key and no
  // change-history table.
  {
    anchor: "title",
    presence: "required",
    valuePattern: "^.+$",
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("title"),
  },
  {
    anchor: "doc-type",
    presence: "required",
    valuePattern: `^(${DOC_TYPE_VALUES.join("|")})$`,
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("doc-type"),
  },
  {
    anchor: "date",
    presence: "required",
    valuePattern: "^\\d{4}-\\d{2}-\\d{2}$",
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("date"),
  },
  {
    anchor: "slug",
    presence: "required",
    valuePattern: SLUG_VALUE_PATTERN,
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("slug"),
  },
  {
    anchor: "author",
    presence: "required",
    valuePattern: "^.+$",
    refKind: "none",
    home: "frontmatter",
    selector: Loc.frontmatter("author"),
  },
  // The two relation keys — one or more D slugs, in either the scalar or the sequence
  // spelling. `supersedes` marks the pointed-at records non-current; `related` is a weak
  // link that takes part in no currency judgment.
  {
    anchor: "supersedes",
    presence: "optional",
    valuePattern: SLUG_VALUE_PATTERN,
    cardinality: "list",
    refKind: "slug-ref",
    home: "frontmatter",
    selector: Loc.frontmatter("supersedes"),
  },
  {
    anchor: "related",
    presence: "optional",
    valuePattern: SLUG_VALUE_PATTERN,
    cardinality: "list",
    refKind: "slug-ref",
    home: "frontmatter",
    selector: Loc.frontmatter("related"),
  },
  // The prose body surface, in document order: the decision, its context, what was rejected
  // and the consequences.
  {
    anchor: "## Decision",
    presence: "required",
    valuePattern: "^## Decision$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Decision"),
  },
  {
    anchor: "## Context",
    presence: "required",
    valuePattern: "^## Context$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Context"),
  },
  {
    anchor: "## Rejected approaches",
    presence: "required",
    valuePattern: "^## Rejected approaches$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Rejected approaches"),
  },
  {
    anchor: "## Consequences",
    presence: "required",
    valuePattern: "^## Consequences$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Consequences"),
  },
  {
    anchor: "## Related",
    presence: "optional",
    valuePattern: "^## Related$",
    refKind: "none",
    home: "section",
    selector: Loc.heading("## Related"),
  },
] as const satisfies readonly RegistryRow[];

/** The three declared registries — the judgment data and the projection surfaces' single
 *  derivation source. */
export const declaredRegistries: DeclaredRegistries = {
  spec: { docType: "spec", elements: SPEC },
  plan: { docType: "plan", elements: PLAN },
  decision: { docType: "decision", elements: DECISION },
};
// ---------------------------------------------------------------------------
// the placeholder forms beside the registries
// ---------------------------------------------------------------------------

/** One declared placeholder FORM — the shape a holder value carries, matched against the
 *  TRIMMED value. A row states a SHAPE, never a surface: the three faces that read these rows (a
 *  chain link target, a slug value and a front-matter slot's fill) share one table, so no face
 *  carries a literal of its own and no row carries a doc-type key. The one per-document-type
 *  difference — which front-matter slots may carry a holder form — rides the CALLER's slot
 *  classification (`Projector#skeleton`), which is itself computed from the declared cells. */
export interface PlaceholderFormRow {
  /** The form's name — the word a declaration cites. */
  readonly form: string;
  /** The trimmed value's whole shape. */
  readonly pattern: RegExp;
}

/** The declared placeholder forms — the ONE source of the placeholder exemption. A value whose
 *  trimmed shape matches a row is a holder state, not a value. ABSENCE is deliberately not a
 *  row: the empty value is not a word, and the missing case belongs to `presence`, so a row
 *  here would put every absent value on the word face. */
export const PLACEHOLDER_FORMS: readonly PlaceholderFormRow[] = [
  { form: "link-placeholder", pattern: /^<[^>]+>$/ },
  { form: "pending", pattern: /^(?:Pending|\[Pending\])$/ },
  { form: "fill-slot", pattern: /^:::fill(?:\s|$)/ },
];

// ---------------------------------------------------------------------------
// the word declarations beside the registries
// ---------------------------------------------------------------------------

/** One declared `Files` label spelling — one row per spelling, carrying the two facts that
 *  spelling answers: the VERB face (what the row states) and the CLAIM face (whether the path it
 *  names is claimed, and as what). The two facts cannot share a column: `Add:` states `other` and
 *  claims `create`.
 *
 *  A row whose `verb` cell is absent declares no verb — the `other` bucket and every claim-only
 *  alias read `other` there, because the bucket is not a verb. `other`/`Other` is ONE row: the
 *  reader lowercases a label's comparison word before it looks the spelling up, so a second row
 *  for the capitalized form could never be found. */
export interface FileLabelRow {
  /** The spelling as it is compared — a label's lowercased first word, one trailing colon
   *  already peeled by the reader. */
  readonly spelling: string;
  /** The verb column — absent on a spelling that carries a claim only. */
  readonly verb?: string;
  /** The claim column — the fact a claim consumer judges. */
  readonly claim: string;
}

/** The declared `Files` label vocabulary — every spelling a label may carry. The four verbs are
 *  one row each; the bucket row claims `none`; the claim-only spellings keep the claim each one
 *  inferred before this table existed, written into the claim column alone. Every member is an
 *  English spelling: the skeleton has no locale path, so there is no localized alias to read. */
export const FILE_LABEL_ROWS: readonly FileLabelRow[] = [
  { spelling: "create", verb: "create", claim: "create" },
  { spelling: "modify", verb: "modify", claim: "modify" },
  { spelling: "test", verb: "test", claim: "test" },
  { spelling: "delete", verb: "delete", claim: "delete" },
  { spelling: "other", claim: "none" },
  { spelling: "add", claim: "create" },
  { spelling: "modified", claim: "modify" },
];
