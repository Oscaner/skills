// packages/cdd-engine/src/__tests__/program-facts.test.ts
// The boot-level program-fact short circuit — the questions the argv asks about the CLI
// itself, answered before any collaborator exists.
//
// INVARIANT — the answer depends on the argv and the declaration alone: no repository, no
// document, no clock. The fixture that proves it is a directory that is no repository at all,
// which is why the arms below `chdir` into a `mkdtemp` home and read the same bytes the
// command reads anywhere (the symptom the short circuit replaces was this argv failing on
// `RepoRoot.of`).
//
// One arm per acceptance row: A1 (the version byte), A2 (the three answers outside a
// repository plus the no-argument route), A5 (the positional asymmetry: a version behind a
// command answers the version, a node's `--help` still answers that node), A9 (the operand
// separator hands the argv back to the parse face), and the judgment-order neighbours.

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { main } from "../bin.ts";
import { CommandTreeBuilder } from "../surface/commands/projection.ts";

/** This package's manifest — the version's ONE source, read at test time so no arm types it. */
const MANIFEST = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../package.json", import.meta.url)), "utf8"),
) as { version: string };

/** A scratch directory that is no git repository — the short circuit's own claim. */
const SCRATCH = mkdtempSync(path.join(tmpdir(), "cdd-program-facts-"));

afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }));

/** The program's help block, read off the declaration's own tree the way the parse face
 *  prints it (the help information plus the declared afterAll texts). */
const programHelp = (): string => {
  const program = new CommandTreeBuilder().program;
  const written: string[] = [];
  program.configureOutput({
    writeOut: (text) => written.push(text),
    writeErr: (text) => written.push(text),
  });
  program.outputHelp();
  return written.join("");
};

/** One invocation's two streams, as a caller observes them. */
class Answer {
  readonly out: string[] = [];
  readonly err: string[] = [];

  /** Run one argv through the exported entry — the boot-level face, seams substituted. */
  async run(argv: readonly string[]): Promise<number> {
    return main(argv, {
      io: { stdout: (text) => this.out.push(text), stderr: (text) => this.err.push(text) },
    });
  }

  get stdout(): string {
    return this.out.join("");
  }

  get stderr(): string {
    return this.err.join("");
  }
}

/** The version byte the command answers: the manifest's value plus exactly one newline. */
const VERSION_BYTES = `${MANIFEST.version}\n`;

describe("A1 — the version byte", () => {
  it("answers the package manifest's version, one line, exit 0, nothing on the error stream", async () => {
    const answer = new Answer();
    expect(await answer.run(["--version"])).toBe(0);
    expect(answer.stdout).toBe(VERSION_BYTES);
    expect(answer.stdout.split("\n")).toHaveLength(2);
    expect(answer.stderr).toBe("");
  });
});

describe("A2 — the answers outside a repository", () => {
  it("answers --version · --help · help with their bytes and main([]) with the help block on the error stream", async () => {
    const cwd = process.cwd();
    process.chdir(SCRATCH);
    try {
      const version = new Answer();
      expect(await version.run(["--version"])).toBe(0);
      expect(version.stdout).toBe(VERSION_BYTES);

      const help = programHelp();
      for (const argv of [["--help"], ["help"]] as const) {
        const answer = new Answer();
        expect(await answer.run(argv)).toBe(0);
        expect(answer.stdout).toBe(help);
        expect(answer.stderr).toBe("");
      }

      const nothing = new Answer();
      expect(await nothing.run([])).toBe(2);
      expect(nothing.stdout).toBe("");
      expect(nothing.stderr).toBe(help);
      // The block is the tree's own: the header, the command list and the derived program
      // flags — a second, hand-written help text would have to reproduce all three.
      expect(nothing.stderr.startsWith("Usage: cdd")).toBe(true);
      expect(nothing.stderr).toContain("Commands:");
      expect(nothing.stderr).toContain("--version");
    } finally {
      process.chdir(cwd);
    }
  });
});

describe("A5 — the positional asymmetry", () => {
  it("answers the version behind a command, without running that command", async () => {
    const answer = new Answer();
    // `check` with no `--spec` answers a usage error when it runs; the version byte and an
    // empty error stream say it never did.
    expect(await answer.run(["check", "--version"])).toBe(0);
    expect(answer.stdout).toBe(VERSION_BYTES);
    expect(answer.stderr).toBe("");
  });

  it("hands a command's --help to the parse face, which answers that NODE", async () => {
    const answer = new Answer();
    expect(await answer.run(["review", "--help"])).toBe(0);
    expect(answer.stdout.split("\n")[0]).toBe("Usage: cdd review [options]");
    expect(answer.stderr).toBe("");
  });
});

describe("A9 — the operand separator", () => {
  it("hands a version behind -- back to the parse face, which answers a usage error", async () => {
    const answer = new Answer();
    expect(await answer.run(["--", "--version"])).toBe(2);
    expect(answer.stdout).toBe("");
    expect(answer.stderr).toContain("error:");
    expect(answer.stderr).not.toContain(MANIFEST.version);
  });
});

describe("the judgment order's neighbours", () => {
  it("answers the help when the help flag leads, whatever trails it", async () => {
    const answer = new Answer();
    expect(await answer.run(["--help", "--version"])).toBe(0);
    expect(answer.stdout).toBe(programHelp());
  });

  it("answers the version when it leads — the help flag's place is the FIRST word only", async () => {
    const answer = new Answer();
    expect(await answer.run(["--version", "--help"])).toBe(0);
    expect(answer.stdout).toBe(VERSION_BYTES);
  });
});
