# AGENTS.md

Guidance for coding agents in this repository. `CLAUDE.md` is a symlink to this file — edit this one.

**A cdd-first methodology: continuously-discovered development as the core discipline, AI coding skills as the distribution vehicle.**

## What this repository is

The home of **CDD (continuously-discovered development)** and the vehicle that distributes it: the practice encoded as skills and driven by the `cdd` engine, released as installable plugins for Claude Code and pi. The marketplace is **Package-as-source** — each `package.json#oscaner` is the single source of truth for its plugin, and every consumer manifest is derived from it.

- `packages/kairos/` — **first-party plugin**, in-tree: the `cdd-*` skill family, including `cdd-docs-review` and `cdd-docs-fix`. See [`packages/kairos/AGENTS.md`](packages/kairos/AGENTS.md).
- `packages/lexis/` — **first-party plugin**, in-tree: the `lexis-*` writing skill family (`lexis-style` · `lexis-polish` · `lexis-argument` · `lexis-exposition` · `lexis-copy` · `lexis-narrative` · `lexis-literary` · `lexis-paper` · `lexis-practical`). See [`packages/lexis/AGENTS.md`](packages/lexis/AGENTS.md).
- `packages/cdd-engine/` — the `cdd` CLI: spec / plan / decision / wave / branch / prune / init. See [`packages/cdd-engine/AGENTS.md`](packages/cdd-engine/AGENTS.md).
- `packages/skill-anatomy/` — public workspace package, non-plugin: the shared skill-anatomy test toolkit (mechanisms plus injectable contract/profile types) consumed by the plugin test suites. See [`packages/skill-anatomy/AGENTS.md`](packages/skill-anatomy/AGENTS.md).
- mattpocock-skills is an **upstream third-party** plugin — never vendored here; it installs via its own official commands. kairos orchestrators reference its skills as `/`-prefixed `plugin:skill` names.

Package-specific disciplines live in each package's `AGENTS.md`; this root file carries repository-wide and cross-package rules.

## Toolchain

- **Node 26** — `.nvmrc` says `v26` and `.github/actions/setup/action.yml` defaults to `26`. Managed by **fnm**: run `fnm use` before `node`/`pnpm` when `.nvmrc` is present. Never suggest nvm.
- **pnpm 12.18.0** — pinned by `package.json#packageManager` (corepack honours it); CI installs with `--frozen-lockfile`.

## Layout and package boundaries

| Path | Owns |
|---|---|
| `packages/kairos/` | the kairos plugin: `skills/` (`SKILL.md` + optional `docs/`) and `tests/`; details in [`packages/kairos/AGENTS.md`](packages/kairos/AGENTS.md) |
| `packages/lexis/` | the lexis plugin: `skills/` (`SKILL.md` + `locales/` + `platforms/`) and `tests/`; details in [`packages/lexis/AGENTS.md`](packages/lexis/AGENTS.md) |
| `packages/cdd-engine/` | the `cdd` CLI (`spec / plan / decision / wave / branch / prune / init`): `src/{docs,env,run,surface}` slices and `bin.ts` composition root; details in [`packages/cdd-engine/AGENTS.md`](packages/cdd-engine/AGENTS.md) |
| `packages/skill-anatomy/` | the shared test-utility toolkit: one capability module per file behind a pure `index.ts` gate; details in [`packages/skill-anatomy/AGENTS.md`](packages/skill-anatomy/AGENTS.md) |
| `templates/report/` | the repo-side issue-body template, `issue-body.json` — the **only** source of the repo's issue forms |
| `scripts/` | repo automation: `run.ts` (emit / emit-check / version-sync / dist-smoke), `emit.ts`, `monitor-dispatch.ts`, `lib/` (shared automation helpers); tests in `scripts/__tests__/` |
| `docs/kairos/{decisions,specs,plans,records}/` | internal CDD documents (Chinese). `decisions/` holds the frozen decision records that `driven-by` targets, `specs/` and `plans/` hold each delivery's spec and plan, and `records/` holds their change records. What the v6.0 rewrite retired lives only in git (`git log --diff-filter=D -- docs/kairos`) and is never rebuilt from the retired copies |
| `docs/diagrams/` | bilingual diagrams — see below, the HTML is generated |
| `.changeset/` | release declarations; `.changeset/README.md` is the authoritative release reference |

Per-package docs: [`packages/kairos/README.md`](packages/kairos/README.md), [`packages/lexis/README.md`](packages/lexis/README.md), [`packages/cdd-engine/README.md`](packages/cdd-engine/README.md), [`packages/skill-anatomy/README.md`](packages/skill-anatomy/README.md), [`.changeset/README.md`](.changeset/README.md), [`docs/diagrams/README.md`](docs/diagrams/README.md).

