// packages/cdd-engine/src/docs/identity/doc-parse.ts
// The three parse faces: one class per document type, each extracting structure into a
// typed record and deciding nothing.
//
//   spec         → the prose section surface and the shared change register;
//   plan         → the `### Task N:` blocks and their reserved fields, plus the shared
//                  change register;
//   decision     → the lightest face: the head and the prose sections, with no change
//                  register at all (a landed decision is frozen).
//
// WHICH heading is a section, which line is a table row and which anchor a value belongs
// to all come from the declared registry (its anchors and value shapes) and from the
// projection's slice table — never from a hand-written grammar per document type. The
// classes therefore hold data and text reads only: a parse extracts, it never judges, and
// the judgments live in `docs/judging/**` (which this module does not import).
//
// `DocSyntaxError` is the parse face's own rejection: a structural break of a document's
// OWN grammar carries the anchored field, the message and the fix, so the judgment face
// materializes a finding from it without re-deriving any of the three from a string. The
// class is DECLARED in `grammar/doc-syntax.ts` — the grammar layer is its thrower — and
// re-exported here, so the parse face and the public surface keep one home for it.

import type { FrontMatter } from "../grammar/frontmatter.ts";
import type { MarkdownTree } from "../grammar/markdown-tree.ts";
import { TaskBlocks } from "../grammar/task-blocks.ts";
import type { TaskBlock } from "../grammar/types.ts";
import { type DocSlices, type ElementSlice, Projector } from "./project.ts";
import { declaredRegistries } from "./registry.ts";
import type { DocType, ElementLocation, ElementRegistry } from "./types.ts";

/** The projection carrier — one projector over the declared registries, shared by the
 *  three parsers (each binds its own document type's slice face). */
const projector = new Projector(declaredRegistries);

/** One markdown heading block — a heading line and the lines up to the next heading. */
export interface HeadingBlock {
  /** The heading line verbatim, leading `#`s included. */
  readonly heading: string;
  /** The heading's markdown rank. */
  readonly rank: number;
  /** The block's body lines (excluding the heading line). */
  readonly body: readonly string[];
}

/** One `##`-ranked section of the document. */
export interface SectionBlock {
  /** The section's heading line verbatim. */
  readonly heading: string;
  /** The section's body lines (up to the next `##`-ranked heading). */
  readonly lines: readonly string[];
}

/** A markdown table parsed from a section: the column header plus its data rows. */
export interface ParsedTable {
  /** The table's section heading line. */
  readonly heading: string;
  /** The column-header row, when present. */
  readonly headerRow: readonly string[] | null;
  /** The data rows. */
  readonly rows: readonly (readonly string[])[];
}

/** The cross-doc chain root a document carries — extracted and LEFT as an interface.
 *  Every resolution judgment (does the slug exist, is the version in the lineage)
 *  belongs to the judging face, never to a parse. */
export interface ChainRoot {
  /** The document type of the chain root's own document. */
  readonly docType: DocType;
}

/** The spec parse record — the head and the prose section surface. */
export interface SpecParsed {
  readonly docType: "spec";
  readonly head: FrontMatter | null;
  readonly title: string;
  readonly sections: readonly SectionBlock[];
  readonly tables: { readonly "Change history": ParsedTable };
  readonly chain: ChainRoot;
}

/** The plan parse record — the head, the task blocks and the change register. */
export interface PlanParsed {
  readonly docType: "plan";
  readonly head: FrontMatter | null;
  readonly title: string;
  readonly sections: readonly SectionBlock[];
  /** The `### Task N:` blocks in document order. */
  readonly taskBlocks: readonly TaskBlock[];
  /** The shared change register. */
  readonly tables: { readonly "Change history": ParsedTable };
  readonly chain: ChainRoot;
}

/** The decision parse record — the head and the prose sections: a frozen decision carries
 *  no change register and no numbered outline. */
export interface DecisionParsed {
  readonly docType: "decision";
  readonly head: FrontMatter | null;
  readonly title: string;
  readonly sections: readonly SectionBlock[];
  readonly chain: ChainRoot;
}

/** The parsed-document union — one record per document type. */
export type ParsedDoc = SpecParsed | PlanParsed | DecisionParsed;

/** The parse face's rejection, re-exported from its one home (`grammar/doc-syntax.ts`). */
export { DocSyntaxError } from "../grammar/doc-syntax.ts";

