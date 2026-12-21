// packages/lexis/tests/skill-anatomy.test.ts
// The lexis-side skill-anatomy check: the shared structure grammar and check from
// `packages/skill-anatomy` driven by the lexis anatomy profile, plus the two
// topology red assertions the lexis skills owe (the rulebook chain and the polishing
// workflow's prerequisite block).

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

import { analyzeSkill, SkillAnatomyCheck } from "../../skill-anatomy/src/index.ts";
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
  const findings = new SkillAnatomyCheck(LEXIS_PROFILE, SKILLS_ROOT).check();
  const lines = findings.map((f) => `  ${f.skill}: ${f.label}`);
  expect(lines, `anatomy findings:\n${lines.join("\n")}`).toEqual([]);
});

test("lexis-style is the four-rule chain into the APPLIED terminal — no contract, no upstream node, no BLOCKED edge", () => {
  const an = analyzeSkill("lexis-style", readSkill("lexis-style"));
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
  const an = analyzeSkill("lexis-polish", readSkill("lexis-polish"));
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
