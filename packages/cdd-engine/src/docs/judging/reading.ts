// packages/cdd-engine/src/docs/judging/reading.ts
// The document reading's YIELD judgment — the ONE home of "why this rule row did not judge".
//
// A declared rule row yields instead of answering passed/failed on exactly two document
// facts, and both are facts about the DOCUMENT, never about the gate that asked:
//   · `closed-document` — the document is proven closed and the row asked to be exempted
//     (`RuleDeclaration#skipWhenClosed`). The exemption is a property of the document, so a
//     gate and a read command must reach the same answer from the same fact;
//   · `no-plan-layers` — the plan's topological layers never reached the row, so the
//     layer-reading rule has nothing to judge and says so rather than claiming `passed`.
//
// The gate's `checked:` face and the `check` command both print a yield row, so the judgment
// lives HERE and both read it: a second copy is how one document starts reading as closed on
// one face and open on the other. The layer rule's id travels with the judgment for the same
// reason — a second spelling of the id is a second home.
//
// The three OTHER skip reasons (`no-doc-target` · `doc-not-judged` · `unreadable-doc`) stay
// on the gate: they are states of the GATE's face, not facts the document carries.
//
// Module-level exports are the types, the declared row id and one pure judgment — zero
// behaviour-carrying bare functions.

import type { RuleDeclaration } from "./rules.ts";

/** The two yield reasons a DOCUMENT's own facts decide — the entries `Words#checkedSkip`
 *  renders from the `surface.checked.skipped.*` catalog keys, and the only two a document
 *  reading can answer. */
export type ReadingYield = "closed-document" | "no-plan-layers";

/** The ONE document rule that reads the plan's topological layers — the row whose verdict is
 *  undecided when a caller injects no layer set, so its reading says so instead of claiming
 *  `passed`. The id is the rule table's own spelling (`docs/judging/rules.ts`). */
export const LAYER_RULE = "wave-width-at-most-three";

/** The document facts the yield judgment reads — one cell per reason it can answer. */
export interface ReadingFacts {
  /** Whether the document is PROVEN closed (`ClosedDocument#closed`). */
  readonly closed: boolean;
  /** Whether the plan's topological layers reached the layer-reading rule. */
  readonly layersAvailable: boolean;
}

/** The yield reason one declaration reads over one document, or `null` when the row judges.
 *  The gate's `checked:` face and the `check` command both call this ONE judgment, so a
 *  document's exemption and its missing layers cannot be decided twice. */
export const skipReasonOf = (
  declaration: Pick<RuleDeclaration, "id" | "skipWhenClosed">,
  facts: ReadingFacts,
): ReadingYield | null => {
  if (facts.closed && declaration.skipWhenClosed) return "closed-document";
  if (!facts.layersAvailable && declaration.id === LAYER_RULE) return "no-plan-layers";
  return null;
};
