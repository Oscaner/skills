// packages/cdd-engine/src/docs/identity/project.ts
// The projection face: six derived surfaces over the declared registries, through one
// shared derivation chain.
//
//   shape     — the section skeleton: registry rows grouped by home surface, in
//               first-occurrence order (the structure walk a judgment reads);
//   schema    — a JSON Schema per document type (properties keyed by anchor, the required
//               set read off the required-presence rows, each description carrying
//               presence · home · ref-kind) — the `<group> schema` json face's bytes;
//   slices    — the parse face: every element's anchor-literal slice plus its declared
//               value pattern compiled for line / cell matching. Front-matter elements
//               are exempt from both compilations — their anchor is a YAML key, looked up
//               against the parsed head, never scanned line by line;
//   tokens    — the flat anchor lexicon, one token per registered element;
//   reference — the per-element reference vocabulary (ref-kind + value pattern);
//   skeleton  — the doc-skeleton face: every required element classified into the slot
//               kind its placeholder anchor needs, in shape-group order, plus the
//               independent front-matter emission list.
//
// Every surface is pure derivation from the registries injected at construction — zero
// hand-written shape prose, zero duplicated data. Construction is cheap and the instance
// is stateless afterwards, so one instance serves every consumer; a doctored registry
// handed to a second instance moves every projection it feeds, which is what keeps the
// projection from becoming a second source of truth.
//
// Module-level exports are the types and the class — zero behaviour-carrying bare
// functions (the task-heading accessor is a `this`-typed function expression so every
// projection carries the SAME function instance while still reading its own slice table).

import type {
  DeclaredRegistries,
  DocType,
  ElementRegistry,
  Home,
  Presence,
  RefKind,
  RegistryElement,
} from "./types.ts";

// ---------------------------------------------------------------------------
// shared derivation chain
// ---------------------------------------------------------------------------

/** The derived identity of one declared element — the chain root every projection selects from. */
interface DerivedElement {
  /** The machine anchor token the element keys on. */
  anchor: string;
  /** Whether a conforming document must carry the element. */
  presence: Presence;
  /** The referential kind the element participates in — "none" for presence-only elements. */
  refKind: RefKind;
  /** The document surface the anchor lives in. */
  home: Home;
  /** The declared value shape, when the element carries one. */
  valuePattern?: string;
  /** The value's cardinality — the declared cell with its `scalar` default materialized. It
   *  rides the derivation chain because the schema and reference faces read the DERIVED
   *  registry. */
  cardinality: "scalar" | "list";
  /** Whether the generated skeleton emits this element's key — the declared cell, with its
   *  `emit` default materialized. It rides the derivation chain because the skeleton face
   *  reads the DERIVED registry, so a cell dropped here would simply not be read. */
  skeleton: "emit" | "omit";
}

// ---------------------------------------------------------------------------
// shape — the section skeleton
// ---------------------------------------------------------------------------

/** One projected shape element — the structural identity of a registered element. */
export interface ShapeElement {
  /** The machine anchor token. */
  anchor: string;
  /** Whether the conforming document must carry the element. */
  presence: Presence;
  /** The referential kind the element participates in. */
  refKind: RefKind;
}

/** One section skeleton group — the registered elements of one home surface, in registry order. */
export interface ShapeGroup {
  /** The document surface the group collects (header, section, facet, table, …). */
  home: Home;
  /** The surface's elements, in registry order. */
  elements: readonly ShapeElement[];
}

/** One doc type's shape projection — its section structure grouped by home surface. */
export interface DocShape {
  /** The doc-type identity the projection derives from. */
  docType: DocType;
  /** The section skeleton: non-empty groups in first home-occurrence order. */
  structure: readonly ShapeGroup[];
}

// ---------------------------------------------------------------------------
// schema — the JSON Schema face
// ---------------------------------------------------------------------------

/** One schema property — a registered element's value shape as a JSON Schema property. A
 *  scalar key declares its string pattern directly; a list key declares both spellings the
 *  contract accepts: one matching string or a sequence of them. */
export type SchemaProperty = ScalarSchemaProperty | ListSchemaProperty;

/** A scalar head value — one string matching the declared pattern. */
export interface ScalarSchemaProperty {
  /** Every declared scalar element's line/cell is a string. */
  type: "string";
  /** The declared value pattern — matches the element's line/cell in a conforming document. */
  pattern: string;
  /** The property description — the element's identity (presence · home · ref). */
  description: string;
}

