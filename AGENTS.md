# AGENTS.md

Guidance for coding agents in this repository. `CLAUDE.md` is a symlink to this file — edit this one.

**A cdd-first methodology: continuously-discovered development as the core discipline, AI coding skills as the distribution vehicle.**

## What this repository is

The home of **CDD (continuously-discovered development)** and the vehicle that distributes it: the practice encoded as skills and driven by the `cdd` engine, released as installable plugins for Claude Code and pi. The marketplace is **Package-as-source** — each `package.json#oscaner` is the single source of truth for its plugin, and every consumer manifest is derived from it.

- `packages/kairos/` — **first-party plugin**, in-tree: the `cdd-*` skill family.
- `packages/lexis/` — **first-party plugin**, in-tree: the `lexis-*` skill family (`lexis-style` · `lexis-polish` · `lexis-argument` · `lexis-exposition`).
- `packages/cdd-engine/` — the `cdd` CLI: round / inspect / base / schema / init.
- `packages/skill-anatomy/` — public workspace package, non-plugin: the shared skill-anatomy test toolkit (parsing and judgment mechanisms plus the injectable `SkillAnatomyContract` / `SkillProfile` types) consumed by the plugin test suites. The repo's concrete `SKILL_ANATOMY` contract lives in `scripts/lib/skill-anatomy-contract.ts`. The package carries `files` and `exports` for publication, is not listed in `marketplace/source.json`, and ships through the `skill-anatomy@` release matrix row with its own changeset.
- mattpocock-skills is an **upstream third-party** plugin — never vendored here; it installs via its own official commands. kairos orchestrators reference its skills as `/`-prefixed `plugin:skill` names.

## Toolchain

- **Node 26** — `.nvmrc` says `v26` and `.github/actions/setup/action.yml` defaults to `26`. Managed by **fnm**: run `fnm use` before `node`/`pnpm` when `.nvmrc` is present. Never suggest nvm.
- **pnpm 12.18.0** — pinned by `package.json#packageManager` (corepack honours it); CI installs with `--frozen-lockfile`.

## Layout and package boundaries

