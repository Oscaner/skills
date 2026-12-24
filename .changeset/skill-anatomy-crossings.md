---
"@oscaner-skills/skill-anatomy": minor
---

Rename the `lexis-essay` growth-boundary crossing key to `lexis-argument` and add the `lexis-exposition` crossing, each with a non-empty rationale; the node and edge limits stay unchanged.

Make the package a pure test toolkit: the `SKILL_ANATOMY` constant is no longer exported and every parsing and judgment API takes an explicit `SkillAnatomyContract` argument; the concrete contract now lives in a repo-level test configuration rather than the package. Growth-boundary configuration (node and edge limits plus crossings) moves to `SkillProfile.growthBoundary`, and the source splits into one module per capability behind a re-export-only `index.ts`.
