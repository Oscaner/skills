// packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts
// The identity slice's pins: one registry per document type on the three-tier vocabulary, the
// projections derived from the declared tables, the skeleton's slot classification and
// front-matter emission, the three parse faces, the declared `Files` label table, and the
// segment boundaries the slice keeps.

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { RepoPath } from "../../../env/paths/root.ts";
import { strictTranslateOf } from "../../__tests__/strict-translator.ts";
import { FrontMatter } from "../../grammar/frontmatter.ts";
import { MarkdownTree } from "../../grammar/markdown-tree.ts";
import { Documents } from "../../index.ts";
import { type FileClaim, FileDeclarations, type FileVerb } from "../../judging/invariants.ts";
import { SelectorEngine } from "../../judging/selectors.ts";
import { DecisionParser, docTypeParsers, PlanParser, SpecParser } from "../doc-parse.ts";
import { Projector } from "../project.ts";
import {
  declaredRegistries,
  FILE_LABEL_ROWS,
  isLegalSlug,
  PLACEHOLDER_FORMS,
} from "../registry.ts";
import {
  type DeclaredRegistries,
  DOC_TYPE_VALUES,
  type DocType,
  type RegistryElement,
  SHARED_DOC_TARGET_SET,
  SHARED_DOC_TARGET_VALUES,
  TARGET_TYPE_VALUES,
} from "../types.ts";

/** The engine package root — the `src/**` scans' basis. */
const ENGINE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

/** The docs slice root. */
const DOCS_ROOT = path.join(ENGINE_ROOT, "src", "docs");

/** The strict translator fixture — a catalog lookup whose missing key throws. */
const enTranslate = strictTranslateOf("en");

/** A `Documents` facade over a reader that never has a file to read. */
const documents = (): Documents =>
  new Documents({
    readText: (target) => ({ kind: "read-failure", target }),
    today: "2026-01-01",
    textWriter: (target) => ({ kind: "written", target }),
    translate: enTranslate,
  });

/** The typed head of a fixture body. */
const headOf = (head: Record<string, string>): FrontMatter =>
  new FrontMatter(head as Record<string, unknown>);

/** A spec body: the declared sections, one line each. */
const SPEC_BODY = [
  "# Spec",
  "",
  "## Background & root cause",
  "prose",
  "",
  "## Design decisions",
  "prose",
  "",
  "## Acceptance",
  "prose",
  "",
  "## Rejected approaches",
  "prose",
  "",
  "## Constraints",
  "prose",
  "",
  "## Change history",
  "| Version | date | summary | author |",
  "| --- | --- | --- | --- |",
  "| v0.1 | 2026-01-15 | first | author |",
].join("\n");

/** A plan body: the constraint surface and one task block. */
const PLAN_BODY = [
  "# Plan",
  "",
  "## Constraints",
  "- rule one",
  "",
  "### Task 1: the first task",
  "",
  "#### Objective",
  "one sentence",
  "",
  "#### Files",
  "- `a.ts`",
  "",
  "#### DependsOn",
  "none",
].join("\n");

/** A decision body: the four required sections in order. */
const DECISION_BODY = [
  "# Decision",
  "",
  "## Decision",
  "prose",
  "",
  "## Context",
  "prose",
  "",
  "## Rejected approaches",
  "prose",
  "",
  "## Consequences",
  "prose",
].join("\n");

/** A spec body whose Change-history table is SPLIT by an interior blank line — the shape the
 *  repository's own registers are written in — plus a fenced sample that shows the row shape
 *  and is therefore never data. */
const SPLIT_CHANGE_HISTORY = [
  "# Spec",
  "",
  "## Change history",
  "",
  "| Version | date | summary | author |",
  "| --- | --- | --- | --- |",
  "| v0.1 | 2026-01-15 | first | author |",
  "",
  "| v0.2 | 2026-01-16 | second | author |",
  "```",
  "| v9.9 | 2026-01-15 | sample prose | author |",
  "```",
  "| v0.3 | 2026-01-17 | escaped \\| pipe | author |",
].join("\n");

