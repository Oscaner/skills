// packages/kairos/tests/skill-anatomy.test.ts
// The kairos-side skill-anatomy check: the shared structure grammar and check from
// `packages/skill-anatomy` driven by the kairos anatomy profile. The plugin-specific
// roster, discipline families and carriers, authority members, author bootstrap entries
// and edge-condition words live in `./anatomy-profile.ts`; this file keeps the kairos
// live-green face and the static negative fixtures, each calling the shared public
// predicates and parse entry rather than declaring a local judgment.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  analyzeSkill,
  type DigraphNode,
  type DisciplineRow,
  SKILL_ANATOMY,
  SkillAnatomyCheck,
  type SkillAnatomyContract,
  type SkillRosterRow,
} from "@oscaner-skills/skill-anatomy";
import { expect, test } from "vitest";
import { WORDS } from "../../cdd-engine/src/surface/words/words.ts";
import { KAIROS_PROFILE } from "./anatomy-profile.ts";
import { EXPECTED } from "./helpers.ts";

/** The kairos skills root — every cdd skill's SKILL.md (the check's scan set). */
const SKILLS_ROOT = path.join(fileURLToPath(new URL("..", import.meta.url)), "skills");
/** A skill directory — the dirs carrying SKILL.md under the skills root. */
const SKILL_DIRS = readdirSync(SKILLS_ROOT, { withFileTypes: true })
  .filter((ent) => ent.isDirectory())
  .map((ent) => ent.name);

test("the kairos skills are the closed roster set — directory scan equals the contract registry", () => {
  expect(SKILL_DIRS.length).toBe(EXPECTED);
  for (const name of SKILL_DIRS) {
    expect(KAIROS_PROFILE.roster[name], `unregistered skill dir: ${name}`).toBeTruthy();
  }
});

test("the shipped SKILL.md products pass the skill-anatomy contract (the live green face)", () => {
  const findings = new SkillAnatomyCheck(KAIROS_PROFILE, SKILLS_ROOT).check();
  const lines = findings.map((f) => `  ${f.skill}: ${f.label}`);
  expect(lines, `anatomy findings:\n${lines.join("\n")}`).toEqual([]);
});

test("the growth boundary stands where it always did — two limits and the registered lexis-argument and lexis-exposition crossings", () => {
  // The limits and the registered crossing registry are the frame every live digraph sits
  // inside. This pin outlived the obligation registry that used to be asserted beside it: a
  // discipline is instruction prose, and it now lives in the review procedure's own id block,
  // which moved no structure fact — not a node, not an edge, not a crossing beyond the
  // registered lexis-argument and lexis-exposition ones.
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

test("the frontmatter gate is non-vacuous — a bare-colon description is a real YAML break (D42)", () => {
  // The frontmatter defect class: a bare ASCII `: ` in an unquoted scalar makes the
  // block unparseable (the harness then silently drops the skill). The gate must fire
  // on exactly that shape — asserted through the checker's own frontmatter judgment,
  // so the live-green face is not a vacuous pass.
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
  // The fix shape — the bare colon reworded — parses clean.
  const fixedSrc = brokenSrc.replace("the engine's next: line", "the engine's next face");
  expect(SkillAnatomyCheck.frontmatterProblem(fixedSrc, SKILL_ANATOMY)).toBeNull();
  // A SKILL.md with no frontmatter block is a finding too.
  expect(SkillAnatomyCheck.frontmatterProblem("# no frontmatter\n", SKILL_ANATOMY)).toContain(
    "no leading frontmatter",
  );
});

// The public-section presence judgment is stage-aware — `## Disciplines` is required at the
// shipped `closed` stage, while the four registry sections stay required at every stage. The
// `seeded` half is reached by overriding the stage key on an in-memory variant of the shipped
// constant, so neither half is reachable only by flipping the declaration.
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
  // `seeded` is reachable only as an in-memory variant, and there the source that misses only
  // that section is silent.
  expect(
    SkillAnatomyCheck.publicSectionProblem(SECTIONS_WITHOUT_DISCIPLINES, SEEDED_ANATOMY),
  ).toEqual([]);
  // `closed` requires the section — one label, naming it.
  expect(
    SkillAnatomyCheck.publicSectionProblem(SECTIONS_WITHOUT_DISCIPLINES, {
      ...SKILL_ANATOMY,
      disciplineStage: "closed",
    }),
  ).toEqual(["missing public section `## Disciplines`"]);
  // The neighbour — with the (empty) section in place the closed stage is silent too.
  expect(
    SkillAnatomyCheck.publicSectionProblem(`${SECTIONS_WITHOUT_DISCIPLINES}## Disciplines\n`, {
      ...SKILL_ANATOMY,
      disciplineStage: "closed",
    }),
  ).toEqual([]);
  // The stage gates one key, never the set: the four registry sections are required as before.
  expect(SkillAnatomyCheck.publicSectionProblem("# probe\n", SEEDED_ANATOMY)).toEqual([
    "missing public section `## Flow Digraph`",
    "missing public section `## Node Definitions`",
    "missing public section `## Invariants`",
    "missing public section `## Failure Modes`",
  ]);
  // The gated key is DERIVED: it is the declaration's own `disciplineSection`, and the three
  // judgments that need the section resolve it there. This pins the relation that makes that
  // single home work — the declared key names a registered PUBLIC section — so a rename on the
  // declaration face cannot leave the judgments pointing at a key no section row carries (which
  // would make the presence branch require nothing and the four arms judge an empty set).
  const gatedSection = SKILL_ANATOMY.disciplineSection;
  expect(
    SKILL_ANATOMY.sectionRegistry.sections[gatedSection],
    `the gated section key \`${gatedSection}\` names no section row`,
  ).toBeDefined();
  expect(SKILL_ANATOMY.sectionRegistry.public).toContain(gatedSection);
});

