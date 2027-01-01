# @oscaner-skills/kairos

[English](README.md) | [中文](README.zh-CN.md)

The `cdd-*` family carries the whole chain — the orchestrators that move a change through design → spec → plan → dev → close, the review program that judges the documents those stages produce, and the repair program that sweeps a dispatched round's findings — plus the engine that judges every round they dispatch. Packaged as an installable plugin for AI coding harnesses (verified on **Claude Code** and **Pi**).

## The cdd philosophy

**cdd (continuously-discovered development)** treats planning as an ongoing discovery process, not a front-loaded document. Requirements are discovered in small, verifiable increments: each task is planned against the plan, executed by the host harness, and reviewed against shared convergence rules — so the next increment is planned from what the previous one actually learned.

### Why cdd is designed this way

- **Discover, don't predict.** Review findings become the next round's input; no requirement is taken on faith.
- **Small, verifiable increments.** Every task has a plan, a brief, and an explicit status.
- **Single sources, derived products.** Facts live once; shipped artifacts are derived, so paper and practice cannot drift.
- **Deterministic execution.** Same plan, same brief, same commands, same outcome.

### The three-mode chain

The core loop is a chain: `implement` executes the brief, `review` judges the result against fixed criteria, and `fix` applies the findings. A blocked review routes back through `fix` and is re-reviewed; a converged review advances to the next group. A final branch review closes the change.

### Convergence discipline

Every finding carries a severity — **blocker** or **warn** — and a lens. **Review Convergence** is the single closure rule: blockers route to `fix` and a re-review; warn-only closes as `REVIEW_FIX`; zero findings closes outright. The same rule closes wave, branch, spec, and plan reviews, so no face invents a stopping condition of its own.

### kairos as the distribution vehicle

kairos packages the methodology as installable skills and puts the deterministic `cdd` engine behind the flow:

- **cdd as the core discipline.** Work runs through the three-mode chain and every phase closes under one convergence rule instead of a deadline.
- **Orchestration as the flow layer.** The skills carry the conversation and documents: clarifying questions, the spec and plan under structured review, the branch close-out. A phase ends with a review, never with an assumption.
- **The engine as the execution layer.** The `cdd` CLI makes the chain deterministic — same plan, same brief, same commands, same outcome. It dispatches each round, judges the terminal verdict and derives the next hop, so no skill re-implements its mechanics.

## The flow

A change moves through five stages. Each stage is an orchestrator that dispatches engine rounds, and each hands off to the next only when its artifact has converged:

| Stage | Orchestrator | What it hands you |
|---|---|---|
| Design | `cdd-design` | the design conversation, landing the decision record and, when one is owed, the spec |
| Spec | `cdd-writing-docs` | the spec, reviewed to convergence and committed; a decision record, self-checked and landed through `cdd decision land` |
| Plan | `cdd-plan` | the task waves — at most three tasks per wave, enforced by the engine |
| Dev | `cdd-dev` | implement / review / fix rounds per wave, then the branch review that closes the change |
| Close | `cdd-close` | the finish decision, then the linked issues |

`cdd-docs-review` judges every document face (spec, plan); `cdd-docs-fix` repairs its findings; `cdd-code-review` judges the code faces (wave, branch) and the author-side self-check an implement or fix round runs on its own commit; `cdd-prune` retires expired documents and sessions. `cdd-writing-docs` rests at its `intent-window` node, the family's one approval stop, and asks whether anything should be added or changed. The [cdd-engine README](../cdd-engine/README.md) describes how each round is judged and how the next hop is derived from evidence.

## Skills

The `cdd-*` family — `cdd-design` · `cdd-writing-docs` · `cdd-plan` · `cdd-dev` · `cdd-close` · `cdd-code-review` · `cdd-docs-review` · `cdd-docs-fix` · `cdd-prune`.

