// packages/skill-anatomy/src/__tests__/disciplines.test.ts
// The discipline judgments' tests — the four-field presence, the family closure (arm a), the
// carrier arm, the two-way `Applies to` reading (arm b), the same-family equation (arm c) and
// the `Authority` member judgment (arm d). Every fixture is a generic probe that owns its
// names; the contract and profile fixtures are defined here.

import { describe, expect, it } from "vitest";
import {
  type DisciplineRow,
  SkillAnatomyCheck,
  type SkillAnatomyContract,
  type SkillProfile,
} from "../index.ts";

/** The probe contract — the generic structure grammar the discipline judgments receive. */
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

/** The probe profile — the generic plugin data the discipline judgments read beside the
 *  contract. */
const PROBE_PROFILE: SkillProfile = {
  roster: {},
  disciplineFamilies: { "Invocation discipline": "invocation-discipline" },
  disciplineCarriers: {},
  authorityMembers: {
    words: { kind: "rendered-label" },
    typed: ["failure-modes:self", "human-gate", "procedure:self"],
  },
  authorBootstrap: { entries: [] },
  edgeConditionWords: ["until next is terminal", "no next", "APPROVED", "done", "review", "fix"],
  labelProvider: {
    renderedLabels: () => ["status:", "doc:", "step:", "lock:", "init:", "reads:", "log:"],
  },
};

const PROBE_SLUG = "2026-01-01-demo-p39-design";

const DISCIPLINE_HEADING = "### Invocation discipline";

const disciplineProbeAt = (heading: string, block: string): string =>
  ["# probe", "", heading, "", block, ""].join("\n");

const disciplineProbe = (block: string): string => disciplineProbeAt("## Disciplines", block);

const disciplineLines = (title: string, over: Readonly<Record<string, string>> = {}): string[] => {
  const fields: Record<string, string> = {
    "Applies to": "`run`",
    Rule: "one rule",
    Reason: "one reason",
    Authority: "human-gate",
    ...over,
  };
  return [
    `### ${title}`,
    ...Object.entries(fields).map(([field, value]) => `- **${field}**: ${value}`),
    "",
  ];
};

const probeSkill = (options: {
  mermaid?: readonly string[];
  nodes?: ReadonlyArray<{ name: string; lines: readonly string[] }>;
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
    "## Flow Digraph",
    "",
    "```mermaid",
    ...(options.mermaid ?? ["flowchart TD", "  run[run] --> finish{finish?}"]),
    "```",
    "",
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

const DISCIPLINE_WITHOUT_AUTHORITY = [
  DISCIPLINE_HEADING,
  "- **Applies to**: `finish?`",
  "- **Rule**: one rule",
  "- **Reason**: one reason",
].join("\n");

const DISCIPLINE_COMPLETE = [
  DISCIPLINE_HEADING,
  "- **Applies to**: `finish?`",
  "- **Rule**: one rule",
  "- **Reason**: one reason",
  "- **Authority**: human-gate",
].join("\n");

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

describe("the discipline four-field presence judgment", () => {
  it("reads non-empty values — a missing label and an empty value are two labels", () => {
    expect(
      SkillAnatomyCheck.disciplinePresenceProblem(
        disciplineProbe(DISCIPLINE_WITHOUT_AUTHORITY),
        PROBE_ANATOMY,
      ),
    ).toEqual(["discipline Invocation discipline: missing its **Authority** field"]);
    expect(
      SkillAnatomyCheck.disciplinePresenceProblem(
        disciplineProbe(DISCIPLINE_COMPLETE),
        PROBE_ANATOMY,
      ),
    ).toEqual([]);
    const emptyAppliesTo = DISCIPLINE_COMPLETE.replace("`finish?`", "   ");
    expect(
      SkillAnatomyCheck.disciplinePresenceProblem(disciplineProbe(emptyAppliesTo), PROBE_ANATOMY),
    ).toEqual(["discipline Invocation discipline: empty **Applies to**"]);
    expect(SkillAnatomyCheck.disciplinePresenceProblem(disciplineProbe(""), PROBE_ANATOMY)).toEqual(
      [],
    );
  });

  it("locates the section the same way the presence check does — trailing whitespace and CRLF are that section", () => {
    const MISSING_AUTHORITY = ["discipline Invocation discipline: missing its **Authority** field"];
    for (const heading of ["## Disciplines ", "## Disciplines\t"]) {
      const src = disciplineProbeAt(heading, DISCIPLINE_WITHOUT_AUTHORITY);
      expect(
        SkillAnatomyCheck.publicSectionProblem(src, PROBE_ANATOMY),
        `the presence check must treat ${JSON.stringify(heading)} as the registered section`,
      ).not.toContain("missing public section `## Disciplines`");
      expect(SkillAnatomyCheck.disciplinePresenceProblem(src, PROBE_ANATOMY)).toEqual(
        MISSING_AUTHORITY,
      );
    }
    const crlf = disciplineProbe(DISCIPLINE_WITHOUT_AUTHORITY).replace(/\n/g, "\r\n");
    expect(SkillAnatomyCheck.disciplinePresenceProblem(crlf, PROBE_ANATOMY)).toEqual(
      MISSING_AUTHORITY,
    );
  });

  it("starts after the front-matter block — a `## Disciplines` comment is not that section", () => {
    expect(
      SkillAnatomyCheck.disciplinePresenceProblem(FRONTMATTER_SECTION_COMMENTS, PROBE_ANATOMY),
    ).toEqual([]);
    expect(
      SkillAnatomyCheck.disciplineFamilyProblem(
        FRONTMATTER_SECTION_COMMENTS,
        PROBE_PROFILE,
        PROBE_ANATOMY,
      ),
    ).toEqual([]);
  });
});

describe("arm (a) — the discipline-title closure", () => {
  it("reds a title outside the family table and keeps the registered neighbour green", () => {
    const unregistered = probeSkill({ disciplines: disciplineLines("Unregistered discipline") });
    expect(
      SkillAnatomyCheck.disciplineFamilyProblem(unregistered, PROBE_PROFILE, PROBE_ANATOMY),
    ).toEqual([
      'arm (a): discipline title "Unregistered discipline" carries no row in the discipline family table',
    ]);
    const registered = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
    expect(
      SkillAnatomyCheck.disciplineFamilyProblem(registered, PROBE_PROFILE, PROBE_ANATOMY),
    ).toEqual([]);
  });

  it("asks the family table for its OWN keys — an inherited object-member title carries no row", () => {
    for (const title of ["constructor", "toString", "valueOf", "__proto__"]) {
      const inherited = probeSkill({ disciplines: disciplineLines(title) });
      expect(
        SkillAnatomyCheck.disciplineFamilyProblem(inherited, PROBE_PROFILE, PROBE_ANATOMY),
        `\`${title}\` is no row of the discipline family table`,
      ).toEqual([
        `arm (a): discipline title "${title}" carries no row in the discipline family table`,
      ]);
    }
  });
});

describe("the carrier arm", () => {
  it("iterates the declaration — a carrier carrying none of its family or naming no skill is red", () => {
    const row = (skill: string, family: string): DisciplineRow => ({
      skill,
      family,
      applies: "",
      rule: "",
      reason: "",
      authority: "",
    });
    const carrierProfile: SkillProfile = {
      ...PROBE_PROFILE,
      disciplineFamilies: {
        "Invocation discipline": "invocation-discipline",
        "Frozen block": "frozen-block",
      },
      disciplineCarriers: { "frozen-block": ["probe-a", "probe-b"] },
    };
    const carried = (
      pairs: ReadonlyArray<{ carrier: string; family: string }>,
    ): Map<string, DisciplineRow[]> => {
      const rows = new Map<string, DisciplineRow[]>();
      for (const { carrier, family } of pairs) {
        rows.set(carrier, [...(rows.get(carrier) ?? []), row(carrier, family)]);
      }
      return rows;
    };
    const declaredPairs = Object.entries(carrierProfile.disciplineCarriers).flatMap(
      ([family, carriers]) => carriers.map((carrier) => ({ carrier, family })),
    );

    expect(
      SkillAnatomyCheck.carrierPresenceProblem(carried(declaredPairs), carrierProfile),
    ).toEqual([]);

    expect(
      SkillAnatomyCheck.carrierPresenceProblem(
        carried(declaredPairs.map((pair) => ({ ...pair, family: "invocation-discipline" }))),
        carrierProfile,
      ),
    ).toEqual(
      declaredPairs.map(({ carrier, family }) => ({
        label: `carrier: ${carrier} is a declared carrier of family ${family} and carries none of it`,
        skill: carrier,
      })),
    );

    const empty = carried(declaredPairs);
    empty.set("probe-a", []);
    expect(SkillAnatomyCheck.carrierPresenceProblem(empty, carrierProfile)).toEqual([
      {
        label:
          "carrier: probe-a is a declared carrier of family frozen-block and carries none of it",
        skill: "probe-a",
      },
    ]);

    const missing = carried(declaredPairs);
    missing.delete("probe-b");
    expect(SkillAnatomyCheck.carrierPresenceProblem(missing, carrierProfile)).toEqual([
      {
        label: "carrier: probe-b is declared a carrier of family frozen-block and names no skill",
        skill: "probe-b",
      },
    ]);

    const bystanders = carried(declaredPairs);
    bystanders.set("bystander", [row("bystander", "invocation-discipline")]);
    expect(SkillAnatomyCheck.carrierPresenceProblem(bystanders, carrierProfile)).toEqual([]);

    expect(
      SkillAnatomyCheck.carrierPresenceProblem(new Map(), {
        ...carrierProfile,
        disciplineCarriers: { "frozen-block": [] },
      }),
    ).toEqual([]);
  });
});

describe("arm (b) — the two-way `Applies to` reading", () => {
  it("existence: an Applies to value naming no digraph node is red — a real node is green", () => {
    const ghost = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { "Applies to": "`ghost`" }),
    });
    expect(SkillAnatomyCheck.appliesToProblem(ghost, PROBE_ANATOMY)).toEqual([
      "arm (b) existence: discipline Invocation discipline: Applies to value `ghost` names no node of this skill's digraph",
    ]);
    const real = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { "Applies to": "`finish?` · `run`" }),
    });
    expect(SkillAnatomyCheck.appliesToProblem(real, PROBE_ANATOMY)).toEqual([]);
    const plainGhost = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { "Applies to": "run · ghost" }),
    });
    expect(SkillAnatomyCheck.appliesToProblem(plainGhost, PROBE_ANATOMY)).toEqual([
      "arm (b) existence: discipline Invocation discipline: Applies to value `ghost` names no node of this skill's digraph",
    ]);
    const plainReal = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { "Applies to": "run · finish?" }),
    });
    expect(SkillAnatomyCheck.appliesToProblem(plainReal, PROBE_ANATOMY)).toEqual([]);
  });

  it("coverage: a dispatch-face node no discipline names is red — naming it is green", () => {
    const mermaid = ["flowchart TD", "  dispatch[dispatch] --> finish{finish?}"];
    const nodes = [{ name: "dispatch", lines: ["- **Do**: dispatch `engine@latest implement`"] }];
    const unnamed = probeSkill({
      mermaid,
      nodes,
      disciplines: disciplineLines("Invocation discipline", { "Applies to": "`finish?`" }),
    });
    expect(SkillAnatomyCheck.appliesToProblem(unnamed, PROBE_ANATOMY)).toEqual([
      "arm (b) coverage: dispatch node `dispatch` is named by no discipline's Applies to",
    ]);
    const named = probeSkill({
      mermaid,
      nodes,
      disciplines: disciplineLines("Invocation discipline", {
        "Applies to": "`dispatch` · `finish?`",
      }),
    });
    expect(SkillAnatomyCheck.appliesToProblem(named, PROBE_ANATOMY)).toEqual([]);
    const wrappedDo = ["- **Do**: dispatch the wave via", "  `engine@latest implement`"];
    const wrappedUnnamed = probeSkill({
      mermaid,
      nodes: [{ name: "dispatch", lines: wrappedDo }],
      disciplines: disciplineLines("Invocation discipline", { "Applies to": "`finish?`" }),
    });
    expect(SkillAnatomyCheck.appliesToProblem(wrappedUnnamed, PROBE_ANATOMY)).toEqual([
      "arm (b) coverage: dispatch node `dispatch` is named by no discipline's Applies to",
    ]);
    const wrappedNamed = probeSkill({
      mermaid,
      nodes: [{ name: "dispatch", lines: wrappedDo }],
      disciplines: disciplineLines("Invocation discipline", {
        "Applies to": "`dispatch` · `finish?`",
      }),
    });
    expect(SkillAnatomyCheck.appliesToProblem(wrappedNamed, PROBE_ANATOMY)).toEqual([]);
  });
});

