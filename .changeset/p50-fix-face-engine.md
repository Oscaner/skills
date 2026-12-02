---
"@oscaner-skills/cdd-engine": minor
---

The fix dispatch face answers: `DISPATCH` gains a `fix` row set keyed by the target type, and `dispatchSlotOf` becomes exhaustive over the round phases — the fall-through `return null` retires because every phase now has an answer.

- `DISPATCH.fix` — the code-fix group (`wave` · `branch`) points at `mattpocock-skills:diagnosing-bugs`; the docs-fix group (the document targets) answers an explicit `none`, so "this target's fix face carries no reference" is a value rather than the absence of a face. The row type is its own discriminated union, not the review row's ref-only shape.
- `REF_KEYS` gains `mattpocock-skills:diagnosing-bugs`; the install roster is unchanged, since the key's namespace is an already-declared row.
- Code-fix child prompts now open their single positional with the debugging discipline's per-harness form; docs-fix prompts are byte-identical to before.
- Both existing exercise arms widen to the new rows: the orphan-slot arm covers the fix rows, and the per-harness roster derives its members from the fix face's referenced group as well.
- The prose that explained the retirement changes with it — the dispatch table's comment, the slot resolution's comment and its caller's doc comment, the assembly pin's file header, its inline comment and its test title — each now states the surviving rule: the fix face carries a reference on the node targets and none on the document targets.
