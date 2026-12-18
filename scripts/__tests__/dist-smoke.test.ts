// scripts/__tests__/dist-smoke.test.ts — the published-package smoke's pins. The
// runner and catalog loader are injected fixtures, so every leg is exercised without
// a build: the success path prints one OK line and removes the symlink temp dir, each
// leg failure names its leg, a symlinked run whose stdout differs from the direct run
// is red, and the temp dir never survives the `finally`.

import { existsSync, mkdtempSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  type CatalogLike,
  type CommandOutcome,
  DistSmoke,
  type DistSmokeFixtures,
} from "../lib/dist-smoke.ts";

/** The schema payload both dist runs answer with on a healthy build. */
const SCHEMA_STDOUT = '{"ok":true}\n';

/** A healthy catalog loader — both shipped locales available and readable. */
const healthyCatalog = async (): Promise<CatalogLike> => ({
  available: () => ["en", "zh-CN"],
  read: () => ({ kind: "ok" }),
});

/** One healthy command outcome. */
const ok = (stdout = ""): CommandOutcome => ({ status: 0, stdout });

/** Track the temp dirs a fixture creates so cleanup can be asserted. */
const makeTempTracker = (): {
  readonly dirs: string[];
  readonly create: (prefix: string) => string;
} => {
  const dirs: string[] = [];
  return {
    dirs,
    create: (prefix: string) => {
      const dir = mkdtempSync(prefix);
      dirs.push(dir);
      return dir;
    },
  };
};

describe("DistSmoke", () => {
  it("passes every leg, prints one OK line and removes the symlink temp dir", async () => {
    const tracker = makeTempTracker();
    const calls: Array<{ command: string; args: readonly string[] }> = [];
    const fixtures: DistSmokeFixtures = {
      runCommand: (command, args) => {
        calls.push({ command, args });
        if (command === "pnpm") return ok();
        return ok(SCHEMA_STDOUT);
      },
      loadCatalog: healthyCatalog,
      createTempDir: tracker.create,
    };
    const log = vi.spyOn(console, "log").mockImplementation(() => {});

    const line = await DistSmoke.run(fixtures);

    expect(line).toContain("OK — dist smoke");
    expect(log).toHaveBeenCalledWith(line);
    expect(tracker.dirs).toHaveLength(1);
    expect(existsSync(tracker.dirs[0]!)).toBe(false);
    expect(calls.some((call) => call.command === "pnpm")).toBe(true);
    const nodeCalls = calls.filter((call) => call.command === process.execPath);
    expect(nodeCalls.length).toBe(2);
    expect(nodeCalls.some((call) => call.args[0]!.endsWith("dist/bin.js"))).toBe(true);
    expect(nodeCalls.some((call) => call.args[0]!.endsWith(`${path.sep}cdd`))).toBe(true);
    log.mockRestore();
  });

  it("fails the build leg with its name", async () => {
    await expect(
      DistSmoke.run({
        runCommand: (command) =>
          command === "pnpm" ? { status: 1, stdout: "", stderr: "boom" } : ok(SCHEMA_STDOUT),
        loadCatalog: healthyCatalog,
        createTempDir: makeTempTracker().create,
      }),
    ).rejects.toThrow(/dist-smoke build:/);
  });

  it("fails the dist-command leg when the direct run prints nothing", async () => {
    await expect(
      DistSmoke.run({
        runCommand: (command) => (command === "pnpm" ? ok() : ok("")),
        loadCatalog: healthyCatalog,
        createTempDir: makeTempTracker().create,
      }),
    ).rejects.toThrow(/dist-smoke dist-command:/);
  });

  it("fails the symlink-command leg when its output differs and still clears the temp dir", async () => {
    const tracker = makeTempTracker();
    await expect(
      DistSmoke.run({
        runCommand: (command, args) => {
          if (command === "pnpm") return ok();
          return ok(args[0]!.endsWith(`${path.sep}cdd`) ? "different\n" : SCHEMA_STDOUT);
        },
        loadCatalog: healthyCatalog,
        createTempDir: tracker.create,
      }),
    ).rejects.toThrow(/dist-smoke symlink-command:/);
    expect(tracker.dirs).toHaveLength(1);
    expect(existsSync(tracker.dirs[0]!)).toBe(false);
  });

  it("fails the dist-locales leg when a required locale is unavailable", async () => {
    await expect(
      DistSmoke.run({
        runCommand: (command) => (command === "pnpm" ? ok() : ok(SCHEMA_STDOUT)),
        loadCatalog: async () => ({
          available: () => ["en"],
          read: () => ({ kind: "ok" }),
        }),
        createTempDir: makeTempTracker().create,
      }),
    ).rejects.toThrow(/dist-smoke dist-locales:/);
  });

  it("fails the dist-locales leg when a locale catalog does not read ok", async () => {
    await expect(
      DistSmoke.run({
        runCommand: (command) => (command === "pnpm" ? ok() : ok(SCHEMA_STDOUT)),
        loadCatalog: async () => ({
          available: () => ["en", "zh-CN"],
          read: (locale) => ({ kind: locale === "zh-CN" ? "unreadable" : "ok" }),
        }),
        createTempDir: makeTempTracker().create,
      }),
    ).rejects.toThrow(/dist-smoke dist-locales:/);
  });
});
