import { describe, expect, it } from "vitest";
import type { Translate } from "../../../docs/index.ts";
import { Clock } from "../../../env/process/clock.ts";
import { HOST_IDS, type HostId } from "../../../env/process/host.ts";
import type { ProvisionRequest, ProvisionStep } from "../../../env/provision/init.ts";
import type { Run } from "../../../run/index.ts";
import { Cli } from "../../index.ts";
import { type InitFacts, type InitLine, InitRenderer } from "../../render/init.ts";
import { Messages } from "../../words/messages.ts";
import { Words } from "../../words/words.ts";
import type { BaseResolution } from "../base.ts";
import type { CliOutcome, CommandReporter, ParsedCommand } from "../declare.ts";
import {
  type HarnessSelect,
  type HarnessSelectInput,
  InitCommand,
  type PromptsFace,
} from "../init.ts";

const parsed = (over: Partial<ParsedCommand> = {}): ParsedCommand => ({
  commandPath: "init",
  leaf: null,
  args: {},
  positionals: [],
  dryRun: false,
  ...over,
});

class RecordingProvisioner {
  readonly planned: { readonly host: string; readonly request: ProvisionRequest }[] = [];
  applied = 0;

  plan(host: string, request: ProvisionRequest): readonly ProvisionStep[] {
    this.planned.push({ host, request });
    return [{ packageName: "a", tier: "core", argv: ["npm", "i", "a"] }];
  }

  async apply(): Promise<{ kind: "green" }> {
    this.applied += 1;
    return { kind: "green" };
  }
}

class PreviewRenderer {
  preview(facts: InitFacts): readonly InitLine[] {
    return [{ stream: "stdout", text: `preview:${facts.host}\n` }];
  }

  progress(): InitLine {
    return { stream: "stdout", text: "progress\n" };
  }

  green(): readonly InitLine[] {
    return [{ stream: "stdout", text: "green\n" }];
  }

  failure(): readonly InitLine[] {
    return [{ stream: "stderr", text: "failure\n" }];
  }

  selectMessage(): string {
    return "menu question";
  }
}

class RecordingReporter implements CommandReporter {
  readonly outcomes: { readonly outcome: CliOutcome; readonly commandPath: string }[] = [];

  report(outcome: CliOutcome, commandPath: string): number {
    this.outcomes.push({ outcome, commandPath });
    if (outcome.kind === "init") return outcome.exitCode;
    return outcome.kind === "usage" ? 2 : 0;
  }

  progress(): void {}

  checksDisplayOf(checks: string | undefined): { readonly checks: "failed" | "all" } {
    return { checks: checks === "all" ? "all" : "failed" };
  }
}

const shellOf = (opts: {
  readonly provisioner?: RecordingProvisioner;
  readonly reporter?: RecordingReporter;
  readonly select?: HarnessSelect;
  readonly interactive?: boolean;
  readonly detectedHost?: string;
}): {
  readonly shell: InitCommand;
  readonly provisioner: RecordingProvisioner;
  readonly reporter: RecordingReporter;
} => {
  const provisioner = opts.provisioner ?? new RecordingProvisioner();
  const reporter = opts.reporter ?? new RecordingReporter();
  const shell = new InitCommand({
    provisioner: provisioner as never,
    renderer: new PreviewRenderer() as never,
    report: reporter,
    ...(opts.select === undefined ? {} : { select: opts.select }),
    interactive: opts.interactive ?? false,
    detectedHost: opts.detectedHost ?? "",
  });
  return { shell, provisioner, reporter };
};

class CapturingCli {
  readonly out: string[] = [];
  readonly err: string[] = [];
  readonly cli: Cli;

  constructor(options: ConstructorParameters<typeof Cli>[0] = {}) {
    this.cli = new Cli({
      translate: Messages.english().translate,
      ...options,
      io: { stdout: (text) => this.out.push(text), stderr: (text) => this.err.push(text) },
    });
  }
}

