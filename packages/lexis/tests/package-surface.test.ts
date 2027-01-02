// packages/lexis/tests/package-surface.test.ts
// The lexis package-surface probe: every shipped lexis SKILL.md carries its own
// name and a non-empty description, its body is pure English (zero CJK characters)
// and links its two language files under locales/, relative references in the skill
// body resolve to existing files, lexis-copy links its six platform guides under
// platforms/ and they exist non-empty, no SKILL.md carries the retired
// `install mattpocock-skills` directive or a retired working-file placement stem, both READMEs
// carry a skill-table row for every skill directory, the exposition locales and the package
// AGENTS.md carry the data-claim conventions and the fusion discipline, and
// packages/lexis/package.json declares the pi package contract. No repository-path or
// engine-symbol scan lives here — the consumer surface purity sweep owns that invariant.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG_DIR = path.resolve(HERE, "..");
const SKILLS_DIR = path.join(PKG_DIR, "skills");

type LexisPackage = {
  keywords?: string[];
  pi?: { skills?: string[] };
  files?: string[];
};

const loadPackage = (): LexisPackage =>
  JSON.parse(readFileSync(path.join(PKG_DIR, "package.json"), "utf8")) as LexisPackage;

const skillDirs = (): string[] =>
  readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((ent) => ent.isDirectory() && existsSync(path.join(SKILLS_DIR, ent.name, "SKILL.md")))
    .map((ent) => ent.name)
    .sort();

const frontmatterField = (src: string, field: string): string | null => {
  const lines = src.split("\n");
  if (lines[0]?.trim() !== "---") return null;
  const close = lines.indexOf("---", 1);
  if (close === -1) return null;
  for (const line of lines.slice(1, close)) {
    const match = line.match(new RegExp(`^${field}:\\s*(.*)$`));
    if (match !== null) return match[1]!.trim().replace(/^["']|["']$/g, "");
  }
  return null;
};

// CJK unified ideographs plus CJK and fullwidth punctuation — the lexis skill body
// is pure English and carries language-specific text only in its locales/ files.
const CJK_PATTERN = /[\u3000-\u9fff\uff00-\uffef]/;

// The language files every lexis skill body links, relative to its own directory.
const LOCALE_FILES = ["locales/english.md", "locales/chinese.md"] as const;

const relativeLinks = (body: string): string[] => {
  const links: string[] = [];
  for (const match of body.matchAll(/\]\(([^)]+)\)/g)) {
    const target = match[1]!.trim().split(/\s+/)[0]!;
    if (
      target === "" ||
      target.startsWith("#") ||
      target.includes("://") ||
      target.startsWith("mailto:")
    ) {
      continue;
    }
    links.push(target);
  }
  return links;
};

test("every lexis skill's frontmatter name matches its directory and carries the lexis- prefix", () => {
  const dirs = skillDirs();
  expect(dirs.length, "no lexis skill directories found").toBeGreaterThan(0);
  for (const dir of dirs) {
    const src = readFileSync(path.join(SKILLS_DIR, dir, "SKILL.md"), "utf8");
    const name = frontmatterField(src, "name");
    expect(name, `${dir}/SKILL.md must declare name`).toBe(dir);
    expect(name?.startsWith("lexis-"), `${dir} name must carry the lexis- prefix`).toBe(true);
  }
});

test("every lexis skill declares a non-empty description", () => {
  for (const dir of skillDirs()) {
    const src = readFileSync(path.join(SKILLS_DIR, dir, "SKILL.md"), "utf8");
    const description = frontmatterField(src, "description");
    expect(description, `${dir}/SKILL.md must declare description`).not.toBeNull();
    expect(
      (description ?? "").trim().length,
      `${dir} description must be non-empty`,
    ).toBeGreaterThan(0);
  }
});

test("every lexis skill's SKILL.md body carries zero CJK characters", () => {
  for (const dir of skillDirs()) {
    const src = readFileSync(path.join(SKILLS_DIR, dir, "SKILL.md"), "utf8");
    const hit = src.match(CJK_PATTERN);
    expect(
      hit,
      `${dir}/SKILL.md must be pure English; found CJK character: ${hit?.[0] ?? ""}`,
    ).toBeNull();
  }
});

test("every lexis skill's SKILL.md links its locales/ language files and they exist", () => {
  for (const dir of skillDirs()) {
    const skillDir = path.join(SKILLS_DIR, dir);
    const src = readFileSync(path.join(skillDir, "SKILL.md"), "utf8");
    const links = relativeLinks(src).map((target) => path.resolve(skillDir, target));
    for (const localeFile of LOCALE_FILES) {
      const resolved = path.resolve(skillDir, localeFile);
      expect(links.includes(resolved), `${dir}/SKILL.md must link ${localeFile}`).toBe(true);
      expect(existsSync(resolved), `${dir}/${localeFile} must exist`).toBe(true);
    }
  }
});