// The `# ` title-domain judgment — two judgments over one WINDOW (after the front-matter fence,
// before the first `## `), with four mutually exclusive labels. The fixtures are inline
// SKILL.md-shaped probes; the window neighbours each kill one wrong reading base.
const titleProbe = (lines: readonly string[]): string =>
  ["---", "name: probe", "---", ...lines].join("\n");

const TITLE_WITH_SECTIONS = ["", "# probe", "", "## Flow Digraph", ""];

test("the `# ` title domain counts one window — each label fires alone, four neighbours stay green", () => {
  // The three violations — one label each, mutually exclusive.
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
  // The same empty-title violation one whitespace further — `# ` followed only by spaces still
  // carries no title text, so the content test must read the trimmed content, not the raw line
  // (the declared pattern's `.` matches a space).
  expect(
    SkillAnatomyCheck.titleProblem(titleProbe(["", "#   ", "", "## Flow Digraph"]), SKILL_ANATOMY),
  ).toEqual(['title: empty "# " heading']);
  // Neighbour 1 — exactly one title line.
  expect(SkillAnatomyCheck.titleProblem(titleProbe(TITLE_WITH_SECTIONS), SKILL_ANATOMY)).toEqual(
    [],
  );
  // Neighbour 2 — a fenced `# install …` line is content: the count runs over `stripFences`.
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "```", "# install the engine", "```", "", "## Flow Digraph"]),
      SKILL_ANATOMY,
    ),
  ).toEqual([]);
  // Neighbour 3 — a `# ` comment INSIDE the front-matter block is not a second title: the
  // reading base drops the leading `---` block before it counts. Both front-matter readers are
  // asserted on this one source, so the two cannot drift into reading the block differently.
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
  // Neighbour 4 — the window: a `# note` line under `## Invariants` is outside it, so a count
  // over the whole body (which would see two `# ` lines) is red here.
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "## Invariants", "# note", ""]),
      SKILL_ANATOMY,
    ),
  ).toEqual([]);
});

const PREAMBLE_LABEL =
  'title: non-empty text between the front-matter fence and the first "## " heading';