describe("the document identity", () => {
  it("declares the three-tier document vocabulary and the four-value target vocabulary", () => {
    expect([...DOC_TYPE_VALUES]).toEqual(["spec", "plan", "decision"]);
    expect([...TARGET_TYPE_VALUES]).toEqual(["spec", "plan", "wave", "branch"]);
    // The intersection of the two tuples is exactly `spec` · `plan`, asserted by the table
    // the type system keys on the derived intersection.
    expect([...SHARED_DOC_TARGET_VALUES]).toEqual(["spec", "plan"]);
    expect(Object.keys(SHARED_DOC_TARGET_SET).sort()).toEqual(["plan", "spec"]);
  });

  it("declares one registry per document type, and the type set is the one tuple", () => {
    expect(DOC_TYPE_VALUES.map((type) => declaredRegistries[type].docType)).toEqual([
      ...DOC_TYPE_VALUES,
    ]);
    for (const type of DOC_TYPE_VALUES) {
      expect(declaredRegistries[type].elements.length).toBeGreaterThan(0);
    }
    // The key set is the closed set's IMAGE, so a fourth key cannot be written down at all:
    // the arm below is the compiler's. A hand-written interface accepted a stray key in
    // silence, which made "every type has a registry" and "one is missing" look the same.
    // @ts-expect-error — `wave` is a target type, never a document type
    const outside: DeclaredRegistries = { ...declaredRegistries, wave: declaredRegistries.spec };
    expect(Object.keys(outside)).toHaveLength(DOC_TYPE_VALUES.length + 1);
  });

  it("throws on a type the declaration does not carry", () => {
    expect(() => documents().registryOf("nope" as DocType)).toThrow(/unknown document type/);
    expect(documents().registryOf("plan").docType).toBe("plan");
  });

  it("answers the slug domain with a legal value and an escaping one", () => {
    expect(isLegalSlug("2026-01-01-demo-p39-design")).toBe(true);
    expect(isLegalSlug("a.b_c-1")).toBe(true);
    expect(isLegalSlug("../escape")).toBe(false);
    expect(isLegalSlug("..")).toBe(false);
    expect(isLegalSlug("with space")).toBe(false);
    expect(isLegalSlug("")).toBe(false);
  });
});

describe("the registry and the body a parser walks", () => {
  it("reads the declared sections a body carries, and a body that dropped one", () => {
    // The fixture supplies BOTH arms: one body that carries exactly the declared spec sections,
    // and one that dropped a section. The declared list is the registry's own `## ` rows — the
    // parse face answers the declaration, never a second list.
    const declared = declaredRegistries.spec.elements
      .map((element) => element.anchor)
      .filter((anchor) => anchor.startsWith("## "));
    const parsed = new SpecParser("spec").parse(MarkdownTree.parse(SPEC_BODY));
    expect(parsed.sections.map((section) => section.heading)).toEqual(declared);
    const trimmed = SPEC_BODY.replace("## Acceptance\nprose\n\n", "");
    const short = new SpecParser("spec").parse(MarkdownTree.parse(trimmed));
    expect(short.sections.map((section) => section.heading)).not.toEqual(declared);
  });

  it("declares the decision doc-type's head, relation lists and section order", () => {
    const decision = declaredRegistries.decision.elements;
    const anchors = decision.map((element) => element.anchor);
    expect(anchors).toEqual([
      "title",
      "doc-type",
      "date",
      "slug",
      "author",
      "supersedes",
      "related",
      "## Decision",
      "## Context",
      "## Rejected approaches",
      "## Consequences",
      "## Related",
    ]);
    const presenceOf = (anchor: string) =>
      decision.find((element) => element.anchor === anchor)?.presence;
    for (const required of ["title", "doc-type", "date", "slug", "author"]) {
      expect(presenceOf(required), required).toBe("required");
    }
    for (const optional of ["supersedes", "related", "## Related"]) {
      expect(presenceOf(optional), optional).toBe("optional");
    }
    for (const section of [
      "## Decision",
      "## Context",
      "## Rejected approaches",
      "## Consequences",
    ]) {
      expect(presenceOf(section), section).toBe("required");
    }
    // A landed decision is frozen: no version key and no change register.
    expect(anchors).not.toContain("version");
    expect(anchors).not.toContain("## Change history");
    for (const listKey of ["supersedes", "related"]) {
      const element = decision.find((candidate) => candidate.anchor === listKey);
      expect(element?.cardinality, listKey).toBe("list");
      expect(element?.refKind, listKey).toBe("slug-ref");
    }
  });

  it("declares a required driven-by list on the spec and no program reference anywhere", () => {
    const drivenBy = declaredRegistries.spec.elements.find(
      (element) => element.anchor === "driven-by",
    );
    expect(drivenBy?.presence).toBe("required");
    expect(drivenBy?.cardinality).toBe("list");
    expect(drivenBy?.refKind).toBe("slug-ref");
    for (const type of DOC_TYPE_VALUES) {
      const anchors = declaredRegistries[type].elements.map((element) => element.anchor);
      expect(anchors, type).not.toContain("program");
    }
  });

  it("emits the alternative surface into the spec recommended and the decision required", () => {
    const projector = new Projector(declaredRegistries);
    const slotsOf = (type: DocType): readonly string[] =>
      projector.skeleton()[type].slots.map((slot) => slot.anchor);
    expect(slotsOf("spec")).toContain("## Rejected approaches");
    expect(slotsOf("decision")).toContain("## Rejected approaches");
    // The plan owns no such surface at all — one declared surface, one never declared.
    expect(slotsOf("plan")).not.toContain("## Rejected approaches");
    const elementOf = (type: DocType, anchor: string) =>
      declaredRegistries[type].elements.find((element) => element.anchor === anchor);
    expect(elementOf("spec", "## Rejected approaches")?.presence).toBe("recommended");
    expect(elementOf("decision", "## Rejected approaches")?.presence).toBe("required");
  });
});

