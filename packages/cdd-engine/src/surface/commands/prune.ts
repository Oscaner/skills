// packages/cdd-engine/src/surface/commands/prune.ts
// `cdd prune` — the read-only retirement scan's shell.
//
// INVARIANT — three actions and no fourth: call the injected scan ONCE and hand its entry
// array to the ONE output face as a `prune` outcome. The shell writes no file, takes no lock,
// writes no record and offers no deletion path: the scan is the read and the surface door
// renders the entries.

import type { PruneEntry } from "../../run/index.ts";
import type { CliOutcome, CommandReporter, ParsedCommand } from "./declare.ts";

/** The injected scan entry — one call answers the scan's whole entry list. */
export type PruneRead = () => Promise<readonly PruneEntry[]>;

/** PruneCommand — the `prune` shell. Invariant: one scan, one report (see the file's header). */
export class PruneCommand {
  readonly #scan: PruneRead;
  readonly #report: CommandReporter;

  constructor(opts: {
    readonly scan: PruneRead;
    readonly report: CommandReporter;
  }) {
    this.#scan = opts.scan;
    this.#report = opts.report;
  }

  /** Run one `prune` invocation — the scan takes no argument. */
  async run(parsed: ParsedCommand): Promise<number> {
    const value = await this.#scan();
    const outcome: CliOutcome = { kind: "prune", value };
    return this.#report.report(outcome, parsed.commandPath);
  }
}
