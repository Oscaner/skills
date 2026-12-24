// packages/skill-anatomy/src/__tests__/document.test.ts
// The document judgments' tests — the stage-aware public-section presence, the `# ` title
// window, the preamble region, the narrowed `### ` heading kind and the front-matter gate.
// Every fixture is a generic probe that owns its names; the contract fixture is defined here
// and no concrete repository contract is imported.

import { describe, expect, it } from "vitest";
import { SkillAnatomyCheck, type SkillAnatomyContract } from "../index.ts";

/** The probe contract — the generic structure grammar the document judgments receive. */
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

const SEEDED_ANATOMY: SkillAnatomyContract = { ...PROBE_ANATOMY, disciplineStage: "seeded" };

const PROBE_SLUG = "2026-01-01-demo-p39-design";

const SECTIONS_WITHOUT_DISCIPLINES = [
  "# probe",
  "",
  "## Flow Digraph",
  "",
  "## Node Definitions",
  "",
  "## Invariants",
  "",
  "## Failure Modes",
  "",
].join("\n");

const titleProbe = (lines: readonly string[]): string =>
  ["---", "name: probe", "---", ...lines].join("\n");

const TITLE_WITH_SECTIONS = ["", "# probe", "", "## Flow Digraph", ""];

const PREAMBLE_LABEL =
  'title: non-empty text between the front-matter fence and the first "## " heading';

const FRONTMATTER_SECTION_COMMENTS = [
  "---",
  `name: ${PROBE_SLUG}`,
  "description: an inline probe",
  "## Disciplines",
  "### a yaml comment",
  "---",
  "",
  `# ${PROBE_SLUG}`,
  "",
  "## Flow Digraph",
  "",
  "## Node Definitions",
  "",
  "## Invariants",
  "",
  "## Failure Modes",
  "",
].join("\n");

const probeSkill = (options: {
  preamble?: readonly string[];
  afterDigraph?: readonly string[];
  nodes?: ReadonlyArray<{ name: string; lines: readonly string[] }>;
  invariants?: readonly string[];
  disciplines?: readonly string[];
}): string => {
  const lines = [
    "---",
    `name: ${PROBE_SLUG}`,
    "description: an inline probe",
    "---",
    "",
    `# ${PROBE_SLUG}`,
    "",
    ...(options.preamble ?? []),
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
    ...(options.disciplines ?? []),
    "",
  );
  return lines.join("\n");
};

describe("the front-matter judgment", () => {
  it("is non-vacuous — a bare-colon description is a real YAML break", () => {
    const brokenSrc = [
      "---",
      "name: probe",
      "description: the engine's next: line carries the pipeline",
      "---",
      "",
      "# probe",
    ].join("\n");
    expect(SkillAnatomyCheck.frontmatterProblem(brokenSrc, PROBE_ANATOMY)).toContain(
      "fails real YAML parsing",
    );
    const fixedSrc = brokenSrc.replace("the engine's next: line", "the engine's next face");
    expect(SkillAnatomyCheck.frontmatterProblem(fixedSrc, PROBE_ANATOMY)).toBeNull();
    expect(SkillAnatomyCheck.frontmatterProblem("# no frontmatter\n", PROBE_ANATOMY)).toContain(
      "no leading frontmatter",
    );
  });
});

describe("the public-section presence judgment", () => {
  it("is stage-aware — `## Disciplines` is required only at `closed`", () => {
    expect(
      SkillAnatomyCheck.publicSectionProblem(SECTIONS_WITHOUT_DISCIPLINES, SEEDED_ANATOMY),
    ).toEqual([]);
    expect(
      SkillAnatomyCheck.publicSectionProblem(SECTIONS_WITHOUT_DISCIPLINES, {
        ...PROBE_ANATOMY,
        disciplineStage: "closed",
      }),
    ).toEqual(["missing public section `## Disciplines`"]);
    expect(
      SkillAnatomyCheck.publicSectionProblem(`${SECTIONS_WITHOUT_DISCIPLINES}## Disciplines\n`, {
        ...PROBE_ANATOMY,
        disciplineStage: "closed",
      }),
    ).toEqual([]);
    expect(SkillAnatomyCheck.publicSectionProblem("# probe\n", SEEDED_ANATOMY)).toEqual([
      "missing public section `## Flow Digraph`",
      "missing public section `## Node Definitions`",
      "missing public section `## Invariants`",
      "missing public section `## Failure Modes`",
    ]);
    const gatedSection = PROBE_ANATOMY.disciplineSection;
    expect(
      PROBE_ANATOMY.sectionRegistry.sections[gatedSection],
      `the gated section key \`${gatedSection}\` names no section row`,
    ).toBeDefined();
    expect(PROBE_ANATOMY.sectionRegistry.public).toContain(gatedSection);
  });

  it("reads past the front-matter comment block — a `## Disciplines` comment is not that section", () => {
    expect(
      SkillAnatomyCheck.frontmatterProblem(FRONTMATTER_SECTION_COMMENTS, PROBE_ANATOMY),
    ).toBeNull();
    expect(
      SkillAnatomyCheck.publicSectionProblem(FRONTMATTER_SECTION_COMMENTS, {
        ...PROBE_ANATOMY,
        disciplineStage: "closed",
      }),
    ).toEqual(["missing public section `## Disciplines`"]);
    expect(
      SkillAnatomyCheck.headingKindProblem(FRONTMATTER_SECTION_COMMENTS, PROBE_ANATOMY),
    ).toEqual([]);
  });
});

describe("the `# ` title domain", () => {
  it("counts one window — each label fires alone, four neighbours stay green", () => {
    expect(
      SkillAnatomyCheck.titleProblem(titleProbe(["", "## Flow Digraph", ""]), PROBE_ANATOMY),
    ).toEqual(['title: missing the "# " heading']);
    expect(
      SkillAnatomyCheck.titleProblem(
        titleProbe(["", "# probe", "", "# second", "", "## Flow Digraph"]),
        PROBE_ANATOMY,
      ),
    ).toEqual(['title: more than one "# " heading']);
    expect(
      SkillAnatomyCheck.titleProblem(titleProbe(["", "# ", "", "## Flow Digraph"]), PROBE_ANATOMY),
    ).toEqual(['title: empty "# " heading']);
    expect(
      SkillAnatomyCheck.titleProblem(
        titleProbe(["", "#   ", "", "## Flow Digraph"]),
        PROBE_ANATOMY,
      ),
    ).toEqual(['title: empty "# " heading']);
    expect(SkillAnatomyCheck.titleProblem(titleProbe(TITLE_WITH_SECTIONS), PROBE_ANATOMY)).toEqual(
      [],
    );
    expect(
      SkillAnatomyCheck.titleProblem(
        titleProbe(["", "# probe", "", "```", "# install it", "```", "", "## Flow Digraph"]),
        PROBE_ANATOMY,
      ),
    ).toEqual([]);
    const withFrontmatterComment = [
      "---",
      "name: probe",
      "# a frontmatter comment",
      "---",
      "",
      "# probe",
      "",
      "## Flow Digraph",
    ].join("\n");
    expect(SkillAnatomyCheck.titleProblem(withFrontmatterComment, PROBE_ANATOMY)).toEqual([]);
    expect(SkillAnatomyCheck.frontmatterProblem(withFrontmatterComment, PROBE_ANATOMY)).toBeNull();
    expect(
      SkillAnatomyCheck.titleProblem(
        titleProbe(["", "# probe", "", "## Invariants", "# note", ""]),
        PROBE_ANATOMY,
      ),
    ).toEqual([]);
  });
});

describe("the preamble region", () => {
  it("is judged empty — prose above the title and prose under it are both red, and a `### ` line keeps its one owner", () => {
    expect(
      SkillAnatomyCheck.titleProblem(
        titleProbe(["", "a prose line above the title", "", "# probe", "", "## Flow Digraph"]),
        PROBE_ANATOMY,
      ),
    ).toEqual([PREAMBLE_LABEL]);
    expect(
      SkillAnatomyCheck.titleProblem(
        titleProbe(["", "# probe", "", "a prose line under the title", "", "## Flow Digraph"]),
        PROBE_ANATOMY,
      ),
    ).toEqual([PREAMBLE_LABEL]);
    expect(SkillAnatomyCheck.titleProblem(titleProbe(TITLE_WITH_SECTIONS), PROBE_ANATOMY)).toEqual(
      [],
    );
    const headingKindOnly = titleProbe(["", "# probe", "", "### foo", "", "## Flow Digraph"]);
    expect(SkillAnatomyCheck.titleProblem(headingKindOnly, PROBE_ANATOMY)).toEqual([]);
    expect(SkillAnatomyCheck.headingKindProblem(headingKindOnly, PROBE_ANATOMY)).toEqual([
      'unregistered `### ` heading(s): "### foo"',
    ]);
    expect(
      SkillAnatomyCheck.titleProblem(
        titleProbe(["", "# probe", "", "a prose line under the title", "", "## Flow Digraph"]),
        SEEDED_ANATOMY,
      ),
    ).toEqual([]);
  });
});

describe("the `### ` heading kind judgment", () => {
  it("is narrowed per section — a preamble or section line is red, a node title is green", () => {
    const preamble = probeSkill({ preamble: ["### foo"] });
    expect(SkillAnatomyCheck.headingKindProblem(preamble, PROBE_ANATOMY)).toEqual([
      'unregistered `### ` heading(s): "### foo"',
    ]);
    const invariants = probeSkill({ invariants: ["### foo"] });
    expect(SkillAnatomyCheck.headingKindProblem(invariants, PROBE_ANATOMY)).toEqual([
      'unregistered `### ` heading(s): "### foo"',
    ]);
    const afterDigraph = probeSkill({ afterDigraph: ["### x"] });
    expect(SkillAnatomyCheck.headingKindProblem(afterDigraph, PROBE_ANATOMY)).toEqual([
      'unregistered `### ` heading(s): "### x"',
    ]);
    const nodeTitle = probeSkill({ nodes: [{ name: "run", lines: ["- **Do**: run it"] }] });
    expect(SkillAnatomyCheck.headingKindProblem(nodeTitle, PROBE_ANATOMY)).toEqual([]);
    const disciplineTitle = probeSkill({
      disciplines: ["### Invocation discipline", "- **Rule**: one rule", ""],
    });
    expect(SkillAnatomyCheck.headingKindProblem(disciplineTitle, PROBE_ANATOMY)).toEqual([]);
    const frontmatterH3 = [
      "---",
      `name: ${PROBE_SLUG}`,
      "### a front-matter comment",
      "---",
      "",
      `# ${PROBE_SLUG}`,
      "",
      "## Flow Digraph",
      "",
    ].join("\n");
    expect(SkillAnatomyCheck.frontmatterProblem(frontmatterH3, PROBE_ANATOMY)).toBeNull();
    expect(SkillAnatomyCheck.headingKindProblem(frontmatterH3, PROBE_ANATOMY)).toEqual([]);
  });
});