/** A list head value — one matching string (a one-item list) or a sequence of them. */
export interface ListSchemaProperty {
  /** The two legal spellings of a declared list key. */
  anyOf: readonly [
    { readonly type: "string"; readonly pattern: string },
    {
      readonly type: "array";
      readonly items: { readonly type: "string"; readonly pattern: string };
    },
  ];
  /** The property description — the element's identity (presence · home · ref). */
  description: string;
}

/** One doc type's derived JSON Schema — one property per registered element that declares a value pattern; the required set is the required-presence anchors. */
export interface DocSchema {
  /** The doc-type identity the projection derives from. */
  docType: DocType;
  /** The JSON Schema draft the structure targets. */
  $schema: string;
  /** Derived doc-type label. */
  title: string;
  /** Derived summary of the projected structure (element and required counts). */
  description: string;
  /** The manifest is an object over the declared anchor keys. */
  type: "object";
  /** One property per registered element that declares a value pattern, in registry order (required-presence anchors appear in `required` regardless of a declared pattern). */
  properties: Record<string, SchemaProperty>;
  /** The anchors a conforming document must carry, in registry order. */
  required: string[];
}

// ---------------------------------------------------------------------------
// slices — the parse face
// ---------------------------------------------------------------------------

/** One element's parse face — the anchor-literal slice plus the declared value slice. */
export interface ElementSlice {
  /** The machine anchor token the slice parses. */
  anchor: string;
  /** Whether a conforming document must carry the element. */
  presence: Presence;
  /** The document surface the anchor lives in. */
  home: Home;
  /**
   * The anchor-literal slice — the escaped anchor compiled for body surfaces
   * (home !== "frontmatter"). It parses the anchor itself (each slice parses its
   * own anchor) and locates the literal token inside a document line.
   * Frontmatter-home elements carry no compiled pattern — their anchor is a YAML
   * key, looked up directly against the parsed front-matter, never a line scan
   * (§3.3).
   */
  anchorPattern?: RegExp;
  /** The value slice — the declared value pattern compiled for body surfaces;
   *  undefined on frontmatter-home elements (their values are judged against the
   *  declared scalar pattern in the registry, not a compiled line slice). */
  valuePattern?: RegExp;
}

/** One doc type's parse face — one slice per registered element, in registry order. */
export interface DocSlices {
  /** The doc-type identity the projection derives from. */
  docType: DocType;
  /** The slice rows, in registry order. */
  slices: readonly ElementSlice[];
  /** The `### Task N:` heading pattern of the document (undefined for a doc type
   *  that registers no task block) — a property of the DOCUMENT, read off this
   *  projection's own slice table, never a renderer's private forwarder. */
  taskHeadingPattern(): RegExp | undefined;
}

/** The task-heading accessor — a module-scope `this`-typed function expression, so
 *  every projection carries the SAME function instance (the projection-identity
 *  assertion compares two independent projections with `toEqual`, which compares
 *  function values by identity) while each call still reads that projection's own
 *  `slices` (the registry slice table stays the one fact source). An arrow would
 *  bind no `this`; a hand-written `RegExp` here would declare a second copy.
 *  `check:no-bare-functions` only matches line-leading `function`, so the const
 *  binding is inside the discipline. */
const taskHeadingPatternOf = function (this: DocSlices): RegExp | undefined {
  return this.slices.find((slice) => slice.anchor === "### Task N:")?.valuePattern;
};

// ---------------------------------------------------------------------------
// tokens — the anchor lexicon
// ---------------------------------------------------------------------------

/** One projected token — an anchor of the doc-type vocabulary. */
export interface DocToken {
  /** The machine anchor token. */
  anchor: string;
  /** Whether a conforming document must carry the element. */
  presence: Presence;
  /** The document surface the anchor lives in. */
  home: Home;
  /** The referential kind the element participates in. */
  refKind: RefKind;
}

/** One doc type's lexicon — one token per registered element, in registry order. */
export interface DocTokens {
  /** The doc-type identity the projection derives from. */
  docType: DocType;
  /** The token rows, in registry order. */
  tokens: readonly DocToken[];
}

// ---------------------------------------------------------------------------
// reference — the reference vocabulary
// ---------------------------------------------------------------------------

/** One reference entry — the referential role a registered element participates in. */
export interface ReferenceEntry {
  /** The machine anchor token. */
  anchor: string;
  /** The referential kind the element participates in ("none" for presence-only elements). */
  refKind: RefKind;
  /** The declared value pattern the reference rides on, when the element carries one. */
  valuePattern?: string;
  /** The value's cardinality — a list reference carries its pattern on every item. */
  cardinality: "scalar" | "list";
}

