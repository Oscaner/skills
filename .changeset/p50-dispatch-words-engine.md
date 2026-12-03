---
"@oscaner-skills/cdd-engine": minor
---

The dispatch table's key domain is spelled once as a TYPE: `SLOT_WORDS` derives `SlotWord`, and both faces of `DispatchTable` key off it.

- `env/process/host.ts` — `SLOT_WORDS` is the one spelling of the target-type words as a type, and `DispatchTable.review` / `DispatchTable.fix` both key their rows by the derived `SlotWord`. Both names stay module-local: the tuple is `DISPATCH`'s key domain, not the home of the target vocabulary (that home is the identity module's `TargetType`), so nothing outside this file keys off either. The value rows still spell their keys as literals: an `as const` table needs literal keys, and those rows are exactly what `satisfies DispatchTable` checks — deriving them would leave the check with nothing to check. A tuple word changed at the type face while the values keep the original now reds at that `satisfies`.
- `run/dispatch/frame-assembly.ts` — `REVIEW_SLOTS` / `FIX_SLOTS` keep their names and comments as PINS, one per keyed face, not a second copy of the rows. A target-type word added to the vocabulary and missing from the table now fails at the pin instead of at the index below — the error's location moves, it is not covered, and a word dropped from the vocabulary passes both sides.
- The leaf property is unchanged: `env/process/host.ts` still imports nothing, so the host contract stays replaceable without dragging the identity vocabulary in.
