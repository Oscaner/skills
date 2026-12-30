// packages/kairos/tests/claim-shapes.test.ts — the claim-shape vocabulary the two
// authoring nodes carry, read as STRUCTURE (P42 §6).
//
// Two homes state the same three shapes here: `cdd-writing-docs`'s `author-document` node and
// `cdd-plan`'s `author-plan` node. The third is the document review rubric — the review
// procedure's branch file for the document type, at
// `packages/kairos/skills/cdd-docs-review/branches/<type>.md`. That is where the rubric lives:
// one file per document type, shipped with this plugin, while the engine-side criteria table
// declares the two code faces and no document face. The gate judges a document by the rule rows
// those lines name, so a home that points at a different row teaches the author a shape the gate
// refuses — the rubric and the gate must not hold two answers.
//
// Wording is free; the mapping is fixed; the two nodes are byte-identical. The arms below
// read those facts and nothing else:
//
//   · existence — each node carries exactly one bullet per shape prefix (`pin` ·
//     `count` · `narrative`), so a dropped shape is red;
//   · twin — the two nodes' LEAD SENTENCE and bullets are byte-identical (the blank line above
//     the sentence, the sentence line and the three bullets), so a reworded bullet in ONE node
//     is red while rewording both is green;
//   · count — the same-indent bullet run that carries the three claim-shape bullets is exactly
//     three lines, so a fourth bullet or a missing sentence that merges the group is red;
//   · adjacency — the line immediately below the lead sentence is the group's first bullet
//     (`pin`), so moving the sentence below the list is red;
//   · mapping — a shape prefix resolves to a fixed rule-id set, and that set is exactly what
//     the line names: the three sets are empty, because no engine rule judges a claim's prose
//     any more, so a line that named one would name a criterion the tree does not carry.
//
// Zero module-level bare functions — the walkers are `const` arrows (the repository's
// zero-`function`-declaration discipline).

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WRITING_DOCS_SKILL = path.resolve(HERE, "../skills/cdd-writing-docs/SKILL.md");
const PLAN_SKILL = path.resolve(HERE, "../skills/cdd-plan/SKILL.md");

/** The two authoring nodes the vocabulary lives in — file and H3 node name. */
const NODES = [
  [WRITING_DOCS_SKILL, "author-document"],
  [PLAN_SKILL, "author-plan"],
] as const;

/** The closed shape-prefix set, in declaration order. The prefix is the shape's
 *  identity; the sentence after it is the author's to word. */
const SHAPE_PREFIXES = ["pin", "count", "narrative"] as const;

type ShapePrefix = (typeof SHAPE_PREFIXES)[number];

/** The lead sentence both authoring nodes state before their claim-shape bullets — the rule the
 *  shapes below enforce. Written once here: the twin arm compares the sentence's bytes, so a
 *  second spelling in this file would be a second copy of the byte it guards. */
const LEAD_SENTENCE =
  "**One fact, one statement.** When two sections need the same fact, one of them states it and the other points at that statement — a restatement is a second copy that only one of the two will get updated, and the gap is then found one round at a time.";

/** shape → the rule ids its line MUST name, and the only ones it may name: all three are
 *  empty. The two shape rows that once carried a rule id retired together — no engine rule
 *  judges a claim's prose, so a rule id on any of these lines would name a criterion the tree
 *  no longer carries, and the coordinate discipline those rows used to state now lives as a
 *  per-document-type tier in the review procedure's branch files. */
const RULE_IDS_BY_SHAPE: Readonly<Record<ShapePrefix, readonly string[]>> = {
  pin: [],
  count: [],
  narrative: [],
};

/** The node's segment — from its own H3 heading to the next H3/H2 marker, so a sibling
 *  node's or a table's wording can never satisfy a pin this node must carry itself.
 *  `skill-anatomy.test.ts#nodeBlocks` walks the same heading grammar and is deliberately
 *  not shared: that walker hands back `name` + block for the anatomy registry, this one
 *  hands back one named segment, so a common helper would need a shape neither suite
 *  reads. */
const nodeText = (file: string, name: string): string => {
  const text = readFileSync(file, "utf8");
  const start = text.indexOf(`### \`${name}\``);
  if (start === -1) return "";
  const bounds = ["\n### ", "\n## "]
    .map((marker) => text.indexOf(marker, start + 1))
    .filter((index) => index !== -1);
  const end = bounds.length === 0 ? text.length : Math.min(...bounds);
  return text.slice(start, end);
};

/** A node segment's lines, CR stripped — the byte rows the twin, count and adjacency arms read. */
const linesOf = (segment: string): readonly string[] =>
  segment.split("\n").map((line) => line.replace(/\r$/, ""));

/** The node's claim-shape bullets RAW (indent included) — the byte face the two nodes
 *  are compared on, so a node that indents its group differently is not "identical". */
const claimShapeBullets = (segment: string): readonly string[] =>
  linesOf(segment).filter((line) => /^\s*- \*\*(?:pin|count|narrative)\*\* — /.test(line));

/** The twin byte set — the blank line above the lead sentence, the sentence line and the three
 *  claim-shape bullets, in document order. This set is defined here once; a sentence that
 *  moved away from its node, or lost the blank line that makes it a paragraph of its own,
 *  leaves a set of a different size or different bytes. */
