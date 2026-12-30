// packages/cdd-engine/src/docs/grammar/__tests__/grammar.test.ts
// The grammar's pins:
//   · fence awareness — a `## Heading` and a table inside a fenced block are sample
//     prose, not structure, while the same shapes outside it are structure;
//   · index determinism — one text parses to the same headings and the same table cell
//     sets twice, and the fenced table never enters;
//   · front matter — a legal block reads its key set, an illegal one throws a failure
//     that carries the line it broke on;
//   · the record face — `## Change history` and the YAML head are outside the reviewed
//     body, while a fenced sample of that heading stays inside it;
//   · the injected read face — two readers over one coordinate read two documents, and
//     `docs/**` imports no `node:fs` and no `judging/`;
//   · home-driven extraction — moving an element's declared home moves the result;
//   · task blocks — every `DependsOn` value line contributes its id list, `none` reads
//     empty, and a dependency cycle is read out.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { RepoPath } from "../../../env/paths/root.ts";
import { strictTranslateOf } from "../../__tests__/strict-translator.ts";
import { Documents } from "../../index.ts";
import { docBodyOf, docBodyProjectionOf } from "../doc-body.ts";
import { DocSyntaxError } from "../doc-syntax.ts";
import { type HomeElement, HomeExtractor } from "../extract.ts";
import { FrontMatterError, frontmatterOf } from "../frontmatter.ts";
import { MarkdownDocument } from "../markdown-document.ts";
import { MarkdownTree } from "../markdown-tree.ts";
import { TaskBlocks } from "../task-blocks.ts";

/** The docs slice's root — the import-face scan's basis. */
const DOCS_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** The strict translator fixture — a catalog lookup whose missing key throws instead of
 *  falling back to the key name, so an English sentence can never slip in as a key. */
const enTranslate = strictTranslateOf("en");
const zhTranslate = strictTranslateOf("zh-CN");

/** One fixture document: a head, a fenced block that quotes structure and a table, an
 *  accepted-shape table, and the registration section. */
const DOC = [
  "---",
  "title: Fixture",
  "doc-type: spec",
  "slug: fixture",
  "version: v0.1",
  "---",
  "",
  "## Design",
  "",
  "A paragraph citing `the-anchor` inline.",
  "",
  "```md",
  "## Fenced heading",
  "",
  "| fenced-a | fenced-b |",
  "| --- | --- |",
  "| fenced-c | fenced-d |",
  "```",
  "",
  "## Acceptance criteria",
  "",
  "| rule | verdict |",
  "| --- | --- |",
  "| one | green |",
  "",
  "## Change history",
  "",
  "| Version | date |",
  "| --- | --- |",
  "| v0.1 | 2026-01-01 |",
  "",
].join("\n");

/** A plan carrying two mutually dependent tasks and one task with no dependency. */
const PLAN = [
  "## Constraints",
  "",
  "- keep it small",
  "",
  "### Task 1: one",
  "",
  "#### Objective",
  "",
  "objective one",
  "",
  "#### DependsOn",
  "",
  "2",
  "",
  "### Task 2: two",
  "",
  "#### DependsOn",
  "",
  "1（and some prose）",
  "",
  "### Task 3: three",
  "",
  "#### DependsOn",
  "",
  "none",
  "",
].join("\n");

/** A document whose inventory is SPLIT by an interior blank line — the shape the
 *  repository's own tables are written in — plus a fenced sample that shows the row shape and
 *  is therefore never data. */
const SPLIT = [
  "# Inventory",
  "",
  "## Step inventory",
  "| Phase | Issue (ref) | Title summary |",
  "| --- | --- | --- |",
  "| P1 | none | first |",
  "",
  "| P2 | none | second |",
  "```",
  "| P9 | none | sample prose |",
  "```",
  "| P3 | none | escaped \\| pipe |",
  "| P4 | none | fourth |",
  "",
  "## Change history",
  "| Version | date |",
  "| --- | --- |",
  "| v0.1 | 2026-01-01 |",
  "",
].join("\n");

/** A plan whose first block carries an EXTENSION section between two reserved ones — the
 *  shape a frozen face must read WHOLE: §5.2 freezes a closed block against every edit,
 *  appends included, so an appendix is a change like any other. */