## Commands

```bash
pnpm install --frozen-lockfile   # CI form; plain `pnpm install` locally

pnpm run validate                # the full gate — the one command that must pass before a PR
pnpm run precommit               # tree-independent subset (what the pre-commit hook runs)
pnpm run biome                   # lint + format check (no writes)
pnpm run biome:fix               # apply formatting fixes
```

`validate` = `emit:check` → root vitest → kairos suite → lexis suite → skill-anatomy suite → engine suite → typecheck → `check:dist-smoke` → `version-sync` → `check:no-bare-functions`. `.github/workflows/pr-validate.yml` runs those same checks as one CI job per check, and its `jobs:` keys cover this chain one for one — a check added to the chain without a job beside it never runs in CI.

### Focused verification (use these while iterating)

```bash
pnpm exec vitest run scripts/__tests__/emit.test.ts              # one root test file
pnpm -C packages/cdd-engine exec vitest run src/surface/words/__tests__/words.test.ts
pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts
pnpm -C packages/lexis exec vitest run tests/skill-anatomy.test.ts
pnpm -C packages/skill-anatomy test
pnpm exec tsc --noEmit -p packages/cdd-engine                    # also -p scripts, -p packages/kairos/tests, -p packages/lexis/tests, -p packages/skill-anatomy
pnpm run emit:check                                              # generated products are fresh
pnpm -C packages/cdd-engine build                                # tsc → dist/ (gitignored, publish artifact)
pnpm run check:dist-smoke                                        # build + one command out of dist/
pnpm -C packages/cdd-engine run smoke                            # engine black-box smoke
```

**Trap:** bare `pnpm exec vitest run` at the root covers **only `scripts/**/__tests__/**`** (see `vitest.config.ts`). The engine, kairos, lexis and skill-anatomy suites are separate vitest projects and need the `-C` forms.

**Trap:** the suites run **source** through esbuild, so anything `tsc` re-shapes on the way to `dist/` is invisible to them. `check:dist-smoke` builds and runs one command out of `dist/` for exactly that class of defect — a construct the source accepts and the emitted JavaScript does not.

Prerequisites: the kairos and lexis suites hard-fail without the pi binary — `npm i -g @earendil-works/pi-coding-agent@latest` (CI installs it for that job). The engine suite's black-box dispatch tests are **dirty-tree incompatible**: they are excluded from `precommit` and are meant for CI or a clean working tree.

### Using the engine from this repo

Call the local source, never the published lag:

```bash
node packages/cdd-engine/src/bin.ts <subcommand> [flags]
```

Kairos skills invoke `npx -y @oscaner-skills/cdd-engine@latest <subcommand>` — that form is for **consumers** and trails the in-repo tree. Read the **full** stdout/stderr of any engine call: the engine truncates its own output, so filtering it is forbidden.

## Generated files — do not edit

`pnpm run emit` owns these; editing them by hand is always wrong (the next emit overwrites it, and CI fails on drift):

| Generated | From |
|---|---|
| `.claude-plugin/` (whole dir) | first-party `package.json#oscaner` rows |
| `packages/kairos/.claude-plugin/plugin.json` | `packages/kairos/package.json` |
| `packages/lexis/.claude-plugin/plugin.json` | `packages/lexis/package.json` |
| `marketplace/source.json` | the derived first-party registry |
| `.github/ISSUE_TEMPLATE/{bug_report,enhancement}.yml` | `templates/report/issue-body.json` |

Hand-maintained neighbours (safe to edit): `marketplace/README.md`, `marketplace/source.schema.json`.

Also generated / off-limits: `packages/cdd-engine/dist/` (build output, gitignored), `docs/diagrams/*.html` (and the Archify gate receipts, gitignored — machine-specific). Regenerate diagrams with `pnpm run emit` — the same batch as every other generated product, rendered from `docs/diagrams/src/*.json`; [`docs/diagrams/README.md`](docs/diagrams/README.md) carries the manual `archify finalize` full-gate command. Never hand-edit the HTML.

**Re-emit triggers:** any first-party `package.json#oscaner` or version change, a change to `templates/report/issue-body.json`, or a change to `docs/diagrams/src/*.json` → `pnpm run emit`, then commit the result. `pnpm run emit:check` is the gate (exit 1 on drift).

No hand-written version literals in shipped docs: the README plugin table must not carry a version (a kairos-suite probe enforces it). Version single source = `package.json` → emit products → npm.

## Conventions not enforced by the formatter

Package-specific conventions live in [`packages/kairos/AGENTS.md`](packages/kairos/AGENTS.md), [`packages/lexis/AGENTS.md`](packages/lexis/AGENTS.md), [`packages/cdd-engine/AGENTS.md`](packages/cdd-engine/AGENTS.md) and [`packages/skill-anatomy/AGENTS.md`](packages/skill-anatomy/AGENTS.md). The rules below apply across packages.

