---
name: cdd-design
description: Independent brainstorm orchestrator -- Node-anchored flow with digraph as single control-flow source of truth. Explores the request's design context in this session, judges which program owns the change and gates on phase registration, runs grilling, and hands the request to the parameterized spec-writer（/kairos:cdd-spec-writer） under one template (standalone-spec / phase-spec / charter). Callable standalone; invoke as kairos:cdd-design（pi：/skill:cdd-design）.
---

# Kairos CDD-Design

## Flow Digraph

```mermaid
flowchart TD
  A[explore-context] --> M{mode?}
  M -->|belongs to a registered program · phase-within-program| P{phase-registered?}
  M -->|belongs to no registered program · new-program| G[run-grilling-session]
  P -->|not registered| S[run-cdd-charter · sync]
  S --> P
  P -->|registered| G[run-grilling-session]
  G --> Z2((BLOCKED: grilling plugin missing))
  G --> X{size?}
  X -->|phase-within-program · fit| W[run-cdd-spec]
  X -->|phase-within-program · oversized| C[run-cdd-charter]
  X -->|new-program · standalone-spec| W[run-cdd-spec]
  X -->|new-program · multi| C[run-cdd-charter]
  W --> H[handoff-next]
  C --> D[handoff-phase-design]
```

## Node Definitions

### `explore-context`

- **Do**: Explore project context — mode is not settled yet, so the exploration has to surface both sides of the ownership judgment: the request's own material and the program ledger it is judged against
- **Read**: whatever the task needs — e.g. project files, docs, git log, and the program ledger the ownership gate judges against — each registered charter's scope / registration rows, and not its Phase inventory (that inventory is `phase-registered?`'s own input)
- **Exit**: Exploration complete → `mode?`. The exit reports three named facts — ledger source · ownership candidate · next node. `ledger source` names the ledger this flow judges against — a fixed declaration, the same for every request, and it implies no read. The ownership candidate is a verdict, and takes one of two values: a registered program's `slug`, when that program's charter scope covers the request; or `none`, when no registered program covers it — including a repository with no registered program at all, whose charter directory is absent, empty, or holds no charter file. A ledger that exists but could not be read leaves through `Fail` and never through this exit, so the cell never appears unreported
- **Fail**: One blocked branch and one fail-open — the ledger exists but cannot be read → BLOCKED (`charter-ledger-unreadable`), naming the path that could not be read. The ledger read here is each registered charter's scope / registration rows: an unreadable Phase inventory is not this branch, because the ownership verdict does not read it — it belongs to `phase-registered?` and stops there with `charter-sync-failed`. A non-critical exploratory read that fails is reported and the node continues, because no fact this node reports depends on it; that fail-open covers project files, docs and git log, never the ledger or its scope / registration rows

### `mode?`

- **Do**: Judge the request's OWNERSHIP, not existence — the criterion is not "does a parent charter exist" but "does this change belong to a registered program's charter scope". A program that exists (even one whose phases are all Done) does not own a change outside its scope, and sharing the repository is not belonging. Belongs to a registered program → `phase-within-program`, which must then pass the register gate; belongs to none (possibly no program exists at all) → `new-program`, which connects straight to `run-grilling-session` and **skips the inventory check** — an unowned program has no parent inventory to check. Gate order matters: ownership is decided **before** the register gate
- **Read**: the program ledger from `explore-context` — every registered program's declared charter scope / registration rows (a Phase inventory is not part of it) — and the request's design context
- **Exit**: a registered program's charter scope covers the request → `phase-within-program` ⇒ `phase-registered?`; no registered program's charter scope covers it → `new-program` ⇒ `run-grilling-session`
- **Fail**: —

### `phase-registered?`

- **Do**: Read the parent charter's Phase inventory — is the requested phase registered? `new-program` never passes through this node (`mode?` routes it directly to grilling). Not registered → run the register-reflow node, then re-judge
- **Read**: parent charter (`docs/kairos/charters/*-charter.md`) Phase inventory
- **Exit**: registered → `run-grilling-session`; not registered → `run-cdd-charter · sync` → re-judge
- **Fail**: Phase inventory missing or unparseable → BLOCKED (charter-sync-failed); **serial-phase** — registering a new phase whose hard-dependency predecessor has **phase-spec ≠ `Done`** in the parent inventory → BLOCKED (never release grilling for an unmet phase)

### `run-cdd-charter · sync`

- **Do**: Run the charter sync variant of the parameterized writer — the phase registration as a sync of the parent charter (issue inventory / phase inventory / version bump + change history), then flow back to `phase-registered?` for the re-judge — the landed registry entry routes the re-entry, not a re-import. Registration reflow — not the terminal charter write (`run-cdd-charter` is)
- **Read**: the parent charter
- **Exit**: Sync landed → `phase-registered?`
- **Fail**: charter sync inconsistent → BLOCKED (charter-sync-failed)