| Skill | Type | Description |
|-------|------|-------------|
| `cdd-design` | Orchestrator | Brainstorm routing (explore → grilling → decision → spec?); hands off to the parameterized document writer |
| `cdd-writing-docs` | Writer | The parameterized document writer (spec / decision): the spec is reviewed to convergence and committed, while a decision record is self-checked and landed through `cdd decision land` |
| `cdd-plan` | Orchestrator | Plan authoring (backfill-design gate · plan write authority); plan review-fix rhythm; hands off to `cdd-dev` |
| `cdd-dev` | Orchestrator + Engine | Plan executor (CLI-only); dispatches the implement / review / fix chain + the `plan base` artifact; final branch review |
| `cdd-close` | Orchestrator | Branch finish / PR; ends at the finish gate + terminal; no worktrees; conventional commits |
| `cdd-code-review` | Utility | The code review procedure: the clean-code-as-document concept, the type files for the wave and branch faces, and the author-side self-check an implement or fix round runs on its own commit |
| `cdd-docs-review` | Utility | The document review procedure: three-face judgment (world · self-consistency · contract conformance), the failure catalogue, and the self-check obligation ids |
| `cdd-docs-fix` | Utility | The document repair procedure: verifies a dispatched round's findings and rulings, applies each as the class it names, sweeps the referrers of every edit, and records one disposition per finding |
| `cdd-prune` | Utility | The retirement procedure: reads the engine's read-only prune scan, lays out orphan documents and phase workspaces, and applies only the confirmed deletions |

Every flow that reaches the review loop shares one approval stop: `cdd-writing-docs`'s `intent-window` node. At the window the orchestrator restates the contract's key points in the conversation and asks whether anything should be added or changed; the author is the only party who answers, and a hop that does not pass through the window dispatches directly. An answer of continue authorizes the engine's `next:` face along the whole phase line — the contract review, the plan review, the dispatch and the wave review — to closure, and authorizes no round outside that line. The window is not an approval of the content and leaves behind no "document approved" fact. Every answer of change is rewritten and the window asks again; the orchestrator's own rewrite of the document passes through no window and reopens nothing, returning straight to the review loop. A self-check that passed authorizes nothing: it is the orchestrator's own read of the document, never a source of dispatch.

## Installation

```bash
npx -y @oscaner-skills/cdd-engine@latest init --harness=claude
npx -y @oscaner-skills/cdd-engine@latest init --harness=pi
```

`cdd init` installs `kairos` and its upstream package (mattpocock-skills) in order, through the harness's own command channel — the first two rows below are that install contract. The six rows after them are the recommended tier: pi capability packages that Claude Code already carries natively, installed only when you pass `--include-recommends`. Add `--update` to refresh an installed set rather than installing one, and drop the `npx -y @oscaner-skills/cdd-engine@latest` prefix once `cdd` is installed globally.

`@oscaner-skills/cdd-engine` and `@oscaner-skills/kairos` are one release: upgrade both to the same version in the same batch. The engine writes the round context the plugin reads, so a newer engine beside an older plugin hands the round a cell its procedure does not name — and that fails silently, by guessing from context, rather than loudly.

For manual installation without the engine, run the commands in one cell one at a time — `；` separates them for display and is not a shell separator. `—` marks a package the harness does not need:

| Package | Claude Code | Pi |
|---------|-------------|-----|
| mattpocock-skills | `claude plugin marketplace add mattpocock/skills；claude plugin install mattpocock-skills@mattpocock` | `pi install git:github.com/mattpocock/skills` |
| kairos | `claude plugin marketplace add oscaner/skills；claude plugin install kairos@oscaner-skills` | `pi install npm:@oscaner-skills/kairos` |
| pi-fff | — | `pi install npm:@ff-labs/pi-fff` |
| rpiv-todo | — | `pi install npm:@juicesharp/rpiv-todo` |
| rpiv-ask-user-question | — | `pi install npm:@juicesharp/rpiv-ask-user-question` |
| pi-web-access | — | `pi install npm:pi-web-access` |
| pi-background-tasks | — | `pi install npm:pi-background-tasks` |
| pi-agentsmd | — | `pi install npm:pi-agentsmd` |

### The recommended tier