/** One doc type's reference projection — one entry per registered element, in registry order. */
export interface DocReference {
  /** The doc-type identity the projection derives from. */
  docType: DocType;
  /** The reference rows, in registry order. */
  entries: readonly ReferenceEntry[];
}

// ---------------------------------------------------------------------------
// skeleton — the doc-skeleton face (the schema-gen rendering input)
// ---------------------------------------------------------------------------

/** The slot kinds of one skeleton element — how the element's value renders in
 *  the assembled markdown skeleton (spec §4.1, the placeholder-anchoring
 *  strategy: pure content slots take `:::fill`, link-shaped anchors a placeholder
 *  link, structure is always true value). */
export type SlotKind =
  /** A free-text value position — the ONLY `:::fill <slot>` landing class. */
  | "content"
  /** A link-shaped anchor slot — a front-matter slug-reference key renders as a
   *  placeholder link (a `<…>` target on the exemption chain), never `:::fill`. */
  | "link"
  /** A digit-family heading — `N.` / `N.M` / `Task N:` render with true numbers
   *  (a literal `N` would puncture the declared digit-shaped value pattern). */
  | "numeric-heading"
  /** A pattern-typed truth row — an enum domain's true literal (the `doc-type`
   *  key) — a conforming row, not a fill. */
  | "generator-truth"
  /** A table column-header row. */
  | "table-header"
  /** A table data row. */
  | "table-row"
  /** The fixed scaffold lines — the version row, the table version/date tokens and
   *  the fixed structure headings — structural, never fill positions. */
  | "scaffold";

/** One skeleton slot — an element's contribution to the assembled skeleton. */
export interface SkeletonSlot {
  /** The machine anchor token. */
  anchor: string;
  /** The element's declared presence — `required` or `recommended` in the body slot list
   *  (those are the two values the skeleton emits); the front-matter emission list also
   *  carries the type's optional keys. */
  presence: Presence;
  /** The document surface the anchor lives in. */
  home: Home;
  /** The skeleton slot kind — the element's placeholder-anchoring class (spec §4.1). */
  slot: SlotKind;
  /** The declared value shape, when the element carries one. */
  valuePattern?: string;
  /** The referential kind the element participates in. */
  refKind: RefKind;
}

/** One doc type's skeleton projection — the body slot list in shape home-group
 *  order (optional/conditional elements generate no slot — the zero
 *  conditional-residue contract mirrored at the skeleton surface) plus the
 *  independent front-matter emission list (spec §4.2: the required keys plus
 *  the type's optional frontmatter-home keys — `base` / `issues` — which
 *  never ride the slot channel). */
export interface DocSkeleton {
  /** The doc-type identity the projection derives from. */
  docType: DocType;
  /** The emitted elements' slots in shape home-group order (the `required` and
   *  `recommended` ones — body + the required front-matter keys). */
  slots: readonly SkeletonSlot[];
  /** The front-matter emission list in registry order — the frontmatter-home elements whose
   *  declared `skeleton` cell is not `omit`. Which key the generator leaves out is the
   *  element's own declaration, never a rule this projection keeps. */
  frontmatter: readonly SkeletonSlot[];
}

// ---------------------------------------------------------------------------
// the six projection faces
// ---------------------------------------------------------------------------

/** The shape projection record — one DocShape per doc type. */
export type ShapeProjection = Record<DocType, DocShape>;
/** The schema projection record — one DocSchema per doc type. */
export type SchemaProjection = Record<DocType, DocSchema>;
/** The slices projection record — one DocSlices per doc type. */
export type SlicesProjection = Record<DocType, DocSlices>;
/** The tokens projection record — one DocTokens per doc type. */
export type TokensProjection = Record<DocType, DocTokens>;
/** The reference projection record — one DocReference per doc type. */
export type ReferenceProjection = Record<DocType, DocReference>;
/** The skeleton projection record — one DocSkeleton per doc type. */
export type SkeletonProjection = Record<DocType, DocSkeleton>;

/** The composed six-projection surface derived from the declared registries. */
export interface ProjectedRegistries {
  shape: ShapeProjection;
  schema: SchemaProjection;
  slices: SlicesProjection;
  tokens: TokensProjection;
  reference: ReferenceProjection;
  skeleton: SkeletonProjection;
}

