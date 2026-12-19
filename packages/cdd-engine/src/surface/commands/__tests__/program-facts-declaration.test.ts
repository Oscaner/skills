// packages/cdd-engine/src/surface/commands/__tests__/program-facts-declaration.test.ts
// The program facts this slice declares, one arm per fact:
//
//   · A7 — `cdd --version` answers the package manifest's version plus one newline on the
//     standard stream, exit 0. Only a DIRECT caller pins this: the bytes come from the
//     library's own writer, so what is left to hold is the table row that reads that answer
//     as a success rather than a misuse;
//   · A8 — the help face's afterAll program-flags line carries the members the declaration
//     holds: the line is compared to the channel AND probed by a fault-injected row, so a
//     hand-written member list cannot pass;
//   · A3 — the manifest is the ONE source: the version string appears nowhere under `src/`;
//   · A4 — the `version` row exists, carries the `-V` alias and speaks for the program scope,
//     exactly as the `help` row does, AND its spelling and help cells are read by the consumer
//     face: the Options line renders them, and a fault-injected cell moves it;
//   · the version source itself — one class reading one URL, its depth pinned by reading
//     this package's own manifest, and its failure naming the path it could not read.
//
// Fixtures are self-contained (a `mkdtemp` directory), never this repository's state.

import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { Cli } from "../../index.ts";
import { Messages } from "../../words/messages.ts";
import { ARGV_CHANNEL, type ChannelArgRow } from "../declare.ts";
import { CommandTreeBuilder } from "../projection.ts";
import { VersionSource } from "../version-source.ts";

/** The `src/` root, three directories above this file's `__tests__/` home. */
const SRC_ROOT = fileURLToPath(new URL("../../../", import.meta.url));

/** This package's manifest, four directories above this file (the class reads it three above
 *  its own home in `commands/`). */
const MANIFEST = fileURLToPath(new URL("../../../../package.json", import.meta.url));

/** The scratch directory the two unreadable-manifest arms build their fixtures in. */
const SCRATCH = mkdtempSync(path.join(tmpdir(), "cdd-version-source-"));

afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }));

/** Every `.ts` file under a root, the test directories excluded — the scan A3 runs over. */
const tsFilesUnder = (root: string): readonly string[] =>
  readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : tsFilesUnder(full);
    return entry.name.endsWith(".ts") ? [full] : [];
  });

/** The pinned `en` translator this file's fixtures resolve the declaration's keys through. */
const translate = Messages.english().translate;

/** The program help bytes a fresh declaration-only tree prints — read off the tree's ONE
 *  owner, the same assembly the short circuit and the parse face print. */
const programHelp = (): string =>
  new CommandTreeBuilder(Messages.english().translate).programHelpText();

/** The Options-area line one flags spelling opens, whitespace normalised — a wrapped help line
 *  or a widened column must not decide this reading. */
const optionLine = (help: string, flags: string): string | undefined =>
  help
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .find((line) => line.startsWith(`${flags} `));

/** A capturing io pair over the surface — the two streams a direct caller observes. */
class Captured {
  readonly out: string[] = [];
  readonly err: string[] = [];
  readonly cli: Cli;

