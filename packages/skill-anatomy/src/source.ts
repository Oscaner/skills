// packages/skill-anatomy/src/source.ts
// The source readers: the leading front-matter read, the fence normalisation, the `## ` heading
// lines and section slices, the digraph parse, the node-definition blocks and the full
// analysis record. Every anatomy-dependent read takes the contract explicitly — no default.

import type {
  AnalyzedSkill,
  DigraphEdge,
  DigraphNode,
  FrontmatterRead,
  H2Line,
  SkillAnatomyContract,
} from "./contract.ts";

/** Strip every ``` fence block to blank lines (so fenced content cannot
 *  masquerade as headings in the structural scan). */
const stripFences = (src: string): string =>
  src.replace(/^```[^\n]*\n[\s\S]*?^```[^\n]*\n?/gm, (m) => m.replace(/[^\n]/g, ""));

/** The leading front-matter block as ONE read. Its two consumers want different halves — the
 *  front-matter gate reports "absent" and "unclosed" separately (so it needs `open` and
 *  `close`), the `# ` title window counts from the line after the close fence (so it needs
 *  `body`) — and neither may re-derive the drop on its own. */
export const readFrontmatter = (src: string, fence: string): FrontmatterRead => {
  const lines = src.split("\n");
  if (lines[0]?.trim() !== fence) return { open: -1, close: -1, block: null, body: src };
  const close = lines.indexOf(fence, 1);
  if (close === -1) return { open: 0, close: -1, block: null, body: src };
  return {
    open: 0,
    close,
    block: lines.slice(1, close).join("\n"),
    body: lines.slice(close + 1).join("\n"),
  };
};

/** The structural reading base every heading and section read starts from — ONE helper, so the
 *  section-presence check, the discipline slice, the `# ` title window and the `### ` scan cannot
 *  drift onto different bases. Two steps, in this order: drop the leading `---` block (its `## ` /
 *  `### ` / `# ` lines are YAML comments, never headings), then blank the ``` fences (a fenced
 *  line never masquerades as a heading). */
export const structureBody = (src: string, anatomy: SkillAnatomyContract): string =>
  stripFences(readFrontmatter(src, anatomy.frontmatter.fence).body);

/** The `## ` heading lines of an already fence-stripped body, each heading trimmed. */
export const h2LinesOf = (body: string): H2Line[] =>
  [...body.matchAll(/^## [^\n]*$/gm)].map((m) => ({
    heading: m[0].trim(),
    start: m.index,
    end: m.index + m[0].length,
  }));

/** The `## ` headings of a SKILL.md — one read shared by the parse record's `headings.h2`
 *  and the registry judgments that read the same `## ` set (the section presence check), so a
 *  widened or narrowed heading read cannot leave one judgment seeing a heading the other
 *  does not. */
export const h2Headings = (src: string, anatomy: SkillAnatomyContract): string[] =>
  h2LinesOf(structureBody(src, anatomy)).map((l) => l.heading);

/** One `## ` section's text — the bytes between its heading line's end and the next `## `
 *  heading's start (the body's end when it is last). `null` when no `## ` line carries the
 *  heading. */
export const sectionText = (body: string, heading: string): string | null => {
  const lines = h2LinesOf(body);
  const at = lines.findIndex((line) => line.heading === heading);
  if (at === -1) return null;
  return body.slice(lines[at]!.end, lines[at + 1]?.start ?? body.length);
};

/** The digraph parse — operator []/decision {}/terminal (()) nodes + `-->` edges, plus the
 *  subgraph scope: `subgraph ID[Label]` opens a compound node whose block declares inner nodes,
 *  `end` closes it, and edges may cross the boundary. Ownership is the node's declaration
 *  position, never an edge written outside the block. */
