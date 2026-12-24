// scripts/__tests__/skill-anatomy-invariants.test.ts — the repository-level invariants of
// the shared skill-anatomy test toolkit (spec §6.3, D26): each consumer package holds its
// own concrete `SkillAnatomyContract` constant inside its own test tree and nowhere else,
// the shared package, the repo automation and the engine source carry none, the contract
// files import only the shared package (never `scripts/**` or the sibling plugin), each
// contract satisfies the section allowlist and plugin-independent assertions, the package
// carries no skill-library or host literals, its public gate is a pure re-export surface
// that never exposes a concrete contract, and the consumer roots declare none of the twelve
// shared anatomy symbols a second time.

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { KAIROS_ANATOMY } from "../../packages/kairos/tests/anatomy-contract.ts";
import { LEXIS_ANATOMY } from "../../packages/lexis/tests/anatomy-contract.ts";
import { REPO_ROOT } from "../emit.ts";

/** The consumer-held concrete contract files — each package's local test tree owns its own
 *  constant (D26); the repo-level shared contract file is retired. */
const CONTRACT_FILES = [
  {
    file: "packages/kairos/tests/anatomy-contract.ts",
    constant: "KAIROS_ANATOMY",
    owningPackage: "packages/kairos",
    testsFile: "packages/kairos/tests/skill-anatomy.test.ts",
    siblingPackage: "packages/lexis",
  },
  {
    file: "packages/lexis/tests/anatomy-contract.ts",
    constant: "LEXIS_ANATOMY",
    owningPackage: "packages/lexis",
    testsFile: "packages/lexis/tests/skill-anatomy.test.ts",
    siblingPackage: "packages/kairos",
  },
] as const;

/** Every concrete contract constant name — the two consumer-held constants plus the retired
 *  repo-level name, so a leftover declaration of the old home is a finding too. */
const CONCRETE_CONTRACT_NAMES = ["KAIROS_ANATOMY", "LEXIS_ANATOMY", "SKILL_ANATOMY"] as const;

/** The two concrete contracts, each named for its declaration. */
const CONTRACTS = [
  { name: "KAIROS_ANATOMY", anatomy: KAIROS_ANATOMY },
  { name: "LEXIS_ANATOMY", anatomy: LEXIS_ANATOMY },
] as const;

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