// The fourth title label — the preamble region judged empty at the shipped `closed` stage. The
// region is the window the other three labels read: after the front-matter fence, before the first
// `## ` line.
test("the preamble region is judged empty — prose above the title and prose under it are both red, and a `### ` line keeps its one owner", () => {
  // ① Between the fence and the `# ` title — the region's left edge. A window written as "after
  //    the `# ` line" passes this cell, so the left edge is the one fact this case reads.
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "a prose line above the title", "", "# probe", "", "## Flow Digraph"]),
      SKILL_ANATOMY,
    ),
  ).toEqual([PREAMBLE_LABEL]);
  // ② Between the `# ` title and the first `## ` line.
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "a prose line under the title", "", "## Flow Digraph"]),
      SKILL_ANATOMY,
    ),
  ).toEqual([PREAMBLE_LABEL]);
  // ③ The neighbour — no prose at all, which is the live shape of every shipped skill.
  expect(SkillAnatomyCheck.titleProblem(titleProbe(TITLE_WITH_SECTIONS), SKILL_ANATOMY)).toEqual(
    [],
  );
  // ④ A `### ` line in the region keeps its one owner: `headingKindProblem` names it and this
  //    judgment stays silent, so one line is never reported twice.
  const headingKindOnly = titleProbe(["", "# probe", "", "### foo", "", "## Flow Digraph"]);
  expect(SkillAnatomyCheck.titleProblem(headingKindOnly, SKILL_ANATOMY)).toEqual([]);
  expect(SkillAnatomyCheck.headingKindProblem(headingKindOnly, SKILL_ANATOMY)).toEqual([
    'unregistered `### ` heading(s): "### foo"',
  ]);
  // ⑤ The stage read — the same red source is silent at `seeded`, the half an in-memory variant
  //    reaches: a `seeded` run must not judge a region it does not require to be empty.
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "a prose line under the title", "", "## Flow Digraph"]),
      SEEDED_ANATOMY,
    ),
  ).toEqual([]);
});

// The four-field presence judgment — non-empty values, two labels per shape, and an empty
// `## Disciplines` section that is silent (an empty section is legal; no placeholder row). The
// section line is a parameter so the heading shape itself can be varied: the presence check reads
// every `## ` heading trimmed, so a heading carrying trailing whitespace is the same registered
// section to it — the discipline read must locate it the same way.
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
  // The violation — the exact string, so both the prefix and the discipline title are read.
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(
      disciplineProbe(DISCIPLINE_WITHOUT_AUTHORITY),
      SKILL_ANATOMY,
    ),
  ).toEqual(["discipline Invocation discipline: missing its **Authority** field"]);
  // The neighbour — all four fields carry a value.
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(
      disciplineProbe(DISCIPLINE_COMPLETE),
      SKILL_ANATOMY,
    ),
  ).toEqual([]);
  // The empty-value violation — the label line is there, its value is not.
  const emptyAppliesTo = DISCIPLINE_COMPLETE.replace("`finish?`", "   ");
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(disciplineProbe(emptyAppliesTo), SKILL_ANATOMY),
  ).toEqual(["discipline Invocation discipline: empty **Applies to**"]);
  // An empty `## Disciplines` section is legal — the judgment never presupposes a discipline.
  expect(SkillAnatomyCheck.disciplinePresenceProblem(disciplineProbe(""), SKILL_ANATOMY)).toEqual(
    [],
  );
});

test("the discipline read locates the section the same way its presence check does — trailing whitespace and CRLF are that section", () => {
  const MISSING_AUTHORITY = ["discipline Invocation discipline: missing its **Authority** field"];
  // Trailing space / tab on the heading line: the presence check already calls the section
  // present (it trims each `## ` heading), so the discipline inside must still be judged.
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
  // A CRLF source carries a `\r` in front of every line ending — the same heading bytes once
  // trimmed, so the omitted field is still red.
  const crlf = disciplineProbe(DISCIPLINE_WITHOUT_AUTHORITY).replace(/\n/g, "\r\n");
  expect(SkillAnatomyCheck.disciplinePresenceProblem(crlf, SKILL_ANATOMY)).toEqual(
    MISSING_AUTHORITY,
  );
});