const FROZEN = [
  "### Task 7: seven",
  "",
  "#### Objective",
  "",
  "objective seven",
  "",
  "#### Files",
  "",
  "- Create: `a.ts`",
  "",
  "#### Notes",
  "",
  "an extension the face never reads",
  "",
  "#### Acceptance",
  "",
  "- done",
  "",
  "### Task 8: eight",
  "",
  "#### Objective",
  "",
  "objective eight",
  "",
].join("\n");

/** A fake reader over one fixed text. */
const readerOf = (text: string) => {
  return (target: RepoPath) => ({ kind: "text" as const, target, value: text });
};

describe("fence awareness", () => {
  it("keeps a fenced `## Heading` out of the heading tree and the same shape outside it in", () => {
    const tree = MarkdownTree.parse(DOC);
    const headings = tree.headings().map((heading) => heading.text);
    expect(headings).toContain("## Design");
    expect(headings).toContain("## Acceptance criteria");
    expect(headings).not.toContain("## Fenced heading");
    // The nesting answers the same fact: three rank-2 sections, no fourth from the fence.
    expect(tree.branches().length).toBe(3);
    expect(tree.isCodeLine(13)).toBe(true);
  });
});

describe("the document index", () => {
  it("parses one text to the same headings and table cells twice, with the fenced table excluded", () => {
    const first = MarkdownDocument.parse(DOC);
    const second = MarkdownDocument.parse(DOC);
    expect(first.headings().map((heading) => heading.text)).toEqual(
      second.headings().map((heading) => heading.text),
    );
    expect(first.tables().map((table) => table.body.map((row) => row.cells))).toEqual(
      second.tables().map((table) => table.body.map((row) => row.cells)),
    );
    // Two real tables are indexed (acceptance criteria and change history); the fenced
    // one is sample prose, so no cell of it reaches the index.
    const cells = first.tables().flatMap((table) => table.body.flatMap((row) => row.cells));
    expect(cells).toEqual(["one", "green", "v0.1", "2026-01-01"]);
    expect(cells.some((cell) => cell.startsWith("fenced"))).toBe(false);
  });

  it("removes the inline-code spans from a line's bare view", () => {
    const index = MarkdownDocument.parse(DOC);
    expect(index.bareOf(10)).not.toContain("`the-anchor`");
    expect(index.line(10)).toContain("`the-anchor`");
  });

  it("recovers the rows a blank line detaches as headerless records on the face every consumer reads", () => {
    // A GFM table ends at a blank line and a continuation run carries no delimiter row, so
    // mdast reads the run as a paragraph; the section span is the table's real boundary.
    // The recovery lives HERE, on the index every table consumer reads, so a second
    // consumer cannot inherit the short table.
    const index = MarkdownDocument.parse(SPLIT);
    const records = index.tables();
    expect(records.map((table) => table.header === null)).toEqual([false, true, true, false]);
    // The section's whole row set, in document order, as any consumer of `tables()` sees it.
    expect(records.flatMap((table) => table.body.map((row) => row.cells))).toEqual([
      ["P1", "none", "first"],
      ["P2", "none", "second"],
      ["P3", "none", "escaped | pipe"],
      ["P4", "none", "fourth"],
      ["v0.1", "2026-01-01"],
    ]);
    // The fenced sample that shows the row shape is prose, never a row.
    expect(records.flatMap((table) => table.body.flatMap((row) => row.cells))).not.toContain(
      "sample prose",
    );
    // A detached record's span covers the run's own lines, so a scope test above it still
    // finds every one of its rows.
    expect(records[2]?.from).toBe(12);
    expect(records[2]?.to).toBe(13);
  });
});

