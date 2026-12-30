// packages/cdd-engine/src/surface/commands/decision.ts
// `cdd decision land` — the one write leaf that freezes a decision record.
//
// INVARIANT — judge first, record second: the document's own doc-contract runs before the
// ledger write, and an already landed slug is never overwritten (the ledger only compares).

import type { Documents, Finding } from "../../docs/index.ts";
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

/** DecisionCommand — the `decision land` shell. Invariant: one document judgment before one
 *  ledger landing (see the file's header). */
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

  /** Run one `decision land` invocation. */
  run(parsed: ParsedCommand): number {
    const raw = parsed.args.spec ?? "";
    const rel = this.#relative(raw);
    const outcome: CliOutcome = {
      kind: "decision-land",
      value: this.#valueOf(rel),
    };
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
