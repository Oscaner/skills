// scripts/lib/version-sync.ts — the package version sync audit step. The audited
// package set is derived from `packages/<name>/package.json`: every workspace package
// must carry a strict x.y.z version, and every plugin package (a package whose
// package.json carries the `oscaner` field) must also keep its marketplace source
// row, its claude marketplace entry and every `.version-bump.json` `files[]`
// field equal to its package.json version. The audit is a pure consumer of the
// tree: `.version-bump.json` is the audit configuration, never a generation
// product.
//
// Module-level exports are the class — zero bare functions (the
// zero-bare-function discipline; every check is a static member).

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "../emit.ts";

/** The version format every carried package version must match (x.y.z). */
const VERSION_FORMAT = /^\d+\.\d+\.\d+$/;

/** One audited workspace package row. */
export interface VersionSyncRow {
  name: string;
  version: string;
  plugin: boolean;
}

// biome-ignore lint/complexity/noStaticOnlyClass: the version-sync audit family — the checks are static members (zero-bare-function discipline).
export class VersionSync {
  /** Read + parse a JSON document under the repo root. */
  static readJson(rel: string, root: string = REPO_ROOT): Record<string, unknown> {
    return JSON.parse(readFileSync(path.join(root, rel), "utf8")) as Record<string, unknown>;
  }

  /** The carried version of one package — the strict x.y.z format or the step fails. */
  static carriedVersion(rel: string, label: string, root: string = REPO_ROOT): string {
    const version = VersionSync.readJson(rel, root).version;
    if (typeof version !== "string" || !VERSION_FORMAT.test(version)) {
      throw new Error(`Invalid ${label} version format: ${String(version)}`);
    }
    return version;
  }

  /** The workspace package directory names — derived from `packages/<name>/package.json`. */
  static packageDirs(root: string = REPO_ROOT): string[] {
    const packagesRoot = path.join(root, "packages");
    return readdirSync(packagesRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .filter((entry) => existsSync(path.join(packagesRoot, entry.name, "package.json")))
      .map((entry) => entry.name)
      .sort();
  }

  /** Audit every workspace package under one root and return the version rows. */
  static audit(root: string = REPO_ROOT): VersionSyncRow[] {
    const rows: VersionSyncRow[] = [];
    for (const name of VersionSync.packageDirs(root)) {
      const pkgRel = path.posix.join("packages", name, "package.json");
      const pkg = VersionSync.readJson(pkgRel, root) as { oscaner?: unknown };
      const version = VersionSync.carriedVersion(pkgRel, name, root);
      const plugin = pkg.oscaner !== undefined;
      if (plugin) {
        for (const [rel, label] of [
          ["marketplace/source.json", "marketplace/source.json row"],
          [".claude-plugin/marketplace.json", ".claude-plugin/marketplace.json entry"],
        ] as const) {
          const doc = VersionSync.readJson(rel, root) as {
            plugins?: Array<{ name: string; version?: unknown }>;
          };
          const row = doc.plugins?.find((entry) => entry.name === name);
          if (row === undefined) {
            throw new Error(`missing ${label} for ${name}`);
          }
          if (row.version !== version) {
            throw new Error(
              `${name} version mismatch: package.json ${version} · ${label} ${String(row.version)}`,
            );
          }
        }
        const bumpRel = path.posix.join("packages", name, ".version-bump.json");
        const bump = VersionSync.readJson(bumpRel, root) as {
          files?: Array<{ path: string; field: string }>;
        };
        if (!Array.isArray(bump.files)) {
          throw new Error(`${name} .version-bump.json declares no files`);
        }
        for (const entry of bump.files) {
          const targetRel = path.posix.join("packages", name, entry.path);
          const doc = VersionSync.readJson(targetRel, root) as unknown;
          const value = entry.field
            .split(".")
            .reduce(
              (node: unknown, key: string) => (node as Record<string, unknown> | undefined)?.[key],
              doc,
            );
          if (value !== version) {
            throw new Error(
              `${name} ${entry.path} ${String(value)} != ${version} — run the emit orchestrator`,
            );
          }
        }
      }
      rows.push({ name, version, plugin });
    }
    if (rows.length === 0) throw new Error("no workspace packages found under packages/*");
    return rows;
  }

  /** Run the audit — throws on mismatch, prints every package version on pass. */
  static run(root: string = REPO_ROOT): void {
    const rows = VersionSync.audit(root);
    console.log(`OK — ${rows.map((row) => `${row.name} ${row.version}`).join(" · ")}`);
  }
}