test("relative references in every lexis skill body resolve to existing files", () => {
  for (const dir of skillDirs()) {
    const skillDir = path.join(SKILLS_DIR, dir);
    const src = readFileSync(path.join(skillDir, "SKILL.md"), "utf8");
    for (const target of relativeLinks(src)) {
      expect(
        existsSync(path.resolve(skillDir, target)),
        `${dir}/SKILL.md references missing relative path: ${target}`,
      ).toBe(true);
    }
  }
});

// The initial platform guides every platform-enabled lexis skill carries, relative to
// its own directory. lexis-copy owns all six.
const PLATFORM_FILES = [
  "platforms/xiaohongshu.md",
  "platforms/weibo.md",
  "platforms/wechat-moments.md",
  "platforms/x-twitter.md",
  "platforms/linkedin.md",
  "platforms/douyin.md",
] as const;

test("lexis-copy links its six platform guides and each guide exists non-empty", () => {
  const skillDir = path.join(SKILLS_DIR, "lexis-copy");
  const src = readFileSync(path.join(skillDir, "SKILL.md"), "utf8");
  const links = relativeLinks(src).map((target) => path.resolve(skillDir, target));
  for (const platformFile of PLATFORM_FILES) {
    const resolved = path.resolve(skillDir, platformFile);
    expect(links.includes(resolved), `lexis-copy/SKILL.md must link ${platformFile}`).toBe(true);
    expect(existsSync(resolved), `lexis-copy/${platformFile} must exist`).toBe(true);
    expect(
      readFileSync(resolved, "utf8").trim().length,
      `lexis-copy/${platformFile} must be non-empty`,
    ).toBeGreaterThan(0);
  }
});

const readmeSkillRows = (readme: string): string[] =>
  readFileSync(path.join(PKG_DIR, readme), "utf8")
    .split("\n")
    .filter((line) => line.startsWith("| `lexis-"))
    .map((line) => line.split("|")[1]!.trim().replace(/^`|`$/g, ""));

test("no lexis skill's SKILL.md carries the retired install mattpocock-skills directive", () => {
  const dirs = skillDirs();
  expect(dirs.length, "no lexis skill directories found").toBeGreaterThan(0);
  for (const dir of dirs) {
    const src = readFileSync(path.join(SKILLS_DIR, dir, "SKILL.md"), "utf8");
    expect(
      src.includes("install mattpocock-skills"),
      `${dir}/SKILL.md must not carry the retired install mattpocock-skills directive`,
    ).toBe(false);
  }
});

// The phrasings that put the working-file path on the author's naming hand. The shipped
// skills now derive that path from the default placement and never ask for it separately,
// so every one of these stems is retired from the consumer surface.
const RETIRED_WORKING_FILE_STEMS = [
  "for the working markdown file path when none is named",
  "once for the path when none is named",
  "for the working file path when none is named",
  "for the path, remember it",
  "the working file path is unnamed or collides",
  "its path asked once and remembered",
] as const;

test("no lexis skill's SKILL.md carries a retired working-file placement stem", () => {
  const dirs = skillDirs();
  expect(dirs.length, "no lexis skill directories found").toBeGreaterThan(0);
  for (const dir of dirs) {
    const src = readFileSync(path.join(SKILLS_DIR, dir, "SKILL.md"), "utf8").toLowerCase();
    for (const stem of RETIRED_WORKING_FILE_STEMS) {
      expect(
        src.includes(stem.toLowerCase()),
        `${dir}/SKILL.md must not carry the retired working-file stem: ${stem}`,
      ).toBe(false);
    }
  }
});

test("both lexis READMEs list a skill-table row for every skill directory", () => {
  const dirs = skillDirs();
  for (const readme of ["README.md", "README.zh-CN.md"]) {
    const rows = readmeSkillRows(readme);
    for (const dir of dirs) {
      expect(rows.includes(dir), `${readme} skill table must include a row for ${dir}`).toBe(true);
    }
  }
});

test("the exposition locales and the package AGENTS.md carry the data-claim conventions", () => {
  const exposition = path.join(SKILLS_DIR, "lexis-exposition", "locales");
  const chinese = readFileSync(path.join(exposition, "chinese.md"), "utf8");
  const english = readFileSync(path.join(exposition, "english.md"), "utf8");
  for (const token of ["数据型说明约定", "百分点", "条件标签"]) {
    expect(chinese.includes(token), `chinese.md must carry ${token}`).toBe(true);
  }
  for (const token of ["Data-claim conventions", "percentage point", "source label"]) {
    expect(english.includes(token), `english.md must carry ${token}`).toBe(true);
  }
  const agents = readFileSync(path.join(PKG_DIR, "AGENTS.md"), "utf8");
  expect(
    agents.includes("Tune by semantic fusion, not discipline stacking"),
    "packages/lexis/AGENTS.md must carry the fusion discipline",
  ).toBe(true);
});

