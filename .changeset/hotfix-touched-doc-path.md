---
"@oscaner-skills/cdd-engine": patch
---

`LifecycleReads#touchedDoc` now measures the path the line actually binds (`frame.doc`, falling
back to `planPath`) instead of the plan alone.

A `fix` round binds the digest it produced so its own bytes are not read as an out-of-round drift
when it closes. On a `phase-spec` line with no plan yet, `planPath` is `null`, so the old
measurement answered `false`, the binding was skipped, and every clean fix was reopened as
`doc-drift` — a line could never close on its own fix. Measured on P46's spec line: every fix
with no blocker printed `next: review · reason: doc-drift`.

The caller-level test this defect asks for (a doc-line fix that edits its document must close) is
owed and tracked in #561; it lands with the phase's own review of this hotfix.