  constructor() {
    this.cli = new Cli({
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

describe("A7 — cdd --version", () => {
  it("answers the manifest's version, one newline, exit 0 — and nothing on the diagnostic stream", async () => {
    const harness = new Captured();
    const code = await harness.cli.run(["--version"]);
    // The declared exit-code table's `commander.version` row: without it the parse face's
    // normalization reads this answer as a misuse (exit 2 with an `error:` line).
    expect(code).toBe(0);
    expect(harness.stdout).toBe(`${new VersionSource().current()}\n`);
    expect(harness.stderr).toBe("");
  });
});

describe("A8 — the afterAll program-flags line", () => {
  it("carries exactly the program-scope rows' flag spellings, read off the declaration", () => {
    const help = programHelp();
    const line = help.split("\n").find((row) => row.includes("accepted at any position"));
    expect(line, "the help face states the program flags").toBeDefined();
    const members = (line ?? "").split(": ").pop()?.split(", ") ?? [];
    const declared = Object.values(ARGV_CHANNEL)
      .filter((row) => row.scope === "program")
      .map((row) => row.flag);
    // Both sides derive: a hand-written member list — even one whose content is right today
    // — cannot satisfy this equality while the declaration gains a program row.
    expect(members).toEqual(declared);
    // And every member is a flag the tree really registered, not merely a name the afterAll
    // sentence prints: the Options area above that line is where `commander`'s own
    // registration lands, so a declared row whose native option was never attached (`version`
    // without `.version()`) would be named below and offered nowhere.
    const optionArea = (line ?? "") === "" ? help : help.slice(0, help.indexOf(line ?? ""));
    for (const member of members)
      expect(optionArea, `the Options area offers ${member}`).toContain(member);
  });

  it("moves when the declaration moves — a hand-written member list cannot follow it", () => {
    // Fault injection, not a second assertion of the same bytes: the only way to observe
    // that this line READS the channel (rather than repeating a literal that happens to
    // match today, which the arm above cannot tell apart) is to change the value and watch
    // the byte move. The probe row is withdrawn in `finally`, so the shared declaration is
    // unchanged for every other test in this process.
    const table = ARGV_CHANNEL as Record<string, ChannelArgRow>;
    Reflect.set(table, "probeProgramFlag", {
      flag: "--probe-program-flag",
      type: "bool",
      values: [],
      scope: "program",
      help: "a fixture row no command declares",
    });
    try {
      const line = programHelp()
        .split("\n")
        .find((row) => row.includes("accepted at any position"));
      expect(line).toContain("--probe-program-flag");
    } finally {
      Reflect.deleteProperty(table, "probeProgramFlag");
    }
    expect(ARGV_CHANNEL.probeProgramFlag).toBeUndefined();
  });
});

describe("A3 — the manifest is the version's one source", () => {
  it("carries no version literal under src/ (test directories excepted)", () => {
    const version = new VersionSource().current();
    const files = tsFilesUnder(SRC_ROOT);
    expect(files.length).toBeGreaterThan(0);
    const offenders = files
      .filter((file) => readFileSync(file, "utf8").includes(version))
      .map((file) => path.relative(SRC_ROOT, file));
    expect(offenders).toEqual([]);
  });
});

describe("A4 — the version declaration row", () => {
  it("is in the channel, carries the -V alias and speaks for the program scope", () => {
    const row = ARGV_CHANNEL.version;
    expect(row, "the channel declares the version flag").toBeDefined();
    expect(row?.flag).toBe("--version");
    expect(row?.alias).toBe("-V");
    expect(row?.scope).toBe("program");
  });
});

describe("A4 — the version row's cells have a reader", () => {
  it("renders the row's alias, flag and help line in the Options area", () => {
    const row = ARGV_CHANNEL.version;
    // The library's own defaults (`-V, --version` · `output the version number`) are what the
    // face printed when the row's two cells were never read; asserting against the ROW is what
    // tells a reader's cells from a coincidental default.
    const line = optionLine(programHelp(), `${row.alias ?? ""}, ${row.flag}`);
    expect(line, "the Options area offers the declared version flag").toBe(
      `${row.alias}, ${row.flag} ${translate(row.help)}`,
    );
  });

  it("moves when the row moves — a mirrored spelling cannot follow it", () => {
    // Fault injection, as in the afterAll arm above: only a changed cell distinguishes a tree
    // that READS the row from one that repeats a literal matching today's value. Both cells
    // the finding named are moved, and both are withdrawn in `finally`.
    const row = ARGV_CHANNEL.version as { alias?: string; help: string };
    const declared = { alias: row.alias, help: row.help };
    Reflect.set(row, "alias", "-v");
    Reflect.set(row, "help", "a probe help line");
    try {
      const help = programHelp();
      expect(optionLine(help, "-v, --version")).toBe("-v, --version a probe help line");
      expect(optionLine(help, "-V, --version")).toBeUndefined();
    } finally {
      Reflect.set(row, "alias", declared.alias);
      Reflect.set(row, "help", declared.help);
    }
    expect(row.alias).toBe(declared.alias);
    expect(row.help).toBe(declared.help);
  });
});

describe("VersionSource", () => {
  it("reads this package's own manifest, three directories above the commands/ home", () => {
    const manifest = JSON.parse(readFileSync(MANIFEST, "utf8")) as {
      name?: string;
      version?: string;
    };
    // The depth is read, not eyeballed: the URL the class resolves IS this package's
    // manifest, so a level added or dropped fails here instead of shipping a wrong answer.
    expect(manifest.name).toBe("@oscaner-skills/cdd-engine");
    expect(new VersionSource().current()).toBe(manifest.version);
  });

  it("names the manifest path it cannot read", () => {
    const target = path.join(SCRATCH, "absent", "package.json");
    expect(() => new VersionSource(pathToFileURL(target)).current()).toThrow(target);
  });

  it("names the manifest path whose head carries no version field", () => {
    const target = path.join(SCRATCH, "no-version", "package.json");
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, JSON.stringify({ name: "fixture" }), "utf8");
    expect(() => new VersionSource(pathToFileURL(target)).current()).toThrow(target);
  });
});