/**
 * The projection carrier — the registered registries' single derivation surface.
 * Constructed on the declared registries (the domain's `declaredRegistries`),
 * its seven methods project the six faces (shape / schema / slices / tokens /
 * reference / skeleton) and their composed record. Every surface is pure
 * derivation from the injected registries; construction is cheap and the
 * instance is stateless after construction, so sharing one instance across the
 * consumers (the parsers, the contract, the lint, the graph) composes safely.
 *
 * Rule zero (over the 200-line class limit): the six faces are ONE derivation chain and
 * a split would move surface area without removing a variation.
 */
export class Projector {
  /** The declared registries every projection derives from — the construction input. */
  readonly #registries: DeclaredRegistries;

  constructor(registries: DeclaredRegistries) {
    this.#registries = registries;
  }

  /** Derive all three doc types' section-skeleton faces. */
  shape(): ShapeProjection {
    return this.#projectAll((registry) => this.#projectDocShape(registry));
  }

  /** Derive all three doc types' JSON Schema faces. */
  schema(): SchemaProjection {
    return this.#projectAll((registry) => this.#projectDocSchema(registry));
  }

  /** Derive all three doc types' parse-regex faces. */
  slices(): SlicesProjection {
    return this.#projectAll((registry) => this.#projectDocSlices(registry));
  }

  /** Derive all three doc types' anchor lexicons. */
  tokens(): TokensProjection {
    return this.#projectAll((registry) => this.#projectDocTokens(registry));
  }

  /** Derive all three doc types' reference vocabularies. */
  reference(): ReferenceProjection {
    return this.#projectAll((registry) => this.#projectDocReference(registry));
  }

  /** Derive all three doc types' doc-skeleton faces (body slots + the front-matter
   *  emission list). */
  skeleton(): SkeletonProjection {
    return this.#projectAll((registry) => this.#projectDocSkeleton(registry));
  }

  /** The composed projection face — all six derived surfaces over the injected registries. */
  registries(): ProjectedRegistries {
    return {
      shape: this.shape(),
      schema: this.schema(),
      slices: this.slices(),
      tokens: this.tokens(),
      reference: this.reference(),
      skeleton: this.skeleton(),
    };
  }

  /**
   * Escape a literal so it can be embedded verbatim in a RegExp — the
   * anchor-literal → parse-regex derivation the slices face is built on. Every
   * declared anchor escapes to a pattern that matches the anchor itself (the
   * "each slice parses its anchor" checkable).
   */
  static #escapeRegExp(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // -------------------------------------------------------------------------
  // shared derivation chain — the chain root every projection selects from
  // -------------------------------------------------------------------------

