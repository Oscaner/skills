---
name: cdd-design
description: Independent brainstorm orchestrator -- Node-anchored flow with digraph as single control-flow source of truth. Explores the request's design context, runs grilling, lands the decision record as the only writer of one, and hands the request to the parameterized document writer（/kairos:cdd-writing-docs） when a spec is owed. Callable standalone; invoke as kairos:cdd-design（pi：/skill:cdd-design）.
---

# Kairos CDD-Design

## Flow Digraph

```mermaid
flowchart TD
  A[explore-context] --> G[run-grilling-session]
  G --> Z2((BLOCKED: grilling plugin missing))
  G --> W[run-cdd-decision]
  W --> X{implement?}
  X -->|yes| S[run-cdd-spec]
  X -->|no| H[handoff-next]
  S --> H
```

## Node Definitions

### `explore-context`

- **Do**: Explore project context — the request's own material and the decision records already landed under `docs/kairos/decisions/`, so the grilling frontier opens knowing what is already settled
- **Read**: whatever the task needs — e.g. project files, docs, git log, and the decision records under `docs/kairos/decisions/`
- **Exit**: Exploration complete → `run-grilling-session`. The exit reports the next node and the decision records it found; a repository with no decision record at all reports an empty set rather than stopping
- **Fail**: A non-critical exploratory read that fails is reported and the node continues, because no fact this node reports gates the flow — that fail-open covers project files, docs and git log

### `run-grilling-session`

