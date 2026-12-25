// packages/skill-anatomy/src/__tests__/probe-anatomy.ts
// The shared generic probe fixtures for the package's module tests — one generic structure
// contract and one generic plugin profile the tests extend with case-specific overrides. A
// test-local helper, never re-exported from the package gate.

import type { SkillAnatomyContract, SkillProfile } from "../index.ts";

/** The probe contract — the generic structure grammar every module judgment receives. */
export const PROBE_ANATOMY: SkillAnatomyContract = {
  sectionRegistry: {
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
  },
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
    loopHubNode: {
      name: "NEXT-LOOP",
      selfLoopCondition: "until next is terminal",
      failureFaceCondition: "no next",
      expectedOutEdges: 2,
    },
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
  consumerPurity: {
    forbiddenNarrativeHeads: ["## Flow size note", "## Full Flow Refactor Rationale"],
    standaloneForbiddenHeads: ["Rules", "Red Flags"],
    zeroTraceRule: "zero trace in the consumer skill",
  },
  frontmatter: {
    fence: "---",
    rule: "every SKILL.md frontmatter block must parse under a real YAML parser",
  },
  hostCommands: {
    dispatchCall: { pattern: "@latest\\s+(?:implement|review|fix)\\b" },
    nextLine: {
      token: "next:",
      commandPattern: 'probe (implement|review|fix)(\\s|[`"])',
      strayCommandFinding: "a full command string follows the next: token on the line",
    },
  },
  wording: {},
};

/** The probe profile — the generic plugin data the module judgments read beside the contract; a
 *  test extends this base with its case-specific fields. */
export const PROBE_PROFILE: SkillProfile = {
  roster: {},
  disciplineFamilies: {},
  disciplineCarriers: {},
  authorityMembers: { typed: [] },
  authorBootstrap: { entries: [] },
  edgeConditionWords: [],
};

/** A mermaid flow over the node limit — sixteen chained nodes. */
export const overNodeLimitMermaid = (): string[] => {
  const ids = Array.from({ length: 16 }, (_, i) => `n${i}`);
  return [
    "flowchart TD",
    ...ids.slice(0, -1).map((id, i) => `  ${id}[${id}] --> ${ids[i + 1]}[${ids[i + 1]}]`),
  ];
};

/** A mermaid flow over the edge limit with ten nodes — eighteen distinct edges. */
export const overEdgeLimitMermaid = (): string[] => {
  const ids = Array.from({ length: 10 }, (_, i) => `n${i}`);
  const edges: string[] = [];
  for (let i = 0; i < ids.length - 1; i += 1) {
    edges.push(`  ${ids[i]}[${ids[i]}] --> ${ids[i + 1]}[${ids[i + 1]}]`);
  }
  for (let i = 0; i < ids.length - 2; i += 1) {
    edges.push(`  ${ids[i]}[${ids[i]}] -->|skip| ${ids[i + 2]}[${ids[i + 2]}]`);
  }
  edges.push("  n0[n0] -->|extra| n9[n9]");
  return ["flowchart TD", ...edges];
};
