// packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts
// The identity segment's pins:
//   · four document types, each with its own registry; an unknown type throws; the slug
//     domain answers both a legal value and an escaping one;
//   · the retired face surface — the face table, its declarations and the prose walk — is
//     read to zero, one whole-word read per name, so a retired export cannot come back;
//   · all six projections derive from the registry — a doctored registry row moves the
//     projection it feeds;
//   · the json face answers the same bytes twice, and refuses a target as a declared
//     value (never a throw, never a rendered schema);
//   · `identity/` imports nothing from `judging/` — the parse faces extract, they do not
//     judge;
//   · the recognition layer is table-driven: an edited row set changes what is
//     recognized (zero hard-coded branches);
//   · the `SKILL.md` anatomy contract is one declaration, readable as data;
//   · the four parse faces extract what the grammar holds (a task block, a design group,
//     a phase row) and nothing more — including the rows a blank line detaches from
//     their table, which mdast reports as no table node at all;
//   · each column-sequence constant the judging face's table-shape arm judges a header by
//     equals the columns its declaration spells — the constant is a reader of the
//     declaration, never a second home for the column order;
//   · every table element whose value shape is one literal header line LOCATES that table on a
//     clean fixture — the roster is derived from the registries, so a table that declares a
//     header joins the arm without an edit here;
//   · the phase spec's conditional header row publishes the header its declaration spells and
//     never the retired spelling — a conditional element that stops matching goes silent, so a
//     rename applied to both declaration sites would otherwise shrink the row unnoticed;
//   · the two declared word tables answer their consumers column by column: a spelling is unique
//     to one row, every row reads back the value its own column declares, and each column's
//     member set is the engine's own closed type — a literal record the compiler keeps
//     exhaustive, never a hand-copied list and never a read of this repository's prose;
//   · the three exclusions hold — the rows are not recognition rows (no alias table, no
//     `canonicalize` rewrite of prose), and no `docs/` module imports `surface/`.

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { RepoPath } from "../../../env/paths/root.ts";
import { FrontMatter } from "../../grammar/frontmatter.ts";
import { MarkdownTree } from "../../grammar/markdown-tree.ts";
import { Documents } from "../../index.ts";
import type { FileClaim, FileVerb } from "../../judging/invariants.ts";
import {
  DECISION_INDEX_COLUMNS,
  DependencyClauses,
  FileDeclarations,
  PHASE_INVENTORY_COLUMNS,
} from "../../judging/invariants.ts";
import { SelectorEngine } from "../../judging/selectors.ts";
import {
  CharterParser,
  type DesignGroup,
  docTypeParsers,
  PhaseSpecParser,
  PlanParser,
  SingleSpecParser,
} from "../doc-parse.ts";
import { Projector } from "../project.ts";
import {
  DEPENDENCY_CLASSES,
  DEPENDENCY_HEADS,
  declaredRegistries,
  FILE_LABEL_ROWS,
  isLegalSlug,
  PLACEHOLDER_FORMS,
} from "../registry.ts";
import { SKILL_ANATOMY } from "../skill-anatomy.ts";
import { RowSource, Translator } from "../translate.ts";
import {
  type DeclaredRegistries,
  DOC_TYPE_VALUES,
  type DocType,
  type RegistryElement,
} from "../types.ts";

/** The engine package root — the `src/**` scans' basis. */
const ENGINE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

/** The docs slice root. */
const DOCS_ROOT = path.join(ENGINE_ROOT, "src", "docs");

/** A `Documents` facade over a reader that never has a file to read. */
const documents = (): Documents =>
  new Documents({
    readText: (target) => ({ kind: "read-failure", target }),
    today: "2026-01-01",
    textWriter: (target) => ({ kind: "written", target }),
  });

/** The typed head of a fixture body. */
const headOf = (head: Record<string, string>): FrontMatter =>
  new FrontMatter(head as Record<string, unknown>);