| Path | Owns |
|---|---|
| `packages/kairos/skills/` | the skills (`cdd-close` · `cdd-design` · `cdd-dev` · `cdd-docs-fix` · `cdd-docs-review` · `cdd-plan` · `cdd-prune` · `cdd-spec-writer`) — `SKILL.md` + optional `docs/` |
| `packages/kairos/tests/` | the kairos suite (skill anatomy, word faces, behaviour trees, pi-package contract) |
| `packages/lexis/skills/` | the skills (`lexis-style` · `lexis-polish` · `lexis-argument` · `lexis-exposition`) — `SKILL.md` + optional `docs/` |
| `packages/lexis/tests/` | the lexis suite (anatomy profile, skill anatomy, package surface, pi install smoke) |
| `packages/skill-anatomy/src/` | the shared test utility toolkit for skill anatomy — one module per capability (`contract` · `source` · `document` · `disciplines` · `digraph` · `growth` · `check`) behind a pure re-export `index.ts`, exporting the injectable contract and judgment types (`SkillAnatomyContract` · `SkillProfile` · `SkillAnatomyCheck`), with colocated tests |
| `packages/cdd-engine/src/` | engine source: four slices `docs/` `env/` `run/` `surface/` + `bin.ts` (composition root) |
| `packages/cdd-engine/src/<slice>/__tests__/` | engine tests, colocated per slice |
| `templates/report/` | the repo-side issue-body template, `issue-body.json` — the **only** source of the repo's issue forms |
| `scripts/` | repo automation: `run.ts` (emit / emit-check / version-sync / dist-smoke), `emit.ts`, `monitor-dispatch.ts`, `lib/` (including the repo-level `skill-anatomy-contract.ts`); tests in `scripts/__tests__/` |
| `docs/kairos/{charters,specs,plans,records}/` | internal program documents (Chinese). The charter is the live contract; a phase — or a standalone single-spec — adds its own spec, plan and record under those roots as it runs. What the v6.0 rewrite retired (five phases' worth of design documents, plans and records) lives only in git (`git log --diff-filter=D -- docs/kairos`) and is never rebuilt from the retired copies |
| `docs/diagrams/` | bilingual diagrams — see below, the HTML is generated |
| `.changeset/` | release declarations; `.changeset/README.md` is the authoritative release reference |

Per-package docs: [`packages/kairos/README.md`](packages/kairos/README.md), [`packages/lexis/README.md`](packages/lexis/README.md), [`packages/cdd-engine/README.md`](packages/cdd-engine/README.md), [`.changeset/README.md`](.changeset/README.md), [`docs/diagrams/README.md`](docs/diagrams/README.md).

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

- **Tests measure the engine, never our own documents (D101).** A test asserts what the engine does to a fixture it owns — never the state of this repository's `docs/kairos/**`, the material the engine consumes in a real CDD run.
- **A document's identity is what it declares, never what it is called.** `doc-type` and
  `slug` are front-matter fields and they are the whole of a document's identity; the doc
  roots are **directories** (`charters` · `specs` · `plans`), and no rule reads a filename.
  Measured: the engine holds **zero** predicates over filename shape — no suffix, no date
  stem, no `-p<n>` tail, and the only basename reads are *relations* (a link target against
  the sibling index), never a question about what a document **is**. So no gate, arm,
  pre-dispatch check or refusal may require a name to carry a shape: a document in the right
  root with the right front matter is valid whatever its file is called, and a rule that says
  otherwise rejects documents the engine reads perfectly well. The repo's own filenames
  follow a convention; **a convention is not a gate** — mechanising one is the same defect as
  mechanising prose: it teaches the author to satisfy the spelling and leaves identity
  unmeasured. A rename's census may *count* filename suffixes as one form of the word it
  retires; counting them is not licensing a rule about them, and the census is a finding about
  where the word lives, not a specification of what a name must look like.
- **A fixture owns its names.** Spelling this repository's document filenames (`2026-11-25-engine-doc-tooling-p39-design`, `docs/kairos/plans/2026-11-25-engine-doc-tooling-p39.md`) is the corpus arm wearing a string literal — the same defect with the file read removed. It survives a review that only greps for `readFileSync`, it reads as a dependency a reader cannot refute, it decays into a lie the moment the document is renamed or deleted (and then nobody knows whether the test was asserting anything), and it teaches the engine's behaviour on *our* slugs rather than on a name the fixture chose. Use a neutral fixture slug (`2026-01-01-demo-p39-design`); the path shape the test constructs — the date stem, the `-p<n>` tail, the doc root — is what the assertion names (the engine judges none of it; see the bullet above).
- **Why the corpus arm is forbidden:** a gate run over our own specs and plans turns its misjudgment into a silent document edit, and the defect still ships to consumers. Keep a paired fixture instead: a rule owes the violation arm and the neighbour arm; the gate owes its single zero-candidate producer. The roster of shape rows, and which row carries which arm, are attributed in decision D101 of `docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md`; this surface names the arms, not the roster.
- **Structure can be mechanized; content cannot — a mechanized content rule produces fake content.** A gate may judge a *relation between artefacts*: does the artefact exist (a file, a registry row, a heading, a ledger row), is it unique, is it in order, is it derived from the table rather than typed. **A document's only mechanizable part is its structure and framework — headings, front-matter, anchors, ledger rows, the skeleton's presence — never its prose.** Two `exists` are not one: *the artefact exists* is structural and derivable; *the thing a sentence names exists* is a claim about the world, and a rule that judges it mechanically is judging content in structural clothing. A gate may not judge whether a sentence is *true*: whether the symbol a sentence names exists, whether the number is right, whether the enumeration beside it lists the same members. **And no mechanical gate may discipline semantic prose.** A document review is a *reading* procedure — enumerate the sentences that assert a tree fact or a parameter, judge each one, leave the list in the report — and never a script: a regex written over prose teaches the author to write for the regex first, so the sentence it approves is the one nobody verified. Once a checker fixes on content, authors optimise for the checker instead of the truth — the fix rounds converge on the accepted spelling, the number gets corrected while the members it counts do not, and the gate confirms a sentence nobody verified. The exception proves the shape: **derivation**, not verification — do not check the typed value, remove the possibility of typing it (`CRITERIA_ROWS.length`, a count read off the registry, a field name emitted from the skeleton). And a structural gate may only cite structural facts: a field whose closed vocabulary declares that an execution face exists is doing a content judgment in structural clothing once that face is gone.
- **No semantic adjudication becomes a mechanical arm or a gate — ever.** Enumerate the classes this rules out, because each has been proposed as a gate: whether two sentences say the same thing; whether a synonym family agrees (`reserved sections` vs `one continuous range`); whether a number in prose counts what the sentence beside it enumerates; whether a pin names the class that really owns the member; whether an acceptance row restates the rule it judges. A gate over any of these passes the spelling its author learned and fails the meaning nobody typed, so the arm is green on the violation it names — measured, not hypothesised: an arm whose membership came from a `path: true` bit ("this file must exist") held six cells of ten and would have passed on the very bare-name defect it was written for. **The remedy for a duplicated fact is not a detector but one home**: state it once, let every other site point at it, and the second site carries no content left to drift. What remains after that is a reading problem, and a reading is a procedure — `cdd-docs-review`'s self-consistency face asks the question per sentence and leaves the list in the report. The one thing a gate MAY judge about a rule is its *structure*: does the rule have an arm at all, does the table row exist, is the count read off its source rather than typed. **An arm is one member of this class, not the whole of it** — the same ban covers an engine gate, a pre-dispatch check, a skeleton rule, a refusal word and a closure criterion, and widening the mechanism never changes the test: does it judge a *relation* (exists · unique · in order · derived from the table) or does it judge what a sentence *means*. A gate whose subject is prose is doing semantic adjudication in structural clothing, whichever surface it is written on.
- **A rule the consumer can satisfy without its judgment is a channel, not a rule.** Ask of every gate, arm, closure criterion and approval path: *can this be met without doing the thing it judges?* Every yes is a bypass, and a bypass always hands a lever to whoever wants out — a round count in place of a criterion lets a reviewer who writes three findings a round reach closure, so the gate stops judging and starts counting; an exemption list, a `--force`, a "deviation" field, an approval that overrides a gate, and **a severity downgrade used in place of a re-grade** are the same defect wearing different names — while a downgrade that states its reason (and the scenario that produced the earlier grade) is a legal display fact the board prints, not a channel. State closure as a property of the artefact (no forced divergence left), never as a number of attempts, and never as a state the operator can declare. When a decision is revoked, the artefact is withdrawn — the rule is not relaxed — and a revoked round leaves a withdrawal, not a command that must be re-run to clear the tree. A rule with no bypass will occasionally refuse work that is in fact finished; that cost is paid once, at the revocation, and it is cheaper than a rule everyone can leave by asking.
- **Generated-product consistency belongs to `emit:check` alone** — a test that compares committed products duplicates that gate and drifts from it.
- **Boundary, drawn by consumer rather than by path:** retired from test assertion is `docs/kairos/**` only; the README family, this file, `marketplace/source.json`, `packages/kairos/skills/` and the generated products are byte-level consumer surfaces and stay under their probes. The ruling and its measured account live in decision D101 of `docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md`.
- **No module-level bare functions.** `check:no-bare-functions` greps `^(export )?(async )?function ` across `packages/cdd-engine/src`, `packages/cdd-engine/tests`, `packages/kairos/tests`, `packages/lexis/tests`, `packages/skill-anatomy/src` and `scripts`. Write classes (state + behaviour) or arrow consts; a genuinely static surface carries `// biome-ignore lint/complexity/noStaticOnlyClass: <one-line reason>` (precedent: `src/bin.ts`, `scripts/run.ts`).
- **The fourth copy is where you refactor.** When one kind of functionality appears in more than three places, analyse before writing: name the **invariant** they all guard, put it inside a type (or module) that owns that state, and route every caller through **one** entry. The test is not "does the code look alike" but "will changing one site miss another" — an uncrossed copy always drifts (two sortings, two heading normalisations, three counts, one hand-copied test title list, one comment claiming an equivalence). The inverse holds: **if three sites share no invariant, write the difference down instead of inventing a common base class** — the unit of extraction is one invariant plus one owner, not three similar names.
- Biome is the formatter/linter (`biome.json`): 2-space, width 100, recommended preset, `noNonNullAssertion` and `noExplicitAny` off. The pre-commit hook runs `biome check` **without** `--write`, so format before committing — `biome:fix` is a manual self-check, the hook never calls it.
- **Node-anchored skills: one node does one thing.** In a node-anchored `SKILL.md` digraph, each node is one step with one `Do` — one action, at most one upstream skill import, one exit. A step that would import several upstream skills or do several things is split into one node per action (for example `run-writing-fragments-session` → `route?` → `run-writing-shape-session` / `run-writing-beats-session`), each with its own `Do` / `Read` / `Exit` / `Fail`; a choice between alternatives is a decision node with labeled edges, never one node doing both.
- **Node count never compresses task boundaries.** The skill-anatomy growth boundary (`SkillProfile.growthBoundary`: 15 nodes · 17 edges) is a review prompt, not a budget to satisfy by merging steps. When the one-node-one-thing split needs more nodes or edges, register a crossing for that skill in `SkillProfile.growthBoundary.crossings` on the owning profile (`packages/kairos/tests/anatomy-profile.ts` or `packages/lexis/tests/anatomy-profile.ts`) with its rationale (never in the consumer `SKILL.md`); never fold several judgments into one node or blur a node's task boundary to stay under the limit. The repo-level `SKILL_ANATOMY` constant lives in `scripts/lib/skill-anatomy-contract.ts`.
- **Subgraphs make stage boundaries visible.** Group the nodes of one stage or task boundary in a mermaid `subgraph <id>[<label>] … end` block (for example planning, drafting, review, audit) when it makes the event and task boundaries clearer; cross-boundary edges stay explicit and labeled. The anatomy parser treats a subgraph header as a compound rect node, so its label owes a backticked `### ` definition heading carrying that label with the same `Do` / `Read` / `Exit` / `Fail` elements (the boundary's own contract) and inner nodes keep their own definitions; a subgraph marks a boundary, never a licence to merge nodes or blur their tasks.
- **Consumer-surface purity (iron rule).** Every file that ships to harness consumers — `SKILL.md` and skill `docs/` — is an instruction document: no program history, no phase/issue numbers, no refactor rationale, no "why X was rejected". Such content belongs in `docs/kairos/`. The section-heading registry in `packages/skill-anatomy` is enforced strictly by each plugin's own `skill-anatomy.test.ts` under its `tests/` root (`packages/kairos/tests/` and `packages/lexis/tests/`), which fails any registry-external heading. The same gate also judges one *interval* rather than a heading: after the front-matter fence and before the first `## `, the only non-empty text is that single `# ` title line — the left boundary is the fence, not the title line — and two judgments share that interval, one line one owner: `titleProblem` judges the non-`### ` text there, so a preamble paragraph is a finding, while a `### ` line is `headingKindProblem`'s to report.
  **And no engine-internal names.** A consumer installs a published package; it has the CLI and the
  documents, never `packages/cdd-engine/src/`. So a shipped file may name what the consumer types
  (`implement` · `review` · `fix`, a flag, a rendered line) and must not name the module that
  implements it — `surface/commands/declare.ts#CLI_COMMANDS`, `CommandScope`, `run/advance/lifecycle.ts`,
  a `#private` method. The internal name belongs in the spec's landing line and the plan's `Files`,
  which the orchestrator reads; the skill says what the reader can observe. Write the observable
  property, not its implementation: *the three verbs that take the tree* rather than the registry
  whose `scope` field classifies them. The zero that holds this rule is the shape sweep in
  `packages/kairos/tests/grep-sweep-regression.test.ts` — engine source paths, registry names and
  class-plus-member markers are pinned at zero across the shipped skill prose.
- **English is the repository's primary language.** Code, comments, commits, skills and `docs/*.md` are written in English; Chinese is used only for `docs/kairos/**`, the README `.zh-CN.md` mirrors and the language files (`locales/`). A lexis skill's `SKILL.md` body is pure English with zero CJK characters, and its language-specific rules, examples and sources live in `locales/<language>.md` — `locales/english.md` and `locales/chinese.md` — which the body links with relative Markdown links.
- **Language policy.** Skills and `docs/*.md` are **English-primary** with no `.zh-CN.md` mirrors. `docs/kairos/{charters,specs,plans}/*.md` are internal specs and `docs/kairos/records/*.md` are their records — both written in **Chinese**. The only `.zh-CN.md` mirrors in the repo are the README family — root `README.zh-CN.md`, `packages/kairos/README.zh-CN.md`, `packages/lexis/README.zh-CN.md`, `packages/cdd-engine/README.zh-CN.md` — each kept in sync with its English twin. The engine's and the skills' skeleton vocabulary is **English-only** — no recognition pass and no localized spelling column — so a declared word exists in exactly one spelling; language-specific lexis rules live in the `locales/` files beside the skill that references them, and the engine's skeleton carries none.
- **Shipped prose states members, never a count.** The roster (`KAIROS_PROFILE.roster` / `LEXIS_PROFILE.roster`) is the only number: a README, this file, a diagram source or a test title that names the `cdd-*` family enumerates its members and carries no `six` / `六个`, so adding an eighth skill forces no second edit. The check is a zero-residue reading over the README family, `AGENTS.md`, both `docs/diagrams/src/architecture*.json` sources and `packages/kairos/tests/**` — a hand-run reading, not a gate.
- **A cross-skill reference key named in prose belongs in `REF_KEYS`.** `packages/cdd-engine/src/env/process/host.ts#REF_KEYS` is the table the pre-dispatch `skill-ref` station resolves, and `REFS` derives both harness slash forms from it (`kairos:x` → `/kairos:x` and `/skill:x`). A key absent from that table can be neither dispatched nor named, so a skill a `SKILL.md` mentions by name needs its row; the prose-named case — reached through a skill's own text rather than a `DISPATCH` row — is additionally pinned by name in `packages/cdd-engine/src/env/process/__tests__/process.test.ts`.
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
5. Nothing from the "must not" list above landed in a shipped skill file.
