---
"@oscaner-skills/skill-anatomy": minor
---

Rename the `lexis-essay` growth-boundary crossing key to `lexis-argument` and add the `lexis-exposition` crossing, each with a non-empty rationale; the node and edge limits stay unchanged.

Make the package a pure test toolkit: the concrete contract constant is no longer exported and every parsing and judgment API takes an explicit `SkillAnatomyContract` argument. Each consuming package holds its own concrete contract in its local test file — `packages/kairos/tests/anatomy-contract.ts#KAIROS_ANATOMY` and `packages/lexis/tests/anatomy-contract.ts#LEXIS_ANATOMY` — instead of sharing one outside the packages. Growth-boundary configuration (node and edge limits plus crossings) moves to `SkillProfile.growthBoundary`, and the source splits into one module per capability behind a re-export-only `index.ts`.