describe("arm (c) — the same-family equation", () => {
  const partitionRow = (over: Partial<DisciplineRow> = {}): DisciplineRow => ({
    skill: "probe-a",
    family: "invocation-discipline",
    applies: "`run`",
    rule: "one rule",
    reason: "one reason",
    authority: "human-gate",
    ...over,
  });

  it("reds one family with a differing Rule and exempts an Applies to difference", () => {
    expect(
      SkillAnatomyCheck.familyEquality([
        partitionRow(),
        partitionRow({ skill: "probe-b", rule: "one rulE" }),
      ]),
    ).toEqual([
      {
        label:
          "arm (c): family invocation-discipline: **rule** differs between probe-a and probe-b",
        skill: "probe-b",
      },
    ]);
    expect(
      SkillAnatomyCheck.familyEquality([
        partitionRow(),
        partitionRow({ skill: "probe-b", applies: "`finish?`" }),
      ]),
    ).toEqual([]);
  });
});

describe("arm (d) — the `Authority` member judgment", () => {
  it("membership: a `words:` value naming no printed label is red — a provided label is green", () => {
    const summary = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: "words:summary:" }),
    });
    expect(SkillAnatomyCheck.authorityMemberProblem(summary, PROBE_PROFILE, PROBE_ANATOMY)).toEqual(
      [
        "arm (d): discipline Invocation discipline: `words:summary:` names no word the engine prints to the reader",
      ],
    );
    const nonsense = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: "words:nonsense" }),
    });
    expect(
      SkillAnatomyCheck.authorityMemberProblem(nonsense, PROBE_PROFILE, PROBE_ANATOMY),
    ).toEqual([
      "arm (d): discipline Invocation discipline: `words:nonsense` names no word the engine prints to the reader",
    ]);
    const status = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: "words:status:" }),
    });
    expect(SkillAnatomyCheck.authorityMemberProblem(status, PROBE_PROFILE, PROBE_ANATOMY)).toEqual(
      [],
    );
    for (const label of [
      "words:doc:",
      "words:step:",
      "words:lock:",
      "words:init:",
      "words:reads:",
      "words:log:",
    ]) {
      const printed = probeSkill({
        disciplines: disciplineLines("Invocation discipline", { Authority: label }),
      });
      expect(
        SkillAnatomyCheck.authorityMemberProblem(printed, PROBE_PROFILE, PROBE_ANATOMY),
        `\`${label}\` is a label the profile's provider prints`,
      ).toEqual([]);
    }
    const errorPrefix = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: "words:templates:" }),
    });
    expect(
      SkillAnatomyCheck.authorityMemberProblem(errorPrefix, PROBE_PROFILE, PROBE_ANATOMY),
    ).toEqual([
      "arm (d): discipline Invocation discipline: `words:templates:` names no word the engine prints to the reader",
    ]);
    const empty = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: "   " }),
    });
    expect(SkillAnatomyCheck.authorityMemberProblem(empty, PROBE_PROFILE, PROBE_ANATOMY)).toEqual(
      [],
    );
  });

  it("shape: a value with no `words:` prefix outside the typed literals is red — each typed literal is green", () => {
    const shape = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: "status:" }),
    });
    expect(SkillAnatomyCheck.authorityMemberProblem(shape, PROBE_PROFILE, PROBE_ANATOMY)).toEqual([
      "arm (d): discipline Invocation discipline: `status:` is neither a `words:` member nor a typed literal",
    ]);
    for (const literal of PROBE_PROFILE.authorityMembers.typed) {
      const typed = probeSkill({
        disciplines: disciplineLines("Invocation discipline", { Authority: literal }),
      });
      expect(SkillAnatomyCheck.authorityMemberProblem(typed, PROBE_PROFILE, PROBE_ANATOMY)).toEqual(
        [],
      );
    }
  });

  it("stays green for a profile with no `words:` class and no label provider — typed literals only", () => {
    const typedOnly: SkillProfile = {
      roster: {},
      disciplineFamilies: PROBE_PROFILE.disciplineFamilies,
      disciplineCarriers: {},
      authorityMembers: { typed: PROBE_PROFILE.authorityMembers.typed },
      authorBootstrap: { entries: [] },
      edgeConditionWords: PROBE_PROFILE.edgeConditionWords,
    };
    const green = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: "procedure:self" }),
    });
    expect(SkillAnatomyCheck.authorityMemberProblem(green, typedOnly, PROBE_ANATOMY)).toEqual([]);
  });
});
