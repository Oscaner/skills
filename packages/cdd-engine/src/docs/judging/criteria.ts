// packages/cdd-engine/src/docs/judging/criteria.ts
// The judging module's shared small pieces — the one home of the downgrade mark's display
// composition and of the target → review-kind map.
//
// The code-face criteria live with the program that judges by them (`kairos:cdd-code-review`):
// its entry carries the calibration and its type file for each type carries the tier rows, the
// lens questions and the axis text. The engine keeps no second spelling of any of them.
//
//   · The downgrade mark is a DISPLAY token, not a rubric cell: the board's verb cell and the
//     capsule's summary line take its bytes from `regradeNote` here, so the mark and a stated
//     reason compose in one place — a render site never splices a second copy.
//   · `reviewKindOf` is the ONE target → review-kind map: a dispatch target IS its review kind,
//     so a target cannot silently drift onto another target's calibration slots or onto another
//     target's label on the board.

import type { TargetType } from "../identity/types.ts";
import type { Translate } from "../index.ts";

/** The downgrade mark's catalog key (the `regrade-mark` row's display line) — the token the
 *  board's verb cell and the capsule's summary line print when a finding returns one tier
 *  lower and its round states no reason. It is declared here because the mark has exactly one
 *  source (never a second copy at a render site), and it is deliberately NOT a rubric cell: a
 *  display token has no place in the tier prose a grader calibrates against. */
export const REGRADE_MARK = "judging.regrade.mark";

/** The separator between two downgrade notes on ONE face — the mark and a stated reason are
 *  two sentences, never one spliced phrase. */
export const REGRADE_NOTE_SEPARATOR = "; ";

/** The board's ` · ` cell shape — a reason carrying it would read as two cells on the ONE
 *  token the board pins as one row. */
const BOARD_CELL_SHAPE = / *· */g;

/** Whitespace runs and control characters — a reason carrying a line break would split the
 *  capsule's one line and the board's one token into two. */
// biome-ignore lint/suspicious/noControlCharactersInRegex: the control-character range IS the rule here — a display token may not carry a line break or a raw C0 byte.
const DISPLAY_BREAKS = /[\s\u0000-\u001f\u007f]+/g;

/** One stated reason folded to its display form: the author's bytes stay on the carrier, only
 *  the printed wording is collapsed so neither face can split on it. Exported so the board's
 *  note token and the downgrade note share ONE fold — a second copy at a render site is exactly
 *  the duplicate this module's header forbids. */
export const displayReason = (reason: string): string =>
  reason.replace(BOARD_CELL_SHAPE, "; ").replace(DISPLAY_BREAKS, " ").trim();

/** The downgrade note's ONE composition — both display faces (the board's verb cell and the
 *  capsule's summary line) take their bytes from here, so the mark and the stated reason cannot
 *  drift apart: a row that owes its reason prints the mark, a row that states one prints the
 *  reason, and a round with neither prints nothing at all (`undefined` = zero bytes on both
 *  faces). A stated reason is folded first, so a line break or the board's own ` · ` never
 *  splits the one line / one token it rides. */
export const regradeNote = (
  owing: number,
  reasons: readonly string[],
  translate: Translate,
): string | undefined => {
  const stated = reasons.map(displayReason).filter((reason) => reason.length > 0);
  const parts = [...(owing > 0 ? [translate(REGRADE_MARK)] : []), ...stated];
  return parts.length === 0 ? undefined : parts.join(REGRADE_NOTE_SEPARATOR);
};

/** The kinds a review is dispatched for — the dispatch target vocabulary itself: the two
 *  node faces (`wave` · `branch`) and the two document faces (`spec` · `plan`). `decision` has
 *  no review face and never enters here. */
export type ReviewKind = TargetType;

/** The ONE target → review-kind map: a dispatch target IS its review kind, so a target
 *  cannot silently drift onto another target's calibration slots or onto another target's
 *  label on the board. */
export const reviewKindOf = (type: TargetType): ReviewKind => type;