- **Package-first documentation and rules.** Each package owns its own surface. Package introduction, installation details, layout, usage and package-specific philosophy or flow live in that package's `README*.md`; package-specific agent disciplines live in `packages/<name>/AGENTS.md`. The root `README*.md` is the repository landing page — positioning, package index, onboarding path, build, docs, contributing and license — and links to the owning package README. The root `AGENTS.md` carries repository-wide and cross-package rules and links to each package's `AGENTS.md`. Do not duplicate package details in the root; when package material is found there, move it to its single home and update the package README/AGENTS (with its mirror pair when one exists).
- **Generated-product consistency belongs to `emit:check` alone** — a test that compares committed products duplicates that gate and drifts from it.
- **Boundary, drawn by consumer rather than by path:** retired from test assertion is `docs/kairos/**` only; the README family, this file, `marketplace/source.json`, `packages/kairos/skills/` and the generated products are byte-level consumer surfaces and stay under their probes. The ruling and its measured account live in decision D101.
- **No module-level bare functions.** `check:no-bare-functions` greps `^(export )?(async )?function ` across `packages/cdd-engine/src`, `packages/cdd-engine/tests`, `packages/kairos/tests`, `packages/lexis/tests`, `packages/skill-anatomy/src` and `scripts`. Write classes (state + behaviour) or arrow consts; a genuinely static surface carries `// biome-ignore lint/complexity/noStaticOnlyClass: <one-line reason>` (precedent: `src/bin.ts`, `scripts/run.ts`).
- **The fourth copy is where you refactor.** When one kind of functionality appears in more than three places, analyse before writing: name the **invariant** they all guard, put it inside a type (or module) that owns that state, and route every caller through **one** entry. The test is not "does the code look alike" but "will changing one site miss another" — an uncrossed copy always drifts. The inverse holds: **if three sites share no invariant, write the difference down instead of inventing a common base class** — the unit of extraction is one invariant plus one owner, not three similar names.
- Biome is the formatter/linter (`biome.json`): 2-space, width 100, recommended preset, `noNonNullAssertion` and `noExplicitAny` off. The pre-commit hook runs `biome check` **without** `--write`, so format before committing — `biome:fix` is a manual self-check, the hook never calls it.
- **Node-anchored skills: one node does one thing.** In a node-anchored `SKILL.md` digraph, each node is one step with one `Do` — one action, at most one upstream skill import, one exit. A step that would import several upstream skills or do several things is split into one node per action (for example `run-writing-fragments-session` → `route?` → `run-writing-shape-session` / `run-writing-beats-session`), each with its own `Do` / `Read` / `Exit` / `Fail`; a choice between alternatives is a decision node with labeled edges, never one node doing both.
- **Node count never compresses task boundaries.** The skill-anatomy growth boundary (`SkillProfile.growthBoundary`: 15 nodes · 17 edges) is a review prompt, not a budget to satisfy by merging steps. When the one-node-one-thing split needs more nodes or edges, register a crossing for that skill in `SkillProfile.growthBoundary.crossings` on the owning profile (`packages/kairos/tests/anatomy-profile.ts` or `packages/lexis/tests/anatomy-profile.ts`) with its rationale (never in the consumer `SKILL.md`); never fold several judgments into one node or blur a node's task boundary to stay under the limit. Each consuming package holds its own concrete contract in its local test tree: `packages/kairos/tests/anatomy-contract.ts#KAIROS_ANATOMY` and `packages/lexis/tests/anatomy-contract.ts#LEXIS_ANATOMY`.
- **Subgraphs make stage boundaries visible.** Group the nodes of one stage or task boundary in a mermaid `subgraph <id>[<label>] … end` block (for example planning, drafting, review, audit) when it makes the event and task boundaries clearer; cross-boundary edges stay explicit and labeled. The anatomy parser treats a subgraph header as a compound rect node, so its label owes a backticked `### ` definition heading carrying that label with the same `Do` / `Read` / `Exit` / `Fail` elements (the boundary's own contract) and inner nodes keep their own definitions; a subgraph marks a boundary, never a licence to merge nodes or blur their tasks.
- **Consumer-surface purity (iron rule).** Every file that ships to harness consumers — `SKILL.md` and skill `docs/` — is an instruction document: no program history, no phase/issue numbers, no refactor rationale, no "why X was rejected". Such content belongs in `docs/kairos/`. The section-heading registry in `packages/skill-anatomy` is enforced strictly by each plugin's own `skill-anatomy.test.ts` under its `tests/` root (`packages/kairos/tests/` and `packages/lexis/tests/`), which fails any registry-external heading. The same gate also judges one *interval* rather than a heading: after the front-matter fence and before the first `## `, the only non-empty text is that single `# ` title line — the left boundary is the fence, not the title line — and two judgments share that interval, one line one owner: `titleProblem` judges the non-`### ` text there, so a preamble paragraph is a finding, while a `### ` line is `headingKindProblem`'s to report.
  **And no engine-internal names.** A consumer installs a published package; it has the CLI and the documents, never `packages/cdd-engine/src/`. So a shipped file may name what the consumer types (`implement` · `review` · `fix`, a flag, a rendered line) and must not name the module that implements it — `surface/commands/declare.ts#CLI_COMMANDS`, `CommandScope`, `run/advance/lifecycle.ts`, a `#private` method. The internal name belongs in the spec's landing line and the plan's `Files`, which the orchestrator reads; the skill says what the reader can observe. Write the observable property, not its implementation: *the three verbs that take the tree* rather than the registry whose `scope` field classifies them. The zero that holds this rule is the shape sweep in `packages/kairos/tests/grep-sweep-regression.test.ts`.
- **A skill states its own scope, not another skill's condition.** A sentence shared across skills stays scope-independent (for example `Invocation discipline` or `Review convergence`); scoped or conditional content is never copied into several skills, and a rule that carries a scope is written into the skill that owns it. The division with the fusion discipline in `packages/lexis/AGENTS.md`: fusion governs folding a new requirement into an existing sentence, and this rule governs keeping a shared sentence free of another skill's condition.
- **English is the repository's primary language.** Code, comments, commits, skills and `docs/*.md` are written in English; Chinese is used only for `docs/kairos/**`, the README `.zh-CN.md` mirrors and the language files (`locales/`). Lexis-specific locale and zero-CJK rules live in [`packages/lexis/AGENTS.md`](packages/lexis/AGENTS.md).
- **Language policy.** Skills and `docs/*.md` are **English-primary** with no `.zh-CN.md` mirrors. `docs/kairos/{decisions,specs,plans}/*.md` are internal documents and `docs/kairos/records/*.md` are their records — both written in **Chinese**. The only `.zh-CN.md` mirrors in the repo are the README family — root `README.zh-CN.md`, `packages/kairos/README.zh-CN.md`, `packages/lexis/README.zh-CN.md`, `packages/cdd-engine/README.zh-CN.md` — each kept in sync with its English twin.
- **Shipped prose states members, never a count.** The roster (`KAIROS_PROFILE.roster` / `LEXIS_PROFILE.roster`) is the only number: a README, this file, a diagram source or a test title that names the `cdd-*` family enumerates its members and carries no `six` / `六个`, so adding an eighth skill forces no second edit. The check is a zero-residue reading over the README family, `AGENTS.md`, both `docs/diagrams/src/architecture*.json` sources and `packages/kairos/tests/**` — a hand-run reading, not a gate.
- **No session memory.** Never write to `~/.claude/projects/<repo>/memory/` or any per-user store. Durable lessons go into `docs/kairos/` specs/plans.
- Reviewing from the post-publish consumer's standpoint matters: the consumer env has no monorepo layout and none of this repo's toolchain.

## Commit, PR, and release discipline

- Conventional commits (`feat:` · `fix:` · `docs:` · `chore:` · `test:`). No attribution, co-author, or AI-generation trailers.
- **Do not commit unless the user asks.** No `git worktree` — forbidden.
- `git add -f` on a gitignored path requires explicit user confirmation.
- Feature PRs target **`develop`**; releases flow `develop → main` → Version PR → publish. `.changeset/README.md` is the authoritative flow, including the ten hard-won release-wiring constraints — read it before touching release wiring.
- **Changeset obligation:** after changing behaviour or wiring under `packages/kairos/`, `packages/cdd-engine/`, `packages/lexis/` or `packages/skill-anatomy/`, add a changeset (`pnpm run changeset`, or a hand-written `.changeset/<slug>.md`). Level criterion (D74): the version tracks the **methodology contract**, not byte-level CLI compatibility — a consumer-visible breaking byte change (flag, `--type` word, rendered literal) is still **minor**; `major` is effectively reserved for a change to the methodology itself and is **machine-banned** by `scripts/__tests__/changeset-levels.test.ts`.

## Completion criteria

1. `pnpm run validate` exits 0 (or the equivalent CI jobs are green).
2. `pnpm run emit:check` reports fresh — emits regenerated and committed if a trigger was touched.
3. A changeset exists when a first-party package's behaviour changed.
4. No generated product, diagram HTML, or `dist/` artifact was hand-edited.
5. Nothing from the "must not" lists in this file or a package `AGENTS.md` landed in a shipped skill file.
