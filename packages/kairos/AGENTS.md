# AGENTS.md — `packages/kairos`

Package-specific guidance for the kairos plugin. Repository-wide rules stay in the root [`AGENTS.md`](../../AGENTS.md).

## Package boundaries

- `skills/` carries the shipped `cdd-*` skill family (`cdd-close` · `cdd-code-review` · `cdd-design` · `cdd-dev` · `cdd-docs-fix` · `cdd-docs-review` · `cdd-plan` · `cdd-prune` · `cdd-writing-docs`); `SKILL.md` and its optional `docs/` are the consumer surface.
- `tests/` carries the kairos suite: skill anatomy, word faces, behaviour trees, presentation-surface probes, grep sweeps and pi-package contract checks.
- `README.md` / `README.zh-CN.md` are the package's installation, skill and coexistence reference (mirror pair kept in sync).
- kairos and `packages/cdd-engine` ship as one release batch; `lexis` is a separate standalone plugin and is not installed by `cdd init`.

## Package-specific test surfaces

- `tests/presentation-surface.test.ts` owns the README-family and `CLAUDE.md` pins: the positioning sentence, the cdd philosophy anchors, the top-level heading skeletons, the verified `Claude Code` + `Pi` claim pair, the skill-inventory table equal to the `skills/` directory scan, and the root + three-package `.zh-CN.md` mirror set. An intentional README rewrite updates both languages and the pinned heading sequences in that test together.
- `tests/grep-sweep-regression.test.ts` owns the consumer-surface purity sweep: engine-internal names and retired names stay at zero in the shipped skill prose and the README family.
- `tests/skill-anatomy.test.ts` runs the shared `SkillAnatomyCheck` against the kairos skills with the kairos `KAIROS_PROFILE` and the package-local contract in `tests/anatomy-contract.ts#KAIROS_ANATOMY`. Skill-shape rules (one node one thing, growth-boundary crossings on the profile, subgraph boundaries, consumer-surface purity) live in the root [`AGENTS.md`](../../AGENTS.md).

## Commands

```bash
pnpm -C packages/kairos test
pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts
```
