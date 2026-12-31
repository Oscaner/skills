// packages/kairos/tests/presentation-surface.test.ts — P4.2 Task 8 presentation-surface probe
// Asserts the README family and CLAUDE.md satisfy the P4.2 Task 8 acceptance — the three-stage
// README skeleton (positioning → philosophy → behavior), the no-harness positioning sentence,
// the four cdd philosophy anchors, the CLAUDE.md positioning sentence + surviving single-source
// wording, the zh mirror three-set sync, and the P4.1 behavior
// zero-divergence guarantees. P4 (pi-harness) adds the verified harness-claim pin, the
// skill inventory dir × SKILL.md name: double-pin, the nominal mapping-table data-derivation pin
// (lexicon ids/clis/markers + registry ship), and the zero old-name-identity / zero osuperpowers
// residue pins. It also pins the four claim surfaces (root EN/zh + kairos EN/zh) to zero
// case-insensitive `cursor` hits — no unverified cursor claim survives. Runs inside the
// `kairos vitest` behavior-tree validate step; tests/ is not a shipped surface (absent from
// the pack whitelist).
//
// npm-source resolution residual (registered v1.21 overall): the pi install path
// (`pi install npm:@oscaner-skills/kairos`) depends on pi accepting scoped packages at the npm
// registry layer — a known residual the P4 consumer story records rather than gates; content-level
// verification and publish-source reproducibility carry the acceptance semantics (see the
// pi-harness overall spec P1). This comment is the P4 continuation of that registration.

import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { HOSTS, type HostId } from "../../cdd-engine/src/env/process/host.ts";
import { CLI_COMMANDS } from "../../cdd-engine/src/surface/commands/declare.ts";
import { EXPECTED } from "./helpers.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..", "..", "..");

const POSITIONING_SENTENCE =
  "A cdd-first methodology: continuously-discovered development as the core discipline, AI coding skills as the distribution vehicle.";

const PHILOSOPHY_HEADING = "## The cdd philosophy";
const FLOW_HEADING = "## The flow";

// The P4.1-era behavior section headings — the root README's behavior layer must carry every
// one in this order. The cdd philosophy and five-stage flow live in the kairos README; the
// root README is the repository surface (what this is → onboarding → build → docs →
// contributing → license), with the plugin table carried inside onboarding.
const ROOT_BEHAVIOR_HEADINGS = [
  "What this is",
  "Get started",
  "How it is built",
  "Documentation",
  "Contributing",
  "License",
];

// The engine's top-level CLI surface — DERIVED from the engine's own declaration rows
// (`surface/commands/declare.ts`'s `CLI_COMMANDS`) instead of hand-copied. The declaration is the single
// source, so every consumer surface (the engine README CLI table, the kairos README surface
// sentence, the `CLAUDE.md` engine line) is judged against it — order included.
const CDD_SUBCOMMANDS: readonly string[] = CLI_COMMANDS.map((command) => command.name);

const read = (rel: string) => {
  return readFileSync(path.join(REPO, rel), "utf8");
};

/** Top-level `## ` headings in document order — the sync statement's "top-level sections
 *  correspond one by one" contract; `###`, the language row and the badge block are not
 *  sections. */
