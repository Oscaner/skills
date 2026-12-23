// packages/skill-anatomy/src/index.ts
// The skill-anatomy contract: the plugin-independent structure grammar for a
// node-anchored SKILL.md document, declared once as data.
//
// The contract covers the section-heading allowlist, the `## Flow Digraph` mermaid
// section, the `### \`node\`` node-definition grammar, the per-node four-element
// contract, the per-discipline four-field contract, the growth boundary, the
// consumer-surface purity rule, the real-YAML front-matter rule, the blocked
// terminal convention and the check-facing diagnostic wording.
//
// Plugin-specific declarations — the skill roster, discipline families and
// carriers, authority members, author bootstrap entries, edge-condition words
// and the rendered-label provider — live on a `SkillProfile` supplied by the
// consumer of this package.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

/** The section-registry keys — the strict `## ` allowlist (public + conditional)
 *  plus the heading grammar: the node-name `### ` kind and the `# ` title kind. */
export interface AnatomySectionRegistry {
  public: readonly string[];
  conditional: readonly string[];
  sections: Readonly<Record<string, AnatomySectionRow>>;
  headingKinds: { nodeName: { pattern: string }; title: { pattern: string } };
}

/** One section registry row — the canonical heading (+ the conditional carriers). */
export interface AnatomySectionRow {
  heading: string;
  requiredCarriers?: readonly string[];
}

/** The `## Flow Digraph` content rule — mermaid-only, zero trailing prose. */
export interface AnatomyDigraph {
  sectionHeading: string;
  mermaidOnly: boolean;
  mermaidFence: string;
  nodeTypes: Readonly<Record<string, { pattern: string }>>;
  terminalStates: Readonly<Record<string, string>>;
  loopHubNode: {
    name: string;
  };
  nextLoopConditions: readonly string[];
  subgraph: {
    keyword: string;
    endKeyword: string;
    headerPattern: string;
    innerNodes: boolean;
    crossBoundaryEdges: boolean;
    scope: string;
  };
}

/** The per-node four-element contract — the `### \`node\`` definitions' bullet fields. */
export interface AnatomyNodeElements {
  [field: string]: { pattern: string };
}

/** The per-discipline four-field contract — the `### ` discipline titles' bullet fields,
 *  keyed by the display name each label prints. */
export interface AnatomyDisciplineElements {
  [field: string]: { pattern: string };
}

/** The discipline family table — the discipline title (the `### ` text, verbatim) as the key,
 *  the family it belongs to as the value. */
export interface AnatomyDisciplineFamilies {
  [title: string]: string;
}

/** The discipline carriers — the family slug as the key, the skills that must carry that
 *  family as the value. */
export interface AnatomyDisciplineCarriers {
  [family: string]: readonly string[];
}

/** The `Authority` members a discipline may name — the optional rendered-label class and the
 *  typed literals. */
export interface AnatomyAuthorityMembers {
  words?: { kind: string };
  typed: readonly string[];
}

/** The node-definition grammar — the `### \`node\`` heading kind + the extension rule. */
export interface AnatomyNodeDefinitions {
  sectionHeading: string;
  headingKind: { pattern: string };
  extensionRule: string;
}

/** The growth boundary — limits + the registered-crossings rationale registry. */
export interface AnatomyGrowthBoundary {
  nodeLimit: number;
  edgeLimit: number;
  registry: { crossings: Record<string, unknown> };
}

/** The consumer-surface purity rule — the forbidden narrative-heading regression pins. */
export interface AnatomyConsumerPurity {
  forbiddenNarrativeHeads: readonly string[];
  zeroTraceRule: string;
}

/** The frontmatter-validity rule — every shipped SKILL.md's YAML frontmatter block must
 *  parse under a real YAML parser. */
export interface AnatomyFrontmatter {
  fence: string;
  rule: string;
}

/** The author-entry bootstrap surface — the flow's content-authoring entry nodes and the
 *  skeleton bootstrap literal each one's Do must carry. */
export interface AnatomyAuthorBootstrap {
  entries: readonly { skill: string; node: string }[];
  skeletonCommandPattern?: string;
}

/** One roster row — a shipped skill, named by its directory. */
export interface SkillRosterRow {
  /** The skill's role in the workflow normalization. */
  role: "orchestrator" | "spec-writer" | "executor" | "utility";
  /** The flow family the guard asserts. */
  family: "loop" | "close" | "onepass";
}

/** The rendered-label provider a profile injects — the labels the host prints, derived
 *  from the host's own declaration faces rather than re-listed here. */
export interface SkillLabelProvider {
  renderedLabels: () => readonly string[];
}

/** The plugin-independent skill-anatomy contract — the structure facts the checks consume. */
export interface SkillAnatomyContract {
  sectionRegistry: AnatomySectionRegistry;
  disciplineStage: "seeded" | "closed";
  disciplineSection: string;
  digraph: AnatomyDigraph;
  nodeDefinitions: AnatomyNodeDefinitions;
  nodeElements: AnatomyNodeElements;
  disciplineElements: AnatomyDisciplineElements;
  blockedTerminal: { stateToken: string; requires: readonly string[] };
  growthBoundary: AnatomyGrowthBoundary;
  consumerPurity: AnatomyConsumerPurity;
  frontmatter: AnatomyFrontmatter;
  wording: Readonly<Record<string, string>>;
}

/** The plugin-specific data a consumer supplies beside the shared anatomy contract. */
export interface SkillProfile {
  roster: Readonly<Record<string, SkillRosterRow>>;
  disciplineFamilies: AnatomyDisciplineFamilies;
  disciplineCarriers: AnatomyDisciplineCarriers;
  authorityMembers: AnatomyAuthorityMembers;
  authorBootstrap: AnatomyAuthorBootstrap;
  edgeConditionWords: readonly string[];
  labelProvider?: SkillLabelProvider;
}

/** One parsed digraph node — the subgraph ownership plus whether it is a compound subgraph
 *  node itself. Ownership follows the declaration position inside a `subgraph` block; an edge
 *  written outside the block never changes it. */
export interface DigraphNode {
  id: string;
  type: "rect" | "diamond" | "terminal";
  label: string;
  subgraph: string | null;
  compound: boolean;
}

/** One parsed digraph edge — `subgraph` names the block that declared the edge, `null` when the
 *  edge sits outside every subgraph block (a cross-boundary edge keeps its declaring block). */
export interface DigraphEdge {
  from: string;
  label: string;
  to: string;
  subgraph: string | null;
}

/** An analyzed SKILL.md — the parse record the anatomy assertions read. */
export interface AnalyzedSkill {
  name: string;
  src: string;
  headings: { h2: string[] };
  digraph: { mermaid: string | null; trailing: string };
  nodes: DigraphNode[];
  edges: DigraphEdge[];
  sections: string[];
  blocks: Array<{ name: string; block: string }>;
}

/** One finding of the anatomy check — the label + the skill attribution. */
export interface AnatomyFinding {
  label: string;
  skill: string;
}

/** One discipline block inside `## Disciplines` — its `### ` title text and the four field
 *  values keyed by display name (`null` = the label line is absent, `""` = the label line is
 *  there and its value is empty). */
export interface DisciplineBlock {
  title: string;
  values: Record<string, string | null>;
}

/** One partition row — a discipline's family (derived by `check()` from the profile's
 *  `disciplineFamilies`), its `Applies to` reading and the three field values arm (c) compares. */
export interface DisciplineRow {
  skill: string;
  family: string;
  applies: string;
  rule: string;
  reason: string;
  authority: string;
}

/** The leading `---` front-matter block, read once. `open`/`close` are line indices — `-1`
 *  means no leading block (`open`) or an unclosed one (`close`); `block` holds the fenced bytes
 *  and `body` the source after the close fence. */
interface FrontmatterRead {
  open: number;
  close: number;
  block: string | null;
  body: string;
}

/** One `## ` heading line with its offset in the fence-stripped body. */
interface H2Line {
  heading: string;
  start: number;
  end: number;
}

/** The section-heading registry — the strict `## `/`### ` allowlist (public +
 *  conditional sections + the heading grammar: the node-name `### ` kind and the `# `
 *  title kind). */
const SECTION_REGISTRY = {
  public: ["flowDigraph", "nodeDefinitions", "invariants", "failureModes", "disciplines"],
  conditional: [],
  sections: {
    flowDigraph: { heading: "## Flow Digraph" },
    nodeDefinitions: { heading: "## Node Definitions" },
    invariants: { heading: "## Invariants" },
    failureModes: { heading: "## Failure Modes" },
    disciplines: { heading: "## Disciplines" },
  },
  headingKinds: {
    nodeName: { pattern: "^### `[^`]+`$" },
    title: { pattern: "^# .+$" },
  },
} as const;

/** The shared skill-anatomy contract — one typed constant: the structure facts plus the
 *  diagnostic wording the checks quote (single source, never a check literal). */
export const SKILL_ANATOMY = {
  sectionRegistry: SECTION_REGISTRY,
  disciplineStage: "closed",
  disciplineSection: "disciplines",
  digraph: {
    sectionHeading: "## Flow Digraph",
    mermaidOnly: true,
    mermaidFence: "```mermaid",
    nodeTypes: {
      operator: { pattern: "^\\w+\\[.*\\]$" },
      decision: { pattern: "^\\w+\\{.*\\}$" },
      terminal: { pattern: "^\\w+\\(\\(.*\\)\\)$" },
    },
    terminalStates: { blocked: "BLOCKED", approved: "APPROVED" },
    loopHubNode: { name: "NEXT-LOOP" },
    nextLoopConditions: ["until next is terminal", "no next"],
    subgraph: {
      keyword: "subgraph",
      endKeyword: "end",
      headerPattern: "^\\s*subgraph\\s+(\\w+)\\[([^\\]]+)\\]\\s*$",
      innerNodes: true,
      crossBoundaryEdges: true,
      scope: "flowDigraph",
    },
  },
  nodeDefinitions: {
    sectionHeading: "## Node Definitions",
    headingKind: { pattern: "^### `[^`]+`$" },
    extensionRule: "prose sections map one-to-one to graph nodes",
  },
  nodeElements: {
    do: { pattern: "^- \\*\\*Do\\*\\*:" },
    read: { pattern: "^- \\*\\*Read\\*\\*:" },
    exit: { pattern: "^- \\*\\*Exit\\*\\*:" },
    fail: { pattern: "^- \\*\\*Fail\\*\\*:" },
  },
  disciplineElements: {
    "Applies to": { pattern: "^- \\*\\*Applies to\\*\\*:" },
    Rule: { pattern: "^- \\*\\*Rule\\*\\*:" },
    Reason: { pattern: "^- \\*\\*Reason\\*\\*:" },
    Authority: { pattern: "^- \\*\\*Authority\\*\\*:" },
  },
  blockedTerminal: {
    stateToken: "BLOCKED",
    requires: ["blocking reason", "recovery action", "no silent fallback"],
  },
  growthBoundary: {
    nodeLimit: 15,
    edgeLimit: 17,
    registry: {
      crossings: {
        "lexis-argument":
          "The six argument-planning nodes, the six argument-audit nodes, the two upstream drafting sessions and the lexis-polish call each need their own node; compressing them would blur task boundaries.",
        "lexis-exposition":
          "The six explanation-planning nodes, the six explanation-audit nodes, the two upstream writing sessions and the lexis-polish call each need their own node; compressing them would blur task boundaries.",
      } as Record<string, string>,
    },
  },
  consumerPurity: {
    forbiddenNarrativeHeads: ["## Flow size note", "## Full Flow Refactor Rationale"],
    zeroTraceRule: "zero trace in the consumer skill",
  },
  frontmatter: {
    fence: "---",
    rule: "every SKILL.md frontmatter block must parse under a real YAML parser — an unquoted `: ` in a scalar makes the block unparseable and the harness silently drops the skill",
  },
  wording: {
    registryRule:
      "the section-heading registry is a STRICT allowlist — a registry-external heading is a BLOCK because an undefined section is uncertainty on the consumer's real entry surface",
    headingKindRule:
      "every `### ` heading inside the `## Node Definitions` section is a backticked node-name heading (a node-definitions entry) — any other `### ` form there is registry-external → BLOCK; outside that section a `### ` heading is a discipline title, judged by the discipline family closure, and every other `### ` form is registry-external → BLOCK",
    digraphContentRule:
      "the Flow Digraph section carries EXACTLY ONE mermaid block and ZERO trailing prose — a flow intro line below the mermaid is redundant narration, forbidden on the consumer surface",
    nodeElementRule:
      "the per-node four-element contract — every node definition's prose carries Do / Read / Exit / Fail; a node missing any of the four elements is structurally incomplete",
    nodeDefinitionRule:
      "every digraph operator node has a definition heading and every definition heading names a digraph operator node (bidirectional completeness) — orphans and dangling nodes fail",
    growthRule:
      "crossing the growth boundary requires a rationale registered in this contract's growth registry — NEVER inside the consumer-shipped SKILL.md (consumer-surface purity)",
    purityRule:
      "SKILL.md is an instruction document — growth/refactor narrative headings are forbidden in ANY form; the rationale surface lives here, the consumer skill carries zero trace",
    closedSetRule:
      "the skills are a CLOSED set registered in the profile's roster — the directory scan must carry exactly these members: an extra member is a new skill entering without registration, a missing member is a retired skill leaving without a plan entry",
    loopShapeRule:
      "the five-chain unified skeleton — every loop-family skill digraph carries the shared NEXT-LOOP hub; in skeleton v3 the hub is a COMPOUND subgraph node (`subgraph L[NEXT-LOOP] … end`) with inner dispatch-round nodes, and keeps TWO out-edges on the compound node itself (the `until next is terminal` self-loop · the `no next` BLOCKED face) and NO handoff-* terminal — its closure routes through the engine's next face (the dissolved handoff, D33); inner nodes are declared inside the block and belong to that compound node, cross-boundary edges are allowed, and an edge outside the block never changes ownership (digraph↔Node Definitions↔text-reference consistency, shared node names must never drift)",
    enderShapeRule:
      "the explicit no-self-loop exceptions — a closer skill ends at the finish semantic gate + terminal, a one-shot review procedure is one-pass, a forked-routing one-pass flow stays one-pass; a NEXT-LOOP self-loop in any of them is a shape violation",
    edgeConditionRule:
      "decision edges carry explicit condition labels — the NEXT-LOOP compound hub's two pinned out-edges ARE the loop conditions (`until next is terminal` → self-loop · `no next` → BLOCKED) and every edge out of a decision node is condition-labeled; the allowlist governs the compound hub's pinned out-edges and the inner subgraph edges (`review` · `fix` · `next-wave` · `backfill?`), while `tracked` / `untracked` and other skills' local labels sit outside it; an unlabeled decision edge, a bare NEXT-LOOP self-loop, a compound hub out-edge count/condition that deviates from the pinned shape, or a governed inner edge label outside the allowlist is a shape violation",
    routeFactRule:
      "the `next:` face renders through the word table's template rows — a pipeline `ref` renders the `route to {ref} skill` instruction phrase, a `literal` a cdd command string, a `done` the bare terminal word; a full cdd command string never follows the next: token on a line; BLOCKED/TIMEOUT carry no next line and are not consumed as next steps",
  },
} as const satisfies SkillAnatomyContract;

/** RegExp-escape a literal (the schema-contract patterns are quoted verbatim). */
const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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
export const structureBody = (src: string, anatomy: SkillAnatomyContract = SKILL_ANATOMY): string =>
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
export const h2Headings = (src: string, anatomy: SkillAnatomyContract = SKILL_ANATOMY): string[] =>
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
 *  skeleton v3 subgraph scope: `subgraph ID[Label]` opens a compound node whose block declares
 *  inner nodes, `end` closes it, and edges may cross the boundary. Ownership is the node's
 *  declaration position, never an edge written outside the block. */
export const parseDigraph = (
  src: string,
  anatomy: SkillAnatomyContract = SKILL_ANATOMY,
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
export const extractSections = (src: string, nodeDefinitionsHeading: string): string[] => {
  const section = sectionText(stripFences(src), nodeDefinitionsHeading);
  if (section === null) return [];
  return [...section.matchAll(/^### `([^`]+)`/gm)].map((m) => m[1]!);
};

/** The digraph section's mermaid block + the trailing prose after its close fence. */
export const digraphSection = (
  src: string,
  flowDigraphHeading: string,
): { mermaid: string | null; trailing: string } => {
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
  anatomy: SkillAnatomyContract = SKILL_ANATOMY,
): AnalyzedSkill => {
  const flowDigraphHeading = anatomy.sectionRegistry.sections.flowDigraph.heading;
  const nodeDefinitionsHeading = anatomy.sectionRegistry.sections.nodeDefinitions.heading;
  return {
    name,
    src,
    headings: { h2: h2Headings(src, anatomy) },
    digraph: digraphSection(src, flowDigraphHeading),
    ...parseDigraph(src, anatomy),
    sections: extractSections(src, nodeDefinitionsHeading),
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

/** The engine-call shape a `Do` block carries when its node is a dispatch-face node. The shape
 *  itself excludes a `/`-prefixed skill reference and a bare verb in negative prose, so no
 *  second exclusion list exists. */
const ENGINE_CALL = /@latest\s+(?:implement|review|fix)\b/;

/** SkillAnatomyCheck — the anatomy judging driven by a plugin profile and a skills root. The
 *  generic structure grammar comes from the shared `SKILL_ANATOMY`; plugin-specific roster,
 *  discipline families and carriers, authority members, author bootstrap entries, edge-condition
 *  words and the optional rendered-label provider come from the profile. The constructor
 *  discovers the live skills; check() returns the aggregated findings (empty = pass). */
export class SkillAnatomyCheck {
  readonly #profile: SkillProfile;
  readonly #skillsRoot: string;
  readonly #findings: AnatomyFinding[] = [];

  constructor(profile: SkillProfile, skillsRoot: string) {
    this.#profile = profile;
    this.#skillsRoot = skillsRoot;
  }

  /** Run the whole anatomy judgment over the live skills — the aggregated findings. */
  check(): AnatomyFinding[] {
    this.#findings.length = 0;
    const anatomy = SKILL_ANATOMY;
    const profile = this.#profile;
    const skillsRoot = this.#skillsRoot;
    const skillDirs = readdirSync(skillsRoot, { withFileTypes: true })
      .filter((ent) => ent.isDirectory())
      .map((ent) => ent.name);

    const reg = anatomy.sectionRegistry;
    const SECTION_HEADINGS = Object.fromEntries(
      Object.entries(reg.sections).map(([key, node]) => [key, node.heading]),
    ) as Record<string, string>;
    const GROWTH_NODE_LIMIT = anatomy.growthBoundary.nodeLimit;
    const GROWTH_EDGE_LIMIT = anatomy.growthBoundary.edgeLimit;
    const REGISTERED_CROSSINGS = Object.keys(anatomy.growthBoundary.registry.crossings);
    const FORBIDDEN_HEADS = anatomy.consumerPurity.forbiddenNarrativeHeads.map(
      (h) => new RegExp(`^${escapeRegExp(h)}$`, "m"),
    );
    const ELEMENT_PATTERNS = Object.fromEntries(
      Object.entries(anatomy.nodeElements).map(([field, node]) => [
        field,
        new RegExp(node.pattern, "m"),
      ]),
    ) as Record<string, RegExp>;

    const rows: DisciplineRow[] = [];
    const rowsBySkill = new Map<string, DisciplineRow[]>();

    for (const name of skillDirs) {
      const skillPath = path.join(skillsRoot, name, "SKILL.md");
      const an = analyzeSkill(name, readFileSync(skillPath, "utf8"), anatomy);

      const known = new Set(Object.values(SECTION_HEADINGS));
      for (const h of an.headings.h2.filter((h) => !known.has(h))) {
        this.#findings.push({ label: `unregistered \`## \` heading(s): "${h}"`, skill: name });
      }
      for (const label of SkillAnatomyCheck.publicSectionProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.titleProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.disciplinePresenceProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.disciplineFamilyProblem(an.src, profile, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.appliesToProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.authorityMemberProblem(an.src, profile, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.headingKindProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      const ownRows = SkillAnatomyCheck.#partitionRows(name, an.src, profile, anatomy);
      rowsBySkill.set(name, ownRows);
      rows.push(...ownRows);

      if (an.digraph.mermaid === null) {
        this.#findings.push({
          label: "the Flow Digraph section carries no mermaid block",
          skill: name,
        });
      } else if (an.digraph.trailing.trim() !== "") {
        this.#findings.push({
          label: `prose after the mermaid block ("${an.digraph.trailing.trim().split("\n")[0]}")`,
          skill: name,
        });
      }

      for (const label of SkillAnatomyCheck.nodeCompletenessProblem(an)) {
        this.#findings.push({ label, skill: name });
      }

      for (const { name: nodeName, block } of an.blocks) {
        for (const [field, re] of Object.entries(ELEMENT_PATTERNS)) {
          if (!re.test(block)) {
            this.#findings.push({
              label: `node \`${nodeName}\` missing its **${field}:** element`,
              skill: name,
            });
          }
        }
      }

      if (/^#{1,2} Rules$/m.test(an.src)) {
        this.#findings.push({ label: 'found standalone "## Rules" heading', skill: name });
      }
      if (/^#{1,2} Red Flags$/m.test(an.src)) {
        this.#findings.push({ label: 'found standalone "## Red Flags" heading', skill: name });
      }

      const row = profile.roster[name];
      if (row !== undefined) {
        this.#familyShapeFindings(name, an, row.family, anatomy);
      }

      this.#edgeConditionFindings(name, an, profile, row, anatomy);
      for (const line of an.src.split("\n")) {
        const station = line.indexOf("next:");
        if (station === -1) continue;
        if (/cdd (implement|review|fix|base|schema|issue)(\s|[`"])/.test(line.slice(station))) {
          this.#findings.push({
            label: "a full command string follows the next: token on the line",
            skill: name,
          });
        }
      }

      this.#authorBootstrapFindings(name, an, profile);

      this.#frontmatterFindings(name, an.src, anatomy);
    }

    const registered = Object.keys(profile.roster).sort();
    const discovered = [...skillDirs].sort();
    for (const name of registered.filter((name) => !discovered.includes(name))) {
      this.#findings.push({ label: `missing registered skill: ${name}`, skill: name });
    }
    for (const name of discovered.filter((name) => !registered.includes(name))) {
      this.#findings.push({ label: `unregistered skill directory: ${name}`, skill: name });
    }

    for (const name of skillDirs) {
      const skillPath = path.join(skillsRoot, name, "SKILL.md");
      const an = analyzeSkill(name, readFileSync(skillPath, "utf8"), anatomy);
      const edgeKeys = new Set(an.edges.map((e) => `${e.from}|${e.label}|${e.to}`));
      const nodeCount = an.nodes.length;
      const edgeCount = edgeKeys.size;
      if (
        (nodeCount > GROWTH_NODE_LIMIT || edgeCount > GROWTH_EDGE_LIMIT) &&
        !REGISTERED_CROSSINGS.includes(name)
      ) {
        this.#findings.push({
          label: `digraph (${nodeCount} nodes · ${edgeCount} edges) crosses the growth boundary`,
          skill: name,
        });
      }
      for (const re of FORBIDDEN_HEADS) {
        if (re.test(an.src)) {
          this.#findings.push({
            label: `consumer-surface purity — the SKILL.md carries a growth/refactor narrative heading "${re.source}"`,
            skill: name,
          });
        }
      }
    }

    this.#findings.push(...SkillAnatomyCheck.carrierPresenceProblem(rowsBySkill, profile));
    this.#findings.push(...SkillAnatomyCheck.familyEquality(rows));

    return this.#findings;
  }

  /** The unified-skeleton family-shape findings — the loop family carries the shared hub +
   *  its single self-loop and no closure terminal; the close/onepass families are the explicit
   *  no-self-loop exceptions. */
  #familyShapeFindings(
    name: string,
    an: AnalyzedSkill,
    family: "loop" | "close" | "onepass",
    anatomy: SkillAnatomyContract,
  ): void {
    const hub = anatomy.digraph.loopHubNode.name;
    const hubNode = an.nodes.find((n) => n.label === hub);
    const hubSelfLoop =
      hubNode !== undefined && an.edges.some((e) => e.from === hubNode.id && e.to === hubNode.id);
    if (family === "loop") {
      if (hubNode === undefined) {
        this.#findings.push({ label: `missing the shared ${hub} hub`, skill: name });
      } else {
        if (!hubNode.compound) {
          this.#findings.push({
            label: `the ${hub} hub is not a compound subgraph node`,
            skill: name,
          });
        }
        if (!hubSelfLoop) {
          this.#findings.push({ label: `the ${hub} hub carries no single self-loop`, skill: name });
        }
      }
    } else {
      if (hubSelfLoop) {
        this.#findings.push({
          label: `the no-self-loop family carries a ${hub} self-loop`,
          skill: name,
        });
      }
      if (
        family === "close" &&
        !an.nodes.some((n) => n.type === "diamond" && n.label.startsWith("finish"))
      ) {
        this.#findings.push({
          label: "the close family is missing its finish semantic gate",
          skill: name,
        });
      }
    }
  }

  /** The edge-condition contract findings — every edge out of a decision node carries a label,
   *  and the loop family's hub shape is read against the profile's edge-condition words. */
  #edgeConditionFindings(
    name: string,
    an: AnalyzedSkill,
    profile: SkillProfile,
    row: SkillRosterRow | undefined,
    anatomy: SkillAnatomyContract,
  ): void {
    for (const label of SkillAnatomyCheck.edgeConditionProblem(an, profile, anatomy, row)) {
      this.#findings.push({ label, skill: name });
    }
  }

  /** The bidirectional node ↔ definition completeness — every rect node owes a backticked
   *  `### ` definition, and every backticked section names a digraph node. */
  static nodeCompletenessProblem(an: AnalyzedSkill): string[] {
    const labels: string[] = [];
    const nodeLabels = new Set(an.nodes.filter((n) => n.type === "rect").map((n) => n.label));
    const diamonds = new Set(an.nodes.filter((n) => n.type === "diamond").map((n) => n.label));
    for (const n of an.nodes.filter((n) => n.type === "rect" && !an.sections.includes(n.label))) {
      labels.push(`dangling node without a \`### \`node\`\` definition: "${n.label}" (id=${n.id})`);
    }
    for (const s of an.sections.filter((s) => !nodeLabels.has(s) && !diamonds.has(s))) {
      labels.push(`orphan \`### \` section with no digraph node: \`${s}\``);
    }
    return labels;
  }

  /** The edge-condition contract findings — every edge out of a decision node carries an
   *  explicit condition label; the loop hub compound node carries exactly two pinned out-edges
   *  whose labels are in the profile's edge-condition word set, and the allowlist also governs
   *  the labeled edges touching an inner subgraph node. */
  static edgeConditionProblem(
    an: AnalyzedSkill,
    profile: SkillProfile,
    anatomy: SkillAnatomyContract = SKILL_ANATOMY,
    row?: SkillRosterRow,
  ): string[] {
    const labels: string[] = [];
    const labelId = new Map<string, string>();
    const idLabel = new Map<string, string>();
    const innerIds = new Set<string>();
    for (const node of an.nodes) {
      labelId.set(node.label, node.id);
      idLabel.set(node.id, node.label);
      if (node.subgraph !== null) innerIds.add(node.id);
    }
    const diamondIds = new Set(an.nodes.filter((n) => n.type === "diamond").map((n) => n.id));

    for (const edge of an.edges) {
      if (diamondIds.has(edge.from) && edge.label === "") {
        labels.push(`unlabeled decision edge ${edge.from} → ${edge.to}`);
      }
    }

    const familyRow = row ?? profile.roster[an.name];
    if (familyRow === undefined || familyRow.family !== "loop") return labels;

    const hub = anatomy.digraph.loopHubNode.name;
    const hubId = labelId.get(hub);
    if (hubId === undefined) return labels;
    const conditions = profile.edgeConditionWords;
    const out = an.edges.filter((e) => e.from === hubId);

    const selfLoop = an.edges.find((e) => e.from === hubId && e.to === hubId);
    const noNext = out.find((e) => e.label === "no next");
    if (selfLoop === undefined || selfLoop.label !== "until next is terminal") {
      labels.push(
        `the ${hub} self-loop must carry the pinned condition label "until next is terminal"`,
      );
    }
    if (noNext === undefined || !(idLabel.get(noNext.to) ?? "").startsWith("BLOCKED")) {
      labels.push(`the ${hub} failure face must be the "no next" edge into the BLOCKED terminal`);
    }
    const expectedOut = 2;
    if (out.length !== expectedOut) {
      labels.push(
        `the ${hub} hub carries ${out.length} out-edge(s), expected exactly the ${expectedOut} pinned`,
      );
    }
    for (const edge of out) {
      if (!conditions.includes(edge.label)) {
        labels.push(
          `the ${hub} out-edge label "${edge.label}" is outside the engine-lexicon pinned phrases`,
        );
      }
    }
    for (const edge of an.edges) {
      if (edge.from === hubId) continue;
      if (edge.label === "") continue;
      if (!innerIds.has(edge.from) && !innerIds.has(edge.to)) continue;
      if (conditions.includes(edge.label)) continue;
      labels.push(
        `the inner subgraph edge label "${edge.label}" is outside the engine-lexicon pinned phrases`,
      );
    }
    return labels;
  }

  /** The author-entry bootstrap findings: for each registered content-authoring entry (this
   *  skill's own entries only), the node's definition block must carry its skeleton bootstrap
   *  literal. */
  #authorBootstrapFindings(name: string, an: AnalyzedSkill, profile: SkillProfile): void {
    const pattern = profile.authorBootstrap.skeletonCommandPattern;
    const re = pattern === undefined ? null : new RegExp(pattern);
    for (const entry of profile.authorBootstrap.entries) {
      if (entry.skill !== name) continue;
      const block = an.blocks.find((b) => b.name === entry.node);
      if (block === undefined) {
        this.#findings.push({
          label: `the registered author-entry node \`${entry.node}\` has no definition block`,
          skill: name,
        });
      } else if (re !== null && !re.test(block.block)) {
        this.#findings.push({
          label: `the author-entry node \`${entry.node}\` is missing its skeleton bootstrap literal (\`${pattern}\`)`,
          skill: name,
        });
      }
    }
  }

  /** The frontmatter-validity findings: extract the leading `---`-fenced block and parse it
   *  with a real YAML parser; a parse failure is a finding, and a missing block is a finding
   *  too. */
  #frontmatterFindings(name: string, src: string, anatomy: SkillAnatomyContract): void {
    const problem = SkillAnatomyCheck.frontmatterProblem(src, anatomy);
    if (problem !== null) this.#findings.push({ label: problem, skill: name });
  }

  /** The public-section presence judgment — the four registry sections are required at every
   *  stage, and the discipline section joins them at the shipped `closed` stage. */
  static publicSectionProblem(
    src: string,
    anatomy: SkillAnatomyContract = SKILL_ANATOMY,
  ): string[] {
    const reg = anatomy.sectionRegistry;
    const present = new Set(h2Headings(src, anatomy));
    const labels: string[] = [];
    for (const key of reg.public) {
      if (key === anatomy.disciplineSection && anatomy.disciplineStage !== "closed") continue;
      const heading = reg.sections[key]?.heading;
      if (heading !== undefined && !present.has(heading)) {
        labels.push(`missing public section \`${heading}\``);
      }
    }
    return labels;
  }

  /** The `# ` title-domain judgment — two judgments over one window (after the front-matter
   *  fence, before the first `## ` line): exactly one non-empty `# ` title, and no other
   *  non-empty preamble text at the `closed` stage. */
  static titleProblem(src: string, anatomy: SkillAnatomyContract = SKILL_ANATOMY): string[] {
    const body = structureBody(src, anatomy);
    const firstH2 = body.search(/^## /m);
    const window = firstH2 === -1 ? body : body.slice(0, firstH2);
    const lines = window.split("\n");
    const titles = lines.filter((line) => line.startsWith("# "));
    if (titles.length === 0) return ['title: missing the "# " heading'];
    if (titles.length > 1) return ['title: more than one "# " heading'];
    const titlePattern = new RegExp(anatomy.sectionRegistry.headingKinds.title.pattern);
    if (!titlePattern.test(titles[0]!.trim())) return ['title: empty "# " heading'];
    if (anatomy.disciplineStage !== "closed") return [];
    const stray = lines.filter(
      (line) => line.trim() !== "" && !line.startsWith("# ") && !line.startsWith("### "),
    );
    return stray.length === 0
      ? []
      : ['title: non-empty text between the front-matter fence and the first "## " heading'];
  }

  /** The four-field presence judgment — every declared discipline field must carry a non-empty
   *  value in every discipline block. */
  static disciplinePresenceProblem(
    src: string,
    anatomy: SkillAnatomyContract = SKILL_ANATOMY,
  ): string[] {
    const labels: string[] = [];
    for (const { title, values } of SkillAnatomyCheck.#disciplineBlocks(src, anatomy)) {
      for (const [field, value] of Object.entries(values)) {
        if (value === null) labels.push(`discipline ${title}: missing its **${field}** field`);
        else if (value === "") labels.push(`discipline ${title}: empty **${field}**`);
      }
    }
    return labels;
  }

  /** Arm (a) — the discipline-title closure: every `### ` discipline title carries a row in the
   *  profile's `disciplineFamilies`. */
  static disciplineFamilyProblem(
    src: string,
    profile: SkillProfile,
    anatomy: SkillAnatomyContract = SKILL_ANATOMY,
  ): string[] {
    return SkillAnatomyCheck.#disciplineBlocks(src, anatomy)
      .filter(({ title }) => SkillAnatomyCheck.#familyOf(title, profile) === null)
      .map(
        ({ title }) =>
          `arm (a): discipline title "${title}" carries no row in the discipline family table`,
      );
  }

  /** The CARRIER arm — the profile's `disciplineCarriers` declares which skills owe which
   *  family, and this reads that declaration as the outer iteration. */
  static carrierPresenceProblem(
    rowsBySkill: ReadonlyMap<string, readonly DisciplineRow[]>,
    profile: SkillProfile,
  ): AnatomyFinding[] {
    const findings: AnatomyFinding[] = [];
    for (const [family, carriers] of Object.entries(profile.disciplineCarriers)) {
      for (const carrier of carriers) {
        const ownRows = rowsBySkill.get(carrier);
        if (ownRows === undefined) {
          findings.push({
            label: `carrier: ${carrier} is declared a carrier of family ${family} and names no skill`,
            skill: carrier,
          });
        } else if (!ownRows.some((row) => row.family === family)) {
          findings.push({
            label: `carrier: ${carrier} is a declared carrier of family ${family} and carries none of it`,
            skill: carrier,
          });
        }
      }
    }
    return findings;
  }

  /** Arm (b) — the two-way `Applies to` judgment: existence against the digraph's node labels
   *  and coverage of every dispatch node. */
  static appliesToProblem(src: string, anatomy: SkillAnatomyContract = SKILL_ANATOMY): string[] {
    if (SkillAnatomyCheck.#disciplineSection(src, anatomy) === null) return [];
    const labels: string[] = [];
    const nodeLabels = new Set(
      parseDigraph(src, anatomy)
        .nodes.filter((node) => node.type !== "terminal")
        .map((node) => node.label),
    );
    const blocks = SkillAnatomyCheck.#disciplineBlocks(src, anatomy);
    const named = new Set<string>();
    for (const { values } of blocks) {
      for (const name of SkillAnatomyCheck.#appliesToNames(values)) named.add(name);
    }
    for (const { title, values } of blocks) {
      for (const name of SkillAnatomyCheck.#appliesToNames(values)) {
        if (nodeLabels.has(name)) continue;
        labels.push(
          `arm (b) existence: discipline ${title}: Applies to value \`${name}\` names no node of this skill's digraph`,
        );
      }
    }
    for (const { name, block } of nodeBlocks(src)) {
      const doText = SkillAnatomyCheck.#doElementText(block, anatomy);
      if (doText === null || !ENGINE_CALL.test(doText)) continue;
      if (named.has(name)) continue;
      labels.push(
        `arm (b) coverage: dispatch node \`${name}\` is named by no discipline's Applies to`,
      );
    }
    return labels;
  }

  /** Arm (c) — the same-family equation over the derived partition rows; each row carries its
   *  own `skill`. */
  static familyEquality(rows: readonly DisciplineRow[]): AnatomyFinding[] {
    const findings: AnatomyFinding[] = [];
    const groups = new Map<string, DisciplineRow[]>();
    for (const row of rows) {
      if (row.family === "") continue;
      const group = groups.get(row.family);
      if (group === undefined) groups.set(row.family, [row]);
      else group.push(row);
    }
    for (const [family, group] of groups) {
      const head = group[0]!;
      for (const row of group.slice(1)) {
        for (const field of ["rule", "reason", "authority"] as const) {
          if (head[field] === row[field]) continue;
          findings.push({
            label: `arm (c): family ${family}: **${field}** differs between ${head.skill} and ${row.skill}`,
            skill: row.skill,
          });
        }
      }
    }
    return findings;
  }

  /** Arm (d) — the `Authority` member judgment inside the profile: a `words:` value's token
   *  must be a label the profile's label provider prints, and a value without that prefix must
   *  be one of the profile's typed literals. */
  static authorityMemberProblem(
    src: string,
    profile: SkillProfile,
    anatomy: SkillAnatomyContract = SKILL_ANATOMY,
  ): string[] {
    const members = new Set(profile.labelProvider?.renderedLabels() ?? []);
    const labels: string[] = [];
    for (const { title, values } of SkillAnatomyCheck.#disciplineBlocks(src, anatomy)) {
      const value = SkillAnatomyCheck.#fieldValue(values, "authority") ?? "";
      if (value === "") continue;
      if (value.startsWith("words:")) {
        const token = value.slice("words:".length);
        if (!members.has(token)) {
          labels.push(
            `arm (d): discipline ${title}: \`${value}\` names no word the engine prints to the reader`,
          );
        }
        continue;
      }
      if (!profile.authorityMembers.typed.includes(value)) {
        labels.push(
          `arm (d): discipline ${title}: \`${value}\` is neither a \`words:\` member nor a typed literal`,
        );
      }
    }
    return labels;
  }

  /** The `### ` kind judgment, narrowed per section — inside `## Node Definitions` a `### ` line
   *  must be a backticked node-name heading; inside the discipline section the titles are
   *  discipline titles; every other placement is registry-external. */
  static headingKindProblem(src: string, anatomy: SkillAnatomyContract = SKILL_ANATOMY): string[] {
    const body = structureBody(src, anatomy);
    const sections = h2LinesOf(body);
    const registry = anatomy.sectionRegistry;
    const nodeHeading = registry.sections.nodeDefinitions.heading;
    const disciplineHeading = registry.sections[anatomy.disciplineSection]?.heading;
    const nodeName = new RegExp(registry.headingKinds.nodeName.pattern);
    const labels: string[] = [];
    for (const match of body.matchAll(/^### [^\n]*$/gm)) {
      const at = match.index ?? 0;
      const owners = sections.filter((line) => line.start < at);
      const owner = owners[owners.length - 1]?.heading;
      if (owner === disciplineHeading) continue;
      const heading = match[0].trim();
      if (owner === nodeHeading && nodeName.test(heading)) continue;
      labels.push(`unregistered \`### \` heading(s): "${heading}"`);
    }
    return labels;
  }

  /** The discipline section's text — `null` when the skill carries no such section. */
  static #disciplineSection(src: string, anatomy: SkillAnatomyContract): string | null {
    const heading = anatomy.sectionRegistry.sections[anatomy.disciplineSection]?.heading;
    if (heading === undefined) return null;
    return sectionText(structureBody(src, anatomy), heading);
  }

  /** The disciplines of the discipline section — each `### ` title with the four field values
   *  read once. */
  static #disciplineBlocks(src: string, anatomy: SkillAnatomyContract): DisciplineBlock[] {
    const section = SkillAnatomyCheck.#disciplineSection(src, anatomy);
    if (section === null) return [];
    const heads = [...section.matchAll(/^### ([^\n]*)$/gm)].map((m) => ({
      title: m[1]!.trim(),
      start: m.index,
      end: m.index + m[0].length,
    }));
    return heads.map((head, i) => ({
      title: head.title,
      values: SkillAnatomyCheck.#fieldValues(section.slice(head.end, heads[i + 1]?.start), anatomy),
    }));
  }

  /** One discipline title's family — `null` when the profile's table carries no own row. */
  static #familyOf(title: string, profile: SkillProfile): string | null {
    return Object.hasOwn(profile.disciplineFamilies, title)
      ? (profile.disciplineFamilies[title] ?? null)
      : null;
  }

  /** The partition rows one skill contributes — the family derived from the profile's
   *  `disciplineFamilies`. */
  static #partitionRows(
    skill: string,
    src: string,
    profile: SkillProfile,
    anatomy: SkillAnatomyContract,
  ): DisciplineRow[] {
    return SkillAnatomyCheck.#disciplineBlocks(src, anatomy).map(({ title, values }) => ({
      skill,
      family: SkillAnatomyCheck.#familyOf(title, profile) ?? "",
      applies: SkillAnatomyCheck.#fieldValue(values, "applies") ?? "",
      rule: SkillAnatomyCheck.#fieldValue(values, "rule") ?? "",
      reason: SkillAnatomyCheck.#fieldValue(values, "reason") ?? "",
      authority: SkillAnatomyCheck.#fieldValue(values, "authority") ?? "",
    }));
  }

  /** One declared field's value from a block's value record — the field named by the row
   *  contract's own spelling (`applies` → `Applies to`). */
  static #fieldValue(values: Record<string, string | null>, field: string): string | null {
    const key = Object.keys(values).find((k) => k.split(/\s+/)[0]?.toLowerCase() === field);
    return key === undefined ? null : (values[key] ?? null);
  }

  /** One node's `Do` element text — the label line plus its continuation lines, up to the next
   *  declared element. */
  static #doElementText(block: string, anatomy: SkillAnatomyContract): string | null {
    const lines = block.split("\n");
    const doPattern = new RegExp(anatomy.nodeElements.do.pattern);
    const at = lines.findIndex((line) => doPattern.test(line));
    if (at === -1) return null;
    const elementPatterns = Object.values(anatomy.nodeElements).map(
      (element) => new RegExp(element.pattern),
    );
    const tail = lines.slice(at + 1);
    const nextElement = tail.findIndex((line) => elementPatterns.some((re) => re.test(line)));
    return [lines[at]!, ...(nextElement === -1 ? tail : tail.slice(0, nextElement))].join("\n");
  }

  /** The node names one `Applies to` value carries — a `·`-separated list, backticks optional. */
  static #appliesToNames(values: Record<string, string | null>): string[] {
    const applies = SkillAnatomyCheck.#fieldValue(values, "applies") ?? "";
    return applies
      .split("·")
      .map((part) => part.replace(/`/g, "").trim())
      .filter((name) => name !== "");
  }

  /** The four field values of one discipline block — the bytes after the declared label
   *  prefix, trimmed. `null` when no line of the block carries the label. */
  static #fieldValues(block: string, anatomy: SkillAnatomyContract): Record<string, string | null> {
    const values: Record<string, string | null> = {};
    const lines = block.split("\n");
    for (const [field, element] of Object.entries(anatomy.disciplineElements)) {
      const re = new RegExp(element.pattern);
      const line = lines.find((l) => re.test(l));
      values[field] = line === undefined ? null : line.replace(re, "").trim();
    }
    return values;
  }

  /** The frontmatter judgment as a pure static — returns the finding label, or null when the
   *  frontmatter block parses. */
  static frontmatterProblem(
    src: string,
    anatomy: SkillAnatomyContract = SKILL_ANATOMY,
  ): string | null {
    const front = readFrontmatter(src, anatomy.frontmatter.fence);
    if (front.open === -1) return "the SKILL.md carries no leading frontmatter block";
    if (front.close === -1) return "the SKILL.md frontmatter block is not closed";
    try {
      parseYaml(front.block!);
      return null;
    } catch (err) {
      const detail = err instanceof Error ? err.message.split("\n")[0] : String(err);
      return `the SKILL.md frontmatter fails real YAML parsing — ${detail} (${anatomy.frontmatter.rule})`;
    }
  }
}