Claude Code ships six capabilities natively that pi needs a package for — file search, todo tracking, structured questioning, web access, background tasks and `AGENTS.md` injection:

- `pi-fff` — file search
- `rpiv-todo` — todo tracking
- `rpiv-ask-user-question` — structured questioning
- `pi-web-access` — web access
- `pi-background-tasks` — background tasks
- `pi-agentsmd` — the `AGENTS.md` project-instruction injection the workflow assumes

They are opt-in: `cdd init --harness=pi --include-recommends` installs them beside the core two, and `cdd init --harness=pi --update --include-recommends` refreshes them. Claude Code needs neither the flag nor the packages.

## Quick start

1. Install the plugin set with `cdd init --harness=<claude|pi>` — see [Installation](#installation).
2. Invoke the first orchestrator. It hands off to `cdd-writing-docs`, `cdd-plan`, `cdd-dev` and `cdd-close` in turn, each one following the engine's `next:` line.
3. Watch the same judgment as a board with `cdd plan board <path>`.

In Claude Code, a skill is invoked by its qualified name; pi uses the bare form:

```bash
# Claude Code
/kairos:cdd-design    # start a phase: design conversation
/kairos:cdd-plan      # or re-enter at the plan

# pi
/skill:cdd-design
```

Nothing else needs setting up. Every skill fetches the engine on demand, and run state lives under `.kairos/cdd/` — the workspace publishes `.kairos/.gitignore` (content `*`) at first dispatch, so run artifacts stay out of your commits and out of the clean-tree gate the engine reads. The document root `docs/kairos/` and `.kairos/` are not tracked in git, so a landed decision's freeze protects against accidental edits inside the same working copy — it is not tamper-proof; on the tracked arm, git itself is the endorsement.

## CDD engine CLI

The engine ships as the standalone `@oscaner-skills/cdd-engine` package; its single CLI runner is `cdd` (spec / plan / decision / wave / branch / prune / init). It dispatches each phase to the host harness CLI through its embedded harness registry — the per-harness invocation and output contract:

| Identifier | CLI binary | Host marker | Ship |
|------------|------------|-------------|------|
| claude | `claude` | `CLAUDE_CODE_SESSION_ID` | full |
| pi | `pi` | `AI_AGENT=pi` | full |

`cdd spec schema` · `cdd plan schema` · `cdd decision schema` print the group's canonical doc-structure schema straight to stdout (discovery-only, byte-identical to the shipped schema). The full reference is [the cdd-engine README](../cdd-engine/README.md).

## Co-existing with upstream plugins

kairos ships every skill under the `cdd-*` family name, so coexistence is structural rather than a convention: the unique bare names keep every kairos skill unambiguous beside any upstream plugin, and that bare skill name is the one identity a shipped reference writes. The invocation gesture belongs to the harness — Claude Code loads a skill by name through the Skill tool, while pi reads the skill's `SKILL.md` by name or triggers it with `/skill:<name>` — so adding a harness brings its own gesture and leaves the shipped prose untouched.


### Upstream faces

The code faces are not all written here. `implement` and `fix` delegate to **mattpocock-skills**, provisioned through each harness's own package manager and never vendored into this repository; the code review resolves to `kairos:cdd-code-review`:

| Face | Delegates to |
|---|---|
| `implement` | `mattpocock-skills:implement` |
| `wave review` · `branch review` | `kairos:cdd-code-review` (calls `mattpocock-skills:code-review` by name) |
| `wave fix` · `branch fix` | `mattpocock-skills:diagnosing-bugs` |

The document faces do not delegate to an upstream plugin. Their review resolves to `kairos:cdd-docs-review` and their fix resolves to `kairos:cdd-docs-fix`; `cdd-design` opens `/mattpocock-skills:grilling` before the design frontier, and `cdd-close` authors a pull-request body with `/mattpocock-skills:pr`. Every cross-skill reference a shipped skill names in prose resolves to an installed plugin; when one does not, the dispatch is refused before a child process starts.

Repository architecture and the developer/engine journey are drawn in the bilingual [diagram set](../../docs/diagrams/index.html).

## License

MIT
