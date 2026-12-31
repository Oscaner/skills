---
name: cdd-close
description: Independent cdd-close orchestrator -- Node-anchored flow with digraph as single control-flow source of truth. Lands the closeout backfill first -- the shipped-state spec, its own version row and change history -- so a merge decision ships the closeout with the branch. Then owns its Git finish menu (merge / PR / keep / discard), gates on the landed finish outcome, and closes related issues. Layers personal rules (no worktrees / conventional commits / typed-discard). Callable standalone; invoke as kairos:cdd-close（pi：/skill:cdd-close）.
---

# Kairos CDD-Close

## Flow Digraph

```mermaid
flowchart TD
  A[run-cdd-close-session] --> B[closeout-backfill]
  B -->|closeout written| D{doc-tracked?}
  B -->|no closeout written| F{finish?}
  D -->|tracked| E[commit-closeout]
  D -->|untracked| F{finish?}
  E --> F
  F -->|decided| C[close-issues]
  F -->|menu exhausted| Z2((BLOCKED: menu exhausted))
  C --> K((APPROVED))
```

## Node Definitions

### `run-cdd-close-session`

- **Do**: Own the PRE-finish prerequisites here — verify the tests green, then read the base branch — as this node's own first steps, not a flow to follow elsewhere. The finish menu itself runs at `finish?` — AFTER the closeout backfill has landed, so the closeout state is part of whatever the menu ships.
- **Read**: the tests' result + the base branch (`.kairos/cdd/<slug>/base.json`, or inferred per the cdd-dev base resolution)
- **Exit**: prerequisites passed → `closeout-backfill`
- **Fail**: tests red → BLOCKED (fix tests)

### `closeout-backfill`

- **Do**: Write the closeout before any finish decision — the shipped-state spec: its own version row plus its `## Change history` row. When no spec document exists on disk — the document root emptied before this dispatch — the backfill is skipped: nothing is written and the flow continues to `finish?` directly, so only the finish decision and `close-issues` land. On the written path this node only writes, and how the written bytes are recorded belongs to `doc-tracked?`. A failure at this node stops before the menu, never runs the finish over an unwritten closeout. A direction discovered here that must change is not written into the closeout: return to `/kairos:cdd-design`（pi：/skill:cdd-design） to land a new decision record that `supersedes` the old one, then come back
- **Read**: whether a spec document exists on disk + that spec's own version row and `issues:` line + the issue scope the dispatch carried in + `git status`
- **Exit**: closeout written → `doc-tracked?`; no spec document exists on disk → `finish?`
- **Fail**: dirty tree / write error → stop + report (do not enter the finish menu with an unwritten closeout while a spec document exists on disk)

### `doc-tracked?`

