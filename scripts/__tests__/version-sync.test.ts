// scripts/__tests__/version-sync.test.ts — the derived-domain red arms for the
// VersionSync audit: workspace discovery comes from packages/*/package.json,
// plugin packages carry the three extra version surfaces, and non-plugin
// packages check only the version format.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { VersionSync } from "../lib/version-sync.ts";

const writeJson = (root: string, rel: string, value: unknown): void => {
  const target = path.join(root, rel);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`);
};

const makeRoot = (): string => mkdtempSync(path.join(tmpdir(), "version-sync-"));

/** Write one plugin package and its three synced surfaces. */
const writePlugin = (root: string, name: string, version: string): void => {
  writeJson(root, `packages/${name}/package.json`, {
    name: `@oscaner-skills/${name}`,
    version,
    oscaner: { contentRoot: "." },
  });
  writeJson(root, `packages/${name}/.version-bump.json`, {
    files: [
      { path: "package.json", field: "version" },
      { path: ".claude-plugin/plugin.json", field: "version" },
    ],
  });
  writeJson(root, `packages/${name}/.claude-plugin/plugin.json`, { name, version });
  writeJson(root, "marketplace/source.json", {
    plugins: [{ name, version }],
  });
  writeJson(root, ".claude-plugin/marketplace.json", {
    plugins: [{ name, version }],
  });
};

describe("VersionSync — the audited package set derives from packages/*/package.json", () => {
  it("discovers a new oscaner package automatically and a plain package as format-only", () => {
    const root = makeRoot();
    try {
      writePlugin(root, "demo-plugin", "1.0.0");
      writeJson(root, "packages/plain-lib/package.json", {
        name: "@oscaner-skills/plain-lib",
        version: "2.3.4",
      });
      expect(VersionSync.audit(root)).toEqual([
        { name: "demo-plugin", version: "1.0.0", plugin: true },
        { name: "plain-lib", version: "2.3.4", plugin: false },
      ]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("checks only the version format for a package without oscaner", () => {
    const root = makeRoot();
    try {
      writeJson(root, "packages/plain-lib/package.json", {
        name: "@oscaner-skills/plain-lib",
        version: "3.2.1",
      });
      expect(VersionSync.audit(root)).toEqual([
        { name: "plain-lib", version: "3.2.1", plugin: false },
      ]);
      writeJson(root, "packages/plain-lib/package.json", {
        name: "@oscaner-skills/plain-lib",
        version: "3.2",
      });
      expect(() => VersionSync.audit(root)).toThrow("Invalid plain-lib version format: 3.2");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("errors when an oscaner package has no marketplace/source.json row", () => {
    const root = makeRoot();
    try {
      writePlugin(root, "demo-plugin", "1.0.0");
      writeJson(root, "marketplace/source.json", { plugins: [] });
      expect(() => VersionSync.audit(root)).toThrow(
        "missing marketplace/source.json row for demo-plugin",
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("errors when an oscaner package has no .claude-plugin/marketplace.json entry", () => {
    const root = makeRoot();
    try {
      writePlugin(root, "demo-plugin", "1.0.0");
      writeJson(root, ".claude-plugin/marketplace.json", { plugins: [] });
      expect(() => VersionSync.audit(root)).toThrow(
        "missing .claude-plugin/marketplace.json entry for demo-plugin",
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("errors when a .version-bump.json field is missing or mismatched", () => {
    const root = makeRoot();
    try {
      writePlugin(root, "demo-plugin", "1.0.0");
      writeJson(root, "packages/demo-plugin/.claude-plugin/plugin.json", {
        name: "demo-plugin",
      });
      expect(() => VersionSync.audit(root)).toThrow(
        "demo-plugin .claude-plugin/plugin.json undefined != 1.0.0 — run the emit orchestrator",
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
