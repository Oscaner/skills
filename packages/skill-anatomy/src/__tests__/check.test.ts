// packages/skill-anatomy/src/__tests__/check.test.ts
// The orchestrating check's tests — a valid probe over a skills root is green, and the
// catalogue-level findings (missing / unregistered skill, consumer-surface purity, a stray
// command after the route token) fire on the probe fixtures. Every fixture is a generic probe
// that owns its names; the contract and profile fixtures are defined here.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SkillAnatomyCheck, type SkillAnatomyContract, type SkillProfile } from "../index.ts";

/** The probe contract — the generic structure grammar the check receives. */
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

const QUAD = ["- **Do**: run it", "- **Read**: src", "- **Exit**: done", "- **Fail**: blocked"];

const probeSkill = (options: {
  nodes?: ReadonlyArray<{ name: string; lines: readonly string[] }>;
  invariants?: readonly string[];
  afterDigraph?: readonly string[];
}): string => {
  const lines = [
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
    "flowchart TD",
    "  run[run] --> finish{finish?}",
    "```",
    "",
    ...(options.afterDigraph ?? []),
    "## Node Definitions",
    "",
  ];
  for (const node of options.nodes ?? []) {
    lines.push(`### \`${node.name}\``, "", ...node.lines, "");
  }
  lines.push(
    "## Invariants",
    "",
    "| id | fact |",
    "| --- | --- |",
    "| I1 | one invariant |",
    "",
    ...(options.invariants ?? []),
    "",
    "## Failure Modes",
    "",
    "| mode | face |",
    "| --- | --- |",
    "| F1 | one failure |",
    "",
    "## Disciplines",
    "",
  );
  return lines.join("\n");
};

const withSkillRoot = (skills: Readonly<Record<string, string>>, body: (root: string) => void) => {
  const root = mkdtempSync(path.join(tmpdir(), "skill-anatomy-"));
  try {
    for (const [name, source] of Object.entries(skills)) {
      const skillDir = path.join(root, name);
      mkdirSync(skillDir, { recursive: true });
      writeFileSync(path.join(skillDir, "SKILL.md"), source, "utf8");
    }
    body(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

const labelsFor = (profile: SkillProfile, skills: Readonly<Record<string, string>>): string[] => {
  let labels: string[] = [];
  withSkillRoot(skills, (root) => {
    labels = new SkillAnatomyCheck(profile, root, PROBE_ANATOMY)
      .check()
      .map((finding) => finding.label);
  });
  return labels;
};

describe("the orchestrating check", () => {
  it("runs over a skills root with a profile — a valid probe is green", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      roster: { probe: { role: "utility", family: "onepass" } },
    };
    const labels = labelsFor(profile, {
      probe: probeSkill({ nodes: [{ name: "run", lines: QUAD }] }),
    });
    expect(labels).toEqual([]);
  });

  it("reports a missing registered skill and an unregistered skill directory", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      roster: {
        probe: { role: "utility", family: "onepass" },
        ghost: { role: "utility", family: "onepass" },
      },
    };
    const labels = labelsFor(profile, {
      probe: probeSkill({ nodes: [{ name: "run", lines: QUAD }] }),
      stray: probeSkill({ nodes: [{ name: "run", lines: QUAD }] }),
    });
    expect(labels.sort()).toEqual([
      "missing registered skill: ghost",
      "unregistered skill directory: stray",
    ]);
  });

  it("reports the consumer-surface purity finding for a forbidden narrative heading", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      roster: { probe: { role: "utility", family: "onepass" } },
    };
    const labels = labelsFor(profile, {
      probe: probeSkill({
        nodes: [{ name: "run", lines: QUAD }],
        afterDigraph: ["## Flow size note", ""],
      }),
    });
    expect(
      labels.some((label) => label.includes("consumer-surface purity")),
      `no purity finding in ${JSON.stringify(labels)}`,
    ).toBe(true);
  });

  it("reports a full command string after the route token on a line", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      roster: { probe: { role: "utility", family: "onepass" } },
    };
    const labels = labelsFor(profile, {
      probe: probeSkill({
        nodes: [{ name: "run", lines: QUAD }],
        invariants: ["next: probe implement --flags"],
      }),
    });
    expect(labels).toContain(PROBE_ANATOMY.hostCommands.nextLine.strayCommandFinding);
  });
});
