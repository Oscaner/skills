// packages/lexis/tests/skill-anatomy.test.ts
// The lexis-side skill-anatomy check: the shared structure grammar and check from
// `packages/skill-anatomy` driven by the lexis anatomy profile, plus the topology red
// assertions the lexis skills owe (the rulebook chain, the polishing workflow's
// prerequisite block and the argument, exposition, copy and narrative orchestrators'
// nodes, gates and subgraph boundaries).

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

test("the lexis growth boundary carries two limits and the four genre crossing rationales", () => {
  const boundary = LEXIS_PROFILE.growthBoundary;
  expect(boundary?.nodeLimit).toBe(15);
  expect(boundary?.edgeLimit).toBe(17);
  const crossings = boundary?.crossings ?? {};
  expect(Object.keys(crossings)).toEqual([
    "lexis-argument",
    "lexis-exposition",
    "lexis-copy",
    "lexis-narrative",
  ]);
  for (const crossing of [
    "lexis-argument",
    "lexis-exposition",
    "lexis-copy",
    "lexis-narrative",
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

test("lexis-argument declares its 24 node definitions and the planning, audit, gate and dependency nodes", () => {
  const an = analyzeSkill("lexis-argument", readSkill("lexis-argument"), LEXIS_ANATOMY);
  const labels = new Set(an.nodes.map((n) => n.label));
  expect(an.sections.length).toBe(24);
  const nonTerminal = an.nodes
    .filter((n) => n.type !== "terminal")
    .map((n) => n.label)
    .sort();
  expect([...an.sections].sort()).toEqual(nonTerminal);
  for (const required of [
    "thesis",
    "skeleton",
    "evidence",
    "rebuttal",
    "fallacies",
    "closure",
    "audit-thesis",
    "audit-skeleton",
    "audit-evidence",
    "audit-rebuttal",
    "audit-fallacies",
    "audit-closure",
    "deliver-report",
    "essay-review",
    "review?",
    "run-lexis-style-session",
    "mode?",
    "run-writing-fragments-session",
    "run-writing-shape-session",
    "run-lexis-polish-session",
    "planning",
    "drafting",
    "review",
    "audit-boundary",
  ]) {
    expect(labels.has(required), `missing node ${required}`).toBe(true);
  }
});

test("lexis-argument routes the six review gaps back to planning and gates every pass through review?", () => {
  const an = analyzeSkill("lexis-argument", readSkill("lexis-argument"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  for (const [gap, target] of [
    ["thesis gap", "thesis"],
    ["skeleton gap", "skeleton"],
    ["evidence gap", "evidence"],
    ["rebuttal gap", "rebuttal"],
    ["fallacies gap", "fallacies"],
    ["closure gap", "closure"],
  ] as const) {
    const edge = an.edges.find(
      (e) => e.from === idOf.get("review?") && e.to === idOf.get(target) && e.label === gap,
    );
    expect(edge, `review? --${gap}--> ${target}`).toBeDefined();
  }
  const labels = an.nodes.map((n) => n.label);
  expect(labels.includes("route?"), "no route? node").toBe(false);
  expect(labels.includes("writing-beats"), "no writing-beats node").toBe(false);
  const polishIn = an.edges.filter((e) => e.to === idOf.get("run-lexis-polish-session"));
  expect(polishIn.length, "the review gate is the only entry to polish").toBeGreaterThan(0);
  for (const edge of polishIn) {
    expect(edge.from, "only review? enters polish").toBe(idOf.get("review?"));
    expect(edge.label, "only a pass enters polish").toBe("pass");
  }
});

test("lexis-argument stops on a missing lexis-style, mattpocock-skills or lexis-polish prerequisite", () => {
  const an = analyzeSkill("lexis-argument", readSkill("lexis-argument"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  for (const [from, edgeLabel, terminalLabel] of [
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
  ] as const) {
    const edge = an.edges.find((e) => e.from === idOf.get(from) && e.label === edgeLabel);
    expect(edge, `${from} --${edgeLabel}--> ${terminalLabel}`).toBeDefined();
    const target = an.nodes.find((n) => n.id === edge?.to);
    expect(target?.type, `${terminalLabel} is a terminal`).toBe("terminal");
    expect(target?.label).toBe(terminalLabel);
  }
});

test("lexis-argument groups planning, drafting, review and audit-boundary into subgraphs with their members", () => {
  const an = analyzeSkill("lexis-argument", readSkill("lexis-argument"), LEXIS_ANATOMY);
  const groups: Record<string, readonly string[]> = {
    planning: ["thesis", "skeleton", "evidence", "rebuttal", "fallacies", "closure"],
    drafting: ["run-writing-fragments-session", "run-writing-shape-session"],
    review: ["essay-review", "review?"],
    "audit-boundary": [
      "audit-thesis",
      "audit-skeleton",
      "audit-evidence",
      "audit-rebuttal",
      "audit-fallacies",
      "audit-closure",
      "deliver-report",
    ],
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

test("lexis-argument audit branch never edges into upstream drafting or polishing", () => {
  const an = analyzeSkill("lexis-argument", readSkill("lexis-argument"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  const auditIds = new Set(
    [
      "audit-thesis",
      "audit-skeleton",
      "audit-evidence",
      "audit-rebuttal",
      "audit-fallacies",
      "audit-closure",
      "deliver-report",
    ].map((label) => idOf.get(label)),
  );
  const forbidden = new Set(
    ["run-writing-fragments-session", "run-writing-shape-session", "run-lexis-polish-session"].map(
      (label) => idOf.get(label),
    ),
  );
  const offending = an.edges.filter((e) => auditIds.has(e.from) && forbidden.has(e.to));
  expect(offending, "audit records findings and never drafts or polishes").toEqual([]);
});

test("lexis-exposition declares its 24 node definitions and the planning, audit, gate and dependency nodes", () => {
  const an = analyzeSkill("lexis-exposition", readSkill("lexis-exposition"), LEXIS_ANATOMY);
  const labels = new Set(an.nodes.map((n) => n.label));
  expect(an.sections.length).toBe(24);
  const nonTerminal = an.nodes
    .filter((n) => n.type !== "terminal")
    .map((n) => n.label)
    .sort();
  expect([...an.sections].sort()).toEqual(nonTerminal);
  for (const required of [
    "focus",
    "grounding",
    "structure",
    "evidence",
    "terminology",
    "closure",
    "audit-focus",
    "audit-grounding",
    "audit-structure",
    "audit-evidence",
    "audit-terminology",
    "audit-closure",
    "deliver-report",
    "exposition-review",
    "review?",
    "run-lexis-style-session",
    "mode?",
    "run-writing-fragments-session",
    "run-writing-shape-session",
    "run-lexis-polish-session",
    "planning",
    "drafting",
    "review",
    "audit-boundary",
  ]) {
    expect(labels.has(required), `missing node ${required}`).toBe(true);
  }
});

test("lexis-exposition routes the six review gaps back to planning and gates every pass through review?", () => {
  const an = analyzeSkill("lexis-exposition", readSkill("lexis-exposition"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  for (const [gap, target] of [
    ["focus gap", "focus"],
    ["grounding gap", "grounding"],
    ["structure gap", "structure"],
    ["evidence gap", "evidence"],
    ["terminology gap", "terminology"],
    ["closure gap", "closure"],
  ] as const) {
    const edge = an.edges.find(
      (e) => e.from === idOf.get("review?") && e.to === idOf.get(target) && e.label === gap,
    );
    expect(edge, `review? --${gap}--> ${target}`).toBeDefined();
  }
  const labels = an.nodes.map((n) => n.label);
  expect(labels.includes("route?"), "no route? node").toBe(false);
  expect(labels.includes("writing-beats"), "no writing-beats node").toBe(false);
  const polishIn = an.edges.filter((e) => e.to === idOf.get("run-lexis-polish-session"));
  expect(polishIn.length, "the review gate is the only entry to polish").toBeGreaterThan(0);
  for (const edge of polishIn) {
    expect(edge.from, "only review? enters polish").toBe(idOf.get("review?"));
    expect(edge.label, "only a pass enters polish").toBe("pass");
  }
});

test("lexis-exposition stops on a missing lexis-style, mattpocock-skills or lexis-polish prerequisite", () => {
  const an = analyzeSkill("lexis-exposition", readSkill("lexis-exposition"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  const blockedTerminals = new Set(
    an.nodes
      .filter((n) => n.type === "terminal" && n.label.startsWith("BLOCKED"))
      .map((n) => n.label),
  );
  expect([...blockedTerminals].sort()).toEqual([
    "BLOCKED: install mattpocock-skills",
    "BLOCKED: load lexis-polish",
    "BLOCKED: load lexis-style",
  ]);
  for (const [from, edgeLabel, terminalLabel] of [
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
  ] as const) {
    const edge = an.edges.find((e) => e.from === idOf.get(from) && e.label === edgeLabel);
    expect(edge, `${from} --${edgeLabel}--> ${terminalLabel}`).toBeDefined();
    const target = an.nodes.find((n) => n.id === edge?.to);
    expect(target?.type, `${terminalLabel} is a terminal`).toBe("terminal");
    expect(target?.label).toBe(terminalLabel);
  }
});

test("lexis-exposition groups planning, drafting, review and audit-boundary into subgraphs with their members", () => {
  const an = analyzeSkill("lexis-exposition", readSkill("lexis-exposition"), LEXIS_ANATOMY);
  const groups: Record<string, readonly string[]> = {
    planning: ["focus", "grounding", "structure", "evidence", "terminology", "closure"],
    drafting: ["run-writing-fragments-session", "run-writing-shape-session"],
    review: ["exposition-review", "review?"],
    "audit-boundary": [
      "audit-focus",
      "audit-grounding",
      "audit-structure",
      "audit-evidence",
      "audit-terminology",
      "audit-closure",
      "deliver-report",
    ],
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

test("lexis-exposition audit branch never edges into upstream drafting or polishing", () => {
  const an = analyzeSkill("lexis-exposition", readSkill("lexis-exposition"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  const auditIds = new Set(
    [
      "audit-focus",
      "audit-grounding",
      "audit-structure",
      "audit-evidence",
      "audit-terminology",
      "audit-closure",
      "deliver-report",
    ].map((label) => idOf.get(label)),
  );
  const forbidden = new Set(
    ["run-writing-fragments-session", "run-writing-shape-session", "run-lexis-polish-session"].map(
      (label) => idOf.get(label),
    ),
  );
  const offending = an.edges.filter((e) => auditIds.has(e.from) && forbidden.has(e.to));
  expect(offending, "audit records findings and never drafts or polishes").toEqual([]);
});

test("lexis-copy declares its 24 node definitions and the planning, audit, gate and dependency nodes", () => {
  const an = analyzeSkill("lexis-copy", readSkill("lexis-copy"), LEXIS_ANATOMY);
  const labels = new Set(an.nodes.map((n) => n.label));
  expect(an.sections.length).toBe(24);
  const nonTerminal = an.nodes
    .filter((n) => n.type !== "terminal")
    .map((n) => n.label)
    .sort();
  expect([...an.sections].sort()).toEqual(nonTerminal);
  for (const required of [
    "brief",
    "hook",
    "message",
    "format",
    "proof",
    "cta",
    "audit-brief",
    "audit-hook",
    "audit-message",
    "audit-format",
    "audit-proof",
    "audit-cta",
    "deliver-report",
    "copy-review",
    "review?",
    "run-lexis-style-session",
    "mode?",
    "run-writing-fragments-session",
    "run-writing-beats-session",
    "run-lexis-polish-session",
    "planning",
    "drafting",
    "review",
    "audit-boundary",
  ]) {
    expect(labels.has(required), `missing node ${required}`).toBe(true);
  }
});

test("lexis-copy routes the six review gaps back to planning and gates every pass through review?", () => {
  const an = analyzeSkill("lexis-copy", readSkill("lexis-copy"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  for (const [gap, target] of [
    ["brief gap", "brief"],
    ["hook gap", "hook"],
    ["message gap", "message"],
    ["format gap", "format"],
    ["proof gap", "proof"],
    ["cta gap", "cta"],
  ] as const) {
    const edge = an.edges.find(
      (e) => e.from === idOf.get("review?") && e.to === idOf.get(target) && e.label === gap,
    );
    expect(edge, `review? --${gap}--> ${target}`).toBeDefined();
  }
  const labels = an.nodes.map((n) => n.label);
  expect(labels.includes("route?"), "no route? node").toBe(false);
  expect(
    labels.some((label) => label.includes("writing-shape")),
    "no writing-shape node",
  ).toBe(false);
  expect(labels.includes("run-writing-beats-session"), "fixed writing-beats node").toBe(true);
  const polishIn = an.edges.filter((e) => e.to === idOf.get("run-lexis-polish-session"));
  expect(polishIn.length, "the review gate is the only entry to polish").toBeGreaterThan(0);
  for (const edge of polishIn) {
    expect(edge.from, "only review? enters polish").toBe(idOf.get("review?"));
    expect(edge.label, "only a pass enters polish").toBe("pass");
  }
});

test("lexis-copy stops on a missing lexis-style, mattpocock-skills or lexis-polish prerequisite", () => {
  const an = analyzeSkill("lexis-copy", readSkill("lexis-copy"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  const blockedTerminals = new Set(
    an.nodes
      .filter((n) => n.type === "terminal" && n.label.startsWith("BLOCKED"))
      .map((n) => n.label),
  );
  expect([...blockedTerminals].sort()).toEqual([
    "BLOCKED: install mattpocock-skills",
    "BLOCKED: load lexis-polish",
    "BLOCKED: load lexis-style",
  ]);
  const blockedEdges = an.edges.filter((e) => {
    const target = an.nodes.find((n) => n.id === e.to);
    return target?.type === "terminal" && target.label.startsWith("BLOCKED");
  });
  expect(blockedEdges.length, "four named BLOCKED edges").toBe(4);
  for (const [from, edgeLabel, terminalLabel] of [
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
  ] as const) {
    const edge = an.edges.find((e) => e.from === idOf.get(from) && e.label === edgeLabel);
    expect(edge, `${from} --${edgeLabel}--> ${terminalLabel}`).toBeDefined();
    const target = an.nodes.find((n) => n.id === edge?.to);
    expect(target?.type, `${terminalLabel} is a terminal`).toBe("terminal");
    expect(target?.label).toBe(terminalLabel);
  }
});

test("lexis-copy groups planning, drafting, review and audit-boundary into subgraphs with their members", () => {
  const an = analyzeSkill("lexis-copy", readSkill("lexis-copy"), LEXIS_ANATOMY);
  const groups: Record<string, readonly string[]> = {
    planning: ["brief", "hook", "message", "format", "proof", "cta"],
    drafting: ["run-writing-fragments-session", "run-writing-beats-session"],
    review: ["copy-review", "review?"],
    "audit-boundary": [
      "audit-brief",
      "audit-hook",
      "audit-message",
      "audit-format",
      "audit-proof",
      "audit-cta",
      "deliver-report",
    ],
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

test("lexis-copy audit branch never edges into upstream drafting or polishing", () => {
  const an = analyzeSkill("lexis-copy", readSkill("lexis-copy"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  const auditIds = new Set(
    [
      "audit-brief",
      "audit-hook",
      "audit-message",
      "audit-format",
      "audit-proof",
      "audit-cta",
      "deliver-report",
    ].map((label) => idOf.get(label)),
  );
  const forbidden = new Set(
    ["run-writing-fragments-session", "run-writing-beats-session", "run-lexis-polish-session"].map(
      (label) => idOf.get(label),
    ),
  );
  const offending = an.edges.filter((e) => auditIds.has(e.from) && forbidden.has(e.to));
  expect(offending, "audit records findings and never drafts or polishes").toEqual([]);
});

test("lexis-narrative declares its 24 node definitions and the narrative planning, audit, gate and dependency nodes", () => {
  const an = analyzeSkill("lexis-narrative", readSkill("lexis-narrative"), LEXIS_ANATOMY);
  const labels = new Set(an.nodes.map((n) => n.label));
  expect(an.sections.length).toBe(24);
  const nonTerminal = an.nodes
    .filter((n) => n.type !== "terminal")
    .map((n) => n.label)
    .sort();
  expect([...an.sections].sort()).toEqual(nonTerminal);
  for (const required of [
    "focus",
    "sequence",
    "scene",
    "tension",
    "voice",
    "reflection",
    "audit-focus",
    "audit-sequence",
    "audit-scene",
    "audit-tension",
    "audit-voice",
    "audit-reflection",
    "deliver-report",
    "narrative-review",
    "review?",
    "run-lexis-style-session",
    "mode?",
    "run-writing-fragments-session",
    "run-writing-shape-session",
    "run-lexis-polish-session",
    "planning",
    "drafting",
    "review",
    "audit-boundary",
  ]) {
    expect(labels.has(required), `missing node ${required}`).toBe(true);
  }
});

test("lexis-narrative routes the six narrative review gaps back to planning and gates every pass through review?", () => {
  const an = analyzeSkill("lexis-narrative", readSkill("lexis-narrative"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  for (const [gap, target] of [
    ["focus gap", "focus"],
    ["sequence gap", "sequence"],
    ["scene gap", "scene"],
    ["tension gap", "tension"],
    ["voice gap", "voice"],
    ["reflection gap", "reflection"],
  ] as const) {
    const edge = an.edges.find(
      (e) => e.from === idOf.get("review?") && e.to === idOf.get(target) && e.label === gap,
    );
    expect(edge, `review? --${gap}--> ${target}`).toBeDefined();
  }
  const labels = an.nodes.map((n) => n.label);
  expect(labels.includes("route?"), "no route? node").toBe(false);
  expect(labels.includes("run-writing-beats-session"), "no writing-beats node").toBe(false);
  expect(labels.includes("run-writing-shape-session"), "fixed writing-shape node is present").toBe(
    true,
  );
  const polishIn = an.edges.filter((e) => e.to === idOf.get("run-lexis-polish-session"));
  expect(polishIn.length, "the review gate is the only entry to polish").toBeGreaterThan(0);
  for (const edge of polishIn) {
    expect(edge.from, "only review? enters polish").toBe(idOf.get("review?"));
    expect(edge.label, "only a pass enters polish").toBe("pass");
  }
});

test("lexis-narrative stops on a missing lexis-style, mattpocock-skills or lexis-polish prerequisite", () => {
  const an = analyzeSkill("lexis-narrative", readSkill("lexis-narrative"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  const blockedTerminals = new Set(
    an.nodes
      .filter((n) => n.type === "terminal" && n.label.startsWith("BLOCKED"))
      .map((n) => n.label),
  );
  expect([...blockedTerminals].sort()).toEqual([
    "BLOCKED: install mattpocock-skills",
    "BLOCKED: load lexis-polish",
    "BLOCKED: load lexis-style",
  ]);
  const blockedEdges = an.edges.filter((e) => {
    const target = an.nodes.find((n) => n.id === e.to);
    return target?.type === "terminal" && target.label.startsWith("BLOCKED");
  });
  expect(blockedEdges.length, "four named BLOCKED edges").toBe(4);
  for (const [from, edgeLabel, terminalLabel] of [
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
  ] as const) {
    const edge = an.edges.find((e) => e.from === idOf.get(from) && e.label === edgeLabel);
    expect(edge, `${from} --${edgeLabel}--> ${terminalLabel}`).toBeDefined();
    const target = an.nodes.find((n) => n.id === edge?.to);
    expect(target?.type, `${terminalLabel} is a terminal`).toBe("terminal");
    expect(target?.label).toBe(terminalLabel);
  }
});

test("lexis-narrative groups planning, drafting, review and audit-boundary into subgraphs with their members", () => {
  const an = analyzeSkill("lexis-narrative", readSkill("lexis-narrative"), LEXIS_ANATOMY);
  const groups: Record<string, readonly string[]> = {
    planning: ["focus", "sequence", "scene", "tension", "voice", "reflection"],
    drafting: ["run-writing-fragments-session", "run-writing-shape-session"],
    review: ["narrative-review", "review?"],
    "audit-boundary": [
      "audit-focus",
      "audit-sequence",
      "audit-scene",
      "audit-tension",
      "audit-voice",
      "audit-reflection",
      "deliver-report",
    ],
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

test("lexis-narrative audit branch never edges into upstream drafting or polishing", () => {
  const an = analyzeSkill("lexis-narrative", readSkill("lexis-narrative"), LEXIS_ANATOMY);
  const idOf = new Map(an.nodes.map((n) => [n.label, n.id]));
  const auditIds = new Set(
    [
      "audit-focus",
      "audit-sequence",
      "audit-scene",
      "audit-tension",
      "audit-voice",
      "audit-reflection",
      "deliver-report",
    ].map((label) => idOf.get(label)),
  );
  const forbidden = new Set(
    ["run-writing-fragments-session", "run-writing-shape-session", "run-lexis-polish-session"].map(
      (label) => idOf.get(label),
    ),
  );
  const offending = an.edges.filter((e) => auditIds.has(e.from) && forbidden.has(e.to));
  expect(offending, "audit records findings and never drafts or polishes").toEqual([]);
});
