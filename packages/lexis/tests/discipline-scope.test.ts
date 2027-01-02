// packages/lexis/tests/discipline-scope.test.ts
// The discipline-scope probe: the delivered scope of the author-material discipline
// rule — which carriers each of the two families declares, the genre Rule bytes as
// `origin/develop` shipped them, and the root conventions section the skill-scope
// sentence landed in. The family model's own judgments belong to the skill-anatomy
// suite; this file holds only the lexis-side scope pins.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sectionText } from "@oscaner-skills/skill-anatomy";
import { expect, test } from "vitest";
import { LEXIS_PROFILE } from "./anatomy-profile.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG_DIR = path.resolve(HERE, "..");
const REPO_ROOT = path.resolve(PKG_DIR, "..", "..");
const SKILLS_DIR = path.join(PKG_DIR, "skills");

/** The discipline title the two families share. */
const MATERIAL_TITLE = "Keep the author's material intact";

/** The two family ids carrying that title — the genre family and the exposition family. */
const MATERIAL_GENRE_FAMILY = "keep-author-material-intact";
const MATERIAL_EXPOSITION_FAMILY = "keep-author-material-intact-exposition";

/** The genre skills the genre family carries. */
const MATERIAL_GENRES = [
  "lexis-argument",
  "lexis-copy",
  "lexis-narrative",
  "lexis-literary",
  "lexis-paper",
  "lexis-practical",
] as const;

const ROOT_AGENTS_HEADING = "## Conventions not enforced by the formatter";

/** The skill-scope discipline sentence plus the two anchors the section already carried. */
const CONVENTIONS_ANCHORS = [
  "A skill states its own scope, not another skill's condition",
  "**No module-level bare functions.**",
  "**The fourth copy is where you refactor.**",
] as const;

/** The `Rule` line of the material discipline block, or `null` when the block carries none. */
const materialRuleOf = (src: string): string | null => {
  const lines = src.split("\n");
  const head = lines.findIndex((line) => line.trim() === `### ${MATERIAL_TITLE}`);
  if (head === -1) return null;
  const tail = lines.slice(head + 1);
  const next = tail.findIndex((line) => line.startsWith("### "));
  const block = next === -1 ? tail : tail.slice(0, next);
  return block.find((line) => line.startsWith("- **Rule**:")) ?? null;
};

/** One skill file read as the shipped bytes before this delivery: `git show origin/develop:<path>`. */
const originDevelop = (skill: string): string =>
  execFileSync(
    "git",
    ["-C", REPO_ROOT, "show", `origin/develop:packages/lexis/skills/${skill}/SKILL.md`],
    { encoding: "utf8" },
  );

/** Every genre whose material Rule line disagrees with its `origin/develop` twin. */
const materialRuleFindings = (
  rows: ReadonlyArray<{ skill: string; current: string; baseline: string }>,
): string[] =>
  rows.flatMap(({ skill, current, baseline }) => {
    const theirs = materialRuleOf(baseline);
    if (theirs === null) {
      return [`${skill}: origin/develop carries no \`${MATERIAL_TITLE}\` Rule line`];
    }
    const mine = materialRuleOf(current);
    if (mine === null) return [`${skill}: the \`${MATERIAL_TITLE}\` Rule line is absent`];
    return mine === theirs ? [] : [`${skill}: the Rule line differs from origin/develop`];
  });

/** Every anchor the root conventions section fails to carry. */
const conventionsSectionFindings = (src: string): string[] => {
  const section = sectionText(src, ROOT_AGENTS_HEADING);
  if (section === null) return [`root AGENTS.md carries no \`${ROOT_AGENTS_HEADING}\` section`];
  return CONVENTIONS_ANCHORS.filter((anchor) => !section.includes(anchor)).map(
    (anchor) => `the conventions section omits \`${anchor}\``,
  );
};

test("the two material families share one title and their carriers do not intersect", () => {
  const families = LEXIS_PROFILE.disciplineFamilies;
  const genres = families[MATERIAL_GENRE_FAMILY];
  const exposition = families[MATERIAL_EXPOSITION_FAMILY];
  expect(genres, `family \`${MATERIAL_GENRE_FAMILY}\` is declared`).toBeDefined();
  expect(exposition, `family \`${MATERIAL_EXPOSITION_FAMILY}\` is declared`).toBeDefined();
  expect(genres!.title, "the genre family carries the shared title").toBe(MATERIAL_TITLE);
  expect(exposition!.title, "the exposition family carries the shared title").toBe(MATERIAL_TITLE);
  expect([...genres!.carriers].sort(), "the genre family carries the genre carriers").toEqual(
    [...MATERIAL_GENRES].sort(),
  );
  expect([...exposition!.carriers], "the exposition family carries lexis-exposition alone").toEqual(
    ["lexis-exposition"],
  );
  const shared = genres!.carriers.filter((carrier) => exposition!.carriers.includes(carrier));
  expect(shared, "the two families' carriers must not intersect").toEqual([]);
});

test("the genre carriers' material Rule line matches origin/develop byte for byte", () => {
  const rows = MATERIAL_GENRES.map((skill) => ({
    skill,
    current: readFileSync(path.join(SKILLS_DIR, skill, "SKILL.md"), "utf8"),
    baseline: originDevelop(skill),
  }));
  expect(materialRuleFindings(rows)).toEqual([]);
});

test("planted: one changed byte in a genre's material Rule line is red", () => {
  const skill = MATERIAL_GENRES[0];
  const current = readFileSync(path.join(SKILLS_DIR, skill, "SKILL.md"), "utf8");
  const rule = materialRuleOf(current);
  expect(rule, `${skill} carries the material Rule line`).not.toBeNull();
  const planted = current.replace(rule!, () => `${rule} `);
  expect(
    materialRuleFindings([{ skill, current: planted, baseline: originDevelop(skill) }]),
  ).toEqual([`${skill}: the Rule line differs from origin/develop`]);
});

test("the root AGENTS.md conventions section carries the skill-scope discipline beside its two anchors", () => {
  const src = readFileSync(path.join(REPO_ROOT, "AGENTS.md"), "utf8");
  expect(conventionsSectionFindings(src)).toEqual([]);
});

test("planted: a conventions section hollowed out to the skill-scope sentence alone is red", () => {
  const shell = `${ROOT_AGENTS_HEADING}\n\n- **A skill states its own scope, not another skill's condition.**\n`;
  expect(conventionsSectionFindings(shell)).toEqual([
    "the conventions section omits `**No module-level bare functions.**`",
    "the conventions section omits `**The fourth copy is where you refactor.**`",
  ]);
});