// A YAML comment is not a heading. The leading `---` block is outside every structural region
// (spec §1.1 puts the preamble region after it), so a `## Disciplines` comment line must not make
// the section present and a `### ` comment line must not become a discipline. This document is
// legal — its front matter parses clean — and carries no such section anywhere.
test("the discipline read starts after the front-matter block — a `## Disciplines` comment is not that section", () => {
  expect(
    SkillAnatomyCheck.frontmatterProblem(FRONTMATTER_SECTION_COMMENTS, SKILL_ANATOMY),
  ).toBeNull();
  // No section, so no discipline: the comment line is no `### ` title and produces neither a
  // presence label nor an arm (a) label.
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(FRONTMATTER_SECTION_COMMENTS, SKILL_ANATOMY),
  ).toEqual([]);
  expect(
    SkillAnatomyCheck.disciplineFamilyProblem(FRONTMATTER_SECTION_COMMENTS, KAIROS_PROFILE),
  ).toEqual([]);
  // The section gate must see the same absence the four arms see: at `closed` the missing
  // `## Disciplines` is the presence judgment's label — a heading read over the raw source finds
  // the comment line and passes the gate over a section that does not exist.
  expect(
    SkillAnatomyCheck.publicSectionProblem(FRONTMATTER_SECTION_COMMENTS, {
      ...SKILL_ANATOMY,
      disciplineStage: "closed",
    }),
  ).toEqual(["missing public section `## Disciplines`"]);
  // The `### ` comment line is outside the judged region for the kind judgment too.
  expect(SkillAnatomyCheck.headingKindProblem(FRONTMATTER_SECTION_COMMENTS, SKILL_ANATOMY)).toEqual(
    [],
  );
});

// The four discipline arms and the section-narrowed `### ` kind judgment. Every fixture is an
// inline SKILL.md-shaped probe built here — the fixture owns its name (a neutral slug), nothing
// points at a repository document, and no case touches `SKILL_DIRS`: each judgment is called
// directly with its source.
const PROBE_SLUG = "2026-01-01-demo-p39-design";

/** One `### ` discipline block — its title and its four field lines. Field ORDER is the
 *  caller's; every judgment reads presence, never order. */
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

/** An inline SKILL.md-shaped probe — front-matter, a `# ` title, the mermaid digraph, the node
 *  definitions, the two tables and the discipline blocks one case judges. */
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

/** A legal SKILL.md whose front matter carries `## Disciplines` and a `### ` line as YAML comments
 *  — and which carries no such section anywhere. Deliberately not built through `probeSkill`:
 *  the comment lines ARE the fixture, so the block is written out rather than templated. */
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

test("arm (a): a discipline title outside the family table is red — the registered neighbour is green", () => {
  const unregistered = probeSkill({ disciplines: disciplineLines("Unregistered discipline") });
  expect(SkillAnatomyCheck.disciplineFamilyProblem(unregistered, KAIROS_PROFILE)).toEqual([
    'arm (a): discipline title "Unregistered discipline" carries no row in the discipline family table',
  ]);
  const registered = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
  expect(SkillAnatomyCheck.disciplineFamilyProblem(registered, KAIROS_PROFILE)).toEqual([]);
});

