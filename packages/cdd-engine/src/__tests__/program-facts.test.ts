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
// One arm per acceptance row: A1 (the version byte), A2 (every declared spelling's answer
// outside a repository, plus the no-argument route), A5 (the positional asymmetry: a version
// behind a command answers the version, a node's `--help` still answers that node), A9 (the
// operand separator hands the argv back to the parse face), and the judgment-order neighbours.
//
// And one pin on the shape the short circuit shares with the parse face: the two execution
// paths answer the same bytes on every single-flag argv, and they disagree on exactly one
// argv by declaration — the arm below names that argv so the difference is not "repaired".

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it, vi } from "vitest";
import { Boot, main } from "../bin.ts";
import { detectHost } from "../env/process/host.ts";
import { CLI_COMMANDS, CLI_SECTIONS, type CliCommandSpec } from "../surface/commands/declare.ts";
import { CommandTreeBuilder } from "../surface/commands/projection.ts";
import { Cli } from "../surface/index.ts";
import { Messages } from "../surface/words/messages.ts";

/** This package's manifest — the version's ONE source, read at test time so no arm types it. */
const MANIFEST = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../package.json", import.meta.url)), "utf8"),
) as { version: string };

/** A scratch directory that is no git repository — the short circuit's own claim. */
const SCRATCH = mkdtempSync(path.join(tmpdir(), "cdd-program-facts-"));

afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }));

/** The program's help block, read off the declaration's ONE owner — the same assembly a
 *  parse-face help request prints, so an arm that compares the short circuit to it is
 *  comparing two executions of one assembly rather than two help texts. */
const programHelp = (): string =>
  new CommandTreeBuilder(Messages.english().translate).programHelpText();

/** One declared help section's heading, as the program help prints it. */
const helpSectionTitle = (key: string): string => Messages.english().translate(key);

/** Every declared command node, group members flattened (the nodes the program help's Examples
 *  section draws from — a leaf emits its example on its own node, not on the program). */
const allCommandSpecs = (specs: readonly CliCommandSpec[]): readonly CliCommandSpec[] =>
  specs.flatMap((spec) => [spec, ...allCommandSpecs(spec.members ?? [])]);

/** One invocation's two streams, as a caller observes them. */
class Answer {
  readonly out: string[] = [];
  readonly err: string[] = [];

  /** The streams this answer captures, handed to whichever face is driving. */
  get streams(): { stdout: (text: string) => void; stderr: (text: string) => void } {
    return {
      stdout: (text) => this.out.push(text),
      stderr: (text) => this.err.push(text),
    };
  }

  /** Run one argv through the exported entry — the boot-level face, seams substituted.
   *  The update hint's gate is closed and its transport is a substitute on EVERY boot arm:
   *  a version arm must read the same bytes on a developer's terminal as it does in CI, and
   *  a real transport would answer a registry rather than the bytes this class asserts. */
  async run(argv: readonly string[], locale = "en"): Promise<number> {
    return main(argv, {
      io: this.streams,
      hostEnv: { CDD_LOCALE: locale },
      stderrIsTTY: false,
      registry: async () => ({ kind: "unanswered", reason: "connection" }),
    });
  }

  /** Run one argv on the parse face directly — the execution path a caller reaching past
   *  the entry takes, with no short circuit in front of it. */
  async runOnParseFace(argv: readonly string[]): Promise<number> {
    return new Cli({ io: this.streams, translate: Messages.english().translate }).run(argv);
  }

  get stdout(): string {
    return this.out.join("");
  }

  get stderr(): string {
    return this.err.join("");
  }
}

/** Each answer both faces can be asked: the single flags the short circuit owns, and the
 *  no-argument route. Two faces agreeing byte for byte on these is the equivalence D7 claims. */
const SINGLE_FLAG_ARGV: readonly (readonly string[])[] = [
  ["--help"],
  ["-h"],
  ["--version"],
  ["-V"],
  ["help"],
  [],
];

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
  it("answers every declared spelling with its bytes and main([]) with the help block on the error stream", async () => {
    const cwd = process.cwd();
    process.chdir(SCRATCH);
    try {
      // EVERY spelling the declaration carries, primary and complement alike: the alias is
      // where the short circuit and the parse face can part ways, so naming it here is what
      // makes this arm catch a judgment narrowed to the primary flag alone.
      for (const argv of [["--version"], ["-V"]] as const) {
        const answer = new Answer();
        expect(await answer.run(argv)).toBe(0);
        expect(answer.stdout).toBe(VERSION_BYTES);
        expect(answer.stderr).toBe("");
      }

      const help = programHelp();
      for (const argv of [["--help"], ["-h"], ["help"]] as const) {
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
      for (const section of CLI_SECTIONS) {
        expect(nothing.stderr).toContain(helpSectionTitle(section.title));
      }
      expect(nothing.stderr).toContain("--version");
    } finally {
      process.chdir(cwd);
    }
  });
});

