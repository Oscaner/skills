// packages/cdd-engine/src/surface/commands/board.ts
// `cdd spec|plan board <path>` — the progress board's pure read.
//
// INVARIANT — three actions and no fourth: read the positional path, call `Run#boardOf` ONCE,
// hand its value to the ONE output face with the depth the caller asked for. The shell judges
// neither which family prints nor which round is anomalous: `--detail` is one VALUE the board
// renderer reads, and the tree-level refusal, the in-flight record and the artifact inventory
// are all the read's own cells.
//
// The entry document's target TYPE is the invoking group's name (`spec` · `plan`), read off
// the injected `TargetTypeRead` the composition root resolves from the command path — never
// an argv flag.

import type { FrameRequest } from "../../run/advance/frame.ts";
import type { TargetType } from "../../run/advance/target-faces.ts";
import type { Run } from "../../run/index.ts";
import type { BoardDisplay } from "../render/board.ts";
import type { CliOutcome, CommandReporter, ParsedCommand } from "./declare.ts";

/** The entry document's declared target type — the board's one non-argv cell. */
export type TargetTypeRead = (parsed: ParsedCommand) => TargetType;

/** BoardCommand — the `board` shell. Invariant: one board read, one report (see the file's
 *  header). */
export class BoardCommand {
  readonly #run: Run;
  readonly #typeOf: TargetTypeRead;
  readonly #report: CommandReporter;

  constructor(opts: {
    readonly run: Run;
    readonly typeOf: TargetTypeRead;
    readonly report: CommandReporter;
  }) {
    this.#run = opts.run;
    this.#typeOf = opts.typeOf;
    this.#report = opts.report;
  }

  /** Run one `board` invocation. */
  async run(parsed: ParsedCommand): Promise<number> {
    const value = await this.#run.boardOf(BoardCommand.requestOf(parsed, this.#typeOf(parsed)));
    const outcome: CliOutcome = {
      kind: "board-entry",
      value,
      display: BoardCommand.displayOf(parsed),
    };
    return this.#report.report(outcome, parsed.commandPath);
  }

  /** The board's one depth flag, as the flag's own value — an absent flag is the declared
   *  default (`standard`), never a derived one. */
  static displayOf(parsed: ParsedCommand): BoardDisplay {
    const detail = parsed.args.detail;
    return { detail: detail === "brief" || detail === "full" ? detail : "standard" };
  }

  /** The positional path and the group's type, as the board read's argv-side input. The
   *  frame's two target cells name the document the group addresses: `spec` on the spec
   *  group, `plan` on the plan group. */
  static requestOf(parsed: ParsedCommand, type: TargetType): FrameRequest {
    const path = parsed.positionals[0];
    return {
      command: "board",
      type,
      ...(path === undefined ? {} : type === "spec" ? { spec: path } : { plan: path }),
    };
  }
}
