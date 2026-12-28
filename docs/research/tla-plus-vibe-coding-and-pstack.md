# TLA+ in Vibe Coding, TLA+/TLC vs spec/plan, and pstack vs mattpocock/skills

Research date: 2026-12-28. Answers issue #695. Claims are read from primary sources: Lamport's TLA+ pages, the TLA+ Foundation, the Think TLA+ agentic workflow, arXiv papers, the `backnotprop/pstack` repository (a mirror of `cursor/plugins/pstack`), the `mattpocock/skills` repository, and this repository's own schema and skills.

## Conclusions first

1. **TLA+ has moved from a design-time modeling tool into an agent-loop gate.** The 2026 work is no longer "have an expert write a spec once": it is an agent that drafts TLA+, TLC checks it, and the counterexample feeds either a repair of the model or a test against the code. Three independent lines exist — a staged contract-and-evidence workflow (Think TLA+), push-button model checking of real system code (Specular), and TLA+ counterexamples that repair multi-agent coordination protocols (TraceFix). pstack ships the same idea as two skills plus a viewer.
2. **TLA+/TLC belongs on the `spec` side, not the `plan` side — and it is not the same thing as either.** A TLA+ specification is a state machine plus properties (initial condition, next-state relation, invariants/liveness); TLC explores the state space and returns a counterexample. It states what is allowed and what must never occur; it says nothing about task order, files, or waves. kairos's plan schema is exactly that task/wave decomposition, so TLA+ never maps to plan. It maps to kairos `spec`'s Design + Acceptance criteria slot, with one difference of kind: a TLA+ model is machine-checked within stated bounds, while a kairos spec is prose judged by review rounds.
3. **pstack and mattpocock/skills answer different questions.** pstack is one routing mode over 22 playbooks and 24 named principles, built around explicit multi-model subagent roles (a role→model settings file, `/arena` panels, `/swarm` fan-out, `/interrogate` adversaries). mattpocock/skills is a set of small single-purpose skills split on the axis "who may invoke it" (user-invoked orchestrators vs model-invoked discipline), with no router mode and no model assignment — it extends its reach through shared documents (GLOSSARY.md, ADRs) and grilling instead. Both are skill-only, both refuse to own the process, both put a human gate before work.
4. **pstack's mechanisms are worth borrowing at one point and not at the workflow level.** The borrowable mechanism is the pair `create-formal-verification-skill` / `maintain-formal-verification-skill`: a project-local verify skill that records the code it covers and a sync commit, a drift loop that gives each check one of `in sync` / `updated` / `bug` / `blocked`, and the rule that "a check that you never saw fail proves nothing". The non-borrowable part is pstack's whole routing model (`/poteto-mode` matching a goal to one of 22 playbooks, "you don't write a spec"), which is the opposite of kairos's spec → plan → implement → review → fix contract.
5. **For kairos, TLA+ is a candidate for one narrow slice, not a reshaped pipeline.** kairos's own subjects are prose documents, skill files and a CLI engine; TLA+ helps where an interleaving or state-machine invariant is the subject — the engine's round/verdict/next lifecycle, the docs drift route, the next-face derivation. A model there is checkable in a way a reviewed prose spec is not. Everywhere else a TLA+ spec would add a second artifact with no checker payoff, and it would duplicate what the review round already does.

## 1. TLA+ in AI-assisted development