describe("the retired face surface", () => {
  /** The names the retirement takes: the face table with its two declarations, the five prose
   *  walk names, the two retired shape rules and their two pattern tables. Each name carries
   *  its own read — a substring read would let `ProseLine` stand guard over `ProseLines` and
   *  `ProseLineRecord`, and `DocFace` over `DocFaceEntry`. */
  const RETIRED_NAMES: readonly string[] = [
    "DOC_FACES",
    "FaceMap",
    "DocFace",
    "DocFaceEntry",
    "FaceRow",
    "HEADING_ANCHOR",
    "ProseLine",
    "ProseLineRecord",
    "ProseLines",
    "ProseWalk",
    "ProseFace",
    "LineCoordinateInvariant",
    "LiveArithmeticInvariant",
    "LINE_COORDINATES",
    "LIVE_ARITHMETIC",
  ];

  for (const name of RETIRED_NAMES) {
    it(`carries no ${name} in the production source`, () => {
      expect(new Scan().filesMatching(Scan.wholeWord(name)), name).toEqual([]);
    });
  }

  it("carries no member-form `gaps` of the retired prose face or face table", () => {
    // The BARE word stays alive in prose, so this arm reads the member shape with its owner
    // named: the two static `gaps` collectors the retirement took, one per class.
    expect(new Scan().filesMatching(/(?:ProseFace\.gaps|FaceMap\.gaps)(?![A-Za-z0-9_$])/)).toEqual(
      [],
    );
  });
});

describe("the retired locale path", () => {
  /** The names the locale retirement takes. Every needle is assembled from its parts, and that
   *  is load-bearing rather than cosmetic: the retirement's own zero-read covers `src` for
   *  these spellings, so a literal here would print the very hit it forbids. */
  const RETIRED_LOCALE_NAMES: readonly string[] = [
    ["Trans", "lator"].join(""),
    ["Localized", "Word"].join(""),
    ["Row", "Source"].join(""),
    ["Canonical", "Document"].join(""),
    ["locale", "Rows"].join(""),
    ["canonical", "ize"].join(""),
  ];

  for (const name of RETIRED_LOCALE_NAMES) {
    it(`carries no ${name} in the production source`, () => {
      expect(new Scan().filesMatching(Scan.wholeWord(name)), name).toEqual([]);
    });
  }
});

describe("the six projections", () => {
  const projector = new Projector(declaredRegistries);

  it("derives every face for every document type", () => {
    for (const type of DOC_TYPE_VALUES) {
      expect(projector.shape()[type].structure.length).toBeGreaterThan(0);
      expect(projector.schema()[type].required.length).toBeGreaterThan(0);
      expect(projector.slices()[type].slices.length).toBe(declaredRegistries[type].elements.length);
      expect(projector.tokens()[type].tokens.length).toBe(declaredRegistries[type].elements.length);
      expect(projector.reference()[type].entries.length).toBe(
        declaredRegistries[type].elements.length,
      );
      expect(projector.skeleton()[type].slots.length).toBeGreaterThan(0);
      expect(projector.skeleton()[type].frontmatter.length).toBeGreaterThan(0);
    }
    // The task-block heading pattern is a property of the PLAN document, read off its own
    // slice table rather than re-declared by a renderer.
    expect(projector.slices().plan.taskHeadingPattern()).toBeInstanceOf(RegExp);
    expect(projector.slices().decision.taskHeadingPattern()).toBeUndefined();
  });

  it("declares a list key's schema and reference shape as a list of strings", () => {
    const listKeys: readonly (readonly [DocType, string])[] = [
      ["decision", "supersedes"],
      ["decision", "related"],
      ["spec", "driven-by"],
    ];
    for (const [type, key] of listKeys) {
      const property = projector.schema()[type].properties[key];
      expect(property !== undefined && "anyOf" in property, `${type}.${key} schema`).toBe(true);
      if (property === undefined || !("anyOf" in property)) continue;
      const [scalar, list] = property.anyOf;
      expect(scalar.type).toBe("string");
      expect(list.type).toBe("array");
      expect(list.items).toEqual({ type: "string", pattern: scalar.pattern });
      const entry = projector
        .reference()
        [type].entries.find((candidate) => candidate.anchor === key);
      expect(entry?.cardinality, `${type}.${key} reference`).toBe("list");
    }
    const slug = projector.schema().decision.properties.slug;
    expect(slug !== undefined && !("anyOf" in slug)).toBe(true);
  });

  it("derives the projection from the table — a doctored row moves it", () => {
    const base = projector.schema().plan.required;
    const doctored: DeclaredRegistries = {
      ...declaredRegistries,
      plan: {
        docType: "plan",
        elements: declaredRegistries.plan.elements.filter(
          (element) => element.anchor !== "## Constraints",
        ),
      },
    };
    const moved = new Projector(doctored).schema().plan.required;
    expect(base).toContain("## Constraints");
    expect(moved).not.toContain("## Constraints");
    expect(moved.length).toBe(base.length - 1);
  });
});

// ---------------------------------------------------------------------------
// the skeleton's slot classification — the declared cells, not a key list of its own
// ---------------------------------------------------------------------------

/** One registry whose one element carries a doctored cell set — the declaration the slot class
 *  must answer to. */