/**
 * The four syntax-gap markers each locale file owes, one per gap shape. The two
 * `lexis-style` locales pin the opening entry's own headword rather than the bare
 * `引导语` / `lead-in` word the punctuation section already carried before this shape
 * landed; the `lexis-polish` locales carry no such earlier occurrence.
 */
const SYNTAX_GAP_LOCALE_MARKERS: readonly (readonly [
  locale: string,
  markers: readonly string[],
])[] = [
  ["lexis-style/locales/chinese.md", ["开头引导语", "最近", "指标", "引号"]],
  ["lexis-polish/locales/chinese.md", ["引导语", "最近", "指标", "引号"]],
  ["lexis-style/locales/english.md", ["The opening lead-in", "nearest", "measure", "verbatim"]],
  ["lexis-polish/locales/english.md", ["lead-in", "nearest", "measure", "verbatim"]],
] as const;

/** The markers a locale text lacks; an empty list means the text carries every one. */
const missingLocaleMarkers = (src: string, markers: readonly string[]): string[] =>
  markers.filter((marker) => !src.includes(marker));

/** The two `lexis-style` locale files whose header sentence declares the rule status set. */
const STYLE_LOCALES = ["lexis-style/locales/chinese.md", "lexis-style/locales/english.md"] as const;

/** The four literal section headings the four-syntax-gap fixture carries, one per shape. */
const SYNTAX_GAP_FIXTURE_SECTIONS = [
  "## opening",
  "## measure-subject",
  "## nearest-noun",
  "## pseudo-quotation",
] as const;

/** The first non-empty line a locale file carries after its `# ` title — its header sentence. */
const localeHeader = (src: string): string => {
  const lines = src.split("\n");
  const titleAt = lines.findIndex((line) => line.startsWith("# "));
  return lines.slice(titleAt + 1).find((line) => line.trim().length > 0) ?? "";
};

test("the four syntax-gap locale files carry their markers, the lexis-style headers carry judgment, and the fixture carries its four sections", () => {
  for (const [locale, markers] of SYNTAX_GAP_LOCALE_MARKERS) {
    const src = readFileSync(path.join(SKILLS_DIR, locale), "utf8");
    expect(missingLocaleMarkers(src, markers), `${locale} must carry every marker`).toEqual([]);
  }
  for (const locale of STYLE_LOCALES) {
    const header = localeHeader(readFileSync(path.join(SKILLS_DIR, locale), "utf8"));
    expect(header.includes("judgment"), `${locale} header must carry judgment`).toBe(true);
  }
  const fixture = readFileSync(path.join(HERE, "fixtures", "four-syntax-gaps.md"), "utf8");
  for (const section of SYNTAX_GAP_FIXTURE_SECTIONS) {
    const hits = fixture.split("\n").filter((line) => line.trim() === section).length;
    expect(hits, `the four-syntax-gap fixture must carry ${section} once`).toBe(1);
  }
});

test("the locale-marker arm goes red when a locale loses any one marker", () => {
  for (const [locale, markers] of SYNTAX_GAP_LOCALE_MARKERS) {
    const src = readFileSync(path.join(SKILLS_DIR, locale), "utf8");
    for (const marker of markers) {
      const planted = src
        .split("\n")
        .filter((line) => !line.includes(marker))
        .join("\n");
      expect(
        missingLocaleMarkers(planted, markers),
        `${locale} must report the deleted ${marker} marker`,
      ).toContain(marker);
    }
  }
});

test("packages/lexis/package.json declares the pi package contract", () => {
  const pkg = loadPackage();
  expect(
    Array.isArray(pkg.keywords) && pkg.keywords.includes("pi-package"),
    "keywords must contain the literal pi-package",
  ).toBe(true);
  expect(pkg.pi?.skills).toEqual(["./skills"]);
  for (const key of ["extensions", "prompts"]) {
    expect(!Object.hasOwn(pkg.pi ?? {}, key), `pi must not declare an ${key} key`).toBe(true);
  }
  const declared = (pkg.pi?.skills ?? []).map((p) => p.replace(/^\.\//, ""));
  const whitelist = (pkg.files ?? []).map((p) => p.replace(/\/$/, ""));
  expect(declared.length, "pi.skills must declare at least one path").toBeGreaterThan(0);
  for (const pathEntry of declared) {
    expect(
      whitelist.some((w) => pathEntry === w || pathEntry.startsWith(`${w}/`)),
      `pi-declared path ${pathEntry} must be covered by a package files whitelist entry`,
    ).toBe(true);
  }
});
