// packages/kairos/tests/grep-sweep-regression.test.ts — P13 grep sweep regression guard
// Verifies all deleted-skill tokens remain zero in the in-scope tree.

import { execFileSync, execSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { EXPECTED } from "./helpers.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..", "..", "..");

// The sweep's scan set is the PUBLISHED surface — `packages/`, `README.md`,
// `README.zh-CN.md`, `AGENTS.md`, `marketplace/source.json`, the issue templates, the report
// template source and the diagram sources. The internal program records under `docs/kairos/`
// and `docs/research/` are not a scan root: a retired token written there is a record of what
// was retired, never a live residual, so the sweep neither reads nor excludes them.

const SCAN_ROOTS = [
  "packages/",
  "README.md",
  "README.zh-CN.md",
  "AGENTS.md",
  "marketplace/source.json",
  ".github/ISSUE_TEMPLATE/",
  "templates/report/issue-body.json",
  "docs/diagrams/src/",
];

const SCAN_INCLUDES = ["--include=*.md", "--include=*.json", "--include=*.ts", "--include=*.yml"];

// Five excludes share the one scan set:
// - `CHANGELOG.md` — release history, a frozen record of the past, never a live surface;
// - `grep-sweep-regression.test.ts` — this file's own TOKENS list names every retired token;
// - `declared-type.ts` — the sole home of the retired-spelling table that rejects the old
//   doc-type spelling and points at spec;
// - `__tests__/` — test files that assert the retired spelling is rejected;
// - `presentation-surface.test.ts` — its OLD_KAIROS_SKILL_NAMES ban holds
//   `writing-single-spec`, a retired skill name unrelated to the doc-type vocabulary.
const SCAN_EXCLUDES = [
  "--exclude=CHANGELOG.md",
  "--exclude=grep-sweep-regression.test.ts",
  "--exclude=declared-type.ts",
  "--exclude-dir=__tests__",
  "--exclude=presentation-surface.test.ts",
];

/** The exit status an `execFileSync` failure carries, or null when the failure carries none. */
const exitStatusOf = (error: unknown): number | null => {
  if (typeof error !== "object" || error === null || !("status" in error)) return null;
  const status = (error as { status?: number | null }).status;
  return typeof status === "number" ? status : null;
};

/** The in-scope hit count for one pattern over the shape's roots (defaulting to `SCAN_ROOTS`,
 *  the file-type include set and case-sensitive matching). Grep receives the pattern through `-e`
 *  in an argv array (no shell), so a backtick is a literal and a leading `--` is a pattern rather
 *  than an option; exit 1 is grep's zero-hit answer, any other non-zero (2 is a real error) is
 *  thrown instead of being read as a green zero. */