const headingsOf = (md: string) => {
  return md
    .split("\n")
    .filter((l) => /^## /.test(l))
    .map((l) => l.replace(/^## /, ""));
};

/** A section's text from its heading up to the next top-level heading (or EOF). */
const sectionOf = (md: string, heading: string) => {
  const start = md.indexOf(heading);
  expect(start !== -1, `heading not found: ${heading}`).toBeTruthy();
  const next = md.indexOf("\n## ", start + 1);
  return md.slice(start, next === -1 ? undefined : next);
};

test("root README: positioning sentence present without the word harness", () => {
  const md = read("README.md");
  expect(
    md.includes(POSITIONING_SENTENCE),
    "positioning sentence missing from README.md",
  ).toBeTruthy();
  expect(
    !/\bharness\b/i.test(POSITIONING_SENTENCE),
    "positioning sentence must not carry the word harness",
  ).toBeTruthy();
  expect(POSITIONING_SENTENCE).toMatch(/continuously-discovered development/);
  expect(POSITIONING_SENTENCE).toMatch(/AI coding skills/);
});

test("root README: positioning leads the behavior layer", () => {
  const md = read("README.md");
  const pos = md.indexOf(POSITIONING_SENTENCE);
  const behavior = md.indexOf("## What this is");
  expect(pos !== -1, "positioning sentence missing").toBeTruthy();
  expect(behavior !== -1, "behavior layer heading (## What this is) missing").toBeTruthy();
  expect(pos < behavior, "positioning sentence must precede the behavior layer").toBeTruthy();
});

test("kairos README: the cdd philosophy walkthrough carries the four anchors", () => {
  const md = read("packages/kairos/README.md");
  const section = sectionOf(md, PHILOSOPHY_HEADING);
  // anchor 1 — what cdd is (the discipline is defined here)
  expect(section, "cdd token missing").toMatch(/cdd/);
  expect(section, "cdd definition anchor missing").toMatch(/continuously-discovered development/i);
  // anchor 2 — design motivation
  expect(section, "design-motivation anchor missing").toMatch(/[Ww]hy/);
  expect(section, "design wording missing").toMatch(/design/i);
  // anchor 3 — the three-mode chain (implement → review → fix)
  expect(section, "implement anchor missing").toMatch(/implement/i);
  expect(section, "review anchor missing").toMatch(/review/i);
  expect(section, "fix anchor missing").toMatch(/\bfix\b/i);
  expect(section, "mode-chain anchor missing").toMatch(/chain/i);
  // anchor 4 — convergence discipline (Review Convergence + convergence vocabulary)
  expect(section, "Review Convergence anchor missing").toMatch(/Review Convergence/);
  expect(section, "convergence discipline anchor missing").toMatch(/convergence/i);
});

test("root README: all P4.1 behavior sections carried in order", () => {
  const md = read("README.md");
  const start = md.indexOf("## What this is");
  expect(start !== -1, "What this is heading must exist before the behavior check").toBeTruthy();
  const body = md.slice(start);
  let prev = 0;
  for (const heading of ROOT_BEHAVIOR_HEADINGS) {
    const idx = body.indexOf(`## ${heading}`);
    expect(
      idx !== -1 && idx >= prev,
      `behavior section "## ${heading}" missing or out of order after the philosophy layer`,
    ).toBeTruthy();
    prev = idx;
  }
});

test("CLAUDE.md: positioning sentence + surviving single-source wording", () => {
  const md = read("CLAUDE.md");
  expect(
    md.includes(POSITIONING_SENTENCE),
    "positioning sentence missing from CLAUDE.md",
  ).toBeTruthy();
  // CLAUDE.md carries no cdd CLI narrative of its own: the engine line (repository layout) holds
  // the command enumeration, and nothing else — the consumer-facing CLI reference stays in the
  // README family, gated below. This line's enumeration ORDER must therefore agree with
  // `CLI_COMMANDS`; the roster is stated as its members, never as a count, so adding a command
  // forces no second edit here.
  expect(md, "Package-as-source wording must remain").toMatch(/Package-as-source/);
  expect(md, "single-source wording must remain").toMatch(/single source/i);
  // The two layout rows that name the engine package — the bullet in the package index and the
  // row of the layout table — each enumerate the CLI surface; the changeset-obligation sentence
  // further down names the same path without listing a command, so the filter anchors on the
  // layout row heads (`-` / `|`) rather than on the path alone.
  const engineLines = md
    .split("\n")
    .filter((line) => /^(?:-|\|)\s*`packages\/cdd-engine\/`/.test(line));
  expect(
    engineLines.length,
    "CLAUDE.md must keep both cdd-engine layout rows (the package index bullet and the layout table row)",
  ).toBe(2);
  for (const line of engineLines) {
    expect(
      line,
      `CLAUDE.md engine line must enumerate the CLI surface in CLI_COMMANDS order (${CDD_SUBCOMMANDS.join(" / ")})`,
    ).toContain(CDD_SUBCOMMANDS.join(" / "));
  }
});

test("kairos README: cdd philosophy and flow present", () => {
  const md = read("packages/kairos/README.md");
  expect(md, "kairos cdd philosophy section missing").toMatch(/^## The cdd philosophy$/m);
  const section = sectionOf(md, PHILOSOPHY_HEADING);
  expect(section, "cdd anchor missing in kairos philosophy").toMatch(/cdd/i);
  expect(section, "mode-chain/engine anchor missing in kairos philosophy").toMatch(
    /implement|review|fix/,
  );
  expect(md, "kairos flow section missing").toMatch(/^## The flow$/m);
  const flow = sectionOf(md, FLOW_HEADING);
  expect(flow, "flow anchor missing in kairos README").toMatch(/cdd-design/);
});

test("zh mirror set: exactly the root + three package mirrors, zero others", () => {
  const found: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (entry.name.endsWith(".zh-CN.md")) found.push(path.relative(REPO, p));
    }
  };
  walk(REPO);
  found.sort();
  expect(
    found,
    `zh-CN mirror set drifted from the root + three-package four: ${found.join(", ")}`,
  ).toEqual([
    "README.zh-CN.md",
    "packages/cdd-engine/README.zh-CN.md",
    "packages/kairos/README.zh-CN.md",
    "packages/lexis/README.zh-CN.md",
  ]);
});

const MIRROR_PAIRS = [
  ["README.md", "README.zh-CN.md"],
  ["packages/kairos/README.md", "packages/kairos/README.zh-CN.md"],
  ["packages/lexis/README.md", "packages/lexis/README.zh-CN.md"],
  ["packages/cdd-engine/README.md", "packages/cdd-engine/README.zh-CN.md"],
];

// The pinned, ordered top-level zh heading sequence per mirror — the mechanical meat of the
// mirror sync declaration's "each section corresponds one by one by position" claim. A zh
// rename, reorder, or mistranslation into the wrong slot fails the deep-equal below; derive
// new sequences only when a legit README rewrite renames the mirrored section (EN + zh
// together).
const ZH_HEADING_SEQUENCES: Record<string, string[]> = {
  "README.zh-CN.md": ["这是什么", "快速上手", "架构与实现", "文档", "参与贡献", "许可"],
  "packages/kairos/README.zh-CN.md": [
    "cdd 理念导览",
    "流程",
    "技能",
    "安装",
    "快速开始",
    "CDD 引擎 CLI",
    "与上游插件共存",
    "许可",
  ],
  "packages/cdd-engine/README.zh-CN.md": ["包定位", "安装", "CLI", "迁移", "开发说明", "许可"],
  "packages/lexis/README.zh-CN.md": ["这是什么", "技能", "安装", "许可"],
};

for (const [en, zh] of MIRROR_PAIRS) {
  test(`zh mirror sync: ${zh} keeps positional heading parity with ${en}`, () => {
    const enMd = read(en);
    const zhMd = read(zh);
    expect(zhMd, `language switch row missing in ${zh}`).toMatch(/\[中文\]/);
    expect(zhMd, `mirror sync declaration missing in ${zh}`).toMatch(/Mirror 同步声明/);
    const enHeadings = headingsOf(enMd);
    const zhHeadings = headingsOf(zhMd);
    expect(
      zhHeadings.length,
      `top-level section count drifted between ${en} (${enHeadings.length}) and ${zh} (${zhHeadings.length})`,
    ).toBe(enHeadings.length);
    expect(
      zhHeadings,
      `zh top-level heading sequence (:${zh} drifted from the pinned expectation)`,
    ).toEqual(ZH_HEADING_SEQUENCES[zh]);
  });
}

test("P4.1 behavior: kairos README installation table carries no hand-written version (single source: manifest + npm)", () => {
  const md = read("packages/kairos/README.md");
  const table = sectionOf(md, "## Installation");
  const row = table.match(/^\|\s*kairos\s*\|/m);
  expect(row, "kairos installation table row missing in packages/kairos/README.md").toBeTruthy();
  // Zero hand-written versions (P4.2 "release with no hand-pinned versions"): the install table
  // must not carry a \d+.\d+.\d+ pin — version single source = package.json -> marketplace
  // manifest -> npm (version-sync keeps the machine surface consistent)
  expect(table, "kairos installation table must not hand-pin a version").not.toMatch(
    /\|\s*\d+\.\d+\.\d+\s*\|/,
  );
});

test("P4.1 behavior: kairos README skill inventory equals the shipped skills (dir × SKILL.md name double-pin)", () => {
  const skillsDir = path.join(REPO, "packages/kairos/skills");
  const dirs = readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && statSync(path.join(skillsDir, e.name, "SKILL.md")).isFile())
    .map((e) => e.name)
    .sort();
  // Double-pin ① — every directory name must equal its SKILL.md front-matter `name:` (the G1
  // single-identity rule restated as a machine check); every shipped skill is in the
  // `cdd-*` family.
  const names = dirs.map((d) => {
    const md = readFileSync(path.join(REPO, "packages/kairos/skills", d, "SKILL.md"), "utf8");
    const picked = md.match(/^name:\s*(.+)$/m);
    expect(picked, `SKILL.md in ${d} missing a name: front-matter field`).toBeTruthy();
    return picked![1].trim();
  });
  expect(dirs.length, "the directory scan must equal the roster's membership").toBe(EXPECTED);
  expect(dirs, "skill directory name must equal its SKILL.md front-matter name:").toEqual(names);
  for (const n of names) {
    expect(n, `every shipped skill must be a cdd-* family name: ${n}`).toMatch(/^cdd-/);
  }
  // Double-pin ② — the README claim table must equal the directory scan.
  const md = read("packages/kairos/README.md");
  const table = md.slice(md.indexOf("## Skills"), md.indexOf("## Installation"));
  expect(md.includes("## Skills"), "kairos README Skills section missing").toBeTruthy();
  const rows = [...table.matchAll(/^\|\s*`([a-z-]+)`\s*\|/gm)].map((m) => m[1]).sort();
  expect(rows.length, "the README skill table must equal the roster's membership").toBe(EXPECTED);
  expect(rows, "README skill table rows drift from the shipped skills").toEqual(dirs);
});

// The shipped skill count is DERIVED, never typed — both `toBe` arguments above read
// `helpers.ts#EXPECTED`, the roster's cardinality. A value comparison cannot see this: once
// the directory scan and a literal agree, the literal passes every value arm while the count
// silently stopped tracking the roster. So this arm reads the source shape instead.
test("the shipped skill count is read from the roster, never typed (the source-shape arm)", () => {
  const source = readFileSync(fileURLToPath(import.meta.url), "utf8");
  const args = [...source.matchAll(/expect\((?:dirs|rows)\.length,[^)]*\)\.toBe\(([^)]+)\)/g)].map(
    (match) => match[1]?.trim() ?? "",
  );
  expect(args.length, "the two shipped-count assertions were not both found in this file").toBe(2);
  for (const arg of args) {
    expect(arg, `a shipped-count assertion is typed, not derived: ${arg}`).toBe("EXPECTED");
  }
});

