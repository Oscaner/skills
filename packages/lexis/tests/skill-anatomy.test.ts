// packages/lexis/tests/skill-anatomy.test.ts
// The lexis-side skill-anatomy check: the shared structure grammar and check from
// `packages/skill-anatomy` driven by the lexis anatomy profile, plus the topology red
// assertions the lexis skills owe (the rulebook chain, the polishing workflow's
// prerequisite block and the argument, exposition, copy, narrative, literary, paper
// and practical orchestrators' nodes, gates and subgraph boundaries).

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeSkill, nodeBlocks, SkillAnatomyCheck } from "@oscaner-skills/skill-anatomy";
import { expect, test } from "vitest";
import { LEXIS_ANATOMY } from "./anatomy-contract.ts";
import { LEXIS_PROFILE } from "./anatomy-profile.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_ROOT = path.join(HERE, "..", "skills");
const SKILL_DIRS = readdirSync(SKILLS_ROOT, { withFileTypes: true })
  .filter((ent) => ent.isDirectory())
  .map((ent) => ent.name);

const readSkill = (name: string): string =>
  readFileSync(path.join(SKILLS_ROOT, name, "SKILL.md"), "utf8");

test("the lexis skills are the closed roster set — directory scan equals the lexis roster", () => {
  expect([...SKILL_DIRS].sort()).toEqual(Object.keys(LEXIS_PROFILE.roster).sort());
});

test("the shipped lexis SKILL.md products pass the skill-anatomy check (the live green face)", () => {
  const findings = new SkillAnatomyCheck(LEXIS_PROFILE, SKILLS_ROOT, LEXIS_ANATOMY).check();
  const lines = findings.map((f) => `  ${f.skill}: ${f.label}`);
  expect(lines, `anatomy findings:\n${lines.join("\n")}`).toEqual([]);
});

test("the lexis growth boundary carries two limits and the seven genre crossing rationales", () => {
  const boundary = LEXIS_PROFILE.growthBoundary;
  expect(boundary?.nodeLimit).toBe(15);
  expect(boundary?.edgeLimit).toBe(17);
  const crossings = boundary?.crossings ?? {};
  expect(Object.keys(crossings)).toEqual([
    "lexis-argument",
    "lexis-exposition",
    "lexis-copy",
    "lexis-narrative",
    "lexis-literary",
    "lexis-paper",
    "lexis-practical",
  ]);
  for (const crossing of [
    "lexis-argument",
    "lexis-exposition",
    "lexis-copy",
    "lexis-narrative",
    "lexis-literary",
    "lexis-paper",
    "lexis-practical",
  ] as const) {
    expect(
      crossings[crossing]?.trim().length,
      `${crossing} needs a non-empty rationale`,
    ).toBeGreaterThan(0);
  }
});

test("lexis-style is the four-rule chain into the APPLIED terminal — no contract, no upstream node, no BLOCKED edge", () => {
  const an = analyzeSkill("lexis-style", readSkill("lexis-style"), LEXIS_ANATOMY);
  expect(an.nodes.map((n) => n.label).sort()).toEqual([
    "APPLIED: rules held",
    "connectives",
    "paragraphs",
    "punctuation",
    "reference",
  ]);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  const linked = (from: string, to: string): boolean =>
    an.edges.some((e) => e.from === idOf.get(from) && e.to === idOf.get(to));
  expect(linked("paragraphs", "connectives"), "paragraphs → connectives").toBe(true);
  expect(linked("connectives", "reference"), "connectives → reference").toBe(true);
  expect(linked("reference", "punctuation"), "reference → punctuation").toBe(true);
  expect(linked("punctuation", "APPLIED: rules held"), "punctuation → APPLIED").toBe(true);
  const terminal = an.nodes.find((n) => n.label === "APPLIED: rules held");
  expect(terminal?.type).toBe("terminal");
  expect(
    an.nodes.some((n) => n.label === "contract"),
    "no contract node",
  ).toBe(false);
  expect(
    an.nodes.some((n) => /^run-writing-.*-session$/.test(n.label)),
    "no upstream drafting node",
  ).toBe(false);
  expect(
    an.edges.some((e) => e.label.includes("install mattpocock-skills")),
    "no upstream BLOCKED edge",
  ).toBe(false);
  expect(
    an.nodes.some((n) => n.label.startsWith("BLOCKED")),
    "no BLOCKED terminal",
  ).toBe(false);
});

test("lexis-polish carries its workflow nodes and the lexis-style missing BLOCKED edge", () => {
  const an = analyzeSkill("lexis-polish", readSkill("lexis-polish"), LEXIS_ANATOMY);
  const labels = new Set(an.nodes.map((n) => n.label));
  for (const required of [
    "run-lexis-style-session",
    "mode?",
    "diagnose",
    "repair?",
    "repair",
    "deliver",
  ]) {
    expect(labels.has(required), `missing node ${required}`).toBe(true);
  }
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  const blockedEdge = an.edges.find(
    (e) => e.from === idOf.get("run-lexis-style-session") && e.label === "lexis-style missing",
  );
  expect(blockedEdge, "the lexis-style missing edge must exist").toBeDefined();
  const target = an.nodes.find((n) => n.id === blockedEdge?.to);
  expect(target?.type).toBe("terminal");
  expect(target?.label.startsWith("BLOCKED")).toBe(true);
});

/** The topology data one genre orchestrator contributes to the shared assertion shape. The
 *  optional `registerNode` names the genre's register planning node (its audit node is
 *  `audit-<name>`) and is carried only by the genres that own a register face. */
