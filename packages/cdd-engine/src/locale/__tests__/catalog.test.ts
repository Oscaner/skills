// packages/cdd-engine/src/locale/__tests__/catalog.test.ts
// The locale catalog loader's pins: default root depth, candidate reporting, directory
// listing and the three-state read over fixture roots.

import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { CatalogLoader, type CatalogRead } from "../index.ts";

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

const created: string[] = [];

const tempDir = (prefix: string): string => {
  const directory = realpathSync(mkdtempSync(path.join(tmpdir(), prefix)));
  created.push(directory);
  return directory;
};

const writeCatalog = (directory: string, name: string, content: string): void => {
  writeFileSync(path.join(directory, name), content, "utf8");
};

afterEach(() => {
  for (const directory of created.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("the catalog loader", () => {
  it("resolves the default root to the package locales directory and lists seeds", () => {
    const loader = new CatalogLoader();
    expect(loader.candidates()).toEqual([path.join(PACKAGE_ROOT, "locales")]);
    expect(loader.available()).toEqual(["en", "zh-CN"]);
  });

  it("lists the locale names under an injected root, ignoring non-json entries", () => {
    const root = tempDir("catalog-root-");
    writeCatalog(root, "en.json", "{}");
    writeCatalog(root, "zh-CN.json", "{}");
    writeCatalog(root, "notes.txt", "not a catalog");
    mkdirSync(path.join(root, "nested.json"));
    const loader = new CatalogLoader({ root: pathToFileURL(root) });
    expect(loader.candidates()).toEqual([root]);
    expect(loader.available()).toEqual(["en", "zh-CN"]);
  });

  it("reads a catalog as ok, a missing locale as absent, and malformed files as unreadable", () => {
    const root = tempDir("catalog-read-");
    writeCatalog(root, "en.json", JSON.stringify({ greeting: "Hello" }));
    writeCatalog(root, "broken.json", "{");
    writeCatalog(root, "array.json", "[]");
    writeCatalog(root, "nullish.json", "null");
    writeCatalog(root, "numbers.json", JSON.stringify({ count: 1 }));
    const loader = new CatalogLoader({ root: pathToFileURL(root) });

    const ok: CatalogRead = loader.read("en");
    expect(ok).toEqual({ kind: "ok", entries: { greeting: "Hello" } });
    expect(loader.read("fr")).toEqual({ kind: "absent" });

    for (const [locale, name] of [
      ["broken", "broken.json"],
      ["array", "array.json"],
      ["nullish", "nullish.json"],
      ["numbers", "numbers.json"],
    ] as const) {
      const result = loader.read(locale);
      expect(result.kind).toBe("unreadable");
      if (result.kind !== "unreadable") continue;
      expect(result.path).toBe(path.join(root, name));
      expect(result.reason.length).toBeGreaterThan(0);
    }
  });

  it("throws naming every candidate path when the root is missing or unreadable", () => {
    const missing = path.join(tempDir("catalog-missing-"), "locales");
    const loader = new CatalogLoader({ root: pathToFileURL(missing) });
    expect(loader.candidates()).toEqual([missing]);
    expect(() => loader.available()).toThrow(missing);
    expect(() => loader.read("en")).toThrow(missing);

    const notDirectory = tempDir("catalog-file-");
    const filePath = path.join(notDirectory, "locales");
    writeFileSync(filePath, "occupied", "utf8");
    const fileLoader = new CatalogLoader({ root: pathToFileURL(filePath) });
    expect(() => fileLoader.available()).toThrow(filePath);
    expect(() => fileLoader.read("en")).toThrow(filePath);
  });
});