- **Do**: State the alternatives before the frontier — two or three candidate approaches, each with the reason it dies (`alternatives-before-design`). Then import `/mattpocock-skills:grilling`（pi：/skill:grilling）, one grilling pass over the design frontier: each approach's survival, the decisions it settles, and the trade-offs it refuses. **The grilling is the imported skill — a one-shot questionnaire never stands in for it, and what the user answers in one lands as an input to the grilling, never as its conclusion.** It lands the grilling outcome; `run-cdd-decision` writes the decision record from it
- **Read**: landed grilling outcome + the exploration context
- **Exit**: Grilling outcome landed → `run-cdd-decision`
- **Fail**: Grilling plugin missing → BLOCKED (install mattpocock-skills — see the kairos README's installation table)

### `run-cdd-decision`

- **Do**: Import `/kairos:cdd-writing-docs`（pi：/skill:cdd-writing-docs） with the `decision` target; that program runs in this session and lands the decision record under `docs/kairos/decisions/` — front-matter `slug:` plus the `supersedes` / `related` links — then books its whole-file digest with `cdd decision land <path>`. This node is the one entry that writes a decision record: every other flow that finds the direction must change comes back here to land a new record that `supersedes` the old one
- **Read**: grilling output + exploration context + the decision records already landed
- **Exit**: Decision record landed → `implement?`
- **Fail**: Target skill missing → BLOCKED (install kairos — see the kairos README's installation table)

### `implement?`

- **Do**: Judge whether a delivery spec is still owed for this request — `yes` when the direction needs a spec that states behavior and acceptance, `no` when the decision record alone settles it. The decision itself never swings this gate
- **Read**: the landed decision record + grilling outcome
- **Exit**: `yes` → `run-cdd-spec` (the spec the decision drives); `no` → `handoff-next`
- **Fail**: —

### `run-cdd-spec`

- **Do**: Import `/kairos:cdd-writing-docs`（pi：/skill:cdd-writing-docs） with the `spec` target; that program runs in this session and lands the document's front-matter identity — `slug:` and the `driven-by` decisions the spec is driven by. The spec is self-checked by the same procedure that program imports — import `/kairos:cdd-docs-review`（pi：/skill:cdd-docs-review） and apply its self-check obligations. Every row the run registers follows one discipline — one line asserts, the record explains: the row carries the identity, the single-sentence conclusion, the status and the relation, and the records carry the reasoning behind them
- **Read**: the landed decision record + grilling output + exploration context
- **Exit**: Handoff executed → `handoff-next`
- **Fail**: Target skill missing → BLOCKED (install kairos — see the kairos README's installation table)

### `handoff-next`

- **Do**: Hand off following the engine's `next:` face — this skill adds no design-domain continuation of it
- **Read**: the decision record and the spec as they landed — committed on the tracked arm, on disk as the fact on the untracked arm
- **Exit**: Handoff executed → flow ends for this skill
- **Fail**: Target missing → BLOCKED (install kairos — see the kairos README's installation table)

## Invariants

| # | Invariant |
|---|---|
| I1 | **Design first** — this flow's only artefact is a verdict; the write boundary is the one stated in the `Write boundary` discipline under `## Disciplines`, and this row adds nothing to it. Zero implementation dispatch — no code commits, no implement dispatch; the flow ends in the `cdd-writing-docs` flows, never in implementation |

## Failure Modes

| failure | behavior | reason |
|---|---|---|
| Grilling plugin missing | BLOCKED (install mattpocock-skills — see the kairos README's installation table) | Block policy: no degradation |

## Disciplines

### Invocation discipline

- **Applies to**: `explore-context` · `run-grilling-session` · `run-cdd-decision` · `implement?` · `run-cdd-spec` · `handoff-next`
- **Rule**: Launch every invocation in the background, await its completion notification without polling, then read the whole output once before anything else touches that file — a later query rereads what the flow already holds and is never the first read. A round that takes the tree is dispatched like any other: left in the foreground it is killed, not slow, and the in-flight record it leaves behind blocks the next dispatch. That refusal names who blocks, so the reader judges liveness at that line and never by re-running the command: a live holder is identified there, a holder that is gone prints no identity instead, and an unreadable record names its own damage. Every shape that is not a live holder carries the `--cutover` step that takes it over, and a live holder is refused whatever the flag says. The read commands (`spec board` · `plan board` · `decision board` · `spec check` · `plan check` · `decision check` · `plan base` · `spec schema` · `plan schema` · `decision schema`) and the previews take no lock and write no record, so the only thing they cost in the foreground is their own running time.
- **Reason**: A filtered first read is what a step that never ran looks like when it wants to look decided — whatever lines survived will still answer something.
- **Authority**: words:CDD_BLOCKED:

### Dispatch boundary

- **Applies to**: `explore-context` · `run-grilling-session` · `run-cdd-decision` · `implement?` · `run-cdd-spec` · `handoff-next`
- **Rule**: Carry every verification and build invocation to completion inside the turn that launched it — a dispatched child never ends its own turn to await a background task it started, and the launching side certifies success by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0. That contract is booked by line, not by process: a round this flow dispatches lands one row on the ledger its line belongs to, and a row is read by its `end.cause`, never by an exit code, because a row exists only where occupancy returned `ran` — the killed attempt books no row, so a missing row is a kill and never a counter-example to booking.
- **Reason**: A child that ends its turn to wait is terminated before the notification arrives, so the round dies half-finished while still looking successful.
- **Authority**: words:status:

### Failure face

- **Applies to**: `explore-context` · `run-grilling-session` · `run-cdd-decision` · `implement?` · `run-cdd-spec` · `handoff-next`
- **Rule**: Keep this skill's own cross-node failure handling in the Failure Modes table as its single source, and let a node's `Fail` element state only that node's local behaviour; cross-skill shared failure rules live in their discipline family.
- **Reason**: Two homes for one failure give the same round two answers, and the one the reader finds is not the one that was maintained.
- **Authority**: failure-modes:self

### Position discipline

- **Applies to**: `explore-context` · `run-grilling-session` · `run-cdd-decision` · `implement?` · `run-cdd-spec` · `handoff-next`
- **Rule**: No node's verdict is silent: the flow's position is the last node whose verdict was reported, and a node the flow passed without reporting is re-entered. Each node reports its verdict as one line, `[node] verdict: …`.
- **Reason**: A position read off the last reported verdict is the one fact the reader and the flow share, so a node that reported nothing leaves both unable to say where the flow stands.
- **Authority**: procedure:self

### Write boundary

- **Applies to**: `explore-context` · `run-grilling-session` · `run-cdd-decision` · `implement?` · `run-cdd-spec` · `handoff-next`
- **Rule**: While this skill is loaded, the agent itself writes no file outside `run-cdd-decision` and `run-cdd-spec`, and runs no command that changes the working tree, the history or a remote. Three writes sit inside that boundary, each named by the object it touches: the writer flow's own commit on the tracked arm (`cdd-writing-docs`'s `commit-document`, which the `Document commit discipline` discipline makes immediate there), the decision ledger write inside `run-cdd-decision` (`cdd decision land <path>`, which records the landed record's digest), and the review / fix rounds the engine's `next:` face dispatches — those take the tree, and the engine's in-flight record guards them. The writer takes over when one of those two nodes imports `/kairos:cdd-writing-docs`, and it is the same agent, in this session; past that point the boundary holds only that nothing writes the tree outside the writer flow and the `next:` face. Every request is a requirement to analyse: a destructive verb in it (delete, migrate, replace, rewrite history) is content the grilling asks scope, dependencies, acceptance and rollback of, and it lands in the spec or the decision record as a risk and a precondition — a backup, an explicit confirmation — never as a step this session performs. An answer to any question this flow asks decides what is built, never who runs it: execution reaches the tree only through the plan and dev lanes.
- **Reason**: The boundary is a statement about this session's hand rather than about the flow's deliverables, so an admitted write is named by the object it touches instead of being left to a reader's judgement of scope.
- **Authority**: procedure:self

### Review convergence

- **Applies to**: `run-cdd-spec`
- **Rule**: a review closes by its conclusion (APPROVED / CHANGES_REQUESTED / REVIEW_FIX); the loop advances by the engine's `next:` face, never by orchestrator guesswork. A mid-backfill or a user adjudication that lands governs over the suggestion (current world state wins). Fixes always dispatch via the fix round; the orchestrator must not edit in place as a substitute; on the tracked arm a fix commit opens a new review, and on the untracked arm the fixed bytes on disk open it at the next dispatch — never a re-run of a closed one. Two lanes, and no borrowing between them: a decision the human states lands on the page, because it exists nowhere else; a finding a review names lands in the sidecar and is applied by the fix round, because an in-place edit moves the document's digest off the version the review recorded, so the next dispatch is handed the same face again and the shortcut costs a round and changes nothing.
- **Reason**: A loop steered by anything other than the engine's `next:` face re-runs a round that already closed or skips one that was owed, and an in-place edit spends a round without advancing the document.
- **Authority**: words:status:

### Mid-flight backfill

- **Applies to**: `run-cdd-spec`
- **Rule**: a user-raised backfill of decision/spec/plan docs surfaced while a dispatch is in flight lands through four ordered steps on the current call's return: (1) **land immediately** — hot context, no deferral; (2) **land on its own** — on the tracked arm commit it as a standalone change, never mixed with implementation commits, while on the untracked arm it lands on disk as the fact; (3) **pause the loop until clean** — on the tracked arm an uncommitted backfill trips the next review's entry gate (dirty → BLOCKED), while on the untracked arm the tree stays clean; (4) **audit in-band on resume** — the next review audits the backfill in-band; a backfill rewriting the current task's own plan/spec text routes through the orchestrator's plan write authority.
- **Reason**: A backfill deferred past the call that raised it loses the hot context, and one mixed into implementation commits makes the review judge bytes the backfill's own round never saw.
- **Authority**: words:status:

### Document commit discipline

- **Applies to**: `run-cdd-spec`
- **Rule**: on the tracked arm (the document root is tracked in git) the authored document commits before the first review round and each fix round commits its own changes, so the loop closes on a committed state; on the untracked arm the authored document and each fix round land on disk as the fact, with no commit and the tree clean; do not wait for dev merge. On the tracked arm a fix round's terminal state is three facts together: the document changed by the number of rulings it declares, the working tree clean, and one commit — a round that never landed is not a round that found nothing to do. A git commit error reports and fails open: tracked arm only — on the untracked arm the document lands on disk and no commit runs; do not block user review.
- **Reason**: A document reviewed over uncommitted work is a document no review read, and a commit error that blocked the user would trade a local tooling failure for a stuck flow.
- **Authority**: words:doc:

### Round failure handling

- **Applies to**: `run-cdd-spec`
- **Rule**: a completed round with no `next:` line that is neither BLOCKED nor TIMEOUT is HARD_ERROR — report the carried reason and re-run the same command to continue.
- **Reason**: A round that ended without a next line leaves no round to dispatch, so the carried reason is reported and the same command is re-run.
- **Authority**: words:status:
