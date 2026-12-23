// packages/skill-anatomy/src/__tests__/skill-anatomy-check.test.ts
// Contract assertions and generic static negative fixtures for the shared
// skill-anatomy syntax and check: the section registry is the strict allowlist,
// the digraph section heading is read from that registry rather than restated,
// and every judgment is exercised on an inline fixture that owns its names.

import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, test } from "vitest";
import {
  analyzeSkill,
  type DigraphNode,
  type DisciplineRow,
  SKILL_ANATOMY,
  SkillAnatomyCheck,
  type SkillAnatomyContract,
  type SkillProfile,
  type SkillRosterRow,
} from "../index.ts";

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const PACKAGE_SRC = path.resolve(TEST_DIR, "..");
const REPO_ROOT = path.resolve(TEST_DIR, "../../../..");

/** Walk every `.ts` file under one directory, sorted for a stable report. */
const tsFiles = (dir: string): string[] => {
  const files: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (name === "node_modules") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) files.push(...tsFiles(full));
    else if (name.endsWith(".ts")) files.push(full);
  }
  return files;
};

const relTo = (root: string, file: string): string =>
  path.relative(root, file).split(path.sep).join("/");

/** The twelve declaration names the shared package owns — the parse entry, the section
 *  readers and the check itself. A declaration of any of them outside this package is a
 *  second copy of the anatomy contract; the consumer roots below stay at zero. */
const SHARED_ANATOMY_SYMBOLS = [
  "SkillAnatomyCheck",
  "analyzeSkill",
  "parseDigraph",
  "extractSections",
  "digraphSection",
  "nodeBlocks",
  "structureBody",
  "h2LinesOf",
  "h2Headings",
  "sectionText",
  "readFrontmatter",
  "leafStrings",
] as const;

/** The declaration shape of a shared anatomy symbol — the module-level declaration form, not a
 *  member access (`Handoff.sectionText`) and not a prose mention in a comment. */
const SHARED_ANATOMY_DECLARATION = new RegExp(
  `^(?:export\\s+)?(?:const|function|class|let)\\s+(${SHARED_ANATOMY_SYMBOLS.join("|")})\\b`,
  "gm",
);

/** The consumer roots the shared anatomy declarations were swept out of. */
const SHARED_ANATOMY_SCAN_ROOTS = [
  "packages/kairos/tests",
  "packages/lexis/tests",
  "packages/cdd-engine/src",
  "packages/cdd-engine/tests",
] as const;

/** What the sweep leaves alone — the shared package itself is the symbols' one home, and the
 *  internal program records under `docs/` are history, never live code. */
const SHARED_ANATOMY_EXCLUDED_PREFIXES = ["packages/skill-anatomy/", "docs/"] as const;

const FIXTURE_PROFILE: SkillProfile = {
  roster: {},
  disciplineFamilies: { "Invocation discipline": "invocation-discipline" },
  disciplineCarriers: {},
  authorityMembers: {
    words: { kind: "rendered-label" },
    typed: ["failure-modes:self", "human-gate", "procedure:self"],
  },
  authorBootstrap: { entries: [] },
  edgeConditionWords: [
    "until next is terminal",
    "no next",
    "APPROVED",
    "CHANGES_REQUESTED",
    "REVIEW_FIX",
    "done",
    "next-wave",
    "review",
    "fix",
    "backfill?",
  ],
  labelProvider: {
    renderedLabels: () => ["status:", "doc:", "step:", "lock:", "init:", "reads:", "log:"],
  },
};

describe("the shared skill-anatomy contract", () => {
  it("declares the section allowlist as readable data, in one place", () => {
    const registry = SKILL_ANATOMY.sectionRegistry;
    const declared = [...registry.public, ...registry.conditional].sort();
    expect(declared).toEqual(Object.keys(registry.sections).sort());
    for (const [key, row] of Object.entries(registry.sections)) {
      expect(row.heading.startsWith("## ")).toBe(true);
      expect(`${key}`.length).toBeGreaterThan(0);
    }
    expect(SKILL_ANATOMY.digraph.sectionHeading).toBe(
      SKILL_ANATOMY.sectionRegistry.sections.flowDigraph.heading,
    );
    expect(SKILL_ANATOMY.nodeDefinitions.sectionHeading).toBe(
      SKILL_ANATOMY.sectionRegistry.sections.nodeDefinitions.heading,
    );
    expect(SKILL_ANATOMY.sectionRegistry.public).toContain("disciplines");
  });

  it("remains plugin-independent — plugin data lives on a profile", () => {
    expect(Object.hasOwn(SKILL_ANATOMY, "skills")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "disciplineFamilies")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "disciplineCarriers")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "authorityMembers")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "authorBootstrap")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "edgeConditionWords")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "labelProvider")).toBe(false);
  });

  it("the growth boundary stands where it always did — two limits and the registered lexis-argument and lexis-exposition crossings", () => {
    expect(SKILL_ANATOMY.growthBoundary.nodeLimit).toBe(15);
    expect(SKILL_ANATOMY.growthBoundary.edgeLimit).toBe(17);
    expect(Object.keys(SKILL_ANATOMY.growthBoundary.registry.crossings)).toEqual([
      "lexis-argument",
      "lexis-exposition",
    ]);
    for (const crossing of ["lexis-argument", "lexis-exposition"] as const) {
      expect(
        SKILL_ANATOMY.growthBoundary.registry.crossings[crossing]?.trim().length,
        `${crossing} needs a non-empty rationale`,
      ).toBeGreaterThan(0);
    }
  });

  it("declares the contract constant once under this package's src tree", () => {
    const needle = ["const", "SKILL_ANATOMY"].join(" ");
    const holders = tsFiles(PACKAGE_SRC)
      .filter((file) => readFileSync(file, "utf8").includes(needle))
      .map((file) => relTo(path.resolve(PACKAGE_SRC, ".."), file));
    expect(holders).toEqual(["src/index.ts"]);
  });

  it("has zero occurrences of SKILL_ANATOMY under the engine src tree", () => {
    const engineSrc = path.join(REPO_ROOT, "packages", "cdd-engine", "src");
    const holders = tsFiles(engineSrc)
      .filter((file) => readFileSync(file, "utf8").includes("SKILL_ANATOMY"))
      .map((file) => relTo(REPO_ROOT, file));
    expect(holders).toEqual([]);
  });

  it("keeps the shared non-test source free of any engine package reference", () => {
    const offenders = tsFiles(PACKAGE_SRC)
      .filter((file) => !relTo(PACKAGE_SRC, file).includes("__tests__"))
      .filter((file) => readFileSync(file, "utf8").includes("cdd-engine"))
      .map((file) => relTo(REPO_ROOT, file));
    expect(offenders).toEqual([]);
  });

  it("declares the twelve shared anatomy symbols only here — zero redeclarations in the consumer roots", () => {
    const files = SHARED_ANATOMY_SCAN_ROOTS.flatMap((rel) =>
      tsFiles(path.join(REPO_ROOT, rel)),
    ).filter((file) => {
      const rel = relTo(REPO_ROOT, file);
      return !SHARED_ANATOMY_EXCLUDED_PREFIXES.some((prefix) => rel.startsWith(prefix));
    });
    expect(files.length, "the consumer roots hold no TypeScript file").toBeGreaterThan(0);
    const hits: string[] = [];
    for (const file of files) {
      for (const match of readFileSync(file, "utf8").matchAll(SHARED_ANATOMY_DECLARATION)) {
        hits.push(`${relTo(REPO_ROOT, file)}: ${match[1]}`);
      }
    }
    expect(hits, "shared anatomy declarations redeclared in a consumer root").toEqual([]);
    // Non-vacuity: the declaration pattern fires on every one of the twelve symbols in this
    // package's own source — the one excluded home the sweep expects them to live in.
    const own = readFileSync(path.join(PACKAGE_SRC, "index.ts"), "utf8");
    const declared = [...own.matchAll(SHARED_ANATOMY_DECLARATION)].map((match) => match[1]);
    expect([...new Set(declared)].sort()).toEqual([...SHARED_ANATOMY_SYMBOLS].sort());
  });
});

test("the frontmatter gate is non-vacuous — a bare-colon description is a real YAML break (D42)", () => {
  const brokenSrc = [
    "---",
    "name: probe",
    "description: the engine's next: line carries the pipeline",
    "---",
    "",
    "# probe",
  ].join("\n");
  expect(SkillAnatomyCheck.frontmatterProblem(brokenSrc, SKILL_ANATOMY)).toContain(
    "fails real YAML parsing",
  );
  const fixedSrc = brokenSrc.replace("the engine's next: line", "the engine's next face");
  expect(SkillAnatomyCheck.frontmatterProblem(fixedSrc, SKILL_ANATOMY)).toBeNull();
  expect(SkillAnatomyCheck.frontmatterProblem("# no frontmatter\n", SKILL_ANATOMY)).toContain(
    "no leading frontmatter",
  );
});

const SEEDED_ANATOMY: SkillAnatomyContract = { ...SKILL_ANATOMY, disciplineStage: "seeded" };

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

test("the public-section presence judgment is stage-aware — `## Disciplines` is required only at `closed`", () => {
  expect(
    SkillAnatomyCheck.publicSectionProblem(SECTIONS_WITHOUT_DISCIPLINES, SEEDED_ANATOMY),
  ).toEqual([]);
  expect(
    SkillAnatomyCheck.publicSectionProblem(SECTIONS_WITHOUT_DISCIPLINES, {
      ...SKILL_ANATOMY,
      disciplineStage: "closed",
    }),
  ).toEqual(["missing public section `## Disciplines`"]);
  expect(
    SkillAnatomyCheck.publicSectionProblem(`${SECTIONS_WITHOUT_DISCIPLINES}## Disciplines\n`, {
      ...SKILL_ANATOMY,
      disciplineStage: "closed",
    }),
  ).toEqual([]);
  expect(SkillAnatomyCheck.publicSectionProblem("# probe\n", SEEDED_ANATOMY)).toEqual([
    "missing public section `## Flow Digraph`",
    "missing public section `## Node Definitions`",
    "missing public section `## Invariants`",
    "missing public section `## Failure Modes`",
  ]);
  const gatedSection = SKILL_ANATOMY.disciplineSection;
  expect(
    SKILL_ANATOMY.sectionRegistry.sections[gatedSection],
    `the gated section key \`${gatedSection}\` names no section row`,
  ).toBeDefined();
  expect(SKILL_ANATOMY.sectionRegistry.public).toContain(gatedSection);
});

const titleProbe = (lines: readonly string[]): string =>
  ["---", "name: probe", "---", ...lines].join("\n");

const TITLE_WITH_SECTIONS = ["", "# probe", "", "## Flow Digraph", ""];

test("the `# ` title domain counts one window — each label fires alone, four neighbours stay green", () => {
  expect(
    SkillAnatomyCheck.titleProblem(titleProbe(["", "## Flow Digraph", ""]), SKILL_ANATOMY),
  ).toEqual(['title: missing the "# " heading']);
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "# second", "", "## Flow Digraph"]),
      SKILL_ANATOMY,
    ),
  ).toEqual(['title: more than one "# " heading']);
  expect(
    SkillAnatomyCheck.titleProblem(titleProbe(["", "# ", "", "## Flow Digraph"]), SKILL_ANATOMY),
  ).toEqual(['title: empty "# " heading']);
  expect(
    SkillAnatomyCheck.titleProblem(titleProbe(["", "#   ", "", "## Flow Digraph"]), SKILL_ANATOMY),
  ).toEqual(['title: empty "# " heading']);
  expect(SkillAnatomyCheck.titleProblem(titleProbe(TITLE_WITH_SECTIONS), SKILL_ANATOMY)).toEqual(
    [],
  );
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "```", "# install the engine", "```", "", "## Flow Digraph"]),
      SKILL_ANATOMY,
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
  expect(SkillAnatomyCheck.titleProblem(withFrontmatterComment, SKILL_ANATOMY)).toEqual([]);
  expect(SkillAnatomyCheck.frontmatterProblem(withFrontmatterComment, SKILL_ANATOMY)).toBeNull();
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "## Invariants", "# note", ""]),
      SKILL_ANATOMY,
    ),
  ).toEqual([]);
});

const PREAMBLE_LABEL =
  'title: non-empty text between the front-matter fence and the first "## " heading';

test("the preamble region is judged empty — prose above the title and prose under it are both red, and a `### ` line keeps its one owner", () => {
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "a prose line above the title", "", "# probe", "", "## Flow Digraph"]),
      SKILL_ANATOMY,
    ),
  ).toEqual([PREAMBLE_LABEL]);
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "a prose line under the title", "", "## Flow Digraph"]),
      SKILL_ANATOMY,
    ),
  ).toEqual([PREAMBLE_LABEL]);
  expect(SkillAnatomyCheck.titleProblem(titleProbe(TITLE_WITH_SECTIONS), SKILL_ANATOMY)).toEqual(
    [],
  );
  const headingKindOnly = titleProbe(["", "# probe", "", "### foo", "", "## Flow Digraph"]);
  expect(SkillAnatomyCheck.titleProblem(headingKindOnly, SKILL_ANATOMY)).toEqual([]);
  expect(SkillAnatomyCheck.headingKindProblem(headingKindOnly, SKILL_ANATOMY)).toEqual([
    'unregistered `### ` heading(s): "### foo"',
  ]);
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "a prose line under the title", "", "## Flow Digraph"]),
      SEEDED_ANATOMY,
    ),
  ).toEqual([]);
});

const disciplineProbeAt = (heading: string, block: string): string =>
  ["# probe", "", heading, "", block, ""].join("\n");

const disciplineProbe = (block: string): string => disciplineProbeAt("## Disciplines", block);

const DISCIPLINE_HEADING = "### Invocation discipline";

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

test("the discipline four-field presence judgment reads non-empty values — a missing label and an empty value are two labels", () => {
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(
      disciplineProbe(DISCIPLINE_WITHOUT_AUTHORITY),
      SKILL_ANATOMY,
    ),
  ).toEqual(["discipline Invocation discipline: missing its **Authority** field"]);
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(
      disciplineProbe(DISCIPLINE_COMPLETE),
      SKILL_ANATOMY,
    ),
  ).toEqual([]);
  const emptyAppliesTo = DISCIPLINE_COMPLETE.replace("`finish?`", "   ");
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(disciplineProbe(emptyAppliesTo), SKILL_ANATOMY),
  ).toEqual(["discipline Invocation discipline: empty **Applies to**"]);
  expect(SkillAnatomyCheck.disciplinePresenceProblem(disciplineProbe(""), SKILL_ANATOMY)).toEqual(
    [],
  );
});

test("the discipline read locates the section the same way its presence check does — trailing whitespace and CRLF are that section", () => {
  const MISSING_AUTHORITY = ["discipline Invocation discipline: missing its **Authority** field"];
  for (const heading of ["## Disciplines ", "## Disciplines\t"]) {
    const src = disciplineProbeAt(heading, DISCIPLINE_WITHOUT_AUTHORITY);
    expect(
      SkillAnatomyCheck.publicSectionProblem(src, SKILL_ANATOMY),
      `the presence check must treat ${JSON.stringify(heading)} as the registered section`,
    ).not.toContain("missing public section `## Disciplines`");
    expect(SkillAnatomyCheck.disciplinePresenceProblem(src, SKILL_ANATOMY)).toEqual(
      MISSING_AUTHORITY,
    );
  }
  const crlf = disciplineProbe(DISCIPLINE_WITHOUT_AUTHORITY).replace(/\n/g, "\r\n");
  expect(SkillAnatomyCheck.disciplinePresenceProblem(crlf, SKILL_ANATOMY)).toEqual(
    MISSING_AUTHORITY,
  );
});

const PROBE_SLUG = "2026-01-01-demo-p39-design";

const FRONTMATTER_SECTION_COMMENTS = [
  "---",
  `name: ${PROBE_SLUG}`,
  "description: an inline skill-anatomy probe",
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

test("the discipline read starts after the front-matter block — a `## Disciplines` comment is not that section", () => {
  expect(
    SkillAnatomyCheck.frontmatterProblem(FRONTMATTER_SECTION_COMMENTS, SKILL_ANATOMY),
  ).toBeNull();
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(FRONTMATTER_SECTION_COMMENTS, SKILL_ANATOMY),
  ).toEqual([]);
  expect(
    SkillAnatomyCheck.disciplineFamilyProblem(FRONTMATTER_SECTION_COMMENTS, FIXTURE_PROFILE),
  ).toEqual([]);
  expect(
    SkillAnatomyCheck.publicSectionProblem(FRONTMATTER_SECTION_COMMENTS, {
      ...SKILL_ANATOMY,
      disciplineStage: "closed",
    }),
  ).toEqual(["missing public section `## Disciplines`"]);
  expect(SkillAnatomyCheck.headingKindProblem(FRONTMATTER_SECTION_COMMENTS, SKILL_ANATOMY)).toEqual(
    [],
  );
});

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
  preamble?: readonly string[];
  mermaid?: readonly string[];
  afterDigraph?: readonly string[];
  nodes?: ReadonlyArray<{ name: string; lines: readonly string[] }>;
  invariants?: readonly string[];
  disciplines?: readonly string[];
}): string => {
  const lines = [
    "---",
    `name: ${PROBE_SLUG}`,
    "description: an inline skill-anatomy probe",
    "---",
    "",
    `# ${PROBE_SLUG}`,
    "",
    ...(options.preamble ?? []),
    "",
    "## Flow Digraph",
    "",
    "```mermaid",
    ...(options.mermaid ?? ["flowchart TD", "  run[run] --> finish{finish?}"]),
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

test("arm (a): a discipline title outside the family table is red — the registered neighbour is green", () => {
  const unregistered = probeSkill({ disciplines: disciplineLines("Unregistered discipline") });
  expect(SkillAnatomyCheck.disciplineFamilyProblem(unregistered, FIXTURE_PROFILE)).toEqual([
    'arm (a): discipline title "Unregistered discipline" carries no row in the discipline family table',
  ]);
  const registered = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
  expect(SkillAnatomyCheck.disciplineFamilyProblem(registered, FIXTURE_PROFILE)).toEqual([]);
});

test("arm (a): a title naming an inherited object member carries no row — the family table is asked for its OWN keys", () => {
  for (const title of ["constructor", "toString", "valueOf", "__proto__"]) {
    const inherited = probeSkill({ disciplines: disciplineLines(title) });
    expect(
      SkillAnatomyCheck.disciplineFamilyProblem(inherited, FIXTURE_PROFILE),
      `\`${title}\` is no row of the discipline family table`,
    ).toEqual([
      `arm (a): discipline title "${title}" carries no row in the discipline family table`,
    ]);
  }
});

test("the carrier arm: the declaration is the iteration — a carrier carrying no discipline of the family is red, and so is a carrier naming no skill", () => {
  const row = (skill: string, family: string): DisciplineRow => ({
    skill,
    family,
    applies: "",
    rule: "",
    reason: "",
    authority: "",
  });
  const carrierProfile: SkillProfile = {
    ...FIXTURE_PROFILE,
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

  expect(SkillAnatomyCheck.carrierPresenceProblem(carried(declaredPairs), carrierProfile)).toEqual(
    [],
  );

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
      label: "carrier: probe-a is a declared carrier of family frozen-block and carries none of it",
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

test("arm (b) existence: an Applies to value naming no digraph node is red — a real node is green", () => {
  const ghost = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "`ghost`" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(ghost, SKILL_ANATOMY)).toEqual([
    "arm (b) existence: discipline Invocation discipline: Applies to value `ghost` names no node of this skill's digraph",
  ]);
  const real = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "`finish?` · `run`" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(real, SKILL_ANATOMY)).toEqual([]);
  const plainGhost = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "run · ghost" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(plainGhost, SKILL_ANATOMY)).toEqual([
    "arm (b) existence: discipline Invocation discipline: Applies to value `ghost` names no node of this skill's digraph",
  ]);
  const plainReal = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "run · finish?" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(plainReal, SKILL_ANATOMY)).toEqual([]);
});

test("arm (b) coverage: a dispatch-face node no discipline names is red — naming it is green", () => {
  const mermaid = ["flowchart TD", "  dispatch[dispatch] --> finish{finish?}"];
  const nodes = [{ name: "dispatch", lines: ["- **Do**: dispatch `engine@latest implement`"] }];
  const unnamed = probeSkill({
    mermaid,
    nodes,
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "`finish?`" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(unnamed, SKILL_ANATOMY)).toEqual([
    "arm (b) coverage: dispatch node `dispatch` is named by no discipline's Applies to",
  ]);
  const named = probeSkill({
    mermaid,
    nodes,
    disciplines: disciplineLines("Invocation discipline", {
      "Applies to": "`dispatch` · `finish?`",
    }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(named, SKILL_ANATOMY)).toEqual([]);
  const wrappedDo = ["- **Do**: dispatch the wave via", "  `engine@latest implement`"];
  const wrappedUnnamed = probeSkill({
    mermaid,
    nodes: [{ name: "dispatch", lines: wrappedDo }],
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "`finish?`" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(wrappedUnnamed, SKILL_ANATOMY)).toEqual([
    "arm (b) coverage: dispatch node `dispatch` is named by no discipline's Applies to",
  ]);
  const wrappedNamed = probeSkill({
    mermaid,
    nodes: [{ name: "dispatch", lines: wrappedDo }],
    disciplines: disciplineLines("Invocation discipline", {
      "Applies to": "`dispatch` · `finish?`",
    }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(wrappedNamed, SKILL_ANATOMY)).toEqual([]);
});

const partitionRow = (over: Partial<DisciplineRow> = {}): DisciplineRow => ({
  skill: "probe-a",
  family: "invocation-discipline",
  applies: "`run`",
  rule: "one rule",
  reason: "one reason",
  authority: "human-gate",
  ...over,
});

test("arm (c): one family with a differing Rule is red — an Applies to difference is exempt", () => {
  expect(
    SkillAnatomyCheck.familyEquality([
      partitionRow(),
      partitionRow({ skill: "probe-b", rule: "one rulE" }),
    ]),
  ).toEqual([
    {
      label: "arm (c): family invocation-discipline: **rule** differs between probe-a and probe-b",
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

test("arm (d) membership: a `words:` value naming no printed label is red — a provided label is green", () => {
  const summary = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:summary:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(summary, FIXTURE_PROFILE)).toEqual([
    "arm (d): discipline Invocation discipline: `words:summary:` names no word the engine prints to the reader",
  ]);
  const nonsense = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:nonsense" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(nonsense, FIXTURE_PROFILE)).toEqual([
    "arm (d): discipline Invocation discipline: `words:nonsense` names no word the engine prints to the reader",
  ]);
  const status = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:status:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(status, FIXTURE_PROFILE)).toEqual([]);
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
      SkillAnatomyCheck.authorityMemberProblem(printed, FIXTURE_PROFILE),
      `\`${label}\` is a label the profile's provider prints`,
    ).toEqual([]);
  }
  const errorPrefix = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:templates:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(errorPrefix, FIXTURE_PROFILE)).toEqual([
    "arm (d): discipline Invocation discipline: `words:templates:` names no word the engine prints to the reader",
  ]);
  const empty = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "   " }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(empty, FIXTURE_PROFILE)).toEqual([]);
});

test("arm (d) shape: a value with no `words:` prefix outside the typed literals is red — each typed literal is green", () => {
  const shape = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "status:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(shape, FIXTURE_PROFILE)).toEqual([
    "arm (d): discipline Invocation discipline: `status:` is neither a `words:` member nor a typed literal",
  ]);
  for (const literal of FIXTURE_PROFILE.authorityMembers.typed) {
    const typed = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: literal }),
    });
    expect(SkillAnatomyCheck.authorityMemberProblem(typed, FIXTURE_PROFILE)).toEqual([]);
  }
});

test("arm (d) stays green for a profile with no `words:` class and no label provider — typed literals only", () => {
  const typedOnly: SkillProfile = {
    roster: {},
    disciplineFamilies: FIXTURE_PROFILE.disciplineFamilies,
    disciplineCarriers: {},
    authorityMembers: { typed: FIXTURE_PROFILE.authorityMembers.typed },
    authorBootstrap: { entries: [] },
    edgeConditionWords: FIXTURE_PROFILE.edgeConditionWords,
  };
  const green = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "procedure:self" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(green, typedOnly)).toEqual([]);
});

test("the `### ` kind judgment is narrowed per section — a preamble or section line is red, a node title is green", () => {
  const preamble = probeSkill({ preamble: ["### foo"] });
  expect(SkillAnatomyCheck.headingKindProblem(preamble, SKILL_ANATOMY)).toEqual([
    'unregistered `### ` heading(s): "### foo"',
  ]);
  const invariants = probeSkill({ invariants: ["### foo"] });
  expect(SkillAnatomyCheck.headingKindProblem(invariants, SKILL_ANATOMY)).toEqual([
    'unregistered `### ` heading(s): "### foo"',
  ]);
  const afterDigraph = probeSkill({ afterDigraph: ["### x"] });
  expect(SkillAnatomyCheck.headingKindProblem(afterDigraph, SKILL_ANATOMY)).toEqual([
    'unregistered `### ` heading(s): "### x"',
  ]);
  const nodeTitle = probeSkill({ nodes: [{ name: "run", lines: ["- **Do**: run it"] }] });
  expect(SkillAnatomyCheck.headingKindProblem(nodeTitle, SKILL_ANATOMY)).toEqual([]);
  const disciplineTitle = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
  expect(SkillAnatomyCheck.headingKindProblem(disciplineTitle, SKILL_ANATOMY)).toEqual([]);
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
  expect(SkillAnatomyCheck.frontmatterProblem(frontmatterH3, SKILL_ANATOMY)).toBeNull();
  expect(SkillAnatomyCheck.headingKindProblem(frontmatterH3, SKILL_ANATOMY)).toEqual([]);
});

test("the subgraph parser assigns ownership by declaration position and keeps cross-boundary edges", () => {
  const source = probeSkill({
    mermaid: [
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
    ],
  });
  const an = analyzeSkill("probe-subgraph", source);
  const nodeOfLabel = (label: string): DigraphNode => {
    const found = an.nodes.find((n) => n.label === label);
    expect(found, `no parsed node ${label}`).toBeDefined();
    return found!;
  };
  expect(nodeOfLabel("NEXT-LOOP").compound).toBe(true);
  expect(nodeOfLabel("NEXT-LOOP").subgraph).toBeNull();
  expect(nodeOfLabel("waiting-approval").subgraph).toBeNull();
  expect(nodeOfLabel("review-round").subgraph).toBe("L");
  expect(nodeOfLabel("fix-round").subgraph).toBe("L");
  const crossOut = an.edges.find(
    (e) => e.from === nodeOfLabel("fix-round").id && e.to === nodeOfLabel("waiting-approval").id,
  );
  expect(
    crossOut?.subgraph,
    "an inner-declared cross-boundary edge keeps its declaring block",
  ).toBe("L");
  const outer = an.edges.find(
    (e) => e.from === nodeOfLabel("waiting-approval").id && e.to === nodeOfLabel("review-round").id,
  );
  expect(outer?.subgraph).toBeNull();
  const hubLoop = an.edges.find(
    (e) => e.from === nodeOfLabel("NEXT-LOOP").id && e.to === nodeOfLabel("NEXT-LOOP").id,
  );
  expect(hubLoop?.label).toBe("until next is terminal");
  expect(hubLoop?.subgraph).toBeNull();
});

test("an inner subgraph node without a definition is red — the defined neighbour is green", () => {
  const mermaid = [
    "flowchart TD",
    "  A[entry] --> L",
    "  subgraph L[NEXT-LOOP]",
    "    R[review-round] -->|fix| L",
    "  end",
    "  L -->|until next is terminal| L",
    "  L -->|no next| Z((BLOCKED))",
  ];
  const quad = ["- **Do**: one", "- **Read**: two", "- **Exit**: three", "- **Fail**: four"];
  const red = analyzeSkill(
    "probe-red-inner",
    probeSkill({
      mermaid,
      nodes: [
        { name: "entry", lines: quad },
        { name: "NEXT-LOOP", lines: quad },
      ],
    }),
  );
  expect(SkillAnatomyCheck.nodeCompletenessProblem(red)).toEqual([
    'dangling node without a `### `node`` definition: "review-round" (id=R)',
  ]);
  const green = analyzeSkill(
    "probe-green-inner",
    probeSkill({
      mermaid,
      nodes: [
        { name: "entry", lines: quad },
        { name: "NEXT-LOOP", lines: quad },
        { name: "review-round", lines: quad },
      ],
    }),
  );
  expect(SkillAnatomyCheck.nodeCompletenessProblem(green)).toEqual([]);
});

const LOOP_ROW: SkillRosterRow = { role: "orchestrator", family: "loop" };

test("a hub third out-edge is red — the two pinned out-edges are green", () => {
  const base = [
    "flowchart TD",
    "  A[entry] --> L",
    "  subgraph L[NEXT-LOOP]",
    "    R[review-round] -->|fix| F[fix-round]",
    "    F -->|review| R",
    "  end",
    "  L -->|until next is terminal| L",
    "  L -->|no next| Z((BLOCKED))",
  ];
  const green = analyzeSkill("probe-green-hub", probeSkill({ mermaid: base }));
  expect(
    SkillAnatomyCheck.edgeConditionProblem(green, FIXTURE_PROFILE, SKILL_ANATOMY, LOOP_ROW),
  ).toEqual([]);
  const red = analyzeSkill(
    "probe-red-hub",
    probeSkill({
      mermaid: [...base.slice(0, -1), "  L -->|review| A", base[base.length - 1]!],
    }),
  );
  expect(
    SkillAnatomyCheck.edgeConditionProblem(red, FIXTURE_PROFILE, SKILL_ANATOMY, LOOP_ROW),
  ).toEqual(["the NEXT-LOOP hub carries 3 out-edge(s), expected exactly the 2 pinned"]);
});

test("the allowlist governs inner labeled edges only — an inner bogus label is red, outer local labels and backfill? are green", () => {
  const green = analyzeSkill(
    "probe-inner-green",
    probeSkill({
      mermaid: [
        "flowchart TD",
        "  D{doc-tracked?} -->|tracked| A[entry]",
        "  D -->|untracked| L",
        "  subgraph L[NEXT-LOOP]",
        "    R[review-round] -->|backfill?| B[backfill-document]",
        "    B -->|review| R",
        "  end",
        "  L -->|until next is terminal| L",
        "  L -->|no next| Z((BLOCKED))",
      ],
    }),
  );
  expect(
    SkillAnatomyCheck.edgeConditionProblem(green, FIXTURE_PROFILE, SKILL_ANATOMY, LOOP_ROW),
  ).toEqual([]);
  const red = analyzeSkill(
    "probe-inner-red",
    probeSkill({
      mermaid: [
        "flowchart TD",
        "  A[entry] --> L",
        "  subgraph L[NEXT-LOOP]",
        "    R[review-round] -->|stale| F[fix-round]",
        "  end",
        "  L -->|until next is terminal| L",
        "  L -->|no next| Z((BLOCKED))",
      ],
    }),
  );
  expect(
    SkillAnatomyCheck.edgeConditionProblem(red, FIXTURE_PROFILE, SKILL_ANATOMY, LOOP_ROW),
  ).toEqual(['the inner subgraph edge label "stale" is outside the engine-lexicon pinned phrases']);
});