test("arm (a): a title naming an inherited object member carries no row — the family table is asked for its OWN keys", () => {
  // `disciplineFamilies` is a plain object, so an `in`-shaped read answers for `Object.prototype`
  // too. A discipline titled after an inherited member carries no row and must be red like any
  // other row-less title; a read that consults the prototype chain silences arm (a) here and puts
  // a function into the derived `family` column the family equation groups on.
  for (const title of ["constructor", "toString", "valueOf", "__proto__"]) {
    const inherited = probeSkill({ disciplines: disciplineLines(title) });
    expect(
      SkillAnatomyCheck.disciplineFamilyProblem(inherited, KAIROS_PROFILE),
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
  const declaredPairs = Object.entries(KAIROS_PROFILE.disciplineCarriers).flatMap(
    ([family, carriers]) => carriers.map((carrier) => ({ carrier, family })),
  );
  const carried = (
    pairs: ReadonlyArray<{ carrier: string; family: string }>,
  ): Map<string, DisciplineRow[]> => {
    const rows = new Map<string, DisciplineRow[]>();
    for (const { carrier, family } of pairs) {
      rows.set(carrier, [...(rows.get(carrier) ?? []), row(carrier, family)]);
    }
    return rows;
  };

  // Every declared carrier, each carrying every family it owes: green.
  expect(SkillAnatomyCheck.carrierPresenceProblem(carried(declaredPairs), KAIROS_PROFILE)).toEqual(
    [],
  );

  // Rank the declared carriers by how many families they owe, so the two carrier-selection
  // cases below pick a carrier from the declaration rather than naming one.
  const familiesByCarrier = new Map<string, string[]>();
  for (const { carrier, family } of declaredPairs) {
    familiesByCarrier.set(carrier, [...(familiesByCarrier.get(carrier) ?? []), family]);
  }
  const rankedCarriers = [...familiesByCarrier.entries()].sort(
    ([, a], [, b]) => b.length - a.length,
  );
  const emptyCarrier = rankedCarriers[0]![0];
  const missingCarrier = rankedCarriers[1]![0];
  // A family name that is declared but carries no carrier row — the wrong family these rows
  // carry, derived so no declared carrier family is spelled here.
  const wrongFamily = Object.values(KAIROS_PROFILE.disciplineFamilies).find(
    (family) => !(family in KAIROS_PROFILE.disciplineCarriers),
  )!;

  // The same carriers with nothing of that family — every row carries a different family, so
  // the declaration is the only fact that makes each pair red.
  expect(
    SkillAnatomyCheck.carrierPresenceProblem(
      carried(declaredPairs.map((pair) => ({ ...pair, family: wrongFamily }))),
      KAIROS_PROFILE,
    ),
  ).toEqual(
    declaredPairs.map(({ carrier, family }) => ({
      label: `carrier: ${carrier} is a declared carrier of family ${family} and carries none of it`,
      skill: carrier,
    })),
  );

  // No discipline at all: the same inner-layer finding, so an empty section cannot pass unseen.
  const empty = carried(declaredPairs);
  empty.set(emptyCarrier, []);
  expect(SkillAnatomyCheck.carrierPresenceProblem(empty, KAIROS_PROFILE)).toEqual(
    declaredPairs
      .filter(({ carrier }) => carrier === emptyCarrier)
      .map(({ carrier, family }) => ({
        label: `carrier: ${carrier} is a declared carrier of family ${family} and carries none of it`,
        skill: carrier,
      })),
  );

  // The OUTER layer: a declared carrier the scan never saw resolves to nothing, and the name
  // itself is the finding — a typo or a rename's residue cannot be silently unvisited.
  const missing = carried(declaredPairs);
  missing.delete(missingCarrier);
  expect(SkillAnatomyCheck.carrierPresenceProblem(missing, KAIROS_PROFILE)).toEqual(
    declaredPairs
      .filter(({ carrier }) => carrier === missingCarrier)
      .map(({ carrier, family }) => ({
        label: `carrier: ${carrier} is declared a carrier of family ${family} and names no skill`,
        skill: carrier,
      })),
  );

  // A skill the table names as no carrier is not judged by this arm at any point.
  const named = new Set<string>(declaredPairs.map(({ carrier }) => carrier));
  const bystanders = carried(declaredPairs);
  for (const skill of SKILL_DIRS.filter((name) => !named.has(name))) {
    bystanders.set(skill, [row(skill, wrongFamily)]);
  }
  expect(SkillAnatomyCheck.carrierPresenceProblem(bystanders, KAIROS_PROFILE)).toEqual([]);

  // A family whose carrier set is empty is owed by nobody.
  const emptyFamily = Object.keys(KAIROS_PROFILE.disciplineCarriers)[0]!;
  expect(
    SkillAnatomyCheck.carrierPresenceProblem(new Map(), {
      ...KAIROS_PROFILE,
      disciplineCarriers: { [emptyFamily]: [] },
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
  // The same value in plain prose — no backticks. The value read is `·`-separated names with the
  // backticks optional, so `ghost` IS a name here and the existence face reds; a name the digraph
  // carries stays green in either spelling. A read that only recognises backticked tokens sees no
  // candidate in this source and passes it unseen.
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
  const nodes = [{ name: "dispatch", lines: ["- **Do**: dispatch `cdd-engine@latest implement`"] }];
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
  // A `Do` wrapped over two lines: the engine call sits on the continuation line, and the
  // quantifier's domain is the ELEMENT — a one-line read would let this node go unnamed unseen.
  const wrappedDo = ["- **Do**: dispatch the wave via", "  `cdd-engine@latest implement`"];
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

test("arm (d) membership: a `words:` value naming no printed label is red — `words:status:` is green", () => {
  const summary = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:summary:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(summary, KAIROS_PROFILE)).toEqual([
    "arm (d): discipline Invocation discipline: `words:summary:` names no word the engine prints to the reader",
  ]);
  const nonsense = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:nonsense" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(nonsense, KAIROS_PROFILE)).toEqual([
    "arm (d): discipline Invocation discipline: `words:nonsense` names no word the engine prints to the reader",
  ]);
  const status = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:status:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(status, KAIROS_PROFILE)).toEqual([]);
  // The members the render slice prints at the head of a row are in the class; the labels a
  // render file writes in an ERROR MESSAGE are not — `templates: ` opens a thrown configuration
  // error, never a printed row, so a discipline citing it names a word the reader never
  // resolves.
  const capsuleRow = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:doc:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(capsuleRow, KAIROS_PROFILE)).toEqual([]);
  // The same class one render face over: `preview.ts` publishes its row heads as labelled
  // pairs and prints `lock:` on its held block, and `init.ts` prints `init:` — every one of
  // them a label the reader resolves, so every one a legal member. A derivation anchored to
  // two named files rejects all three, and its finding tells the author a word the engine
  // prints is not printed.
  for (const label of ["words:step:", "words:lock:", "words:init:", "words:reads:"]) {
    const printed = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: label }),
    });
    expect(
      SkillAnatomyCheck.authorityMemberProblem(printed, KAIROS_PROFILE),
      `\`${label}\` is a label a render face prints to the reader`,
    ).toEqual([]);
  }
  const reasonCell = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:log:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(reasonCell, KAIROS_PROFILE)).toEqual([]);
  const errorPrefix = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:templates:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(errorPrefix, KAIROS_PROFILE)).toEqual([
    "arm (d): discipline Invocation discipline: `words:templates:` names no word the engine prints to the reader",
  ]);
  // An empty Authority is the presence judgment's cell — arm (d) produces no label for it.
  const empty = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "   " }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(empty, KAIROS_PROFILE)).toEqual([]);
});