describe("front matter", () => {
  it("reads the declared key set of a legal block", () => {
    const { head, body } = frontmatterOf(DOC);
    expect(head.keys()).toEqual(["title", "doc-type", "slug", "version"]);
    expect(head.slug).toBe("fixture");
    expect(head.docType).toBe("spec");
    expect(body).toContain("## Design");
    expect(body).not.toContain("doc-type: spec");
    // A value outside the scalar set is not a head value.
    expect(head.value("title")).toBe("Fixture");
  });

  it("answers a key's string list through `values` and its raw value through `raw`", () => {
    const { head } = frontmatterOf(
      [
        "---",
        "title: Fixture",
        "driven-by: [d1, d2]",
        "supersedes: d1",
        "related: []",
        "count: 3",
        "mixed: [d1, 4]",
        "---",
        "",
        "## Decision",
        "",
      ].join("\n"),
    );
    // A string sequence answers its elements; a single string answers a one-element list.
    expect(head.values("driven-by")).toEqual(["d1", "d2"]);
    expect(head.values("supersedes")).toEqual(["d1"]);
    // An empty sequence, a number and an absent key all answer the empty list, and `values`
    // never judges the shape.
    expect(head.values("related")).toEqual([]);
    expect(head.values("count")).toEqual([]);
    expect(head.values("missing")).toEqual([]);
    // `values` answers only string elements — a mixed sequence drops the non-string.
    expect(head.values("mixed")).toEqual(["d1"]);
    // `raw` answers the head value as parsed, which is the read the list-shape gate takes.
    expect(head.raw("driven-by")).toEqual(["d1", "d2"]);
    expect(head.raw("count")).toBe(3);
    expect(head.raw("missing")).toBeUndefined();
  });

  it("throws a positioned failure on an illegal block", () => {
    const broken = ["---", "title: Fixture", "slug: [unclosed", "---", "", "## Design", ""].join(
      "\n",
    );
    let thrown: unknown;
    try {
      frontmatterOf(broken);
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBeInstanceOf(FrontMatterError);
    const failure = thrown as FrontMatterError;
    expect(failure.line).toBeGreaterThan(0);
    expect(failure.message).toContain(`line ${failure.line}`);
    // The position rides the typed fields exactly once: `reason` is the engine's own
    // sentence without its position clause, so a renderer composing the blocked face
    // from `reason` / `line` / `column` / `source` never re-parses the message and the
    // sentence never repeats the clause.
    expect(failure.reason.length).toBeGreaterThan(0);
    expect(failure.reason).not.toContain(" at line ");
    expect(failure.message.split("at line").length).toBe(2);
    expect(failure.message).toContain(`at line ${failure.line}, column ${failure.column}`);
    expect(failure.source).toBe("slug: [unclosed");
  });
});

describe("the record face", () => {
  it("drops the head and the change-history section from the reviewed body", () => {
    const body = docBodyOf(DOC);
    expect(body).not.toContain("doc-type: spec");
    expect(body).not.toContain("## Change history");
    expect(body).not.toContain("| v0.1 | 2026-01-01 |");
    expect(body).toContain("## Design");
    expect(body).toContain("## Acceptance criteria");
  });

  it("keeps a fenced sample of the registration heading inside the body", () => {
    const fenced = [
      "## Design",
      "",
      "```md",
      "## Change history",
      "```",
      "",
      "## Change history",
      "",
      "| v0.1 |",
      "",
    ].join("\n");
    const body = docBodyOf(fenced);
    expect(body).toContain("```md\n## Change history\n```");
  });

  it("returns a document with neither face verbatim", () => {
    const plain = "## Design\n\nbody\n";
    expect(docBodyOf(plain)).toBe(plain);
  });

  it("projects with a line map back to the original 1-based lines, and identity without faces", () => {
    const projection = docBodyProjectionOf(DOC);
    expect(projection.body).toBe(docBodyOf(DOC));
    const original = DOC.split("\n");
    const bodyLines = projection.body.split("\n");
    expect(projection.lineOf(1)).toBe(7);
    expect(projection.lineOf(2)).toBe(8);
    for (const [index, line] of bodyLines.entries()) {
      expect(original[projection.lineOf(index + 1) - 1]).toBe(line);
    }
    const plain = "## Design\n\nbody\n";
    const plainProjection = docBodyProjectionOf(plain);
    expect(plainProjection.body).toBe(plain);
    expect(plainProjection.lineOf(3)).toBe(3);
  });

  it("keeps a CRLF document's line endings — the body is the same byte slice the old tree took", () => {
    // The head boundary has ONE spelling in this slice (`headFenceOf`) and the line form
    // has ONE (`lineSplitOf` / `lineJoinOf`): a CRLF document splits on `\n` alone, so
    // each `\r` stays with the line it ends. A projection that normalized line endings
    // would change a reviewed document's digest, and with it the drift verdict built on
    // that digest.
    const crlf = [
      "---",
      "title: Fixture",
      "slug: fixture",
      "---",
      "",
      "## Design",
      "",
      "body",
      "",
    ].join("\r\n");
    const body = docBodyOf(crlf);
    expect(body).not.toContain("title: Fixture");
    expect(body).toBe("\r\n## Design\r\n\r\nbody\r\n");
    // The head boundary is one walk for both faces: the split the head parser takes.
    expect(frontmatterOf(crlf).body).toBe("\r\n## Design\r\n\r\nbody\r\n");
  });
});

/** The material slice's construction facts for a read-only pin: one reader, one frozen day
 *  and a writer that answers the target it was handed (no case here writes). */
const documentsOf = (readText: (target: RepoPath) => { kind: string }) =>
  new Documents({
    readText: readText as never,
    today: "2026-01-01",
    textWriter: (target) => ({ kind: "written", target }),
    translate: enTranslate,
  });

describe("the injected read face", () => {
  it("reads two different documents through one coordinate, one per reader", () => {
    const target = "docs/kairos/specs/fixture.md" as RepoPath;
    const first = documentsOf(readerOf(DOC)).parse(target);
    const second = documentsOf(readerOf(PLAN)).parse(target);
    expect(first.kind).toBe("document");
    expect(second.kind).toBe("document");
    if (first.kind !== "document" || second.kind !== "document") throw new Error("unreachable");
    expect(first.index.headings().length).not.toBe(second.index.headings().length);
  });

  it("returns the reader's failure unchanged, never an empty document", () => {
    const target = "docs/kairos/specs/gone.md" as RepoPath;
    const documents = documentsOf((asked) => ({ kind: "read-failure", target: asked }));
    expect(documents.parse(target)).toEqual({ kind: "read-failure", target });
  });

  it("imports no `node:fs` anywhere under `docs/` — every read and write is injected", () => {
    const scan = new SliceScan(DOCS_ROOT);
    expect(scan.filesImporting("node:fs")).toEqual([]);
  });
});

describe("home-driven extraction", () => {
  it("moves with the element's declared home", () => {
    const tree = MarkdownTree.parse(DOC);
    const elements: HomeElement[] = [
      { anchor: "design", home: "design-body", heading: "Design" },
      { anchor: "acceptance", home: "section", heading: "Acceptance criteria" },
    ];
    const extractor = new HomeExtractor(elements);
    expect(extractor.extract(tree, ["design-body"])).toEqual({ design: ["## Design"] });
    expect(extractor.extract(tree, ["section"])).toEqual({
      acceptance: ["## Acceptance criteria"],
    });
    // The SAME element read through another home yields the other surface's anchors,
    // which is the projection following the registry rather than a hard-coded list.
    const moved = new HomeExtractor([{ ...elements[0]!, home: "section" }]);
    expect(moved.extract(tree, ["section"])).toEqual({ design: ["## Design"] });
    expect(moved.extract(tree, ["design-body"])).toEqual({});
  });
});

describe("task blocks", () => {
  it("reads a comma-set dependency line as ids, and `none` as the empty set", () => {
    const blocks = TaskBlocks.parse(PLAN);
    expect(blocks.blocks().map((block) => block.id)).toEqual([1, 2, 3]);
    expect(blocks.dependsOn(2)).toEqual([1]);
    expect(blocks.dependsOn(3)).toEqual([]);
    const multi = TaskBlocks.parse(
      ["### Task 9: nine", "", "#### DependsOn", "", "2, 3", ""].join("\n"),
    );
    expect(multi.dependsOn(9)).toEqual([2, 3]);
  });

  it("reads EVERY value line under the section, the union of them", () => {
    // The declared value domain is every `DependsOn id` value line, so a second id line is a
    // declared edge rather than a line the reader leaves unread beside the first. The prose
    // tail is stripped per LINE: the reason after `（` never contributes an id.
    const blocks = TaskBlocks.parse(
      [
        "### Task 9: nine",
        "",
        "#### DependsOn",
        "",
        "1",
        "",
        "99（理由见 #42）",
        "",
        "3, 4",
        "",
      ].join("\n"),
    );
    expect(blocks.dependsOn(9)).toEqual([1, 3, 4, 99]);
  });

  it("reads a value line's ids, never the numbers a PROSE continuation line mentions", () => {
    // A reason that opens on the value line and CONTINUES on the following line AS PROSE is
    // still that value line's prose: the continuation's value is not an id list, so it is not a
    // `DependsOn id` value line and no number it mentions may become an edge. Reading it as one
    // would take an id the reason only mentions — here the block's own (`2`) — as a declared
    // dependency, and the graph would then refuse a legal plan for a self-loop. The judgment is
    // the whole line's value, not its opening token: the continuation below OPENS with the
    // number, which is exactly the shape an opening-token test lets through. The neighbour arm
    // keeps the widening this task delivers.
    const wrapped = TaskBlocks.parse(
      [
        "### Task 2: two",
        "",
        "#### DependsOn",
        "",
        "1（理由：等 3 落地，",
        "再动 2 的接口）",
        "",
      ].join("\n"),
    );
    expect(wrapped.dependsOn(2)).toEqual([1]);
    const numericContinuation = TaskBlocks.parse(
      [
        "### Task 2: two",
        "",
        "#### DependsOn",
        "",
        "1（理由：等 3 落地，",
        "2 的接口先改）",
        "",
      ].join("\n"),
    );
    expect(numericContinuation.dependsOn(2)).toEqual([1]);
    // The boundary of that class, pinned rather than left to prose: the judgment is per LINE and
    // no parenthetical state crosses a line break, so a continuation line that is NOTHING BUT ids
    // is a value line by the declared domain, whatever the line above it started. The reader
    // therefore answers `[1, 2]` here — the second id is OWNED by the second line, never read out
    // of the reason. A future reader that starts carrying the parenthetical across the break
    // would fail this arm, which is the point.
    const idOnlyContinuation = TaskBlocks.parse(
      ["### Task 2: two", "", "#### DependsOn", "", "1（理由：等 3 落地", "2", ""].join("\n"),
    );
    expect(idOnlyContinuation.dependsOn(2)).toEqual([1, 2]);
    // The same class spelled on ONE line: a value that is not an id list is prose, and its
    // leading id is not an edge either.
    const mixed = TaskBlocks.parse(
      ["### Task 2: two", "", "#### DependsOn", "", "3 的接口未定", ""].join("\n"),
    );
    expect(mixed.dependsOn(2)).toEqual([]);
    const twoValueLines = TaskBlocks.parse(
      ["### Task 2: two", "", "#### DependsOn", "", "1", "", "99", ""].join("\n"),
    );
    expect(twoValueLines.dependsOn(2)).toEqual([1, 99]);
    // The list marker is punctuation in front of a value, not the start of prose: `- 1` declares
    // the same edge `1` does, so a bulleted declaration stays a value line.
    const bulleted = TaskBlocks.parse(
      ["### Task 2: two", "", "#### DependsOn", "", "- 1", "", "- 3, 4", ""].join("\n"),
    );
    expect(bulleted.dependsOn(2)).toEqual([1, 3, 4]);
  });

  it("reads an id list spelled with `Task ` heads — a head names the same id", () => {
    // A `DependsOn` line may name its ids the way the repository's earlier plans do — `Task 1,
    // Task 2`, one head per id. The head is not part of the id, so it is stripped BEFORE the
    // line is split: a line whose value is ids and heads declares them, and the whole-value
    // test keeps a line that continues as prose out of the edge set.
    const headed = (line: string): readonly number[] =>
      TaskBlocks.parse(
        ["### Task 9: nine", "", "#### DependsOn", "", line, ""].join("\n"),
      ).dependsOn(9);
    expect(headed("Task 1, Task 2")).toEqual([1, 2]);
    expect(headed("1, Task 2")).toEqual([1, 2]);
    expect(headed("- Task 1, Task 2")).toEqual([1, 2]);
    // The neighbours: a head never excuses a value that is not an id list, and the prose tail
    // is still cut first, so a reason that names a task adds no id.
    expect(headed("Task 2 的接口先改）")).toEqual([]);
    expect(headed("Task 1（理由见 Task 3）")).toEqual([1]);
  });

  it("reads a dependency cycle out", () => {
    const blocks = TaskBlocks.parse(PLAN);
    expect(blocks.cycles()).toEqual([[1, 2]]);
  });

  it("refuses a reserved section appearing twice in one block", () => {
    const content = [
      "### Task 1: one",
      "",
      "#### Files",
      "",
      "a.ts",
      "",
      "#### Files",
      "",
      "b.ts",
      "",
    ].join("\n");
    expect(() => TaskBlocks.parse(content, "plan")).toThrow(
      /judging\.docSyntax\.reservedSectionRepeated/,
    );
  });

  it("asserts the reserved section only in the plan scope", () => {
    // The reserved set is the PLAN's grammar: a document of another type writes its own
    // headings, so the bare structure read parses a task-shaped appendix instead of refusing.
    const content = [
      "### Task 1: one",
      "",
      "#### Files",
      "",
      "a.ts",
      "",
      "#### Files",
      "",
      "b.ts",
      "",
    ].join("\n");
    expect(
      TaskBlocks.parse(content)
        .blocks()
        .map((block) => block.id),
    ).toEqual([1]);
    expect(
      TaskBlocks.parse(content)
        .blocks()[0]
        ?.sections.map((section) => section.key),
    ).toEqual(["Files", "Files"]);
  });

  it("throws the typed rejection carrying the anchored field, the message and the fix", () => {
    const content = [
      "### Task 1: one",
      "",
      "#### DependsOn",
      "",
      "2, 3",
      "",
      "#### DependsOn",
      "",
      "4",
      "",
    ].join("\n");
    let caught: unknown;
    try {
      TaskBlocks.parse(content, "plan");
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(DocSyntaxError);
    const syntax = caught as DocSyntaxError;
    expect(syntax.field).toBe("#### DependsOn");
    expect(syntax.key).toBe("judging.docSyntax.reservedSectionRepeated");
    expect(syntax.params).toEqual({ id: 1, anchor: "#### DependsOn" });
    expect(syntax.message).toBe("judging.docSyntax.reservedSectionRepeated");
    expect(enTranslate(syntax.key, syntax.params)).toBe(
      'task 1 carries the reserved section "#### DependsOn" more than once',
    );
    expect(zhTranslate(syntax.key, syntax.params)).toBe('任务 1 多次包含保留区段 "#### DependsOn"');
    expect(syntax.fix.length).toBeGreaterThan(0);
  });

  it("reads one block's whole bytes, the heading line and every section between them", () => {
    // The face is one CONTINUOUS slice: from the `### Task N:` heading line through the block's
    // last line. Cutting the reserved sections out instead would leave the gap between the
    // heading and the first `####` unread — a line inserted there changes the block's bytes with
    // no section to notice it. An extension section is inside the face for the same reason: §5.2
    // freezes a closed block against appends too. The bytes stay VERBATIM (blank lines and
    // indentation included) because a normalised slice would judge two different bodies equal.
    const face = TaskBlocks.parse(FROZEN).frozenFaceOf(7);
    expect(face).toEqual({
      kind: "block",
      range: { start: 1, end: 18 },
      bytes: [
        "### Task 7: seven",
        "",
        "#### Objective",
        "",
        "objective seven",
        "",
        "#### Files",
        "",
        "- Create: `a.ts`",
        "",
        "#### Notes",
        "",
        "an extension the face never reads",
        "",
        "#### Acceptance",
        "",
        "- done",
        "",
      ],
    });
    expect(JSON.stringify(face)).toContain("an extension the face never reads");
    expect(JSON.stringify(face)).not.toContain("### Task 8: eight");
  });

  it("answers the absent discriminant for a block id the document does not declare", () => {
    // A caller re-locating a block by its number never mistakes a missing block for a block
    // whose every section is empty: the answer is a discriminant, never an empty face.
    expect(TaskBlocks.parse(FROZEN).frozenFaceOf(99)).toEqual({ kind: "absent" });
  });
});

/** The `docs/**` scan: which non-test modules carry one import specifier fragment. */
class SliceScan {
  readonly #root: string;

  constructor(root: string) {
    this.#root = root;
  }

  /** The repo-slice-relative paths whose non-test text mentions `needle`. */
  filesImporting(needle: string): string[] {
    const found: string[] = [];
    const walk = (directory: string): void => {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const child = path.join(directory, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== "__tests__") walk(child);
          continue;
        }
        if (!entry.name.endsWith(".ts")) continue;
        const text = readFileSync(child, "utf8");
        const imports = text
          .split("\n")
          .filter((line) => line.startsWith("import ") || line.startsWith("} from "));
        if (imports.some((line) => line.includes(needle))) {
          found.push(path.relative(this.#root, child));
        }
      }
    };
    walk(this.#root);
    return found.sort();
  }
}
