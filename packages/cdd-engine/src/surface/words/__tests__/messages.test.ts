// packages/cdd-engine/src/surface/words/__tests__/messages.test.ts
// The Messages adapter's pins: the `en` baseline, target loading, the missing/bad/ICU
// fallback face, the target → en → key-name key chain, parameter interpolation, the
// `available()` passthrough, and the packaged catalogs' key / placeholder / ICU parity.

import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { IntlMessageFormat } from "intl-messageformat";
import { afterEach, describe, expect, it } from "vitest";
import { CatalogLoader } from "../../../locale/index.ts";
import { Messages } from "../messages.ts";

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

const created: string[] = [];

const tempRoot = (prefix: string): string => {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), prefix)));
  created.push(root);
  return root;
};

const loaderAt = (root: string): CatalogLoader => new CatalogLoader({ root: pathToFileURL(root) });

const writeCatalog = (root: string, name: string, value: unknown): void => {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  writeFileSync(path.join(root, name), text, "utf8");
};

type AstNode = {
  type?: number;
  value?: string;
  options?: Record<string, { value?: readonly AstNode[] }>;
  children?: readonly AstNode[];
};

/** Placeholder names in one ICU message — every argument name in the parsed AST, including
 *  plural/select arguments nested under their branches, so a locale cannot drop an argument. */
const placeholdersOf = (message: string): readonly string[] => {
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
  walk(new IntlMessageFormat(message, "en").getAst() as unknown as readonly AstNode[]);
  return [...found].sort();
};

/** Whether one ICU message's top-level AST carries a plural argument named `count`. */
const hasCountPlural = (message: string, locale: string): boolean => {
  const nodes = new IntlMessageFormat(message, locale).getAst() as unknown as readonly AstNode[];
  return nodes.some((node) => node.type === 6 && node.value === "count");
};

afterEach(() => {
  for (const directory of created.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("the Messages adapter", () => {
  it("loads the en baseline and interpolates its parameters", () => {
    const root = tempRoot("messages-en-");
    writeCatalog(root, "en.json", { greeting: "Hello {name}, {count} left" });
    const messages = Messages.english(loaderAt(root));
    expect(messages.translate("greeting", { name: "Ada", count: 3 })).toBe("Hello Ada, 3 left");
  });

  it("loads a target locale over en and interpolates the target message", () => {
    const root = tempRoot("messages-target-");
    writeCatalog(root, "en.json", { greeting: "Hello {name}" });
    writeCatalog(root, "zh-CN.json", { greeting: "你好 {name}" });
    const messages = Messages.of("zh-CN", loaderAt(root));
    expect(messages.translate("greeting", { name: "Ada" })).toBe("你好 Ada");
  });

  it("falls back to en when the target locale file is missing", () => {
    const root = tempRoot("messages-absent-");
    writeCatalog(root, "en.json", { greeting: "Hello {name}" });
    const messages = Messages.of("zh-CN", loaderAt(root));
    expect(messages.translate("greeting", { name: "Ada" })).toBe("Hello Ada");
  });

  it("falls back to en when the target locale file is malformed", () => {
    const root = tempRoot("messages-badfile-");
    writeCatalog(root, "en.json", { greeting: "Hello {name}" });
    writeCatalog(root, "zh-CN.json", "{ not json");
    const messages = Messages.of("zh-CN", loaderAt(root));
    expect(messages.translate("greeting", { name: "Ada" })).toBe("Hello Ada");
  });

  it("treats a target catalog carrying a bad ICU message as missing and falls back to en", () => {
    const root = tempRoot("messages-badicu-");
    writeCatalog(root, "en.json", { greeting: "Hello {name}", plain: "English only" });
    writeCatalog(root, "zh-CN.json", { greeting: "你好 {name}", broken: "{unclosed" });
    const messages = Messages.of("zh-CN", loaderAt(root));
    expect(messages.translate("greeting", { name: "Ada" })).toBe("Hello Ada");
    expect(messages.translate("plain")).toBe("English only");
  });

  it("throws naming the path when the en baseline file is missing", () => {
    const root = tempRoot("messages-noen-");
    writeCatalog(root, "zh-CN.json", { greeting: "你好" });
    const loader = loaderAt(root);
    const expected = path.join(root, "en.json");
    expect(() => Messages.english(loader)).toThrow(expected);
    expect(() => Messages.of("zh-CN", loader)).toThrow(expected);
  });

  it("throws naming the path and reason when the en baseline is malformed", () => {
    const root = tempRoot("messages-baden-");
    writeCatalog(root, "en.json", "{ not json");
    const loader = loaderAt(root);
    expect(() => Messages.english(loader)).toThrow(path.join(root, "en.json"));
    expect(() => Messages.of("en", loader)).toThrow(/invalid JSON/);
  });

  it("throws naming the path and reason when the en baseline carries a bad ICU message", () => {
    const root = tempRoot("messages-badenicu-");
    writeCatalog(root, "en.json", { broken: "{unclosed" });
    const loader = loaderAt(root);
    expect(() => Messages.english(loader)).toThrow(path.join(root, "en.json"));
    expect(() => Messages.of("en", loader)).toThrow(/broken/);
  });

  it("throws naming every candidate path when the locale data root is missing", () => {
    const missing = path.join(tempRoot("messages-missing-root-"), "locales");
    const loader = loaderAt(missing);
    expect(() => Messages.english(loader)).toThrow(missing);
    expect(() => Messages.available(loader)).toThrow(missing);
  });

  it("falls back from a missing target key to en and from a missing en key to the key name", () => {
    const root = tempRoot("messages-chain-");
    writeCatalog(root, "en.json", { both: "English {x}", onlyEn: "English only" });
    writeCatalog(root, "zh-CN.json", { both: "目标 {x}" });
    const messages = Messages.of("zh-CN", loaderAt(root));
    expect(messages.translate("both", { x: "v" })).toBe("目标 v");
    expect(messages.translate("onlyEn")).toBe("English only");
    expect(messages.translate("missing.everywhere")).toBe("missing.everywhere");
  });

  it("passes through the loader's available locale list", () => {
    const root = tempRoot("messages-available-");
    writeCatalog(root, "en.json", {});
    writeCatalog(root, "zh-CN.json", {});
    writeCatalog(root, "notes.txt", "not a catalog");
    mkdirSync(path.join(root, "nested.json"));
    expect(Messages.available(loaderAt(root))).toEqual(["en", "zh-CN"]);
  });

  it("serves the packaged en baseline and differs in zh-CN", () => {
    const en = Messages.of("en");
    const zh = Messages.of("zh-CN");
    expect(en.translate("surface.board.header")).toBe("cdd board");
    expect(zh.translate("surface.board.header")).toBe("cdd 面板");
    expect(en.translate("surface.check.usage.unreadableTarget", { target: "a.md" })).toBe(
      "cannot read file: a.md",
    );
    expect(en.translate("cli.command.implement.description", { max: 3 })).toBe(
      "run the task implement phase — at most 3 tasks per wave",
    );
    expect(Messages.available()).toContain("en");
    expect(Messages.available()).toContain("zh-CN");
  });

  it("keeps the count-bearing packaged messages in ICU plural form and preserves en bytes", () => {
    const loader = new CatalogLoader();
    const enRead = loader.read("en");
    const zhRead = loader.read("zh-CN");
    expect(enRead.kind).toBe("ok");
    expect(zhRead.kind).toBe("ok");
    if (enRead.kind !== "ok" || zhRead.kind !== "ok") return;
    for (const key of ["surface.checked.warned", "surface.refusal.reasons.graph"] as const) {
      expect(hasCountPlural(enRead.entries[key] as string, "en"), `en plural ${key}`).toBe(true);
      expect(hasCountPlural(zhRead.entries[key] as string, "zh-CN"), `zh plural ${key}`).toBe(true);
    }
    expect(Messages.of("en").translate("surface.checked.warned", { count: 2 })).toBe(
      "warned — 2 warning(s)",
    );
    expect(Messages.of("en").translate("surface.checked.warned", { count: 1 })).toBe(
      "warned — 1 warning(s)",
    );
    expect(Messages.of("zh-CN").translate("surface.checked.warned", { count: 2 })).toBe(
      "警告 — 2 条警告",
    );
    expect(Messages.of("en").translate("surface.refusal.reasons.graph", { count: 1 })).toBe(
      "the plan graph has 1 edge violation(s) — fix the **DependsOn** edges first",
    );
    expect(Messages.of("zh-CN").translate("surface.refusal.reasons.graph", { count: 1 })).toBe(
      "计划图有 1 条边违规 — 请先修复 **DependsOn** 边",
    );
  });

  it("keeps the packaged catalogs key-equal, placeholder-equal and ICU-parseable", () => {
    const loader = new CatalogLoader();
    const en = loader.read("en");
    const zh = loader.read("zh-CN");
    expect(en.kind).toBe("ok");
    expect(zh.kind).toBe("ok");
    if (en.kind !== "ok" || zh.kind !== "ok") return;
    const enKeys = Object.keys(en.entries).sort();
    const zhKeys = Object.keys(zh.entries).sort();
    expect(zhKeys).toEqual(enKeys);
    expect(enKeys.length).toBeGreaterThan(0);
    for (const key of enKeys) {
      const enMessage = en.entries[key] as string;
      const zhMessage = zh.entries[key] as string;
      expect(() => new IntlMessageFormat(enMessage, "en"), `en parse ${key}`).not.toThrow();
      expect(() => new IntlMessageFormat(zhMessage, "zh-CN"), `zh parse ${key}`).not.toThrow();
      expect(placeholdersOf(zhMessage), `placeholders ${key}`).toEqual(placeholdersOf(enMessage));
    }
    expect(path.dirname(loader.candidates()[0] as string)).toBe(PACKAGE_ROOT);
  });
});
