// packages/skill-anatomy/src/__tests__/growth.test.ts
// The growth-boundary judgment's tests — the limits the profile declares, the crossing
// registry that exempts a registered skill from the boundary finding, and the absence of a
// configured boundary skipping the check. Every fixture is a generic probe that owns its
// names; the contract and profile fixtures are defined here.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { growthBoundaryFindings } from "../growth.ts";
import {
  analyzeSkill,
  SkillAnatomyCheck,
  type SkillAnatomyContract,
  type SkillProfile,
} from "../index.ts";

/** The probe contract — the generic structure grammar the growth judgment receives. */
const PROBE_ANATOMY: SkillAnatomyContract = {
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

/** The probe profile — the generic plugin data the check reads beside the contract. */
const PROBE_PROFILE: SkillProfile = {
  roster: {},
  disciplineFamilies: {},
  disciplineCarriers: {},
  authorityMembers: { typed: [] },
  authorBootstrap: { entries: [] },
  edgeConditionWords: [],
};

const PROBE_SLUG = "2026-01-01-demo-p39-design";

const probeSkill = (mermaid: readonly string[]): string =>
  [
    "---",
    `name: ${PROBE_SLUG}`,
    "description: an inline probe",
    "---",
    "",
    `# ${PROBE_SLUG}`,
    "",
    "## Flow Digraph",
    "",
    "```mermaid",
    ...mermaid,
    "```",
    "",
    "## Node Definitions",
    "",
    "## Invariants",
    "",
    "## Failure Modes",
    "",
    "## Disciplines",
    "",
  ].join("\n");

/** A mermaid flow over the node limit — sixteen chained nodes. */
const overNodeLimitMermaid = (): string[] => {
  const ids = Array.from({ length: 16 }, (_, i) => `n${i}`);
  return [
    "flowchart TD",
    ...ids.slice(0, -1).map((id, i) => `  ${id}[${id}] --> ${ids[i + 1]!}[${ids[i + 1]!}]`),
  ];
};

/** A mermaid flow over the edge limit with ten nodes — eighteen distinct edges. */
const overEdgeLimitMermaid = (): string[] => {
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

const analysisOf = (mermaid: readonly string[]) =>
  analyzeSkill("probe", probeSkill(mermaid), PROBE_ANATOMY);

describe("the growth-boundary judgment", () => {
  it("skips the check when the profile declares no growth boundary", () => {
    expect(
      growthBoundaryFindings("probe", analysisOf(overNodeLimitMermaid()), PROBE_PROFILE),
    ).toEqual([]);
  });

  it("reports an unregistered skill over the node limit", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      growthBoundary: { nodeLimit: 15, edgeLimit: 17 },
    };
    const findings = growthBoundaryFindings("probe", analysisOf(overNodeLimitMermaid()), profile);
    expect(findings.length).toBe(1);
    expect(findings[0]?.skill).toBe("probe");
    expect(findings[0]?.label).toContain("crosses the growth boundary");
  });

  it("reports an unregistered skill over the edge limit while its node count sits inside", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      growthBoundary: { nodeLimit: 15, edgeLimit: 17 },
    };
    const analysis = analysisOf(overEdgeLimitMermaid());
    expect(analysis.nodes.length).toBeLessThanOrEqual(15);
    const findings = growthBoundaryFindings("probe", analysis, profile);
    expect(findings.length).toBe(1);
    expect(findings[0]?.label).toContain("crosses the growth boundary");
  });

  it("keeps a skill inside both limits green", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      growthBoundary: { nodeLimit: 15, edgeLimit: 17 },
    };
    const inside = analysisOf(["flowchart TD", "  a[a] --> b[b]"]);
    expect(growthBoundaryFindings("probe", inside, profile)).toEqual([]);
  });

  it("exempts a crossing registered in the profile's growthBoundary.crossings", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      growthBoundary: {
        nodeLimit: 15,
        edgeLimit: 17,
        crossings: { probe: "a registered crossing with a rationale" },
      },
    };
    expect(growthBoundaryFindings("probe", analysisOf(overNodeLimitMermaid()), profile)).toEqual(
      [],
    );
  });

  it("runs the other structural judgments for a registered crossing", () => {
    const root = mkdtempSync(path.join(tmpdir(), "skill-anatomy-"));
    try {
      const skillDir = path.join(root, "probe-crossing");
      mkdirSync(skillDir, { recursive: true });
      writeFileSync(path.join(skillDir, "SKILL.md"), probeSkill(overNodeLimitMermaid()), "utf8");
      const profile: SkillProfile = {
        ...PROBE_PROFILE,
        roster: { "probe-crossing": { role: "utility", family: "onepass" } },
        growthBoundary: {
          nodeLimit: 15,
          edgeLimit: 17,
          crossings: { "probe-crossing": "a registered crossing with a rationale" },
        },
      };
      const labels = new SkillAnatomyCheck(profile, root, PROBE_ANATOMY)
        .check()
        .map((finding) => finding.label);
      expect(
        labels.some((label) => label.includes("crosses the growth boundary")),
        "a registered crossing must skip the growth boundary finding",
      ).toBe(false);
      expect(
        labels.some((label) => label.includes("dangling node without")),
        "the other structural judgments still run for a registered crossing",
      ).toBe(true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
