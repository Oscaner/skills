// scripts/__tests__/skill-anatomy-invariants.test.ts — the repository-level invariants of
// the shared skill-anatomy test toolkit (spec §6.3): the concrete contract has ONE home
// outside the published package, the package carries no skill-library or host literals, its
// public gate is a pure re-export surface that never exposes the concrete contract, and the
// consumer roots declare none of the twelve shared anatomy symbols a second time.

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { REPO_ROOT } from "../emit.ts";
import { SKILL_ANATOMY } from "../lib/skill-anatomy-contract.ts";

/** The repository-level contract file — the concrete constant's ONE home. */
const CONTRACT_FILE = "scripts/lib/skill-anatomy-contract.ts";

/** The package root and its source tree. */
const PACKAGE_ROOT = path.join(REPO_ROOT, "packages", "skill-anatomy");
const PACKAGE_SRC = path.join(PACKAGE_ROOT, "src");

/** The twelve declaration names the shared package owns — the parse entry, the section
 *  readers and the check itself. A declaration of any of them outside this package is a
 *  second copy of the anatomy mechanism; the consumer roots below stay at zero. */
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
const sharedDeclarationPattern = (): RegExp =>
  new RegExp(
    `^(?:export\\s+)?(?:const|function|class|let)\\s+(${SHARED_ANATOMY_SYMBOLS.join("|")})\\b`,
    "gm",
  );

/** The concrete contract declaration — the module-level declaration of `SKILL_ANATOMY`. */
const concreteContractPattern = (): RegExp =>
  /^(?:export\s+)?(?:const|function|class|let)\s+SKILL_ANATOMY\b/gm;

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

/** The skill-library and host names the published package must never carry. */
const FORBIDDEN_PACKAGE_LITERAL = /lexis|kairos|cdd-engine/i;

/** Walk every `.ts` file under one directory, sorted for a stable report; build output and
 *  installed dependencies are never source. */
const tsFiles = (dir: string): string[] => {
  const files: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (name === "node_modules" || name === "dist" || name === ".git") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) files.push(...tsFiles(full));
    else if (name.endsWith(".ts")) files.push(full);
  }
  return files;
};

const relTo = (root: string, file: string): string =>
  path.relative(root, file).split(path.sep).join("/");

const packageSourceFiles = (): string[] => tsFiles(PACKAGE_SRC);

const packageNonTestSourceFiles = (): string[] =>
  packageSourceFiles().filter((file) => !relTo(PACKAGE_SRC, file).includes("__tests__"));

describe("the concrete contract's one home", () => {
  it("declares SKILL_ANATOMY only in the repository-level contract file", () => {
    const files = [
      ...tsFiles(path.join(REPO_ROOT, "packages")),
      ...tsFiles(path.join(REPO_ROOT, "scripts")),
    ];
    const holders = files
      .filter(
        (file) => [...readFileSync(file, "utf8").matchAll(concreteContractPattern())].length > 0,
      )
      .map((file) => relTo(REPO_ROOT, file));
    expect(holders).toEqual([CONTRACT_FILE]);
  });

  it("keeps SKILL_ANATOMY out of the engine source tree", () => {
    const holders = tsFiles(path.join(REPO_ROOT, "packages", "cdd-engine", "src"))
      .filter((file) => readFileSync(file, "utf8").includes("SKILL_ANATOMY"))
      .map((file) => relTo(REPO_ROOT, file));
    expect(holders).toEqual([]);
  });

  it("declares the section allowlist as readable data, in one place", () => {
    const registry = SKILL_ANATOMY.sectionRegistry;
    const declared = [...registry.public, ...registry.conditional].sort();
    expect(declared).toEqual(Object.keys(registry.sections).sort());
    for (const [key, row] of Object.entries(registry.sections)) {
      expect(row.heading.startsWith("## ")).toBe(true);
      expect(`${key}`.length).toBeGreaterThan(0);
    }
    expect(SKILL_ANATOMY.digraph.sectionHeading).toBe(registry.sections.flowDigraph.heading);
    expect(SKILL_ANATOMY.nodeDefinitions.sectionHeading).toBe(
      registry.sections.nodeDefinitions.heading,
    );
    expect(registry.public).toContain("disciplines");
  });

  it("stays plugin-independent — no plugin data and no growth boundary on the contract", () => {
    for (const key of [
      "skills",
      "disciplineFamilies",
      "disciplineCarriers",
      "authorityMembers",
      "authorBootstrap",
      "edgeConditionWords",
      "labelProvider",
      "growthBoundary",
    ]) {
      expect(Object.hasOwn(SKILL_ANATOMY, key), `contract carries plugin data \`${key}\``).toBe(
        false,
      );
    }
  });
});