const grepCount = (
  pattern: string,
  shape: {
    readonly roots?: readonly string[];
    readonly includes?: readonly string[];
    readonly ignoreCase?: boolean;
  } = {},
): number => {
  try {
    const out = execFileSync(
      "grep",
      [
        "-rn",
        ...(shape.ignoreCase === true ? ["-i"] : []),
        ...(shape.includes ?? SCAN_INCLUDES),
        ...SCAN_EXCLUDES,
        "-e",
        pattern,
        ...(shape.roots ?? SCAN_ROOTS),
      ],
      { cwd: REPO, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    );
    return out.split("\n").filter((line) => line.length > 0).length;
  } catch (error) {
    if (exitStatusOf(error) === 1) return 0;
    throw error;
  }
};

// Tokens that must be zero in-scope; a third element scans case-insensitively.
const TOKENS: readonly (readonly [token: string, desc: string, ignoreCase?: boolean])[] = [
  ["kairos:debugging", "deleted skill"],
  ["skills/debugging/", "deleted skill path"],
  ["kairos:verification", "deleted skill"],
  ["skills/verification/", "deleted skill path"],
  ["cli-task", "deleted skill"],
  ["subagent-lifecycle", "dissolved doc (excl. anti-regression guards + dissolution statements)"],
  // The retired concept name: the concept now ships as `clean-code-as-document`, so the old
  // spelling survives only on historical surfaces (CHANGELOG.md, the frozen records).
  ["code-as-documentation", "retired concept name (→ clean-code-as-document)"],
  ["executing-plans", "renamed skill"],
  ["cli-code-review", "deleted skill"],
  ["review-dispatch", "dissolved doc"],
  ["single-spec", "renamed doc type (→ spec)"],
  ["cdd-spec-writer", "renamed skill"],
  ["spec-writer", "renamed role word"],
  ["author-spec", "renamed node"],
  ["commit-spec", "renamed node"],
  // The command surface's retired spellings, anchored on the invocation form: the bare `round` /
  // `inspect` / `base` / `schema get` / `decision land --spec` words also read as ordinary English
  // (`a round reviewed`, `the round fixed`), so only the invocation shapes are pinned here.
  ["@oscaner-skills/cdd-engine@latest round ", "retired round-axis invocation"],
  ["@oscaner-skills/cdd-engine@latest inspect ", "retired inspect-axis invocation"],
  ["@oscaner-skills/cdd-engine@latest base", "retired inspect-axis base invocation"],
  ["@oscaner-skills/cdd-engine@latest schema get", "retired schema-get invocation"],
  [
    "@oscaner-skills/cdd-engine@latest decision land --spec",
    "retired decision land --spec invocation",
  ],
  ["`cdd round ", "retired round-axis command"],
  ["`cdd inspect ", "retired inspect-axis command"],
  ["`cdd base", "retired inspect-axis base command"],
  ["`cdd schema get", "retired schema-get command"],
  ["`cdd decision land --spec", "retired decision land --spec command"],
  ["`round fix`", "retired round-axis route word"],
  ["`round review`", "retired round-axis route word"],
  ["`round implement`", "retired round-axis route word"],
  ["next: round fix", "retired next-line route word"],
  ["face-select", "retired prune node"],
  ["--face=", "retired prune face flag"],
  // The per-type files are type files under `types/` now: the retired directory and the
  // retired names are pinned across the whole scan set, the engine's own sources included.
  // The third element scans case-insensitively, so a sentence-initial form is seen.
  ["branches/", "retired type-file directory (→ types/)", true],
  ["branch file", "retired type-file name (→ type file)", true],
  ["分支文件", "retired type-file name (zh) (→ type file)", true],
  ["this branch", "retired type-file reference", true],
  ["this type's branch", "retired type-file reference", true],
  ["which branch", "retired type-file reference", true],
  ["branch selector", "retired type-file selector", true],
  ["procedure's branch", "retired type-file reference", true],
  ["the branch name", "retired type-file reference", true],
  ["procedure 的分支", "retired type-file reference (zh)", true],
  ["缺一支", "retired type-file reference (zh)", true],
];

// Tokens requiring SKILL.md-only scope filter
const SKILL_ONLY_TOKENS = [
  ["HARD-GATE", "old format keyword"],
  ["## Rules", "old format heading (H1/H2)"],
  ["## Red Flags", "old format heading (H1/H2)"],
  ["## Checklist", "old format heading"],
];

for (const [token, desc, ignoreCase] of TOKENS) {
  test(`grep sweep: "${token}" (${desc}) → 0 hits`, () => {
    const count = grepCount(token, { ignoreCase: ignoreCase === true });
    expect(count, `"${token}" has ${count} in-scope hits — expected 0`).toBe(0);
  });
}

// The two positive controls the argv scan shape owes: a pattern that starts with `--` and a
// pattern carrying backticks. Both must reach grep as literal patterns and match the fixture,
// so the zero above is the tree's zero and not a pattern the shell or option parsing ate.
test("grep sweep: the argv scan shape keeps a `--`-leading and a backtick pattern live", () => {
  const fixture = mkdtempSync(path.join(tmpdir(), "cdd-grep-sweep-"));
  try {
    writeFileSync(
      path.join(fixture, "fixture.md"),
      ["--face=docs", "`cdd round implement`", "`cdd base`"].join("\n"),
    );
    expect(
      grepCount("--face=", { roots: [fixture] }),
      "a `--`-leading pattern must reach grep as a pattern",
    ).toBeGreaterThan(0);
    expect(
      grepCount("`cdd round ", { roots: [fixture] }),
      "a backtick pattern must reach grep literally",
    ).toBeGreaterThan(0);
    expect(
      grepCount("`cdd base", { roots: [fixture] }),
      "a backtick pattern must reach grep literally",
    ).toBeGreaterThan(0);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});

// The shipped prose surface — the markdown files a consumer reads: both plugins' skill prose,
// the README family and the three AGENTS files. Only the type-file naming that a git branch
// legitimately carries scans this surface alone; the spec keeps that reading legal.
const SHIPPED_PROSE_ROOTS = [
  "packages/kairos/skills/",
  "packages/lexis/skills/",
  "README.md",
  "README.zh-CN.md",
  "packages/kairos/README.md",
  "packages/kairos/README.zh-CN.md",
  "packages/lexis/README.md",
  "packages/lexis/README.zh-CN.md",
  "packages/cdd-engine/README.md",
  "packages/cdd-engine/README.zh-CN.md",
  "AGENTS.md",
  "packages/kairos/AGENTS.md",
  "packages/lexis/AGENTS.md",
] as const;

// The type-file naming a git branch legitimately carries: the engine's own sources say these
// of a repository and a tree, so they keep to the shipped prose. Every other retired naming
// token is pinned by `TOKENS` across the whole scan set.
const RETIRED_TYPE_FILE_NAMING_TOKENS = [
  ["missing branch", "retired type-file reference"],
  ["own branch", "retired type-file reference"],
  ["分支名", "retired type-file reference (zh)"],
] as const;

for (const [token, desc] of RETIRED_TYPE_FILE_NAMING_TOKENS) {
  test(`grep sweep: "${token}" (${desc}) → 0 hits in shipped prose`, () => {
    const count = grepCount(token, {
      roots: SHIPPED_PROSE_ROOTS,
      includes: ["--include=*.md"],
      ignoreCase: true,
    });
    expect(count, `"${token}" has ${count} shipped-prose hits — expected 0`).toBe(0);
  });
}

// The skill prose and the engine prompt source are the instruction text a consumer reads; a
// cross-skill reference is written as a bare backticked skill name, never as a harness slash
// form. The README family is not skill prose and keeps its harness-form examples.
const SKILL_PROSE_ROOTS = [
  "packages/kairos/skills/",
  "packages/lexis/skills/",
  "packages/cdd-engine/src/surface/render/templates.ts",
] as const;

const RETIRED_SLASH_TOKENS = [
  ["/kairos:", "retired harness slash reference"],
  ["/mattpocock-skills:", "retired harness slash reference"],
  ["/lexis:", "retired harness slash reference"],
  ["/skill:", "retired harness slash reference"],
  ["（pi：", "retired harness-paired spelling"],
] as const;

for (const [token, desc] of RETIRED_SLASH_TOKENS) {
  test(`grep sweep: "${token}" (${desc}) → 0 hits in skill prose`, () => {
    const count = grepCount(token, { roots: SKILL_PROSE_ROOTS });
    expect(count, `"${token}" has ${count} skill-prose hits — expected 0`).toBe(0);
  });
}

// The planted fixtures prove both groups read: the literals are built from halves so this file
// stays clean under its own sweep.
test("grep sweep: the type-file naming and slash-reference groups bite", () => {
  const fixture = mkdtempSync(path.join(tmpdir(), "cdd-grep-sweep-"));
  try {
    writeFileSync(
      path.join(fixture, "fixture.md"),
      [
        "see the " + "branch" + "es/" + "plan.md",
        "This " + "branch" + " serves the type",
        "/kairos" + ":cdd-design",
      ].join("\n"),
    );
    // A source file of the fixture proves the naming group reads the engine's own `.ts` files,
    // not only the markdown shipped prose.
    writeFileSync(path.join(fixture, "fixture.ts"), "// this " + "type's branch");
    expect(
      grepCount("branches/", { roots: [fixture], ignoreCase: true }),
      "a planted type-file directory must go red",
    ).toBeGreaterThan(0);
    expect(
      grepCount("this branch", { roots: [fixture], ignoreCase: true }),
      "a planted sentence-initial `This branch` must go red",
    ).toBeGreaterThan(0);
    expect(
      grepCount("this type's branch", { roots: [fixture], ignoreCase: true }),
      "a planted type-file reference in a `.ts` source must go red",
    ).toBeGreaterThan(0);
    expect(
      grepCount("/kairos:", { roots: [fixture] }),
      "a planted harness slash reference must go red",
    ).toBeGreaterThan(0);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});

// The four retired vocabulary tokens must not survive on the surfaces a consumer installs:
// the three README pairs, the kairos skill prose and the two engine locale files. The scan
// set is exactly those shipped roots — the engine's own `.ts` sources and tests carry the
// retired words by design, and the two historical texts (`packages/cdd-engine/CHANGELOG.md`
// and `docs/research/**`) are explicit exemptions, not live surfaces.
test("grep sweep: the retired vocabulary on the shipped surfaces → 0 hits", () => {
  const surfaces = [
    "README.md",
    "README.zh-CN.md",
    "packages/kairos/README.md",
    "packages/kairos/README.zh-CN.md",
    "packages/cdd-engine/README.md",
    "packages/cdd-engine/README.zh-CN.md",
    "packages/kairos/skills/",
    "packages/cdd-engine/locales/en.json",
    "packages/cdd-engine/locales/zh-CN.json",
  ].join(" ");
  const hits = (pattern: string): number =>
    parseInt(
      execSync(
        `grep -rn "${pattern}" ${surfaces} --include="*.md" --include="*.json" 2>/dev/null | wc -l`,
        { cwd: REPO, encoding: "utf8" },
      ).trim(),
      10,
    );
  expect(
    hits("spec"),
    "the shipped surfaces must name the current doc type, or this scan set is empty",
  ).toBeGreaterThan(0);
  for (const token of ["charter", "phase-spec", "standalone-spec", "program:"]) {
    const count = hits(token);
    expect(count, `"${token}" has ${count} shipped-surface hits — expected 0`).toBe(0);
  }
});

// The generated diagram sources are a published surface (they compile into the HTML
// diagrams that ship beside the docs), so the retired doc-type vocabulary is pinned at zero
// there too. This arm stands on its own rather than only through `emit:check` freshness:
// the source could be edited to an old word and emitted freshly, and the sweep still trips.
// A live control on `spec` proves the scan root is read, so the zero is the sources' zero
// and not an empty read.
test("grep sweep: the retired vocabulary in docs/diagrams/src → 0 hits", () => {
  const hits = (pattern: string): number =>
    parseInt(
      execSync(`grep -rn "${pattern}" docs/diagrams/src --include="*.json" 2>/dev/null | wc -l`, {
        cwd: REPO,
        encoding: "utf8",
      }).trim(),
      10,
    );
  expect(
    hits("spec"),
    "the diagram sources must name the current doc type, or this scan root is empty",
  ).toBeGreaterThan(0);
  for (const token of ["single-spec", "standalone-spec", "charter", "phase-spec", "program:"]) {
    const count = hits(token);
    expect(count, `"${token}" has ${count} hits in docs/diagrams/src — expected 0`).toBe(0);
  }
});

// SKILL.md-only tokens (old format headings)
for (const [token, desc] of SKILL_ONLY_TOKENS) {
  test(`grep sweep: "${token}" in SKILL.md (${desc}) → 0 hits`, () => {
    const cmd = `grep -rn "${token}" packages/kairos/skills/ --include="SKILL.md" 2>/dev/null | wc -l`;
    const count = parseInt(execSync(cmd, { cwd: REPO, encoding: "utf8" }).trim(), 10);
    expect(count, `"${token}" found in ${count} SKILL.md files`).toBe(0);
  });
}

// --prompt (exclude bin/engine/tests/)
test('grep sweep: "--prompt" in live code (excl. engine tests) → 0 hits', () => {
  // The tree-migration.test.ts exclusion: T5's spec-verbatim pins carry the ORIGINAL acceptance
  // text of the migrated legacy specs (frozen spec history — the same class as CHANGELOG.md),
  // and osuperpowers-overhaul P2's AC4 verbatim mentions the `--prompt` sweep. The pin carries
  // history, it does not introduce the retired convention into live code. T6's plan-migration
  // pins fixture (plan-migration-pins.json) carries the same frozen-history class on the plan side.
  const cmd = `grep -rn "\\-\\-prompt" packages/ --include="*.md" --include="*.json" --include="*.ts" 2>/dev/null | grep -v "/CHANGELOG.md" | grep -v "bin/engine/tests/" | grep -v "grep-sweep-regression.test.ts" | grep -v "tree-migration.test.ts" | grep -v "plan-migration-pins.json" | wc -l`;
  const count = parseInt(execSync(cmd, { cwd: REPO, encoding: "utf8" }).trim(), 10);
  expect(count, `"--prompt" has ${count} live-code hits`).toBe(0);
});

// docs/cdd-reference old path (should not appear as ../docs/cdd-reference)
// T16 Step 5: the cdd-dev/docs/cdd-reference exclusion filter is
// dropped — that doc tree is gone (the namespace/schema docs were deleted in P4),
// the filter is dead (measured 0 hits either way) and would mask a future
// re-appearance of the old path.
test('grep sweep: "docs/cdd-reference" old path → 0 hits', () => {
  const cmd = `grep -rn "docs/cdd-reference" packages/ --include="*.md" --include="*.json" 2>/dev/null | grep -v "/CHANGELOG.md" | grep -v "grep-sweep-regression.test.ts" | wc -l`;
  const count = parseInt(execSync(cmd, { cwd: REPO, encoding: "utf8" }).trim(), 10);
  expect(count, `"docs/cdd-reference" old path has ${count} hits`).toBe(0);
});

// Special token: subagent-driven-development (allowed in the vendor path only)
test("grep sweep: subagent-driven-development in non-vendor code → 0 hits", () => {
  const cmd = `grep -rn "subagent-driven-development" packages/kairos/skills/ README.md marketplace/source.json --include="*.md" --include="*.json" --include="*.ts" 2>/dev/null | grep -v "/CHANGELOG.md" | grep -v "grep-sweep-regression.test.ts" | wc -l`;
  const count = parseInt(execSync(cmd, { cwd: REPO, encoding: "utf8" }).trim(), 10);
  expect(count, `subagent-driven-development has ${count} non-vendor hits`).toBe(0);
});

// The consumer-surface purity sweep: the shipped skill prose names what a consumer TYPES,
// never the module that implements it (a consumer installs a package; it has no
// `packages/cdd-engine/src/`). This test is the one home of the consumer-surface purity
// invariant, its scan set is the hand-written roots in `SKILL_ROOTS` — a new first-party
// plugin's skills root must be added to `SKILL_ROOTS` here before its shipped prose enters
// the sweep. Three internal-name shapes are pinned at zero — an engine
// source path in any of the engine's four slices (`surface/render/route.ts`,
// `run/advance/lifecycle.ts`, `env/process/lock.ts`, `docs/grammar/doc-body.ts`) plus the
// `src/`-rooted form that names the composition root (`src/bin.ts`), a registry name
// (`CLI_COMMANDS`, `CommandScope`), and an engine class followed by a `#` member marker
// (`Cli#heldReport`). Source paths and registry names are the delivery gate; the member
// marker is a forward guard — the shipped prose carries none today, so a hit means one was
// just introduced. The marker shape admits `#` only: a dotted `Class.member` cannot be told
// apart from a file name or a product name (`README.md`, `SKILL.md`, `Node.js`), and a guard
// that cries wolf on legitimate prose gets weakened instead of read. Prose about code —
// `implement`, a flag, a rendered line — is the form the gate asks for and never matches.
const SKILL_ROOTS = ["packages/kairos/skills/", "packages/lexis/skills/"] as const;

// The shipped kairos README pair carries the same purity contract as the skill roots: both
// files are in `packages/kairos/package.json#files`, so a consumer installing the package
// receives them. The root README and the cdd-engine README stay outside the scan set — they
// document the CLI and may name the composition root.
const SHIPPED_README_SURFACES = [
  "packages/kairos/README.md",
  "packages/kairos/README.zh-CN.md",
] as const;

// One live control per scanned root — proves the sweep reads each root rather than one of
// them. The controls are aggregate per-root floors, not per-file guarantees: `implement` is
// a consumer verb in the kairos prose (58 hits in the kairos root, floor `EXPECTED` = 8, the kairos roster size),
// and `prose` is the lexis rulebook's own subject word (6 hits in the lexis root, floor 2).
const ROOT_CONTROLS: readonly (readonly [root: string, word: string, min: number])[] = [
  ["packages/kairos/skills/", "implement", EXPECTED],
  ["packages/lexis/skills/", "prose", 2],
  ["packages/kairos/README.md", "implement", 1],
  ["packages/kairos/README.zh-CN.md", "implement", 1],
];

test("grep sweep: engine-internal names in the shipped prose → 0 hits", () => {
  // The path class admits every character the engine's own file names use: the hyphens
  // (`doc-body.ts`, `child-runner.ts`) and underscores are why `[a-z/]` would leave two of the
  // four slices and both root files unreachable.
  const sourceShape = "(surface|run|env|docs)/[-a-z0-9/_]+\\.ts|src/[-a-z0-9/_]+\\.ts";
  const registryShape = "CLI_COMMANDS|CommandScope";
  const memberShape = "[A-Za-z][A-Za-z0-9]*#[a-z][A-Za-z0-9]*";
  const internalShape = `${sourceShape}|${registryShape}|${memberShape}`;
  const hitsIn = (root: string, expr: string): number =>
    parseInt(
      execSync(`grep -rnoE '${expr}' ${root} --include="*.md" 2>/dev/null | wc -l`, {
        cwd: REPO,
        encoding: "utf8",
      }).trim(),
      10,
    );
  const hits = (expr: string): number =>
    [...SKILL_ROOTS, ...SHIPPED_README_SURFACES].reduce(
      (total, root) => total + hitsIn(root, expr),
      0,
    );
  // The scan set is live in every root: each control word answers above the per-root floor, so
  // a zero below is the prose's zero and not an empty scan.
  for (const [root, word, min] of ROOT_CONTROLS) {
    expect(
      hitsIn(root, word),
      `the consumer-surface purity sweep must read ${root}`,
    ).toBeGreaterThanOrEqual(min);
  }
  expect(hits(internalShape), `engine-internal names: ${hits(internalShape)} hits`).toBe(0);
  // The shapes separate an internal name from prose: every expression matches the bytes the
  // gate exists for — one path per slice, the composition root, both registry names and the
  // member marker — and leaves the consumer form alone along with the ordinary file and
  // product names the dotted marker shape used to swallow.
  const mustCatch = [
    "`surface/commands/declare.ts`",
    "`run/advance/lifecycle.ts`",
    "`env/process/lock.ts`",
    "`docs/grammar/doc-body.ts`",
    "`src/entry-guard.ts`",
    "`CLI_COMMANDS`",
    "`CommandScope`",
    "`Cli#heldReport`",
  ];
  for (const sample of mustCatch) {
    expect(new RegExp(internalShape).test(sample), `the sweep must catch ${sample}`).toBe(true);
  }
  const mustLeave = [
    "`implement` · `review` · `fix`",
    "`--dry-run`",
    "`README.md`",
    "`SKILL.md`",
    "`Node.js`",
  ];
  for (const sample of mustLeave) {
    expect(new RegExp(internalShape).test(sample), `the sweep must leave ${sample} alone`).toBe(
      false,
    );
  }
});

// P7 §8.4 — the consumer-face lexicon sweep. The engine retired the commit-sha scope
// vocabulary and the branch review's `--head` flag (both listed once, in the grep below);
// the consumer prose that ships to harness users (the kairos skills + the README family,
// both languages) must carry zero residual. This sweep owns the shipped-prose surface,
// whose ownership is the kairos plane (the consumer story lives here). The internal
// program records under `docs/` are outside this scan set by construction — they are the
// phase history, and a retired form named there is a record of what was retired, never a
// live residual.
test("grep sweep: the retired consumer-face lexicon in shipped prose → 0 hits", () => {
  // The consumer-prose scan set — the kairos skills + the README family (root + the two
  // packages, EN + zh), where a consumer reads the CLI contract. `--head` is pinned as
  // the retired branch-review flag; `--base` alone stays legal (base set --base <branch>).
  const surfaces = [
    "packages/kairos/skills/",
    "packages/kairos/README.md",
    "packages/kairos/README.zh-CN.md",
    "packages/cdd-engine/README.md",
    "packages/cdd-engine/README.zh-CN.md",
    "README.md",
    "README.zh-CN.md",
  ].join(" ");
  const cmd = `grep -rn -e "WAVE_BASE" -e "FIX_BASE" -e "INPUT_RANGE" -e "OUTPUT_BRIEF" -e "\\-\\-head" ${surfaces} --include="*.md" 2>/dev/null | grep -v "/CHANGELOG.md" | wc -l`;
  const count = parseInt(execSync(cmd, { cwd: REPO, encoding: "utf8" }).trim(), 10);
  expect(count, `retired consumer-face lexicon has ${count} shipped-prose hits — expected 0`).toBe(
    0,
  );
});

// The renamed lexis token: `lexis-essay` was renamed to `lexis-argument`, and the current live
// surface (the README pair, AGENTS.md, the lexis anatomy profile and the lexis tests) must carry
// zero residual. Historical `docs/kairos/**` records are outside this scan set by construction —
// they record the old name as history, never as a live surface.
test("grep sweep: the renamed lexis skill token in its current live surface → 0 hits", () => {
  const surfaces = [
    "packages/lexis/README.md",
    "packages/lexis/README.zh-CN.md",
    "AGENTS.md",
    "packages/lexis/tests",
  ].join(" ");
  const count = parseInt(
    execSync(`grep -rn "lexis-essay" ${surfaces} 2>/dev/null | wc -l`, {
      cwd: REPO,
      encoding: "utf8",
    }).trim(),
    10,
  );
  expect(count, `"lexis-essay" has ${count} current-live-surface hits — expected 0`).toBe(0);
  // The scan set is live: the replacement name is present on the same surface, so a zero
  // above is the prose's zero and not an empty scan.
  const argumentCount = parseInt(
    execSync(`grep -rn "lexis-argument" ${surfaces} 2>/dev/null | wc -l`, {
      cwd: REPO,
      encoding: "utf8",
    }).trim(),
    10,
  );
  expect(argumentCount, "the renamed token must be live in the scanned surface").toBeGreaterThan(0);
});

// P23 §6.2 — the consumer-face tier sweep: the install surface belongs to the READMEs,
// so the shipped skill prose (the SKILL.md files + cdd-dev/docs/base.md) must carry zero
// `--include-recommends` literal and zero recommended package name. The command shape
// is `-e` only: everything after `-e` is pattern position, so a leading `--` never
// reaches option parsing (a bare interpolation would let BSD grep read it as an option
// and `| wc -l` would swallow the exit code into a green zero). Never "escape" the
// dashes either — this command is built in a TS template literal, where `\-` is a
// NonEscapeCharacter and evaluates back to `-`.
test("grep sweep: the recommended-tier flag and package names in skill prose → 0 hits", () => {
  const count = (literal: string) =>
    parseInt(
      execSync(
        `grep -rn --include="*.md" -e "${literal}" packages/kairos/skills/ 2>/dev/null | wc -l`,
        { cwd: REPO, encoding: "utf8" },
      ).trim(),
      10,
    );
  // The positive control must itself start with `--`, in this same command shape: a
  // plain word (`kairos`) hits through a bare interpolation too, so it cannot prove the
  // `-e` shape is live. `--plan` is a registered token with live hits in this tree.
  expect(
    count("--plan"),
    "the positive control must hit, or this gate cannot go red",
  ).toBeGreaterThanOrEqual(1);
  const literals = [
    "--include-recommends",
    "pi-fff",
    "rpiv-todo",
    "rpiv-ask-user-question",
    "pi-web-access",
    "pi-background-tasks",
    "pi-agentsmd",
  ];
  for (const literal of literals) {
    const hits = count(literal);
    expect(hits, `"${literal}" has ${hits} hits in the shipped skill prose — expected 0`).toBe(0);
  }
});

// The intent window replaced the approval stop, so the shipped README pair carries no residual
// of the retired node name. The sweeps above floor their scan per ROOT; this one asserts the
// pair FILE by FILE, because a per-root aggregate would pass a pair whose one language still
// named the retired stop. The pair is the one home that told a consumer where the flow waits.
test("grep sweep: the retired approval stop in the shipped README pair → 0 hits per file", () => {
  const hitsIn = (file: string, pattern: string): number =>
    parseInt(
      execSync(`grep -c -e "${pattern}" ${file} 2>/dev/null || true`, {
        cwd: REPO,
        encoding: "utf8",
      }).trim() || "0",
      10,
    );
  for (const file of SHIPPED_README_SURFACES) {
    expect(hitsIn(file, "waiting-approval"), `${file} still names the retired approval stop`).toBe(
      0,
    );
    // The scan reads the file: the replacement name is live in both READMEs, so the zero above
    // is the prose's zero and not an empty read.
    expect(
      hitsIn(file, "intent-window"),
      `${file} names no intent window, so the zero above may be an empty read`,
    ).toBeGreaterThan(0);
  }
});