describe("A2 — the owner of the help block", () => {
  it("prints whatever the declaration's owner answers — a fault-injected empty block reaches the caller", async () => {
    // Fault injection, not a second reading of the same bytes: the only way to tell "the short
    // circuit reads the owner" from "the short circuit assembles its own copy that happens to
    // match today" is to move the owner's answer and watch the printed byte move with it. The
    // real method is restored in `finally`, so every other arm in this process is unaffected.
    const owner = vi.spyOn(CommandTreeBuilder.prototype, "programHelpText").mockReturnValue("");
    try {
      for (const argv of [["--help"], ["help"]] as const) {
        const answer = new Answer();
        expect(await answer.run(argv)).toBe(0);
        expect(answer.stdout).toBe("");
      }
      const nothing = new Answer();
      expect(await nothing.run([])).toBe(2);
      expect(nothing.stdout).toBe("");
      expect(nothing.stderr).toBe("");
    } finally {
      owner.mockRestore();
    }
    // The owner answers a block again, so the empty block above was the injection's answer.
    expect(programHelp().length).toBeGreaterThan(0);
  });
});

describe("A5 — the positional asymmetry", () => {
  it("answers the version behind a command, without running that command", async () => {
    const answer = new Answer();
    // `spec check` answers a usage error with no path when it runs; the version byte and an
    // empty error stream say it never did.
    expect(await answer.run(["spec", "check", "--version"])).toBe(0);
    expect(answer.stdout).toBe(VERSION_BYTES);
    expect(answer.stderr).toBe("");
  });

  it("hands a command's --help to the parse face, which answers that NODE", async () => {
    const answer = new Answer();
    expect(await answer.run(["spec", "review", "--help"])).toBe(0);
    expect(answer.stdout.split("\n")[0]).toBe("Usage: cdd spec review [options] <path>");
    expect(answer.stderr).toBe("");
  });
});

describe("the program help — seven group sections and the declared examples", () => {
  it("prints the seven sections in order, lists no retired group word as a command and prints every declared example", () => {
    const help = programHelp();
    const headings = CLI_SECTIONS.map((section) => helpSectionTitle(section.title));
    const positions = headings.map((heading) => help.indexOf(`\n${heading}\n`));
    for (const [index, position] of positions.entries()) {
      expect(position, `section ${headings[index]} is printed`).toBeGreaterThan(-1);
      if (index > 0) expect(position).toBeGreaterThan(positions[index - 1] ?? -1);
    }
    for (const retired of ["round", "inspect", "base", "schema"]) {
      expect(help, `${retired} is no command line`).not.toMatch(
        new RegExp(`^ {2}${retired}\\b`, "m"),
      );
    }
    for (const retired of ["Work rounds", "Read faces", "Artifacts", "Bootstrap"]) {
      expect(help, `retired section ${retired} is gone`).not.toContain(retired);
    }
    const declaredExamples = allCommandSpecs(CLI_COMMANDS).filter(
      (spec) => spec.example !== undefined,
    );
    const examples = help.slice(help.indexOf("Examples:")).split("\n");
    const exampleLines = examples.filter((line) => line.startsWith("  cdd "));
    expect(exampleLines).toHaveLength(declaredExamples.length);
    for (const line of exampleLines) {
      expect(line).not.toMatch(/cdd (round|inspect) /);
      expect(line).not.toContain("--type");
    }
  });
});