- **Do**: Determine whether the document root is tracked in git with one check over the whole root — `git ls-files -- docs/kairos/`: non-empty output ⇒ `tracked`; empty output ⇒ `untracked`. This node is reached only when `closeout-backfill` wrote a document, so the question is the root's index membership asked once for the repository — never per file and never an ignore check — and that one answer places the written closeout.
- **Read**: the document root `docs/kairos/` (one answer per repository)
- **Exit**: index entries exist → `tracked` ⇒ `commit-closeout`; none exist → `untracked` ⇒ `finish?`, leaving the written closeout on disk as the fact with no commit
- **Fail**: the check command cannot run (git unavailable) → report and take the `untracked` arm (fail-open, never block the user's flow)

### `commit-closeout`

- **Do**: Entered only on the written path — an emptied document root skips this node with the rest of the recording. `git add` the document `closeout-backfill` wrote + one conventional `docs(kairos)` commit; this node writes nothing, every closeout edit already sits on disk, and the single answer from the document root covers the whole written set (the spec).
- **Read**: the written closeout document path (the spec)
- **Exit**: Commit complete → `finish?`
- **Fail**: Git commit failure → report and stop before `finish?` (never carry an uncommitted closeout into the finish menu)

### `finish?`

- **Do**: Run the finish menu and gate the landed outcome — the orchestration semantic gate, a human decision surface: the decision landed (merged / PR / kept / discarded) routes `close-issues`; an unrecognized outcome that exhausted the menu routes the BLOCKED terminal. The strict typed-discard gate: the literal `discard` only (case-sensitive, no leading/trailing whitespace); any other input falls back to the menu without resetting its presentation counter — 3 attempts max → BLOCKED (menu exhausted). This gate is not next-driven — the human decision is the terminal authority, and the flow ends here: no review self-loop, no engine route to consume. The menu follows the closeout backfill, and each of its four options carries its own action:
  - **merge** — merge the branch into base locally, run the tests on the merged result, and delete the branch only once they pass
  - **PR** — push the branch and open the pull request; author its body by importing `/mattpocock-skills:pr`（pi：/skill:pr） and following that template — `## Summary` · `## Evidence` · `## Merge Danger`, whose door in this repository is real (`feat → develop` a two-way door, `develop → main` a one-way one). What this option does when that plugin is missing lives in the Failure Modes table's row for it — cross-node failure handling has one home; PR not selected leaves the whole close-out untouched by that reference
  - **keep** — change nothing; the branch is left as it stands and the user finishes it
  - **discard** — offered only on the user's explicit request
- **Read**: the landed finish decision
- **Exit**: decided → `close-issues`; menu exhausted → the BLOCKED terminal (menu exhausted)
- **Fail**: no decision obtainable → BLOCKED (menu exhausted, flow terminates)

### `close-issues`

- **Do**: Close the issues that shipped with the finished work — for each `#NNN` in the finished work's scope, `gh issue close NNN` with the shipped state. The scope is the issue range the dispatch carried in plus the spec's own `issues:` front-matter line when a spec is still readable; once the document root has been emptied, the dispatch-carried range is the scope
- **Read**: the finished work's issue scope — the range the dispatch carried in, and the spec's own `issues:` front-matter line when one is still readable — plus the finished branch
- **Exit**: Issues closed → the APPROVED terminal
- **Fail**: `gh` unavailable → report + fail-open (do not block the finish)

## Disciplines

### Invocation discipline

- **Applies to**: `run-cdd-close-session` · `closeout-backfill` · `doc-tracked?` · `commit-closeout` · `finish?` · `close-issues`
- **Rule**: Launch every invocation in the background, await its completion notification without polling, then read the whole output once before anything else touches that file — a later query rereads what the flow already holds and is never the first read. A round that takes the tree is dispatched like any other: left in the foreground it is killed, not slow, and the in-flight record it leaves behind blocks the next dispatch. That refusal names who blocks, so the reader judges liveness at that line and never by re-running the command: a live holder is identified there, a holder that is gone prints no identity instead, and an unreadable record names its own damage. Every shape that is not a live holder carries the `--cutover` step that takes it over, and a live holder is refused whatever the flag says. The read commands (`spec board` · `plan board` · `decision board` · `spec check` · `plan check` · `decision check` · `plan base` · `spec schema` · `plan schema` · `decision schema`) and the previews take no lock and write no record, so the only thing they cost in the foreground is their own running time.
- **Reason**: A filtered first read is what a step that never ran looks like when it wants to look decided — whatever lines survived will still answer something.
- **Authority**: words:CDD_BLOCKED:

### Dispatch boundary

- **Applies to**: `run-cdd-close-session` · `closeout-backfill` · `doc-tracked?` · `commit-closeout` · `finish?` · `close-issues`
- **Rule**: Carry every verification and build invocation to completion inside the turn that launched it — a dispatched child never ends its own turn to await a background task it started, and the launching side certifies success by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0. That contract is booked by line, not by process: a round this flow dispatches lands one row on the ledger its line belongs to, and a row is read by its `end.cause`, never by an exit code, because a row exists only where occupancy returned `ran` — the killed attempt books no row, so a missing row is a kill and never a counter-example to booking.
- **Reason**: A child that ends its turn to wait is terminated before the notification arrives, so the round dies half-finished while still looking successful.
- **Authority**: words:status:

### Finish is the terminal gate

- **Applies to**: `finish?`
- **Rule**: Treat the finish decision as a human-decision surface — the flow ends at the gate and its terminal, with no review self-loop, and a blocked round carries its reason on stderr and is consumed by no pipeline instruction.
- **Reason**: The human decision is the terminal authority, so a flow that keeps a step open after the answer landed only asks the same question again.
- **Authority**: human-gate

### Failure face

- **Applies to**: `run-cdd-close-session` · `closeout-backfill` · `doc-tracked?` · `commit-closeout` · `finish?` · `close-issues`
- **Rule**: Keep this skill's own cross-node failure handling in the Failure Modes table as its single source, and let a node's `Fail` element state only that node's local behaviour; cross-skill shared failure rules live in their discipline family.
- **Reason**: Two homes for one failure give the same round two answers, and the one the reader finds is not the one that was maintained.
- **Authority**: failure-modes:self

## Invariants

| # | Invariant |
|---|---|
| I1 | **No Worktrees** — work finishes in a normal repository, never in a worktree; worktree state is a pre-development violation (not cdd-close's scope), so the menu carries one form |
| I2 | **Conventional Commits + No Attribution** — merge commit / PR title follows conventional commits; no trailers / footers / inline attribution |
| I4 | **Closeout before finish** — the closeout backfill is on disk before the finish menu runs: the spec's own version row + change-history row. On the tracked arm (the document root is tracked in git) one conventional `docs(kairos)` commit carries the written closeout and the tree is clean before the menu; on the untracked arm the closeout on disk is the fact and the tree is already clean — the finish decision never ships an un-backfilled branch; when no spec document exists on disk (the emptied document root) the backfill is skipped, neither arm's recording runs, and only the finish decision and `close-issues` land |

## Failure Modes

| failure | behavior | reason |
|---|---|---|
| Merge conflict / push rejected / PR open failure | implicit fail-open (stop + report; branch and base retained; user recovers then re-runs cdd-close) | Do not auto-resolve |
| `mattpocock-skills` missing while the menu selected PR | report the readable missing the reference names, open the PR with a plainly authored body, and keep `close-issues` reachable | The reference owns the body's shape, never this merge's value |
| Closeout backfill or its commit fails (dirty tree / write error / git error) | stop + report + fail-open | Do not enter the finish menu with the closeout unwritten, or uncommitted on the tracked arm (the untracked arm leaves it on disk as the fact); an emptied document root has no closeout to write and reaches the menu directly |