### `run-grilling-session`

- **Do**: State the alternatives before the frontier — two or three candidate approaches, each with the reason it dies (`alternatives-before-design`). Then import `/mattpocock-skills:grilling`（pi：/skill:grilling）, scoped by mode: `new-program` → scope-level grilling (each candidate phase's scope / dependencies / acceptance / issue ownership, one grilling pass); `phase-within-program` → enumerate-then-grill: enumerate the requirements registered for the phase in the parent charter item by item (each requirement's status — `[Pending]` / Done / dropped), restate the full list to the user as the opening of the grilling frontier, and enter the frontier in that same round — any doubt about the list is the frontier's first question. **The grilling is the imported skill — a one-shot questionnaire never stands in for it, and what the user answers in one lands as an input to the grilling, never as its conclusion.** It lands the grilling outcome; the size judgment (`size?`) routes on it. Register-before-grill is guaranteed by the `phase-registered?` gate.
- **Read**: landed grilling outcome + the `mode?` ownership verdict + gate verdict
- **Exit**: Grilling outcome landed → the size judgment
- **Fail**: Grilling an unregistered phase → register-gate violation (BLOCKED upstream at `phase-registered?`)

### `size?`

- **Do**: Judge SIZE only — `mode?` has already fixed the shape family, so size no longer decides between standalone-spec and phase-spec: on the `new-program` path — does the program fit one freestanding spec (`standalone-spec` → one unregistered standalone spec) or become a multi-phase program (`multi` → a charter)? on the `phase-within-program` path — does this phase fit one phase spec (`fit` → phase-spec · `oversized` → a charter that syncs the sub-phase split into the parent)? Size moves the document's length and task split, never its belonging
- **Read**: grilling output + exploration context + the parent charter's scope (phase-within-program mode)
- **Exit**: `phase-within-program` path — `fit` → `run-cdd-spec` (phase-spec target) · `oversized` → `run-cdd-charter`; `new-program` path — `standalone-spec` → `run-cdd-spec` (standalone-spec target) · `multi` → `run-cdd-charter` (charter target). The `phase-within-program` path carries no `standalone-spec` exit
- **Fail**: A `phase-within-program` path resolving to a `standalone-spec` target → BLOCKED (shape contradicts ownership)

### `run-cdd-spec`

