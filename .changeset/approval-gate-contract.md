---
"@oscaner-skills/kairos": minor
"@oscaner-skills/cdd-engine": minor
---

The approval gate states its contract in three facts, and a `route` refusal names the round it demands.

On the `kairos` side the three orchestrator `Approval gate` clauses — `cdd-dev`, `cdd-plan`, `cdd-spec-writer` — now read the same three things in one order: the approval is the author's, since the author is the only party in the flow who can give one; it authorizes one round rather than the document's finished state; and that round is nominated by the `next:` value `cdd board` prints, never typed into the prose. A self-check grants nothing — it writes the document, carries no findings and reports no status, so it was never the source of a dispatch — and an empty `next:` names no round to authorize, so the gate asks the author to approve nothing. The trigger is unchanged: a slug's first implement / review / fix dispatch on `cdd-dev`, the first NEXT-LOOP dispatch on the two writing flows.

The `kairos` README says the same in both languages: the orchestrator presents its artifact and stops, the approval is the author's alone, and what it authorizes is the round `cdd board` prints on its `next:` line; a self-check that passed authorizes nothing, because it is the orchestrator's own read of the document and never the approval a dispatch waits on.

`cdd-docs-review` and `cdd-docs-fix` declare `user-invocable: false`. Both are procedures a dispatched round and an author-side self-check read, neither has a human to ask, and so neither belongs in the `/` menu.

On the `cdd-engine` side a `route` refusal — the one that rejects a request for not being the round the head names — prints the `next:` value it demands as one detail row below its body:

```text
  next: <value>
```

The value is the board's `next:` value, the capsule's `next:` row and the task-leg refusal's inline suffix, verbatim: one producer spells all of them, so the four faces cannot disagree about one hop. Only `route` gains the row, and it gains it because its recovery sentence says "dispatch exactly that round (no flag opens a deviation)" — a refusal whose recovery is something else (a dirty tree to clean, a holder to take over, a graph to fix, a ledger row to book, a document to pass, an input to supply) keeps its bytes. The refusal's cause sentence, the record's `detail` cell and the board's `refused:` row are unchanged.