/**
 * DocParser — the shared parse base. Invariant: every locating decision comes from the
 * injected registry and its projected slices, and the class answers structure only — it
 * has no validate / audit / detect member.
 */
export abstract class DocParser<P extends ParsedDoc> {
  /** The document type the parser binds. */
  readonly key: DocType;
  /** The declared registry of this document type. */
  readonly registry: ElementRegistry;
  /** The derived slice face of this document type — the locating patterns. */
  readonly slices: DocSlices;

  /** The parser's own record discriminant. */
  abstract readonly docTypeName: DocType;

  readonly #slicesByAnchor: ReadonlyMap<string, ElementSlice>;

  constructor(key: DocType) {
    this.key = key;
    this.registry = declaredRegistries[key];
    this.slices = projector.slices()[key];
    this.#slicesByAnchor = new Map(this.slices.slices.map((slice) => [slice.anchor, slice]));
  }

  /** The pure structural parse over one already-built tree and its typed head. Nothing
   *  is decided here: the invariants read these records and judge them. */
  abstract parse(tree: MarkdownTree, head?: FrontMatter | null): P;

  /** The registered `##` sections in document order — the registry's declared heading
   *  elements decide WHICH rank-2 heading is a section, so an undeclared prose heading
   *  is not one and a declared conditional heading is. */
  protected sectionsOf(tree: MarkdownTree): SectionBlock[] {
    const out: SectionBlock[] = [];
    for (const section of tree.sections()) {
      if (!DocParser.headingClaimed(this.registry, section.text, [])) continue;
      out.push({ heading: section.text, lines: section.lines });
    }
    return out;
  }

  /** The `### Task N:` blocks in document order — the ONE block-structure parse face, so
   *  the graph, the brief and the judgments all read the same records. The `plan` scope is
   *  the plan's own: this parse is the only one that owns the reserved-section grammar, so
   *  the judgment's `doc-syntax` refusal reaches a plan and no other document type. */
  protected taskBlocksOf(tree: MarkdownTree): readonly TaskBlock[] {
    return TaskBlocks.of(tree, "plan").blocks();
  }

  /** The parsed table of one declared table section (empty when the section or its table
   *  is absent) — the ONE table-section read every document type with a register exposes. A
   *  section's table may be split by interior blank lines (the repository's own inventories
   *  are): the grammar's `tables()` already recovers each run a blank line detaches as a
   *  headerless record, so its first headed table and those headerless continuation runs
   *  read as ONE record here, while a separately-headed table stays its own read and is
   *  never blended in. */
  protected tableSection(tree: MarkdownTree, anchor: string): ParsedTable {
    for (const section of tree.sections()) {
      if (!DocParser.headingClaimed(this.registry, section.text, [])) continue;
      if (!this.#sectionConforms(section.text, anchor)) continue;
      const end = section.line + section.lines.length;
      const tables = tree.document
        .tables()
        .filter((table) => table.from > section.line && table.from <= end);
      const base = tables.find((table) => table.header !== null) ?? tables[0];
      if (base === undefined) return { heading: section.text, headerRow: null, rows: [] };
      const rows = [
        ...base.body,
        ...tables
          .filter((table) => table !== base && table.header === null)
          .flatMap((table) => table.body),
      ].sort((left, right) => left.from - right.from);
      return {
        heading: section.text,
        headerRow: base.header === null ? null : [...base.header.cells],
        rows: rows.map((row) => [...row.cells]),
      };
    }
    return { heading: "", headerRow: null, rows: [] };
  }

  /** The slice of one registered anchor — the locating pattern's single lookup. */
  protected sliceOf(anchor: string): ElementSlice | undefined {
    return this.#slicesByAnchor.get(anchor);
  }

  /** The declared value shape of one anchor, when it declares one. */
  protected valuePatternOf(anchor: string): RegExp | undefined {
    return this.sliceOf(anchor)?.valuePattern;
  }

  /** Whether a heading line conforms to a declared anchor's value shape. */
  #sectionConforms(heading: string, anchor: string): boolean {
    const pattern = this.valuePatternOf(anchor);
    if (pattern !== undefined) return pattern.test(heading);
    return heading.startsWith(anchor);
  }