const registryWith = (
  type: DocType,
  anchor: string,
  cells: Partial<RegistryElement>,
): DeclaredRegistries => ({
  ...declaredRegistries,
  [type]: {
    docType: type,
    elements: declaredRegistries[type].elements.map((element) =>
      element.anchor === anchor ? { ...element, ...cells } : element,
    ),
  },
});

/** Whether one emitted head line's VALUE is a declared placeholder form — the value half read as
 *  the bytes the generator wrote (`':::fill <key>'` on a content slot, `<d-slug>` on a link
 *  slot). */
const carriesPlaceholderForm = (line: string): boolean => {
  const value = line
    .slice(line.indexOf(":") + 1)
    .trim()
    .replace(/^'|'$/g, "");
  return PLACEHOLDER_FORMS.some((row) => row.pattern.test(value));
};

describe("the skeleton's slot classification", () => {
  /** One head key's projected slot class under the given registries. */
  const headSlotOf = (registries: DeclaredRegistries, type: DocType, anchor: string) =>
    new Projector(registries).skeleton()[type].frontmatter.find((slot) => slot.anchor === anchor)
      ?.slot;

  it("classifies a head key from its declared cells", () => {
    expect(headSlotOf(declaredRegistries, "spec", "driven-by")).toBe("link");
    // The ref-kind cell owns the class: the same key stops being a link slot.
    expect(
      headSlotOf(registryWith("spec", "driven-by", { refKind: "none" }), "spec", "driven-by"),
    ).toBe("content");
    // The value-shape cell owns it too: a closed enum domain is a generator truth, never a fill.
    expect(
      headSlotOf(registryWith("spec", "title", { valuePattern: "^(?:yes|no)$" }), "spec", "title"),
    ).toBe("generator-truth");
  });

  it("leaves the head channel when the home cell moves — and the class follows it", () => {
    const moved = new Projector(registryWith("spec", "driven-by", { home: "table" })).skeleton()
      .spec;
    expect(moved.frontmatter.map((slot) => slot.anchor)).not.toContain("driven-by");
    // The body channel now carries the key, classed as the fixed scaffold a table token is.
    expect(moved.slots.find((slot) => slot.anchor === "driven-by")?.slot).toBe("scaffold");
  });

  it("carries a holder form on the link and content classes alone", () => {
    // The generator writes `:::fill <key>` on a content slot and a `<…>` scalar on a link slot,
    // and a true literal on every other class — so the exemption's two classes are read off the
    // emitted bytes, never off a second list beside the declaration.
    const projector = new Projector(declaredRegistries);
    for (const type of DOC_TYPE_VALUES) {
      const block = frontmatterBlockOf(documents().skeletonOf(type));
      const holders = block
        .filter((line) => carriesPlaceholderForm(line))
        .map((line) => line.slice(0, line.indexOf(":")));
      const exempt = projector
        .skeleton()
        [type].frontmatter.filter((slot) => slot.slot === "link" || slot.slot === "content")
        .map((slot) => slot.anchor);
      expect(holders).toEqual(exempt);
    }
  });
});

/** One column-line declaration: the table element, the document type declaring it, and the
 *  header line its value shape spells. */
interface ColumnLine {
  readonly docType: DocType;
  readonly element: RegistryElement;
  readonly header: string;
}

/** The line a value shape spells when that shape is ONE literal header row: its two anchors
 *  dropped and each punctuation escape restored to the character it stands for. Null when the
 *  shape carries regex SYNTAX — a quantifier, an alternation, a class escape (`\s` · `\d`) or a
 *  character class: those shapes judge a value, not a header row. */
const headerLineOf = (valuePattern: string): string | null => {
  if (!valuePattern.startsWith("^") || !valuePattern.endsWith("$")) return null;
  const body = valuePattern.slice(1, -1);
  let line = "";
  for (let index = 0; index < body.length; index += 1) {
    const character = body[index] as string;
    if (character === "\\") {
      const escaped = body[index + 1];
      if (escaped === undefined || /[A-Za-z0-9]/.test(escaped)) return null;
      line += escaped;
      index += 1;
      continue;
    }
    if (/[.*+?()[\]{}|^$]/.test(character)) return null;
    line += character;
  }
  return line;
};

/** The roster of column-line declarations, DERIVED from the registries: every `table` element
 *  whose value shape is one literal header line. A table that declares its header joins this
 *  arm by being declared — no name is listed here, so the arm cannot fall behind the registry. */
const columnLines = (): readonly ColumnLine[] =>
  DOC_TYPE_VALUES.flatMap((docType) =>
    declaredRegistries[docType].elements.flatMap((element) => {
      const header = element.valuePattern === undefined ? null : headerLineOf(element.valuePattern);
      if (element.selector.walk !== "table" || header === null) return [];
      return [{ docType, element, header }];
    }),
  );

/** The section heading a column locator scopes itself to, read off the registry's OWN heading
 *  element: the parent location's match must be a declared section of that document type, so a
 *  fixture cannot invent one and the two declarations cannot drift apart unnoticed. Null for a
 *  root-scoped table, which needs no section to sit under. */