// The P20 CLI-surface gates — three surfaces, both languages. Each is driven by a table of
// files (the same "one criterion, both mirrors" shape as BOARD_USAGE_PINS below), so a change
// made only in the EN source while its zh mirror keeps teaching the old surface fails.
const ENGINE_README_CLI_TABLES = [
  "packages/cdd-engine/README.md",
  "packages/cdd-engine/README.zh-CN.md",
];

/** The `## CLI` section's subcommand column, in document order. The row SET alone would stay
 *  green when a row is inserted at the wrong position or when the two language tables disagree
 *  on order — the extracted SEQUENCE is what the gates compare. Scoped to the section's FIRST
 *  table: the prose subsections below it (`### Review criteria`) carry tables of their own, and
 *  a documentation row whose first cell is a bare token must never read as a subcommand row. */
const cliTableCommands = (rel: string): readonly string[] => {
  const lines = sectionOf(read(rel), "## CLI").split("\n");
  const start = lines.findIndex((line) => line.startsWith("|"));
  const stop = lines.findIndex((line, index) => index > start && !line.startsWith("|"));
  const table = lines.slice(start, stop === -1 ? undefined : stop).join("\n");
  return [...table.matchAll(/^\|\s*`([a-z-]+)`\s*\|/gm)].map((row) => row[1]!);
};

