// packages/kairos/tests/doc-commit-branch.test.ts — the document-commit two-arm structure pin.
// The three authoring/closeout flows branch on one question over the document root
// (`git ls-files -- docs/kairos/`): a tracked root reaches the commit node, an untracked root
// skips it and lands the document on disk as the fact.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_ROOT = path.resolve(HERE, "../skills");

const SKILLS = ["cdd-writing-docs", "cdd-plan", "cdd-close", "cdd-design", "cdd-dev"] as const;

// The two arms converge on the loop: the tracked arm commits before it and the untracked arm
// lands the document on disk as the fact before the same entry. `cdd-writing-docs` still passes
// the intent window on the way in; `cdd-plan` enters the review loop directly. The loop lives
// inside the `NEXT-LOOP` subgraph, so this parser reads the compound node and its inner nodes
// from the same mermaid block.
const TWO_ARM_FLOWS = [
  {
    skill: "cdd-writing-docs",
    commitNode: "commit-document",
    commitTarget: "target?",
    untrackedTarget: "target?",
  },
  {
    skill: "cdd-plan",
    commitNode: "commit-plan",
    commitTarget: "review-round",
    untrackedTarget: "review-round",
  },
  {
    skill: "cdd-close",
    commitNode: "commit-closeout",
    commitTarget: "finish?",
    untrackedTarget: "finish?",
  },
] as const;

const skillText = (skill: string): string =>
  readFileSync(path.join(SKILLS_ROOT, skill, "SKILL.md"), "utf8");

interface DigraphNode {
  id: string;
  label: string;
  type: "rect" | "diamond" | "terminal";
}

interface DigraphEdge {
  from: string;
  to: string;
  label: string;
}

interface Digraph {
  nodes: DigraphNode[];
  edges: DigraphEdge[];
}

const digraphOf = (skill: string): Digraph => {
  const src = skillText(skill);
  const match = src.match(/## Flow Digraph\n+```mermaid\n([\s\S]*?)```/);
  expect(match, `${skill} carries no mermaid digraph`).not.toBeNull();
  const block = match?.[1] ?? "";
  const nodes: DigraphNode[] = [];
  const seen = new Set<string>();
  const nodeRe = /(\w+)\[([^\]]+)\]|(\w+)\{([^}]+)\}|(\w+)\(\(([^)]+)\)\)/g;
  for (let m = nodeRe.exec(block); m !== null; m = nodeRe.exec(block)) {
    const id = m[1] ?? m[3] ?? m[5] ?? "";
    const label = (m[2] ?? m[4] ?? m[6] ?? "").trim();
    const type = m[2] !== undefined ? "rect" : m[4] !== undefined ? "diamond" : "terminal";
    if (seen.has(id)) continue;
    seen.add(id);
    nodes.push({ id, label, type });
  }
  const edges: DigraphEdge[] = [];
  const edgeRe = /(\w+)(?:\[[^\]]*\]|\{[^}]*\}|\(\([^)]*\)\))?\s*-->\s*(?:\|([^|]*)\|)?\s*(\w+)/g;
  for (let m = edgeRe.exec(block); m !== null; m = edgeRe.exec(block)) {
    edges.push({ from: m[1]!, to: m[3]!, label: (m[2] ?? "").trim() });
  }
  return { nodes, edges };
};