describe("the retired group words — unknown commands, no alias", () => {
  it("answers every retired group word with commander's unknown-command refusal, exit 2, nothing on stdout", async () => {
    for (const old of ["round", "inspect", "base", "schema"] as const) {
      const answer = new Answer();
      expect(await answer.run([old]), old).toBe(2);
      expect(answer.stdout, old).toBe("");
      expect(answer.stderr, old).toContain(`error: unknown command '${old}'`);
    }
  });

  it("answers --version first, and lets a leading --help answer the program help", async () => {
    const version = new Answer();
    expect(await version.run(["implement", "--version"])).toBe(0);
    expect(version.stdout).toBe(VERSION_BYTES);
    expect(version.stderr).toBe("");

    const both = new Answer();
    expect(await both.run(["--help", "--version"])).toBe(0);
    expect(both.stdout).toBe(programHelp());
    expect(both.stderr).toBe("");
  });

  it("keeps an unknown first word as commander's unknown-command usage error, exit 2", async () => {
    // Prototype names are the neighbours that catch a plain-object lookup: `constructor` and
    // `__proto__` resolve on `Object.prototype` while being neither active nor retired words.
    for (const word of ["nope", "constructor", "__proto__"] as const) {
      const answer = new Answer();
      expect(await answer.run([word]), word).toBe(2);
      expect(answer.stderr, word).toContain(`unknown command '${word}'`);
    }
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

describe("D7 — the two execution paths", () => {
  it("answers the same bytes and exit code on both faces for every single-flag argv", async () => {
    for (const argv of SINGLE_FLAG_ARGV) {
      const boot = new Answer();
      const parse = new Answer();
      const bootCode = await boot.run(argv);
      const parseCode = await parse.runOnParseFace(argv);
      // The argv rides in the object, so a mismatch names the argv it came from.
      expect(parseCode).toBe(bootCode);
      expect({ argv: [...argv], stdout: parse.stdout, stderr: parse.stderr }).toEqual({
        argv: [...argv],
        stdout: boot.stdout,
        stderr: boot.stderr,
      });
    }
  });

  // The one argv the two faces are DECLARED to disagree on: the judgment order is the short
  // circuit's (D4), while the parse face's commander handles --version during option parsing.
  // Pinned rather than repaired — the asymmetry is the design, not a defect.
  it("answers the help on the boot face and the version on the parse face when both flags lead", async () => {
    const boot = new Answer();
    expect(await boot.run(["--help", "--version"])).toBe(0);
    expect(boot.stdout).toBe(programHelp());
    expect(boot.stderr).toBe("");

    const parse = new Answer();
    expect(await parse.runOnParseFace(["--help", "--version"])).toBe(0);
    expect(parse.stdout).toBe(VERSION_BYTES);
    expect(parse.stderr).toBe("");
  });
});

describe("the zh-CN boot short circuit", () => {
  const zh = Messages.of("zh-CN").translate;

  it("renders the --help and no-args program help from the zh-CN cli catalog", async () => {
    const description = zh("cli.program.description");
    const heading = zh("cli.help.examplesHeading");
    const englishDescription = Messages.english().translate("cli.program.description");
    expect(description).not.toBe(englishDescription);

    for (const argv of [["--help"], ["-h"], ["help"]] as const) {
      const answer = new Answer();
      expect(await answer.run(argv, "zh-CN")).toBe(0);
      expect(answer.stdout).toContain(description);
      expect(answer.stdout).toContain(heading);
      expect(answer.stdout).toContain(zh("cli.command.wave.description"));
      expect(answer.stdout).toContain(zh("cli.command.spec.description"));
      expect(answer.stdout).not.toContain(englishDescription);
      expect(answer.stderr).toBe("");
    }

    const nothing = new Answer();
    expect(await nothing.run([], "zh-CN")).toBe(2);
    expect(nothing.stdout).toBe("");
    expect(nothing.stderr).toContain(description);
    expect(nothing.stderr).toContain(heading);
    expect(nothing.stderr).toContain(zh("cli.command.wave.description"));
    expect(nothing.stderr).not.toContain(englishDescription);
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

describe("the declared boot flags — Boot#needsRun over the node path", () => {
  /** The spec's run-dependent roster: the node paths a graph is composed for. The paths
   *  exercised below are walked off the declaration, so a node it gains joins the coverage
   *  without a second list. */
  const RUN_NODES: readonly string[] = [
    "spec review",
    "spec fix",
    "spec board",
    "plan review",
    "plan fix",
    "plan board",
    "plan base",
    "wave implement",
    "wave review",
    "wave fix",
    "branch review",
    "branch fix",
  ];

  /** Every node path the declaration carries — top-level, members and leaves alike. */
  const declaredPaths = (
    specs: readonly CliCommandSpec[],
    prefix: readonly string[] = [],
  ): readonly string[] =>
    specs.flatMap((spec) => {
      const segments = [...prefix, spec.name];
      const path = segments.join(" ");
      return [
        path,
        ...(spec.members === undefined ? [] : declaredPaths(spec.members, segments)),
        ...(spec.leaves ?? []).map((leaf) => [...segments, leaf.name].join(" ")),
      ];
    });

  it("answers true only for the run-dependent paths and their leaves, and false for the neighbours", () => {
    const paths = declaredPaths(CLI_COMMANDS);
    // The walk covers both answers and the named negatives, so one constant cannot pass.
    for (const path of [
      ...RUN_NODES,
      "spec",
      "plan",
      "decision",
      "wave",
      "branch",
      "spec check",
      "spec schema",
      "plan check",
      "plan schema",
      "decision land",
      "decision check",
      "decision board",
      "decision schema",
      "prune",
      "init",
    ]) {
      expect(paths, path).toContain(path);
    }
    for (const path of paths) {
      const expected =
        RUN_NODES.includes(path) || RUN_NODES.some((node) => path.startsWith(`${node} `));
      expect(Boot.needsRun(path.split(" ")), path).toBe(expected);
    }
  });

  it("reads the node path past a declared program flag at any position", () => {
    // Program-scope flags are accepted at any position, so a legal argv may put one ahead of
    // or between the command words; the chain must still find the node it names.
    expect(
      Boot.needsRun(["--dry-run", "wave", "implement", "--tasks", "1", "--plan", "p.md"]),
    ).toBe(true);
    expect(Boot.needsRun(["--dry-run", "spec", "board", "p.md"])).toBe(true);
    expect(Boot.needsRun(["--dry-run", "spec", "check", "p.md"])).toBe(false);
    // Between the group node and its member: the member is still the node the argv names.
    expect(Boot.needsRun(["wave", "--dry-run", "implement"])).toBe(true);
    expect(Boot.needsRun(["spec", "--dry-run", "board"])).toBe(true);
    expect(Boot.needsRun(["spec", "--dry-run", "check"])).toBe(false);
    expect(
      Boot.needsRun(["--harness=pi", "wave", "implement", "--tasks", "1", "--plan", "p.md"]),
    ).toBe(true);
    expect(
      Boot.needsRun(["--harness", "pi", "wave", "implement", "--tasks", "1", "--plan", "p.md"]),
    ).toBe(true);
  });
});

describe("the --harness host pin at boot", () => {
  /** Boot one argv with a counting probe and an opposite-host marker in the environment. */
  const boot = async (
    argv: readonly string[],
  ): Promise<{
    readonly code: number;
    readonly stdout: string;
    readonly stderr: string;
    readonly probes: number;
  }> => {
    const out: string[] = [];
    const err: string[] = [];
    let probes = 0;
    const code = await main(argv, {
      io: { stdout: (text) => out.push(text), stderr: (text) => err.push(text) },
      hostEnv: { CDD_LOCALE: "en", CLAUDE_CODE_SESSION_ID: "abc" },
      hostProbe: (view) => {
        probes += 1;
        return detectHost(view);
      },
      stderrIsTTY: false,
      registry: async () => ({ kind: "unanswered", reason: "connection" }),
    });
    return { code, stdout: out.join(""), stderr: err.join(""), probes };
  };

  it("pins the host before Env construction on both spellings and positions", async () => {
    for (const argv of [
      ["init", "--harness", "pi", "--dry-run"],
      ["--harness", "pi", "init", "--dry-run"],
      ["init", "--harness=pi", "--dry-run"],
      ["--harness=pi", "init", "--dry-run"],
    ] as const) {
      const result = await boot(argv);
      expect(result.code, argv.join(" ")).toBe(0);
      expect(result.stdout, argv.join(" ")).toContain("(pi ·");
      expect(result.probes, argv.join(" ")).toBe(0);
    }
  });

  it("takes the last value for both the pin and the parsed flag", async () => {
    const result = await boot(["--harness", "claude", "init", "--dry-run", "--harness", "pi"]);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain("(pi ·");
    expect(result.probes).toBe(0);
  });

  it("does not pin an unknown value and leaves it to the enum refusal", async () => {
    const result = await boot(["init", "--harness", "bogus", "--dry-run"]);
    expect(result.code).toBe(2);
    expect(result.stderr).toContain("claude | pi");
    expect(result.probes).toBe(1);
  });
});
