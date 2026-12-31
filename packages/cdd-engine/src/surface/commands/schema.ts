// packages/cdd-engine/src/surface/commands/schema.ts
// `cdd spec|plan|decision schema [target]` — the two schema faces of one document group.
//
// INVARIANT — the ONE value-dispatching shell: `--output` picks between `Documents`' TWO
// entries (`skeletonAt` when `--output skeleton`, `projectOf` for the json face), and there is
// no second branch beneath that pick. The document type is the invoking group's name, never a
// positional; the target's number and the write itself are all the document slice's: the shell
// renders nothing, writes nothing and never asks how many targets the json face takes.

import type { DocType } from "../../docs/identity/types.ts";
import type { Documents, ProjectionResult, SkeletonWrite } from "../../docs/index.ts";
import type { RepoPath } from "../../env/paths/root.ts";
import type { CliOutcome, CommandReporter, ParsedCommand } from "./declare.ts";

/** The shell's path face — the composition root's one relativize landing, so the shell never
 *  owns a repository basis. */
export type RelativePath = (raw: string) => RepoPath;

/** SchemaCommand — the `schema` shell. Invariant: one `--output` value dispatch, one report
 *  (see the file's header). */
export class SchemaCommand {
  readonly #documents: Documents;
  readonly #relative: RelativePath;
  readonly #report: CommandReporter;

  constructor(opts: {
    readonly documents: Documents;
    readonly relative: RelativePath;
    readonly report: CommandReporter;
  }) {
    this.#documents = opts.documents;
    this.#relative = opts.relative;
    this.#report = opts.report;
  }

  /** Run one `schema` invocation. The document type is the group the caller named; the one
   *  positional cell is the optional target (`[target]`). */
  run(parsed: ParsedCommand): number {
    const type = parsed.commandPath.split(" ")[0] as DocType;
    const rawTarget = parsed.positionals[0];
    const outcome: CliOutcome =
      parsed.args.output === "skeleton"
        ? {
            kind: "skeleton",
            value: this.#documents.skeletonAt(
              type,
              rawTarget === undefined ? undefined : this.#relative(rawTarget),
            ) satisfies SkeletonWrite,
          }
        : {
            kind: "projection",
            value: this.#documents.projectOf(
              type,
              rawTarget === undefined ? undefined : this.#relative(rawTarget),
            ) satisfies ProjectionResult,
          };
    return this.#report.report(outcome, parsed.commandPath);
  }
}