/** A concrete contract declaration — the module-level declaration of one contract constant. */
const concreteContractPattern = (): RegExp =>
  new RegExp(
    `^(?:export\\s+)?(?:const|function|class|let)\\s+(${CONCRETE_CONTRACT_NAMES.join("|")})\\b`,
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

/** The module specifiers one source file imports — `import … from "<spec>"` and the
 *  side-effect `import "<spec>"` form alike. */
const importSpecifiers = (src: string): string[] => {
  const specifiers = [...src.matchAll(/^\s*import\s+[\s\S]*?\s+from\s+["']([^"']+)["']/gm)].map(
    (match) => match[1]!,
  );
  for (const match of src.matchAll(/^\s*import\s+["']([^"']+)["']/gm)) specifiers.push(match[1]!);
  return specifiers;
};

/** Where one specifier resolves, repo-relative — a bare package specifier stays itself. */
const resolveSpecifier = (importerRel: string, specifier: string): string => {
  if (!specifier.startsWith(".")) return specifier;
  const resolved = path.resolve(REPO_ROOT, path.dirname(importerRel), specifier);
  return relTo(REPO_ROOT, resolved);
};

const packageSourceFiles = (): string[] => tsFiles(PACKAGE_SRC);

const packageNonTestSourceFiles = (): string[] =>
  packageSourceFiles().filter((file) => !relTo(PACKAGE_SRC, file).includes("__tests__"));

describe("the concrete contract's consumer-held homes", () => {
  it("declares each concrete contract constant only in its own package's contract file", () => {
    const files = [
      ...tsFiles(path.join(REPO_ROOT, "packages")),
      ...tsFiles(path.join(REPO_ROOT, "scripts")),
    ];
    const holders = new Map<string, string[]>();
    for (const file of files) {
      for (const match of readFileSync(file, "utf8").matchAll(concreteContractPattern())) {
        const name = match[1]!;
        holders.set(name, [...(holders.get(name) ?? []), relTo(REPO_ROOT, file)]);
      }
    }
    // Only the two live consumer-held constants have a holder — the retired repo-level name
    // is part of the pattern, so a leftover declaration would surface here too.
    expect([...holders.keys()].sort()).toEqual(CONTRACT_FILES.map((row) => row.constant).sort());
    for (const { file, constant } of CONTRACT_FILES) {
      expect(holders.get(constant), `${constant} has exactly one home`).toEqual([file]);
    }
  });

  it("keeps every concrete contract name out of the shared package and the engine source tree", () => {
    const roots = ["packages/skill-anatomy", "packages/cdd-engine/src"];
    const holders: string[] = [];
    for (const rel of roots) {
      for (const file of tsFiles(path.join(REPO_ROOT, rel))) {
        const src = readFileSync(file, "utf8");
        if (CONCRETE_CONTRACT_NAMES.some((name) => src.includes(name))) {
          holders.push(relTo(REPO_ROOT, file));
        }
      }
    }
    expect(holders).toEqual([]);
  });

  it("keeps each contract file's imports on the shared package and its own package's local files", () => {
    for (const { file, owningPackage, siblingPackage } of CONTRACT_FILES) {
      const specifiers = importSpecifiers(readFileSync(path.join(REPO_ROOT, file), "utf8"));
      expect(specifiers.length, `${file} imports nothing`).toBeGreaterThan(0);
      for (const specifier of specifiers) {
        const resolved = resolveSpecifier(file, specifier);
        const allowed =
          specifier === "@oscaner-skills/skill-anatomy" || resolved.startsWith(`${owningPackage}/`);
        expect(
          allowed,
          `${file} imports \`${specifier}\` (resolves to \`${resolved}\`) — only the shared package and ${owningPackage} files are allowed`,
        ).toBe(true);
        expect(
          resolved.startsWith("scripts/"),
          `${file} imports the repo automation: \`${specifier}\``,
        ).toBe(false);
        expect(
          resolved.startsWith(`${siblingPackage}/`),
          `${file} imports the sibling plugin package: \`${specifier}\``,
        ).toBe(false);
      }
    }
  });

  it("keeps each consumer's anatomy tests on its own contract — no repo-automation or sibling-plugin import", () => {
    for (const { constant, owningPackage, siblingPackage, testsFile } of CONTRACT_FILES) {
      const src = readFileSync(path.join(REPO_ROOT, testsFile), "utf8");
      const specifiers = importSpecifiers(src);
      for (const specifier of specifiers) {
        const resolved = resolveSpecifier(testsFile, specifier);
        expect(
          resolved.startsWith("scripts/"),
          `${testsFile} imports the repo automation: \`${specifier}\``,
        ).toBe(false);
        expect(
          resolved.startsWith(`${siblingPackage}/`),
          `${testsFile} imports the sibling plugin package: \`${specifier}\``,
        ).toBe(false);
      }
      const ownContract = `${owningPackage}/tests/anatomy-contract.ts`;
      expect(
        specifiers.map((specifier) => resolveSpecifier(testsFile, specifier)),
        `${testsFile} must import \`${ownContract}\``,
      ).toContain(ownContract);
      expect(src.includes(constant), `${testsFile} must drive the check with \`${constant}\``).toBe(
        true,
      );
    }
  });

  it("gives every concrete contract the section allowlist as readable data", () => {
    for (const { name, anatomy } of CONTRACTS) {
      const registry = anatomy.sectionRegistry;
      const declared = [...registry.public, ...registry.conditional].sort();
      expect(declared, `${name}: the allowlist and the section rows agree`).toEqual(
        Object.keys(registry.sections).sort(),
      );
      for (const [key, row] of Object.entries(registry.sections)) {
        expect(row.heading.startsWith("## "), `${name}.${key}: a section heading`).toBe(true);
        expect(`${key}`.length, `${name}.${key}: a section key`).toBeGreaterThan(0);
      }
      expect(anatomy.digraph.sectionHeading, `${name}: the digraph heading`).toBe(
        registry.sections.flowDigraph.heading,
      );
      expect(anatomy.nodeDefinitions.sectionHeading, `${name}: the node-definitions heading`).toBe(
        registry.sections.nodeDefinitions.heading,
      );
      expect(registry.public, `${name}: the discipline section is public`).toContain("disciplines");
    }
  });

  it("keeps every concrete contract plugin-independent — no plugin data and no growth boundary on the contract", () => {
    for (const { name, anatomy } of CONTRACTS) {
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
        expect(Object.hasOwn(anatomy, key), `${name} carries plugin data \`${key}\``).toBe(false);
      }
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

  it("does not export any concrete contract constant from the package", async () => {
    const index = readFileSync(path.join(PACKAGE_SRC, "index.ts"), "utf8");
    for (const name of CONCRETE_CONTRACT_NAMES) {
      expect(index, `the public gate names \`${name}\``).not.toContain(name);
    }
    const pkg = await import("../../packages/skill-anatomy/src/index.ts");
    for (const name of CONCRETE_CONTRACT_NAMES) {
      expect(Object.hasOwn(pkg, name), `the package exports \`${name}\``).toBe(false);
    }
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
