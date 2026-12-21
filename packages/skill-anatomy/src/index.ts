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

/** The `Authority` members a discipline may name — the one class plus the typed literals. */
export interface AnatomyAuthorityMembers {
  words: { kind: string };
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
  skeletonCommandPattern: string;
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
  skills: { registry: Readonly<Record<string, SkillRosterRow>> };
  disciplineFamilies: AnatomyDisciplineFamilies;
  disciplineCarriers: AnatomyDisciplineCarriers;
  authorityMembers: AnatomyAuthorityMembers;
  authorBootstrap: AnatomyAuthorBootstrap;
  edgeConditionWords: readonly string[];
  labelProvider: SkillLabelProvider;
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
      crossings: {} as Record<string, string>,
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
