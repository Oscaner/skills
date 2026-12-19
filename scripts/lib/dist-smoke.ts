// scripts/lib/dist-smoke.ts — the published-package smoke (the `check:dist-smoke` step):
// build the engine, run `schema get charter` out of `dist/` directly and through a
// `cdd` symlink (the two outputs must match byte for byte), and load both shipped
// locale catalogs from the built package. Each leg names itself on failure; the
// symlink temp directory is removed in a `finally`. Collaborators are injectable so
// the test plane exercises every leg without a build.

import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { REPO_ROOT } from "../emit.ts";

/** One spawned command's answer. */
export interface CommandOutcome {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr?: string;
  readonly error?: string;
}

/** The injected command runner — the default spawns directly, never through a shell. */
export type CommandRunner = (
  command: string,
  args: readonly string[],
  options: { readonly cwd: string },
) => CommandOutcome;

/** The subset of `CatalogLoader` the locale leg reads. */
export interface CatalogLike {
  available(): readonly string[];
  read(locale: string): { readonly kind: string };
}

/** The injectable collaborators — a test stubs only what it exercises. */
export interface DistSmokeFixtures {
  readonly runCommand?: CommandRunner;
  readonly loadCatalog?: () => Promise<CatalogLike>;
  readonly createTempDir?: (prefix: string) => string;
}

/** The locales the published package must ship and load offline. */
const REQUIRED_LOCALES = ["en", "zh-CN"] as const;

// biome-ignore lint/complexity/noStaticOnlyClass: the dist-smoke guard family — the legs are static members (zero-bare-function discipline).
export class DistSmoke {
  /** The default runner: `spawnSync` with an absolute executable, never a shell. */
  static defaultRunCommand(
    command: string,
    args: readonly string[],
    options: { readonly cwd: string },
  ): CommandOutcome {
    const result = spawnSync(command, [...args], { cwd: options.cwd, encoding: "utf8" });
    return {
      status: result.status,
      stdout: result.stdout ?? "",
      stderr: result.stderr ?? "",
      ...(result.error === undefined ? {} : { error: result.error.message }),
    };
  }

  /** The default loader: dynamically import the built `dist/locale/index.js` entrance. */
  static async loadDistCatalog(): Promise<CatalogLike> {
    const entry = path.join(REPO_ROOT, "packages/cdd-engine/dist/locale/index.js");
    const mod = (await import(pathToFileURL(entry).href)) as {
      CatalogLoader: new () => CatalogLike;
    };
    return new mod.CatalogLoader();
  }

  /** Run every leg; throw on the first failure with the leg's name, print one OK line on pass. */
  static async run(fixtures: DistSmokeFixtures = {}): Promise<string> {
    const runCommand = fixtures.runCommand ?? DistSmoke.defaultRunCommand;
    const loadCatalog = fixtures.loadCatalog ?? DistSmoke.loadDistCatalog;
    const createTempDir = fixtures.createTempDir ?? ((prefix: string) => mkdtempSync(prefix));
    const distBin = path.join(REPO_ROOT, "packages/cdd-engine/dist/bin.js");
    const schemaArgs = ["schema", "get", "charter"] as const;

    await DistSmoke.withLeg("build", () => {
      const outcome = runCommand("pnpm", ["-C", "packages/cdd-engine", "build"], {
        cwd: REPO_ROOT,
      });
      DistSmoke.requireSuccess(outcome, "build command failed");
    });

    const direct = await DistSmoke.withLeg("dist-command", () => {
      const outcome = runCommand(process.execPath, [distBin, ...schemaArgs], {
        cwd: REPO_ROOT,
      });
      DistSmoke.requireSuccess(outcome, "dist command failed");
      const output = outcome.stdout.trim();
      if (output === "") throw new Error("dist command printed no output");
      return output;
    });

    await DistSmoke.withLeg("symlink-command", () => {
      const tempDir = createTempDir(path.join(tmpdir(), "cdd-dist-smoke-"));
      try {
        const link = path.join(tempDir, "cdd");
        symlinkSync(distBin, link);
        const outcome = runCommand(process.execPath, [link, ...schemaArgs], {
          cwd: REPO_ROOT,
        });
        DistSmoke.requireSuccess(outcome, "symlinked command failed");
        const output = outcome.stdout.trim();
        if (output !== direct) {
          throw new Error("symlinked command output differs from the direct dist run");
        }
      } finally {
        rmSync(tempDir, { recursive: true, force: true });
      }
    });

    await DistSmoke.withLeg("dist-locales", async () => {
      const loader = await loadCatalog();
      const available = loader.available();
      for (const locale of REQUIRED_LOCALES) {
        if (!available.includes(locale)) {
          throw new Error(`locale ${locale} is not available (available: ${available.join(", ")})`);
        }
      }
      for (const locale of REQUIRED_LOCALES) {
        const read = loader.read(locale);
        if (read.kind !== "ok") {
          throw new Error(`locale ${locale} read is ${read.kind}, expected ok`);
        }
      }
    });

    const line = "OK — dist smoke (build · dist command · symlink command · dist locales)";
    console.log(line);
    return line;
  }

  /** Throw unless the command exited cleanly. */
  static requireSuccess(outcome: CommandOutcome, message: string): void {
    if (outcome.status !== 0) {
      const detail = outcome.error ?? outcome.stderr?.trim() ?? "";
      throw new Error(
        `${message} (exit ${String(outcome.status)}${detail === "" ? "" : `: ${detail}`})`,
      );
    }
  }

  /** Run one leg, prefixing any thrown failure with the leg's name. */
  static async withLeg<T>(leg: string, action: () => T | Promise<T>): Promise<T> {
    try {
      return await action();
    } catch (raw) {
      const detail = raw instanceof Error ? raw.message : String(raw);
      throw new Error(`dist-smoke ${leg}: ${detail}`);
    }
  }
}