What TLA+ is, from its source: "TLA+ is a language for modeling software above the code level and hardware above the circuit level", models "are usually called specifications", the primary checking tool is "the TLC model checker", and there is also a proof checker (TLAPS). TLA+ is now held by the TLA+ Foundation. ([lamport.azurewebsites.net/tla/tla.html](https://lamport.azurewebsites.net/tla/tla.html), [high-level view](https://lamport.azurewebsites.net/tla/high-level-view.html))

Lamport's own framing of a model: it is a state machine described by (1) an initial condition and (2) a next-state relation; a behavior is a sequence of states; a system is the set of behaviors. The most common property is an invariance property ("true of every state of every possible behavior"), and liveness covers "something eventually happens". A model is written "for some purpose": "No model is a completely accurate description of a real system." ([high-level view](https://lamport.azurewebsites.net/tla/high-level-view.html))

Industrial record (why it is trusted): AWS has used TLA+ since 2011; Intel, Microsoft Azure (Azure DNS, RingMaster, Cosmos DB consistency models), Dropbox, Kafka replication and Elasticsearch are described on Lamport's industrial-use page. ([industrial use](https://lamport.azurewebsites.net/tla/industrial-use.html))

The 2026 agent-era line has four cited sources:

- **Think TLA+ — "Build with AI agents".** A seven-stage workflow with one gate per stage: Context (`context.md`) → Design (`design.md` + an animation) → Contract (**the TLA+ spec** + an implementation spec) → Build (a core state machine, adapters, an action→code map) → Generated checks (step/refusal tests from TLC's state graph, forced overlaps, trace and runtime checks, one seeded bug per check) → Independent review (a different model, each finding carries the broken rule, the code and a reproducer) → PR and evidence. Two rules hold it together: "People approve the contract before code exists", and "a reviewer has to show a failure... Without one, a finding is a question, not a blocker". Its gate table is explicit about scope: "Model check: the rules hold in every state of the bounded model... What it doesn't: anything about the code." ([thinktla.com/agentic](https://thinktla.com/agentic))
- **Specular** (arXiv 2607.25333v3) — an agentic tool that "uses AI agents to infer correctness properties and construct formal models (in TLA+) from system artifacts, with no human intervention", produces an executable test replaying each bug on the original code, and addresses reward-hacking by pitting "code-level validation against model-level reasoning in evolving loops". ([arxiv.org/abs/2607.25333](https://arxiv.org/abs/2607.25333))
- **Verifier-guided repair** (arXiv 2612.04376v2) — LLM-generated TLA+ specs, TLC gating repair. On 100 paired trials for one NASA requirement: TLC accepts and explores 20/100 initial and 88/100 final specs, but "the pipeline's generated TLC configurations omitted the encoded invariants in 87 of the 88 passing runs", so a property-pass recheck drops it to 75/100. A model-check gate does not check itself. ([arxiv.org/abs/2612.04376](https://arxiv.org/abs/2612.04376))
- **TraceFix** (arXiv 2605.07935) — an agent synthesizes a protocol topology, generates PlusCal, repairs it with TLA+/TLC counterexamples, then compiles verified process bodies into per-agent system prompts. ([arxiv.org/html/2605.07935v1](https://arxiv.org/html/2605.07935v1))

## 2. TLA+/TLC against spec and plan

### What each artifact actually is

| | kairos `spec` (phase-spec skeleton) | kairos `plan` (plan skeleton) | TLA+ specification + TLC |
|---|---|---|---|
| Sections / shape | `## Design`, `## Acceptance criteria`, `## Rejected approaches`, `## Constraints`, `## Change history` | `## Constraints`, then per task `Objective` / `Files` / `Consumes` / `Produces` / `Steps` / `Acceptance` / `DependsOn`, `## Change history` | variables, `Init`, `Next` (a disjunction of named actions), `INVARIANT`/`PROPERTY`, a `.cfg` with constants and bounds |
| Says what | the target state and how it is accepted | which work in which order, in which files | which states and steps are allowed, and which must never occur |
| Checked by | a prose review round, verdicts derived by the engine | wave review against the real diff; `DependsOn` edges group tasks into waves | TLC: exhaustive state-space exploration, a counterexample trace on failure, within bounds |
| Source | `cdd-engine schema get phase-spec` skeleton; `packages/cdd-engine/src/docs/skeleton/assembler.ts` | `cdd-engine schema get plan` skeleton; `packages/cdd-engine/src/docs/skeleton/assembler.ts` | Lamport high-level view; pstack `statechart` |

The schema split is also stated as a rule the skills carry: `packages/kairos/skills/cdd-spec-writer/SKILL.md:55` (same sentence in `packages/kairos/skills/cdd-plan/SKILL.md:56`) — "what belongs to the plan is the work item (`- Modify: <path>`); the condition that must hold belongs to the spec". A TLA+ invariant is a condition that must hold, so it lands on the spec side of that rule.

### The answer

A TLA+ spec is neither kairos's plan nor a drop-in kairos spec. It is closest to the **spec**, specifically the `Design` + `Acceptance criteria` slots, because it states what must hold. It is not a plan: a plan's own skeleton carries `Files`, `Steps`, `DependsOn` — none of which a TLA+ model can express. And it is not a design either: Think TLA+ keeps `design.md` (a direction people review) separate from the Contract stage (the TLA+ spec), so the model sits one layer below design and one layer above implementation.

Two differences of kind matter more than the mapping:

- **Machine-checked vs reviewed.** TLC decides the property over the bounded model and hands back a shortest counterexample; a kairos spec is judged by review rounds and the engine's verdict. That is why Think TLA+'s evidence table ends with "Model check ... Anything about the code" on the "doesn't" side.
- **Behavioral model vs target description.** A TLA+ spec is executable mathematics: state, step, invariant. A kairos spec can talk about anything — prose contracts, skill anatomy, file layout — and most kairos phases have no interleaving to model at all.

## 3. pstack vs mattpocock/skills

Both are skill libraries for coding agents. They sit at different altitudes.

| | pstack | mattpocock/skills |
|---|---|---|
| Author / upstream | poteto's stack, upstream `cursor/plugins/pstack`, standalone mirror `backnotprop/pstack` | Matt Pocock, standalone plugin (`mattpocock/skills`) |
| Size | one router skill `poteto-mode` + 22 playbooks, 24 named principles, and single-purpose skills (`architect`, `arena`, `swarm`, `interrogate`, `blast-radius`, `correct`, `teach`, `statechart`, and two formal-verification skills) | small single-purpose skills in `engineering/`, `productivity/`, `in-progress/`, `misc/` (frozen) |
| Entry point | `/poteto-mode` matches the goal to one of 22 playbooks and copies its steps into the todo list | user picks a skill; `ask-matt` is a router over the user-invoked ones |
| Invocation split | `disable-model-invocation: true` on almost everything; `poteto-mode` is the front door | stated as an axis: "User-invoked skills are reachable only when you type them ... Model-invoked skills hold the reusable discipline" |
| Models | explicit role→model settings file (`pstack-models.mdc` / `.md`), per-role slugs, one model per role, cross-vendor judges | "works with any model"; no model assignment |
| Parallelism | `/arena` (N candidates, cross-vendor judge, pick a base and graft), `/swarm` (slice fan-out, per-worker scope and check), `/interrogate` (adversaries that must show a failing run) | not a first-class mechanism; subagents appear inside specific skills |
| What it optimizes | verified, parallel, high-quality delivery; "write less, but higher quality code" | shared language and design discipline: grilling, `GLOSSARY.md`, ADRs, deep modules, TDD |
| Design phase | "plan through code": `/architect`, prototypes, `/arena`, `/interrogate`; "the written plan comes last" | `/grill-with-docs` before the change, `/to-spec` and `/to-tickets` after the discussion |
| Formal verification | **yes**: `create-formal-verification-skill`, `maintain-formal-verification-skill`, `statechart` (TLA+/TLC and Lean 4) | **no** formal-verification or TLA+ skill (tree search finds none) |
| Scope rule for new skills | not stated | `SCOPE.md`: an idea stays open only with an observed failure and philosophical fit; new-skill proposals are closed |

Sources: [backnotprop/pstack README](https://github.com/backnotprop/pstack), its `skills/poteto-mode/SKILL.md` and `docs/guide/` pages; [mattpocock/skills README](https://github.com/mattpocock/skills), `SCOPE.md`, and the skill tree.

## 4. How pstack works

The declared flow: the user says a goal and a checkable done condition; `/poteto-mode` reads the Principles section, matches a playbook, copies its steps into the todo list, and calls the other skills as each step fires. A prompt carries up to five things — goal, done check, the proof wanted, what is already known, the real constraints — and deliberately leaves out the how. ([docs/guide/02-poteto-mode.md](https://github.com/backnotprop/pstack/blob/HEAD/docs/guide/02-poteto-mode.md))

Its operating rules that show up everywhere:

- **Principles as a steering vocabulary.** 24 names (`Laziness Protocol`, `Foundational Thinking`, `Redesign from First Principles`, `Attack the Premise`, `Subtract Before You Add`, `Minimize Reader Load`, `Outcome-Oriented Execution`, `Exhaust the Design Space`, `Build the Lever`, `Model the Domain`, `Boundary Discipline`, `Type System Discipline`, `Make Operations Idempotent`, `Migrate Callers Then Delete Legacy APIs`, `Separate Before Serializing Shared State`, `Prove It Works`, `Fix Root Causes`, `Sequence Work into Verifiable Units`, `Test Behavior, Not Implementation`, `Explain the Number`, `Guard the Context Window`, `Never Block on the Human`, `Encode Lessons in Structure`, and `Experience First`). In a reply the agent must name the principle that shaped a decision and the choice it changed.
- **Subagents are a first-class surface.** Fresh subagents by default for a retry or follow-up; file pointers instead of inlined context; `poteto-agent` for any directly spawned subagent; a panel of different vendors for review and design; `run_in_background: true` by default.
- **Verification is turned into infrastructure.** `/create-verification-skill` writes a project-local verify skill (Launch, Doctor, Drive, Evidence, Cleanup, feature map) and proves it end to end before hand-off; `/blast-radius` proves the one fact that makes a change safe; `/benchmark-checklist` vets a measured number.
- **The harness is not the design.** A Harness section maps Cursor primitives onto Claude Code, Codex, Pi, OpenCode, Antigravity and Hermes paths, subagent tools, transcript locations and skill folders.

### pstack's formal-verification surface (the TLA+ part)

- **`create-formal-verification-skill`** picks the target from the code ("the strongest promise the code makes where a break harms users and tests rarely reach it"), then lets the question pick the tool: "Whether events can happen in a bad order usually suits a model checker over a small model of the design, and TLA+ is the default for that in any language", while input-range properties "usually suit a verifier that runs on the code". It demands the check be able to fail ("show each property failing on a broken variant of the code it guards"), keeps findings as findings, states bounds and assumptions, and writes a project-local skill carrying the coverage record and the sync commit. If the check is a TLA+ model, the next agent reads results through `/statechart`.
- **`maintain-formal-verification-skill`** is the drift loop: run the check as it is, diff the covered code from the sync commit, classify each change as no-effect / model-no-longer-describes-code / promise-changed-on-purpose (with cited evidence) / promise-may-be-broken, update from the code before rerunning, and give each check one of four outcomes: `in sync`, `updated`, `bug`, `blocked`. "A check can be both updated and bug." It never edits product code and never weakens a property to pass.
- **`statechart`** runs a TLA+ model through TLC (installing TLC and Java through mise on first run) or a Lean 4 proof through Lean, and renders the result as Mermaid: invariant violations as their shortest plain-words path, a 500-state chart budget, `breaks` / `mayBreak` marks per state and per broken rule, exit codes 0/1/2/130/143. Its own scope note is the honest boundary: a passing model check "covers the model or the bound, not the whole system".

## 5. What this means for kairos

kairos's flow today is `cdd-design` → `cdd-spec-writer` (spec: Design, Acceptance criteria, Rejected approaches, Constraints) → `cdd-plan` (tasks with Files, Steps, DependsOn → waves) → `cdd-dev` (the engine's `implement` / `review` / `fix` chain, one `next:` face per round) → `cdd-close`, with `cdd-docs-review` / `cdd-docs-fix` on the document face. The engine owns the state: `packages/cdd-engine/src/run/advance/next.ts:61` declares `PIPELINE_FACES = ["phase-spec", "plan", "wave", "branch"]`, each carrying its `next` ref (`kairos:cdd-plan`, `kairos:cdd-dev`, `kairos:cdd-close`), and `cdd-design/SKILL.md:104` says its only artefact is a verdict. The skills follow the printed `next:` literally. The engine states its invariants in prose comments — `packages/cdd-engine/src/run/advance/lifecycle.ts:4` "one `advance` call is ONE step of ONE dispatch: it consumes at most one attempt, books at most one round" and `packages/cdd-engine/src/run/advance/pipeline.ts:5` "the frontier is the LEDGER's projection, never a second judgment" — and models its decision vocabulary as TypeScript discriminated unions (`next.ts:31`, `next.ts:83-99`). The repository contains no TLA+, TLC, model-checking or formal-verification reference (`packages/**` and `docs/kairos/**` both return zero hits).

**Worth taking**

- **The verify-skill + sync-commit + drift-outcome pattern.** kairos already has the same shape in `cdd-docs-review` and the engine's `doc-drift` route, and it already believes a gate must be shown failing before its pass means anything (the repo's 红臂 / red-arm tests are the same idea). pstack's contribution is the phrasing and the four-outcome report (`in sync` / `updated` / `bug` / `blocked`) for a check that describes code at a recorded commit.
- **A TLA+ model as an optional checkable artifact for the state-machine parts of kairos itself.** The engine's round/verdict/next derivation, the `NEXT-LOOP` in `cdd-dev`, and the document-face re-review route are interleavings; properties of the kind a model checks would be "no round is dispatched twice", "a `doc-drift` document is re-reviewed before another verdict counts", "a fail closes the wave only after its fix landed". The engine already writes two of these invariants in comments (`lifecycle.ts:4`, `pipeline.ts:5`) with no check behind them beyond unit tests. These are exactly the properties a TLA+ model plus TLC checks, and the properties a prose review can only argue about.
- **The gate table's honesty.** Think TLA+'s "what it shows / what it doesn't" table and pstack's scope statement are the same discipline: state what a check covers and what it leaves out. That matches this repository's rule that an invariant worth having gets an executable check and that a boundary exists only when some gate holds it.

**Not worth taking**

- **A TLA+ spec as a replacement for the spec or plan documents.** The schema split above settles it: a model carries no `Files`, `Steps`, `DependsOn`, and most kairos phases (skill text, prose contracts, layout, menu structure) have no interleaving to model. Replacing a prose spec with a model would drop the parts review actually judges, and adding both would create a second artifact with no checker payoff outside the state-machine phases.
- **pstack's routing model.** `/poteto-mode` matching a goal to one of 22 playbooks with "you don't write a spec" is the opposite of kairos's contract-first chain; kairos already has its own router (`cdd-design` deciding which program owns the change) and a single engine-derived `next:` face.
- **Per-role model configuration and cross-vendor panels.** Those are harness- and subscription-specific (Cursor slugs, a settings file per harness) and do not survive the consumer-install boundary kairos ships across.
- **The confidence a model check can create.** The verifier-guided repair result is the caution: 87 of 88 TLC-passing configs omitted the encoded invariants. A kairos-phase TLA+ check, if it existed, would need the same self-check a gate does here — it has to be shown failing before its pass means anything.

**Where a TLA+ model would land, if kairos ever adopts one**

Inside a phase spec's `## Design` as a named artifact plus an acceptance line pointing at its seam (this repo's rule for where a phase is tested), with the model file, the `.cfg`, the checked bounds and the assumptions recorded next to it, and the CI gate registered as a test so it cannot silently disappear. Nothing in the spec/plan schema has to change for that; the `DependsOn` and task structure stays with the plan.

## Sources

- Lamport, [TLA+ home](https://lamport.azurewebsites.net/tla/tla.html), [A High-Level View of TLA+](https://lamport.azurewebsites.net/tla/high-level-view.html), [Industrial Use of TLA+](https://lamport.azurewebsites.net/tla/industrial-use.html)
- Think TLA+, [Build with AI agents](https://thinktla.com/agentic)
- Cheng et al., [Specular: Push-Button Model Checking of Real-World Systems](https://arxiv.org/abs/2607.25333) (arXiv:2607.25333v3)
- Lu et al., [Verifier-Guided Repair of LLM-Generated TLA+ Specifications](https://arxiv.org/abs/2612.04376) (arXiv:2612.04376v2)
- [TraceFix: Repairing Agent Coordination Protocols with TLA+ Counterexamples](https://arxiv.org/html/2605.07935v1) (arXiv:2605.07935v1)
- [backnotprop/pstack](https://github.com/backnotprop/pstack): `README.md`, `skills/poteto-mode/SKILL.md`, `skills/create-formal-verification-skill/SKILL.md`, `skills/maintain-formal-verification-skill/SKILL.md`, `skills/statechart/SKILL.md`, `docs/guide/`
- [mattpocock/skills](https://github.com/mattpocock/skills): `README.md`, `SCOPE.md`, skill tree
- This repository: `packages/kairos/skills/cdd-*/SKILL.md`, `cdd-engine schema get phase-spec|plan --output skeleton`, `docs/kairos/charters/lexis-writing-skills.md`

## Method note

The research skill's background-agent step was run twice. The first read-only delegate aborted with `child_turn_limit` (25 turns / 50 tool calls against a 24-turn cap, no final answer). The rerun, with the cap raised to 40 turns and the brief tightened to "at most 20 tool calls, at most 2 evidence items per question", finished in 9 turns / 18 tool calls. Repo-side facts in sections 2 and 5 come from that rerun and were spot-checked against the files; every other claim is cited to the file or URL it came from.