for (const rel of ENGINE_README_CLI_TABLES) {
  test(`P20 CLI surface: ${rel} lists every subcommand in CLI_COMMANDS order`, () => {
    expect(
      cliTableCommands(rel),
      `${rel}: the ## CLI table rows must equal the CLI_COMMANDS declaration, in order`,
    ).toEqual(CDD_SUBCOMMANDS);
  });
}

// The group-row loop above would stay green if a `spec` / `plan` row kept a positional-slug
// board form (the row is still named for its group), so the board argument form is pinned
// positively on both cdd-engine READMEs: each group row documents `cdd <group> board <path>`,
// the path the engine's board leaf declares, and neither README resurfaces a retired board
// command spelling.
const BOARD_USAGE_PINS: Record<string, { usage: readonly RegExp[]; retired: RegExp }> = {
  "packages/cdd-engine/README.md": {
    usage: [
      /^\|\s*`spec`\s*\|[^\n]*`cdd spec board <path>`[^\n]*\|\s*$/m,
      /^\|\s*`plan`\s*\|[^\n]*`cdd plan board <path>`[^\n]*\|\s*$/m,
    ],
    retired: /cdd (?:inspect )?(?:board|check)\b|cdd (?:spec|plan|decision) (?:board|check) <slug>/,
  },
  "packages/cdd-engine/README.zh-CN.md": {
    usage: [
      /^\|\s*`spec`\s*\|[^\n]*`cdd spec board <path>`[^\n]*\|\s*$/m,
      /^\|\s*`plan`\s*\|[^\n]*`cdd plan board <path>`[^\n]*\|\s*$/m,
    ],
    retired: /cdd (?:inspect )?(?:board|check)\b|cdd (?:spec|plan|decision) (?:board|check) <slug>/,
  },
};

for (const [rel, pin] of Object.entries(BOARD_USAGE_PINS)) {
  test(`P15 board usage: ${rel} documents the group board entry form`, () => {
    const cli = sectionOf(read(rel), "## CLI");
    for (const usage of pin.usage) {
      expect(
        cli,
        `${rel} spec / plan rows must document the group board form (\`cdd spec board <path>\` / \`cdd plan board <path>\`)`,
      ).toMatch(usage);
    }
    expect(cli, `${rel} must not resurface the retired board command forms`).not.toMatch(
      pin.retired,
    );
  });
}

// P15 identity flip — the two cdd-engine READMEs (EN source + zh mirror, same judgment, the
// per-language patterns below) must carry the consumer migration note. The flip is a major
// breaking change with zero dual-read, and it moves the per-run workspace key: `.kairos/cdd/`
// directories are keyed by the document's declared `slug:`, so a directory left under a
// retired file-name-derived key is not reused and the consumer may delete it by hand. The
// claim is only honest if a consumer reading either language learns all of it — the note is
// pinned section-scoped, so a heading rename or a dropped bullet fails here.
const MIGRATION_NOTES: Record<
  string,
  { heading: string; notReused: RegExp; deleteByHand: RegExp }
> = {
  "packages/cdd-engine/README.md": {
    heading: "## Migration",
    notReused: /not reused/i,
    deleteByHand: /delete it by hand/i,
  },
  "packages/cdd-engine/README.zh-CN.md": {
    heading: "## 迁移",
    notReused: /不复用/,
    deleteByHand: /手动删除/,
  },
};

for (const [rel, pin] of Object.entries(MIGRATION_NOTES)) {
  test(`P15 migration note: ${rel} documents the breaking identity flip for consumers`, () => {
    const section = sectionOf(read(rel), pin.heading);
    expect(section, `${rel} migration note must name the per-run workspace root`).toMatch(
      /\.kairos\/cdd\//,
    );
    expect(section, `${rel} migration note must mark the change major breaking`).toMatch(
      /major breaking/,
    );
    expect(section, `${rel} migration note must retire the file-name-derived identity`).toMatch(
      /file-name-derived|按文件名推演/,
    );
    expect(
      section,
      `${rel} migration note must state a stale workspace directory is not reused`,
    ).toMatch(pin.notReused);
    expect(
      section,
      `${rel} migration note must tell the consumer the stale directory is deletable by hand`,
    ).toMatch(pin.deleteByHand);
  });
}

// The `### Fix dispositions` contract is a consumer-facing instruction too: a fix round's table
// pairs each requested finding by its one-based ordinal in the requesting carrier or by its
// summary text, and a key two findings resolve to covers neither. The sentence is pinned PAIRED
// per language — the ordinal half and the summary half carry their own assertion, so dropping
// either form fails here, and so does the shared-key refusal (the engine refuses such a round
// and names the pair).
const FIX_DISPOSITION_KEYS: Record<
  string,
  { heading: string; ordinal: RegExp; summary: RegExp; shared: RegExp }
> = {
  "packages/cdd-engine/README.md": {
    heading: "### Fix dispositions",
    ordinal: /one-based ordinal in the requesting carrier/,
    summary: /`summary` text verbatim/,
    shared: /two findings resolve to the same key/,
  },
  "packages/cdd-engine/README.zh-CN.md": {
    heading: "### fix 的逐条处置",
    ordinal: /一基序号/,
    summary: /`summary` 原文/,
    shared: /两条 finding 解到同一行/,
  },
};

