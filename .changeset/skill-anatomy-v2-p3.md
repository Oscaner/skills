---
"@oscaner-skills/cdd-engine": minor
"@oscaner-skills/kairos": minor
---

The discipline stage closes. `## Disciplines` is now required of every skill: a skill with no
cross-node rule still writes the heading and moves on, but the section itself is no longer
optional, and a missing one is a finding on every skill rather than only on the skills that
opted in. The arms stay silent when the section is absent — they read it by its own name and
have nothing to say about a section that is not there — so the requirement is stated once and
cannot be met by declining to write the section.

Preamble prose is refused. Between the front-matter fence and the first `## `, the only
non-empty text a `SKILL.md` may carry is its single `# ` title line; the left boundary is the
fence rather than that line, so a paragraph written above the title is judged too. The
interval is owned by the check that already judges the title, which gains a fourth label
beside the three it printed before, so a preamble paragraph is a finding in the vocabulary
that was already there rather than a second one. Fenced content is a sample — the example
table in `## Failure Modes`, a path sample under `skills/` — not this skill's own prose, and
it stays outside the reading.

`cdd-design` and `cdd-docs-review` migrate last. Their program introductions are gone, each
fact in them already having a home, and their bold run-in rules become `## Disciplines`
blocks: `Position discipline` and `Write boundary` for the brainstorm flow, `Dispatch round`,
`Author-side self-check`, `Named by type` and `The document face's calibration` for the
document review. The document face's calibration block and its self-check obligations table
stop being bold paragraphs: the grading stance, its reason and the criterion stay a
discipline's `Rule` and `Reason`, while the two severity tiers, the tail's six obligations and
the twelve obligation ids become rows of `## Invariants`, one judgement per row. `One reviewer
per round` and `No second vocabulary` stay where they are, neither executed by a single node
on its own, so `## Invariants` is their home.

The engine's discipline family table declares the six new titles, so the byte-equality arm
judges the shared blocks from the declaration surface instead of from a list typed into a
test.
