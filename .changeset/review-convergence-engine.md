---
"@oscaner-skills/cdd-engine": minor
---

point the `docs-fix` dispatch band at the document face's repair program, and seal it. The band gains one line, labelled **Repair program:**, which names the round's repair procedure — `kairos:cdd-docs-fix` — and points at its entry and its steps instead of restating them; it carries no step count and the programme's own text stays the only place that says what it does. The band's `$version` moves to 34, because the band's bytes moved, and the engine's ref table now resolves the key that line names.

Migration — two moves, both landed in this release:

- **The `docs-fix` band carries one added line** — the **Repair program:** pointer after `**Written shape:**`. Every other line of the band is byte-identical, so a diff against the previous band reads as that one insertion plus the `$version` seal.
- **That pointer is a wire format between the two packages.** `kairos:cdd-docs-fix` resolves against the installed plugin, so upgrade `@oscaner-skills/kairos` in the same batch — an engine whose band names a procedure the installed plugin does not carry hands the round a pointer it cannot follow, and nothing fails loudly.
