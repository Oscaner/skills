# @oscaner-skills/skill-anatomy

## 0.6.0

### Minor Changes

- [#832](https://github.com/Oscaner/skills/pull/832) [`df83c7b`](https://github.com/Oscaner/skills/commit/df83c7b73257c538ba5d564c804666a9e3b2ba39) Thanks [@Oscaner](https://github.com/Oscaner)! - Declare each discipline family by its carriers, so one shared title can belong to two families whose carrier sets do not intersect.

## 0.5.0

### Minor Changes

- [#816](https://github.com/Oscaner/skills/pull/816) [`732bcc2`](https://github.com/Oscaner/skills/commit/732bcc29f0f55ce698d90a381ce443d87002e302) Thanks [@Oscaner](https://github.com/Oscaner)! - Rename the writing skill to `cdd-writing-docs`, its skill and node names, and the `role` union word across the engine, kairos skills and skill-anatomy contract.

## 0.4.0

### Minor Changes

- [#752](https://github.com/Oscaner/skills/pull/752) [`70ee536`](https://github.com/Oscaner/skills/commit/70ee536ca1fd576b4983c4c5b204e2a2fa32f621) Thanks [@Oscaner](https://github.com/Oscaner)! - Rename the `lexis-essay` growth-boundary crossing key to `lexis-argument` and add the `lexis-exposition` crossing, each with a non-empty rationale; the node and edge limits stay unchanged.
  
  Make the package a pure test toolkit: the concrete contract constant is no longer exported and every parsing and judgment API takes an explicit `SkillAnatomyContract` argument. Each consuming package holds its own concrete contract in its local test file — `packages/kairos/tests/anatomy-contract.ts#KAIROS_ANATOMY` and `packages/lexis/tests/anatomy-contract.ts#LEXIS_ANATOMY` — instead of sharing one outside the packages. Growth-boundary configuration (node and edge limits plus crossings) moves to `SkillProfile.growthBoundary`, and the source splits into one module per capability behind a re-export-only `index.ts`.

## 0.3.0

### Minor Changes

- [#738](https://github.com/Oscaner/skills/pull/738) [`7034f8d`](https://github.com/Oscaner/skills/commit/7034f8d32e47aceb60bd94da3816683a851da538) Thanks [@Oscaner](https://github.com/Oscaner)! - Register the `lexis-essay` growth-boundary crossing in the shared skill-anatomy contract.

## 0.2.0

### Minor Changes

- [#734](https://github.com/Oscaner/skills/pull/734) [`e9b26df`](https://github.com/Oscaner/skills/commit/e9b26dfee9569eb7886f8df399dc7731902fdb10) Thanks [@Oscaner](https://github.com/Oscaner)! - Initial release of the shared skill-anatomy contract and check as a public workspace package.