- **Do**: Import `/kairos:cdd-spec-writer`（pi：/skill:cdd-spec-writer） with the target parameter (standalone-spec / phase-spec — the two near-identical dispatch variants are ONE node). That program runs in this session and lands the document's front-matter identity — `slug:` on either target, plus `program:` (the parent charter's `slug:`) on the phase-spec target. The spec is self-checked by the same procedure that program imports — import `/kairos:cdd-docs-review`（pi：/skill:cdd-docs-review） and apply its self-check obligations. Every row the run registers follows one discipline — one line asserts, the record explains: the row carries the identity, the single-sentence conclusion, the status and the relation, and the phase and decision records carry the reasoning behind them
- **Read**: grilling output + exploration context
- **Exit**: Handoff executed → `handoff-next`
- **Fail**: Target skill missing → BLOCKED (install kairos — see the kairos README's installation table)

### `run-cdd-charter`

- **Do**: Import `/kairos:cdd-spec-writer`（pi：/skill:cdd-spec-writer） with the charter target; that program runs in this session and lands the document's front-matter `slug:` — a charter declares no `program:` (it is the program). The charter follows one discipline — one line asserts, the record explains: a phase row asserts the identity, the conclusion, the status and the relation, and its record explains what the phase was for and what proved it done; a decision row asserts the marker, the decision, the ruling and the status, and its record explains why
- **Read**: grilling output + parent charter (oversized phase-within-program case)
- **Exit**: Handoff executed → `handoff-phase-design`
- **Fail**: Target skill missing → BLOCKED (install kairos — see the kairos README's installation table)

### `handoff-next`

- **Do**: Hand off following the engine's `next:` face — this skill adds no design-domain continuation of it
- **Read**: the spec as it landed — committed on the tracked arm, on disk as the fact on the untracked arm
- **Exit**: Handoff executed → flow ends for this skill
- **Fail**: Target missing → BLOCKED (install kairos — see the kairos README's installation table)

### `handoff-phase-design`

- **Do**: Hand off — to `/compact` or the next phase's design session (`kairos:cdd-design` [Px program]), summarizing the charter as it landed — committed on the tracked arm, on disk as the fact on the untracked arm
- **Read**: the charter as it landed (committed on the tracked arm, on disk as the fact on the untracked arm) + the run's next phase context
- **Exit**: Handoff executed → flow ends for this skill
- **Fail**: Target missing → BLOCKED (install kairos — see the kairos README's installation table)

## Invariants

| # | Invariant |
|---|---|
| I1 | **Design first** — this flow's only artefact is a verdict; the write boundary is the one stated in the `Write boundary` discipline under `## Disciplines`, and this row adds nothing to it. Zero implementation dispatch — no code commits, no implement dispatch; the flow ends in the spec-writer flows, never in implementation |

## Failure Modes

| failure | behavior | reason |
|---|---|---|
| Ledger exists but unreadable | BLOCKED (`charter-ledger-unreadable`) — a registered charter's scope / registration rows could not be read: name the path that could not be read and stop | An unreadable ledger would otherwise be reported as `none`, which is the verdict "no registered program owns this" |
| Grilling plugin missing | BLOCKED (install mattpocock-skills — see the kairos README's installation table) | Block policy: no degradation |
| Phase inventory missing / unparseable | BLOCKED (charter-sync-failed) — re-run the charter sync | Registration gate cannot run |
| Registering with predecessor phase-spec ≠ Done | BLOCKED (serial-phase) | Never release grilling for an unmet phase |
| A `phase-within-program` path producing a `standalone-spec` | BLOCKED (stop before the write, re-judge the ownership) | Shape contradicts ownership |
| Charter sync inconsistent | BLOCKED (charter-sync-failed) | Refuse to register an inconsistent phase |

## Disciplines

### Invocation discipline

- **Applies to**: `explore-context` · `mode?` · `phase-registered?` · `run-grilling-session` · `size?` · `run-cdd-spec` · `run-cdd-charter` · `handoff-next` · `handoff-phase-design`
- **Rule**: Launch every invocation in the background, await its completion notification without polling, then read the whole output once before anything else touches that file — a later query rereads what the flow already holds and is never the first read. A round that takes the tree is dispatched like any other: left in the foreground it is killed, not slow, and the in-flight record it leaves behind blocks the next dispatch. That refusal names who blocks, so the reader judges liveness at that line and never by re-running the command: a live holder is identified there, a holder that is gone prints no identity instead, and an unreadable record names its own damage. Every shape that is not a live holder carries the `--cutover` step that takes it over, and a live holder is refused whatever the flag says. The read commands (`inspect board` · `base` · `schema` · `inspect check`) and the previews take no lock and write no record, so the only thing they cost in the foreground is their own running time.
- **Reason**: A filtered first read is what a step that never ran looks like when it wants to look decided — whatever lines survived will still answer something.
- **Authority**: words:CDD_BLOCKED:

### Dispatch boundary

- **Applies to**: `explore-context` · `mode?` · `phase-registered?` · `run-grilling-session` · `size?` · `run-cdd-spec` · `run-cdd-charter` · `handoff-next` · `handoff-phase-design`
- **Rule**: Carry every verification and build invocation to completion inside the turn that launched it — a dispatched child never ends its own turn to await a background task it started, and the launching side certifies success by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0. That contract is booked by line, not by process: a round this flow dispatches lands one row on the ledger its line belongs to, and a row is read by its `end.cause`, never by an exit code, because a row exists only where occupancy returned `ran` — the killed attempt books no row, so a missing row is a kill and never a counter-example to booking.
- **Reason**: A child that ends its turn to wait is terminated before the notification arrives, so the round dies half-finished while still looking successful.
- **Authority**: words:status:

### Failure face

- **Applies to**: `explore-context` · `mode?` · `phase-registered?` · `run-grilling-session` · `size?` · `run-cdd-spec` · `run-cdd-charter` · `handoff-next` · `handoff-phase-design`
- **Rule**: Keep this skill's own cross-node failure handling in the Failure Modes table as its single source, and let a node's `Fail` element state only that node's local behaviour; cross-skill shared failure rules live in their discipline family.
- **Reason**: Two homes for one failure give the same round two answers, and the one the reader finds is not the one that was maintained.
- **Authority**: failure-modes:self

### Position discipline

- **Applies to**: `explore-context` · `mode?` · `phase-registered?` · `run-grilling-session` · `size?` · `run-cdd-spec` · `run-cdd-charter` · `handoff-next` · `handoff-phase-design`
- **Rule**: No node's verdict is silent: the flow's position is the last node whose verdict was reported, and a node the flow passed without reporting is re-entered. Each node reports its verdict as one line, `[node] verdict: …`.
- **Reason**: A position read off the last reported verdict is the one fact the reader and the flow share, so a node that reported nothing leaves both unable to say where the flow stands.
- **Authority**: procedure:self

### Write boundary

- **Applies to**: `explore-context` · `mode?` · `phase-registered?` · `run-grilling-session` · `size?` · `run-cdd-spec` · `run-cdd-charter` · `handoff-next` · `handoff-phase-design`
- **Rule**: While this skill is loaded, the agent itself writes no file outside `run-cdd-spec` and `run-cdd-charter`, and runs no command that changes the working tree, the history or a remote. Three writes sit inside that boundary, each named by the object it touches: the writer flow's own commit on the tracked arm (`cdd-spec-writer`'s `commit-spec`, which the `Document commit discipline` discipline makes immediate there), `run-cdd-charter · sync`'s registration write of the parent charter, and the review / fix rounds the engine's `next:` face dispatches — those take the tree, and the engine's in-flight record guards them. The writer takes over when one of those two nodes imports `/kairos:cdd-spec-writer`, and it is the same agent, in this session; past that point the boundary holds only that nothing writes the tree outside the writer flow and the `next:` face. Every request is a requirement to analyse: a destructive verb in it (delete, migrate, replace, rewrite history) is content the grilling asks scope, dependencies, acceptance and rollback of, and it lands in the spec or charter as a risk and a precondition — a backup, an explicit confirmation — never as a step this session performs. An answer to any question this flow asks decides what is built, never who runs it: execution reaches the tree only through the plan and dev lanes.
- **Reason**: The boundary is a statement about this session's hand rather than about the flow's deliverables, so an admitted write is named by the object it touches instead of being left to a reader's judgement of scope.
- **Authority**: procedure:self

### Review convergence

- **Applies to**: `run-cdd-spec` · `run-cdd-charter`
- **Rule**: a review closes by its conclusion (APPROVED / CHANGES_REQUESTED / REVIEW_FIX); the loop advances by the engine's `next:` face, never by orchestrator guesswork. A mid-backfill or a user adjudication that lands governs over the suggestion (current world state wins). Fixes always dispatch via the fix round; the orchestrator must not edit in place as a substitute; on the tracked arm a fix commit opens a new review, and on the untracked arm the fixed bytes on disk open it at the next dispatch — never a re-run of a closed one. Two lanes, and no borrowing between them: a decision the human states lands on the page, because it exists nowhere else; a finding a review names lands in the sidecar and is applied by the fix round, because an in-place edit moves the document's digest off the version the review recorded, so the next dispatch is handed the same face again and the shortcut costs a round and changes nothing.
- **Reason**: A loop steered by anything other than the engine's `next:` face re-runs a round that already closed or skips one that was owed, and an in-place edit spends a round without advancing the document.
- **Authority**: words:status:

### Mid-flight backfill

- **Applies to**: `run-cdd-spec` · `run-cdd-charter`
- **Rule**: a user-raised backfill of charter/spec/plan docs surfaced while a dispatch is in flight lands through four ordered steps on the current call's return: (1) **land immediately** — hot context, no deferral; (2) **land on its own** — on the tracked arm commit it as a standalone change, never mixed with implementation commits, while on the untracked arm it lands on disk as the fact; (3) **pause the loop until clean** — on the tracked arm an uncommitted backfill trips the next review's entry gate (dirty → BLOCKED), while on the untracked arm the tree stays clean; (4) **audit in-band on resume** — the next review audits the backfill in-band; a backfill rewriting the current task's own plan/spec text routes through the orchestrator's plan write authority.
- **Reason**: A backfill deferred past the call that raised it loses the hot context, and one mixed into implementation commits makes the review judge bytes the backfill's own round never saw.
- **Authority**: words:status:

### Document commit discipline

- **Applies to**: `run-cdd-spec` · `run-cdd-charter`
- **Rule**: on the tracked arm (the document root is tracked in git) the authored document commits before the first review round and each fix round commits its own changes, so the loop closes on a committed state; on the untracked arm the authored document and each fix round land on disk as the fact, with no commit and the tree clean; do not wait for dev merge. On the tracked arm a fix round's terminal state is three facts together: the document changed by the number of rulings it declares, the working tree clean, and one commit — a round that never landed is not a round that found nothing to do. A git commit error reports and fails open: tracked arm only — on the untracked arm the document lands on disk and no commit runs; do not block user review.
- **Reason**: A document reviewed over uncommitted work is a document no review read, and a commit error that blocked the user would trade a local tooling failure for a stuck flow.
- **Authority**: words:doc:

### Round failure handling

- **Applies to**: `run-cdd-spec` · `run-cdd-charter`
- **Rule**: a completed round with no `next:` line that is neither BLOCKED nor TIMEOUT is HARD_ERROR — report the carried reason and re-run the same command to continue.
- **Reason**: A round that ended without a next line leaves no round to dispatch, so the carried reason is reported and the same command is re-run.
- **Authority**: words:status:
