// packages/skill-anatomy/src/__tests__/source.test.ts
// The source readers' tests — the front-matter read, the fence-blanked structural base, the
// `## ` heading lines and slices, the digraph parse with its subgraph ownership, the node
// definition blocks and the analysis record. Every fixture is a generic probe that owns its
// names; the contract fixture is defined here and no concrete repository contract is imported.

import { describe, expect, it } from "vitest";
import {
  analyzeSkill,
  digraphSection,
  extractSections,
  h2Headings,
  h2LinesOf,
  leafStrings,
  nodeBlocks,
  parseDigraph,
  readFrontmatter,
  type SkillAnatomyContract,
  sectionText,
  structureBody,
} from "../index.ts";

/** The probe contract — the generic structure grammar every source reader receives explicitly. */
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

describe("the front-matter read", () => {
  it("reads one leading fence block — absent, unclosed and closed shapes", () => {
    const absent = readFrontmatter("# probe\n", PROBE_ANATOMY.frontmatter.fence);
    expect(absent.open).toBe(-1);
    expect(absent.close).toBe(-1);
    expect(absent.block).toBeNull();
    expect(absent.body).toBe("# probe\n");

    const unclosed = readFrontmatter("---\nname: probe\n", PROBE_ANATOMY.frontmatter.fence);
    expect(unclosed.open).toBe(0);
    expect(unclosed.close).toBe(-1);
    expect(unclosed.block).toBeNull();

    const closed = readFrontmatter(
      "---\nname: probe\n---\n# probe\n",
      PROBE_ANATOMY.frontmatter.fence,
    );
    expect(closed.open).toBe(0);
    expect(closed.close).toBe(2);
    expect(closed.block).toBe("name: probe");
    expect(closed.body).toBe("# probe\n");
  });
});

describe("the structural reading base", () => {
  const source = [
    "---",
    "name: probe",
    "## Disciplines",
    "---",
    "",
    "# probe",
    "",
    "## Flow Digraph",
    "",
    "```",
    "## Fake heading",
    "```",
    "",
    "## Invariants",
  ].join("\n");

  it("drops the leading front-matter block and blanks every fenced line", () => {
    const body = structureBody(source, PROBE_ANATOMY);
    expect(body).not.toContain("## Disciplines");
    expect(body).not.toContain("## Fake heading");
    expect(body).toContain("## Flow Digraph");
    expect(body).toContain("## Invariants");
  });

  it("reads each `## ` heading trimmed and keeps its offset span", () => {
    expect(h2Headings(source, PROBE_ANATOMY)).toEqual(["## Flow Digraph", "## Invariants"]);
    const body = "## Flow Digraph \n\n## Invariants\n";
    const lines = h2LinesOf(body);
    expect(lines.map((line) => line.heading)).toEqual(["## Flow Digraph", "## Invariants"]);
    for (const line of lines) {
      expect(body.slice(line.start, line.end).trim()).toBe(line.heading);
    }
  });

  it("slices one `## ` section between its heading line and the next, null when absent", () => {
    const body = "## A\n\nline\n\n## B\n\nmore\n";
    expect(sectionText(body, "## A")).toBe("\n\nline\n\n");
    expect(sectionText(body, "## B")).toBe("\n\nmore\n");
    expect(sectionText(body, "## missing")).toBeNull();
  });
});

describe("the digraph read", () => {
  it("reads the one mermaid block and the trailing prose after it", () => {
    const source = [
      "## Flow Digraph",
      "",
      "```mermaid",
      "flowchart TD",
      "  a[a]",
      "```",
      "",
      "trailing prose",
      "",
      "## Node Definitions",
      "",
    ].join("\n");
    const read = digraphSection(source, PROBE_ANATOMY);
    expect(read.mermaid).toBe("```mermaid\nflowchart TD\n  a[a]\n```");
    expect(read.trailing.trim()).toBe("trailing prose");
    expect(digraphSection("# probe\n", PROBE_ANATOMY)).toEqual({ mermaid: null, trailing: "" });
  });

  it("reads operator, decision and terminal nodes with their labelled edges", () => {
    const block = [
      "```mermaid",
      "flowchart TD",
      "  A[entry] --> D{ready?}",
      "  D -->|yes| Z((DONE))",
      "  D -->|no| A",
      "```",
    ].join("\n");
    const parsed = parseDigraph(block, PROBE_ANATOMY);
    expect(
      parsed.nodes.map((node) => ({ id: node.id, type: node.type, label: node.label })),
    ).toEqual([
      { id: "A", type: "rect", label: "entry" },
      { id: "D", type: "diamond", label: "ready?" },
      { id: "Z", type: "terminal", label: "DONE" },
    ]);
    expect(parsed.edges.map((edge) => `${edge.from}|${edge.label}|${edge.to}`)).toEqual([
      "A||D",
      "D|yes|Z",
      "D|no|A",
    ]);
    expect(parseDigraph("no fence here", PROBE_ANATOMY)).toEqual({ nodes: [], edges: [] });
  });

  it("assigns subgraph ownership by declaration position and keeps cross-boundary edges", () => {
    const block = [
      "```mermaid",
      "flowchart TD",
      "  A[entry] --> W[waiting-approval]",
      "  W --> R",
      "  subgraph L[NEXT-LOOP]",
      "    R[review-round] -->|fix| F[fix-round]",
      "    F -->|review| R",
      "    F -->|backfill?| W",
      "  end",
      "  L -->|until next is terminal| L",
      "  L -->|no next| Z((BLOCKED))",
      "```",
    ].join("\n");
    const parsed = parseDigraph(block, PROBE_ANATOMY);
    const nodeOfLabel = (label: string) => {
      const found = parsed.nodes.find((node) => node.label === label);
      expect(found, `no parsed node ${label}`).toBeDefined();
      return found!;
    };
    expect(nodeOfLabel("NEXT-LOOP").compound).toBe(true);
    expect(nodeOfLabel("NEXT-LOOP").subgraph).toBeNull();
    expect(nodeOfLabel("waiting-approval").subgraph).toBeNull();
    expect(nodeOfLabel("review-round").subgraph).toBe("L");
    expect(nodeOfLabel("fix-round").subgraph).toBe("L");
    const crossOut = parsed.edges.find(
      (edge) =>
        edge.from === nodeOfLabel("fix-round").id && edge.to === nodeOfLabel("waiting-approval").id,
    );
    expect(
      crossOut?.subgraph,
      "an inner-declared cross-boundary edge keeps its declaring block",
    ).toBe("L");
    const outer = parsed.edges.find(
      (edge) =>
        edge.from === nodeOfLabel("waiting-approval").id &&
        edge.to === nodeOfLabel("review-round").id,
    );
    expect(outer?.subgraph).toBeNull();
    const hubLoop = parsed.edges.find(
      (edge) =>
        edge.from === nodeOfLabel("NEXT-LOOP").id && edge.to === nodeOfLabel("NEXT-LOOP").id,
    );
    expect(hubLoop?.label).toBe("until next is terminal");
    expect(hubLoop?.subgraph).toBeNull();
  });
});

describe("the node-definition reads", () => {
  const source = [
    "# probe",
    "",
    "### `outside`",
    "",
    "- **Do**: outside the section",
    "",
    "## Node Definitions",
    "",
    "### `run`",
    "",
    "- **Do**: go",
    "",
    "### `wait`",
    "",
    "- **Do**: stop",
    "",
    "## Invariants",
    "",
    "### `tail`",
  ].join("\n");

  it("reads backticked node headings inside the node-definitions section only", () => {
    expect(extractSections(source, PROBE_ANATOMY)).toEqual(["run", "wait"]);
  });

  it("slices each definition block up to the next heading", () => {
    const blocks = nodeBlocks(source);
    expect(blocks.map((block) => block.name)).toEqual(["outside", "run", "wait", "tail"]);
    const run = blocks.find((block) => block.name === "run");
    expect(run?.block).toContain("- **Do**: go");
    expect(run?.block).not.toContain("stop");
  });

  it("records the full analysis from one source", () => {
    const full = [
      "---",
      "name: probe",
      "---",
      "",
      "# probe",
      "",
      "## Flow Digraph",
      "",
      "```mermaid",
      "flowchart TD",
      "  run[run] --> done((APPROVED))",
      "```",
      "",
      "## Node Definitions",
      "",
      "### `run`",
      "",
      "- **Do**: run it",
      "",
      "## Invariants",
      "",
    ].join("\n");
    const an = analyzeSkill("probe", full, PROBE_ANATOMY);
    expect(an.name).toBe("probe");
    expect(an.headings.h2).toEqual(["## Flow Digraph", "## Node Definitions", "## Invariants"]);
    expect(an.digraph.mermaid).toContain("flowchart TD");
    expect(an.nodes.map((node) => node.label)).toEqual(["run", "APPROVED"]);
    expect(an.sections).toEqual(["run"]);
    expect(an.blocks.map((block) => block.name)).toEqual(["run"]);
  });
});

describe("the leaf-string walk", () => {
  it("collects every string leaf of a nested declaration and nothing else", () => {
    expect(leafStrings({ a: "x", b: { c: ["y", "z"], d: 1 }, e: null })).toEqual(["x", "y", "z"]);
    expect(leafStrings("solo")).toEqual(["solo"]);
    expect(leafStrings(42)).toEqual([]);
  });
});
