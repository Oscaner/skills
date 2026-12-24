# AGENTS.md — `packages/skill-anatomy`

Package-specific guidance for the shared skill-anatomy test toolkit. Repository-wide rules stay in the root [`AGENTS.md`](../../AGENTS.md).

## Package boundary

- This package is a **test-utility package**, not a store of this repository's skill rules. It exports mechanism modules and injectable types (`SkillAnatomyContract`, `SkillProfile`, `SkillAnatomyCheck`).
- `src/index.ts` is a pure public re-export gate over seven capability modules: `contract.ts` · `source.ts` · `document.ts` · `disciplines.ts` · `digraph.ts` · `growth.ts` · `check.ts`.
- The package carries no skill names, rosters, crossings, rationales, growth limits or host/consumer wording. Each consuming package holds its own concrete contract in its local test tree: [`packages/kairos/tests/anatomy-contract.ts`](../../packages/kairos/tests/anatomy-contract.ts) (`KAIROS_ANATOMY`) and [`packages/lexis/tests/anatomy-contract.ts`](../../packages/lexis/tests/anatomy-contract.ts) (`LEXIS_ANATOMY`).
- `SkillProfile.growthBoundary` owns `nodeLimit`, `edgeLimit` and `crossings`; consumers declare their own limits and rationales on their profiles.
- Every parser, predicate and `SkillAnatomyCheck` constructor takes the concrete `SkillAnatomyContract` explicitly. The package must not export a concrete contract value (`KAIROS_ANATOMY`, `LEXIS_ANATOMY`) or supply a default contract.
- Package exports remain the single `"."` door. Package tests use a generic `probe` contract; repository-level invariants live in [`scripts/__tests__/skill-anatomy-invariants.test.ts`](../../scripts/__tests__/skill-anatomy-invariants.test.ts).

## Commands

```bash
pnpm -C packages/skill-anatomy test
pnpm exec vitest run scripts/__tests__/skill-anatomy-invariants.test.ts
```
