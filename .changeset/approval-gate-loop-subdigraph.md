---
"@oscaner-skills/cdd-engine": minor
"@oscaner-skills/kairos": minor
---

Node the approval gate and turn `NEXT-LOOP` into a composite subgraph (skeleton v3). `waiting-approval` becomes the sole approval stop: an approval binds the orchestrator's authoring pass, authorizes the engine's `next:` face to run the document's review/fix rounds through closure, and lapses only when the orchestrator itself rewrites the document through `backfill-document`. The `NEXT-LOOP` hub keeps its two pinned exits while `review-round`, `fix-round` and `backfill-document` move inside the subgraph, and `backfill-document` covers both mid-loop states: a backfill between `review-round` and `fix-round` aborts any in-flight review child before the rewrite lands, and a backfill after `fix-round` lands directly, each returning through `waiting-approval` before a fresh review round. The engine's document line now lets drift outrank a pending fix so a backfill reopens to review instead of stalling on the superseded fix hop.