const sectionLineOf = (line: ColumnLine): string | null => {
  const { from } = line.element.selector;
  if (from === "root") return null;
  const section = declaredRegistries[line.docType].elements.find(
    (candidate) =>
      candidate.home === "section" &&
      candidate.selector.walk === "heading" &&
      candidate.selector.match === from.match,
  );
  if (section === undefined) {
    throw new Error(
      `${line.element.anchor}: its section is not a declared ${line.docType} heading`,
    );
  }
  return section.anchor;
};

/** A conforming body for one declaration: the section it scopes itself to (when it has one),
 *  the header line its value shape spells, and the delimiter row GFM needs for the run to BE a
 *  table at all. */
const fixtureOf = (line: ColumnLine): string => {
  const cells = line.header.slice(1, -1).split("|").length;
  const delimiter = `| ${Array.from({ length: cells }, () => "---").join(" | ")} |`;
  const section = sectionLineOf(line);
  return [...(section === null ? [] : [section, ""]), line.header, delimiter].join("\n");
};

/** The declaration-named roster: every `… columns` element. The two halves — the shape-derived
 *  roster and the name-derived one — must name the same set, so a declaration whose header line
 *  the reconstruction stopped reading reds here instead of shrinking the arm below silently. */
const columnNamedElements = (): readonly string[] =>
  DOC_TYPE_VALUES.flatMap((docType) =>
    declaredRegistries[docType].elements
      .filter((element) => element.anchor.endsWith(" columns"))
      .map((element) => `${docType}/${element.anchor}`),
  );

describe("the column-line locatability arm", () => {
  it("locates every declared header line's own table, on a fixture built from declarations", () => {
    const roster = columnLines();
    expect(roster.map((line) => `${line.docType}/${line.element.anchor}`)).toEqual(
      columnNamedElements(),
    );
    for (const line of roster) {
      const located = new SelectorEngine(MarkdownTree.parse(fixtureOf(line))).occurrences(
        line.element.selector,
      );
      // Exactly one row: the header the declaration spells. A selector literal that drifted from
      // it locates zero candidates — the silent state this arm exists to turn into a red.
      expect(
        located.map((node) => node.text),
        `${line.docType}/${line.element.anchor}`,
      ).toEqual([line.header]);
    }
  });
});

/** A `Documents` over ONE fabricated document — the world answers the one coordinate it was
 *  handed, so a generated skeleton can be judged as a document without a filesystem. */
const documentsWithDoc = (target: RepoPath, content: string): Documents =>
  new Documents({
    readText: (read) =>
      read === target
        ? { kind: "text", target: read, value: content }
        : { kind: "read-failure", target: read },
    today: "2026-01-01",
    textWriter: (written) => ({ kind: "written", target: written }),
    translate: enTranslate,
    world: {
      documents: () => [],
      read: (read) => (read === target ? content : null),
      exists: (read) => read === target,
      list: () => [],
      roots: () => ({
        decisions: "docs/kairos/decisions" as RepoPath,
        specs: "docs/kairos/specs" as RepoPath,
        plans: "docs/kairos/plans" as RepoPath,
      }),
      complete: () => true,
    },
  });

/** One skeleton's front-matter block — the lines between the delimiting fences. */
const frontmatterBlockOf = (bytes: string): readonly string[] => {
  const lines = bytes.split("\n");
  return lines.slice(1, lines.indexOf("---", 1));
};

/** The three front-matter blocks as the generator emitted them BEFORE the version key left —
 *  the pre-change bytes, frozen so the comparison below is a byte pair and not a reading of
 *  the code under test. The version line is the ONE line the pair removes; a decision carries
 *  no version line at all. */
const OLD_FRONTMATTER: Readonly<Record<DocType, readonly string[]>> = {
  spec: [
    "title: ':::fill title'",
    "doc-type: spec",
    "version: v0.1",
    "date: 2026-01-01",
    "slug: ':::fill slug'",
    "author: ':::fill author'",
    "driven-by: <d-slug>",
    "issues: ':::fill issues'",
  ],
  plan: [
    "title: ':::fill title'",
    "doc-type: plan",
    "version: v0.1",
    "date: 2026-01-01",
    "slug: ':::fill slug'",
    "base: ':::fill base'",
  ],
  decision: [
    "title: ':::fill title'",
    "doc-type: decision",
    "date: 2026-01-01",
    "slug: ':::fill slug'",
    "author: ':::fill author'",
    "supersedes: <d-slug>",
    "related: <d-slug>",
  ],
};

/** The version line the pre-change head carried. */
const VERSION_LINE = "version: v0.1";

