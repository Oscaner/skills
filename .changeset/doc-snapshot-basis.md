---
"@oscaner-skills/cdd-engine": minor
---

The document readouts (`docGrowthOf` · `docRevisionsOf` · `touchedDoc`) now measure the baseline snapshot against the current document body through `docTextDiffOf`, so tracked and untracked documents read the same and the diff never asks git for commits, paths or a HEAD sha. Dispatch writes the bound document's projected body into the round workspace as `<round>.base.md`.
