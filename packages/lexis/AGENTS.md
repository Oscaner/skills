# AGENTS.md — `packages/lexis`

Package-specific guidance for the lexis plugin. Repository-wide rules stay in the root [`AGENTS.md`](../../AGENTS.md).

## Package boundaries

- `skills/` carries the shipped `lexis-*` writing family: the shared prose layers (`lexis-style` · `lexis-polish`) and the genre layers (`lexis-argument` · `lexis-exposition` · `lexis-copy` · `lexis-narrative` · `lexis-literary` · `lexis-paper` · `lexis-practical`). A skill's `SKILL.md`, its `locales/` files and any skill-owned `platforms/` guides are the consumer surface.
- `tests/` carries the lexis suite: anatomy profile, skill anatomy, package surface and pi install smoke.
- `README.md` / `README.zh-CN.md` are the package's writing, skill and installation reference (mirror pair kept in sync).
- `lexis` is a standalone first-party plugin, not installed by `cdd init`, and does not depend on the `cdd` engine. Genre skill seats follow the genre map in the repository charter.

## Language and locale rules

- A lexis skill's `SKILL.md` body is pure English with zero CJK characters. Language-specific guidance lives in the skill's `locales/english.md` and `locales/chinese.md`, linked from the body with relative Markdown links; each locale file carries the template disclaimer and its language-specific conventions, neutral examples and sources.
- The skeleton vocabulary is English-only — no recognition pass and no localized spelling column — so a declared word exists in exactly one spelling. Language-specific lexis rules live in the `locales/` files beside the skill that references them; the engine's skeleton carries none.
- The only `.zh-CN.md` mirrors in the repository stay the README family (root, `packages/kairos`, `packages/lexis`, `packages/cdd-engine`), each kept in sync with its English twin. Skill `SKILL.md` files and `docs/` use English-primary prose without a `.zh-CN.md` mirror.

## Skill discipline

- Tune by semantic fusion, not discipline stacking. A lexis skill carries no length cap, yet every new requirement first asks whether an existing sentence can be rewritten to absorb it; only a requirement no existing sentence can carry gains a new line, so similar disciplines do not pile up into a bloated skill.
- Merge when the boundary blurs. As a lexis skill's disciplines and other content grow and evolve, adjacent rules drift toward each other; once two disciplines or rules no longer draw a clean line between them, fold them into one merged discipline or rule instead of keeping both — the set stays bounded by what still divides, not by what has accumulated.

## Commands

```bash
pnpm -C packages/lexis test
pnpm -C packages/lexis exec vitest run tests/skill-anatomy.test.ts
```
