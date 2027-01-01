// packages/cdd-engine/src/surface/commands/check.ts
// `cdd spec|plan|decision check <path>` — one document's own judgment, printed for its editor.
//
// INVARIANT — three actions and no fourth: read the positional path, call the document
// slice's ONE gate (`Documents#judgeTarget`), and hand the closed value it answers to the
// ONE output face. The shell reads no file, builds no graph, spells no rule row and
// composes no byte: the read, the input assembly and the judgment are the slice's, and the
// rendering is the surface door's (`Cli#report`), which is what keeps this command answering
// the SAME rule set the pre-dispatch `doc-contract` row does.
//
// The document's type is never argv: it is the `doc-type:` the document's own head declares.
// A head that declares no usable type is a usage rejection (exit 2), never a default face —
// any default would judge a rule set the document never declared.
//
// EXIT CONTRACT — `0` no blocking finding (warnings may stand) and, on the plan face, no
// graph issue; `1` any blocking finding or any graph issue; `2` a usage error or a target
// with nothing to judge. A refused invocation is the command's OWN line, not a row of the
// closed usage table: that table maps a reason kind, and these name the flag, the target or
// the declared value the caller has to repair.
//
// A YIELD IS NOT A PASS — a row the document's closure exempts, and the layer rule a plan
// without usable layers yields, each print their own row, so a skipped judgment is never
// read as a green one.

import type { DocumentJudgment, Documents } from "../../docs/index.ts";
import type { CliOutcome, CommandReporter, ParsedCommand } from "./declare.ts";
import type { RelativePath } from "./schema.ts";

/** CheckCommand — the `check` shell. Invariant: one gate, one report (see the file's header). */
export class CheckCommand {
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

  /** Run one `check` invocation — the document path is the command's own positional. */
  run(parsed: ParsedCommand): number {
    const raw = parsed.positionals[0];
    const outcome: CliOutcome =
      raw === undefined
        ? { kind: "check", value: { kind: "usage", reason: "missing-target" } }
        : {
            kind: "check",
            value: this.#documents.judgeTarget(this.#relative(raw)),
          };
    return this.#report.report(outcome, parsed.commandPath);
  }
}

/** The check face's closed value — a judged document, or the invocation shape it refused
 *  before any document was read. */
export type CheckValue = DocumentJudgment | CheckUsage;

/** The invocation shape the command's definition domain refuses before a read: no document
 *  path at all. */
export interface CheckUsage {
  readonly kind: "usage";
  readonly reason: "missing-target";
}
