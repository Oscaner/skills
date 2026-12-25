// packages/lexis/tests/skill-anatomy.test.ts
// The lexis-side skill-anatomy check: the shared structure grammar and check from
// `packages/skill-anatomy` driven by the lexis anatomy profile, plus the topology red
// assertions the lexis skills owe (the rulebook chain, the polishing workflow's
// prerequisite block and the argument, exposition, copy, narrative, literary, paper
// and practical orchestrators' nodes, gates and subgraph boundaries).

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeSkill, SkillAnatomyCheck } from "@oscaner-skills/skill-anatomy";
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

/** The topology data one genre orchestrator contributes to the shared assertion shape. */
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
};

const BLOCKED_TERMINALS = [
  "BLOCKED: install mattpocock-skills",
  "BLOCKED: load lexis-polish",
  "BLOCKED: load lexis-style",
] as const;

const analyzeGenre = (skill: string) => analyzeSkill(skill, readSkill(skill), LEXIS_ANATOMY);

/** The one topology assertion shape every genre orchestrator owes: 24 node definitions, six
 *  review gaps back to planning, the review gate into polish, four named BLOCKED edges, four
 *  stage subgraphs and an isolated audit branch. Each skill supplies only its own data. */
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

  test(`${spec.skill} declares its 24 node definitions and the planning, audit, gate and dependency nodes`, () => {
    const an = analyzeGenre(spec.skill);
    const labels = new Set(an.nodes.map((n) => n.label));
    expect(an.sections.length).toBe(24);
    const nonTerminal = an.nodes
      .filter((n) => n.type !== "terminal")
      .map((n) => n.label)
      .sort();
    expect([...an.sections].sort()).toEqual(nonTerminal);
    for (const node of required) {
      expect(labels.has(node), `missing node ${node}`).toBe(true);
    }
  });

  test(`${spec.skill} routes the six review gaps back to planning and gates every pass through review?`, () => {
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

  test(`${spec.skill} stops on a missing lexis-style, mattpocock-skills or lexis-polish prerequisite`, () => {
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
    expect(blockedEdges.length, "four named BLOCKED edges").toBe(4);
    for (const [from, edgeLabel, terminalLabel] of spec.blockedEdges) {
      const edge = an.edges.find((e) => e.from === idOf.get(from) && e.label === edgeLabel);
      expect(edge, `${from} --${edgeLabel}--> ${terminalLabel}`).toBeDefined();
      const target = an.nodes.find((n) => n.id === edge?.to);
      expect(target?.type, `${terminalLabel} is a terminal`).toBe("terminal");
      expect(target?.label).toBe(terminalLabel);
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
};

const GENRE_ORCHESTRATORS: readonly GenreOrchestratorSpec[] = [
  {
    skill: "lexis-argument",
    planning: ["thesis", "skeleton", "evidence", "rebuttal", "fallacies", "closure"],
    audit: [
      "audit-thesis",
      "audit-skeleton",
      "audit-evidence",
      "audit-rebuttal",
      "audit-fallacies",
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
      ["closure gap", "closure"],
    ],
    absentLabels: ["route?", "writing-beats"],
    absentFragments: [],
    presentLabels: [],
    blockedEdges: [
      ["run-lexis-style-session", "lexis-style missing", "BLOCKED: load lexis-style"],
      [
        "run-writing-fragments-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      [
        "run-writing-shape-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
  },
  {
    skill: "lexis-exposition",
    planning: ["focus", "grounding", "structure", "evidence", "terminology", "closure"],
    audit: [
      "audit-focus",
      "audit-grounding",
      "audit-structure",
      "audit-evidence",
      "audit-terminology",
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
      ["closure gap", "closure"],
    ],
    absentLabels: ["route?", "writing-beats"],
    absentFragments: [],
    presentLabels: [],
    blockedEdges: [
      ["run-lexis-style-session", "lexis-style missing", "BLOCKED: load lexis-style"],
      [
        "run-writing-fragments-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      [
        "run-writing-shape-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
  },
  {
    skill: "lexis-copy",
    planning: ["brief", "hook", "message", "format", "proof", "cta"],
    audit: [
      "audit-brief",
      "audit-hook",
      "audit-message",
      "audit-format",
      "audit-proof",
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
      ["cta gap", "cta"],
    ],
    absentLabels: ["route?"],
    absentFragments: ["writing-shape"],
    presentLabels: ["run-writing-beats-session"],
    blockedEdges: [
      ["run-lexis-style-session", "lexis-style missing", "BLOCKED: load lexis-style"],
      [
        "run-writing-fragments-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      [
        "run-writing-beats-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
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
      [
        "run-writing-fragments-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      [
        "run-writing-shape-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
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
      [
        "run-writing-fragments-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      [
        "run-writing-shape-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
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
      [
        "run-writing-fragments-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      [
        "run-writing-shape-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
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
      [
        "run-writing-fragments-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      [
        "run-writing-shape-session",
        "mattpocock-skills missing",
        "BLOCKED: install mattpocock-skills",
      ],
      ["run-lexis-polish-session", "lexis-polish missing", "BLOCKED: load lexis-polish"],
    ],
  },
];

for (const spec of GENRE_ORCHESTRATORS) registerGenreOrchestratorChecks(spec);
