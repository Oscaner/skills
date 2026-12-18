// packages/cdd-engine/src/__tests__/i18n.guard.test.ts
// The A5 catalog consistency gate, the A5 frozen / translated classification partition, the
// A2 frozen-face byte arm and the A6 packaged-catalog arm.
//
// INVARIANT — the declared data is the only source the gate reads: the en baseline's key set
// is the translation key list (`word-classification.ts#TRANSLATION_KEY_LIST`), every string
// leaf of `WORDS` and every declared renderer literal point is covered by exactly one of the
// two lists, each locale catalog carries the same keys and the same per-key placeholder names,
// and every message parses as ICU. Each leg carries a violating fixture arm so a gate that
// stopped judging cannot stay green.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { IntlMessageFormat } from "intl-messageformat";
import { afterAll, describe, expect, it } from "vitest";
import { Boot } from "../bin.ts";
import type { Translate } from "../docs/index.ts";
import { Clock } from "../env/process/clock.ts";
import { CatalogLoader } from "../locale/index.ts";
import type { CheckedRow } from "../run/gate/preflight.ts";
import type { PruneEntry } from "../run/prune/scan.ts";
import { ARGV_CHANNEL, CLI_COMMANDS } from "../surface/commands/declare.ts";
import { Cli } from "../surface/index.ts";
import { Capsule } from "../surface/render/capsule.ts";
import { RouteRenderer } from "../surface/render/route.ts";
import { TEMPLATE_PROMPT } from "../surface/render/templates.ts";
import { Messages } from "../surface/words/messages.ts";
import { FROZEN_LIST, TRANSLATION_KEY_LIST } from "../surface/words/word-classification.ts";
import { WORDS, Words } from "../surface/words/words.ts";

/** The engine's `src` root and the package root. */
const SRC_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE_ROOT = path.resolve(SRC_ROOT, "..");

// ---------------------------------------------------------------------------
// catalog validation — the A5 structural gate as pure checks over fixture data
// ---------------------------------------------------------------------------

type AstNode = {
  type?: number;
  value?: string;
  options?: Record<string, { value?: readonly AstNode[] }>;
  children?: readonly AstNode[];
};

/** Placeholder names in one ICU message — every argument name in the parsed AST, including
 *  plural / select arguments nested under their branches. */
const placeholdersOf = (message: string, locale: string): readonly string[] => {
  const found = new Set<string>();
  const walk = (nodes: readonly AstNode[]): void => {
    for (const node of nodes) {
      if (node.type !== undefined && node.type >= 1 && node.type <= 4) {
        if (typeof node.value === "string") found.add(node.value);
      }
      if (node.type === 5 || node.type === 6) {
        if (typeof node.value === "string") found.add(node.value);
        for (const option of Object.values(node.options ?? {})) walk(option.value ?? []);
      }
      if (Array.isArray(node.children)) walk(node.children);
    }
  };
  walk(new IntlMessageFormat(message, locale).getAst() as unknown as readonly AstNode[]);
  return [...found].sort();
};

/** One ICU message's parse problem, or null when it parses. */
const parseProblem = (message: string, locale: string): string | null => {
  try {
    new IntlMessageFormat(message, locale);
    return null;
  } catch (raw) {
    return raw instanceof Error ? raw.message : String(raw);
  }
};

/** Every violation of the catalog consistency rule for one target locale against `en`. */
const catalogViolations = (
  en: Readonly<Record<string, string>>,
  target: Readonly<Record<string, string>>,
  locale: string,
): readonly string[] => {
  const violations: string[] = [];
  const enKeys = Object.keys(en).sort();
  const targetKeys = Object.keys(target).sort();
  for (const key of enKeys) {
    if (target[key] === undefined) violations.push(`${locale}: missing key ${key}`);
  }
  for (const key of targetKeys) {
    if (en[key] === undefined) violations.push(`${locale}: extra key ${key}`);
  }
  for (const key of enKeys) {
    const enMessage = en[key];
    const targetMessage = target[key];
    if (enMessage === undefined || targetMessage === undefined) continue;
    const enProblem = parseProblem(enMessage, "en");
    if (enProblem !== null) violations.push(`en: ${key}: ${enProblem}`);
    const targetProblem = parseProblem(targetMessage, locale);
    if (targetProblem !== null) violations.push(`${locale}: ${key}: ${targetProblem}`);
    if (enProblem === null && targetProblem === null) {
      const left = placeholdersOf(enMessage, "en");
      const right = placeholdersOf(targetMessage, locale);
      if (left.join(",") !== right.join(",")) {
        violations.push(
          `${locale}: ${key}: placeholders [${right.join(",")}] != [${left.join(",")}]`,
        );
      }
    }
  }
  return violations;
};

