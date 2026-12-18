// packages/cdd-engine/src/surface/commands/prune.ts
// `cdd prune` — the read-only retirement scan's shell.
//
// INVARIANT — three actions and no fourth: read the parsed `--face` flag (absent means both
// faces), call the injected scan ONCE, and hand its entry array to the ONE output face as a
// `prune` outcome. The shell writes no file, takes no lock, writes no record and offers no
// deletion path: the scan is the read and the surface door renders the entries.
//
// The face value's domain is declared in `ARGV_CHANNEL.face` and enforced by the parse layer,
// so an unknown value is a usage rejection (exit 2) before this shell ever runs.

import type { PruneEntry, PruneFace } from "../../run/index.ts";
import type { CliOutcome, CommandReporter, ParsedCommand } from "./declare.ts";

/** The injected scan entry — one call answers the entries of the selected face (or both when
 *  the face is absent). */
export type PruneRead = (face?: PruneFace) => Promise<readonly PruneEntry[]>;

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

  /** Run one `prune` invocation. */
  async run(parsed: ParsedCommand): Promise<number> {
    const value = await this.#scan(PruneCommand.faceOf(parsed));
    const outcome: CliOutcome = { kind: "prune", value };
    return this.#report.report(outcome, parsed.commandPath);
  }

  /** The scan face the caller asked for — an absent flag is both faces (`undefined`). */
  static faceOf(parsed: ParsedCommand): PruneFace | undefined {
    const raw = parsed.args.face;
    return raw === "docs" || raw === "sessions" ? raw : undefined;
  }
}
