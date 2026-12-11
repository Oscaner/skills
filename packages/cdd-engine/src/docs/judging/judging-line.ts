// packages/cdd-engine/src/docs/judging/judging-line.ts
// The ONE rendered line of one finding — `{kind}@{field}: {message}`.
//
// Two consumers print a finding to a person, and their bytes are equal by contract: the
// pre-flight gate's refusal `details` and the `check` command's finding rows. So the template
// has one author — this file — and both call it. A second splice site is not a cosmetic
// duplicate: a reader holds the line the gate refused on against the line the command
// printed, and a divergence between them makes the refusal unreproducible.
//
// The shape follows `TaskGraph#detailLine` (`{kind}@T{task}: {message}`): one line, the stable
// token first, no severity prefix. The parameter is the DRAFT — the record before a rule
// declaration stamps its tier — so the tier cannot reach the line even by accident: the reader
// learns a finding's cost from its carrier (a refusal, or a row), never from a prefix.
//
// Module-level exports are the class — zero behaviour-carrying bare functions.

import type { FindingDraft } from "./invariants.ts";

/** The finding line's one composition. */
// biome-ignore lint/complexity/noStaticOnlyClass: one template and one pair of call sites; the zero-bare-function discipline admits no standalone formatter.
export class JudgingLine {
  /** THE one rendered line of a finding: `{kind}@{field}: {message}` — the bytes the gate's
   *  refusal `details` and the `check` command's finding rows both print. */
  static of(finding: FindingDraft): string {
    return `${finding.kind}@${finding.field}: ${finding.message}`;
  }
}