export const parseDigraph = (
  src: string,
  anatomy: SkillAnatomyContract,
): Pick<AnalyzedSkill, "nodes" | "edges"> => {
  const m = src.match(/```mermaid\n([\s\S]*?)```/);
  if (m === null) return { nodes: [], edges: [] };
  const block = m[1]!;
  const subgraph = anatomy.digraph.subgraph;
  const headerRe = new RegExp(subgraph.headerPattern);
  const nodes: DigraphNode[] = [];
  const seen = new Set<string>();
  const edges: DigraphEdge[] = [];
  const nodeRe = /(\w+)\[([^\]]+)\]|(\w+)\{([^}]+)\}|(\w+)\(\(([^)]+)\)\)/g;
  const edgeRe = /(\w+)(?:\[[^\]]*\]|\{[^}]*\}|\(\([^)]*\)\))?\s*-->\s*(?:\|([^|]*)\|)?\s*(\w+)/g;
  let owner: string | null = null;
  for (const line of block.split("\n")) {
    const header = headerRe.exec(line);
    if (header !== null) {
      const id = header[1]!;
      const label = header[2]!.trim();
      if (!seen.has(id)) {
        seen.add(id);
        nodes.push({ id, type: "rect", label, subgraph: null, compound: true });
      }
      owner = id;
      continue;
    }
    if (owner !== null && line.trim() === subgraph.endKeyword) {
      owner = null;
      continue;
    }
    for (let mm = nodeRe.exec(line); mm !== null; mm = nodeRe.exec(line)) {
      const id = mm[1] ?? mm[3] ?? mm[5];
      const label = (mm[2] ?? mm[4] ?? mm[6] ?? "").trim();
      const type = mm[2] !== undefined ? "rect" : mm[4] !== undefined ? "diamond" : "terminal";
      if (id === undefined || seen.has(id)) continue;
      seen.add(id);
      nodes.push({ id, type, label, subgraph: owner, compound: false });
    }
    for (let em = edgeRe.exec(line); em !== null; em = edgeRe.exec(line)) {
      edges.push({
        from: em[1]!,
        label: (em[2] ?? "").trim(),
        to: em[3]!,
        subgraph: owner,
      });
    }
  }
  return { nodes, edges };
};

/** The `### `node`` section headers — the node-definitions' parsing record. Narrowed to the
 *  `## Node Definitions` section: a backticked `### ` line outside it is not a node definition,
 *  so the orphan judgment reads the section rather than the whole document. */
export const extractSections = (src: string, anatomy: SkillAnatomyContract): string[] => {
  const heading = anatomy.sectionRegistry.sections.nodeDefinitions.heading;
  const section = sectionText(stripFences(src), heading);
  if (section === null) return [];
  return [...section.matchAll(/^### `([^`]+)`/gm)].map((m) => m[1]!);
};

/** The digraph section's mermaid block + the trailing prose after its close fence. */
export const digraphSection = (
  src: string,
  anatomy: SkillAnatomyContract,
): { mermaid: string | null; trailing: string } => {
  const flowDigraphHeading = anatomy.sectionRegistry.sections.flowDigraph.heading;
  const start = src.indexOf(flowDigraphHeading);
  if (start === -1) return { mermaid: null, trailing: "" };
  const afterHeading = src.slice(start + flowDigraphHeading.length);
  const relEnd = afterHeading.search(/\n#{1,3} /);
  const sectionBody = relEnd === -1 ? afterHeading : afterHeading.slice(0, relEnd);
  const open = sectionBody.indexOf("```mermaid");
  const close = open === -1 ? -1 : sectionBody.indexOf("```", open + "```mermaid".length);
  const mermaid = open !== -1 && close !== -1 ? sectionBody.slice(open, close + 3) : null;
  const trailing = close === -1 ? sectionBody : sectionBody.slice(close + 3);
  return { mermaid, trailing };
};

/** The per-node definition blocks — the prose following each `### `node`` header. */
export const nodeBlocks = (src: string): AnalyzedSkill["blocks"] => {
  const blocks: AnalyzedSkill["blocks"] = [];
  for (const m of src.matchAll(/^### `([^`]+)`/gm)) {
    const rest = src.slice(m.index + m[0].length);
    const relEnd = rest.search(/\n(?=#{1,3} )/);
    blocks.push({ name: m[1]!, block: relEnd === -1 ? rest : rest.slice(0, relEnd) });
  }
  return blocks;
};

/** The full SKILL.md analysis — the parse record the anatomy assertions read. */
export const analyzeSkill = (
  name: string,
  src: string,
  anatomy: SkillAnatomyContract,
): AnalyzedSkill => {
  return {
    name,
    src,
    headings: { h2: h2Headings(src, anatomy) },
    digraph: digraphSection(src, anatomy),
    ...parseDigraph(src, anatomy),
    sections: extractSections(src, anatomy),
    blocks: nodeBlocks(src),
  };
};

/** Every string leaf of a nested declaration — the walk a consumer's label derivation reads. */
export const leafStrings = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  const leaves: string[] = [];
  for (const item of Object.values(value as Record<string, unknown>)) {
    leaves.push(...leafStrings(item));
  }
  return leaves;
};