test("arm (d) shape: a value with no `words:` prefix outside the typed literals is red — each typed literal is green", () => {
  const shape = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "status:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(shape, KAIROS_PROFILE)).toEqual([
    "arm (d): discipline Invocation discipline: `status:` is neither a `words:` member nor a typed literal",
  ]);
  for (const literal of KAIROS_PROFILE.authorityMembers.typed) {
    const typed = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: literal }),
    });
    expect(SkillAnatomyCheck.authorityMemberProblem(typed, KAIROS_PROFILE)).toEqual([]);
  }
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
  // A `### ` line after the mermaid block — the section is `## Flow Digraph`, which is not the
  // node-definitions section, so the line is registry-external on its own.
  const afterDigraph = probeSkill({ afterDigraph: ["### x"] });
  expect(SkillAnatomyCheck.headingKindProblem(afterDigraph, SKILL_ANATOMY)).toEqual([
    'unregistered `### ` heading(s): "### x"',
  ]);
  // Neighbours: a backticked node title inside `## Node Definitions`, and a discipline title
  // inside `## Disciplines` (arm (a)'s to judge by construction).
  const nodeTitle = probeSkill({ nodes: [{ name: "run", lines: ["- **Do**: run it"] }] });
  expect(SkillAnatomyCheck.headingKindProblem(nodeTitle, SKILL_ANATOMY)).toEqual([]);
  const disciplineTitle = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
  expect(SkillAnatomyCheck.headingKindProblem(disciplineTitle, SKILL_ANATOMY)).toEqual([]);
  // Neighbour: a `### ` line at line start INSIDE the front-matter block — `### …` is a legal
  // YAML comment line there, and the frontmatter gate parses the block clean. It is outside the
  // region this judgment reads, exactly as `titleProblem` drops the block before counting `# `
  // lines. A read base that starts from the raw source reds a legal document and teaches the
  // author to edit valid prose to satisfy the judgment.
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