describe("cdd init — the target host when --harness is absent", () => {
  it("uses an explicit --harness and never opens the menu", async () => {
    let calls = 0;
    const select: HarnessSelect = async () => {
      calls += 1;
      return "claude";
    };
    const { shell, provisioner } = shellOf({
      interactive: true,
      detectedHost: "claude",
      select,
    });
    const code = await shell.run(parsed({ dryRun: true, args: { harness: "pi" } }));
    expect(code).toBe(0);
    expect(calls).toBe(0);
    expect(provisioner.planned.map((row) => row.host)).toEqual(["pi"]);
  });

  it("opens a HOST_IDS-ordered menu and presets the cursor on a detected hit", async () => {
    const seen: HarnessSelectInput[] = [];
    const select: HarnessSelect = async (input) => {
      seen.push(input);
      return "claude";
    };
    const { shell, provisioner } = shellOf({ interactive: true, detectedHost: "pi", select });
    const code = await shell.run(parsed({ dryRun: false }));
    expect(code).toBe(0);
    expect(seen[0]?.options.map((option) => option.value)).toEqual([...HOST_IDS]);
    expect(seen[0]?.initialValue).toBe("pi");
    expect(seen[0]?.message.length).toBeGreaterThan(0);
    expect(provisioner.planned.map((row) => row.host)).toEqual(["claude"]);
  });

  it("resolves the menu question through the word table in the active locale", async () => {
    const menuMessageOf = async (translate: Translate): Promise<string | undefined> => {
      const messages: string[] = [];
      const shell = new InitCommand({
        provisioner: new RecordingProvisioner() as never,
        renderer: new InitRenderer(new Words({ clock: new Clock(() => 0), translate })),
        report: new RecordingReporter(),
        interactive: true,
        select: async (input) => {
          messages.push(input.message);
          return input.initialValue;
        },
      });
      expect(await shell.run(parsed({ dryRun: true }))).toBe(0);
      return messages[0];
    };
    expect(await menuMessageOf(Messages.english().translate)).toBe("Select the harness:");
    expect(await menuMessageOf(Messages.of("zh-CN").translate)).toBe("选择 harness:");
  });

  it("defaults to non-interactive when the caller does not say", async () => {
    let calls = 0;
    const shell = new InitCommand({
      provisioner: new RecordingProvisioner() as never,
      renderer: new PreviewRenderer() as never,
      report: new RecordingReporter(),
      detectedHost: "pi",
      select: async () => {
        calls += 1;
        return "claude";
      },
    });
    expect(await shell.run(parsed({ dryRun: true }))).toBe(0);
    expect(calls).toBe(0);
  });

  it("falls back to HOST_IDS[0] as the initial value when detection misses", async () => {
    const initialValues: HostId[] = [];
    const select: HarnessSelect = async (input) => {
      initialValues.push(input.initialValue);
      return input.initialValue;
    };
    for (const detectedHost of ["", "nope"]) {
      const { shell } = shellOf({ interactive: true, detectedHost, select });
      await shell.run(parsed({ dryRun: true }));
    }
    expect(initialValues).toEqual([HOST_IDS[0], HOST_IDS[0]]);
  });

  it("treats a cancelled menu as no selection: missing-harness, exit 2, no install", async () => {
    const { shell, provisioner, reporter } = shellOf({
      interactive: true,
      select: async () => null,
    });
    const code = await shell.run(parsed({ dryRun: false }));
    expect(code).toBe(2);
    expect(provisioner.planned).toEqual([]);
    expect(provisioner.applied).toBe(0);
    expect(reporter.outcomes[0]?.outcome).toEqual({
      kind: "usage",
      reason: { kind: "missing-harness" },
    });
  });

  it("normalizes a cancel symbol from the prompt face to null", async () => {
    const cancelFace = async (): Promise<PromptsFace> => ({
      select: async () => Symbol("clack:cancel"),
      isCancel: (value) => typeof value === "symbol",
    });
    const cancelled = shellOf({
      interactive: true,
      select: InitCommand.selectOf(cancelFace),
    });
    const code = await cancelled.shell.run(parsed({ dryRun: false }));
    expect(code).toBe(2);
    expect(cancelled.provisioner.planned).toEqual([]);

    const pickedFace = async (): Promise<PromptsFace> => ({
      select: async () => "pi",
      isCancel: (value) => typeof value === "symbol",
    });
    const picked = shellOf({
      interactive: true,
      select: InitCommand.selectOf(pickedFace),
    });
    expect(await picked.shell.run(parsed({ dryRun: true }))).toBe(0);
    expect(picked.provisioner.planned.map((row) => row.host)).toEqual(["pi"]);
  });

  it("adopts the detected host on a non-TTY and refuses when detection is empty", async () => {
    const hit = shellOf({ interactive: false, detectedHost: "pi" });
    expect(await hit.shell.run(parsed({ dryRun: true }))).toBe(0);
    expect(hit.provisioner.planned.map((row) => row.host)).toEqual(["pi"]);

    for (const detectedHost of ["", "bogus"]) {
      const miss = shellOf({ interactive: false, detectedHost });
      expect(await miss.shell.run(parsed({ dryRun: false }))).toBe(2);
      expect(miss.provisioner.planned).toEqual([]);
      expect(miss.reporter.outcomes[0]?.outcome).toEqual({
        kind: "usage",
        reason: { kind: "missing-harness" },
      });
    }
  });

  it("lets a selected host reach the dry-run preview", async () => {
    const { shell, provisioner, reporter } = shellOf({
      interactive: true,
      select: async () => "claude",
    });
    const code = await shell.run(parsed({ dryRun: true }));
    expect(code).toBe(0);
    expect(provisioner.planned.map((row) => row.host)).toEqual(["claude"]);
    expect(provisioner.applied).toBe(0);
    const outcome = reporter.outcomes[0]?.outcome;
    if (outcome?.kind !== "init") throw new Error("expected an init outcome");
    expect(outcome.lines.map((line) => line.text).join("")).toContain("preview:claude");
  });
});

