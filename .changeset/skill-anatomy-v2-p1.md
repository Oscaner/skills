---
"@oscaner-skills/cdd-engine": minor
"@oscaner-skills/kairos": minor
---

A `SKILL.md` gains one typed section and the skeleton gains four arms that judge it. `## Disciplines` holds a skill's cross-node rules, one `### ` title per discipline, each block carrying four declared fields: `Applies to` (the digraph nodes the discipline governs, as a `·`-joined run of backticked node names), `Rule`, `Reason` and `Authority`. An empty section is legal — a skill with no cross-node rule writes the heading and moves on.

The four arms are named in the finding label: `(a)` the discipline titles are a closed set, so a title outside the family table is registry-external; `(b)` `Applies to` is judged both ways, every value it names being a node of the skill's own digraph and every node whose `Do` block dispatches an engine round being named by at least one discipline — a node that dispatches nothing needs no discipline's silence; `(c)` two blocks mapped to the same family must carry equal `Rule`, `Reason` and `Authority` bytes, so one rule has one spelling, while `Applies to` names that skill's own nodes and is exempt; `(d)` `Authority` is a member of a set derived from the declaration surface — the labels the engine prints for a reader, the skill's own failure table, a human decision, or the discipline's own rule — never a hand-copied list.

`### ` headings are now judged per section rather than over the whole file. `## Node Definitions` keeps the node-name closure, `## Disciplines` titles are judged by the family table instead, and every other `### ` form — the preamble region, `## Invariants`, `## Failure Modes`, `## Flow Digraph`, any section nobody registered — is registry-external, where before only the backticked form was read. The skeleton also declares the `# ` title: exactly one such line after the front matter and before the first `## `.

This phase ships `disciplineStage: seeded`, one switch with two states and no third: the arms judge the skills that carry the section, and the section is not yet required of any skill. Requiring it, and refusing preamble prose, is the closing phase's flip — a skill cannot stay behind by declaring a field of its own.

On the `kairos` side the two pilot skills migrate. `cdd-close` states four disciplines — invocation discipline, dispatch boundary, finish as the terminal gate, and the failure face — and `cdd-docs-fix` one, its division with the dispatch band. Both lose the region that preceded their first section: the program introduction moves into the front-matter `description`, and the bold run-in clauses become the discipline blocks. The bytes a reader follows are unchanged; where they are written is not.

The other skills are untouched. Their preamble and their inline rules stay as they are until their own migration lands, and the arms have nothing to say about them while the stage is `seeded`.