for (const [rel, pin] of Object.entries(FIX_DISPOSITION_KEYS)) {
  test(`dispositions contract: ${rel} names both pairing keys and the shared-key refusal`, () => {
    const section = sectionOf(read(rel), pin.heading);
    expect(
      section,
      `${rel}: the ordinal key form (one-based position in the requesting carrier) must be named`,
    ).toMatch(pin.ordinal);
    expect(
      section,
      `${rel}: the summary key form must be named as the second legal spelling`,
    ).toMatch(pin.summary);
    expect(
      section,
      `${rel}: a key two findings resolve to must be documented as a refusal that names the pair`,
    ).toMatch(pin.shared);
  });
}

// The rulings-sidecar migration is a consumer-facing instruction like the identity flip above:
// a sidecar written under a retired spelling belongs to no artifact kind, so nothing stops the
// round — the file lands as one unattributed observation and the fix dispatch prints
// `INPUT_RULINGS: none`, which means an unrenamed sidecar is never read again. The pin is
// two-part and section-scoped per language — (a) the one-time rename command that moves BOTH
// retired spellings (`<line>-<op>-<n>.rulings.json`, and the
// `<line>-<op>-<n>.c<N>.rulings.json` the release before this one rendered) onto the prose name
// `<line>-<op>-<n>.c<N>.rulings.md`, (b) the sentence that the rename must be re-judged (the
// engine now compares the prose against nothing, so only the orchestrator can say whether it
// still holds). A migration section that keeps the identity-flip bullets while dropping the
// rename instruction fails here. The command must also be non-clobbering: the retired and the
// renamed spelling of one round can sit side by side, and an unguarded rename would overwrite
// the sidecar already on the rendered path.
const RULING_SIDECAR_MIGRATION: Record<string, { heading: string; rejudge: RegExp }> = {
  "packages/cdd-engine/README.md": {
    heading: "## Migration",
    rejudge: /re-judge after the rename/i,
  },
  "packages/cdd-engine/README.zh-CN.md": {
    heading: "## 迁移",
    rejudge: /改名后必须复判/,
  },
};

for (const [rel, pin] of Object.entries(RULING_SIDECAR_MIGRATION)) {
  test(`P47 ruling sidecar migration: ${rel} documents the one-time rename command`, () => {
    const section = sectionOf(read(rel), pin.heading);
    expect(
      section,
      `${rel} migration section must name the retired sidecar spelling \`<line>-<op>-<n>.rulings.json\``,
    ).toMatch(/<line>-<op>-<n>\.rulings\.json/);
    expect(
      section,
      `${rel} migration section must name the previous release's form \`<line>-<op>-<n>.c<N>.rulings.json\``,
    ).toMatch(/<line>-<op>-<n>\.c<N>\.rulings\.json/);
    expect(
      section,
      `${rel} migration section must name the prose target \`<line>-<op>-<n>.c<N>.rulings.md\``,
    ).toMatch(/<line>-<op>-<n>\.c<N>\.rulings\.md/);
    expect(section, `${rel} migration section must carry a runnable rename command`).toMatch(
      /mv -n "\$side"/,
    );
  });

  test(`P47 ruling sidecar migration: ${rel} says the rename must be re-judged`, () => {
    const section = sectionOf(read(rel), pin.heading);
    expect(
      section,
      `${rel} migration section must state that the rename is followed by a re-judgment`,
    ).toMatch(pin.rejudge);
    expect(
      section,
      `${rel} migration section must name the face an unrenamed sidecar really lands on`,
    ).toMatch(/INPUT_RULINGS: none/);
    expect(section, `${rel} migration section must retire the old pre-dispatch stop`).not.toMatch(
      /CDD_BLOCKED: artifact-identity/,
    );
  });
}

// The documented rename command must not depend on the reader's shell, so the pin above is not
// enough: this arm RUNS the fence over the three roles the command has to tell apart — a retired
// spelling with no tag and no final carrier (left alone), one with a final carrier beside it
// (renamed onto that carrier's cycle), the previous engine's own tagged spelling (renamed onto its
// own tag), and the final carriers themselves (never moved). `bash` and `sh` leave an unmatched
// glob as a literal, but `zsh` — macOS's default — aborts the enclosing loop on one, so a glob
// form renames nothing past the first round without a carrier while printing one line that
// scrolls away. A second run over the same tree proves the non-clobbering guard: the sidecar
// already sitting on the rendered path keeps its bytes. Shells absent on this host are skipped;
// `bash` and `sh` ship everywhere the suite runs.
//
// A second tree feeds the one input the first tree never reaches: the carrier scan's
// `! -name '*.rulings.json'` clause. That clause is the only thing between an untagged retired
// sidecar and the tagged spelling sitting beside it — the two are siblings in one directory, and
// without the exclusion the scan reads its own kind back as a final carrier and moves the sidecar
// onto `<line>-<op>-<n>.c<N>.rulings.rulings.md`, a name belonging to no kind at all. The first
// tree cannot show this: there the tagged spelling renames successfully, so it never sits on disk
// beside an untagged one. Only the tree where the no-clobber guard already skipped the tagged
// spelling puts both on disk at once.
const RENAME_SHELLS: readonly string[] = ["bash", "zsh", "sh"];

const renameCommandOf = (rel: string) => {
  const section = sectionOf(read(rel), RULING_SIDECAR_MIGRATION[rel].heading);
  const fenced = /```sh\n([\s\S]*?)```/.exec(section);
  expect(fenced, `${rel}: the migration section carries no \`\`\`sh fence`).not.toBeNull();
  return fenced === null ? "" : fenced[1];
};

type RenameFixture = ReadonlyArray<readonly [string, string]>;