type GenreOrchestratorSpec = {
  readonly skill: string;
  readonly planning: readonly string[];
  readonly audit: readonly string[];
  readonly review: string;
  readonly drafting: readonly string[];
  readonly gaps: readonly (readonly [gap: string, target: string])[];
  readonly absentLabels: readonly string[];
  readonly absentFragments: readonly string[];
  readonly presentLabels: readonly string[];
  readonly blockedEdges: readonly (readonly [from: string, edgeLabel: string, terminal: string])[];
  readonly registerNode?: string;
  /** The genre's own wording for the finished file's path; every drafting node's `Do` must
   *  name it when it hands the working file path upstream. */
  readonly draftPathTerm: string;
};

const BLOCKED_TERMINALS = ["BLOCKED: load lexis-polish", "BLOCKED: load lexis-style"] as const;

/** The docking line's own non-name tokens: the manual-only frontmatter flag. The skill a node
 *  docks at is named bare in backticks, so its name is asserted from the node label instead. */
const DOCKING_TOKENS = ["disable-model-invocation"] as const;

/** The upstream drafting skills the lexis genre orchestrators dock at — the declared candidate
 *  set a backticked upstream skill name resolves into. */
const UPSTREAM_SKILLS = ["writing-fragments", "writing-shape", "writing-beats"] as const;

/** One shipped surface file: its path and its bytes. */
type SurfaceFile = { readonly path: string; readonly text: string };

/** Every file under `packages/lexis/skills`, sorted — SKILL.md, locale guides and platform
 *  guides alike. */
const skillSurface = (): SurfaceFile[] => {
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(full);
    }
  };
  walk(SKILLS_ROOT);
  return files.sort().map((file) => ({ path: file, text: readFileSync(file, "utf8") }));
};

