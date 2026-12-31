// packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts
// The command face's pins — one group per fact this slice owns:
//
//   · the declaration: one flag spelling per row, the seven document-scope groups, the
//     scope rows derived from the command scopes, and no flag row carrying a reason of its
//     own (a reason on a flag row would be a field no reader reaches);
//   · the shells: each does three things — read the parsed cells, call ONE entry, hand
//     the value over — with the `schema` shell the one declared two-entry exception;
//   · the three misuse layers, kept apart because their bytes are: the parse layer's single
//     line, the conditional-required layer's single line, and the body layer's usage line
//     plus `error:`;
//   · the usage line is the command node's own first help line, so the two-byte family has
//     one derivation;
//   · the exit-code table: help 0, refusal 1, misuse 2, unknown command 2;
//   · the declaration's alignment with the usage union: every byte row's producer resolves,
//     and every scope row translates into the ONE scope-rejection member;
//   · the `init` wiring: one `onStep` per step, before its spawn, and the failure report on
//     stderr with `apply`'s own exit code;
//   · the skeleton landing: the shell hands the target over and the file appears.
//
// A shell pin drives the shell over a STUB entry: the point of a shell is that it adds
// nothing, so a stub that records its call is the sharper instrument than a real graph.

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { IntlMessageFormat } from "intl-messageformat";
import { describe, expect, it } from "vitest";
import { Documents } from "../../../docs/index.ts";
import { MAX_TASKS_PER_WAVE } from "../../../docs/judging/wave-width.ts";
import type { RepoPath } from "../../../env/paths/root.ts";
import type { ProvisionRequest, ProvisionStep } from "../../../env/provision/init.ts";
import type { BaseArtifact, BaseRead, BaseWrite } from "../../../env/workspace/base-artifact.ts";
import { CatalogLoader } from "../../../locale/index.ts";
import type { FrameFacts, FrameRequest } from "../../../run/advance/frame.ts";
import { AdvanceReads } from "../../../run/advance/reads.ts";
import type { CheckedRow, PreFlightVerdict } from "../../../run/gate/preflight.ts";
import type {
  AdvanceOutcome,
  BoardOutcome,
  NextHop,
  PreviewOutcome,
  Run,
  StepResult,
} from "../../../run/index.ts";
import type { RoundEnd } from "../../../run/ledger/ledger.ts";
import { Cli, FAILURE_REASONS, USAGE_BYTES } from "../../index.ts";
import type { InitLine } from "../../render/init.ts";
import { Messages } from "../../words/messages.ts";
import { BaseCommand } from "../base.ts";
import { BoardCommand } from "../board.ts";
import {
  ARGV_CHANNEL,
  CLI_COMMANDS,
  type CliCommandSpec,
  type CliOutcome,
  CliPath,
  type CommandReporter,
  type ParsedCommand,
  REQUIRED_GROUPS,
  SCOPE_ROWS,
} from "../declare.ts";
import { FixCommand } from "../fix.ts";
import { ImplementCommand } from "../implement.ts";
import { InitCommand } from "../init.ts";
import { CommandTreeBuilder, ScopeGuard } from "../projection.ts";
import { ReviewCommand } from "../review.ts";
import { SchemaCommand } from "../schema.ts";

/** The pinned `en` translator every fixture constructs its readers with. */
const translate = Messages.english().translate;

/** Every declared command node, groups and members included, in declaration order. */
const allCommands = (specs: readonly CliCommandSpec[] = CLI_COMMANDS): readonly CliCommandSpec[] =>
  specs.flatMap((spec) => [spec, ...allCommands(spec.members ?? [])]);

/** One declared node by its word, wherever it sits in the tree. */
const commandNamed = (name: string): CliCommandSpec | undefined =>
  allCommands().find((spec) => spec.name === name);

/** One parsed invocation, as a shell reads it — the shape every shell pin starts from. */
const parsed = (over: Partial<ParsedCommand> = {}): ParsedCommand => ({
  commandPath: "wave implement",
  leaf: null,
  args: {},
  positionals: [],
  dryRun: false,
  ...over,
});

/** A recording output face — the shell hands values here, so a pin can assert the value's
 *  identity rather than its bytes. */
class RecordingReporter implements CommandReporter {
  readonly outcomes: { readonly outcome: CliOutcome; readonly commandPath: string }[] = [];
  readonly progressLines: string[] = [];

  report(outcome: CliOutcome, commandPath: string): number {
    this.outcomes.push({ outcome, commandPath });
    return 0;
  }

  progress(lines: readonly InitLine[]): void {
    void lines;
  }

  checksDisplayOf(checks: string | undefined): { readonly checks: "failed" | "all" } {
    return { checks: checks === "all" ? "all" : "failed" };
  }
}

/** A recording progress face — the `init` shell writes one line per step here. */
class StepReporter extends RecordingReporter {
  readonly writes: string[] = [];

  override progress(lines: readonly InitLine[]): void {
    for (const line of lines) this.writes.push(line.text.trim().split("\n")[0] ?? "");
  }
}

/** The entries a shell stub records — the ONE call each shell is allowed. */
interface RunCalls {
  readonly advance: FrameRequest[];
  readonly preview: FrameRequest[];
}

/** A `Run` stand-in answering one fixed value per entry. */
const stubRun = (
  calls: RunCalls,
  answers: { advance?: AdvanceOutcome; preview?: PreviewOutcome } = {},
): Run =>
  ({
    advance: async (request: FrameRequest) => {
      calls.advance.push(request);
      return answers.advance ?? { kind: "usage", reason: { kind: "read-failure", target: "x.md" } };
    },
    previewOf: async (request: FrameRequest) => {
      calls.preview.push(request);
      return answers.preview ?? { kind: "usage", reason: { kind: "read-failure", target: "x.md" } };
    },
  }) as unknown as Run;

/** One dispatch step's own result, as the surface hands it back — the value a stub advances
 *  with when a pin is about the capsule and not about the round. */
const DISPATCH_RESULT: StepResult = {
  code: 0,
  log: "round.log",
  termination: null,
  brief: "",
  round: {
    op: "implement",
    cycle: 1,
    attempt: 1,
    dispatchBase: null,
    verdict: { treeClean: true, targetAction: true },
    violations: [],
  } as never,
  route: { kind: "review" },
};

/** One round's ending, as the step hands it over — the cell the capsule reads instead of
 *  inferring how the round stopped. `completed` is the word that says it ran to the end. */
const ROUND_END: RoundEnd = {
  cause: "completed",
  logPath: "round.log",
  logTail: { kind: "tail", lines: [] },
};

/** The same dispatch result booked under the JUDGE plane's op (`branch-review` folds to the
 *  same word) — the plane the capsule's carrier cell is judged on. */
const REVIEW_RESULT: StepResult = {
  ...DISPATCH_RESULT,
  round: { ...DISPATCH_RESULT.round, op: "review" },
};

/** One line's next hop — the object both the capsule and the board render, so the pin asserts
 *  the two route rows come from ONE value. */
const REVIEW_HOP: NextHop = {
  face: "spec",
  target: { type: "spec", id: "docs/kairos/specs/p9-design.md" },
  hop: "review",
  to: null,
  reason: "task-open",
  route: { kind: "review" },
};

/** The empty hop — a board row carries one, never null. */
const NO_HOP: NextHop = {
  face: null,
  target: null,
  hop: null,
  to: null,
  reason: "task-open",
  route: null,
};

/** A capturing io pair and the surface over it. */
class Harness {
  readonly out: string[] = [];
  readonly err: string[] = [];
  readonly cli: Cli;