describe("the package boundary", () => {
  it("keeps the package source and tests free of skill-library and host literals", () => {
    const offenders = packageSourceFiles()
      .filter((file) => FORBIDDEN_PACKAGE_LITERAL.test(readFileSync(file, "utf8")))
      .map((file) => relTo(REPO_ROOT, file));
    expect(offenders).toEqual([]);
  });

  it("keeps the package non-test source free of any engine package reference", () => {
    const offenders = packageNonTestSourceFiles()
      .filter((file) => readFileSync(file, "utf8").includes("cdd-engine"))
      .map((file) => relTo(REPO_ROOT, file));
    expect(offenders).toEqual([]);
  });

  it("keeps packages/skill-anatomy/src/index.ts a pure re-export gate", () => {
    const index = readFileSync(path.join(PACKAGE_SRC, "index.ts"), "utf8");
    const stripped = index.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const statements = stripped
      .split(";")
      .map((statement) => statement.trim())
      .filter((statement) => statement !== "");
    expect(statements.length, "the public gate re-exports nothing").toBeGreaterThan(0);
    const pureExport = /^export\s+(?:type\s+)?\{[\s\S]*\}\s+from\s+"\.\/[a-z]+\.ts"$/;
    const impure = statements.filter((statement) => !pureExport.test(statement));
    expect(impure).toEqual([]);
  });

  it("does not export the concrete SKILL_ANATOMY constant from the package", async () => {
    const index = readFileSync(path.join(PACKAGE_SRC, "index.ts"), "utf8");
    expect(index).not.toContain("SKILL_ANATOMY");
    const pkg = await import("../../packages/skill-anatomy/src/index.ts");
    expect(Object.hasOwn(pkg, "SKILL_ANATOMY")).toBe(false);
  });

  it("declares the twelve shared anatomy symbols only inside the package — zero redeclarations in the consumer roots", () => {
    const files = SHARED_ANATOMY_SCAN_ROOTS.flatMap((rel) =>
      tsFiles(path.join(REPO_ROOT, rel)),
    ).filter((file) => {
      const rel = relTo(REPO_ROOT, file);
      return !SHARED_ANATOMY_EXCLUDED_PREFIXES.some((prefix) => rel.startsWith(prefix));
    });
    expect(files.length, "the consumer roots hold no TypeScript file").toBeGreaterThan(0);
    const hits: string[] = [];
    for (const file of files) {
      for (const match of readFileSync(file, "utf8").matchAll(sharedDeclarationPattern())) {
        hits.push(`${relTo(REPO_ROOT, file)}: ${match[1]}`);
      }
    }
    expect(hits, "shared anatomy declarations redeclared in a consumer root").toEqual([]);

    // Non-vacuity: the declaration pattern fires on every one of the twelve symbols in the
    // package's own non-test source — the one home the sweep expects them to live in.
    const declared = new Set<string>();
    for (const file of packageNonTestSourceFiles()) {
      for (const match of readFileSync(file, "utf8").matchAll(sharedDeclarationPattern())) {
        declared.add(match[1]!);
      }
    }
    expect([...declared].sort()).toEqual([...SHARED_ANATOMY_SYMBOLS].sort());
  });
});
