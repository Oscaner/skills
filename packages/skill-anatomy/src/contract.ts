// packages/skill-anatomy/src/contract.ts
// The skill-anatomy contract, profile and result types. The contract is the plugin-independent
// structure grammar the checks read; a consumer supplies its concrete `SkillAnatomyContract`
// beside a `SkillProfile` holding the plugin-specific data. Types only — no data, no logic.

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
    selfLoopCondition: string;
    failureFaceCondition: string;
    expectedOutEdges: number;
  };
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

/** One discipline family record — the discipline title (the `### ` text, verbatim) the family
 *  carries and the skills that carry it. A discipline's identity is the `(skill, title)` pair,
 *  so one title may belong to two families whose carriers are disjoint. */
export interface AnatomyDisciplineFamily {
  title: string;
  carriers: readonly string[];
}

/** The discipline family table — the family id as the key, its record as the value. */
export interface AnatomyDisciplineFamilies {
  [family: string]: AnatomyDisciplineFamily;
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

/** The growth boundary a profile declares — the node and edge limits plus the registered
 *  crossing rationale registry, keyed by skill name. Absent means the growth-boundary check
 *  is skipped for that profile. */
export interface AnatomyGrowthBoundary {
  nodeLimit: number;
  edgeLimit: number;
  crossings?: Readonly<Record<string, string>>;
}

/** The consumer-surface purity rule — the forbidden narrative-heading regression pins and the
 *  standalone legacy headings a shipped document may not carry. */
export interface AnatomyConsumerPurity {
  forbiddenNarrativeHeads: readonly string[];
  standaloneForbiddenHeads: readonly string[];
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

/** The host-command patterns a concrete contract declares — the engine dispatch-call shape a
 *  node's `Do` block carries when it dispatches, and the route-line token that introduces a
 *  pipeline command (with the pattern a stray command string after that token matches). Both
 *  are host-specific, so the package reads them from the contract. */
export interface AnatomyHostCommands {
  dispatchCall: { pattern: string };
  nextLine: { token: string; commandPattern: string; strayCommandFinding: string };
}

/** One roster row — a shipped skill, named by its directory. */
export interface SkillRosterRow {
  /** The skill's role in the workflow normalization. */
  role: "orchestrator" | "writer" | "executor" | "utility";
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
  consumerPurity: AnatomyConsumerPurity;
  frontmatter: AnatomyFrontmatter;
  hostCommands: AnatomyHostCommands;
  wording: Readonly<Record<string, string>>;
}

/** The plugin-specific data a consumer supplies beside the shared anatomy contract. */
export interface SkillProfile {
  roster: Readonly<Record<string, SkillRosterRow>>;
  disciplineFamilies: AnatomyDisciplineFamilies;
  authorityMembers: AnatomyAuthorityMembers;
  authorBootstrap: AnatomyAuthorBootstrap;
  edgeConditionWords: readonly string[];
  growthBoundary?: AnatomyGrowthBoundary;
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
 *  `disciplineFamilies` record for this skill's `(skill, title)` row), its `Applies to` reading
 *  and the three field values arm (c) compares. */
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
export interface FrontmatterRead {
  open: number;
  close: number;
  block: string | null;
  body: string;
}

/** One `## ` heading line with its offset in the fence-stripped body. */
export interface H2Line {
  heading: string;
  start: number;
  end: number;
}