describe("the skeleton's front-matter emission", () => {
  /** One registry whose version element declares the given skeleton cell. */
  const registryWithVersionCell = (cell: "emit" | "omit"): DeclaredRegistries => ({
    ...declaredRegistries,
    spec: {
      docType: "spec",
      elements: declaredRegistries.spec.elements.map((element) =>
        element.anchor === "version" ? { ...element, skeleton: cell } : element,
      ),
    },
  });

  it("declares the skip on the element, and nowhere else", () => {
    for (const type of DOC_TYPE_VALUES) {
      const skipped = declaredRegistries[type].elements
        .filter((element) => element.skeleton !== undefined)
        .map((element) => ({ anchor: element.anchor, skeleton: element.skeleton }));
      if (type === "decision") {
        expect(skipped).toEqual([]);
        continue;
      }
      expect(skipped).toEqual([{ anchor: "version", skeleton: "omit" }]);
      // The head key is no longer required: an existing key stays legal, a new document owes
      // it nothing (its version lives in the history table).
      expect(
        declaredRegistries[type].elements.find((row) => row.anchor === "version")?.presence,
      ).toBe("optional");
    }
  });

  it("reads the cell through the derived chain, not from the declared row", () => {
    // The pair: the declared cell omits the slot, and the SAME projection over a registry
    // whose element says `emit` puts it back — so the end-to-end answer is the cell's.
    expect(new Projector(declaredRegistries).skeleton().spec.frontmatter).not.toContainEqual(
      expect.objectContaining({ anchor: "version" }),
    );
    expect(
      new Projector(registryWithVersionCell("emit")).skeleton().spec.frontmatter,
    ).toContainEqual(expect.objectContaining({ anchor: "version" }));
  });

  it("leaves exactly the version line out of every family's front-matter block", () => {
    for (const type of DOC_TYPE_VALUES) {
      const block = frontmatterBlockOf(documents().skeletonOf(type));
      expect(block).toEqual(OLD_FRONTMATTER[type].filter((line) => line !== VERSION_LINE));
      expect(block.some((line) => line.startsWith("version:"))).toBe(false);
    }
  });

  it("generates documents that pass presence, with a non-empty version cell", () => {
    for (const type of DOC_TYPE_VALUES) {
      const target = `docs/kairos/skeletons/${type}.md` as RepoPath;
      const content = documents().skeletonOf(type);
      const findings = documentsWithDoc(target, content).judge({
        docKey: type,
        path: target,
        content,
      });
      expect(findings.map((finding) => finding.kind)).not.toContain("presence");
      if (type === "decision") {
        // A landed decision is frozen: the skeleton carries no change register.
        expect(content).not.toContain("## Change history");
        expect(content).not.toContain("| v0.1 |");
        continue;
      }
      // The version's home is the register's newest row — the head key is gone, the row is
      // there, and that row is what the board's version cell reads.
      expect(content).toContain(`| v0.1 | 2026-01-01 | :::fill summary | :::fill author |`);
    }
  });
});

describe("the json face", () => {
  it("answers the same bytes twice, and refuses a target as a value", () => {
    const first = documents().projectOf("spec", undefined);
    const second = documents().projectOf("spec", undefined);
    expect(first.kind).toBe("projection");
    expect(first).toEqual(second);
    if (first.kind !== "projection") throw new Error("unreachable");
    expect(first.text.endsWith("\n")).toBe(true);
    expect(JSON.parse(first.text).title).toBe("spec document structure");
    expect(documents().projectOf("spec", "docs/x.md" as RepoPath)).toEqual({
      kind: "extra-target",
      target: "docs/x.md",
    });
  });
});

describe("the parse faces", () => {
  it("extracts the plan's task blocks and their dependency lines", () => {
    const parsed = new PlanParser("plan").parse(MarkdownTree.parse(PLAN_BODY));
    expect(parsed.taskBlocks.map((block) => block.id)).toEqual([1]);
    expect(parsed.chain).toEqual({ docType: "plan" });
  });

  it("extracts the spec's prose sections and its change register", () => {
    const parsed = new SpecParser("spec").parse(
      MarkdownTree.parse(SPEC_BODY),
      headOf({ title: "Fixture spec" }),
    );
    expect(parsed.docType).toBe("spec");
    expect(parsed.title).toBe("Fixture spec");
    expect(parsed.chain).toEqual({ docType: "spec" });
    expect(parsed.tables["Change history"].rows).toEqual([
      ["v0.1", "2026-01-15", "first", "author"],
    ]);
  });

  it("extracts the decision's four sections and carries no change-register slot", () => {
    const parsed = new DecisionParser("decision").parse(
      MarkdownTree.parse(DECISION_BODY),
      headOf({ title: "Fixture decision" }),
    );
    const declared = declaredRegistries.decision.elements
      .map((element) => element.anchor)
      .filter((anchor) => anchor.startsWith("## ") && anchor !== "## Related");
    expect(parsed.sections.map((section) => section.heading)).toEqual(declared);
    expect(parsed.chain).toEqual({ docType: "decision" });
    expect(Object.keys(parsed).sort()).toEqual(["chain", "docType", "head", "sections", "title"]);
  });

  it("reads a section table split by an interior blank line as ONE record", () => {
    // mdast reports no table node for a run a blank line detaches (it carries no
    // delimiter row), so the run would be dropped silently; the section span is the
    // read's boundary and its rows are read off the line face instead.
    const parsed = new SpecParser("spec").parse(MarkdownTree.parse(SPLIT_CHANGE_HISTORY));
    expect(parsed.tables["Change history"].headerRow).toEqual([
      "Version",
      "date",
      "summary",
      "author",
    ]);
    expect(parsed.tables["Change history"].rows).toEqual([
      ["v0.1", "2026-01-15", "first", "author"],
      // The fenced sample between the runs is prose, not a row.
      ["v0.2", "2026-01-16", "second", "author"],
      ["v0.3", "2026-01-17", "escaped | pipe", "author"],
    ]);
  });

  it("composes the three parsers by the one document-type tuple", () => {
    expect(Object.keys(docTypeParsers).sort()).toEqual([...DOC_TYPE_VALUES].sort());
    for (const type of DOC_TYPE_VALUES) {
      expect(docTypeParsers[type].registry.docType).toBe(type);
    }
  });
});

