// packages/cdd-engine/src/surface/commands/review.ts
// `cdd spec|plan|wave|branch review` — the judge face's dispatch shell.
//
// INVARIANT — three actions and no fourth: read the parsed flags and the positional path,
// call ONE `run/` entry, hand its return value to the ONE output face. The dispatch /
// forecast fork reads the program flag's VALUE alone; the target type is the invoking
// group's name, so the shell reads no type flag at all.

import type { FrameRequest } from "../../run/advance/frame.ts";
import type { TargetType } from "../../run/advance/target-faces.ts";
import type { Run } from "../../run/index.ts";
import type { CliOutcome, CommandReporter, ParsedCommand } from "./declare.ts";

/** ReviewCommand — the `review` shell. Invariant: one frame request, one entry, one report
 *  (see the file's header). */
export class ReviewCommand {
  readonly #run: Run;
  readonly #report: CommandReporter;

  constructor(opts: { readonly run: Run; readonly report: CommandReporter }) {
    this.#run = opts.run;
    this.#report = opts.report;
  }

  /** Run one `review` invocation. */
  async run(parsed: ParsedCommand): Promise<number> {
    const request: FrameRequest = ReviewCommand.requestOf(parsed);
    const display = this.#report.checksDisplayOf(parsed.args.checks);
    const outcome: CliOutcome = parsed.dryRun
      ? { kind: "preview-entry", value: await this.#run.previewOf(request), request, display }
      : { kind: "advance-entry", value: await this.#run.advance(request), request, display };
    return this.#report.report(outcome, parsed.commandPath);
  }

  /** The parsed flags and the positional path, as the frame's argv-side input — one mapping,
   *  no judgment. The group names the type; a document group addresses its own document
   *  positionally while the wave and branch groups carry `--plan`. */
  static requestOf(parsed: ParsedCommand): FrameRequest {
    const type = parsed.commandPath.split(" ")[0] as TargetType;
    const path = parsed.positionals[0] ?? parsed.args.plan;
    return {
      command: "review",
      type,
      ...(parsed.args.tasks === undefined ? {} : { tasks: parsed.args.tasks }),
      ...(path === undefined ? {} : type === "spec" ? { spec: path } : { plan: path }),
      ...(parsed.args.cutover === "true" ? { cutover: true } : {}),
    };
  }
}