/** A single-spec body: the five declared sections, one line each. */
const SINGLE_SPEC_BODY = [
  "# Single spec",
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

/** A phase-spec body: the design double layer and the acceptance surface. */
const PHASE_SPEC_BODY = [
  "# Phase spec",
  "",
  "## Design",
  "",
  "### 1. The first layer",
  "",
  "#### 1.1 The first item",
  "",
  "## Acceptance criteria",
  "- it passes",
].join("\n");

/** A charter body: the charter scope and the phase inventory table. */
const CHARTER_BODY = [
  "# Charter",
  "",
  "## Document scope",
  "prose",
  "",
  "## Phase inventory",
  "| Phase | Design spec | Implementation plan | Record | Dependency |",
  "| --- | --- | --- | --- | --- |",
  "| P1 | [spec](docs/kairos/specs/p1.md) | [plan](docs/kairos/plans/p1.md) | [record](docs/kairos/records/p1.md) | none |",
  "",
  "## Change history",
  "| Version | date | summary | author |",
  "| --- | --- | --- | --- |",
].join("\n");

/** A charter body whose inventories are SPLIT by an interior blank line — the shape the
 *  repository's own Phase / Issue inventories are written in, plus a fenced sample that
 *  shows the row shape and is therefore never data. */
const SPLIT_CHARTER_BODY = [
  "# Charter",
  "",
  "## Issue inventory",
  "| Phase | Issue (ref) | Title summary |",
  "| --- | --- | --- |",
  "| P1 | none | first |",
  "",
  "| P2 | none | second |",
  "```",
  "| P9 | none | sample prose |",
  "```",
  "| P3 | none | escaped \\| pipe |",
  "",
  "## Phase inventory",
  "| Phase | Design spec | Implementation plan | Dependency |",
  "| --- | --- | --- | --- |",
  "| P1 | [spec](docs/kairos/specs/p1.md) | [plan](docs/kairos/plans/p1.md) | none |",
  "",
  "| P2 | [spec](docs/kairos/specs/p2.md) | [plan](docs/kairos/plans/p2.md) | P1 |",
].join("\n");

describe("the document identity", () => {
  it("declares one registry per document type, and the type set is the one tuple", () => {
    expect(DOC_TYPE_VALUES.map((type) => declaredRegistries[type].docType)).toEqual([
      ...DOC_TYPE_VALUES,
    ]);
    for (const type of DOC_TYPE_VALUES) {
      expect(declaredRegistries[type].elements.length).toBeGreaterThan(0);
    }
    // The key set is the closed set's IMAGE, so a sixth key cannot be written down at all:
    // the arm below is the compiler's. A hand-written interface accepted a stray key in
    // silence, which made "every type has a registry" and "one is missing" look the same.
    // @ts-expect-error — `wave` is a target type, never a document type
    const outside: DeclaredRegistries = { ...declaredRegistries, wave: declaredRegistries.charter };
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
    // The fixture supplies BOTH arms: one body that carries exactly the declared single-spec
    // sections, and one that dropped a section. The declared list is the registry's own `## `
    // rows — the parse face answers the declaration, never a second list.
    const declared = declaredRegistries["single-spec"].elements
      .map((element) => element.anchor)
      .filter((anchor) => anchor.startsWith("## "));
    const parsed = new SingleSpecParser("single-spec").parse(MarkdownTree.parse(SINGLE_SPEC_BODY));
    expect(parsed.sections.map((section) => section.heading)).toEqual(declared);
    const trimmed = SINGLE_SPEC_BODY.replace("## Acceptance\nprose\n\n", "");
    const short = new SingleSpecParser("single-spec").parse(MarkdownTree.parse(trimmed));
    expect(short.sections.map((section) => section.heading)).not.toEqual(declared);
  });

  it("emits the alternative surface into the two prose faces and into neither ledger", () => {
    const projector = new Projector(declaredRegistries);
    const slotsOf = (type: DocType): readonly string[] =>
      projector.skeleton()[type].slots.map((slot) => slot.anchor);
    for (const type of ["phase-spec", "single-spec"] as const) {
      expect(slotsOf(type)).toContain("## Rejected approaches");
    }
    // The charter's rejected approaches moved into the decision records, and the plan owns no
    // such surface at all — one retired declaration, one never-declared one.
    expect(slotsOf("charter")).not.toContain("## Rejected approaches");
    expect(slotsOf("plan")).not.toContain("## Rejected approaches");
    // The emitted slot is the declared `recommended` cell, not a `required` reclassification.
    const slot = projector
      .skeleton()
      ["phase-spec"].slots.find((candidate) => candidate.anchor === "## Rejected approaches");
    expect(slot?.presence).toBe("recommended");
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
    // The BARE word stays alive in prose (`completion.ts`'s "DIFFERENT gaps", `invariants.ts`'s
    // "face gaps"), so this arm reads the member shape with its owner named: the two static
    // `gaps` collectors the retirement took, one per class. The private-member spelling is
    // deliberately NOT read — no member of that spelling ever stood on this tree (a log search
    // for it answers only the deletion commit), so reading it would ban a name rather than
    // guard a retired shape, and would fire on the first unrelated private member to take it.
    expect(new Scan().filesMatching(/(?:ProseFace\.gaps|FaceMap\.gaps)(?![A-Za-z0-9_$])/)).toEqual(
      [],
    );
  });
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
    expect(projector.slices().charter.taskHeadingPattern()).toBeUndefined();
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
 *  the bytes the generator wrote (`':::fill <key>'` on a content slot, `<charter-slug>` on a link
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
    expect(headSlotOf(declaredRegistries, "phase-spec", "program")).toBe("link");
    // The ref-kind cell owns the class: the same key stops being a link slot.
    expect(
      headSlotOf(
        registryWith("phase-spec", "program", { refKind: "none" }),
        "phase-spec",
        "program",
      ),
    ).toBe("content");
    // The value-shape cell owns it too: a closed enum domain is a generator truth, never a fill.
    expect(
      headSlotOf(
        registryWith("phase-spec", "title", { valuePattern: "^(?:yes|no)$" }),
        "phase-spec",
        "title",
      ),
    ).toBe("generator-truth");
  });

  it("leaves the head channel when the home cell moves — and the class follows it", () => {
    const moved = new Projector(
      registryWith("phase-spec", "program", { home: "table" }),
    ).skeleton()["phase-spec"];
    expect(moved.frontmatter.map((slot) => slot.anchor)).not.toContain("program");
    // The body channel now carries the key, classed as the fixed scaffold a table token is.
    expect(moved.slots.find((slot) => slot.anchor === "program")?.slot).toBe("scaffold");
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

/** The charter registry row of one anchor — the declaration face under test. */
const charterElement = (anchor: string) =>
  declaredRegistries.charter.elements.find((element) => element.anchor === anchor);

/** One element's declared value shape, compiled — the shape a cell's raw text is judged on. */
const shapeOf = (anchor: string): RegExp => {
  const element = charterElement(anchor);
  if (element?.valuePattern === undefined) throw new Error(`no declared shape for ${anchor}`);
  return new RegExp(element.valuePattern);
};

/** One element's selector match, when the declaration carries one. */
const matchOf = (anchor: string): RegExp => {
  const match = charterElement(anchor)?.selector.match;
  if (!(match instanceof RegExp)) throw new Error(`no pattern selector on ${anchor}`);
  return match;
};

/** The cell sequence a column-line declaration spells: the literal header it anchors, split on
 *  the ESCAPED pipes the source form writes it with. */
const columnsOf = (anchor: string): string[] => {
  const segments = shapeOf(anchor).source.split("\\|");
  // `^\| a \| b \|$` — the first and the last segment are the two anchors together with the
  // table's outer pipes, never a cell.
  return segments.slice(1, -1).map((cell) => cell.trim());
};

/** The Phase-inventory column header of the index-based charter — joined from the declared
 *  sequence, so the header has no literal copy here to drift from it. */
const PHASE_HEADER = `| ${PHASE_INVENTORY_COLUMNS.join(" | ")} |`;

/** The decision index's column header, joined from its own declared sequence — the same
 *  construction as `PHASE_HEADER`, one table over. */
const DECISION_HEADER = `| ${DECISION_INDEX_COLUMNS.join(" | ")} |`;

describe("the index-based charter's declarations", () => {
  it("retires the graph surface and the charter's rejected-approaches section", () => {
    for (const retired of [
      "## Dependency graph",
      "Hard edge",
      "Soft edge",
      "Graph legend",
      "## Rejected approaches",
    ]) {
      expect(charterElement(retired)).toBeUndefined();
    }
    // The legacy facet survives: it is what a charter written before the index still carries,
    // and its face row needs the element to keep resolving the old heading's role.
    expect(charterElement("### 设计决策留存")?.presence).toBe("optional");
  });

  it("declares the index right after the charter, recommended rather than required", () => {
    const index = charterElement("## Decision index");
    expect(index?.home).toBe("section");
    expect(index?.presence).toBe("recommended");
    expect(shapeOf("## Decision index").test("## Decision index")).toBe(true);
    // The slot's POSITION is itself a judgment: section order reads the registry sequence.
    const sections = declaredRegistries.charter.elements
      .filter((element) => element.anchor.startsWith("## "))
      .map((element) => element.anchor);
    expect(sections.indexOf("## Decision index")).toBe(sections.indexOf("## Program charter") + 1);
  });

  it("declares the two record cells as whole-cell links, locatable while blank", () => {
    for (const anchor of ["Decision link cell", "Phase record cell"]) {
      expect(charterElement(anchor)?.refKind).toBe("markdown-link");
      const shape = shapeOf(anchor);
      expect(shape.test("[D1](docs/kairos/records/d1.md)")).toBe(true);
      // The pair: a cell that merely CONTAINS a link is outside the declared shape, and so is
      // the blank cell the record requirement has to catch.
      expect(shape.test("见 [D1](docs/kairos/records/d1.md)")).toBe(false);
      expect(shape.test("")).toBe(false);
      // A value-shaped selector would filter the illegal value out BEFORE the shape ran, so
      // the locator must be value-independent and must reach the empty cell.
      expect(matchOf(anchor).test("")).toBe(true);
    }
  });

  it("declares the status cell as an anchored three-word closure", () => {
    const shape = shapeOf("Status cell");
    for (const word of ["accepted", "superseded", "deprecated"])
      expect(shape.test(word)).toBe(true);
    // Suffixed and blank values are the two arms the anchored pattern is there for.
    expect(shape.test("accepted（旧）")).toBe(false);
    expect(shape.test("")).toBe(false);
    expect(matchOf("Status cell").test("")).toBe(true);
  });

  it("keeps the dependency cell's pattern a locator and the header the spec's literal", () => {
    expect(shapeOf("Dependency cell").source).toBe("^.+$");
    expect(shapeOf("Dependency cell").test("")).toBe(false);
    // The width pin: `^.+$` reaches the blank cell only because the locator carries no value
    // shape. Narrow the locator to the value and the declaration above becomes dead — the
    // blank cell is filtered out before the shape runs, and no arm below ever fires.
    expect(matchOf("Dependency cell").test("")).toBe(true);
    expect(shapeOf("Phase inventory columns").test(PHASE_HEADER)).toBe(true);
    // Both declaration sites carry the header — the value shape and the row selector — so a
    // header edited in one place only cannot leave a locator that finds nothing.
    expect(matchOf("Phase inventory columns").test(PHASE_HEADER)).toBe(true);
  });

  it("binds both column-sequence constants to the columns their declarations spell", () => {
    // Each declared column line has two readers: the registry (its value shape and its row
    // selector, bound to each other just above) and the constant the judging face's
    // `TableShape` arm judges a table's rows and header by. This equality is what makes the
    // constant a READER of the declaration rather than a second home for the column order:
    // rename a column on either side and the arm refuses a header the declaration accepts, so
    // the drift reds here instead of shipping as an enforced order nothing declares.
    expect(columnsOf("Decision index columns")).toEqual([...DECISION_INDEX_COLUMNS]);
    expect(columnsOf("Phase inventory columns")).toEqual([...PHASE_INVENTORY_COLUMNS]);
  });

  it("pins the index table's header line at both declaration sites, from its column constant", () => {
    // The index table's `Loc.table` selector and its value shape are two declarations of one
    // header line. Nothing read the SELECTOR until this pin: a rename inside the selector's
    // literal left `pnpm -C packages/cdd-engine exec vitest run src/docs` green while the new
    // charter's `Decision index columns` located zero candidates and the `domain` face judged
    // nothing on that table — silence, not a red.
    expect(shapeOf("Decision index columns").test(DECISION_HEADER)).toBe(true);
    expect(matchOf("Decision index columns").test(DECISION_HEADER)).toBe(true);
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

/** The phase spec's conditional header row. Its presence is `conditional`, so a header the
 *  declaration no longer spells resolves to ZERO candidates and the presence invariant neither
 *  reds nor greens — it stops judging that row. This is the one declaration whose published
 *  header a type-word rename can move without any arm noticing: the roster above compares two
 *  declaration sites against each other, so a rename applied to BOTH stays green. */
const DEVIATIONS_ANCHOR = "Deviations columns";

describe("the conditional header row's presence predicate", () => {
  const phaseSpecElement = (): RegistryElement => {
    const element = declaredRegistries["phase-spec"].elements.find(
      (candidate) => candidate.anchor === DEVIATIONS_ANCHOR,
    );
    if (element === undefined) throw new Error(`phase-spec declares no ${DEVIATIONS_ANCHOR}`);
    return element;
  };

  it("publishes the declared header verbatim", () => {
    const published = new Projector(declaredRegistries).schema()["phase-spec"].properties;
    const declared = phaseSpecElement();
    // The `schema get phase-spec` bytes ARE the declaration — a second copy of the header in the
    // projection would be the site that drifts silently.
    expect(published[DEVIATIONS_ANCHOR]?.pattern).toBe(declared.valuePattern);
    // The reason this pin exists: a conditional row is silent when it stops matching, so a
    // stale spelling would ship as "no such element" instead of as a finding.
    expect(declared.presence).toBe("conditional");
  });

  it("locates the header it spells, so a renamed header cannot shrink the row to silence", () => {
    const declared = phaseSpecElement();
    const header = headerLineOf(declared.valuePattern ?? "");
    if (header === null) throw new Error(`${DEVIATIONS_ANCHOR} no longer spells a header line`);
    const predicate = declared.selector.match;
    if (!(predicate instanceof RegExp)) {
      throw new Error(`${DEVIATIONS_ANCHOR} carries no pattern selector`);
    }
    expect(declared.selector.walk).toBe("table");
    expect(predicate.test(header)).toBe(true);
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
    world: {
      documents: () => [],
      read: (read) => (read === target ? content : null),
      exists: (read) => read === target,
      list: () => [],
      roots: () => ({
        charters: "docs/kairos/charters" as RepoPath,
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

/** The four front-matter blocks as the generator emitted them BEFORE the version key left —
 *  the pre-change bytes, frozen so the comparison below is a byte pair and not a reading of
 *  the code under test. The version line is the ONE line the pair removes. */
const OLD_FRONTMATTER: Readonly<Record<DocType, readonly string[]>> = {
  charter: [
    "title: ':::fill title'",
    "doc-type: charter",
    "version: v0.1",
    "date: 2026-01-01",
    "slug: ':::fill slug'",
    "author: ':::fill author'",
  ],
  plan: [
    "title: ':::fill title'",
    "doc-type: plan",
    "version: v0.1",
    "date: 2026-01-01",
    "slug: ':::fill slug'",
    "base: ':::fill base'",
  ],
  "phase-spec": [
    "title: ':::fill title'",
    "doc-type: phase-spec",
    "version: v0.1",
    "date: 2026-01-01",
    "slug: ':::fill slug'",
    "program: <charter-slug>",
    "author: ':::fill author'",
  ],
  "single-spec": [
    "title: ':::fill title'",
    "doc-type: single-spec",
    "version: v0.1",
    "date: 2026-01-01",
    "slug: ':::fill slug'",
    "author: ':::fill author'",
    "issues: ':::fill issues'",
  ],
};

/** The version line the pre-change head carried. */
const VERSION_LINE = "version: v0.1";

describe("the skeleton's front-matter emission", () => {
  /** One registry whose version element declares the given skeleton cell. */
  const registryWithVersionCell = (cell: "emit" | "omit"): DeclaredRegistries => ({
    ...declaredRegistries,
    charter: {
      docType: "charter",
      elements: declaredRegistries.charter.elements.map((element) =>
        element.anchor === "version" ? { ...element, skeleton: cell } : element,
      ),
    },
  });

  it("declares the skip on the element, and nowhere else", () => {
    for (const type of DOC_TYPE_VALUES) {
      const skipped = declaredRegistries[type].elements
        .filter((element) => element.skeleton !== undefined)
        .map((element) => ({ anchor: element.anchor, skeleton: element.skeleton }));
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
    expect(new Projector(declaredRegistries).skeleton().charter.frontmatter).not.toContainEqual(
      expect.objectContaining({ anchor: "version" }),
    );
    expect(
      new Projector(registryWithVersionCell("emit")).skeleton().charter.frontmatter,
    ).toContainEqual(expect.objectContaining({ anchor: "version" }));
  });

  it("leaves exactly one line out of every family's front-matter block", () => {
    for (const type of DOC_TYPE_VALUES) {
      const block = frontmatterBlockOf(documents().skeletonOf(type));
      expect(block).toEqual(OLD_FRONTMATTER[type].filter((line) => line !== VERSION_LINE));
      // The removed line is the whole difference: every other byte is unchanged, and the
      // version key is the only front-matter key the head lost.
      expect(block.some((line) => line.startsWith("version:"))).toBe(false);
      expect(OLD_FRONTMATTER[type].length - block.length).toBe(1);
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
      // The version's home is the register's newest row — the head key is gone, the row is
      // there, and that row is what the board's version cell reads.
      expect(content).toContain(`| v0.1 | 2026-01-01 | :::fill summary | :::fill author |`);
    }
  });
});

describe("the json face", () => {
  it("answers the same bytes twice, and refuses a target as a value", () => {
    const first = documents().projectOf("phase-spec", undefined);
    const second = documents().projectOf("phase-spec", undefined);
    expect(first.kind).toBe("projection");
    expect(first).toEqual(second);
    if (first.kind !== "projection") throw new Error("unreachable");
    expect(first.text.endsWith("\n")).toBe(true);
    expect(JSON.parse(first.text).title).toBe("phase-spec document structure");
    expect(documents().projectOf("phase-spec", "docs/x.md" as RepoPath)).toEqual({
      kind: "extra-target",
      target: "docs/x.md",
    });
  });
});

describe("the parse faces", () => {
  it("extracts the plan's task blocks and their dependency lines", () => {
    const parsed = new PlanParser("plan").parse(MarkdownTree.parse(PLAN_BODY));
    expect(parsed.taskBlocks.map((block) => block.id)).toEqual([1]);
    expect(parsed.chain).toEqual({ docType: "plan", programLink: null, phases: [] });
  });

  it("extracts the phase-spec's design double layer and the head's chain anchors", () => {
    const parser = new PhaseSpecParser("phase-spec");
    const parsed = parser.parse(
      MarkdownTree.parse(PHASE_SPEC_BODY),
      headOf({ program: "p-program", "parent-version": "v0.1" }),
    );
    expect(parsed.design).toEqual<DesignGroup[]>([
      {
        number: "1",
        heading: "The first layer",
        items: [{ number: "1.1", heading: "The first item" }],
      },
    ]);
    expect(parsed.chain.programLink).toEqual({ target: "p-program" });
    // The retired `parent-version` key on that head is read by NOTHING: the chain the phase
    // parser answers carries the reference and the two empty halves, and no token slot at all.
    expect(Object.keys(parsed.chain).sort()).toEqual(["docType", "phases", "programLink"]);
  });

  it("extracts the charter's phase rows into the chain's anchor set", () => {
    const parsed = new CharterParser("charter").parse(MarkdownTree.parse(CHARTER_BODY));
    expect(parsed.chain.phases).toEqual([
      {
        id: "P1",
        designCell: "[spec](docs/kairos/specs/p1.md)",
        planCell: "[plan](docs/kairos/plans/p1.md)",
        // The record address is read by header NAME, like the two document cells.
        recordCell: "[record](docs/kairos/records/p1.md)",
        dependencyCell: "none",
      },
    ]);
  });

  it("reads a section table split by an interior blank line as ONE record", () => {
    // mdast reports no table node for a run a blank line detaches (it carries no
    // delimiter row), so the run would be dropped silently; the section span is the
    // read's boundary and its rows are read off the line face instead.
    const parsed = new CharterParser("charter").parse(MarkdownTree.parse(SPLIT_CHARTER_BODY));
    expect(parsed.tables["Issue inventory"].headerRow).toEqual([
      "Phase",
      "Issue (ref)",
      "Title summary",
    ]);
    expect(parsed.tables["Issue inventory"].rows).toEqual([
      ["P1", "none", "first"],
      // The fenced sample between the runs is prose, not a row.
      ["P2", "none", "second"],
      ["P3", "none", "escaped | pipe"],
    ]);
    // The chain's anchor set is read through the same record — a split inventory still
    // answers every phase, not only the rows above the blank line.
    expect(parsed.chain.phases.map((phase) => phase.id)).toEqual(["P1", "P2"]);
  });

  it("composes the four parsers by the one document-type tuple", () => {
    expect(Object.keys(docTypeParsers).sort()).toEqual([...DOC_TYPE_VALUES].sort());
    for (const type of DOC_TYPE_VALUES) {
      expect(docTypeParsers[type].registry.docType).toBe(type);
    }
  });
});

describe("the recognition layer", () => {
  it("recognizes through its injected rows and changes when the rows change", () => {
    const rows = [
      { en: "## Design", zh: "## 设计" },
      { en: "## Constraints", zh: "## 约束" },
    ];
    const translator = new Translator(rows);
    expect(translator.canonicalize("## 设计")).toBe("## Design");
    expect(translator.canonicalize("## 约束与边界")).toBe("## Constraints与边界");
    expect(translator.canonicalize("## Design")).toBe("## Design");
    // A rewritten table recognizes a different alias — no branch knows the words.
    const rewritten = new Translator([{ en: "## 约束", zh: "## 边界" }]);
    expect(rewritten.canonicalize("## 边界")).toBe("## 约束");
    expect(rewritten.canonicalize("## 设计")).toBe("## 设计");
    expect(translator.localize("## Design", "zh")).toBe("## 设计");
    expect(translator.localize("## Design", "en")).toBe("## Design");
    expect(translator.localize("## Design", "ja")).toBeNull();
    expect(translator.localize("never declared", "en")).toBeNull();
  });
});

describe("the anatomy contract", () => {
  it("declares the section allowlist as readable data, in one place", () => {
    const registry = SKILL_ANATOMY.sectionRegistry;
    const declared = [...registry.public, ...registry.conditional].sort();
    expect(declared).toEqual(Object.keys(registry.sections).sort());
    for (const [key, row] of Object.entries(registry.sections)) {
      expect(row.heading.startsWith("## ")).toBe(true);
      expect(`${key}`.length).toBeGreaterThan(0);
    }
    expect(SKILL_ANATOMY.digraph.sectionHeading).toBe(
      SKILL_ANATOMY.sectionRegistry.sections.flowDigraph.heading,
    );
    // One declaration in `src/**`: the guard's constant has no second home.
    expect(new Scan().filesUsing("const SKILL_ANATOMY")).toEqual([
      "docs/identity/skill-anatomy.ts",
    ]);
  });
});

// ---------------------------------------------------------------------------
// the declared word tables
// ---------------------------------------------------------------------------

/** The three declared word tables as `name → every spelling the table carries` — one arm reads
 *  all three, so a group that stops declaring a spelling cannot slip past a per-table list. */
const wordTables = (): readonly (readonly [string, readonly string[]])[] => [
  ["label", FILE_LABEL_ROWS.map((row) => row.spelling)],
  ["dependency head", DEPENDENCY_HEADS.flatMap((row) => [row.canonical, ...row.aliases])],
  ["dependency class", DEPENDENCY_CLASSES.flatMap((row) => [row.canonical, ...row.aliases])],
];

describe("the declared word tables", () => {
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
   *  excludes it, and its answer comes from the reader's own verdict below (and from the
   *  judging fixture that prints the finding). */
  const CLAIM_ROWS: Readonly<Record<Exclude<FileClaim, { kind: "outside" }>, readonly string[]>> = {
    create: ["create", "add", "新建", "创建"],
    modify: ["modify", "修改", "modified"],
    test: ["test"],
    delete: ["delete"],
    none: ["other"],
  };

  it("gives every spelling one row — no two rows claim one spelling", () => {
    for (const [name, spellings] of wordTables()) {
      expect(new Set(spellings).size, name).toBe(spellings.length);
    }
  });

  it("reads every row's spelling back on the consumer of its own column", () => {
    // The label table has two consumers, one per column; the dependency tables share the one
    // clause reader. The recorded shape carries no `en` word and no locale column, so no row
    // can be handed to the translator as a `LocalizedWord`.
    for (const row of FILE_LABEL_ROWS) {
      if (row.verb !== undefined) expect(FileDeclarations.verbOf(row.spelling)).toBe(row.verb);
      expect(FileDeclarations.claimOf(row.spelling), row.spelling).toEqual(row.claim);
      // A label reaches the reader with its colon; one trailing colon is peeled before lookup.
      expect(FileDeclarations.claimOf(`${row.spelling}:`), row.spelling).toEqual(row.claim);
    }
    const classSpelling = DEPENDENCY_CLASSES[0]?.canonical ?? "";
    for (const row of DEPENDENCY_HEADS) {
      for (const spelling of [row.canonical, ...row.aliases]) {
        const cell =
          row.kind === "none"
            ? `${spelling}（no hard dependency）`
            : `${spelling} P1（${classSpelling}：a reason）`;
        const clause = DependencyClauses.of(cell)[0];
        expect(clause?.kind, spelling).toBe(row.kind);
        expect(clause?.valid, spelling).toBe(true);
        if (row.kind === "depends-on") expect(clause?.target, spelling).toBe("P1");
      }
    }
    for (const row of DEPENDENCY_CLASSES) {
      for (const spelling of [row.canonical, ...row.aliases]) {
        const clause = DependencyClauses.of(`depends-on P1（${spelling}：a reason）`)[0];
        expect(clause?.valid, spelling).toBe(true);
      }
    }
    // A spelling no row declares is refused by each reader — the table is the only basis.
    expect(DependencyClauses.of("depends P1（a reason）")[0]?.kind).toBeNull();
    expect(DependencyClauses.of(`depends-on P1（urgent：a reason）`)[0]?.valid).toBe(false);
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
    // No row declares the reader's `outside` verdict: by definition no row carries that word.
    expect(FILE_LABEL_ROWS.every((row) => typeof row.claim === "string")).toBe(true);
  });

  it("keeps the declared rows out of the translator's alias table", () => {
    // A recognition row is keyed by its canonical `en` word plus one column per locale; these
    // rows carry neither, so no declared spelling can be rewritten by `canonicalize`.
    for (const row of [...FILE_LABEL_ROWS, ...DEPENDENCY_HEADS, ...DEPENDENCY_CLASSES]) {
      expect(Object.keys(row)).not.toContain("en");
    }
    // The one construction site of the document alias table never receives a declared row.
    const site = readFileSync(path.join(DOCS_ROOT, "index.ts"), "utf8");
    for (const name of ["FILE_LABEL_ROWS", "DEPENDENCY_HEADS", "DEPENDENCY_CLASSES"]) {
      expect(site, name).not.toContain(name);
    }
  });

  it("leaves the prose bytes of every declared spelling unchanged", () => {
    const prose = wordTables()
      .flatMap(([, spellings]) => spellings)
      .map((word) => `${word}: the word stays as written`)
      .join("\n");
    // The production recognition table carries no alias row, so a body is its own identity.
    expect(new RowSource(new Translator([])).read(prose).text).toBe(prose);
    // The hazard the exclusion prevents: registered as an alias, the same body is rewritten
    // everywhere — prose included, which is why the rows live on the judgment slot instead.
    const hazard = new RowSource(new Translator([{ en: "modify", zh: "修改" }]));
    expect(hazard.read(prose).text).not.toBe(prose);
  });
});

describe("the segment boundary", () => {
  it("imports nothing from `judging/` — the parse faces extract, they do not judge", () => {
    expect(SpecifierScan.docs("identity", "judging").reaches()).toEqual([]);
  });

  it("carries no `docs/` module that reads `surface/` — the judgment slice is not a consumer", () => {
    // The third exclusion of the declared word tables' contract: the judgment data lives in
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
  /** The `src`-relative paths whose non-test text mentions the needle — a SUBSTRING read, so
   *  `DocFace` also hits `DocFaceEntry`. A read that must not collapse one name into another
   *  goes through `wholeWord` below. */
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

/** The import-face scan: the specifiers of one module subtree that land in another. Both ends
 *  are ABSOLUTE, one reader serving every boundary this file judges — `identity/` → `judging/`
 *  (the parse faces extract, they never judge), `src/docs` → `src/surface` (the judgment slice
 *  never reads the consumer slice) and the positive arm that proves the read sees an edge.
 *  A reader that resolved both ends under one root could not judge the `src` boundary at all:
 *  `docs/` + `surface` would name a non-existent `src/docs/surface` and hold at zero by
 *  construction, blind to the very violation the arm is named for. */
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
