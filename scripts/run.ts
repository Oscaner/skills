#!/usr/bin/env node
// scripts/run.ts — the repo automation entry: the emit surfaces. `emit` writes the
// product set into the repo root, `emit-check` byte-compares it against the committed
// products and judges the diagram twins' five generation-consistency legs, `version-sync`
// audits the package version convergence (the CI + precommit thin step), and
// `check-retired-words` is the thin entry of the retired-word probe (`lib/retired-words.ts`
// is its home). The validate orchestrator is dissolved (P5 — every check lives in its
// owning package suite; the native per-suite CI sequence succeeds it) and the cdd
// smoke moved into the engine test plane (its release gate runs
// `pnpm -C packages/cdd-engine run smoke`). This file is the composition root — the
// orchestrators' declared entry, executable directly or consumed by tests.

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { RENAMED_TYPES } from "../packages/cdd-engine/src/docs/identity/types.ts";
import { emitComparer, emitService, REPO_ROOT } from "./emit.ts";
import { DiagramTwins } from "./lib/diagrams.ts";
import { RetiredWords } from "./lib/retired-words.ts";
import { VersionSync } from "./lib/version-sync.ts";

// biome-ignore lint/complexity/noStaticOnlyClass: the composition root's entry face — the main dispatch is a static member (zero-bare-function discipline).
export class RunCli {
  static async main(): Promise<void> {
    const verb = process.argv[2];
    switch (verb) {
      case "emit": {
        const generatedPaths: string[] = [];
        emitService.emitAll(REPO_ROOT, { generatedPaths });
        console.log(`OK — emitted ${generatedPaths.length} first-party manifests`);
        return;
      }
      case "emit-check": {
        const generatedPaths: string[] = [];
        const temp = mkdtempSync(path.join(tmpdir(), "scripts-emit-check-"));
        try {
          const renderings = emitService.emitAll(temp, { generatedPaths });
          emitComparer.compareTrees(REPO_ROOT, temp, { generatedPaths });
          // The diagram twins' ONE execution face: the source against the artifact this
          // pass rendered. A byte comparison cannot speak for a tag, a citation or a copy
          // cell the renderer drops — both sides of that comparison move together.
          const mismatches = DiagramTwins.mismatchesOf(REPO_ROOT, renderings);
          if (mismatches.length > 0) {
            throw new Error(
              `the diagram sources and their rendered artifacts disagree:\n${mismatches.join("\n")}`,
            );
          }
          console.log("OK — emit fresh");
        } finally {
          rmSync(temp, { recursive: true, force: true });
        }
        return;
      }
      case "version-sync":
        VersionSync.run();
        return;
      case "check-retired-words": {
        // This subcommand is the probe's THIN entry: the six assertions, the comment stripper
        // and their sources live in `lib/retired-words.ts`. The tracked-file list is the one
        // real value read here — assertion ⑤'s domain is "the files git tracks".
        const trackedFiles = execFileSync("git", ["ls-files"], {
          cwd: REPO_ROOT,
          encoding: "utf8",
        })
          .split("\n")
          .filter((line) => line !== "");
        RetiredWords.run(RENAMED_TYPES, trackedFiles, RetiredWords.SCOPES);
        return;
      }
      default:
        process.stderr.write("usage: run <emit|emit-check|version-sync|check-retired-words>\n");
        process.exitCode = 2;
    }
  }
}

RunCli.main().catch((e: unknown) => {
  process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`);
  process.exit(1);
});