const nodeBlock = (skill: string, name: string): string | null => {
  const src = skillText(skill);
  const marker = `### \`${name}\``;
  const start = src.indexOf(marker);
  if (start === -1) return null;
  const rest = src.slice(start + marker.length);
  const end = rest.search(/\n#{1,3} /);
  return end === -1 ? rest : rest.slice(0, end);
};

const reachable = (graph: Digraph, entry: string, skip: DigraphEdge | null): Set<string> => {
  const label = new Map(graph.nodes.map((n) => [n.id, n.label]));
  const entryNode = graph.nodes.find((n) => n.label === entry);
  const visited = new Set<string>();
  if (entryNode === undefined) return visited;
  const queue = [entryNode.id];
  visited.add(entryNode.id);
  while (queue.length > 0) {
    const at = queue.shift()!;
    for (const edge of graph.edges) {
      if (edge.from !== at) continue;
      if (skip !== null && edge === skip) continue;
      if (visited.has(edge.to)) continue;
      if (!label.has(edge.to)) continue;
      visited.add(edge.to);
      queue.push(edge.to);
    }
  }
  return visited;
};

for (const flow of TWO_ARM_FLOWS) {
  test(`${flow.skill} branches doc-tracked? into tracked and untracked arms`, () => {
    const graph = digraphOf(flow.skill);
    const decision = graph.nodes.find((n) => n.label === "doc-tracked?" && n.type === "diamond");
    expect(decision, `${flow.skill} has no doc-tracked? decision node`).toBeDefined();
    const out = graph.edges.filter((e) => e.from === decision!.id);
    const labels = out.map((e) => e.label).sort();
    expect(labels).toEqual(["tracked", "untracked"]);
    const labelOf = (id: string): string => graph.nodes.find((n) => n.id === id)?.label ?? "";
    const trackedEdge = out.find((e) => e.label === "tracked")!;
    const untrackedEdge = out.find((e) => e.label === "untracked")!;
    expect(labelOf(trackedEdge.to)).toBe(flow.commitNode);
    expect(labelOf(untrackedEdge.to)).toBe(flow.untrackedTarget);
  });

  test(`${flow.skill} reaches ${flow.commitNode} only through the tracked arm`, () => {
    const graph = digraphOf(flow.skill);
    const decision = graph.nodes.find((n) => n.label === "doc-tracked?")!;
    const trackedEdge = graph.edges.find((e) => e.from === decision.id && e.label === "tracked")!;
    const entry = graph.nodes.find((n) => n.label === "author-document");
    const candidates = [entry?.label, "backfill-design", "run-cdd-close-session"];
    const entryLabel = candidates.find((name) => graph.nodes.some((n) => n.label === name))!;
    const all = reachable(graph, entryLabel, null);
    const commitNode = graph.nodes.find((n) => n.label === flow.commitNode);
    expect(commitNode, `${flow.skill} has no ${flow.commitNode} node`).toBeDefined();
    expect(all.has(commitNode!.id)).toBe(true);
    const withoutTracked = reachable(graph, entryLabel, trackedEdge);
    expect(
      withoutTracked.has(commitNode!.id),
      `${flow.skill}'s ${flow.commitNode} is reachable without the tracked arm`,
    ).toBe(false);
    const commitOut = graph.edges.filter((e) => e.from === commitNode!.id);
    expect(
      commitOut.some((e) => graph.nodes.find((n) => n.id === e.to)?.label === flow.commitTarget),
      `${flow.skill}'s ${flow.commitNode} does not lead to ${flow.commitTarget}`,
    ).toBe(true);
  });

  test(`${flow.skill} carries four-slot doc-tracked? and commit node definitions`, () => {
    for (const name of ["doc-tracked?", flow.commitNode]) {
      const block = nodeBlock(flow.skill, name);
      expect(block, `${flow.skill} has no ### ${name} definition`).not.toBeNull();
      for (const slot of ["Do", "Read", "Exit", "Fail"]) {
        expect(block!, `${flow.skill}'s ${name} lacks **${slot}**`).toContain(`- **${slot}**:`);
      }
    }
    const decision = nodeBlock(flow.skill, "doc-tracked?")!;
    expect(decision).toContain("git ls-files -- docs/kairos/");
    expect(decision).toContain("docs/kairos/");
  });
}

test("closeout-backfill writes only and carries no commit word", () => {
  const block = nodeBlock("cdd-close", "closeout-backfill");
  expect(block).not.toBeNull();
  expect(block!).not.toMatch(/commit/i);
  expect(block!).toContain("## Change history");
  expect(block!).not.toContain("Phase inventory");
});

test("closeout-backfill skips the backfill when no spec document exists on disk", () => {
  const block = nodeBlock("cdd-close", "closeout-backfill");
  expect(block, "cdd-close has no closeout-backfill definition").not.toBeNull();
  expect(block!, "the emptied document root has no skip path in closeout-backfill").toMatch(
    /no spec document exists on disk/,
  );
  expect(block!, "the skip path must still route into the rest of the flow").toContain(
    "doc-tracked?",
  );
  const i4 = skillText("cdd-close")
    .split("\n")
    .find((line) => line.startsWith("| I4 |"));
  expect(i4, "I4 still demands a backfilled spec with no emptied-root arm").toMatch(
    /no spec document exists on disk/,
  );
});

test("closeout-backfill's skip path reaches finish? without commit-closeout", () => {
  const graph = digraphOf("cdd-close");
  const backfill = graph.nodes.find((n) => n.label === "closeout-backfill")!;
  const labeled = graph.edges.filter((e) => e.from === backfill.id && e.label !== "");
  expect(
    labeled.map((e) => graph.nodes.find((n) => n.id === e.to)?.label).sort(),
    "closeout-backfill must branch to doc-tracked? and to finish? directly",
  ).toEqual(["doc-tracked?", "finish?"]);
  const skip = labeled.find((e) => graph.nodes.find((n) => n.id === e.to)?.label === "finish?")!;
  expect(skip.label, "the skip edge must name its condition").toMatch(/no closeout/i);
  const commitNode = graph.nodes.find((n) => n.label === "commit-closeout")!;
  expect(
    reachable(graph, "finish?", null).has(commitNode.id),
    "the skip path can still reach commit-closeout",
  ).toBe(false);
  const exitLine = nodeBlock("cdd-close", "closeout-backfill")!
    .split("\n")
    .find((line) => line.startsWith("- **Exit**"));
  expect(exitLine, "closeout-backfill Exit names no destination").toBeDefined();
  expect(exitLine!, "the skip Exit must land on finish?").toContain("finish?");
});

test("the persisted 'reads a ref' review claim is zero across the five skills", () => {
  for (const skill of SKILLS) {
    expect(skillText(skill), `${skill} still claims a review reads a ref`).not.toMatch(
      /reads a ref/i,
    );
  }
});