/** Every violation of the disjoint / exhaustive partition over the declared point ids. */
const partitionViolations = (input: {
  readonly leaves: readonly string[];
  readonly frozenPoints: readonly string[];
  readonly translationKeys: readonly string[];
  readonly declaredPoints?: readonly string[];
}): readonly string[] => {
  const violations: string[] = [];
  const frozenSeen = new Set<string>();
  for (const point of input.frozenPoints) {
    if (frozenSeen.has(point)) violations.push(`duplicate frozen point ${point}`);
    frozenSeen.add(point);
  }
  const keySeen = new Set<string>();
  for (const key of input.translationKeys) {
    if (keySeen.has(key)) violations.push(`duplicate translation key ${key}`);
    keySeen.add(key);
  }
  for (const point of frozenSeen) {
    if (keySeen.has(point)) violations.push(`overlap ${point}`);
  }
  for (const leaf of input.leaves) {
    if (!frozenSeen.has(leaf) && !keySeen.has(leaf)) violations.push(`unclassified leaf ${leaf}`);
  }
  for (const point of input.declaredPoints ?? []) {
    if (!frozenSeen.has(point) && !keySeen.has(point)) {
      violations.push(`unclassified renderer point ${point}`);
    }
  }
  return violations;
};

// ---------------------------------------------------------------------------
// tree reads — the real data the gate judges
// ---------------------------------------------------------------------------

/** One parsed catalog entry set, read through the shipped loader. */
const catalogEntries = (locale: string): Readonly<Record<string, string>> => {
  const read = new CatalogLoader().read(locale);
  if (read.kind !== "ok") throw new Error(`catalog ${locale} is ${read.kind}`);
  return read.entries;
};

/** Walk the `WORDS` value tree and collect every string leaf with its dotted point id. */
const walkWords = (
  value: unknown,
  prefix: string,
  out: { readonly point: string; readonly literal: string }[],
): void => {
  if (typeof value === "string") {
    out.push({ point: `WORDS.${prefix}`, literal: value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      walkWords(item, `${prefix}.${index}`, out);
    });
    return;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      walkWords(child, prefix === "" ? key : `${prefix}.${key}`, out);
    }
  }
};

/** Every string leaf of `WORDS` as a point + literal pair. */
const wordLeaves = (): readonly { readonly point: string; readonly literal: string }[] => {
  const out: { readonly point: string; readonly literal: string }[] = [];
  walkWords(WORDS, "", out);
  return out;
};

/** The declared renderer modules: `surface/render/*`, `projection.ts`, `declare.ts`, `bin.ts`. */
const rendererModules = (): readonly string[] => {
  const renderDir = path.join(SRC_ROOT, "surface", "render");
  const renderFiles = readdirSync(renderDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) => path.join("surface", "render", entry.name));
  return [
    path.join("surface", "commands", "projection.ts"),
    path.join("surface", "commands", "declare.ts"),
    "bin.ts",
    ...renderFiles,
  ];
};

/** Catalog-key-shaped string literals in one source text. */
const catalogKeysOfSource = (text: string): readonly string[] => {
  const keys = new Set<string>();
  const pattern = /["'`]((?:surface|cli|judging)\.[A-Za-z0-9_.-]+)["'`]/g;
  let match: RegExpExecArray | null = pattern.exec(text);
  while (match !== null) {
    if (match[1] !== undefined) keys.add(match[1]);
    match = pattern.exec(text);
  }
  return [...keys].sort();
};

/** Every key the CLI declaration's `help` / `description` / `example` cells name. */
const declaredCliKeys = (): readonly string[] => {
  const keys = new Set<string>();
  for (const row of Object.values(ARGV_CHANNEL)) keys.add(row.help);
  for (const command of CLI_COMMANDS) {
    keys.add(command.description);
    if (command.example !== undefined) keys.add(command.example);
    for (const leaf of command.leaves ?? []) keys.add(leaf.description);
  }
  return [...keys].sort();
};

// ---------------------------------------------------------------------------
// A5 — catalog consistency
// ---------------------------------------------------------------------------

describe("A5 — the shipped catalogs", () => {
  it("keeps en and zh-CN key-equal, placeholder-equal and ICU-parseable", () => {
    const en = catalogEntries("en");
    const zh = catalogEntries("zh-CN");
    expect(catalogViolations(en, zh, "zh-CN")).toEqual([]);
    expect(Object.keys(en).length).toBeGreaterThan(0);
  });

  it("keeps every declared translation key present in both packaged catalogs", () => {
    const en = catalogEntries("en");
    const zh = catalogEntries("zh-CN");
    expect(new Set(TRANSLATION_KEY_LIST).size).toBe(TRANSLATION_KEY_LIST.length);
    for (const key of TRANSLATION_KEY_LIST) {
      expect(en[key], `en carries ${key}`).toBeDefined();
      expect(zh[key], `zh-CN carries ${key}`).toBeDefined();
    }
  });

  it("reds on an added key", () => {
    const violations = catalogViolations(
      { greeting: "Hello {name}" },
      { greeting: "你好 {name}", extra: "多余" },
      "zh-CN",
    );
    expect(violations).toContain("zh-CN: extra key extra");
  });

  it("reds on a removed key", () => {
    const violations = catalogViolations({ greeting: "Hello {name}" }, {}, "zh-CN");
    expect(violations).toContain("zh-CN: missing key greeting");
  });

  it("reds on a renamed placeholder", () => {
    const violations = catalogViolations(
      { greeting: "Hello {name}" },
      { greeting: "你好 {naam}" },
      "zh-CN",
    );
    expect(violations.some((line) => line.includes("placeholders"))).toBe(true);
  });

  it("reds on an invalid ICU message", () => {
    const violations = catalogViolations({ greeting: "Hello" }, { greeting: "{unclosed" }, "zh-CN");
    expect(violations.some((line) => line.startsWith("zh-CN: greeting:"))).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// A5 — the frozen / translated classification partition
// ---------------------------------------------------------------------------

describe("A5 — the classification partition", () => {
  it("partitions every WORDS string leaf and every declared renderer literal point", () => {
    const leaves = wordLeaves();
    const leafPoints = leaves.map((leaf) => leaf.point).sort();
    const frozenWordPoints = FROZEN_LIST.filter((entry) => entry.point.startsWith("WORDS.")).sort(
      (left, right) => left.point.localeCompare(right.point),
    );
    // Every actual leaf is declared with its byte literal, and no stale leaf id rides along.
    expect(frozenWordPoints.map((entry) => entry.point)).toEqual(leafPoints);
    const leafById = new Map(leaves.map((leaf) => [leaf.point, leaf.literal]));
    for (const entry of frozenWordPoints) {
      expect(entry.literal, `${entry.point} literal`).toBe(leafById.get(entry.point));
    }

    // Every frozen renderer literal point is backed by its owner source file.
    const frozenRenderer = FROZEN_LIST.filter((entry) => !entry.point.startsWith("WORDS."));
    for (const entry of frozenRenderer) {
      const [module, anchor] = entry.point.split("#");
      expect(anchor, `${entry.point} carries an anchor`).toBeTruthy();
      const text = readFileSync(path.join(SRC_ROOT, module ?? ""), "utf8");
      expect(text.includes(entry.literal), `${entry.point} is pinned in ${module}`).toBe(true);
    }

    // Every catalog key a declared renderer module spells is in the translation key list,
    // and so is every declare.ts help / description / example cell.
    const modules = rendererModules();
    const sourceKeys = modules.flatMap((module) =>
      catalogKeysOfSource(readFileSync(path.join(SRC_ROOT, module), "utf8")),
    );
    const sourceKeySet = new Set(sourceKeys);
    const cliKeys = declaredCliKeys();
    const renderedTranslatedKeys = [
      ...new Set([...sourceKeys, "surface.board.reads.orphanDrafts"]),
    ].sort();
    expect(TRANSLATION_KEY_LIST).toEqual(renderedTranslatedKeys);
    for (const key of [...sourceKeys, ...cliKeys]) {
      expect(TRANSLATION_KEY_LIST, `${key} is declared`).toContain(key);
    }
    for (const key of cliKeys) {
      expect(sourceKeySet.has(key), `declare.ts carries ${key}`).toBe(true);
    }

    // The union is exhaustive and disjoint over the leaves and declared renderer points.
    expect(
      partitionViolations({
        leaves: leafPoints,
        frozenPoints: FROZEN_LIST.map((entry) => entry.point),
        translationKeys: TRANSLATION_KEY_LIST,
        declaredPoints: [...frozenRenderer.map((entry) => entry.point), ...renderedTranslatedKeys],
      }),
    ).toEqual([]);
    expect(frozenRenderer.length).toBeGreaterThan(0);
    expect(sourceKeys.length).toBeGreaterThan(0);
  });

  it("reds on an unclassified leaf", () => {
    const violations = partitionViolations({
      leaves: ["WORDS.capsule.separator", "WORDS.capsule.newLeaf"],
      frozenPoints: ["WORDS.capsule.separator"],
      translationKeys: [],
    });
    expect(violations).toContain("unclassified leaf WORDS.capsule.newLeaf");
  });

  it("reds on a point that is both frozen and translated", () => {
    const violations = partitionViolations({
      leaves: [],
      frozenPoints: ["surface.render.version.updateHint"],
      translationKeys: ["surface.render.version.updateHint"],
    });
    expect(violations).toContain("overlap surface.render.version.updateHint");
  });
});

// ---------------------------------------------------------------------------
// A6 — the packaged catalogs
// ---------------------------------------------------------------------------

describe("A6 — the packaged catalogs", () => {
  it("ships `locales/` beside `dist/` and loads both locales synchronously", () => {
    const manifest = JSON.parse(readFileSync(path.join(PACKAGE_ROOT, "package.json"), "utf8")) as {
      readonly files?: readonly string[];
    };
    expect(manifest.files?.filter((entry) => entry === "locales/")).toHaveLength(1);
    const loader = new CatalogLoader();
    expect(Messages.available(loader)).toEqual(["en", "zh-CN"]);
    for (const locale of ["en", "zh-CN"]) {
      expect(loader.read(locale).kind).toBe("ok");
      expect(() => Messages.of(locale, loader)).not.toThrow();
    }
  });
});

// ---------------------------------------------------------------------------
// A2 — the frozen face under zh-CN equals en byte for byte
// ---------------------------------------------------------------------------

/** One invocation's captured streams and exit code. */
interface BootReading {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

/** The temporary repositories this file creates. */
const created: string[] = [];

afterAll(() => {
  for (const root of created.splice(0)) rmSync(root, { recursive: true, force: true });
});

/** One minimal git repository — the composition root's path basis needs a git top level. */
const tempRepo = (): string => {
  const root = mkdtempSync(path.join(tmpdir(), "cdd-i18n-guard-"));
  created.push(root);
  execFileSync("git", ["-C", root, "init", "-q"], { stdio: "ignore" });
  return root;
};

/** Run one argv through the real composition root with the requested locale pinned. */
const runBoot = async (
  root: string,
  argv: readonly string[],
  locale: string,
): Promise<BootReading> => {
  const out: string[] = [];
  const err: string[] = [];
  const cwd = process.cwd();
  process.chdir(root);
  try {
    const code = await Boot.main(argv, {
      io: { stdout: (text) => out.push(text), stderr: (text) => err.push(text) },
      hostEnv: { CDD_LOCALE: locale },
      stderrIsTTY: false,
    });
    return { code, stdout: out.join(""), stderr: err.join("") };
  } finally {
    process.chdir(cwd);
  }
};

/** One prune report's JSONL bytes under a translator. */
const pruneBytes = (translate: Translate, entries: readonly PruneEntry[]): string => {
  const out: string[] = [];
  const cli = new Cli({
    io: { stdout: (text) => out.push(text), stderr: () => {} },
    translate,
  });
  cli.report({ kind: "prune", value: entries }, "prune");
  return out.join("");
};

describe("A2 — the frozen face is byte-equal under zh-CN", () => {
  const en = Messages.of("en").translate;
  const zh = Messages.of("zh-CN").translate;
  const clock = new Clock(() => 0);
  const enWords = new Words({ clock, translate: en });
  const zhWords = new Words({ clock, translate: zh });

  it("keeps capsule labels, slots, status words and refusal anchors/token byte-equal", () => {
    expect(zhWords.statusVocab()).toEqual(enWords.statusVocab());
    expect(zhWords.capsuleSeparator()).toBe(enWords.capsuleSeparator());
    expect(zhWords.capsuleOrder()).toEqual(enWords.capsuleOrder());
    for (const slot of ["status", "handoff", "summary"] as const) {
      expect(zhWords.capsuleSlot(slot)).toBe(enWords.capsuleSlot(slot));
    }
    for (const line of ["next", "reason"] as const) {
      expect(zhWords.capsuleLine(line)).toBe(enWords.capsuleLine(line));
    }
    for (const kind of ["next", "reason", "blocked", "warn", "cliMissing"] as const) {
      expect(zhWords.station(kind)).toBe(enWords.station(kind));
    }
    const enRefusal = enWords.refusalWords();
    const zhRefusal = zhWords.refusalWords();
    expect(zhRefusal.prefix).toBe(enRefusal.prefix);
    expect(zhRefusal.token).toBe(enRefusal.token);
    expect(zhRefusal.join).toBe(enRefusal.join);
    expect(zhRefusal.stations).toEqual(enRefusal.stations);
    expect(zhRefusal.dispatchInput).toEqual(enRefusal.dispatchInput);
    expect(zhRefusal.artifact.derived).toBe(enRefusal.artifact.derived);
    expect(zhRefusal.artifact.found).toBe(enRefusal.artifact.found);
    expect(zhRefusal.artifact.identity).toBe(enRefusal.artifact.identity);
    expect(zhRefusal.carrier).toBe(enRefusal.carrier);
    expect(zhWords.artifactWords()).toEqual(enWords.artifactWords());
    for (const status of WORDS.capsule.statuses) {
      const facts = { status, handoff: "docs/x.md" };
      const enCapsule = new Capsule(enWords, new RouteRenderer(enWords));
      const zhCapsule = new Capsule(zhWords, new RouteRenderer(zhWords));
      expect(zhCapsule.emit(facts)[0]).toBe(enCapsule.emit(facts)[0]);
    }
    // The board's frozen label/template cells stay byte-literal.
    expect(zhWords.boardWords().progress.markers).toEqual(enWords.boardWords().progress.markers);
    expect(zhWords.boardWords().conclusion).toEqual(enWords.boardWords().conclusion);
    expect(zhWords.boardWords().absence).toEqual(enWords.boardWords().absence);
    expect(zhWords.boardWords().lines).toEqual(enWords.boardWords().lines);
    expect(zhWords.boardWords().states).toEqual(enWords.boardWords().states);
    expect(zhWords.boardWords().tokens).toEqual(enWords.boardWords().tokens);
    expect(zhWords.boardWords().facts.round).toBe(enWords.boardWords().facts.round);
    expect(zhWords.boardWords().facts.advice).toBe(enWords.boardWords().facts.advice);
    expect(zhWords.boardWords().stuck.line).toBe(enWords.boardWords().stuck.line);
    expect(zhWords.boardWords().note.line).toBe(enWords.boardWords().note.line);
  });

  it("keeps the checked heading, result-word tokens and plan-ledger id byte-equal", () => {
    const enRoute = new RouteRenderer(enWords);
    const zhRoute = new RouteRenderer(zhWords);
    expect(zhWords.checkedWords().heading).toBe(enWords.checkedWords().heading);
    expect(zhWords.checkedWords().passed).toBe(enWords.checkedWords().passed);
    expect(zhWords.checkedWords().failed).toBe(enWords.checkedWords().failed);
    const rows: readonly CheckedRow[] = [
      { row: "tree-clean", reading: { kind: "ran" } },
      { row: "domain", reading: { kind: "rule", result: "passed", count: 0 } },
      { row: "link", reading: { kind: "rule", result: "failed", count: 0 } },
    ];
    expect(zhRoute.checkedBlock(rows)).toEqual(enRoute.checkedBlock(rows));
    const ledgerRows: readonly CheckedRow[] = [
      { row: "plan-ledger", reading: { kind: "plan-ledger", ahead: 2 } },
    ];
    const enLedger = enRoute.checkedBlock(ledgerRows);
    const zhLedger = zhRoute.checkedBlock(ledgerRows);
    expect(zhLedger[0]).toBe(enLedger[0]);
    expect(zhLedger[1]?.startsWith("  plan-ledger: ")).toBe(true);
    expect(enLedger[1]?.startsWith("  plan-ledger: ")).toBe(true);
    expect(zhWords.checkConclusion("pass")).toBe(enWords.checkConclusion("pass"));
    expect(zhWords.checkConclusion("fail")).toBe(enWords.checkConclusion("fail"));
    expect(zhWords.checkGroup("block")).toBe(enWords.checkGroup("block"));
    expect(zhWords.checkGroup("warn")).toBe(enWords.checkGroup("warn"));
  });

  it("keeps schema get JSON and skeleton bytes byte-equal", async () => {
    const root = tempRepo();
    const enJson = await runBoot(root, ["schema", "get", "charter"], "en");
    const zhJson = await runBoot(root, ["schema", "get", "charter"], "zh-CN");
    expect(zhJson.code).toBe(enJson.code);
    expect(zhJson.stdout).toBe(enJson.stdout);
    expect(zhJson.stderr).toBe(enJson.stderr);

    const enTarget = "en-skeleton.md";
    const zhTarget = "zh-skeleton.md";
    const enSkeleton = await runBoot(
      root,
      ["schema", "get", "plan", "--output", "skeleton", enTarget],
      "en",
    );
    const zhSkeleton = await runBoot(
      root,
      ["schema", "get", "plan", "--output", "skeleton", zhTarget],
      "zh-CN",
    );
    expect(zhSkeleton.code).toBe(enSkeleton.code);
    expect(readFileSync(path.join(root, zhTarget), "utf8")).toBe(
      readFileSync(path.join(root, enTarget), "utf8"),
    );
  });

  it("keeps prune JSONL bytes byte-equal", () => {
    const entries: readonly PruneEntry[] = [
      {
        id: "doc:docs/kairos/specs/demo.md",
        class: "orphan",
        status: "candidate",
        basis: "no-owner",
      },
      {
        id: "workspace:demo",
        class: "workspace",
        status: "blocked",
        basis: "in-flight",
        blocked: "blocked-by-link",
      },
    ];
    expect(pruneBytes(zh, entries)).toBe(pruneBytes(en, entries));
  });

  it("keeps the prompt bands' version line and bytes byte-equal", () => {
    const io = { stdout: () => {}, stderr: () => {} };
    const enCli = new Cli({ io, translate: en });
    const zhCli = new Cli({ io, translate: zh });
    for (const mode of ["implement", "fix", "docs-fix"] as const) {
      expect(zhCli.prompt(mode)).toBe(enCli.prompt(mode));
    }
    for (const type of [
      "wave",
      "branch",
      "phase-spec",
      "single-spec",
      "plan",
      "charter",
    ] as const) {
      expect(zhCli.review(type)).toBe(enCli.review(type));
    }
    expect(enCli.prompt("implement").split("\n")[0]).toBe(`$version ${TEMPLATE_PROMPT.$version}`);
  });
});