test("the allowlist is scoped by endpoints — an inner-to-inner edge declared after `end` is governed, its lexicon-labelled neighbour is green", () => {
  const base = [
    "flowchart TD",
    "  A[entry] --> L",
    "  subgraph L[NEXT-LOOP]",
    "    R[review-round] -->|fix| F[fix-round]",
    "  end",
    "  R -->|%LABEL%| F",
    "  L -->|until next is terminal| L",
    "  L -->|no next| Z((BLOCKED))",
  ];
  const red = analyzeSkill(
    "probe-inner-outside-red",
    probeSkill({ mermaid: base.map((line) => line.replace("%LABEL%", "bogus")) }),
  );
  expect(
    SkillAnatomyCheck.edgeConditionProblem(red, FIXTURE_PROFILE, SKILL_ANATOMY, LOOP_ROW),
  ).toEqual(['the inner subgraph edge label "bogus" is outside the engine-lexicon pinned phrases']);
  const green = analyzeSkill(
    "probe-inner-outside-green",
    probeSkill({ mermaid: base.map((line) => line.replace("%LABEL%", "review")) }),
  );
  expect(
    SkillAnatomyCheck.edgeConditionProblem(green, FIXTURE_PROFILE, SKILL_ANATOMY, LOOP_ROW),
  ).toEqual([]);
});

test("check() runs over a skills root with a profile — a valid probe is green", () => {
  const root = mkdtempSync(path.join(tmpdir(), "skill-anatomy-"));
  try {
    const skillDir = path.join(root, "probe");
    const quad = ["- **Do**: run it", "- **Read**: src", "- **Exit**: done", "- **Fail**: blocked"];
    mkdirSync(skillDir, { recursive: true });
    writeFileSync(
      path.join(skillDir, "SKILL.md"),
      probeSkill({ nodes: [{ name: "run", lines: quad }] }),
    );
    const profile: SkillProfile = {
      ...FIXTURE_PROFILE,
      roster: { probe: { role: "utility", family: "onepass" } },
    };
    expect(new SkillAnatomyCheck(profile, root).check()).toEqual([]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

const overLimitMermaid = (): string[] => {
  const ids = Array.from({ length: 16 }, (_, i) => `n${i}`);
  return [
    "flowchart TD",
    ...ids.slice(0, -1).map((id, i) => `  ${id}[${id}] --> ${ids[i + 1]!}[${ids[i + 1]!}]`),
  ];
};

const checkOverLimit = (skillName: string): string[] => {
  const root = mkdtempSync(path.join(tmpdir(), "skill-anatomy-"));
  try {
    const skillDir = path.join(root, skillName);
    mkdirSync(skillDir, { recursive: true });
    writeFileSync(path.join(skillDir, "SKILL.md"), probeSkill({ mermaid: overLimitMermaid() }));
    const profile: SkillProfile = {
      ...FIXTURE_PROFILE,
      roster: { [skillName]: { role: "utility", family: "onepass" } },
    };
    return new SkillAnatomyCheck(profile, root).check().map((finding) => finding.label);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

test("an unregistered over-limit skill still reports the growth boundary", () => {
  const labels = checkOverLimit("probe-over-limit");
  expect(
    labels.some((label) => label.includes("crosses the growth boundary")),
    "an unregistered skill over the limit must report the growth boundary",
  ).toBe(true);
});

test("a registered lexis-argument crossing skips the growth boundary limit", () => {
  const labels = checkOverLimit("lexis-argument");
  expect(
    labels.some((label) => label.includes("crosses the growth boundary")),
    "a registered crossing must skip the growth boundary finding",
  ).toBe(false);
  expect(
    labels.some((label) => label.includes("dangling node without")),
    "the other structural judgments still run for a registered crossing",
  ).toBe(true);
});

test("a registered lexis-exposition crossing skips the growth boundary limit", () => {
  const labels = checkOverLimit("lexis-exposition");
  expect(
    labels.some((label) => label.includes("crosses the growth boundary")),
    "a registered crossing must skip the growth boundary finding",
  ).toBe(false);
  expect(
    labels.some((label) => label.includes("dangling node without")),
    "the other structural judgments still run for a registered crossing",
  ).toBe(true);
});
