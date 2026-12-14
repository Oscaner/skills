---
"@oscaner-skills/cdd-engine": minor
"@oscaner-skills/kairos": minor
---

The orchestration skills' cross-node rules now live in one canonical place. `cdd-close`,
`cdd-dev`, `cdd-plan` and `cdd-spec-writer` each carry a `## Disciplines` section whose blocks
are drawn from one shared set of family titles — `Invocation discipline`, `Dispatch boundary`,
`Failure face` in all four, and `Round rhythm`, `Approval gate`, `Write authority` in the three
that orchestrate a pipeline. `cdd-dev` adds its own `Round logs` and `Output contract`. Two
blocks mapped to the same family carry equal `Rule`, `Reason` and `Authority` bytes, so one rule
has one spelling across the family, while `Applies to` names each skill's own digraph nodes and
is the one field a shared block is allowed to differ on. The engine's discipline family table
declares the new titles (`Round rhythm`, `Approval gate`, `Write authority`, `Round logs`,
`Output contract`), so the closure and byte-equality arms judge them from the declaration surface
rather than from a list typed into a test.

`cdd-close` gains the two reader obligations its own flow owes: the in-flight refusal names who
blocks and what every non-live shape costs, and its read commands and previews take no lock and
write no record — the only thing they spend in the foreground is their own running time. Its
`Dispatch boundary` now says a ledger row is read by its `end.cause`, never by an exit code, and
that a missing row is a kill rather than a counter-example.

Sentence-level instances that only one skill needs — which plan a dispatch implements, who
commits the authored document, which ledger a round reads, the authoring-versus-content split —
have moved out of the shared blocks and into the node text that needs them. The three
orchestration skills' preamble prose is gone, and each program introduction now rides the
front matter's `description`, which the anatomy gate parses as YAML and keeps colon-free.

`cdd-dev` is no longer required to spell out the gate's row vocabulary: the arm that demanded
it is retired and replaced by one that forbids it, so a discipline block naming the roster is a
finding instead of an obligation.