const twinBytes = (segment: string): readonly string[] => {
  const lines = linesOf(segment);
  const at = lines.findIndex((line) => line.includes(LEAD_SENTENCE));
  if (at === -1) return [];
  return [lines[at - 1] ?? "", lines[at] ?? "", ...claimShapeBullets(segment)];
};

/** The same-indent bullet run enclosing the claim shapes — walked up and down from the `pin`
 *  bullet while the lines stay bullets at that same indent. A non-bullet line (the lead
 *  sentence, a blank row) ends the run, which is what makes the group exactly three lines. */
const bulletRun = (segment: string): readonly string[] => {
  const lines = linesOf(segment);
  const first = lines.findIndex((line) => /^\s*- \*\*pin\*\* — /.test(line));
  if (first === -1) return [];
  const indent = /^\s*/.exec(lines[first] ?? "")?.[0] ?? "";
  const inRun = (line: string): boolean => line.startsWith(`${indent}- `);
  let start = first;
  while (start > 0 && inRun(lines[start - 1] ?? "")) start -= 1;
  let end = first;
  while (end + 1 < lines.length && inRun(lines[end + 1] ?? "")) end += 1;
  return lines.slice(start, end + 1);
};

/** The shape prefix and trimmed wording of every claim-shape bullet, in document order. */
const shapesOf = (segment: string): readonly { shape: ShapePrefix; line: string }[] =>
  claimShapeBullets(segment).map((bullet) => {
    const shape = /^\s*- \*\*(pin|count|narrative)\*\* — /.exec(bullet)?.[1] as ShapePrefix;
    return { shape, line: bullet.trim() };
  });

/** The rule ids a line names — every backticked kebab-case token is a rule id (the
 *  vocabulary writes a row id that way), while a `path:line` / `- Modify: <path>` example
 *  is not. */
const ruleIdsOf = (line: string): readonly string[] => {
  const ids = [...line.matchAll(/`([a-z]+(?:-[a-z]+)+)`/g)].map((match) => match[1] ?? "");
  return [...new Set(ids)];
};

test("each node carries one bullet per claim shape (the existence arm)", () => {
  for (const [file, node] of NODES) {
    const segment = nodeText(file, node);
    expect(segment, `${file} — the \`${node}\` node is missing`).not.toBe("");
    // Every prefix present, exactly once each, in declaration order: a dropped shape or
    // a second bullet for one prefix is red here.
    expect(
      shapesOf(segment).map((entry) => entry.shape),
      `${file} — the \`${node}\` node's claim shapes`,
    ).toEqual([...SHAPE_PREFIXES]);
  }
});

test("the two nodes state ONE vocabulary, down to the list indent (the twin arm)", () => {
  const writingDocs = twinBytes(nodeText(WRITING_DOCS_SKILL, "author-document"));
  const plan = twinBytes(nodeText(PLAN_SKILL, "author-plan"));
  // The compared set is the blank line, the lead sentence and the three bullets: any other
  // size means the sentence left its node or lost the blank line above it.
  const TWIN_LINES = SHAPE_PREFIXES.length + 2;
  expect(
    writingDocs.length,
    "the cdd-writing-docs `author-document` node carries no lead sentence above its claim shapes",
  ).toBe(TWIN_LINES);
  expect(
    plan.length,
    "the cdd-plan `author-plan` node carries no lead sentence above its claim shapes",
  ).toBe(TWIN_LINES);
  // Byte-identical, wording included: the two nodes must not fork a second vocabulary.
  expect(plan, "the two nodes must state ONE vocabulary, down to the list indent").toEqual([
    ...writingDocs,
  ]);
});

test("the claim shapes form a three-line bullet run (the count arm)", () => {
  for (const [file, node] of NODES) {
    // The run's extent is measured, never assumed: today `cdd-plan`'s claim-shape bullets sit
    // inside a longer sibling run, and the lead sentence is what cuts it down to the three.
    expect(
      bulletRun(nodeText(file, node)).length,
      `${file} — the \`${node}\` node's same-indent bullet run around the claim shapes`,
    ).toBe(SHAPE_PREFIXES.length);
  }
});

test("the lead sentence sits immediately above the group's first bullet (the adjacency arm)", () => {
  for (const [file, node] of NODES) {
    const segment = nodeText(file, node);
    const lines = linesOf(segment);
    const at = lines.findIndex((line) => line.includes(LEAD_SENTENCE));
    expect(at, `${file} — the \`${node}\` node carries no lead sentence`).toBeGreaterThan(0);
    expect(lines[at - 1], `${file} — the line above the lead sentence`).toBe("");
    expect(lines[at + 1], `${file} — the line below the lead sentence`).toBe(
      claimShapeBullets(segment)[0],
    );
  }
});

test("each shape names exactly the rule ids its prefix maps to (the mapping arm)", () => {
  for (const [file, node] of NODES) {
    for (const { shape, line } of shapesOf(nodeText(file, node))) {
      expect(ruleIdsOf(line), `${file} — the \`${node}\` node's ${shape} line`).toEqual([
        ...RULE_IDS_BY_SHAPE[shape],
      ]);
    }
  }
});

test("the count shape states that no census registry exists", () => {
  const countLine = shapesOf(nodeText(WRITING_DOCS_SKILL, "author-document")).find(
    (entry) => entry.shape === "count",
  )?.line;
  expect(countLine).toBeDefined();
  expect(countLine).toContain("no census registry exists");
});
