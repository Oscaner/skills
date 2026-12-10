---
"@oscaner-skills/cdd-engine": minor
"@oscaner-skills/kairos": minor
---

A document fix round now launches its repair procedure through the dispatch instead of being left with no reference at all. The engine's `fix` row for a document target — `--type phase-spec` · `--type single-spec` · `--type plan` · `--type charter` — resolves to `kairos:cdd-docs-fix`, so a document fix child receives the repair procedure's slash form at the head of its one positional, and the code targets keep `mattpocock-skills:diagnosing-bugs`. The two faces' row types are one type now: a dispatch slot is `{ ref }`, and the explicit empty answer the document group used to carry is gone, so no reader has an absence to branch on.

Migration — two moves, both landed in this release:

- **A document fix round's prompt gains a leading reference.** Everything after the leading reference is the prompt the round received before, except the one line the next bullet retires and the `$version` line every band leads with; the positional a harness receives now begins with `/kairos:cdd-docs-fix` (claude) or `/skill:cdd-docs-fix` (pi). A consumer that matches, splits or snapshots that positional needs to account for the prefix. Nothing else in a document fix round changes: the round still applies findings to the one judged document.
- **`$version` 35 replaces 34.** The `docs-fix` shell dropped its *Repair program* line — the sentence that said the round's repair procedure lives in that procedure. With the ref at the head of the positional the band would otherwise deliver the same procedure twice, so the sentence is retired and the band contract moves. A consumer holding the band bytes should re-read them against `$version 35`; the dispatch-time pins are unchanged, and apart from that shared `$version` line every band leads with, the other bands' bytes are untouched.

The repair procedure itself states the same fact in its own words now: its *one home for the repair program* invariant reads that the dispatch launches the procedure and never restates its clauses, and the README family plus the architecture diagram describe a document fix round as dispatched rather than reached by pointer.
