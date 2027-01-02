// packages/skill-anatomy/src/__tests__/disciplines.test.ts
// The discipline judgments' tests — the four-field presence, the family closure (arm a), the
// carrier arm, the two-way `Applies to` reading (arm b), the same-family equation (arm c) and
// the `Authority` member judgment (arm d). Every fixture is a generic probe that owns its
// names; the shared predicate contract and base profile fixtures live in the helper, the
// case-specific fields stay here.

import { describe, expect, it } from "vitest";
import { partitionRows } from "../disciplines.ts";
import { type DisciplineRow, SkillAnatomyCheck, type SkillProfile } from "../index.ts";
import { PROBE_PROFILE as BASE_PROBE_PROFILE, PROBE_ANATOMY } from "./probe-anatomy.ts";

/** The probe profile — the base profile plus the discipline family records, authority members
 *  and label provider the discipline judgments read. */
const PROBE_PROFILE: SkillProfile = {
  ...BASE_PROBE_PROFILE,
  disciplineFamilies: {
    "invocation-discipline": { title: "Invocation discipline", carriers: ["probe-a"] },
  },
  authorityMembers: {
    words: { kind: "rendered-label" },
    typed: ["failure-modes:self", "human-gate", "procedure:self"],
  },
  edgeConditionWords: ["until next is terminal", "no next", "APPROVED", "done", "review", "fix"],
  labelProvider: {
    renderedLabels: () => ["status:", "doc:", "step:", "lock:", "init:", "reads:", "log:"],
  },
};

/** The probe skill every `(skill, title)` resolution in this file asks about — the carrier the
 *  base profile's one family record names. */
const PROBE_SKILL = "probe-a";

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
        PROBE_SKILL,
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
      SkillAnatomyCheck.disciplineFamilyProblem(
        PROBE_SKILL,
        unregistered,
        PROBE_PROFILE,
        PROBE_ANATOMY,
      ),
    ).toEqual([
      'arm (a): discipline title "Unregistered discipline" carries no row in the discipline family table',
    ]);
    const registered = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
    expect(
      SkillAnatomyCheck.disciplineFamilyProblem(
        PROBE_SKILL,
        registered,
        PROBE_PROFILE,
        PROBE_ANATOMY,
      ),
    ).toEqual([]);
  });

  it("asks the family table for its OWN records — an inherited object-member title carries no row", () => {
    for (const title of ["constructor", "toString", "valueOf", "__proto__"]) {
      const inherited = probeSkill({ disciplines: disciplineLines(title) });
      expect(
        SkillAnatomyCheck.disciplineFamilyProblem(
          PROBE_SKILL,
          inherited,
          PROBE_PROFILE,
          PROBE_ANATOMY,
        ),
        `\`${title}\` is no row of the discipline family table`,
      ).toEqual([
        `arm (a): discipline title "${title}" carries no row in the discipline family table`,
      ]);
    }
  });

  it("resolves by (skill, title) — a title whose carriers name another skill carries no row here", () => {
    const registered = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
    expect(
      SkillAnatomyCheck.disciplineFamilyProblem(
        "probe-b",
        registered,
        PROBE_PROFILE,
        PROBE_ANATOMY,
      ),
      "probe-b carries no record of the Invocation discipline family",
    ).toEqual([
      'arm (a): discipline title "Invocation discipline" carries no row in the discipline family table',
    ]);
  });

  it("reds a title matching more than one family record for the same skill", () => {
    const ambiguous: SkillProfile = {
      ...PROBE_PROFILE,
      disciplineFamilies: {
        "invocation-discipline": { title: "Invocation discipline", carriers: ["probe-a"] },
        "invocation-discipline-shadow": {
          title: "Invocation discipline",
          carriers: ["probe-a", "probe-b"],
        },
      },
    };
    const registered = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
    expect(
      SkillAnatomyCheck.disciplineFamilyProblem(PROBE_SKILL, registered, ambiguous, PROBE_ANATOMY),
    ).toEqual([
      'arm (a): discipline title "Invocation discipline" matches 2 families in the discipline family table',
    ]);
  });

  it("planted: dropping a skill from its family record reds the zero-match arm", () => {
    const registered = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
    const withoutCarrier: SkillProfile = {
      ...PROBE_PROFILE,
      disciplineFamilies: {
        "invocation-discipline": { title: "Invocation discipline", carriers: ["probe-b"] },
      },
    };
    expect(
      SkillAnatomyCheck.disciplineFamilyProblem(
        PROBE_SKILL,
        registered,
        PROBE_PROFILE,
        PROBE_ANATOMY,
      ),
      "the shipped carrier keeps the arm green",
    ).toEqual([]);
    expect(
      SkillAnatomyCheck.disciplineFamilyProblem(
        PROBE_SKILL,
        registered,
        withoutCarrier,
        PROBE_ANATOMY,
      ),
      "planted: the same block with probe-a dropped from carriers must be red",
    ).toEqual([
      'arm (a): discipline title "Invocation discipline" carries no row in the discipline family table',
    ]);
  });
});

describe("the (skill, title) partition — one title, two families with disjoint carriers", () => {
  const twoFamilyProfile: SkillProfile = {
    ...PROBE_PROFILE,
    disciplineFamilies: {
      "invocation-discipline": { title: "Invocation discipline", carriers: ["probe-a"] },
      "invocation-discipline-b": { title: "Invocation discipline", carriers: ["probe-b"] },
    },
  };

  it("lands each skill's row in its own family and compares only same-family rows", () => {
    const skillA = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
    const skillB = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Rule: "another rule" }),
    });
    const rowsA = partitionRows("probe-a", skillA, twoFamilyProfile, PROBE_ANATOMY);
    const rowsB = partitionRows("probe-b", skillB, twoFamilyProfile, PROBE_ANATOMY);
    expect(rowsA.map((row) => row.family)).toEqual(["invocation-discipline"]);
    expect(rowsB.map((row) => row.family)).toEqual(["invocation-discipline-b"]);
    expect(
      SkillAnatomyCheck.familyEquality([...rowsA, ...rowsB]),
      "two families sharing a title are not compared against each other",
    ).toEqual([]);
    expect(
      SkillAnatomyCheck.familyEquality([
        ...rowsA,
        ...rowsB.map((row) => ({ ...row, family: "invocation-discipline" })),
      ]),
      "the same two rows inside ONE family are red",
    ).toHaveLength(1);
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
        "invocation-discipline": { title: "Invocation discipline", carriers: ["probe-a"] },
        "frozen-block": { title: "Frozen block", carriers: ["probe-a", "probe-b"] },
      },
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
    const declaredPairs = Object.entries(carrierProfile.disciplineFamilies).flatMap(
      ([family, record]) => record.carriers.map((carrier) => ({ carrier, family })),
    );

    expect(
      SkillAnatomyCheck.carrierPresenceProblem(carried(declaredPairs), carrierProfile),
    ).toEqual([]);

    expect(
      SkillAnatomyCheck.carrierPresenceProblem(
        carried(declaredPairs.map((pair) => ({ ...pair, family: "invocation-discipline" }))),
        carrierProfile,
      ),
      "every row landed in invocation-discipline, so each frozen-block declaration is unmet",
    ).toEqual(
      declaredPairs
        .filter(({ family }) => family === "frozen-block")
        .map(({ carrier, family }) => ({
          label: `carrier: ${carrier} is a declared carrier of family ${family} and carries none of it`,
          skill: carrier,
        })),
    );

    const empty = carried(declaredPairs);
    empty.set("probe-a", []);
    expect(SkillAnatomyCheck.carrierPresenceProblem(empty, carrierProfile)).toEqual([
      {
        label:
          "carrier: probe-a is a declared carrier of family invocation-discipline and carries none of it",
        skill: "probe-a",
      },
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

    // The declaration is the iteration: a skill no family record names as a carrier is not
    // judged by this arm, whatever rows it carries. An arm that iterates the scanned rows
    // instead of the declaration reds here.
    const bystanders = carried(declaredPairs);
    bystanders.set("bystander", [row("bystander", "invocation-discipline")]);
    expect(
      SkillAnatomyCheck.carrierPresenceProblem(bystanders, carrierProfile),
      "a skill no family names as a carrier is not judged by this arm",
    ).toEqual([]);

    expect(
      SkillAnatomyCheck.carrierPresenceProblem(new Map(), {
        ...carrierProfile,
        disciplineFamilies: {
          "invocation-discipline": { title: "Invocation discipline", carriers: [] },
          "frozen-block": { title: "Frozen block", carriers: [] },
        },
      }),
      "a family record with no carrier owes no discipline",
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