  constructor(options: ConstructorParameters<typeof Cli>[0] = {}) {
    this.cli = new Cli({
      translate,
      ...options,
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

describe("the declaration", () => {
  it("declares the grouped command tree and one row per flag spelling", () => {
    expect(CLI_COMMANDS.map((spec) => spec.name)).toEqual([
      "spec",
      "plan",
      "decision",
      "wave",
      "branch",
      "prune",
      "init",
    ]);
    const membersOf = (name: string): readonly string[] | undefined =>
      commandNamed(name)?.members?.map((member) => member.name);
    const documentMembers = ["check", "review", "fix", "board", "schema"];
    expect(membersOf("spec")).toEqual(documentMembers);
    expect(membersOf("plan")).toEqual([...documentMembers, "base"]);
    expect(membersOf("decision")).toEqual(["land", "check", "board", "schema"]);
    expect(membersOf("wave")).toEqual(["implement", "review", "fix"]);
    expect(membersOf("branch")).toEqual(["review", "fix"]);
    expect(
      commandNamed("plan")
        ?.members?.find((member) => member.name === "base")
        ?.leaves?.map((leaf) => leaf.name),
    ).toEqual(["get", "set"]);
    // One spelling per flag: two rows claiming `--plan` would be two declarations of one
    // option, which is exactly the drift the single surface exists to prevent.
    const spells = Object.values(ARGV_CHANNEL).map((row) => row.flag);
    expect(new Set(spells).size).toBe(spells.length);
  });

  it("declares no --type flag — the group word carries the type", () => {
    expect(Object.values(ARGV_CHANNEL).map((row) => row.flag)).not.toContain("--type");
  });

  it("carries every declared key in the channel and every non-program channel row on a command", () => {
    const declared = new Set<string>();
    for (const spec of allCommands()) {
      for (const key of spec.keys) declared.add(key.key);
      for (const leaf of spec.leaves ?? []) for (const key of leaf.keys) declared.add(key.key);
    }
    expect([...declared].filter((key) => ARGV_CHANNEL[key] === undefined)).toEqual([]);
    const orphan = Object.entries(ARGV_CHANNEL)
      .filter(([key, row]) => !declared.has(key) && row.scope !== "program")
      .map(([key]) => key);
    expect(orphan).toEqual([]);
  });

  it("covers every conditional-required row and names only declared command paths", () => {
    // `REQUIRED_GROUPS` is hand-written, so this assertion is what keeps a rename whole: a
    // row left on an old command path answers no flags and lets the miss through.
    expect(Object.keys(REQUIRED_GROUPS).sort()).toEqual([
      "branch fix",
      "branch review",
      "wave fix",
      "wave review",
    ]);
    for (const [path, flags] of Object.entries(REQUIRED_GROUPS)) {
      expect(flags, path).toContain("--plan");
    }
    expect(REQUIRED_GROUPS["branch fix"]).toEqual(["--reviews", "--plan"]);
  });

  it("derives the scope rows from the command scopes, keyed by full node path", () => {
    expect(SCOPE_ROWS.map((row) => row.commandPath)).toEqual([
      "spec",
      "spec check",
      "spec board",
      "spec schema",
      "plan",
      "plan check",
      "plan board",
      "plan schema",
      "plan base",
      "plan base get",
      "plan base set",
      "decision",
      "decision land",
      "decision check",
      "decision board",
      "decision schema",
      "wave",
      "branch",
      "prune",
    ]);
    expect(SCOPE_ROWS.every((row) => row.flag === ARGV_CHANNEL.dryRun.flag)).toBe(true);
    const guard = new ScopeGuard();
    for (const row of SCOPE_ROWS) {
      const rejection = guard.rejectionOf({ commandPath: row.commandPath, dryRun: true });
      expect(rejection?.reason.kind).toBe("dry-run-scope");
    }
    // The preview-capable command and the dispatch members take the flag.
    for (const commandPath of ["wave implement", "wave review", "branch review", "init"]) {
      expect(guard.rejectionOf({ commandPath, dryRun: true })).toBeNull();
    }
    // The read face's explicit expectation: `spec check` is a `pure` node, so `--dry-run`
    // is a usage rejection. Pinned by full path so a regression to the old bare word fails.
    expect(guard.rejectionOf({ commandPath: "spec check", dryRun: true })?.reason.kind).toBe(
      "dry-run-scope",
    );
    expect(commandNamed("check")?.keys.map((key) => key.key)).toEqual([]);
    expect(commandNamed("check")?.positionals?.map((arg) => arg.key)).toEqual(["path"]);
  });

  it("binds no reason onto a flag row — the declaration declares and does not fill", () => {
    // The parse layer and the conditional-required layer answer at parse time through
    // commander's own bytes; a `reason` cell on a flag row would be a field no reader
    // reaches, because no body-layer member is produced from a flag.
    for (const row of Object.values(ARGV_CHANNEL)) {
      expect(Object.keys(row).sort()).not.toContain("reason");
    }
  });

  it("describes the board's depth axis by row family, and names every depth it declares", () => {
    const row = ARGV_CHANNEL.detail;
    expect(row.type).toBe("enum");
    const help = translate(row.help);
    // Every declared depth is named, read off the row's own `values`: a renamed stop cannot
    // leave the sentence describing a face nobody can ask for.
    for (const value of row.values) expect(help).toContain(`${value} (`);
    // The sentence names the ROW FAMILIES a reader sees on the screen (the header, the
    // contract rows, the table, the fact block, the artifact rows, the legend), never the
    // module that prints them: an internal symbol is CamelCase or `#`-prefixed, and neither
    // shape belongs on a face whose whole job is to describe the output.
    expect(help.match(/\b[A-Za-z]*[A-Z][A-Za-z]*\b/g) ?? []).toEqual([]);
    expect(help.includes("#")).toBe(false);
  });

  it("names the same `brief` row families in `--help` and in the display docstring", () => {
    // §1.3's `brief` column, as the FAMILY NAMES a consumer reads: the families marked 「印」.
    // The roster is spelled here because the spec is prose; what this arm holds is that the two
    // consumer-visible enumerations carry the same set — a family short on either face is a
    // reader taught a screen that is not there.
    const printed = ["the header", "the conclusion segment", "the contract rows"];
    // The families `brief` folds. Naming one inside the parenthetical would teach the fold the
    // wrong way round, so each is a zero-hit here.
    const folded = ["table", "phase", "fact block", "notes", "stuck:", "artifact", "legend"];
    // The docstring is a comment block: its line prefixes are whitespace, never bytes of the
    // literal, so both sides are folded the same way before they are compared.
    const fold = (text: string): string =>
      text
        .replace(/\s*\*\s*/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    const parenthetical = (text: string): string => /`?brief`? \(([^)]*)\)/.exec(text)?.[1] ?? "";
    const help = fold(parenthetical(translate(ARGV_CHANNEL.detail.help)));
    const docstring = fold(parenthetical(readFileSync(fileOf("surface/render/board.ts"), "utf8")));
    for (const [where, text] of [
      ["--help", help],
      ["BoardDisplay", docstring],
    ] as const) {
      expect(text, `${where}: the brief enumeration is missing`).not.toBe("");
      for (const family of printed) expect(text, `${where}: ${family}`).toContain(family);
      for (const family of folded) expect(text, `${where}: ${family}`).not.toContain(family);
    }
    // ONE literal in two places: a rewrite at one site may not leave the other describing a
    // different screen.
    expect(docstring).toBe(help);
  });
});

describe("the --harness program flag", () => {
  /** Run one `--harness` argv through the parse face with a stub provisioner. */
  const runInit = async (
    argv: readonly string[],
  ): Promise<{
    readonly code: number;
    readonly hosts: readonly string[];
    readonly stderr: string;
  }> => {
    const hosts: string[] = [];
    const harness = new Harness({
      provisioner: {
        plan: (host: string) => {
          hosts.push(host);
          return [];
        },
        apply: async () => ({ kind: "green" as const }),
      } as never,
    });
    const code = await harness.cli.run(argv);
    return { code, hosts, stderr: harness.stderr };
  };

  it("declares harness as a program-scope row and drops it from init's own keys", () => {
    expect(ARGV_CHANNEL.harness.scope).toBe("program");
    expect(commandNamed("init")?.keys.map((key) => key.key)).toEqual([
      "update",
      "includeRecommends",
    ]);
  });

  it("lists --harness in the program flags and registers it once on init --help", async () => {
    const line =
      new CommandTreeBuilder(translate)
        .programHelpText()
        .split("\n")
        .find((row) => row.includes("accepted at any position")) ?? "";
    expect(line).toContain(ARGV_CHANNEL.harness.flag);

    const harness = new Harness();
    expect(await harness.cli.run(["init", "--help"])).toBe(0);
    const optionLines = harness.stdout
      .split("\n")
      .filter((row) => row.includes("--harness <claude|pi>"));
    expect(optionLines).toHaveLength(1);
  });

  it("accepts both spellings before and after the command, and takes the last occurrence", async () => {
    for (const argv of [
      ["init", "--harness", "pi", "--dry-run"],
      ["--harness", "pi", "init", "--dry-run"],
      ["init", "--harness=pi", "--dry-run"],
      ["--harness=pi", "init", "--dry-run"],
      ["--harness", "claude", "init", "--harness", "pi", "--dry-run"],
    ] as const) {
      const result = await runInit(argv);
      expect(result.code, argv.join(" ")).toBe(0);
      expect(result.hosts, argv.join(" ")).toEqual(["pi"]);
    }
  });

  it("accepts the flag on a read command that does not consume it", async () => {
    const harness = new Harness({
      base: () => ({
        kind: "refused",
        outcome: { kind: "usage", reason: { kind: "read-failure", target: "p.md" } },
      }),
    });
    await harness.cli.run(["plan", "base", "get", "p.md", "--harness", "pi"]);
    expect(harness.stderr).not.toContain("unknown option");
  });

  it("refuses an unknown value through the enum domain without running the command", async () => {
    const result = await runInit(["init", "--harness", "bogus", "--dry-run"]);
    expect(result.code).toBe(2);
    expect(result.hosts).toEqual([]);
    expect(result.stderr).toContain(
      translate("cli.error.enumMustBeOneOf", { values: ARGV_CHANNEL.harness.values.join(" | ") }),
    );
  });
});

describe("the shells — three actions and no fourth", () => {
  it("implement: one advance, the value handed over unchanged, the request read off the flags", async () => {
    const calls: RunCalls = { advance: [], preview: [] };
    const answer: AdvanceOutcome = {
      kind: "held",
      state: { kind: "absent", locked: false },
      checked: [],
    };
    const report = new RecordingReporter();
    const shell = new ImplementCommand({ run: stubRun(calls, { advance: answer }), report });
    await shell.run(parsed({ args: { tasks: "1,2", plan: "p.md", cutover: "true" } }));
    expect(calls.advance).toEqual([
      { command: "implement", type: "wave", tasks: "1,2", plan: "p.md", cutover: true },
    ]);
    expect(calls.preview).toEqual([]);
    expect(report.outcomes).toHaveLength(1);
    expect(report.outcomes[0]?.outcome).toEqual({
      kind: "advance-entry",
      value: answer,
      request: calls.advance[0],
      display: { checks: "failed" },
    });
    expect(report.outcomes[0]?.commandPath).toBe("wave implement");
  });

  it("implement: --dry-run reaches the forecast entry and nothing else", async () => {
    const calls: RunCalls = { advance: [], preview: [] };
    const report = new RecordingReporter();
    const shell = new ImplementCommand({ run: stubRun(calls), report });
    await shell.run(parsed({ dryRun: true, args: { tasks: "1", plan: "p.md" } }));
    expect(calls.advance).toEqual([]);
    expect(calls.preview).toHaveLength(1);
    expect(report.outcomes[0]?.outcome.kind).toBe("preview-entry");
  });

  it("maps --checks to the outcome display on every work shell and entry kind, never into the request", async () => {
    const workVerbs = ["implement", "review", "fix"] as const;
    for (const verb of workVerbs) {
      for (const dryRun of [false, true]) {
        for (const [flag, expected] of [
          [undefined, "failed"],
          ["failed", "failed"],
          ["all", "all"],
        ] as const) {
          const calls: RunCalls = { advance: [], preview: [] };
          const report = new RecordingReporter();
          const run = stubRun(calls);
          const args =
            verb === "implement"
              ? { tasks: "1", plan: "p.md", ...(flag === undefined ? {} : { checks: flag }) }
              : {
                  tasks: "1",
                  plan: "p.md",
                  ...(flag === undefined ? {} : { checks: flag }),
                };
          const command = parsed({ commandPath: `wave ${verb}`, args, dryRun });
          if (verb === "implement") await new ImplementCommand({ run, report }).run(command);
          else if (verb === "review") await new ReviewCommand({ run, report }).run(command);
          else await new FixCommand({ run, report }).run(command);
          const label = `${verb} ${flag ?? "default"} dryRun=${dryRun}`;
          const outcome = report.outcomes[0]?.outcome;
          expect(outcome?.kind, label).toBe(dryRun ? "preview-entry" : "advance-entry");
          if (outcome?.kind !== "advance-entry" && outcome?.kind !== "preview-entry") {
            throw new Error(`expected an entry outcome for ${label}`);
          }
          expect(outcome.display, label).toEqual({ checks: expected });
          const request = dryRun ? calls.preview[0] : calls.advance[0];
          expect(outcome.request, label).toBe(request);
          expect("checks" in (request ?? {}), label).toBe(false);
        }
      }
    }
  });

  it("review and fix read the positional path their group names, the wave group its --plan", async () => {
    const calls: RunCalls = { advance: [], preview: [] };
    const report = new RecordingReporter();
    await new ReviewCommand({ run: stubRun(calls), report }).run(
      parsed({ commandPath: "spec review", positionals: ["s.md"] }),
    );
    await new FixCommand({ run: stubRun(calls), report }).run(
      parsed({ commandPath: "wave fix", args: { tasks: "3", plan: "p.md" } }),
    );
    expect(calls.advance[0]).toEqual({ command: "review", type: "spec", spec: "s.md" });
    expect(calls.advance[1]).toEqual({ command: "fix", type: "wave", tasks: "3", plan: "p.md" });
  });

  it("schema: the --output value dispatches to ONE of the two entries, never a second branch", async () => {
    for (const group of ["spec", "plan", "decision"] as const) {
      const skeletonCalls: unknown[] = [];
      const projectCalls: unknown[] = [];
      const documents = {
        skeletonAt: (type: string, target: string | undefined) => {
          skeletonCalls.push([type, target]);
          return { kind: "written", target: target ?? "" };
        },
        projectOf: (type: string, target: string | undefined) => {
          projectCalls.push([type, target]);
          return { kind: "projection", text: "{}\n" };
        },
      } as unknown as Documents;
      const report = new RecordingReporter();
      const shell = new SchemaCommand({
        documents,
        relative: (raw) => raw as RepoPath,
        report,
      });
      shell.run(
        parsed({
          commandPath: `${group} schema`,
          positionals: ["x.md"],
          args: { output: "skeleton" },
        }),
      );
      shell.run(parsed({ commandPath: `${group} schema` }));
      expect(skeletonCalls, group).toEqual([[group, "x.md"]]);
      expect(projectCalls, group).toEqual([[group, undefined]]);
      expect(projectCalls, group).toHaveLength(1);
    }
  });

  it("schema: each of the three document groups answers its json face and refuses a <type> positional", async () => {
    const documents = new Documents({
      readText: (target) => ({ kind: "text", target, value: "" }),
      today: "2026-01-01",
      textWriter: (target) => ({ kind: "written", target }),
      translate,
    });
    for (const group of ["spec", "plan", "decision"] as const) {
      const json = new Harness({ documents, relative: (raw) => raw as RepoPath });
      expect(await json.cli.run([group, "schema", "--output", "json"]), group).toBe(0);
      expect(json.stderr, group).toBe("");
      expect(json.stdout.startsWith("{\n"), group).toBe(true);
      // The retired `<type>` positional is a target to the json face, which takes none.
      const typed = new Harness({ documents, relative: (raw) => raw as RepoPath });
      expect(await typed.cli.run([group, "schema", group]), group).toBe(2);
      expect(typed.stderr, group).toContain(translate("surface.usage.extraTarget"));
    }
  });

  it("schema: the wave and branch groups declare no schema leaf", async () => {
    for (const group of ["wave", "branch"] as const) {
      const harness = new Harness();
      expect(await harness.cli.run([group, "schema"]), group).toBe(2);
      expect(harness.stderr, group).toContain("error: unknown command 'schema'");
      expect(harness.stdout, group).toBe("");
    }
  });

  it("CliPath reads the invoking group word and throws outside its vocabulary", () => {
    expect(CliPath.of(parsed({ commandPath: "decision schema" })).docType()).toBe("decision");
    expect(CliPath.of(parsed({ commandPath: "wave implement" })).targetType()).toBe("wave");
    for (const commandPath of ["wave schema", "branch schema", "prune", "init"]) {
      expect(() => CliPath.of(parsed({ commandPath })).docType(), commandPath).toThrow();
    }
    for (const commandPath of ["decision board", "prune", "init"]) {
      expect(() => CliPath.of(parsed({ commandPath })).targetType(), commandPath).toThrow();
    }
  });

  it("board: the one depth flag is handed down as its own value, `standard` when absent", async () => {
    const calls: RunCalls = { advance: [], preview: [] };
    const report = new RecordingReporter();
    const run = {
      boardOf: async () => ({ kind: "usage", reason: { kind: "missing-plan-or-spec" } }),
    } as unknown as Run;
    const shell = new BoardCommand({ run, typeOf: () => "plan", report });
    // The declared default: an absent flag is `standard`, never a derived depth.
    await shell.run(parsed({ commandPath: "spec board", positionals: ["p.md"] }));
    // …and each declared value arrives unchanged.
    await shell.run(
      parsed({ commandPath: "spec board", positionals: ["p.md"], args: { detail: "full" } }),
    );
    await shell.run(
      parsed({ commandPath: "spec board", positionals: ["p.md"], args: { detail: "brief" } }),
    );
    const displays = report.outcomes
      .map((entry) => entry.outcome)
      .filter((outcome) => outcome.kind === "board-entry")
      .map((outcome) => (outcome.kind === "board-entry" ? outcome.display : null));
    expect(displays).toEqual([{ detail: "standard" }, { detail: "full" }, { detail: "brief" }]);
    void calls;
  });

  it("board: an unreadable round prints on the board and does not fail the command", async () => {
    // The carrier read answers 「unreadable」 instead of throwing, so a tampered or absent
    // carrier arrives at this face as a VALUE: both read cells print `?`, stderr stays empty
    // and the command exits 0 — there is no exit-1 branch left for a carrier mismatch.
    const board: BoardOutcome = {
      kind: "board",
      slug: "p9",
      rows: [
        { kind: "in-flight", state: { kind: "absent", locked: false } },
        { kind: "next", hop: NO_HOP },
        {
          kind: "doc",
          line: "plan",
          doc: { name: "p9.md", version: "v1.0", title: null },
          rounds: [
            {
              op: "review",
              cycle: 1,
              attempt: 1,
              passed: true,
              findings: { kind: "unreadable" },
              blockers: { kind: "unreadable" },
              blockerRows: [],
              notes: [],
            },
          ],
        },
      ],
      facts: { orphans: [], crashed: [], refusal: { kind: "absent" } },
      observed: [],
      current: null,
    };
    const harness = new Harness({
      run: { boardOf: async () => board } as unknown as Run,
      boardType: () => "plan",
    });
    const code = await harness.cli.run(["plan", "board", "docs/kairos/plans/p9.md"]);
    expect(code).toBe(0);
    expect(harness.stderr).toBe("");
    const line = harness.stdout.split("\n").find((row) => row.includes("review 1"));
    expect(line).toBeDefined();
    // The last two cells are the row's two read columns — one conclusion each, and it is `?`.
    expect(line?.trim().split(/ {2,}/).slice(-2)).toEqual(["?", "?"]);
  });

  it("base: the leaf word picks the read or the write, and the conflict value goes out unchanged", () => {
    const read: BaseRead = { kind: "absent", target: "base.json" as RepoPath };
    const written: BaseWrite = { kind: "written", target: "base.json" as RepoPath };
    const seen: string[] = [];
    const artifact = {
      read: () => {
        seen.push("read");
        return read;
      },
      write: () => {
        seen.push("write");
        return written;
      },
    } as unknown as BaseArtifact;
    const report = new RecordingReporter();
    const resolver = () => ({
      kind: "resolved" as const,
      target: { artifact, plan: "p.md" as RepoPath },
    });
    const shell = new BaseCommand({ resolve: resolver, report });
    shell.run(parsed({ commandPath: "plan base get", leaf: "get", positionals: ["p.md"] }));
    shell.run(
      parsed({
        commandPath: "plan base set",
        leaf: "set",
        positionals: ["p.md"],
        args: { base: "main", source: "plan-field" },
      }),
    );
    expect(seen).toEqual(["read", "write"]);
    expect(report.outcomes[0]?.outcome).toEqual({ kind: "base-read", value: read });
    expect(report.outcomes[1]?.outcome).toEqual({ kind: "base-write", value: written });
  });

  it("base: an unresolved plan hands over the resolver's own value, adding no branch", () => {
    const report = new RecordingReporter();
    const refusal: CliOutcome = { kind: "usage", reason: { kind: "read-failure", target: "p.md" } };
    const shell = new BaseCommand({
      resolve: () => ({ kind: "refused", outcome: refusal }),
      report,
    });
    shell.run(parsed({ commandPath: "plan base get", leaf: "get", positionals: ["p.md"] }));
    expect(report.outcomes[0]?.outcome).toEqual(refusal);
  });

  it("init: one plan, one onStep per step BEFORE its spawn, and the failure report from apply's code", async () => {
    const steps: readonly ProvisionStep[] = [
      { packageName: "a", tier: "core", argv: ["npm", "i", "a"] },
      { packageName: "b", tier: "core", argv: ["npm", "i", "b"] },
    ];
    const events: string[] = [];
    const provisioner = {
      plan: (host: string, request: ProvisionRequest) => {
        events.push(`plan:${host}:${request.shape}`);
        return steps;
      },
      apply: async (
        sequence: readonly ProvisionStep[],
        onStep: (index: number) => void,
      ): Promise<{ kind: "failed"; index: number; exitCode: number }> => {
        for (const [index] of sequence.entries()) {
          onStep(index);
          events.push(`spawn:${index}`);
        }
        return { kind: "failed", index: 1, exitCode: 9 };
      },
    };
    const report = new StepReporter();
    const shell = new InitCommand({
      provisioner: provisioner as never,
      renderer: new InitRendererStub(events) as never,
      report,
    });
    const code = await shell.run(
      parsed({ commandPath: "init", args: { harness: "claude", includeRecommends: "false" } }),
    );
    expect(events).toEqual([
      "plan:claude:install",
      "progress:0",
      "spawn:0",
      "progress:1",
      "spawn:1",
    ]);
    expect(code).toBe(0);
    const outcome = report.outcomes[0]?.outcome;
    expect(outcome?.kind).toBe("init");
    if (outcome?.kind !== "init") return;
    // The failure line carries `apply`'s OWN code, never a second guess.
    expect(outcome.lines.map((line) => line.text).join("")).toContain("exit 9");
    expect(outcome.exitCode).toBe(1);
    expect(outcome.lines.every((line) => line.stream === "stderr")).toBe(true);
  });

  it("init: --dry-run renders the step plan and reaches no runner", async () => {
    const events: string[] = [];
    const provisioner = {
      plan: () =>
        [{ packageName: "a", tier: "core", argv: ["npm", "i", "a"] }] as readonly ProvisionStep[],
      apply: async () => {
        events.push("apply");
        return { kind: "green" as const };
      },
    };
    const report = new RecordingReporter();
    const shell = new InitCommand({
      provisioner: provisioner as never,
      renderer: new InitRendererStub() as never,
      report,
    });
    const code = await shell.run(
      parsed({ commandPath: "init", dryRun: true, args: { harness: "pi" } }),
    );
    expect(events).toEqual([]);
    expect(code).toBe(0);
    const outcome = report.outcomes[0]?.outcome;
    if (outcome?.kind !== "init") throw new Error("expected an init outcome");
    expect(outcome.lines.map((line) => line.text).join("")).toContain("would run:");
  });
});

/** One `init` renderer stand-in — the shell's wiring is what is judged, not the layout. */
class InitRendererStub {
  readonly #events: string[];

  constructor(events: string[] = []) {
    this.#events = events;
  }

  preview(): readonly { readonly stream: "stdout"; readonly text: string }[] {
    return [{ stream: "stdout", text: "would run: npm i a\n" }];
  }

  progress(_facts: unknown, index: number): { readonly stream: "stdout"; readonly text: string } {
    this.#events.push(`progress:${index}`);
    return { stream: "stdout", text: `progress:${index}\n` };
  }

  green(): readonly { readonly stream: "stdout"; readonly text: string }[] {
    return [{ stream: "stdout", text: "init: 1 steps ok\n" }];
  }

  failure(
    _facts: unknown,
    index: number,
    exitCode: number,
  ): readonly {
    readonly stream: "stderr";
    readonly text: string;
  }[] {
    return [{ stream: "stderr", text: `init[${index + 1}/2] · exit ${exitCode}\n` }];
  }
}

describe("the three misuse layers", () => {
  it("the parse layer answers one line, no usage line, exit 2 — and its neighbour passes", async () => {
    const harness = new Harness();
    expect(await harness.cli.run(["plan", "base", "set"])).toBe(2);
    expect(harness.stderr).toBe("error: required option '--base <branch>' not specified\n");
    const known = new Harness();
    // The neighbour arm: the same command WITH the flags gets past the parse layer.
    const code = await known.cli.run([
      "plan",
      "base",
      "set",
      "p.md",
      "--base",
      "main",
      "--source",
      "plan-field",
    ]);
    expect(code).not.toBe(2);
    expect(known.stderr).not.toContain("required option");
  });

  it("the parse layer refuses a missing positional and an unknown flag on the same one-line shape", async () => {
    const missing = new Harness();
    expect(await missing.cli.run(["spec", "check"])).toBe(2);
    expect(missing.stderr).toContain("error: missing required argument 'path'");
    expect(missing.stderr.split("\n").filter((line) => line !== "")).toHaveLength(1);
    const unknown = new Harness();
    expect(await unknown.cli.run(["plan", "base", "--plan", "p.md"])).toBe(2);
    expect(unknown.stderr).toContain("error: unknown option '--plan'");
    expect(unknown.stderr.split("\n").filter((line) => line !== "")).toHaveLength(1);
  });

  it("refuses the retired --type flag as a parse-layer misuse — exit 2", async () => {
    const harness = new Harness();
    expect(await harness.cli.run(["spec", "check", "--type", "spec", "s.md"])).toBe(2);
    expect(harness.stderr).toBe("error: unknown option '--type'\n");
  });

  it("the conditional-required layer answers one line, and its spelling comes from REQUIRED_GROUPS", async () => {
    const harness = new Harness();
    expect(await harness.cli.run(["wave", "review", "--tasks", "1"])).toBe(2);
    const flag = REQUIRED_GROUPS["wave review"]?.[0] ?? "";
    expect(harness.stderr).toBe(`error: ${flag} required for cdd wave review\n`);
    const neighbour = new Harness();
    const code = await neighbour.cli.run(["wave", "review", "--tasks", "1", "--plan", "p.md"]);
    expect(code).not.toBe(2);
    expect(neighbour.stderr).not.toContain("required for cdd");
    // The scope group carrying a second flag asks for both: the branch fix owes its
    // carrier as well as the plan, so a row left holding one flag accepts the miss.
    const branch = new Harness();
    expect(await branch.cli.run(["branch", "fix", "--plan", "p.md"])).toBe(2);
    expect(branch.stderr).toBe("error: --reviews required for cdd branch fix\n");
  });

  it("the body layer prefixes the command node's own usage line, and that line is its --help first line", async () => {
    for (const [command, argv] of [
      ["spec board", ["spec", "board", "p.md", "--dry-run"]],
      ["spec schema", ["spec", "schema", "--dry-run"]],
    ] as const) {
      const harness = new Harness();
      expect(await harness.cli.run(argv)).toBe(2);
      const [usageLine, errorLine] = harness.stderr.split("\n");
      // Two sources, one derivation: the usage byte and the node's help head are the same
      // assembly, so they cannot drift.
      const builder = new CommandTreeBuilder(translate);
      expect(usageLine).toBe(builder.usageLineOf(command));
      expect(errorLine?.startsWith("error: ")).toBe(true);
      // The scope rejection is a declared row's value, not commander's `unknown option`
      // byte — the two shapes are different and neither substitutes for the other.
      expect(harness.stderr).not.toContain("unknown option");
    }
  });

  it("an unknown command is a misuse too — exit 2, and the help face is exit 0", async () => {
    const unknown = new Harness();
    expect(await unknown.cli.run(["nope"])).toBe(2);
    const help = new Harness();
    expect(await help.cli.run(["--help"])).toBe(0);
    expect(help.stdout.startsWith("Usage: cdd [options] [command]")).toBe(true);
    expect(help.stderr).toBe("");
  });

  it("retires the old group words and flag-addressed forms as unknown commands — exit 2, no alias", async () => {
    for (const argv of [
      ["round", "implement", "--tasks", "1", "--plan", "p.md"],
      ["round", "review", "--type", "spec", "--spec", "s.md"],
      ["inspect", "check", "--spec", "s.md"],
      ["inspect", "board", "--plan", "p.md"],
      ["inspect", "prune"],
      ["base", "get", "--plan", "p.md"],
      ["schema", "get", "plan"],
    ] as const) {
      const harness = new Harness();
      expect(await harness.cli.run(argv), argv.join(" ")).toBe(2);
      expect(harness.stderr, argv.join(" ")).toContain("error: unknown command");
      expect(harness.stdout, argv.join(" ")).toBe("");
    }
  });

  it("classifies an unmatched word under a group node as an unknown command, not an excess argument", async () => {
    for (const [group, nearMiss, member] of [
      ["spec", "chek", "check"],
      ["wave", "implemnt", "implement"],
      ["decision", "lan", "land"],
      ["branch", "revieww", "review"],
    ] as const) {
      const harness = new Harness();
      expect(await harness.cli.run([group, "frobnicate"]), group).toBe(2);
      expect(harness.stderr, group).toBe("error: unknown command 'frobnicate'\n");
      expect(harness.stderr, group).not.toContain("too many arguments");
      // The neighbour: a near miss earns the same suggestion a leaf-less node prints.
      const typo = new Harness();
      expect(await typo.cli.run([group, nearMiss]), group).toBe(2);
      expect(typo.stderr, group).toContain(`error: unknown command '${nearMiss}'`);
      expect(typo.stderr, group).toContain(`(Did you mean ${member}?)`);
      expect(typo.stderr, group).not.toContain("too many arguments");
    }
  });

  it("answers the group's own help for its implicit help word, like the leaf-less nodes", async () => {
    for (const group of ["spec", "plan", "decision", "wave", "branch"] as const) {
      const implicit = new Harness();
      expect(await implicit.cli.run([group, "help"]), group).toBe(0);
      const flag = new Harness();
      expect(await flag.cli.run([group, "--help"]), group).toBe(0);
      expect(implicit.stdout, group).toBe(flag.stdout);
      expect(implicit.stderr, group).toBe("");
    }
  });
});

describe("the value domains the parse layer enforces", () => {
  it("leaves every enum channel on its own domain byte", async () => {
    const harness = new Harness();
    expect(await harness.cli.run(["spec", "board", "p.md", "--detail", "nope"])).toBe(2);
    expect(harness.stderr).toContain(`must be one of ${ARGV_CHANNEL.detail.values.join(" | ")}`);
  });
});

describe("the exit-code table", () => {
  it("a refused dispatch exits 1 and its bytes ride the CDD_BLOCKED channel", async () => {
    const calls: RunCalls = { advance: [], preview: [] };
    const harness = new Harness({
      run: stubRun(calls, {
        advance: {
          kind: "held",
          state: {
            kind: "held",
            record: {
              pid: 42,
              command: "cdd implement --tasks 1",
              slug: "p9",
              startedAt: 0,
              wave: "1",
            } as never,
            alive: true,
            targetGone: [],
          },
          checked: [],
        },
        preview: { kind: "held", state: { kind: "absent", locked: false }, checked: [] },
      }),
    });
    const code = await harness.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md"]);
    expect(code).toBe(1);
    expect(harness.stderr.startsWith("CDD_BLOCKED: ")).toBe(true);
    expect(harness.stderr).toContain("pid 42");
  });

  it("chooses the hold's word by the record's liveness — stale for a dead one, the identity sentence for a live one", async () => {
    // ONE fixture, two cells: only `alive` differs, so the pair separates "select the word by
    // the record" from "always print the stale word". The refuse face is the vehicle both
    // bytes are read off: `#reportHeld` is the occupancy's hold, the path a dead record takes
    // when `--cutover` is absent.
    const hold = async (alive: boolean): Promise<string> => {
      const harness = new Harness({
        run: stubRun(
          { advance: [], preview: [] },
          {
            advance: {
              kind: "held",
              state: {
                kind: "held",
                record: {
                  pid: 42,
                  command: "cdd implement --tasks 1",
                  slug: "p9",
                  startedAt: 0,
                  wave: "1",
                  phase: "implement",
                  cycle: 1,
                  attempt: 1,
                  plan: null,
                  dispatchBase: null,
                },
                alive,
                targetGone: [],
              },
              checked: [],
            },
          },
        ),
      });
      await harness.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md"]);
      return harness.stderr;
    };
    const stale = translate("surface.checked.inFlight.stale", { pid: 42 });
    const dead = await hold(false);
    expect(dead).toContain(stale);
    expect(dead).not.toContain("is already in flight");
    const live = await hold(true);
    expect(live).toContain("a dispatch is already in flight");
    expect(live).not.toContain(stale);
    // The refusal REPORTS the facts of who blocks the tree — the command, the round (cycle and
    // attempt) and the slug — so a consumer can judge liveness itself instead of being told a
    // verdict about it.
    expect(live).toContain("command: cdd implement --tasks 1");
    expect(live).toContain("cycle: 1 · attempt: 1");
    expect(live).toContain("slug: p9");
  });

  it("says one thing about a dead record in a preview — the checked row, never the lock row", async () => {
    // A preview's two faces carry the same state: the `lock:` row would name a holder that is
    // gone, and the hint after it would repeat the state a third time. The state's ONE home is
    // the checked row, so the stale word appears exactly once in the whole output.
    const stale = translate("surface.checked.inFlight.stale", { pid: 42 });
    const harness = new Harness({
      run: stubRun(
        { advance: [], preview: [] },
        {
          preview: {
            kind: "held",
            state: {
              kind: "held",
              record: {
                pid: 42,
                command: "cdd implement --tasks 1",
                slug: "p9",
                startedAt: 0,
                wave: "1",
                phase: "implement",
                cycle: 1,
                attempt: 1,
                plan: null,
                dispatchBase: null,
              },
              alive: false,
              targetGone: [],
            },
            checked: [
              { row: "in-flight", reading: { kind: "in-flight", state: "stale", pid: 42 } },
            ],
          },
        },
      ),
    });
    const code = await harness.cli.run([
      "wave",
      "implement",
      "--tasks",
      "1",
      "--plan",
      "p.md",
      "--dry-run",
    ]);
    // A hold is a refusal, so the preview exits 1 with its block on the standard stream.
    expect(code).toBe(1);
    expect(harness.stdout.split("\n")[0]).toBe("cdd wave implement: preview (no repo changes)");
    expect(harness.stdout).toContain(stale);
    expect(harness.stdout).not.toContain("held by pid");
    expect(harness.stdout.split(stale)).toHaveLength(2);
  });

  it("names a carrier-only hold with its own word — never `free`, never a `lock:` row", async () => {
    // One fixture, two absences: only `locked` differs, so the pair separates "a dispatch left
    // its mark" from "the tree is free". `#heldReport`'s absent arm is where that choice
    // lives, and the cheapest wrong implementation — a one-line `return carrierOnly` — leaves
    // the second arm red while every other reader still passes.
    const inFlight = {
      carrierOnly: translate("surface.checked.inFlight.carrierOnly"),
      free: translate("surface.checked.inFlight.free"),
    };
    const preview = new Harness({
      run: stubRun(
        { advance: [], preview: [] },
        {
          preview: {
            kind: "held",
            state: { kind: "absent", locked: true },
            checked: [{ row: "in-flight", reading: { kind: "in-flight", state: "carrier-only" } }],
          },
        },
      ),
    });
    expect(
      await preview.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md", "--dry-run"]),
    ).toBe(1);
    // The state has ONE home in the output — the `checked:` row — exactly as a dead record's
    // does: no `lock:` row (there is no holder to name) and no `would record:` claim. The row
    // states the fact and then the step a reader may take, because this request carried no
    // takeover: the advice rides beside the fact, never inside it.
    expect(preview.stdout).toContain(inFlight.carrierOnly);
    expect(preview.stdout).toContain(
      `${inFlight.carrierOnly} ${translate("surface.checked.carrierOnlyStep")}`,
    );
    expect(preview.stdout.split(inFlight.carrierOnly)).toHaveLength(2);
    expect(preview.stdout).not.toContain("would record:");
    expect(preview.stdout).not.toContain("  lock:");

    const dispatch = async (locked: boolean): Promise<string> => {
      const harness = new Harness({
        run: stubRun(
          { advance: [], preview: [] },
          { advance: { kind: "held", state: { kind: "absent", locked }, checked: [] } },
        ),
      });
      await harness.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md"]);
      return harness.stderr;
    };
    const carried = await dispatch(true);
    expect(carried).toContain(inFlight.carrierOnly);
    // The refusal prescribes the takeover step: nothing was carried to take one over.
    expect(carried).toContain(translate("surface.checked.carrierOnlyStep"));
    expect(carried).not.toContain(inFlight.free);
    const free = await dispatch(false);
    expect(free).toContain(inFlight.free);
    expect(free).not.toContain(inFlight.carrierOnly);
  });

  it("drops the takeover step from a dispatch that already carried the flag", async () => {
    // The rows a real `--cutover` dispatch reports are the ones the gate produced BEFORE the
    // sweep, so the row still names the carrier it just cleared. The step it offers is
    // advice, and this request already took it: one output never reads back the flag it was
    // given — which is the difference the word alone cannot make, because it cannot see a
    // request. The fact stays; the sentence beside it goes.
    const inFlight = {
      carrierOnly: translate("surface.checked.inFlight.carrierOnly"),
      free: translate("surface.checked.inFlight.free"),
    };
    const harness = new Harness({
      run: stubRun(
        { advance: [], preview: [] },
        {
          advance: {
            kind: "dispatch",
            result: DISPATCH_RESULT,
            capsule: {},
            face: {
              status: "APPROVED",
              end: ROUND_END,
              handoff: ".kairos/cdd/p9/tasks-1-implement-1.c1.json",
              crashRecord: false,
              hop: REVIEW_HOP,
            },
            checked: [{ row: "in-flight", reading: { kind: "in-flight", state: "carrier-only" } }],
          },
        },
      ),
    });
    expect(
      await harness.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md", "--cutover"]),
    ).toBe(0);
    expect(harness.stderr).toContain(inFlight.carrierOnly);
    expect(harness.stderr.split(inFlight.carrierOnly)).toHaveLength(2);
    expect(harness.stderr).not.toContain(translate("surface.checked.carrierOnlyStep"));
    // The forecast's blocked face makes the same decision: a structure refusal still prints
    // the rows it read, and the flag it was handed is not a step it may offer back. Two
    // requests over one stub, so the difference judged is the flag alone.
    const blockedPreview = async (cutover: boolean): Promise<string> => {
      const checked: readonly CheckedRow[] = [
        { row: "in-flight", reading: { kind: "in-flight", state: "carrier-only" } },
      ];
      const preview = new Harness({
        run: stubRun(
          { advance: [], preview: [] },
          {
            preview: {
              kind: "blocked",
              verdict: {
                ok: false,
                gate: "doc-contract",
                reason: "doc-contract",
                details: [],
                order: [],
                checked,
              },
              checked,
            },
          },
        ),
      });
      const argv = ["wave", "implement", "--tasks", "1", "--plan", "p.md", "--dry-run"];
      await preview.cli.run(cutover ? [...argv, "--cutover"] : argv);
      return `${preview.stdout}${preview.stderr}`;
    };
    expect(await blockedPreview(false)).toContain(
      `${inFlight.carrierOnly} ${translate("surface.checked.carrierOnlyStep")}`,
    );
    const flaggedPreview = await blockedPreview(true);
    expect(flaggedPreview).toContain(inFlight.carrierOnly);
    expect(flaggedPreview).not.toContain(translate("surface.checked.carrierOnlyStep"));
  });

  it("chooses the structure leg's channel per row — anchored, bare, and the no-row gap", async () => {
    // The anchor is ONE judgment over the verdict's row, so all three kinds read through the
    // same shell: a row `CDD_BLOCKED_GATES` names keeps the anchor, `graph` keeps its own bare
    // `cdd <verb>:` face, and the gate-less double-gap verdict — a LEGAL structure pass with no
    // row behind it — lands on that same bare anchor with the word table's sentence. The body's
    // own bytes are pinned in `render.test.ts`; what this file decides is the PREFIX they print
    // under, which is why the two faces cannot substitute for each other.
    const blocked = async (
      verdict: PreFlightVerdict,
    ): Promise<{ readonly code: number; readonly stderr: string }> => {
      const harness = new Harness({
        run: stubRun(
          { advance: [], preview: [] },
          { advance: { kind: "blocked", leg: "structure", verdict, checked: [] } },
        ),
      });
      const code = await harness.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md"]);
      return { code, stderr: harness.stderr };
    };
    const anchored = await blocked({
      ok: false,
      gate: "tree-clean",
      reason: "dirty-tree",
      order: ["tree-clean"],
      checked: [],
    });
    expect(anchored.code).toBe(1);
    expect(anchored.stderr.startsWith("CDD_BLOCKED: tree-clean")).toBe(true);
    const bare = await blocked({
      ok: false,
      gate: "graph",
      reason: "graph",
      order: ["tree-clean", "graph"],
      checked: [],
    });
    expect(bare.code).toBe(1);
    expect(bare.stderr.startsWith("cdd wave implement: graph")).toBe(true);
    expect(bare.stderr).not.toContain("CDD_BLOCKED");
    // The third cell is the one a row-shaped reading misses: no `gate`, one declared sentence,
    // and no byte degrading into `undefined`.
    const gap = await blocked({ ok: true, order: ["tree-clean"], checked: [] });
    expect(gap.code).toBe(1);
    expect(gap.stderr.split("\n")[0]).toBe(
      `cdd wave implement: ${translate("surface.refusal.doubleGap")}`,
    );
    expect(gap.stderr).not.toContain("undefined");
  });

  it("passes the parsed node path through every usage and refusal prefix", async () => {
    const advance = new Harness({
      run: stubRun(
        { advance: [], preview: [] },
        {
          advance: {
            kind: "usage",
            reason: { kind: "unknown-task", command: "implement", task: 7 },
          },
        },
      ),
    });
    expect(await advance.cli.run(["wave", "implement", "--tasks", "7", "--plan", "p.md"])).toBe(2);
    expect(advance.stderr.split("\n")).toEqual([
      "Usage: cdd wave implement [options]",
      "error: cdd wave implement: task 7 not found in the plan",
      "",
    ]);

    const board = new Harness({
      run: {
        boardOf: async () => ({ kind: "usage", reason: { kind: "missing-plan-or-spec" } }),
      } as unknown as Run,
      boardType: () => "plan",
    });
    expect(await board.cli.run(["spec", "board", "docs/kairos/specs/p9.md"])).toBe(2);
    expect(board.stderr).toBe(
      "Usage: cdd spec board [options] <path>\nerror: cdd spec board: pass the document's path\n",
    );

    const line = new Harness({
      run: stubRun(
        { advance: [], preview: [] },
        {
          advance: {
            kind: "blocked",
            leg: "line",
            verdict: { ok: false, reason: "split", open: [1], phases: [] },
            checked: [],
            tree: null,
            hop: null,
          },
        },
      ),
    });
    expect(await line.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md"])).toBe(1);
    expect(line.stderr.split("\n")[0]).toBe(
      "cdd wave implement: cannot dispatch a implement round — split",
    );

    const previewUsage = new Harness({
      run: stubRun(
        { advance: [], preview: [] },
        { preview: { kind: "usage", reason: { kind: "missing-tasks" } } },
      ),
    });
    expect(
      await previewUsage.cli.run([
        "wave",
        "implement",
        "--tasks",
        "1",
        "--plan",
        "p.md",
        "--dry-run",
      ]),
    ).toBe(2);
    expect(previewUsage.stderr).toContain(
      "error: cdd wave implement: missing required --tasks <n|n,n,…>",
    );
  });

  it("renders one dispatch step's capsule from the step's own cells, then the rows that ran", async () => {
    // The shell composes nothing: the conclusion word, the carrier coordinate and the hop are
    // the step's own, so this face prints two slots and two route rows without deciding any of
    // them. The `checked:` rows ride the diagnostic stream, where a real dispatch reports them.
    // No growth row here, and that is the fixture's own fact rather than an omission: its
    // record is `DISPATCH_RESULT`, whose `dispatchBase` is `null`, so the booking wrote no
    // `docGrowth` key and there is no cell to move through the door.
    const calls: RunCalls = { advance: [], preview: [] };
    const harness = new Harness({
      run: stubRun(calls, {
        advance: {
          kind: "dispatch",
          result: DISPATCH_RESULT,
          capsule: {},
          face: {
            status: "APPROVED",
            end: ROUND_END,
            handoff: ".kairos/cdd/p9/tasks-1-implement-1.c1.json",
            crashRecord: false,
            hop: REVIEW_HOP,
          },
          checked: [{ row: "tree-clean", reading: { kind: "ran" } }],
        },
      }),
    });
    const code = await harness.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md"]);
    expect(code).toBe(0);
    expect(harness.stdout.split("\n")).toEqual([
      "status: APPROVED · handoff: .kairos/cdd/p9/tasks-1-implement-1.c1.json",
      "next: spec review docs/kairos/specs/p9-design.md",
      // The `reason:` row carries the ending's coordinate in its own fixed `log: ` cell, so
      // the hop's own reason bytes stay where they were.
      "reason: task-open · log: round.log",
      "",
    ]);
    expect(harness.stderr).toBe(`${harness.cli.words.checkedSummary(1, 0, 0)}\n`);
  });

  it("prints a failure round's status word with its `reason:` row and exits 1", async () => {
    // The failure face carries no hop (a capsule that ended a round points nowhere) and writes
    // no crash record, so the status line prints its two slots… and the ending still prints:
    // the stop word, the sentence the record already quotes, and the log's coordinate fill the
    // one row a hop's reason would have filled.
    const calls: RunCalls = { advance: [], preview: [] };
    const harness = new Harness({
      run: stubRun(calls, {
        advance: {
          kind: "dispatch",
          result: DISPATCH_RESULT,
          capsule: {},
          face: {
            status: "BLOCKED",
            end: ROUND_END,
            stop: { cause: "round-blocked", note: AdvanceReads.END_NOTE_EMPTY },
            handoff: "",
            crashRecord: false,
            hop: null,
          },
          checked: [],
        },
      }),
    });
    const code = await harness.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md"]);
    expect(code).toBe(1);
    expect(harness.stdout).toBe(
      `status: BLOCKED\nreason: round-blocked · ${AdvanceReads.END_NOTE_EMPTY} · log: round.log\n`,
    );
    expect(harness.stdout).not.toContain("next:");
  });

  it("prints a judge round's UNREAD word, its carrier coordinate and the failure `reason:` row", async () => {
    // A judge carrier that handed over no conclusion is a FAILURE that DID write a carrier, so
    // the round prints the failure family's declared row set and nothing else: the status line
    // (`status: UNREAD` plus the carrier coordinate), then ONE `reason:` row — and no `next:`
    // row, because there is no conclusion to point onward from and routing a script off a
    // refusal is exactly what that row would do. The exit code follows the same word.
    //
    // The stop cell is the one a real round of this shape carries: the booking refused the
    // carrier, so it wrote a hard `contract-violation` entry while `end.cause` stayed
    // `completed` — `Lifecycle#stopOf` answers that entry's word, which is why this face has a
    // first cell at all. The note is the sentence `LifecycleReads#endNoteOf` quotes from the
    // same ending: `ROUND_END` read an empty tail.
    const calls: RunCalls = { advance: [], preview: [] };
    const harness = new Harness({
      run: stubRun(calls, {
        advance: {
          kind: "dispatch",
          result: DISPATCH_RESULT,
          capsule: {},
          face: {
            status: "UNREAD",
            end: ROUND_END,
            stop: { cause: "contract-violation", note: AdvanceReads.END_NOTE_EMPTY },
            handoff: ".kairos/cdd/p9/tasks-1-review-1.c1.json",
            crashRecord: false,
            hop: null,
          },
          checked: [],
        },
      }),
    });
    const code = await harness.cli.run(["wave", "review", "--tasks", "1", "--plan", "p.md"]);
    expect(code).toBe(1);
    expect(harness.stdout).toBe(
      [
        "status: UNREAD · handoff: .kairos/cdd/p9/tasks-1-review-1.c1.json",
        `reason: contract-violation · ${AdvanceReads.END_NOTE_EMPTY} · log: round.log`,
        "",
      ].join("\n"),
    );
    // The paired half of the same rule: the failure family prints this row INSTEAD of a route.
    expect(harness.stdout).not.toContain("next:");
  });

  it("names the absence when a succeeded round's capsule has no hop, on either plane", async () => {
    // The hop cell is plane-INDEPENDENT and is read on `!failed` alone: a round that concluded
    // with no route row is an unwired step whichever plane booked it, and printing a capsule
    // without its `next:` would look almost right.
    for (const result of [DISPATCH_RESULT, REVIEW_RESULT]) {
      const harness = new Harness({
        run: stubRun(
          { advance: [], preview: [] },
          {
            advance: {
              kind: "dispatch",
              result,
              capsule: {},
              face: {
                status: "APPROVED",
                end: ROUND_END,
                handoff: ".kairos/cdd/p9/tasks-1-implement-1.c1.json",
                crashRecord: false,
                hop: null,
              },
              checked: [],
            },
          },
        ),
      });
      const code = await harness.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md"]);
      expect(code).toBe(1);
      expect(harness.stdout).toBe("");
      expect(harness.stderr).toContain("the run's handoff read and its hop read are not wired");
    }
  });

  it("names the absence when a succeeded JUDGE round's capsule has no carrier coordinate", async () => {
    // The carrier cell is the judge plane's alone: a judge round always writes the carrier its
    // findings were read from, so an empty coordinate there is an unwired read rather than a
    // byte. The plane comes from the booked record's `op`, never from the status word.
    const harness = new Harness({
      run: stubRun(
        { advance: [], preview: [] },
        {
          advance: {
            kind: "dispatch",
            result: REVIEW_RESULT,
            capsule: {},
            face: {
              status: "APPROVED",
              end: ROUND_END,
              handoff: "",
              crashRecord: false,
              hop: REVIEW_HOP,
            },
            checked: [],
          },
        },
      ),
    });
    const code = await harness.cli.run(["wave", "review", "--tasks", "1", "--plan", "p.md"]);
    expect(code).toBe(1);
    expect(harness.stdout).toBe("");
    expect(harness.stderr).toContain("the run's handoff read and its hop read are not wired");
  });

  it("prints a completed work round's empty carrier coordinate and exits 0", async () => {
    // A work round's carrier is derived from its own identity, so an empty coordinate is the
    // DECLARED absence of a file that round never wrote — a printable fact, not a wiring gap,
    // and not a second failure the work plane would have to classify.
    const harness = new Harness({
      run: stubRun(
        { advance: [], preview: [] },
        {
          advance: {
            kind: "dispatch",
            result: DISPATCH_RESULT,
            capsule: {},
            face: {
              status: "APPROVED",
              end: ROUND_END,
              handoff: "",
              crashRecord: false,
              hop: REVIEW_HOP,
            },
            checked: [],
          },
        },
      ),
    });
    const code = await harness.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md"]);
    expect(code).toBe(0);
    // Both slots stay on the line — the absence is stated, never shortened out of the shape —
    // and the VALUE that fills the carrier slot belongs to the word table, not to this face.
    const [statusLine] = harness.stdout.split("\n");
    expect(statusLine).toBe(
      `status: APPROVED · handoff: ${translate("surface.capsule.absentCarrier")}`,
    );
  });

  it("exits 1 on a round that stopped, printing its carrier's word and no summary row", async () => {
    // The ending is a fact of its own: a round whose child exited, never spawned or was cut
    // short FAILS even when its carrier concluded APPROVED — so the status line keeps the
    // carrier's own conclusion word while the code and the omitted summary follow `failed`,
    // whatever `op` booked the round.
    for (const cause of ["child-exit", "spawn-failure", "signal"] as const) {
      const harness = new Harness({
        run: stubRun(
          { advance: [], preview: [] },
          {
            advance: {
              kind: "dispatch",
              result: DISPATCH_RESULT,
              capsule: { summary: "regraded 1 finding" },
              face: {
                status: "APPROVED",
                end: { ...ROUND_END, cause },
                handoff: ".kairos/cdd/p9/tasks-1-implement-1.c1.json",
                crashRecord: false,
                hop: null,
              },
              checked: [],
            },
          },
        ),
      });
      const code = await harness.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md"]);
      expect(code, cause).toBe(1);
      expect(harness.stdout.split("\n")).toEqual([
        "status: APPROVED · handoff: .kairos/cdd/p9/tasks-1-implement-1.c1.json",
        "",
      ]);
    }
  });

  it("fills a fix round's summary row from the counts its criterion judged", async () => {
    // The template belongs to the word table; the counts belong to the round. Neither face
    // spells the other's value, so the row is the table's own bytes with the two numbers.
    const calls: RunCalls = { advance: [], preview: [] };
    const harness = new Harness({
      run: stubRun(calls, {
        advance: {
          kind: "dispatch",
          result: DISPATCH_RESULT,
          capsule: { dispositionCounts: { fixed: 3, rejected: 1 } },
          face: {
            status: "APPROVED",
            end: ROUND_END,
            handoff: ".kairos/cdd/p9/tasks-1-fix-1.c1.json",
            crashRecord: false,
            hop: REVIEW_HOP,
          },
          checked: [],
        },
      }),
    });
    const code = await harness.cli.run(["wave", "fix", "--tasks", "1", "--plan", "p.md"]);
    expect(code).toBe(0);
    expect(harness.stdout.split("\n")[1]).toBe("fixed 3 · rejected 1");
  });
});

/** The two checked rows every fold arm carries: one passing row the default folds and one
 *  failing row both modes keep visible. */
const FOLD_ROWS: readonly CheckedRow[] = [
  { row: "tree-clean", reading: { kind: "ran" } },
  { row: "link", reading: { kind: "rule", result: "failed", count: 1 } },
];

/** The default folded block and the `all` block for `FOLD_ROWS`, byte for byte. */
const FOLDED_BLOCK = ["checked: 1 passed · 1 failed · 0 skipped", "  link: failed"];
const FULL_BLOCK = ["checked:", "  tree-clean", "  link: failed"];

/** The three work verbs, in declaration order. */
const WORK_VERBS = ["implement", "review", "fix"] as const;

/** One work verb's argv, with the optional `--checks` value appended last. */
const workArgv = (verb: (typeof WORK_VERBS)[number], checks?: string): readonly string[] => [
  "wave",
  verb,
  "--tasks",
  "1",
  "--plan",
  "p.md",
  ...(checks === undefined ? [] : ["--checks", checks]),
];

/** One checked surface's fixture: its entry answer and the stream the checked block rides. */
interface CheckedSurface {
  readonly name: string;
  readonly dryRun: boolean;
  readonly exitCode: number;
  readonly stream: "stdout" | "stderr";
  readonly outcome: (
    checked: readonly CheckedRow[],
    verb: (typeof WORK_VERBS)[number],
  ) => AdvanceOutcome | PreviewOutcome;
}

/** The dispatch capsule's approved answer carrying the fixture's checked rows. */
const capsuleOutcome = (checked: readonly CheckedRow[]): AdvanceOutcome => ({
  kind: "dispatch",
  result: DISPATCH_RESULT,
  capsule: {},
  face: {
    status: "APPROVED",
    end: ROUND_END,
    handoff: ".kairos/cdd/p9/tasks-1-implement-1.c1.json",
    crashRecord: false,
    hop: REVIEW_HOP,
  },
  checked,
});

/** A passing preview answer carrying the fixture's checked rows. */
const passPreviewOutcome = (
  checked: readonly CheckedRow[],
  verb: (typeof WORK_VERBS)[number],
): PreviewOutcome => ({
  kind: "pass",
  frame: {
    kind: "frame",
    command: verb,
    recover: false,
    type: "wave",
    slug: "p9",
    key: "tasks-1",
    doc: null,
    planPath: "docs/kairos/plans/p9.md",
    planText: null,
    graph: null,
    emptyFileTasks: new Set(),
    tasks: [1],
    target: { type: "wave", id: "1", plan: "docs/kairos/plans/p9.md" },
    identity: { type: "wave", doc: null, plan: null },
    pipeline: { specType: null, specPath: null, planPath: null, graph: null },
    workspace: { dir: "p9", id: "p9" },
    phase: "implement",
    round: 1,
    attempt: 1,
  } as unknown as FrameFacts,
  host: "pi",
  brief: ".kairos/cdd/p9/tasks-1-brief.md",
  writes: [".kairos/cdd/p9/tasks-1-implement-1.json"],
  ledger: { row: 'progress.waves["1"]', op: "implement" },
  checked,
  orphans: [],
  refs: "",
});

/** The structure-leg refusal fixture — a gate whose word collides with no checked row label. */
const structureBlockedVerdict: PreFlightVerdict = {
  ok: false,
  gate: "doc-contract",
  reason: "doc-contract",
  details: [],
  order: ["doc-contract"],
  checked: [],
};

/** Every surface that prints a checked block, across both entries and all three verbs. */
const checkedSurfaces: readonly CheckedSurface[] = [
  {
    name: "dispatch capsule",
    dryRun: false,
    exitCode: 0,
    stream: "stderr",
    outcome: (checked) => capsuleOutcome(checked),
  },
  {
    name: "dispatch held",
    dryRun: false,
    exitCode: 1,
    stream: "stderr",
    outcome: (checked) => ({
      kind: "held",
      state: { kind: "absent", locked: false },
      checked,
    }),
  },
  {
    name: "dispatch blocked",
    dryRun: false,
    exitCode: 1,
    stream: "stderr",
    outcome: (checked) => ({
      kind: "blocked",
      leg: "structure",
      verdict: structureBlockedVerdict,
      checked,
    }),
  },
  {
    name: "preview pass",
    dryRun: true,
    exitCode: 0,
    stream: "stderr",
    outcome: (checked, verb) => passPreviewOutcome(checked, verb),
  },
  {
    name: "preview held",
    dryRun: true,
    exitCode: 1,
    stream: "stdout",
    outcome: (checked) => ({
      kind: "held",
      state: { kind: "absent", locked: false },
      checked,
    }),
  },
  {
    name: "preview blocked",
    dryRun: true,
    exitCode: 1,
    stream: "stdout",
    outcome: (checked) => ({
      kind: "blocked",
      verdict: structureBlockedVerdict,
      checked,
    }),
  },
  {
    name: "preview refused",
    dryRun: true,
    exitCode: 1,
    stream: "stderr",
    outcome: (checked) => ({
      kind: "refused",
      verdict: { ok: false, leg: "line", reason: "closed-line" },
      checked,
      tree: null,
      hop: null,
    }),
  },
];

describe("the --checks flag", () => {
  it("declares one enum row and takes it on the three work verbs alone", () => {
    const row = ARGV_CHANNEL.checks;
    expect(row.flag).toBe("--checks");
    expect(row.type).toBe("enum");
    expect(row.values).toEqual(["failed", "all"]);
    expect(row.help).toBe("cli.arg.checks.help");
    const declaring = allCommands()
      .filter((spec) => spec.keys.some((key) => key.key === "checks"))
      .map((spec) => spec.name);
    expect(new Set(declaring)).toEqual(new Set(WORK_VERBS));
  });

  it("prints the flag and its domain on the three work verbs, and not on the read commands", async () => {
    for (const verb of WORK_VERBS) {
      const harness = new Harness();
      expect(await harness.cli.run(["wave", verb, "--help"])).toBe(0);
      const flat = harness.stdout.replace(/\s+/g, " ");
      expect(flat, verb).toContain(`--checks <${ARGV_CHANNEL.checks.values.join("|")}>`);
      expect(flat, verb).toContain(translate(ARGV_CHANNEL.checks.help));
    }
    const board = new Harness();
    expect(await board.cli.run(["spec", "board", "--help"])).toBe(0);
    expect(board.stdout).not.toContain("--checks");
  });

  it("refuses the flag on every command that does not declare it — exit 2", async () => {
    const invocations: readonly (readonly string[])[] = [
      ["spec", "check", "p.md", "--checks", "all"],
      ["spec", "board", "p.md", "--checks", "all"],
      ["prune", "--checks", "all"],
      ["init", "--harness", "pi", "--checks", "all"],
      ["plan", "base", "get", "p.md", "--checks", "all"],
      ["spec", "schema", "--checks", "all"],
    ];
    for (const argv of invocations) {
      const harness = new Harness();
      expect(await harness.cli.run(argv), argv.join(" ")).toBe(2);
      expect(harness.stderr, argv.join(" ")).toContain("unknown option '--checks'");
    }
  });

  it("answers one error line on a --checks value outside its domain", async () => {
    const harness = new Harness();
    const code = await harness.cli.run([
      "wave",
      "implement",
      "--tasks",
      "1",
      "--plan",
      "p.md",
      "--checks",
      "nope",
    ]);
    expect(code).toBe(2);
    expect(harness.stderr).toContain(`must be one of ${ARGV_CHANNEL.checks.values.join(" | ")}`);
  });

  it("folds by default and on --checks failed on every checked surface, and restores full under --checks all", async () => {
    const strip = (text: string, block: readonly string[]): string => {
      const tail = `${block.join("\n")}\n`;
      return text.endsWith(tail) ? text.slice(0, -tail.length) : text;
    };
    for (const verb of WORK_VERBS) {
      for (const surface of checkedSurfaces) {
        const outputs = new Map<string, { readonly stdout: string; readonly stderr: string }>();
        for (const flag of [undefined, "failed", "all"] as const) {
          const answer = surface.outcome(FOLD_ROWS, verb);
          const harness = new Harness({
            run: stubRun(
              { advance: [], preview: [] },
              surface.dryRun
                ? { preview: answer as PreviewOutcome }
                : { advance: answer as AdvanceOutcome },
            ),
          });
          const argv = surface.dryRun
            ? [...workArgv(verb, flag), "--dry-run"]
            : workArgv(verb, flag);
          const code = await harness.cli.run(argv);
          const label = `${verb} · ${surface.name} · ${flag ?? "default"}`;
          expect(code, label).toBe(surface.exitCode);
          const block = flag === "all" ? FULL_BLOCK : FOLDED_BLOCK;
          const stream = surface.stream === "stdout" ? harness.stdout : harness.stderr;
          expect(stream.endsWith(`${block.join("\n")}\n`), label).toBe(true);
          expect(stream, label).not.toContain(flag === "all" ? "1 passed" : "tree-clean");
          outputs.set(flag ?? "default", { stdout: harness.stdout, stderr: harness.stderr });
        }
        const folded = outputs.get("default") ?? { stdout: "", stderr: "" };
        const all = outputs.get("all") ?? { stdout: "", stderr: "" };
        const foldedStream = surface.stream === "stdout" ? folded.stdout : folded.stderr;
        const allStream = surface.stream === "stdout" ? all.stdout : all.stderr;
        const foldedOther = surface.stream === "stdout" ? folded.stderr : folded.stdout;
        const allOther = surface.stream === "stdout" ? all.stderr : all.stdout;
        // The bytes outside the checked block stay identical across the two modes: the terminal
        // contract (capsule, refusal, preview rows) is untouched by the display.
        expect(foldedOther, `${verb} · ${surface.name} · other stream`).toBe(allOther);
        expect(strip(foldedStream, FOLDED_BLOCK), `${verb} · ${surface.name} · prefix`).toBe(
          strip(allStream, FULL_BLOCK),
        );
      }
    }
  });

  it("prints the pass preview's checked block once, ahead of the pass block and only on the diagnostic stream", async () => {
    const harness = new Harness({
      run: stubRun(
        { advance: [], preview: [] },
        { preview: passPreviewOutcome(FOLD_ROWS, "implement") },
      ),
    });
    expect(await harness.cli.run([...workArgv("implement"), "--dry-run"])).toBe(0);
    expect(harness.stderr).toBe(`${FOLDED_BLOCK.join("\n")}\n`);
    expect(harness.stdout).not.toContain("checked:");
    expect(harness.stderr.split("checked:")).toHaveLength(2);
  });
});

/** The engine package's root — the shell and producer reads are relative to `src/`. */
const ENGINE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

/** One `src/`-relative module path as its file, the shape the declaration's producers use. */
const fileOf = (modulePath: string): string => path.join(ENGINE_ROOT, "src", modulePath);

/** The declared symbol one `module#symbol` producer pointer names, or undefined. Resolving the
 *  EXPORT rather than grepping for its spelling is the whole point: a name that survives only
 *  as prose in the file resolves to nothing. */
const resolveOf = async (producer: string): Promise<unknown> => {
  const [modulePath, exportName] = producer.split("#");
  if (modulePath === undefined || exportName === undefined) return undefined;
  const mod = (await import(pathToFileURL(fileOf(modulePath)).href)) as Record<string, unknown>;
  return mod[exportName];
};

/** The shell pin's predicates over one shell's source — three actions, each written as the
 *  refusal of a fourth: a shell imports TYPES plus the `CliPath` value from the declaration
 *  table (any other value import is how a collaborator, a file or a gate gets inside the thin
 *  face), it constructs nothing, and it hands its outcome to the ONE output face. Kept apart
 *  from the arm so the arm can prove they bite. */
const shellViolations = (text: string): readonly string[] => {
  const violations: string[] = [];
  for (const line of text.split("\n")) {
    if (/^import (?!type )/.test(line) && !line.includes('"./declare.ts"')) {
      violations.push(`value import: ${line}`);
    }
  }
  if (text.includes("node:fs")) violations.push("reads the file system");
  if (text.includes("run/gate")) violations.push("reaches a gate");
  if (/\bnew [A-Z]/.test(text)) violations.push("constructs a collaborator");
  if (!text.includes("this.#report.report(")) violations.push("no handover to the output face");
  return violations;
};

/** The command folder's modules that are NOT shells: the declaration table, the projection
 *  and the two readers the version face owns. */
const NON_SHELL_MODULES: readonly string[] = [
  "declare.ts",
  "projection.ts",
  "version-check.ts",
  "version-source.ts",
];

describe("the shells' call surface", () => {
  it("holds every shell to three actions, and goes red on a source that steps past them", async () => {
    // The roster is the shell modules on disk — the same units the slice-invariants
    // registration pins against the declaration — so a shell without a conforming source
    // fails the read below rather than slipping past a hand-written list.
    const roster = readdirSync(fileOf("surface/commands"))
      .filter((name) => name.endsWith(".ts"))
      .filter((name) => !NON_SHELL_MODULES.includes(name))
      .map((name) => name.slice(0, -".ts".length))
      .sort();
    const shells = roster.map((verb) => ({
      verb,
      text: readFileSync(fileOf(`surface/commands/${verb}.ts`), "utf8"),
    }));
    expect(shells.length).toBe(roster.length);
    for (const shell of shells) {
      expect(shellViolations(shell.text), `shell ${shell.verb}`).toEqual([]);
    }
    // The violation arm: the same predicates over a source that writes a file, opens a gate
    // and builds an entry — a scan that cannot go red is not a pin.
    const stepped = [
      'import { writeFileSync } from "node:fs";',
      'import { PreFlight } from "../../run/gate/preflight.ts";',
      "const gate = new PreFlight();",
      'writeFileSync("out.txt", "");',
    ].join("\n");
    expect(shellViolations(stepped).length).toBeGreaterThanOrEqual(4);
  });
});

describe("the interface's default writers", () => {
  it("flushes the standard stream synchronously, and answers a full pipe instead of failing the run", () => {
    const text = readFileSync(fileOf("surface/index.ts"), "utf8");
    // The `init` progress row must be ON the pipe before the step it announces spawns, and
    // the step's child inherits that same descriptor: a buffered write can land underneath the
    // child's own bytes. The callbacks' ORDER is pinned elsewhere and would still be right
    // while the flush order was not, so this is the arm that reads the writer itself.
    const start = text.indexOf("static #processWriters");
    expect(start).toBeGreaterThan(0);
    const body = text.slice(start, text.indexOf("\n  }", start));
    // The synchronous write is the FIRST path, and the buffered one is only its fallback…
    expect(body.indexOf("writeSync(1,")).toBeGreaterThan(-1);
    expect(body.indexOf("writeSync(1,")).toBeLessThan(body.indexOf("process.stdout.write"));
    // …entered by the one errno a full pipe answers: every other write error still ends the
    // command, so a real fault never reads as a slow reader.
    expect(body).toContain('!== "EAGAIN"');
    expect(body).toContain("throw raw");
  });
});

describe("the declaration and the usage union", () => {
  it("resolves every byte row's producer landing — a module path and a declared symbol", async () => {
    for (const [member, row] of Object.entries(USAGE_BYTES)) {
      expect(row.producer, member).toContain("#");
      // The symbol, not its spelling: the producer column is the byte/member/producer
      // three-way check, so a pointer whose name survives only in a comment must fail here.
      const resolved = await resolveOf(row.producer);
      expect(typeof resolved, `${member}: ${row.producer} names no declared symbol`).toBe(
        "function",
      );
    }
  });

  it("refuses a producer spelling that only a comment carries", async () => {
    // `CliOptions` is an interface: its name is all over `surface/index.ts` and it has no
    // runtime value, so the substring form of this pin accepted it and the symbol form cannot.
    const file = fileOf("surface/index.ts");
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file, "utf8")).toContain("CliOptions");
    expect(await resolveOf("surface/index.ts#CliOptions")).toBeUndefined();
  });

  it("translates every declared failure value through the ONE table, and the two base read variants land on one member", () => {
    // Every declared failure value answers a member the byte table carries.
    const members = Object.values(FAILURE_REASONS).map((translate) => translate as never);
    expect(members.length).toBeGreaterThan(0);
    expect(USAGE_BYTES["read-failure"].producer).toContain("#");
    expect(USAGE_BYTES["write-failure"].producer).toContain("#");
    expect(FAILURE_REASONS.absent({ kind: "absent", target: "t" })).toEqual({
      kind: "base-absent",
      target: "t",
    });
    expect(FAILURE_REASONS.corrupt({ kind: "corrupt", target: "t" })).toEqual({
      kind: "base-absent",
      target: "t",
    });
  });
});

describe("the skeleton landing", () => {
  it("writes the target through the injected writer and echoes the repo-relative path", async () => {
    const repo = mkdtempSync(path.join(tmpdir(), "cmd-skeleton-"));
    try {
      const target = "landed.md";
      const { Documents } = await import("../../../docs/index.ts");
      const documents = new Documents({
        readText: (rel) => ({ kind: "read-failure", target: rel }),
        today: "2026-01-01",
        textWriter: (rel, text) => {
          const absolute = path.join(repo, rel);
          // The writer is the ONLY landing point — the shell never touches the file system.
          mkdirSync(path.dirname(absolute), { recursive: true });
          writeFileSync(absolute, text, "utf8");
          return { kind: "written", target: rel };
        },
        translate,
      });
      const harness = new Harness({
        documents,
        relative: (raw) => raw as RepoPath,
      });
      const code = await harness.cli.run(["spec", "schema", "--output", "skeleton", target]);
      expect(code).toBe(0);
      expect(harness.stdout).toBe(`${target}\n`);
      const absolute = path.join(repo, target);
      expect(existsSync(absolute)).toBe(true);
      const bytes = readFileSync(absolute, "utf8");
      expect(bytes.length).toBeGreaterThan(0);
      expect(bytes).toBe(`${documents.skeletonOf("spec")}\n`);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });
});

describe("the zh-CN command-tree arm", () => {
  const zhRead = new CatalogLoader().read("zh-CN");
  const enRead = new CatalogLoader().read("en");
  const catalog = zhRead.kind === "ok" ? zhRead.entries : {};
  const enCatalog = enRead.kind === "ok" ? enRead.entries : {};
  const zh = Messages.of("zh-CN").translate;

  /** One catalog entry formatted as the zh-CN locale renders it. */
  const fromCatalog = (key: string, params: Record<string, string | number> = {}): string => {
    const entry = catalog[key];
    expect(entry, `zh-CN catalog carries ${key}`).toBeDefined();
    return String(new IntlMessageFormat(entry ?? "", "zh-CN").format(params));
  };

  it("renders every command description, flag help and the program facts from the zh-CN catalog", () => {
    const builder = new CommandTreeBuilder(zh);
    expect(builder.program.description()).toBe(fromCatalog("cli.program.description"));
    const assertOptions = (
      owner: typeof builder.program | undefined,
      keys: readonly {
        readonly key: string;
        readonly required?: boolean;
        readonly valueType?: string;
      }[],
      where: string,
    ): void => {
      for (const declared of keys) {
        const row = ARGV_CHANNEL[declared.key];
        if (row === undefined) continue;
        const option = owner?.options.find((candidate) => candidate.long === row.flag);
        expect(option, `${where} offers ${row.flag}`).toBeDefined();
        const expected =
          declared.valueType === "branch"
            ? fromCatalog("cli.help.baseBranch")
            : fromCatalog(row.help, { max: MAX_TASKS_PER_WAVE });
        expect(option?.description).toBe(
          `${expected}${declared.required === true ? fromCatalog("cli.help.requiredMarker") : ""}`,
        );
      }
    };
    const walk = (
      parent: typeof builder.program,
      specs: readonly CliCommandSpec[],
      prefix: string,
    ): void => {
      for (const spec of specs) {
        const node = parent.commands.find((candidate) => candidate.name() === spec.name);
        expect(node, `command node ${prefix}${spec.name}`).toBeDefined();
        expect(node?.description(), `description ${prefix}${spec.name}`).toBe(
          fromCatalog(spec.description, { max: MAX_TASKS_PER_WAVE }),
        );
        assertOptions(node, spec.keys, `${prefix}${spec.name}`);
        for (const leaf of spec.leaves ?? []) {
          const leafNode = node?.commands.find((candidate) => candidate.name() === leaf.name);
          expect(leafNode, `leaf node ${prefix}${spec.name} ${leaf.name}`).toBeDefined();
          expect(leafNode?.description()).toBe(fromCatalog(leaf.description));
          assertOptions(leafNode, leaf.keys, `${prefix}${spec.name} ${leaf.name}`);
        }
        walk(node ?? parent, spec.members ?? [], `${prefix}${spec.name} `);
      }
    };
    walk(builder.program, CLI_COMMANDS, "");
    // Program-scope rows are registered on every node and speak the zh-CN catalog too.
    const implement = builder.program.commands
      .find((candidate) => candidate.name() === "wave")
      ?.commands.find((candidate) => candidate.name() === "implement");
    expect(implement, "wave implement node").toBeDefined();
    for (const row of Object.values(ARGV_CHANNEL).filter((entry) => entry.scope === "program")) {
      if (row.flag === "--help") continue;
      const owner = row.flag === "--version" ? builder.program : implement;
      const option = owner?.options.find((candidate) => candidate.long === row.flag);
      expect(option?.description, `program option ${row.flag}`).toBe(fromCatalog(row.help));
    }
    // Both catalogs differ on human sentences: the zh-CN arm is not accidentally reading en.
    expect(fromCatalog("cli.program.description")).not.toBe(enCatalog["cli.program.description"]);
  });

  it("renders zh-CN help, the schema term and the usage errors through the injected port", async () => {
    // `commander` wraps its help columns, so every byte assertion folds whitespace first.
    const flat = (text: string): string => text.replace(/\s+/g, " ").trim();
    const program = new Harness({ translate: zh });
    expect(await program.cli.run(["--help"])).toBe(0);
    const programOut = flat(program.stdout);
    expect(programOut).toContain(fromCatalog("cli.program.description"));
    expect(programOut).toContain(fromCatalog("cli.help.examplesHeading"));
    const members = Object.values(ARGV_CHANNEL)
      .filter((row) => row.scope === "program")
      .map((row) => row.flag)
      .join(", ");
    expect(programOut).toContain(fromCatalog("cli.help.programFlags", { members }));
    expect(programOut).toContain(fromCatalog("cli.command.wave.description"));
    expect(programOut).toContain(fromCatalog("cli.command.spec.description"));
    expect(programOut).toContain(fromCatalog("cli.help.sections.wave"));
    expect(programOut).toContain(fromCatalog("cli.command.wave.implement.example"));

    const implement = new Harness({ translate: zh });
    expect(await implement.cli.run(["wave", "implement", "--help"])).toBe(0);
    const implementOut = flat(implement.stdout);
    expect(implementOut).toContain(fromCatalog("cli.arg.tasks.help", { max: MAX_TASKS_PER_WAVE }));
    expect(implementOut).toContain(fromCatalog("cli.help.requiredMarker"));
    expect(implementOut).toContain(fromCatalog("cli.help.examplesHeading"));
    expect(implementOut).toContain(fromCatalog("cli.command.wave.implement.example"));

    const baseSet = new Harness({ translate: zh });
    expect(await baseSet.cli.run(["plan", "base", "set", "--help"])).toBe(0);
    expect(flat(baseSet.stdout)).toContain(fromCatalog("cli.help.baseBranch"));

    const schema = new Harness({ translate: zh });
    expect(await schema.cli.run(["spec", "schema", "--help"])).toBe(0);
    expect(flat(schema.stdout)).toContain(fromCatalog("cli.help.targetArgument"));

    const required = new Harness({ translate: zh });
    expect(await required.cli.run(["wave", "review", "--tasks", "1"])).toBe(2);
    expect(required.stderr).toBe(
      `error: ${fromCatalog("cli.error.requiredWhenType", {
        missing: "--plan",
        commandPath: "wave review",
      })}\n`,
    );

    const badEnum = new Harness({ translate: zh });
    expect(await badEnum.cli.run(["spec", "board", "p.md", "--detail", "nope"])).toBe(2);
    expect(badEnum.stderr).toContain(
      fromCatalog("cli.error.enumMustBeOneOf", {
        values: ARGV_CHANNEL.detail.values.join(" | "),
      }),
    );

    const badList = new Harness({ translate: zh });
    expect(await badList.cli.run(["wave", "implement", "--tasks", "x", "--plan", "p.md"])).toBe(2);
    expect(badList.stderr).toContain(
      fromCatalog("cli.error.intListMustBeIntegers", { invalid: "x" }),
    );
  });

  it("keeps the en bytes unchanged when the en translator is injected", async () => {
    const program = new Harness({ translate: Messages.english().translate });
    expect(await program.cli.run(["--help"])).toBe(0);
    expect(program.stdout).toContain("the CDD engine's command line");
    expect(program.stdout).toContain("Examples:");
    expect(program.stdout).toContain("the wave work-scope group — implement | review | fix");
    const node = new Harness({ translate: Messages.english().translate });
    expect(await node.cli.run(["wave", "implement", "--help"])).toBe(0);
    expect(node.stdout).toContain("run the task implement phase — at most 3 tasks per wave");
    expect(node.stdout).toContain(" (required)");
    expect(node.stdout).toContain("the CDD plan document path");
    const required = new Harness({ translate: Messages.english().translate });
    expect(await required.cli.run(["wave", "review", "--tasks", "1"])).toBe(2);
    expect(required.stderr).toBe("error: --plan required for cdd wave review\n");
  });
});

describe("the grouped command tree's help and scope faces", () => {
  const GROUPS = [
    { name: "spec", members: ["check", "review", "fix", "board", "schema"] },
    { name: "plan", members: ["check", "review", "fix", "board", "schema", "base"] },
    { name: "decision", members: ["land", "check", "board", "schema"] },
    { name: "wave", members: ["implement", "review", "fix"] },
    { name: "branch", members: ["review", "fix"] },
  ] as const;

  it("prints the group's own help on the usage stream for a bare group call, exit 2, no dispatch", async () => {
    for (const group of GROUPS) {
      const harness = new Harness();
      expect(await harness.cli.run([group.name]), group.name).toBe(2);
      expect(harness.stdout, group.name).toBe("");
      expect(harness.stderr, group.name).toContain(`Usage: cdd ${group.name}`);
      for (const member of group.members) {
        expect(harness.stderr, `${group.name} lists ${member}`).toContain(member);
      }
    }
  });

  it("rejects a group node's --dry-run as the declared dry-run-scope usage with the group's usage line", async () => {
    for (const group of GROUPS) {
      const harness = new Harness();
      expect(await harness.cli.run([group.name, "--dry-run"]), group.name).toBe(2);
      expect(harness.stderr.startsWith(`Usage: cdd ${group.name}`), group.name).toBe(true);
      expect(harness.stderr, group.name).toContain(translate("surface.usage.dryRunScope"));
      expect(harness.stderr, group.name).not.toContain("unknown option");
    }
  });

  it("lists each group's members on its --help and keeps member usage lines on the new path", async () => {
    for (const group of GROUPS) {
      const help = new Harness();
      expect(await help.cli.run([group.name, "--help"]), group.name).toBe(0);
      expect(help.stdout, group.name).toContain(`Usage: cdd ${group.name} [options] [command]`);
      for (const member of group.members) {
        expect(help.stdout, `${group.name} lists ${member}`).toContain(`  ${member}`);
      }
      expect(help.stdout, `${group.name} prints no Examples`).not.toContain("Examples:");
    }
  });

  it("prints usage, options and Examples on every example-bearing node, and no Examples on a group node", async () => {
    const exampleRows = [
      { path: ["spec", "check"], key: "cli.command.spec.check.example" },
      { path: ["spec", "review"], key: "cli.command.spec.review.example" },
      { path: ["spec", "fix"], key: "cli.command.spec.fix.example" },
      { path: ["spec", "board"], key: "cli.command.spec.board.example" },
      { path: ["spec", "schema"], key: "cli.command.spec.schema.example" },
      { path: ["plan", "check"], key: "cli.command.plan.check.example" },
      { path: ["plan", "review"], key: "cli.command.plan.review.example" },
      { path: ["plan", "fix"], key: "cli.command.plan.fix.example" },
      { path: ["plan", "board"], key: "cli.command.plan.board.example" },
      { path: ["plan", "schema"], key: "cli.command.plan.schema.example" },
      { path: ["plan", "base", "get"], key: "cli.command.plan.base.get.example" },
      { path: ["plan", "base", "set"], key: "cli.command.plan.base.set.example" },
      { path: ["decision", "land"], key: "cli.command.decision.land.example" },
      { path: ["decision", "check"], key: "cli.command.decision.check.example" },
      { path: ["decision", "board"], key: "cli.command.decision.board.example" },
      { path: ["decision", "schema"], key: "cli.command.decision.schema.example" },
      { path: ["wave", "implement"], key: "cli.command.wave.implement.example" },
      { path: ["wave", "review"], key: "cli.command.wave.review.example" },
      { path: ["wave", "fix"], key: "cli.command.wave.fix.example" },
      { path: ["branch", "review"], key: "cli.command.branch.review.example" },
      { path: ["branch", "fix"], key: "cli.command.branch.fix.example" },
      { path: ["prune"], key: "cli.command.prune.example" },
      { path: ["init"], key: "cli.command.init.example" },
    ] as const;
    for (const row of exampleRows) {
      const harness = new Harness();
      expect(await harness.cli.run([...row.path, "--help"]), row.path.join(" ")).toBe(0);
      const commandPath = row.path.join(" ");
      expect(harness.stdout, commandPath).toContain(`Usage: cdd ${commandPath}`);
      expect(harness.stdout, commandPath).toContain("Options:");
      expect(harness.stdout, commandPath).toContain("Examples:");
      expect(harness.stdout, commandPath).toContain(translate(row.key));
    }
    for (const path of [["plan", "base"], ["spec"]] as const) {
      const harness = new Harness();
      expect(await harness.cli.run([...path, "--help"]), path.join(" ")).toBe(0);
      expect(harness.stdout, path.join(" ")).toContain(`Usage: cdd ${path.join(" ")}`);
      expect(harness.stdout, path.join(" ")).toContain("Options:");
      expect(harness.stdout, path.join(" ")).not.toContain("Examples:");
    }
  });

  it("rejects the read faces' --dry-run with the full node path's usage line, and leaves dispatch members previewable", async () => {
    for (const [commandPath, argv] of [
      ["spec check", ["spec", "check", "p.md", "--dry-run"]],
      ["spec board", ["spec", "board", "p.md", "--dry-run"]],
      ["spec schema", ["spec", "schema", "--dry-run"]],
      ["decision check", ["decision", "check", "p.md", "--dry-run"]],
      [
        "plan base set",
        ["plan", "base", "set", "p.md", "--base", "main", "--source", "plan-field", "--dry-run"],
      ],
      ["plan base get", ["plan", "base", "get", "p.md", "--dry-run"]],
      ["prune", ["prune", "--dry-run"]],
    ] as const) {
      const harness = new Harness();
      expect(await harness.cli.run(argv), commandPath).toBe(2);
      expect(harness.stderr, commandPath).toContain(`Usage: cdd ${commandPath}`);
      expect(harness.stderr, commandPath).toContain(translate("surface.usage.dryRunScope"));
      expect(harness.stderr, commandPath).not.toContain("unknown option");
    }
    const preview = new Harness({
      run: stubRun(
        { advance: [], preview: [] },
        {
          preview: {
            kind: "held",
            state: { kind: "absent", locked: false },
            checked: [],
          },
        },
      ),
    });
    expect(
      await preview.cli.run(["wave", "implement", "--tasks", "1", "--plan", "p.md", "--dry-run"]),
    ).toBe(1);
    expect(preview.stderr).not.toContain(translate("surface.usage.dryRunScope"));
  });
});
