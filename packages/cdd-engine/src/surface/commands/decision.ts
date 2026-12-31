// packages/cdd-engine/src/surface/commands/decision.ts
// `cdd decision land <path>` and `cdd decision board <path>` — the decision group's two
// shells.
//
// INVARIANT — judge first, record second: `land` runs the document's own doc-contract before
// the ledger write, and an already landed slug is never overwritten (the ledger only
// compares). `board` judges no contract at all: it renders the freeze face the document slice
// reads, so a decision whose contract fails still answers its freeze state, while a head the
// face cannot key on (unparsable, declaring a doc-type other than `decision`, or declaring no
// slug) is refused rather than rendered empty.

import type { DecisionFreezeFace, Documents, Finding } from "../../docs/index.ts";
import type { DecisionLedger } from "../../run/ledger/decisions.ts";
import type { CliOutcome, CommandReporter, ParsedCommand } from "./declare.ts";
import type { RelativePath } from "./schema.ts";

/** The landing refusal reasons — each names the fact the caller has to repair. */
export type DecisionLandRefusal =
  "unreadable" | "not-decision" | "doc-contract" | "ledger-unreadable" | "write-failure";

/** The decision-land answer, as the shell hands it to the surface door. */
export type DecisionLandValue =
  | { readonly kind: "landed"; readonly slug: string; readonly digest: string }
  | { readonly kind: "unchanged"; readonly slug: string; readonly digest: string }
  | {
      readonly kind: "conflict";
      readonly slug: string;
      readonly recorded: string;
      readonly current: string;
    }
  | {
      readonly kind: "refused";
      readonly reason: DecisionLandRefusal;
      readonly target: string;
      readonly slug?: string;
      readonly findings?: readonly Finding[];
    };

/** The `decision board` answer, as the shell hands it to the surface door: the freeze face, or
 *  the coordinate the read could not key on. */
export type DecisionBoardValue =
  | Extract<DecisionFreezeFace, { kind: "freeze" } | { kind: "unusable-head" }>
  | { readonly kind: "unreadable"; readonly target: string };

/** DecisionCommand — the `decision` group's shells. Invariant: one document judgment before
 *  one ledger landing, and one freeze-face read with no judgment at all (see the file's
 *  header). */
export class DecisionCommand {
  readonly #documents: Documents;
  readonly #ledger: DecisionLedger;
  readonly #relative: RelativePath;
  readonly #report: CommandReporter;

  constructor(opts: {
    readonly documents: Documents;
    readonly ledger: DecisionLedger;
    readonly relative: RelativePath;
    readonly report: CommandReporter;
  }) {
    this.#documents = opts.documents;
    this.#ledger = opts.ledger;
    this.#relative = opts.relative;
    this.#report = opts.report;
  }

  /** Run one `decision land` invocation — the document path is the command's own positional. */
  run(parsed: ParsedCommand): number {
    const raw = parsed.positionals[0] ?? "";
    const rel = this.#relative(raw);
    const outcome: CliOutcome = {
      kind: "decision-land",
      value: this.#valueOf(rel),
    };
    return this.#report.report(outcome, parsed.commandPath);
  }

  /** Run one `decision board` invocation — the freeze face of the positional document. */
  board(parsed: ParsedCommand): number {
    const face = this.#documents.freezeFaceOf(this.#relative(parsed.positionals[0] ?? ""));
    const value: DecisionBoardValue =
      face.kind === "read-failure" ? { kind: "unreadable", target: String(face.target) } : face;
    const outcome: CliOutcome = { kind: "decision-board", value };
    return this.#report.report(outcome, parsed.commandPath);
  }

  #valueOf(rel: ReturnType<RelativePath>): DecisionLandValue {
    const judgment = this.#documents.judgeTarget(rel);
    if (judgment.kind === "read-failure") {
      return { kind: "refused", reason: "unreadable", target: String(rel) };
    }
    if (judgment.kind === "declared-type-miss" || judgment.docKey !== "decision") {
      return { kind: "refused", reason: "not-decision", target: String(rel) };
    }
    const blocking = judgment.findings.filter(
      (finding) => finding.severity === "block" && finding.kind !== "decision-freeze",
    );
    if (blocking.length > 0) {
      return {
        kind: "refused",
        reason: "doc-contract",
        target: String(rel),
        findings: blocking,
      };
    }
    const landing = this.#ledger.land(rel);
    switch (landing.kind) {
      case "landed":
        return { kind: "landed", slug: landing.slug, digest: landing.digest };
      case "unchanged":
        return { kind: "unchanged", slug: landing.slug, digest: landing.digest };
      case "conflict":
        return {
          kind: "conflict",
          slug: landing.slug,
          recorded: landing.recorded,
          current: landing.current,
        };
      case "unreadable":
        return { kind: "refused", reason: "unreadable", target: String(landing.target) };
      case "ledger-unreadable":
        return { kind: "refused", reason: "ledger-unreadable", target: String(rel) };
      case "write-failure":
        return {
          kind: "refused",
          reason: "write-failure",
          target: String(rel),
          slug: landing.slug,
        };
    }
  }
}