// ---------------------------------------------------------------------------
// the declared word tables
// ---------------------------------------------------------------------------

describe("the declared Files label table", () => {
  /** The verb column's expected rows — a literal record the compiler keeps exhaustive: a verb
   *  added to `FileVerb` leaves a cell missing here and a verb removed leaves an excess one.
   *  `other` is the bucket, never a row — it is read off an unregistered spelling below. */
  const VERB_ROWS: Readonly<Record<Exclude<FileVerb, "other">, string>> = {
    create: "create",
    modify: "modify",
    test: "test",
    delete: "delete",
  };

  /** The claim column's expected rows — the LITERAL half of `FileClaim`, five cells. The
   *  `outside` variant is not a cell: `Record`'s key domain holds no object, so the domain
   *  excludes it. */
  const CLAIM_ROWS: Readonly<Record<Exclude<FileClaim, { kind: "outside" }>, readonly string[]>> = {
    create: ["create", "add"],
    modify: ["modify", "modified"],
    test: ["test"],
    delete: ["delete"],
    none: ["other"],
  };

  it("gives every spelling one row — no two rows claim one spelling", () => {
    const spellings = FILE_LABEL_ROWS.map((row) => row.spelling);
    expect(new Set(spellings).size).toBe(spellings.length);
  });

  it("reads every row's spelling back on the consumer of its own column", () => {
    for (const row of FILE_LABEL_ROWS) {
      if (row.verb !== undefined) expect(FileDeclarations.verbOf(row.spelling)).toBe(row.verb);
      expect(FileDeclarations.claimOf(row.spelling), row.spelling).toEqual(row.claim);
      // A label reaches the reader with its colon; one trailing colon is peeled before lookup.
      expect(FileDeclarations.claimOf(`${row.spelling}:`), row.spelling).toEqual(row.claim);
    }
    expect(FileDeclarations.claimOf("never-declared")).toEqual({
      kind: "outside",
      word: "never-declared",
    });
  });

  it("covers the verb face exactly — the bucket is read off an unregistered spelling", () => {
    const declared = FILE_LABEL_ROWS.filter((row) => row.verb !== undefined);
    expect(declared.map((row) => row.spelling).sort()).toEqual(Object.values(VERB_ROWS).sort());
    for (const [verb, spelling] of Object.entries(VERB_ROWS) as [FileVerb, string][]) {
      expect(FileDeclarations.verbOf(spelling), spelling).toBe(verb);
    }
    // `other` is the fallback, not a fifth row: no row declares it as its verb.
    expect(FILE_LABEL_ROWS.filter((row) => row.verb === "other")).toEqual([]);
    expect(FileDeclarations.verbOf("never-declared")).toBe("other");
    expect(FileDeclarations.verbOf("other")).toBe("other");
  });

  it("covers the claim face exactly — five cells, the bucket reached by normalization", () => {
    const expected = new Map<string, string>();
    for (const [claim, spellings] of Object.entries(CLAIM_ROWS)) {
      for (const spelling of spellings) {
        expect(expected.has(spelling), spelling).toBe(false);
        expected.set(spelling, claim);
      }
    }
    const declared = new Map(FILE_LABEL_ROWS.map((row) => [row.spelling, row.claim]));
    expect([...declared.keys()].sort()).toEqual([...expected.keys()].sort());
    for (const [spelling, claim] of expected) {
      expect(declared.get(spelling), spelling).toBe(claim);
      expect(FileDeclarations.claimOf(spelling), spelling).toEqual(claim);
      // `Other` is not a second row: the reader lowercases the comparison word first.
      expect(FileDeclarations.claimOf(spelling.toUpperCase()), spelling).toEqual(claim);
    }
    expect(FILE_LABEL_ROWS.every((row) => typeof row.claim === "string")).toBe(true);
  });

  it("declares judgment rows, never recognition rows — no row carries a locale column", () => {
    for (const row of FILE_LABEL_ROWS) {
      expect(Object.keys(row)).not.toContain("en");
    }
  });
});

describe("the retired doc-type spelling", () => {
  it("has one home — declared-type.ts alone names the retired spellings under docs/", () => {
    // The document-type side keeps the retired spellings in ONE table, so a refusal renderer
    // reads that table instead of spelling an old word a second time. The scan is scoped to
    // the docs slice: the consumer faces name the retiring words until their own migration
    // lands, while the identity vocabulary's table stays the one home.
    for (const word of ["single-spec", "standalone-spec", "charter", "phase-spec"]) {
      const underDocs = new Scan().filesUsing(word).filter((file) => file.startsWith("docs/"));
      expect(underDocs, word).toEqual(["docs/identity/declared-type.ts"]);
    }
  });
});