const RENAME_FIXTURE: RenameFixture = [
  ["plan-review-1.rulings.json", "no carrier beside it\n"],
  ["spec-review-1.rulings.json", "first bytes\n"],
  ["spec-review-1.c1.json", "carrier\n"],
  ["plan-review-3.c2.rulings.json", "tagged bytes\n"],
  ["plan-review-3.c2.json", "carrier\n"],
];

// The tree the first fixture cannot build: the tagged spelling is still on disk next to an
// untagged one, because its prose target already exists and the no-clobber guard skipped it.
const RENAME_CARRIER_SCAN_FIXTURE: RenameFixture = [
  ["spec-review-1.c1.rulings.md", "already renamed\n"],
  ["spec-review-1.c1.rulings.json", "tagged bytes\n"],
  ["spec-review-1.rulings.json", "stale bytes\n"],
];

const renameTree = (fixture: RenameFixture) => {
  const root = mkdtempSync(path.join(tmpdir(), "cdd-rename-"));
  const dir = path.join(root, ".kairos", "cdd", "p9");
  mkdirSync(dir, { recursive: true });
  for (const [name, body] of fixture) writeFileSync(path.join(dir, name), body);
  return { root, dir };
};

const runRename = (shell: string, root: string, command: string) => {
  const script = path.join(root, "rename.sh");
  writeFileSync(script, command);
  return spawnSync(shell, [script], { cwd: root, encoding: "utf8" });
};

for (const rel of Object.keys(RULING_SIDECAR_MIGRATION)) {
  for (const shell of RENAME_SHELLS) {
    test(`P47 ruling sidecar migration: the documented rename command runs under ${shell} (${rel})`, () => {
      if (spawnSync(shell, ["-c", "true"]).error !== undefined) return; // shell not on this host
      const { root, dir } = renameTree(RENAME_FIXTURE);
      try {
        const command = renameCommandOf(rel);
        const first = runRename(shell, root, command);
        expect(first.status, `${shell} exited non-zero: ${first.stderr}`).toBe(0);
        expect(readdirSync(dir).sort()).toEqual([
          // the carrierless round is left for its orchestrator to place by hand
          "plan-review-1.rulings.json",
          "plan-review-3.c2.json",
          "plan-review-3.c2.rulings.md",
          "spec-review-1.c1.json",
          "spec-review-1.c1.rulings.md",
        ]);
        // a second round's sidecar lands on a name already taken: it must not clobber it
        writeFileSync(path.join(dir, "spec-review-1.rulings.json"), "second bytes\n");
        const second = runRename(shell, root, command);
        expect(second.status, `${shell} exited non-zero: ${second.stderr}`).toBe(0);
        expect(readFileSync(path.join(dir, "spec-review-1.c1.rulings.md"), "utf8")).toBe(
          "first bytes\n",
        );
        expect(existsSync(path.join(dir, "spec-review-1.rulings.json"))).toBe(true);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    });
  }
}

// The carrier scan must not read a retired sidecar back as a final carrier. Same fence, same
// shells — only the input differs: a tagged spelling the no-clobber guard already skipped, sitting
// beside an untagged one. Deleting `! -name '*.rulings.json'` makes every arm below move the
// untagged sidecar onto an unattributable name.
for (const rel of Object.keys(RULING_SIDECAR_MIGRATION)) {
  for (const shell of RENAME_SHELLS) {
    test(`P47 ruling sidecar migration: the carrier scan skips retired sidecars under ${shell} (${rel})`, () => {
      if (spawnSync(shell, ["-c", "true"]).error !== undefined) return; // shell not on this host
      const { root, dir } = renameTree(RENAME_CARRIER_SCAN_FIXTURE);
      try {
        const run = runRename(shell, root, renameCommandOf(rel));
        expect(run.status, `${shell} exited non-zero: ${run.stderr}`).toBe(0);
        expect(readdirSync(dir).sort()).toEqual([
          // the tagged spelling the no-clobber guard skipped, still under its retired name
          "spec-review-1.c1.rulings.json",
          // the prose target that guard was protecting, byte-identical
          "spec-review-1.c1.rulings.md",
          // the untagged sidecar: no final carrier beside it once its own kind is excluded
          "spec-review-1.rulings.json",
        ]);
        expect(readFileSync(path.join(dir, "spec-review-1.c1.rulings.md"), "utf8")).toBe(
          "already renamed\n",
        );
        expect(existsSync(path.join(dir, "spec-review-1.rulings.json"))).toBe(true);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    });
  }
}

// The kairos README surface sentence is its own consumer-facing surface, independent of the
// engine README CLI table: it names the runner and the full command enumeration inline.
const KAIROS_README_SURFACES: Record<string, string> = {
  "packages/kairos/README.md": "## CDD engine CLI",
  "packages/kairos/README.zh-CN.md": "## CDD 引擎 CLI",
};

for (const [rel, heading] of Object.entries(KAIROS_README_SURFACES)) {
  test(`P4.1 behavior: ${rel} names the full CLI surface (the group schema commands included)`, () => {
    const cli = sectionOf(read(rel), heading);
    const surface = CDD_SUBCOMMANDS.join(" / ");
    expect(cli, `${rel}: must name the full CLI surface (${surface})`).toContain(surface);
    for (const group of ["spec", "plan", "decision"]) {
      expect(cli, `${rel}: must mention cdd ${group} schema`).toContain(`cdd ${group} schema`);
    }
  });
}

test("P4.1 behavior: harness claims stay at the verified pair (claude + pi)", () => {
  const root = read("README.md");
  expect(
    root,
    "root README must keep the neutral multi-harness claim with the verified pair",
  ).toMatch(
    /consumable across multiple AI coding harnesses \(verified on \*\*Claude Code\*\* and \*\*Pi\*\*\)/,
  );
  expect(root, "unverified harness claims leaked back into README.md").not.toMatch(
    /8 harnesses|Trae|Vibe|Kiro|OpenCode/,
  );
  // The pair-wordings ride the claim surface on all four README claim files (root EN/zh +
  // kairos EN/zh) — a triple-form regression anywhere fails; the foreign-claim ban holds.
  expect(
    read("README.zh-CN.md"),
    "root zh mirror must carry the verified pair claim wording",
  ).toMatch(/已在 \*\*Claude Code\*\* 与 \*\*Pi\*\* 上验证/);
  expect(
    read("packages/kairos/README.md"),
    "kairos README must carry the verified pair claim",
  ).toMatch(/\(verified on \*\*Claude Code\*\* and \*\*Pi\*\*\)/);
  expect(
    read("packages/kairos/README.zh-CN.md"),
    "kairos zh mirror must carry the verified pair claim wording",
  ).toMatch(/已在 \*\*Claude Code\*\* 与 \*\*Pi\*\* 上验证/);
  const eng = read("packages/cdd-engine/README.md");
  expect(eng, "cdd-engine README harness wording missing").toMatch(/harness registry|harness/);
});

// ---------------------------------------------------------------------------
// P4 nominal-table + residue pins — the README claim surfaces (root EN/zh + kairos EN/zh)
// ---------------------------------------------------------------------------

const CLAIM_SURFACES = [
  "README.md",
  "README.zh-CN.md",
  "packages/kairos/README.md",
  "packages/kairos/README.zh-CN.md",
];

// The retired kairos skill identities (T1 — renamed to the cdd-* family under package/kairos).
// The pin is structural: the claim surfaces may reference kairos skills only by their current
// cdd-* names. Upstream import lexemes (`/superpowers:*`, `/mattpocock-skills:*`) stay legal
// verbatim (G2 precision rule — no word-level ban; `brainstorming` AS an upstream skill name is
// legal, only a kairos-face identity claim is pinned here).
const OLD_KAIROS_SKILL_NAMES = [
  "brainstorming",
  "cli-driven-development",
  "finishing",
  "report-issues",
  "writing-overall-spec",
  "writing-phase-spec",
  "writing-plans",
  "writing-single-spec",
];

// The kairos README nominal mapping table (## CDD engine CLI) — the per-file section heading
// differs between the EN source and its zh mirror.
const NOMINAL_SECTION_HEADING: Record<string, string> = {
  "packages/kairos/README.md": "## CDD engine CLI",
  "packages/kairos/README.zh-CN.md": "## CDD 引擎 CLI",
};

/** The data-derived nominal table row for one harness id (display form): identifier + CLI binary
 *  + host marker from the harness contract (row id + cli + detect — C8: the unique harness-data
 *  source), ship status from the same contract row — the nominal table has no cursor row;
 *  `cursor-agent` survives on these surfaces only as the residue case's banned token. */
/** One row of the canonical harness contract (the typed host plane, env/process/host.ts) —
 *  the nominal-table derivation source (id + cli + detect + ship). */
interface HarnessContractRow {
  cli?: unknown;
  detect?: { env?: string; value?: string };
  ship?: unknown;
}

const nominalRow = (contract: Record<string, HarnessContractRow>, id: string) => {
  const row = contract[id];
  expect(row, `harness contract row missing for harness ${id}`).toBeTruthy();
  expect(row.detect, `harness contract row missing detect for harness ${id}`).toBeTruthy();
  expect(row.ship, `harness contract row missing ship for harness ${id}`).toBeTruthy();
  const detect = row.detect!;
  return {
    id,
    cli: row.cli,
    marker: detect.value != null ? `${detect.env}=${detect.value}` : detect.env,
    ship: row.ship,
  };
};

/** Parse a nominal-table data row (backticked cli + marker cells stripped) into the derived shape;
 *  rows without a backticked second cell (header / separator) return null. */
const parseNominalRow = (line: string) => {
  const cells = line
    .split("|")
    .map((c) => c.trim())
    .filter(Boolean);
  if (cells.length !== 4 || !cells[1].startsWith("`")) return null;
  return {
    id: cells[0],
    cli: cells[1].replace(/`/g, ""),
    marker: cells[2].replace(/`/g, ""),
    ship: cells[3],
  };
};

test("nominal mapping table == the harness contract (row id/cli/detect + ship) data derivation", () => {
  const contract = HOSTS as unknown as Record<string, HarnessContractRow>;
  const ids = Object.keys(contract).filter((k): k is HostId => k === "claude" || k === "pi");
  const expected = ids.map((id) => nominalRow(contract, id));
  for (const rel of Object.keys(NOMINAL_SECTION_HEADING)) {
    const md = read(rel);
    const section = sectionOf(md, NOMINAL_SECTION_HEADING[rel]);
    const rows = section
      .split("\n")
      .map(parseNominalRow)
      .filter((r) => r !== null);
    expect(
      rows,
      `${rel} nominal table must equal the lexicon + registry derivation (zero hand-written duplicates)`,
    ).toEqual(expected);
  }
});

test("zero cursor residue on the README claim surfaces (case-insensitive)", () => {
  // The banned token is `cursor-agent` — matched case-insensitively, so the retired
  // `Cursor Agent` spelling cannot slip back onto a claim surface either.
  for (const rel of CLAIM_SURFACES) {
    const md = read(rel);
    md.split("\n").forEach((line, i) => {
      expect(
        line.toLowerCase().includes("cursor"),
        `${rel}:${i + 1} unverified cursor claim on the claim surface`,
      ).toBe(false);
    });
  }
});

test("zero old-name skill identity residue on the README claim surfaces (upstream import lexemes exempt)", () => {
  for (const rel of CLAIM_SURFACES) {
    const text = read(rel);
    // (a) every kairos-qualified skill reference must be a current cdd-* name
    for (const m of text.matchAll(/\/kairos:([a-z][\w-]*)/g)) {
      expect(
        m[1],
        `${rel}: kairos-qualified skill reference must be a current cdd-* name (got "${m[1]}")`,
      ).toMatch(/^cdd-/);
    }
    // (b) bare invocable skill references (quick-start style) must be current cdd-* names;
    //     `/skill:<bare-name>` (pi flat-namespace form) and upstream lexemes are exempt
    for (const m of text.matchAll(/^\s*\/(?!skill:)([a-z][\w-]*)\s*$/gm)) {
      expect(
        m[1],
        `${rel}: bare invocable skill reference must be a current cdd-* name (got "${m[1]}")`,
      ).toMatch(/^cdd-/);
    }
    // (c) the retired identities must not resurface under the current or the retired namespace
    expect(
      text,
      `${rel}: retired skill identity referenced under the kairos/osuperpowers namespace`,
    ).not.toMatch(new RegExp(`(?:kairos|osuperpowers):(${OLD_KAIROS_SKILL_NAMES.join("|")})\\b`));
  }
});

test("zero osuperpowers residue on the README family (namespace retired with the rename)", () => {
  for (const rel of [
    ...CLAIM_SURFACES,
    "packages/cdd-engine/README.md",
    "packages/cdd-engine/README.zh-CN.md",
  ]) {
    expect(
      read(rel),
      `${rel} must carry zero osuperpowers tokens (plugin namespace retired → kairos)`,
    ).not.toMatch(/osuperpowers/);
  }
});

// ---------------------------------------------------------------------------
// The BARE skill identity — the retired seat's name, spelled without a prefix
// ---------------------------------------------------------------------------
//
// A bare name is the one spelling no other arm reads: the diagram retired-spelling table
// holds count wording, the diagram `copy` leg only proves a declaration appeared, and the
// prefixed-identity pin above reads only `/kairos:` and `/skill:` forms. So a seat that
// changed hands on the bare face needs its own pin, on both faces it lands on.

/** The retired seat — the session-report skill whose command this release retires. The
 *  citation is the only occurrence this suite may carry, and the tree scan below excludes
 *  this file for exactly that reason: a citation is not a hit. */
const RETIRED_SKILL_NAME = "cdd-report";

/** The seat that replaced it — the document review procedure every dispatch row of a
 *  document face resolves to. */
const DOCS_REVIEW_SKILL = "cdd-docs-review";

/** The prose faces that name the roster: the agent guide, the two root README languages and
 *  the two kairos README languages. Each must name the current seat and no other. */
const SKILL_ROSTER_SURFACES = [
  "AGENTS.md",
  "README.md",
  "README.zh-CN.md",
  "packages/kairos/README.md",
  "packages/kairos/README.zh-CN.md",
] as const;

/** The two trees where the retired name must not survive at all — comments included, because
 *  a name's retirement is not a prose-only fact. */
const RETIRED_NAME_TREES = ["packages/cdd-engine/src", "packages/kairos/tests"] as const;

/** The file suffixes a name can live in — sources, shipped prose and data alike. */
const TEXT_SUFFIXES = [".ts", ".md", ".json", ".yml", ".yaml", ".txt"] as const;

/** Every text file under a repo-relative directory, walked in document order; `node_modules`
 *  is skipped because an installed package's bytes are not this repository's names. */
const textFilesUnder = (repoRel: string): string[] => {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules") continue;
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(abs);
      else if (TEXT_SUFFIXES.some((suffix) => entry.name.endsWith(suffix))) out.push(abs);
    }
  };
  walk(path.join(REPO, repoRel));
  return out.sort();
};

test("the roster's prose faces name the document review procedure", () => {
  for (const rel of SKILL_ROSTER_SURFACES) {
    expect(
      read(rel),
      `${rel}: the prose face must name the seat that replaced the retired one`,
    ).toContain(DOCS_REVIEW_SKILL);
  }
});

test("zero retired skill name on the roster's prose faces", () => {
  for (const rel of SKILL_ROSTER_SURFACES) {
    expect(
      read(rel),
      `${rel}: the retired seat's name must not survive on a prose face`,
    ).not.toContain(RETIRED_SKILL_NAME);
  }
});

test("the retired skill name survives nowhere but this pin's own citation", () => {
  // The constant above IS the name being retired, so this file is the one citation the scan
  // expects. Anywhere else the same bytes are a statement that the seat still ships.
  const self = path.relative(REPO, fileURLToPath(import.meta.url));
  const hits = RETIRED_NAME_TREES.flatMap((tree) =>
    textFilesUnder(tree)
      .filter((abs) => readFileSync(abs, "utf8").includes(RETIRED_SKILL_NAME))
      .map((abs) => path.relative(REPO, abs)),
  );
  expect(hits, `the retired skill name survives in: ${hits.join(", ")}`).toEqual([self]);
});