describe("cdd init — the frozen missing-harness refusal through the CLI", () => {
  const refused = async (
    argv: readonly string[],
    options: ConstructorParameters<typeof Cli>[0] = {},
  ) => {
    const planned: string[] = [];
    const harness = new CapturingCli({
      interactive: false,
      host: "",
      provisioner: {
        plan: (host: string) => {
          planned.push(host);
          return [];
        },
        apply: async () => ({ kind: "green" as const }),
      } as never,
      ...options,
    });
    const code = await harness.cli.run(argv);
    return { code, stderr: harness.err.join(""), stdout: harness.out.join(""), planned };
  };

  it("prints the exact single-line bytes at exit 2 in both locales", async () => {
    for (const translate of [Messages.english().translate, Messages.of("zh-CN").translate]) {
      const result = await refused(["init", "--dry-run"], { translate });
      expect(result.code).toBe(2);
      expect(result.stderr).toBe("error: required option '--harness <claude|pi>' not specified\n");
      expect(result.stdout).toBe("");
      expect(result.planned).toEqual([]);
    }
  });

  it("does not prompt when --harness is given even on an interactive surface", async () => {
    const planned: string[] = [];
    const harness = new CapturingCli({
      interactive: true,
      host: "",
      provisioner: {
        plan: (host: string) => {
          planned.push(host);
          return [];
        },
        apply: async () => ({ kind: "green" as const }),
      } as never,
    });
    const code = await harness.cli.run(["init", "--harness", "pi", "--dry-run"]);
    expect(code).toBe(0);
    expect(planned).toEqual(["pi"]);
  });
});

describe("the other commands never open the menu", () => {
  const stubRun = (calls: string[]): Run =>
    ({
      advance: async (request: { readonly command: string }) => {
        calls.push(request.command);
        return { kind: "usage", reason: { kind: "read-failure", target: "x.md" } };
      },
      previewOf: async (request: { readonly command: string }) => {
        calls.push(request.command);
        return { kind: "usage", reason: { kind: "read-failure", target: "x.md" } };
      },
    }) as unknown as Run;

  it("runs the work and read commands under an interactive predicate without prompting", async () => {
    for (const [argv, expected] of [
      [["round", "implement", "--tasks", "1", "--plan", "p.md"], "implement"],
      [["round", "review", "--type", "wave", "--plan", "p.md"], "review"],
      [["round", "fix", "--type", "wave", "--plan", "p.md", "--reviews", "r.md"], "fix"],
    ] as const) {
      const calls: string[] = [];
      const harness = new CapturingCli({ interactive: true, host: "", run: stubRun(calls) });
      const code = await harness.cli.run(argv);
      expect(code).toBe(2);
      expect(calls).toEqual([expected]);
      expect(harness.err.join("")).not.toContain("required option '--harness");
    }

    const resolved: string[] = [];
    const read = new CapturingCli({
      interactive: true,
      host: "",
      run: stubRun([]),
      base: (planArg: string): BaseResolution => {
        resolved.push(planArg);
        return {
          kind: "refused",
          outcome: { kind: "usage", reason: { kind: "read-failure", target: "x.md" } },
        };
      },
    });
    const readCode = await read.cli.run(["base", "get", "--plan", "p.md"]);
    expect(readCode).toBe(2);
    expect(resolved).toEqual(["p.md"]);
    expect(read.err.join("")).not.toContain("required option '--harness");
  });
});
