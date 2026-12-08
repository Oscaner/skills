// packages/cdd-engine/src/docs/identity/types.ts
// The identity vocabulary: what a document IS, and where one of its elements sits.
//
//   · `DocType` — the four document shapes the engine validates, and its runtime
//     companion `DOC_TYPE_VALUES`. The tuple is the single source: the record keys, the
//     `doc-type:` value pattern, the projection loop and the parser table all derive
//     from it, so a fifth type cannot enter through one of them alone.
//   · `TargetType` — the target vocabulary of the parameterized lifecycle: the four
//     document shapes plus the two node shapes (`wave` · `branch`). A dispatch target
//     and a document type are different questions ("what is being audited" vs "what is
//     this document"), which is why the two tuples are declared separately even though
//     one contains the other.
//   · `RegistryElement` / `ElementRegistry` — one declared element and one document
//     type's whole registry. An element carries its anchor (its identity), presence, the
//     value shape, the referential kind it takes part in, the surface it lives on and its
//     LOCATION (`ElementLocation`: where it sits in a conforming document, never what it
//     means).
//
// Types and the two declared vocabularies only — no behaviour, so a consumer of the
// vocabulary never pulls an implementation in through it.

/** The presence category of an element: carried unconditionally, optionally, only while its
 *  declared condition holds, or emitted into the skeleton while no judgment requires it
 *  (`recommended` — the generated skeleton shows the position, the contract never refuses its
 *  absence). */
export type Presence = "required" | "optional" | "conditional" | "recommended";

/** The four document types the engine validates — the members of `DOC_TYPE_VALUES`.
 *  The tuple is the source and this union is its image: "a union gained a member the
 *  tuple never did" is not expressible, so the two cannot drift apart. */
export type DocType = (typeof DOC_TYPE_VALUES)[number];

/** The runtime companion of `DocType`, in canonical order — the single source of the
 *  type set (a record keyed by a doc type, a value pattern or a projection loop reads
 *  this tuple, never a second list). The `satisfies` clause is one check, not a second
 *  derivation: a document type that is not a target type is a compile error. */
export const DOC_TYPE_VALUES = [
  "charter",
  "plan",
  "phase-spec",
  "single-spec",
] as const satisfies readonly TargetType[];

/** The target types the parameterized lifecycle serves — the CLI `--type` vocabulary:
 *  the four document shapes plus the two node shapes. `wave` names the task-graph face
 *  whose dispatch unit is the derived wave (the type name is the unit, not the graph's
 *  node granularity); `branch` is the whole-branch review. */
export type TargetType = (typeof TARGET_TYPE_VALUES)[number];

/** The runtime companion of `TargetType`, in canonical order — the source of
 *  `TargetType`, exactly as `DOC_TYPE_VALUES` is of `DocType`. */
export const TARGET_TYPE_VALUES = [
  "phase-spec",
  "charter",
  "plan",
  "single-spec",
  "wave",
  "branch",
] as const;

/** The retired type words, each mapped to the word that replaced it. A key is not a
 *  `DocType` (a retired word is no longer a document type) while a value must be — a
 *  record mapping a retired word to a non-existent one is a compile error. This is the
 *  ONE hand-written home of a retired word: the `--type` rejection reads its hint from
 *  here, so a rejected value names its replacement without a second spelled-out string. */
export const RENAMED_TYPES: Readonly<Record<string, DocType>> = {
  overall: "charter",
};

/** The referential kind an element takes part in — what its value points at. */
export type RefKind =
  | "none"
  | "version-lineage"
  | "markdown-link"
  | "phase-id"
  | "issue-ref"
  | "slug-ref"
  | "task-id";

/** The document surface an element belongs to — where its anchor lives. */
export type Home =
  | "frontmatter"
  | "section"
  | "facet"
  | "table"
  | "task-block"
  | "task-field"
  | "task-step"
  | "design-body"
  | "conditional";

/** The structural walks a location is built from. */
export type Walk =
  | "frontmatter"
  | "heading"
  | "table"
  | "row"
  | "cell"
  | "list"
  | "taskField"
  | "taskStep";

/** The positional guards a walk may carry. */
export type When = "first" | "last" | "tableBody" | "inTaskBlock";

/** Where a location's walk starts: the document root, or a parent location. */
export type LocationScope = "root" | ElementLocation;

/** One element's location in a conforming document — a composable query, not a meaning.
 *  A composed query (a cell inside a row inside a table) reads as one expression at the
 *  declaration row, which is why the shape nests rather than flattening into fields. */
export interface ElementLocation {
  /** The scope the walk starts from. */
  readonly from: LocationScope;
  /** The structural walk. */
  readonly walk: Walk;
  /** The literal, pattern or class the walk matches on, when it matches one. */
  readonly match?: string | RegExp;
  /** The positional guard (first · last · a table's body · inside a task block). */
  readonly when?: When;
  /** The 1-based column ordinal of a cell walk — the guard that keeps an element from
   *  judging a sibling column whose value shares its shape. */
  readonly column?: number;
}

/** One declared element: a structural fact of one document type's skeleton. */
export interface RegistryElement {
  /** The machine anchor token the engine keys on — a heading literal, a front-matter key
   *  or a row / field key. It is the element's IDENTITY (the schema property name, the
   *  required-set key, the skeleton truth-table key, the finding's `field:`). */
  anchor: string;
  /** Whether a conforming document must carry it, may carry it, or carries it only while
   *  its declared condition holds. */
  presence: Presence;
  /** The value shape the element carries, when it carries one. */
  valuePattern?: string;
  /** The referential kind the element takes part in (absent = presence only). */
  refKind?: RefKind;
  /** The document surface the element belongs to. */
  home: Home;
  /** Where the element sits — the location query, never a meaning. */
  selector: ElementLocation;
  /** Whether the generated skeleton emits this element's key, or deliberately omits it.
   *  Absent means `emit`. The cell is the projection's ONE exclusion mechanism: whether the
   *  head carries a key is this declaration, never a rule spelled in the projection. It
   *  records the decision only — no type-level rule compels a reason — so each skipped key
   *  states its own beside its declaration in `registry.ts` (`version`). */
  skeleton?: "emit" | "omit";
}

/** One document type's full element registry. */
export interface ElementRegistry {
  /** The document type the registry declares. */
  docType: DocType;
  /** The declared elements, in registry order (the order every projection keeps). */
  elements: readonly RegistryElement[];
}

/** The declared registries, keyed by document type. The key set derives from the closed
 *  set: a type added to `DOC_TYPE_VALUES` and forgotten here is a compile error, not a
 *  silently absent registry that only blows up at the first read of it. */
export type DeclaredRegistries = Readonly<Record<DocType, ElementRegistry>>;

/** The role a heading-anchored element plays in a judgment: a condition that must hold
 *  (`decision`), a record of what happened (`record`), or an identity / position
 *  registration (`registration`). The three roles are a gate's scope — a shape rule
 *  judges `decision` sections only — which is why the role is declared data. */
export type DocFace = "decision" | "record" | "registration";

/** One declared face row: the element's `anchor` (the row's key, never the title literal
 *  a judgment matches on) and its role. */
export interface DocFaceEntry {
  /** The registry element's anchor. */
  readonly anchor: string;
  /** The role the heading plays. */
  readonly face: DocFace;
}