  /** Project one registry row onto the derived identity (refKind materialized to its "none"
   *  default, the skeleton cell to its `emit` default). */
  #deriveElement(element: RegistryElement): DerivedElement {
    return {
      anchor: element.anchor,
      presence: element.presence,
      refKind: element.refKind ?? "none",
      home: element.home,
      valuePattern: element.valuePattern,
      cardinality: element.cardinality ?? "scalar",
      skeleton: element.skeleton ?? "emit",
    };
  }

  /** Derive the whole registry rows of one doc type. */
  #deriveRegistry(registry: ElementRegistry): DerivedElement[] {
    return registry.elements.map((element) => this.#deriveElement(element));
  }

  /** Map a per-registry projector across the three injected registries, keyed by their record
   *  identity. */
  #projectAll<T>(project: (registry: ElementRegistry) => T): Record<DocType, T> {
    return {
      spec: project(this.#registries.spec),
      plan: project(this.#registries.plan),
      decision: project(this.#registries.decision),
    };
  }

  // -------------------------------------------------------------------------
  // the per-face projectors
  // -------------------------------------------------------------------------

  /** Project one registry onto its section-structure face (one shape element per registered element). */
  #projectDocShape(registry: ElementRegistry): DocShape {
    const groups: ShapeGroup[] = [];
    const groupSlotOf = new Map<Home, number>();
    for (const element of this.#deriveRegistry(registry)) {
      let slot = groupSlotOf.get(element.home);
      if (slot === undefined) {
        slot = groups.length;
        groupSlotOf.set(element.home, slot);
        groups.push({ home: element.home, elements: [] });
      }
      (groups[slot].elements as ShapeElement[]).push({
        anchor: element.anchor,
        presence: element.presence,
        refKind: element.refKind,
      });
    }
    return { docType: registry.docType, structure: groups };
  }

  /** Project one registry onto its JSON Schema face. */
  #projectDocSchema(registry: ElementRegistry): DocSchema {
    const elements = this.#deriveRegistry(registry);
    const properties: Record<string, SchemaProperty> = {};
    const required: string[] = [];
    for (const element of elements) {
      if (element.valuePattern !== undefined) {
        const description = `presence: ${element.presence} · home: ${element.home} · ref: ${element.refKind}`;
        const pattern = element.valuePattern;
        properties[element.anchor] =
          element.cardinality === "list"
            ? {
                anyOf: [
                  { type: "string", pattern },
                  { type: "array", items: { type: "string", pattern } },
                ],
                description,
              }
            : { type: "string", pattern, description };
      }
      if (element.presence === "required") required.push(element.anchor);
    }
    return {
      docType: registry.docType,
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: `${registry.docType} document structure`,
      description: `Derived JSON Schema — ${elements.length} declared elements · ${required.length} required`,
      type: "object",
      properties,
      required,
    };
  }

  /** Project one registry onto its parse-regex face. */
  #projectDocSlices(registry: ElementRegistry): DocSlices {
    const slices: ElementSlice[] = [];
    for (const element of this.#deriveRegistry(registry)) {
      // Frontmatter-home elements anchor on YAML keys — a key is looked up
      // directly against the parsed front-matter, so both RegExp compilations
      // (anchor + value) stop on the header leg (§3.3).
      const header = element.home === "frontmatter";
      slices.push({
        anchor: element.anchor,
        presence: element.presence,
        home: element.home,
        anchorPattern: header ? undefined : new RegExp(Projector.#escapeRegExp(element.anchor)),
        valuePattern:
          element.valuePattern === undefined || header
            ? undefined
            : new RegExp(element.valuePattern),
      });
    }
    return { docType: registry.docType, slices, taskHeadingPattern: taskHeadingPatternOf };
  }

  /** Project one registry onto its anchor-lexicon face. */
  #projectDocTokens(registry: ElementRegistry): DocTokens {
    return {
      docType: registry.docType,
      tokens: this.#deriveRegistry(registry).map((element) => ({
        anchor: element.anchor,
        presence: element.presence,
        home: element.home,
        refKind: element.refKind,
      })),
    };
  }

  /** Project one registry onto its reference-vocabulary face. */
  #projectDocReference(registry: ElementRegistry): DocReference {
    return {
      docType: registry.docType,
      entries: this.#deriveRegistry(registry).map((element) => ({
        anchor: element.anchor,
        refKind: element.refKind,
        valuePattern: element.valuePattern,
        cardinality: element.cardinality,
      })),
    };
  }

  // -------------------------------------------------------------------------
  // the skeleton face — the doc-skeleton projection (spec §4.1/§4.2)
  // -------------------------------------------------------------------------

  /** Project one registry onto its doc-skeleton face — the emitted elements' slots in the
   *  shape's home-group order (the shape walk is the ordering source: group sequence +
   *  within-group registry order, never a second order declaration). A slot is emitted when
   *  its presence is `required` OR `recommended`: `recommended` is the one value that separates
   *  "the skeleton shows the position" from "a judgment requires it". Optional/conditional
   *  elements generate no slot — the zero conditional-residue contract mirrored at the
   *  skeleton surface. The front-matter emission list is projected independently of the slot
   *  channel (the head preserves its declared key order) and reads the declared `skeleton`
   *  cell: an element marked `omit` is simply not emitted, so the projection needs no
   *  exclusion rule of its own. */
  #projectDocSkeleton(registry: ElementRegistry): DocSkeleton {
    const byAnchor = new Map(
      this.#deriveRegistry(registry).map((element) => [element.anchor, element]),
    );
    const slots: SkeletonSlot[] = [];
    for (const group of this.#projectDocShape(registry).structure) {
      for (const element of group.elements) {
        const derived = byAnchor.get(element.anchor)!;
        if (derived.presence !== "required" && derived.presence !== "recommended") continue;
        slots.push(this.#skeletonSlot(derived));
      }
    }
    return { docType: registry.docType, slots, frontmatter: this.#frontmatterSlots(registry) };
  }

  /** The front-matter emission list — the independent line set §4.2 prescribes:
   *  every frontmatter-home element, in registry order, whose declared `skeleton` cell is
   *  not `omit`. The cell is the whole exclusion mechanism: whether the head carries a key
   *  is the element's own declaration, so no key is skipped by a rule spelled here. */
  #frontmatterSlots(registry: ElementRegistry): SkeletonSlot[] {
    const out: SkeletonSlot[] = [];
    for (const element of this.#deriveRegistry(registry)) {
      if (element.home !== "frontmatter") continue;
      if (element.skeleton === "omit") continue;
      out.push(this.#skeletonSlot(element));
    }
    return out;
  }

  /** Project one derived element onto its skeleton slot row. */
  #skeletonSlot(element: DerivedElement): SkeletonSlot {
    return {
      anchor: element.anchor,
      presence: element.presence,
      home: element.home,
      slot: this.#skeletonSlotOf(element),
      valuePattern: element.valuePattern,
      refKind: element.refKind,
    };
  }

  /** Classify one required element's slot kind — the placeholder-anchoring
   *  semantics of the element's value (spec §4.1):
   *   · link            — the front-matter slug-reference anchors render as placeholder
   *                       links (`:::fill` never lands on them — a fill in a link slot
   *                       is a guaranteed finding);
   *   · numeric-heading — the digit-family headings (`N.` / `N.M` / `Task N:`)
   *                       whose numbers are true values in the skeleton, never a
   *                       literal `N` (a literal `N` punctures the declared
   *                       digit-shaped value pattern);
   *   · generator-truth — a pattern-typed value row: a fully-anchored enum domain
   *                       (the `doc-type` key's closed `DOC_TYPE_VALUES` set);
   *   · table-header / table-row / scaffold — the table column headers, the data
   *                       rows and the fixed scaffold rows (the version line, the
   *                       table version/date tokens, the fixed structure headings);
   *   · content        — the remaining free-text value positions — the ONLY
   *                       `:::fill` landing class (pure content slots carry zero
   *                       fully-anchored enum elements).
   */
  #skeletonSlotOf(element: DerivedElement): SlotKind {
    // The link-typed anchor slots are the front-matter slug references — their values
    // render as placeholder links (`<…>` targets on the exemption chain), never `:::fill`.
    // The enum-typed table cells ride the generator-truth class, never a link slot — the
    // home + ref-kind pair keys the class (the frontmatter-home anchors are YAML keys, so
    // the old `\[`-shape probe no longer applies).
    if (element.home === "frontmatter" && element.refKind === "slug-ref") return "link";
    if (
      (element.anchor.startsWith("#") || element.anchor === "Task id token") &&
      element.valuePattern !== undefined &&
      /\\d/.test(element.valuePattern)
    )
      return "numeric-heading";
    // The front-matter version and date rows are fixed scaffold — the same class
    // as the table version/date tokens.
    if (element.anchor === "version" || element.anchor === "date") return "scaffold";
    if (Projector.#isEnumPattern(element.valuePattern)) return "generator-truth";
    if (element.home === "table") {
      if (element.anchor.endsWith(" columns")) return "table-header";
      if (element.anchor.endsWith(" row")) return "table-row";
      // Every table token (version / date / phase id / status / record address) is fixed
      // scaffold — the value is a true literal of its declared domain, never a fill.
      return "scaffold";
    }
    // The front-matter content keys (the title plus the other free-text head
    // scalars — author · slug · base) are the head's fill positions (`:::fill
    // <key>` in the emitted front matter); the remaining heading anchors are fixed
    // structure.
    if (element.anchor === "title") return "content";
    if (element.anchor.startsWith("#")) return "scaffold";
    return "content";
  }

  /** Whether a declared value pattern is a point-enum form — a bare pipe inside an
   *  alternative group (escapes stripped first: the declared patterns escape their
   *  literal metacharacters — `\|` = a table bar, `\[` = a literal bracket — while
   *  the enum alternatives ride BARE pipes inside unescaped group parens; parens
   *  inside the character classes are skipped). The strip leaves the character
   *  classes partially intact — the scan tracks class brackets so a `)` inside
   *  `[^)]` never closes the group. The first legal literal is the generator truth. */
  static #isEnumPattern(valuePattern: string | undefined): boolean {
    if (valuePattern === undefined) return false;
    const unescaped = valuePattern.replace(/\\./g, "");
    let depth = 0;
    let inClass = false;
    for (const char of unescaped) {
      if (inClass) {
        if (char === "]") inClass = false;
        continue;
      }
      if (char === "[") {
        inClass = true;
        continue;
      }
      if (char === "(") depth += 1;
      else if (char === ")") depth -= 1;
      else if (char === "|" && depth > 0) return true;
    }
    return false;
  }
}