// The contract's route-fact wording governs what a SKILL.md may say about `next:` — it is the
// stance the consumer surface is judged against, so it must speak the CURRENT contract. The
// instruction phrase is read from the word table (the single source), never re-typed here; the
// retired stances are banned outright so the row cannot drift back.
const RETIRED_ROUTE_FACTS: Array<[string, RegExp]> = [
  ["the literal-is-the-dispatch stance", /the literal IS the dispatch/],
  ["the kind→command mapping note", /kind→command mapping/],
  ["the dispatch-ready literal stance", /dispatch-ready literal/],
];

test("the contract's route-fact wording speaks the current `next:` contract, never a retired stance", () => {
  const row = SKILL_ANATOMY.wording.routeFactRule;
  expect(
    row,
    "the route-fact wording must quote the word table's pipeline instruction phrase",
  ).toContain(WORDS.route.handoffRef);
  for (const [label, re] of RETIRED_ROUTE_FACTS) {
    expect(row, `the route-fact wording carries ${label}`).not.toMatch(re);
  }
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
    SkillAnatomyCheck.edgeConditionProblem(green, KAIROS_PROFILE, SKILL_ANATOMY, LOOP_ROW),
  ).toEqual([]);
  const red = analyzeSkill(
    "probe-red-hub",
    probeSkill({
      mermaid: [...base.slice(0, -1), "  L -->|review| A", base[base.length - 1]!],
    }),
  );
  expect(
    SkillAnatomyCheck.edgeConditionProblem(red, KAIROS_PROFILE, SKILL_ANATOMY, LOOP_ROW),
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
    SkillAnatomyCheck.edgeConditionProblem(green, KAIROS_PROFILE, SKILL_ANATOMY, LOOP_ROW),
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
    SkillAnatomyCheck.edgeConditionProblem(red, KAIROS_PROFILE, SKILL_ANATOMY, LOOP_ROW),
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
    SkillAnatomyCheck.edgeConditionProblem(red, KAIROS_PROFILE, SKILL_ANATOMY, LOOP_ROW),
  ).toEqual(['the inner subgraph edge label "bogus" is outside the engine-lexicon pinned phrases']);
  const green = analyzeSkill(
    "probe-inner-outside-green",
    probeSkill({ mermaid: base.map((line) => line.replace("%LABEL%", "review")) }),
  );
  expect(
    SkillAnatomyCheck.edgeConditionProblem(green, KAIROS_PROFILE, SKILL_ANATOMY, LOOP_ROW),
  ).toEqual([]);
});

test("every skill carrying the Approval gate family has a waiting-approval node in its digraph", () => {
  const gateTitle = "### Approval gate";
  const carriers = SKILL_DIRS.filter((name) =>
    readFileSync(path.join(SKILLS_ROOT, name, "SKILL.md"), "utf8").includes(gateTitle),
  );
  expect(carriers.length, "no skill carries the Approval gate family").toBeGreaterThan(0);
  for (const name of carriers) {
    const an = analyzeSkill(name, readFileSync(path.join(SKILLS_ROOT, name, "SKILL.md"), "utf8"));
    expect(
      an.nodes.some((n) => n.label === "waiting-approval"),
      `${name} carries the Approval gate family but no waiting-approval node`,
    ).toBe(true);
  }
});