describe("the segment boundary", () => {
  it("imports nothing from `judging/` — the parse faces extract, they do not judge", () => {
    expect(SpecifierScan.docs("identity", "judging").reaches()).toEqual([]);
  });

  it("carries no `docs/` module that reads `surface/` — the judgment slice is not a consumer", () => {
    // The boundary exclusion of the declared word tables' contract: the judgment data lives in
    // `docs/`, and the only allowed direction is `surface/` → `docs/`.
    expect(SpecifierScan.src(["docs"], ["surface"]).reaches()).toEqual([]);
  });

  it("sees a real `src` edge, so the zero above is measured rather than assumed", () => {
    // The reader this arm needs resolves each end from `src`. A reader that resolved both ends
    // under `docs/` would hold at zero on a non-existent `src/docs/surface` and be blind to the
    // violation it is named for. The docs slice's own entry imports `env/` (its path roots), so
    // that allowed edge is what proves this read sees edges at all.
    expect(SpecifierScan.src(["docs"], ["env"]).reaches().length).toBeGreaterThan(0);
  });
});

/** The `src/**` scan: which non-test modules mention one identifier. */
class Scan {
  /** The `src`-relative paths whose non-test text mentions the needle — a SUBSTRING read. */
  filesUsing(needle: string): string[] {
    return this.#collect((text) => text.includes(needle));
  }

  /** The `src`-relative paths whose non-test text matches the pattern. */
  filesMatching(pattern: RegExp): string[] {
    return this.#collect((text) => pattern.test(text));
  }

  /** Every `src`-relative non-test path whose text the predicate accepts. */
  #collect(matches: (text: string) => boolean): string[] {
    const root = path.join(ENGINE_ROOT, "src");
    const found: string[] = [];
    Scan.#walk(root, root, matches, found);
    return found.sort();
  }

  /** The whole-word reading of one identifier — `ProseLine` never matches `ProseLines` or
   *  `ProseLineRecord`, and `FaceRow` never matches the unrelated `FaceRows`. */
  static wholeWord(name: string): RegExp {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?<![A-Za-z0-9_$])${escaped}(?![A-Za-z0-9_$])`);
  }

  /** Collect a directory's non-test TypeScript files, or test one file. */
  static #walk(
    target: string,
    root: string,
    matches: (text: string) => boolean,
    found: string[],
  ): void {
    const stats = statSync(target);
    if (stats.isDirectory()) {
      for (const entry of readdirSync(target, { withFileTypes: true })) {
        if (entry.isDirectory() && entry.name === "__tests__") continue;
        Scan.#walk(path.join(target, entry.name), root, matches, found);
      }
      return;
    }
    if (!target.endsWith(".ts")) return;
    if (matches(readFileSync(target, "utf8"))) found.push(path.relative(root, target));
  }
}

/** The import-face scan: the specifiers of one module subtree that land in another. */
class SpecifierScan {
  readonly #from: string;
  readonly #to: string;

  constructor(from: string, to: string) {
    this.#from = from;
    this.#to = to;
  }

  /** Two subtrees of the docs slice — both ends under `DOCS_ROOT`. */
  static docs(from: string, to: string): SpecifierScan {
    return new SpecifierScan(path.join(DOCS_ROOT, from), path.join(DOCS_ROOT, to));
  }

  /** Two subtrees of `src` — each end resolved from `ENGINE_ROOT/src`. */
  static src(from: readonly string[], to: readonly string[]): SpecifierScan {
    return new SpecifierScan(
      path.join(ENGINE_ROOT, "src", ...from),
      path.join(ENGINE_ROOT, "src", ...to),
    );
  }

  /** One row per offending edge — `<file> -> <specifier>`, nothing when no module of `from`
   *  reaches `to`. */
  reaches(): string[] {
    const offences: string[] = [];
    for (const file of SpecifierScan.#files(this.#from)) {
      for (const specifier of SpecifierScan.#specifiersIn(readFileSync(file, "utf8"))) {
        if (!specifier.startsWith(".")) continue;
        const resolved = path.resolve(path.dirname(file), specifier);
        if (resolved === this.#to || resolved.startsWith(`${this.#to}${path.sep}`)) {
          offences.push(`${path.relative(ENGINE_ROOT, file)} -> ${specifier}`);
        }
      }
    }
    return offences;
  }

  /** Every non-test TypeScript file under one directory. */
  static #files(directory: string): string[] {
    const found: string[] = [];
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const child = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "__tests__") found.push(...SpecifierScan.#files(child));
        continue;
      }
      if (entry.name.endsWith(".ts")) found.push(child);
    }
    return found;
  }

  /** The module specifiers a file's text carries. */
  static #specifiersIn(text: string): readonly string[] {
    const found: string[] = [];
    for (const match of text.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
      const specifier = match[1];
      if (specifier !== undefined) found.push(specifier);
    }
    return found;
  }
}
