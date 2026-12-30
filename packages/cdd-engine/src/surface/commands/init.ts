// packages/cdd-engine/src/surface/commands/init.ts
// `cdd init` — the repo-independent harness bootstrap.
//
// INVARIANT — three actions and no fourth: read the parsed flags, call `Provisioner`'s ONE
// plan (then its ONE run, or the preview render), and hand the rendered lines to the ONE
// output face. Both writers belong to that face: the progress rows and the green summary ride
// stdout, the first-failure report's three rows ride stderr, and the failure's `exit <code>`
// cell is `apply`'s own value. Nothing here spawns, formats a step or decides a tier.

import type { HostId } from "../../env/process/host.ts";
import type { Provisioner, ProvisionRequest, ProvisionStep } from "../../env/provision/init.ts";
import type { InitFacts, InitLine, InitRenderer } from "../render/init.ts";
import type { CliOutcome, CommandReporter, ParsedCommand } from "./declare.ts";

/** One menu option offered by the selection port. */
export interface HarnessOption {
  readonly value: HostId;
  readonly label: string;
}

/** The menu the selection port renders. */
export interface HarnessSelectInput {
  readonly message: string;
  readonly options: readonly HarnessOption[];
  readonly initialValue: HostId;
}

/** The selection port — a chosen host, or `null` for cancel / EOF. */
export type HarnessSelect = (input: HarnessSelectInput) => Promise<HostId | null>;

/** The prompt face the default selection port drives — injected so cancel normalization can be
 *  pinned without a terminal. */
export interface PromptsFace {
  readonly select: (input: {
    readonly message: string;
    readonly options: readonly { readonly value: HostId; readonly label: string }[];
    readonly initialValue: HostId;
  }) => Promise<unknown>;
  readonly isCancel: (value: unknown) => boolean;
}

/** The menu question. */
const SELECT_MESSAGE = "Select the harness:";

/** InitCommand — the `init` shell. Invariant: one plan, one run, one report (see the file's
 *  header). */
export class InitCommand {
  readonly #provisioner: Provisioner;
  readonly #renderer: InitRenderer;
  readonly #report: CommandReporter;
  readonly #select: HarnessSelect;
  readonly #interactive: boolean;
  readonly #detectedHost: string;

  constructor(opts: {
    readonly provisioner: Provisioner;
    readonly renderer: InitRenderer;
    readonly report: CommandReporter;
    readonly select?: HarnessSelect;
    readonly interactive?: boolean;
    readonly detectedHost?: string;
  }) {
    this.#provisioner = opts.provisioner;
    this.#renderer = opts.renderer;
    this.#report = opts.report;
    this.#select = opts.select ?? InitCommand.lazyClackSelect();
    this.#interactive =
      opts.interactive ?? (process.stdin.isTTY === true && process.stdout.isTTY === true);
    this.#detectedHost = opts.detectedHost ?? "";
  }

  /** A selection port over a prompt face — `isCancel` (a `CANCEL_SYMBOL`) normalizes to `null`. */
  static selectOf(prompts: () => Promise<PromptsFace>): HarnessSelect {
    return async (input) => {
      const face = await prompts();
      const picked = await face.select(input);
      return face.isCancel(picked) ? null : (picked as HostId);
    };
  }

  /** The default port: `@clack/prompts` is loaded only when the menu actually opens. */
  static lazyClackSelect(): HarnessSelect {
    return InitCommand.selectOf(async () => {
      const prompts = await import("@clack/prompts");
      return {
        select: (menu) =>
          prompts.select<HostId>({
            message: menu.message,
            options: menu.options.map((option) => ({
              value: option.value,
              label: option.label,
            })),
            initialValue: menu.initialValue,
          }),
        isCancel: (value) => prompts.isCancel(value),
      };
    });
  }

  /** Run one `init` invocation. */
  async run(parsed: ParsedCommand): Promise<number> {
    const host = await this.#targetHostOf(parsed);
    if (host === null) {
      const refusal: CliOutcome = {
        kind: "usage",
        reason: { kind: "missing-harness" },
      };
      return this.#report.report(refusal, parsed.commandPath);
    }
    const request: ProvisionRequest = InitCommand.requestOf(parsed);
    const steps: readonly ProvisionStep[] = this.#provisioner.plan(host, request);
    const facts: InitFacts = {
      host,
      shape: request.shape,
      recommended: request.recommended,
      steps,
    };
    if (parsed.dryRun) {
      const outcome: CliOutcome = {
        kind: "init",
        lines: this.#renderer.preview(facts),
        exitCode: 0,
      };
      return this.#report.report(outcome, parsed.commandPath);
    }
    const applied = await this.#provisioner.apply(steps, (index) =>
      this.#report.progress(InitCommand.#only(this.#renderer.progress(facts, index))),
    );
    const outcome: CliOutcome =
      applied.kind === "green"
        ? { kind: "init", lines: this.#renderer.green(facts), exitCode: 0 }
        : {
            kind: "init",
            lines: this.#renderer.failure(facts, applied.index, applied.exitCode),
            exitCode: 1,
          };
    return this.#report.report(outcome, parsed.commandPath);
  }

  /** The target host: an explicit `--harness`; else the menu when interactive; else the
   *  detected answer. `null` when none answered. */
  async #targetHostOf(parsed: ParsedCommand): Promise<HostId | null> {
    const given = parsed.args.harness;
    if (given !== undefined) return given as HostId;
    // The shell imports type-only; the host vocabulary is read from its one runtime source.
    const { HOST_IDS, isHostId } = await import("../../env/process/host.ts");
    if (this.#interactive) {
      return this.#select({
        message: SELECT_MESSAGE,
        options: HOST_IDS.map((id) => ({ value: id, label: id })),
        initialValue: isHostId(this.#detectedHost) ? this.#detectedHost : HOST_IDS[0],
      });
    }
    return isHostId(this.#detectedHost) ? this.#detectedHost : null;
  }

  /** The parsed flags, as the provisioning request — an absent flag is the core-only install
   *  face, never a derived default. */
  static requestOf(parsed: ParsedCommand): ProvisionRequest {
    return {
      shape: parsed.args.update === "true" ? "update" : "install",
      recommended: parsed.args.includeRecommends === "true",
    };
  }

  /** One line as the sequence array `progress` takes. */
  static #only(line: InitLine): readonly InitLine[] {
    return [line];
  }
}