/** Every inline-code token a text carries — the backtick range a skill name is written in. */
const inlineCodeTokensOf = (text: string): string[] => {
  const tokens = new Set<string>();
  for (const match of text.matchAll(/`([^`\n]+)`/g)) {
    const token = match[1];
    if (token !== undefined) tokens.add(token);
  }
  return [...tokens].sort();
};

/** Whether a backticked token is a skill-name candidate: a lexis skill (`lexis-` prefix) or an
 *  upstream drafting skill. Ordinary English inside backticks is neither. */
const isSkillNameCandidate = (token: string): boolean =>
  token.startsWith("lexis-") || (UPSTREAM_SKILLS as readonly string[]).includes(token);

/** The backticked skill names a surface carries that resolve into neither the lexis roster nor
 *  the declared upstream candidate set. */
const unresolvedSkillNames = (entries: readonly SurfaceFile[]): string[] => {
  const roster = new Set(Object.keys(LEXIS_PROFILE.roster));
  const upstream = new Set<string>(UPSTREAM_SKILLS);
  const unresolved: string[] = [];
  for (const entry of entries) {
    for (const token of inlineCodeTokensOf(entry.text)) {
      if (!isSkillNameCandidate(token)) continue;
      if (roster.has(token) || upstream.has(token)) continue;
      unresolved.push(`${entry.path}: ${token}`);
    }
  }
  return unresolved;
};

/** The slash skill-reference shape (`/<namespace>:<skill>`) a shipped lexis prose line must
 *  not carry: a skill is named bare, in backticks, and belongs to no harness spelling. */
const SLASH_REF_SHAPE = /\/[A-Za-z0-9_-]+:[A-Za-z0-9_-]+/g;

/** The harness-paired companion shape (`（pi：…`), built from its halves so this file carries
 *  no literal copy of the retired token the sweep scans for. */
const PI_PAIR_SHAPE = "（pi" + "：";

/** The slash-shape and harness-pair hits a surface carries. */
const retiredRefShapeHits = (entries: readonly SurfaceFile[]): string[] => {
  const hits: string[] = [];
  for (const entry of entries) {
    for (const match of entry.text.matchAll(SLASH_REF_SHAPE)) {
      hits.push(`${entry.path}: ${match[0]}`);
    }
    if (entry.text.includes(PI_PAIR_SHAPE)) hits.push(`${entry.path}: harness pair`);
  }
  return hits;
};

/** The retired type-file tokens a surface must not carry. Built from halves so this file stays
 *  clean under the tree-wide sweep. */
const RETIRED_TYPE_FILE_TOKENS = [
  "branch" + "es/",
  "branch " + "file",
  "this " + "branch",
] as const;

/** The case-insensitive hits of the retired type-file tokens a surface carries. */
const retiredTypeFileHits = (entries: readonly SurfaceFile[]): string[] => {
  const hits: string[] = [];
  for (const entry of entries) {
    const lowered = entry.text.toLowerCase();
    for (const token of RETIRED_TYPE_FILE_TOKENS) {
      if (lowered.includes(token)) hits.push(`${entry.path}: ${token}`);
    }
  }
  return hits;
};

/** The terms a drafting node's `Do` may use for the working file path — the default
 *  placement's `<stem>-working.md` file the upstream skill writes into. */
const WORKING_FILE_PATH_TERMS = ["working file path", "working markdown file path"] as const;

/** One node definition's named element line — the `- **<element>**:` line, or the empty
 *  string when the node or its element is absent. */
const nodeElement = (
  source: string,
  node: string,
  element: "Do" | "Read" | "Exit" | "Fail",
): string => {
  const heading = `### \`${node}\``;
  const start = source.indexOf(heading);
  if (start < 0) return "";
  const rest = source.slice(start + heading.length);
  const nextHeading = rest.search(/\n### `/);
  const section = nextHeading < 0 ? rest : rest.slice(0, nextHeading);
  return section.split("\n").find((line) => line.startsWith(`- **${element}**:`)) ?? "";
};

const draftingNodeDo = (source: string, node: string): string => nodeElement(source, node, "Do");

/** The body of a skill's `## Invariants` section — up to the next `## ` heading, or the
 *  empty string when the section is absent. */
const invariantsSection = (source: string): string => {
  const marker = "\n## Invariants\n";
  const start = source.indexOf(marker);
  if (start < 0) return "";
  const rest = source.slice(start + marker.length);
  const nextHeading = rest.search(/\n## /);
  return nextHeading < 0 ? rest : rest.slice(0, nextHeading);
};

const analyzeGenre = (skill: string) => analyzeSkill(skill, readSkill(skill), LEXIS_ANATOMY);

/** The one topology assertion shape every genre orchestrator owes: one node definition per
 *  declared node, the review gaps back to planning, the review gate into polish, two named
 *  BLOCKED edges, four stage subgraphs and an isolated audit branch. Each skill supplies only
 *  its own data. */
const registerGenreOrchestratorChecks = (spec: GenreOrchestratorSpec): void => {
  const required = [
    ...spec.planning,
    ...spec.audit,
    "deliver-report",
    spec.review,
    "review?",
    "run-lexis-style-session",
    "mode?",
    ...spec.drafting,
    "run-lexis-polish-session",
    "planning",
    "drafting",
    "review",
    "audit-boundary",
  ];
  const expectedNodes = new Set(required).size;

  test(`${spec.skill} declares its ${expectedNodes} node definitions and the planning, audit, gate and dependency nodes`, () => {
    const an = analyzeGenre(spec.skill);
    const labels = new Set(an.nodes.map((n) => n.label));
    expect(an.sections.length).toBe(expectedNodes);
    const nonTerminal = an.nodes
      .filter((n) => n.type !== "terminal")
      .map((n) => n.label)
      .sort();
    expect([...an.sections].sort()).toEqual(nonTerminal);
    for (const node of required) {
      expect(labels.has(node), `missing node ${node}`).toBe(true);
    }
  });

  test(`${spec.skill} routes the ${spec.gaps.length} review gaps back to planning and gates every pass through review?`, () => {
    const an = analyzeGenre(spec.skill);
    const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
    for (const [gap, target] of spec.gaps) {
      const edge = an.edges.find(
        (e) => e.from === idOf.get("review?") && e.to === idOf.get(target) && e.label === gap,
      );
      expect(edge, `review? --${gap}--> ${target}`).toBeDefined();
    }
    const labels = an.nodes.map((n) => n.label);
    for (const absent of spec.absentLabels) {
      expect(labels.includes(absent), `no ${absent} node`).toBe(false);
    }
    for (const fragment of spec.absentFragments) {
      expect(
        labels.some((label) => label.includes(fragment)),
        `no ${fragment} node`,
      ).toBe(false);
    }
    for (const present of spec.presentLabels) {
      expect(labels.includes(present), `fixed ${present} node is present`).toBe(true);
    }
    const polishIn = an.edges.filter((e) => e.to === idOf.get("run-lexis-polish-session"));
    expect(polishIn.length, "the review gate is the only entry to polish").toBeGreaterThan(0);
    for (const edge of polishIn) {
      expect(edge.from, "only review? enters polish").toBe(idOf.get("review?"));
      expect(edge.label, "only a pass enters polish").toBe("pass");
    }
  });

  test(`${spec.skill} stops on a missing lexis-style or lexis-polish prerequisite`, () => {
    const an = analyzeGenre(spec.skill);
    const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
    const blockedTerminals = new Set(
      an.nodes
        .filter((n) => n.type === "terminal" && n.label.startsWith("BLOCKED"))
        .map((n) => n.label),
    );
    expect([...blockedTerminals].sort()).toEqual([...BLOCKED_TERMINALS]);
    const blockedEdges = an.edges.filter((e) => {
      const target = an.nodes.find((n) => n.id === e.to);
      return target?.type === "terminal" && target.label.startsWith("BLOCKED");
    });
    expect(blockedEdges.length, "two named BLOCKED edges").toBe(2);
    for (const [from, edgeLabel, terminalLabel] of spec.blockedEdges) {
      const edge = an.edges.find((e) => e.from === idOf.get(from) && e.label === edgeLabel);
      expect(edge, `${from} --${edgeLabel}--> ${terminalLabel}`).toBeDefined();
      const target = an.nodes.find((n) => n.id === edge?.to);
      expect(target?.type, `${terminalLabel} is a terminal`).toBe("terminal");
      expect(target?.label).toBe(terminalLabel);
    }
  });

  test(`${spec.skill} docks at each drafting node when the upstream skill is manual-only`, () => {
    const an = analyzeGenre(spec.skill);
    const source = readSkill(spec.skill);
    const labels = new Set(an.nodes.map((n) => n.label));
    for (const node of spec.drafting) {
      expect(labels.has(node), `${node} is a declared node`).toBe(true);
      const doText = draftingNodeDo(source, node);
      expect(doText, `${node} carries a Do line`).not.toBe("");
      for (const token of DOCKING_TOKENS) {
        expect(doText.includes(token), `${node} Do carries ${token}`).toBe(true);
      }
      const dockedSkill = node.replace(/^run-/, "").replace(/-session$/, "");
      expect(
        doText.includes(`\`${dockedSkill}\``),
        `${node} Do names the docked skill \`${dockedSkill}\` in backticks`,
      ).toBe(true);
      expect(doText.includes("BLOCKED"), `${node} Do carries no BLOCKED state`).toBe(false);
    }
  });

  test(`${spec.skill} groups planning, drafting, review and audit-boundary into subgraphs with their members`, () => {
    const an = analyzeGenre(spec.skill);
    const groups: Record<string, readonly string[]> = {
      planning: spec.planning,
      drafting: spec.drafting,
      review: [spec.review, "review?"],
      "audit-boundary": [...spec.audit, "deliver-report"],
    };
    for (const [boundary, members] of Object.entries(groups)) {
      const compound = an.nodes.find((n) => n.label === boundary);
      expect(compound?.compound, `${boundary} is a compound node`).toBe(true);
      expect(compound?.subgraph, `${boundary} sits outside every subgraph`).toBeNull();
      for (const member of members) {
        const node = an.nodes.find((n) => n.label === member);
        expect(node?.subgraph, `${member} belongs to the ${boundary} subgraph`).toBe(compound?.id);
      }
    }
  });

  test(`${spec.skill} places the working file by default beside the finished file`, () => {
    const source = readSkill(spec.skill);
    const planningDo = nodeElement(source, "planning", "Do");
    expect(
      planningDo.includes("-working.md"),
      "planning Do names the -working.md default placement",
    ).toBe(true);
    const firstPlanningNode = spec.planning[0]!;
    const firstDo = nodeElement(source, firstPlanningNode, "Do");
    expect(
      firstDo.includes("-working.md"),
      `${firstPlanningNode} Do names the -working.md default placement`,
    ).toBe(true);
    for (const node of spec.drafting) {
      const doText = draftingNodeDo(source, node);
      expect(
        WORKING_FILE_PATH_TERMS.some((term) => doText.includes(term)),
        `${node} Do names the working file path`,
      ).toBe(true);
      expect(
        doText.includes(spec.draftPathTerm),
        `${node} Do names the finished file as ${spec.draftPathTerm}`,
      ).toBe(true);
    }
    const invariants = invariantsSection(source);
    expect(invariants, `${spec.skill} carries a ## Invariants section`).not.toBe("");
    expect(
      invariants.split("\n").some((line) => line.includes("-working.md")),
      "the ## Invariants section carries a row naming -working.md",
    ).toBe(true);
  });

  test(`${spec.skill} audit branch never edges into upstream drafting or polishing`, () => {
    const an = analyzeGenre(spec.skill);
    const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
    const auditIds = new Set([...spec.audit, "deliver-report"].map((label) => idOf.get(label)));
    const forbidden = new Set(
      [...spec.drafting, "run-lexis-polish-session"].map((label) => idOf.get(label)),
    );
    const offending = an.edges.filter((e) => auditIds.has(e.from) && forbidden.has(e.to));
    expect(offending, "audit records findings and never drafts or polishes").toEqual([]);
  });

  test(`${spec.skill} keeps the declared planning order as adjacent edges`, () => {
    const an = analyzeGenre(spec.skill);
    const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
    for (let i = 0; i < spec.planning.length - 1; i += 1) {
      const from = spec.planning[i]!;
      const to = spec.planning[i + 1]!;
      const edge = an.edges.find((e) => e.from === idOf.get(from) && e.to === idOf.get(to));
      expect(edge, `${from} → ${to}`).toBeDefined();
    }
  });

  const registerNode = spec.registerNode;
  if (registerNode !== undefined) {
    test(`${spec.skill} carries the register face on its register node and audit node`, () => {
      const source = readSkill(spec.skill);
      const doText = nodeElement(source, registerNode, "Do");
      for (const token of ["working file", "confirm", "reader"]) {
        expect(doText.includes(token), `${registerNode} Do carries ${token}`).toBe(true);
      }
      const exitText = nodeElement(source, registerNode, "Exit");
      expect(
        exitText.includes(`${registerNode} section`),
        `${registerNode} Exit names its ${registerNode} section`,
      ).toBe(true);
      const auditText = nodeElement(source, `audit-${registerNode}`, "Do");
      expect(
        auditText.includes(registerNode),
        `audit-${registerNode} Do names ${registerNode}`,
      ).toBe(true);
      expect(
        auditText.includes("do not rewrite"),
        `audit-${registerNode} Do carries do not rewrite`,
      ).toBe(true);
    });
  }
};

const GENRE_ORCHESTRATORS: readonly GenreOrchestratorSpec[] = [
  {
    skill: "lexis-argument",
    planning: ["thesis", "skeleton", "evidence", "rebuttal", "fallacies", "register", "closure"],
    audit: [
      "audit-thesis",
      "audit-skeleton",
      "audit-evidence",
      "audit-rebuttal",
      "audit-fallacies",
      "audit-register",
      "audit-closure",
    ],
    review: "essay-review",
    drafting: ["run-writing-fragments-session", "run-writing-shape-session"],
    gaps: [
      ["thesis gap", "thesis"],
      ["skeleton gap", "skeleton"],
      ["evidence gap", "evidence"],
      ["rebuttal gap", "rebuttal"],
      ["fallacies gap", "fallacies"],
      ["register gap", "register"],
      ["closure gap", "closure"],
    ],
    absentLabels: ["route?", "writing-beats"],
    absentFragments: [],
    presentLabels: [],
    blockedEdges: [
      ["run-lexis-style-session", "lexis-style missing", "BLOCKED: load lexis-style"],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
    registerNode: "register",
    draftPathTerm: "essay file path",
  },
  {
    skill: "lexis-exposition",
    planning: ["focus", "grounding", "structure", "evidence", "terminology", "register", "closure"],
    audit: [
      "audit-focus",
      "audit-grounding",
      "audit-structure",
      "audit-evidence",
      "audit-terminology",
      "audit-register",
      "audit-closure",
    ],
    review: "exposition-review",
    drafting: ["run-writing-fragments-session", "run-writing-shape-session"],
    gaps: [
      ["focus gap", "focus"],
      ["grounding gap", "grounding"],
      ["structure gap", "structure"],
      ["evidence gap", "evidence"],
      ["terminology gap", "terminology"],
      ["register gap", "register"],
      ["closure gap", "closure"],
    ],
    absentLabels: ["route?", "writing-beats"],
    absentFragments: [],
    presentLabels: [],
    blockedEdges: [
      ["run-lexis-style-session", "lexis-style missing", "BLOCKED: load lexis-style"],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
    registerNode: "register",
    draftPathTerm: "essay file path",
  },
  {
    skill: "lexis-copy",
    planning: ["brief", "hook", "message", "format", "proof", "voice", "cta"],
    audit: [
      "audit-brief",
      "audit-hook",
      "audit-message",
      "audit-format",
      "audit-proof",
      "audit-voice",
      "audit-cta",
    ],
    review: "copy-review",
    drafting: ["run-writing-fragments-session", "run-writing-beats-session"],
    gaps: [
      ["brief gap", "brief"],
      ["hook gap", "hook"],
      ["message gap", "message"],
      ["format gap", "format"],
      ["proof gap", "proof"],
      ["voice gap", "voice"],
      ["cta gap", "cta"],
    ],
    absentLabels: ["route?"],
    absentFragments: ["writing-shape"],
    presentLabels: ["run-writing-beats-session"],
    blockedEdges: [
      ["run-lexis-style-session", "lexis-style missing", "BLOCKED: load lexis-style"],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
    registerNode: "voice",
    draftPathTerm: "draft file path",
  },
  {
    skill: "lexis-narrative",
    planning: ["focus", "sequence", "scene", "tension", "voice", "reflection"],
    audit: [
      "audit-focus",
      "audit-sequence",
      "audit-scene",
      "audit-tension",
      "audit-voice",
      "audit-reflection",
    ],
    review: "narrative-review",
    drafting: ["run-writing-fragments-session", "run-writing-shape-session"],
    gaps: [
      ["focus gap", "focus"],
      ["sequence gap", "sequence"],
      ["scene gap", "scene"],
      ["tension gap", "tension"],
      ["voice gap", "voice"],
      ["reflection gap", "reflection"],
    ],
    absentLabels: ["route?", "run-writing-beats-session"],
    absentFragments: [],
    presentLabels: ["run-writing-shape-session"],
    blockedEdges: [
      ["run-lexis-style-session", "lexis-style missing", "BLOCKED: load lexis-style"],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
    draftPathTerm: "narrative draft file path",
  },
  {
    skill: "lexis-literary",
    planning: ["focus", "material", "shape", "voice", "texture", "closure"],
    audit: [
      "audit-focus",
      "audit-material",
      "audit-shape",
      "audit-voice",
      "audit-texture",
      "audit-closure",
    ],
    review: "literary-review",
    drafting: ["run-writing-fragments-session", "run-writing-shape-session"],
    gaps: [
      ["focus gap", "focus"],
      ["material gap", "material"],
      ["shape gap", "shape"],
      ["voice gap", "voice"],
      ["texture gap", "texture"],
      ["closure gap", "closure"],
    ],
    absentLabels: ["route?", "run-writing-beats-session"],
    absentFragments: [],
    presentLabels: ["run-writing-shape-session"],
    blockedEdges: [
      ["run-lexis-style-session", "lexis-style missing", "BLOCKED: load lexis-style"],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
    draftPathTerm: "draft file path",
  },
  {
    skill: "lexis-paper",
    planning: ["focus", "evidence", "argument", "shape", "voice", "closure"],
    audit: [
      "audit-focus",
      "audit-evidence",
      "audit-argument",
      "audit-shape",
      "audit-voice",
      "audit-closure",
    ],
    review: "paper-review",
    drafting: ["run-writing-fragments-session", "run-writing-shape-session"],
    gaps: [
      ["focus gap", "focus"],
      ["evidence gap", "evidence"],
      ["argument gap", "argument"],
      ["shape gap", "shape"],
      ["voice gap", "voice"],
      ["closure gap", "closure"],
    ],
    absentLabels: ["route?", "run-writing-beats-session"],
    absentFragments: [],
    presentLabels: ["run-writing-shape-session"],
    blockedEdges: [
      ["run-lexis-style-session", "lexis-style missing", "BLOCKED: load lexis-style"],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
    draftPathTerm: "draft path",
  },
  {
    skill: "lexis-practical",
    planning: ["situation", "reader", "material", "structure", "register", "closure"],
    audit: [
      "audit-situation",
      "audit-reader",
      "audit-material",
      "audit-structure",
      "audit-register",
      "audit-closure",
    ],
    review: "practical-review",
    drafting: ["run-writing-fragments-session", "run-writing-shape-session"],
    gaps: [
      ["situation gap", "situation"],
      ["reader gap", "reader"],
      ["material gap", "material"],
      ["structure gap", "structure"],
      ["register gap", "register"],
      ["closure gap", "closure"],
    ],
    absentLabels: ["route?", "run-writing-beats-session"],
    absentFragments: [],
    presentLabels: ["run-writing-shape-session"],
    blockedEdges: [
      ["run-lexis-style-session", "lexis-style missing", "BLOCKED: load lexis-style"],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
    draftPathTerm: "draft path",
  },
];

for (const spec of GENRE_ORCHESTRATORS) registerGenreOrchestratorChecks(spec);

/** The data-claim check names the exposition skill ships. */
const EXPOSITION_CLAIMS = [
  "condition-label cross-reference",
  "statistic expansion",
  "comparison closure",
  "unit and referent",
  "quotation attribution",
  "material name",
] as const;

/** The node blocks that owe each data-claim check name — the compose node and its audit twin. */
const EXPOSITION_CLAIM_BLOCKS: readonly (readonly [node: string, claims: readonly string[]])[] = [
  ["grounding", ["material name"]],
  ["evidence", ["comparison closure", "unit and referent", "quotation attribution"]],
  ["terminology", ["condition-label cross-reference", "statistic expansion"]],
  ["audit-grounding", ["material name"]],
  ["audit-evidence", ["comparison closure", "unit and referent", "quotation attribution"]],
  ["audit-terminology", ["condition-label cross-reference", "statistic expansion"]],
] as const;

/** The duties a data-claim row names and the closure states a row may carry. */
const REVIEW_DUTIES = ["terminology", "evidence", "grounding"] as const;
const REVIEW_STATES = ["open", "closed", "n/a"] as const;

/** The source-fidelity tokens the discipline layer's Rule must carry. */
const SOURCE_FIDELITY_TOKENS = ["source label", "comparison", "unit", "quotation"] as const;

/** The `### ` discipline blocks of a skill's `## Disciplines` section, each with its Rule line. */
const disciplineBlocks = (source: string): Array<{ title: string; rule: string }> => {
  const marker = "\n## Disciplines\n";
  const start = source.indexOf(marker);
  if (start < 0) return [];
  const rest = source.slice(start + marker.length);
  const nextHeading = rest.search(/\n## /);
  const section = nextHeading < 0 ? rest : rest.slice(0, nextHeading);
  const heads = [...section.matchAll(/^### ([^\n]*)$/gm)];
  return heads.map((head, i) => ({
    title: head[1]!.trim(),
    rule:
      section
        .slice(head.index! + head[0].length, heads[i + 1]?.index)
        .split("\n")
        .find((line) => line.startsWith("- **Rule**:")) ?? "",
  }));
};

/** The exposition data-claim findings — each shipped check name in its own node definition block
 *  and its audit twin, the review template and its gate, and the source-fidelity Rule in the
 *  discipline layer. */
const expositionDataClaimFindings = (source: string): string[] => {
  const findings: string[] = [];
  const blocks = new Map(nodeBlocks(source).map((entry) => [entry.name, entry.block] as const));
  for (const [node, claims] of EXPOSITION_CLAIM_BLOCKS) {
    const block = blocks.get(node);
    if (block === undefined) {
      findings.push(`node \`${node}\` has no definition block`);
      continue;
    }
    for (const claim of claims) {
      if (!block.includes(claim)) findings.push(`node \`${node}\` omits the \`${claim}\` check`);
    }
  }
  const review = blocks.get("exposition-review");
  if (review === undefined) findings.push("node `exposition-review` has no definition block");
  else {
    for (const token of [...EXPOSITION_CLAIMS, ...REVIEW_DUTIES, ...REVIEW_STATES]) {
      if (!review.includes(token)) findings.push(`\`exposition-review\` omits ${token}`);
    }
  }
  const route = blocks.get("review?");
  if (route === undefined) findings.push("node `review?` has no definition block");
  else {
    for (const token of [...EXPOSITION_CLAIMS, "n/a" as const]) {
      if (!route.includes(token)) findings.push(`\`review?\` omits ${token}`);
    }
  }
  const disciplines = disciplineBlocks(source);
  if (disciplines.length !== 4) {
    findings.push(`the discipline layer carries ${disciplines.length} blocks, not 4`);
  }
  const material = disciplines.find((entry) => entry.title === "Keep the author's material intact");
  if (material === undefined) {
    findings.push("the `Keep the author's material intact` discipline is absent");
  } else {
    for (const token of SOURCE_FIDELITY_TOKENS) {
      if (!material.rule.includes(token)) {
        findings.push(`the source-fidelity rule omits \`${token}\``);
      }
    }
  }
  return findings;
};

test("lexis-exposition carries the six data-claim checks in their node blocks, both review blocks and a four-block discipline layer", () => {
  const findings = expositionDataClaimFindings(readSkill("lexis-exposition"));
  expect(findings, `exposition data-claim findings:\n  ${findings.join("\n  ")}`).toEqual([]);
});

test("planted: dropping any shipped data-claim name from its node definition block is red", () => {
  const source = readSkill("lexis-exposition");
  for (const [node, claims] of EXPOSITION_CLAIM_BLOCKS) {
    for (const claim of claims) {
      const block = nodeBlocks(source).find((entry) => entry.name === node)?.block ?? "";
      expect(block, `node \`${node}\` has a definition block`).not.toBe("");
      const planted = source.replace(block, () => block.split(claim).join(""));
      expect(
        expositionDataClaimFindings(planted),
        `${node} without \`${claim}\` must be red`,
      ).toContain(`node \`${node}\` omits the \`${claim}\` check`);
    }
  }
});

test("planted: dropping a shipped name from review? or its n/a exemption half-sentence is red", () => {
  const source = readSkill("lexis-exposition");
  const route = nodeBlocks(source).find((entry) => entry.name === "review?")?.block ?? "";
  expect(route, "the review? block has a definition").not.toBe("");
  for (const claim of EXPOSITION_CLAIMS) {
    const planted = source.replace(route, () => route.split(claim).join(""));
    expect(
      expositionDataClaimFindings(planted),
      `review? without \`${claim}\` must be red`,
    ).toContain(`\`review?\` omits ${claim}`);
  }
  const sentences = route.split(". ");
  const exemption = sentences.findIndex((sentence) => sentence.includes("n/a"));
  expect(exemption, "the review? block carries an n/a half-sentence").toBeGreaterThan(-1);
  const withoutExemption = [...sentences.slice(0, exemption), ...sentences.slice(exemption + 1)];
  const planted = source.replace(route, () => withoutExemption.join(". "));
  expect(
    expositionDataClaimFindings(planted),
    "review? without its n/a exemption half-sentence must be red",
  ).toContain("`review?` omits n/a");
});

/** The four syntax-gap tokens each `lexis-style` node block owes: the opening lead-in in
 *  `paragraphs`, the anaphora and measure-name mechanisms in `reference`, and the quotation
 *  promise in `punctuation`. */
const STYLE_SYNTAX_GAP_BLOCKS: readonly (readonly [node: string, tokens: readonly string[]])[] = [
  [
    "paragraphs",
    [
      "no sentence before it",
      "tells the reader what the piece is about",
      "a scene or a quotation may open",
      "judgment",
    ],
  ],
  [
    "reference",
    [
      "exactly one compatible candidate",
      "nearest compatible noun",
      "elided subject",
      "measure name",
    ],
  ],
  ["punctuation", ["quotation mark", "verbatim", "paraphrase"]],
] as const;

/** The four syntax-gap tokens the `lexis-polish` `diagnose` block owes. */
const POLISH_DIAGNOSE_TOKENS = [
  "no sentence before it",
  "nearest compatible noun",
  "measure name",
  "verbatim",
] as const;

/** The literal tokens the `lexis-polish` six-question check owes at the questions it names: (1)
 *  the opening lead-in, (4) the anaphora and measure-name mechanisms, (6) the quotation promise
 *  and its `n/a` exemption. */
const POLISH_SIX_QUESTION_TOKENS: readonly (readonly [
  question: number,
  tokens: readonly string[],
])[] = [
  [1, ["no sentence before it"]],
  [4, ["nearest compatible noun", "measure name"]],
  [6, ["verbatim", "n/a"]],
] as const;

/** The number of questions the `lexis-polish` final check carries. */
const POLISH_SIX_QUESTION_COUNT = 6;

/** The `lexis-polish` description literal that names the final check. */
const POLISH_DESCRIPTION_TOKEN = "six-question final check";

/** The two `lexis-exposition` node blocks that carry the quotation-attribution pointer, the
 *  tokens that pointer owes, and the rule sentence they no longer restate. */
const EXPOSITION_POINTER_BLOCKS = ["evidence", "audit-evidence"] as const;
const EXPOSITION_POINTER_TOKENS = ["punctuation", "quotation attribution"] as const;
const EXPOSITION_RETIRED_RULE_TEXT = "paraphrase unquoted";

/** The frontmatter description a SKILL.md declares, or the empty string when it declares none. */
const descriptionOf = (source: string): string => {
  const fence = source.match(/^---\n([\s\S]*?)\n---/);
  if (fence === null) return "";
  const line = fence[1]!.split("\n").find((entry) => entry.startsWith("description:"));
  return line?.slice("description:".length).trim() ?? "";
};

/** The numbered questions of a `lexis-polish` deliver block's six-question final check. */
const sixQuestionSegments = (block: string): string[] => {
  const start = block.indexOf(POLISH_DESCRIPTION_TOKEN);
  if (start < 0) return [];
  return block
    .slice(start)
    .split(/(?=\(\d\))/)
    .slice(1);
};

/** The `lexis-style` four syntax-gap findings — every token present in its own node block. */
const styleSyntaxGapFindings = (source: string): string[] => {
  const findings: string[] = [];
  const blocks = new Map(nodeBlocks(source).map((entry) => [entry.name, entry.block] as const));
  for (const [node, tokens] of STYLE_SYNTAX_GAP_BLOCKS) {
    const block = blocks.get(node);
    if (block === undefined) {
      findings.push(`node \`${node}\` has no definition block`);
      continue;
    }
    for (const token of tokens) {
      if (!block.includes(token)) findings.push(`node \`${node}\` omits \`${token}\``);
    }
  }
  return findings;
};

/** The `lexis-polish` four syntax-gap findings — the `diagnose` tokens, the six numbered
 *  questions with their literal tokens, and the description literal. */
const polishSyntaxGapFindings = (source: string): string[] => {
  const findings: string[] = [];
  const blocks = new Map(nodeBlocks(source).map((entry) => [entry.name, entry.block] as const));
  const diagnose = blocks.get("diagnose");
  if (diagnose === undefined) findings.push("node `diagnose` has no definition block");
  else {
    for (const token of POLISH_DIAGNOSE_TOKENS) {
      if (!diagnose.includes(token)) findings.push(`node \`diagnose\` omits \`${token}\``);
    }
  }
  const deliver = blocks.get("deliver");
  if (deliver === undefined) findings.push("node `deliver` has no definition block");
  else {
    const questions = sixQuestionSegments(deliver);
    if (questions.length !== POLISH_SIX_QUESTION_COUNT) {
      findings.push(
        `the six-question check carries ${questions.length} questions, not ${POLISH_SIX_QUESTION_COUNT}`,
      );
    }
    for (const [question, tokens] of POLISH_SIX_QUESTION_TOKENS) {
      const segment = questions[question - 1];
      if (segment === undefined) {
        findings.push(`question (${question}) is absent from the six-question check`);
        continue;
      }
      for (const token of tokens) {
        if (!segment.includes(token)) findings.push(`question (${question}) omits \`${token}\``);
      }
    }
  }
  if (!descriptionOf(source).includes(POLISH_DESCRIPTION_TOKEN)) {
    findings.push(`the description omits \`${POLISH_DESCRIPTION_TOKEN}\``);
  }
  return findings;
};

/** The `lexis-exposition` pointer findings — both node blocks point at the `punctuation` rule
 *  group of `lexis-style` and neither restates the rule sentence. */
const expositionPointerFindings = (source: string): string[] => {
  const findings: string[] = [];
  const blocks = new Map(nodeBlocks(source).map((entry) => [entry.name, entry.block] as const));
  for (const node of EXPOSITION_POINTER_BLOCKS) {
    const block = blocks.get(node);
    if (block === undefined) {
      findings.push(`node \`${node}\` has no definition block`);
      continue;
    }
    for (const token of EXPOSITION_POINTER_TOKENS) {
      if (!block.includes(token)) findings.push(`node \`${node}\` omits \`${token}\``);
    }
    if (block.includes(EXPOSITION_RETIRED_RULE_TEXT)) {
      findings.push(`node \`${node}\` restates \`${EXPOSITION_RETIRED_RULE_TEXT}\``);
    }
  }
  return findings;
};

test("lexis-style carries the four syntax-gap tokens in their node blocks", () => {
  const findings = styleSyntaxGapFindings(readSkill("lexis-style"));
  expect(findings, `lexis-style syntax-gap findings:\n  ${findings.join("\n  ")}`).toEqual([]);
});

test("lexis-polish carries the four syntax-gap tokens in diagnose, the six questions and its description", () => {
  const findings = polishSyntaxGapFindings(readSkill("lexis-polish"));
  expect(findings, `lexis-polish syntax-gap findings:\n  ${findings.join("\n  ")}`).toEqual([]);
});

test("lexis-exposition's evidence and audit-evidence blocks point at the punctuation rule group and restate no rule", () => {
  const findings = expositionPointerFindings(readSkill("lexis-exposition"));
  expect(findings, `lexis-exposition pointer findings:\n  ${findings.join("\n  ")}`).toEqual([]);
});

test("planted: dropping a four-syntax-gaps token from its node block is red", () => {
  const style = readSkill("lexis-style");
  for (const [node, tokens] of STYLE_SYNTAX_GAP_BLOCKS) {
    const block = nodeBlocks(style).find((entry) => entry.name === node)?.block ?? "";
    expect(block, `node \`${node}\` has a definition block`).not.toBe("");
    for (const token of tokens) {
      const planted = style.replace(block, () => block.split(token).join(""));
      expect(styleSyntaxGapFindings(planted), `${node} without \`${token}\` must be red`).toContain(
        `node \`${node}\` omits \`${token}\``,
      );
    }
  }
  const polish = readSkill("lexis-polish");
  const diagnose = nodeBlocks(polish).find((entry) => entry.name === "diagnose")?.block ?? "";
  expect(diagnose, "node `diagnose` has a definition block").not.toBe("");
  for (const token of POLISH_DIAGNOSE_TOKENS) {
    const planted = polish.replace(diagnose, () => diagnose.split(token).join(""));
    expect(polishSyntaxGapFindings(planted), `diagnose without \`${token}\` must be red`).toContain(
      `node \`diagnose\` omits \`${token}\``,
    );
  }
  const exposition = readSkill("lexis-exposition");
  for (const node of EXPOSITION_POINTER_BLOCKS) {
    const block = nodeBlocks(exposition).find((entry) => entry.name === node)?.block ?? "";
    expect(block, `node \`${node}\` has a definition block`).not.toBe("");
    for (const token of EXPOSITION_POINTER_TOKENS) {
      const planted = exposition.replace(block, () => block.split(token).join(""));
      expect(
        expositionPointerFindings(planted),
        `${node} without \`${token}\` must be red`,
      ).toContain(`node \`${node}\` omits \`${token}\``);
    }
  }
});

test("planted: dropping the n/a half-sentence from the six-question check is red", () => {
  const source = readSkill("lexis-polish");
  const deliver = nodeBlocks(source).find((entry) => entry.name === "deliver")?.block ?? "";
  expect(deliver, "node `deliver` has a definition block").not.toBe("");
  const sixth = sixQuestionSegments(deliver)[POLISH_SIX_QUESTION_COUNT - 1] ?? "";
  const exemptionAt = sixth.indexOf("answering");
  expect(exemptionAt, "question (6) carries the n/a exemption half-sentence").toBeGreaterThan(-1);
  const withoutExemption = sixth.slice(0, exemptionAt);
  const planted = source.replace(deliver, () => deliver.replace(sixth, () => withoutExemption));
  expect(
    polishSyntaxGapFindings(planted),
    "question (6) without its n/a exemption half-sentence must be red",
  ).toContain("question (6) omits `n/a`");
});

test("every backticked lexis or upstream skill name in the lexis skills resolves by name", () => {
  expect(unresolvedSkillNames(skillSurface()), "a backticked skill name resolves by name").toEqual(
    [],
  );
});

test("a planted misspelled lexis skill name is judged red by the name-resolution arm", () => {
  expect(
    unresolvedSkillNames([{ path: "planted.md", text: "run the `lexis-stlye` skill" }]),
    "a misspelled skill name resolves nowhere and must be reported",
  ).toHaveLength(1);
});

test("the lexis skill prose carries no slash skill reference and no harness-paired form", () => {
  expect(retiredRefShapeHits(skillSurface()), "no slash form and no harness pair").toEqual([]);
});

test("planted slash and harness-paired forms are judged red by the reference-shape arm", () => {
  const plantedSlash = { path: "planted.md", text: `run ${`/lexis` + `:lexis-style`}` };
  const plantedPair = {
    path: "planted.md",
    text: `${PI_PAIR_SHAPE}${`/skill` + `:lexis-style`}）`,
  };
  expect(retiredRefShapeHits([plantedSlash]), "a slash form is red").toHaveLength(1);
  expect(retiredRefShapeHits([plantedPair]), "a harness pair is red").toHaveLength(2);
});

test("the lexis skill prose carries no retired type-file path or phrase", () => {
  expect(retiredTypeFileHits(skillSurface()), "no retired type-file token").toEqual([]);
});

test("planted retired type-file tokens are judged red by the zero-residue arm", () => {
  const plantedPath = {
    path: "planted.md",
    text: `open ${`branch` + `es/`}wave.md`,
  };
  const plantedPhrase = {
    path: "planted.md",
    text: `a round reading it knows which ${`this ` + `branch`} it is in`,
  };
  expect(retiredTypeFileHits([plantedPath]), "a retired path is red").toHaveLength(1);
  expect(retiredTypeFileHits([plantedPhrase]), "a retired phrase is red").toHaveLength(1);
});