  /** Whether a declared heading location of one registry has CLAIMED a heading — the ONE
   *  answer to "is this structure part of a declared section", so the parse face and the rule
   *  that judges an undeclared heading cannot answer differently. It answers a DISJUNCTION:
   *  either the heading itself, or one of its ancestors, is accepted by a `walk: "heading"`
   *  location of the given registry. Acceptance takes two facts at once — the location's
   *  `match` accepts the node's text (`headingMatches`), AND the node's ancestor chain reaches
   *  the location's `from` scope (`from: "root"` is satisfied by every chain, so the rank-2
   *  read `sectionsOf` makes is unchanged). A location whose `match` is wider than its `from`
   *  (`## Constraints`'s `/^### /` sub-heading) therefore claims nothing outside its section.
   *
   *  The registry is a PARAMETER, never a module constant: the judgment's caller passes the
   *  judged document type's registry, and a fixture passes a set it built — the answer follows
   *  the set it was given. `ancestors` is the heading's ancestor chain, outermost first. */
  static headingClaimed(
    registry: ElementRegistry,
    heading: string,
    ancestors: readonly string[],
  ): boolean {
    const chain = [...ancestors, heading];
    return chain.some((node, index) =>
      DocParser.#acceptedAt(registry, node, chain.slice(0, index)),
    );
  }

  /** Whether one node of the chain is accepted by a declared heading location. */
  static #acceptedAt(
    registry: ElementRegistry,
    heading: string,
    ancestors: readonly string[],
  ): boolean {
    return registry.elements.some((element) => {
      const location = element.selector;
      if (location.walk !== "heading") return false;
      if (!DocParser.headingMatches(location, heading)) return false;
      return DocParser.#reachesScope(location.from, ancestors);
    });
  }

  /** Whether an ancestor chain reaches a location's `from` scope. */
  static #reachesScope(scope: "root" | ElementLocation, ancestors: readonly string[]): boolean {
    if (scope === "root") return true;
    return ancestors.some((ancestor) => DocParser.headingMatches(scope, ancestor));
  }

  /** The heading match face: a literal accepts itself and its prefixes, a pattern is
   *  tested as-is. */
  protected static headingMatches(location: ElementLocation, heading: string): boolean {
    const match = location.match;
    if (match === undefined) return true;
    if (match instanceof RegExp) return match.test(heading);
    return heading === match || heading.startsWith(match);
  }
}

/**
 * SpecParser — the prose section surface and the shared change register. It carries no
 * `### N.` outline, so its chain root is the degraded (linkless) face.
 */
export class SpecParser extends DocParser<SpecParsed> {
  readonly docTypeName = "spec" as const;

  parse(tree: MarkdownTree, head: FrontMatter | null = null): SpecParsed {
    return {
      docType: "spec",
      head,
      title: head?.title ?? "",
      sections: this.sectionsOf(tree),
      tables: { "Change history": this.tableSection(tree, "## Change history") },
      chain: { docType: "spec" },
    };
  }
}

/**
 * PlanParser — the head, the `### Task N:` blocks and the shared change register. A plan
 * carries no chain key of its own: its ownership chain is the identity document sharing
 * its `slug:` (zero second declaration).
 */
export class PlanParser extends DocParser<PlanParsed> {
  readonly docTypeName = "plan" as const;

  parse(tree: MarkdownTree, head: FrontMatter | null = null): PlanParsed {
    return {
      docType: "plan",
      head,
      title: head?.title ?? "",
      sections: this.sectionsOf(tree),
      taskBlocks: this.taskBlocksOf(tree),
      tables: { "Change history": this.tableSection(tree, "## Change history") },
      chain: { docType: "plan" },
    };
  }
}

/**
 * DecisionParser — the lightest face: the head and the four prose sections. A decision
 * carries no change register (it is frozen on landing) and no numbered outline.
 */
export class DecisionParser extends DocParser<DecisionParsed> {
  readonly docTypeName = "decision" as const;

  parse(tree: MarkdownTree, head: FrontMatter | null = null): DecisionParsed {
    return {
      docType: "decision",
      head,
      title: head?.title ?? "",
      sections: this.sectionsOf(tree),
      chain: { docType: "decision" },
    };
  }
}

/** The composed parsers by document type — the ONE dispatch table of the parse face. */
export const docTypeParsers: Record<DocType, DocParser<ParsedDoc>> = {
  spec: new SpecParser("spec"),
  plan: new PlanParser("plan"),
  decision: new DecisionParser("decision"),
};
