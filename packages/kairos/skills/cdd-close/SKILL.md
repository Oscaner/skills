---
name: cdd-close
description: Independent cdd-close orchestrator -- Node-anchored flow with digraph as single control-flow source of truth. Owns its Git finish menu (merge / PR / keep / discard) and gates on the landed finish outcome, then closes related issues. Layers personal rules (no worktrees / conventional commits / typed-discard). Callable standalone; invoke as kairos:cdd-close（pi：/skill:cdd-close）.
---

# Kairos CDD-Close

Development branch close-out: the closeout backfill — the shipped-state docs — lands and commits FIRST, in whichever of its two branches this branch carries (a registered phase row: the closeout version rows and the parent overall's Phase inventory → Done; a standalone single-spec with no phase row: only the spec's own version row and `## Change history`); then this skill's own finish menu decides merge / PR / keep / discard, the finish gate routes the outcome, then related issues are closed — a human-decision surface, not next-driven, with no review self-loop. The backfill-before-finish ordering keeps the finish menu from running over an un-backfilled branch, so a merge decision ships the closeout with the branch.

**Invocation discipline** — every command runs as a background dispatch: launch it in the background and await the completion notification — never poll — then read the whole output once, before any other command touches that file; a query afterwards is a reread of what this flow already holds, and the query may never be the first read — a filtered first read is the shape a step that never ran takes when it wants to look decided, because whatever lines survived will still answer something. The cost belongs to the dispatch rows, not to every command: of the engine's commands only the three whose `CommandScope` is `dispatch` — `implement` · `review` · `fix` (`surface/commands/declare.ts#CLI_COMMANDS`) — occupy the in-flight record, so a dispatch-scope command is killed, not slow, when it runs in the foreground, and the abort leaves behind an in-flight record that blocks the next dispatch; this flow dispatches no such round — what it runs is git, `gh` and the tests, and the read commands (`board` · `base` · `schema`) with the previews take no lock at all. **Dispatch boundary** — the obligation runs both ways: a dispatched child carries every verification / build command to completion inside its own turn, never ending that turn to await a background task it launched itself — ending the turn terminates the child, so the awaited notification never arrives and the round dies half-finished while still looking successful; the launching side certifies success by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0. **Finish is the terminal gate** — the finish decision is a human-decision surface: it ends the flow at the gate + terminal (no review self-loop); a blocked round carries its reason on stderr with no `next:` line consumed here. **Failure face** — cross-node failure handling lives in the Failure Modes table below (the single source); node `Fail` entries keep only local behavior.

## Flow Digraph

```mermaid
flowchart TD
  A[run-cdd-close-session] --> B[closeout-backfill]
  B --> F{finish?}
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

- **Do**: Land the closeout before any finish decision — the shipped-state docs, one commit, with the branch shape picked explicitly from what the branch actually carries. **With a phase row** (the work completes a registered phase) ⇒ close the closeout version rows (plan / spec / overall version bumps · the parent-overall Phase inventory cells → Done · the acceptance delivery record · the change-history rows). **Without a phase row** (a standalone single-spec) ⇒ close only the spec's own version row plus its `## Change history` row, and touch no overall's Phase inventory. Either branch commits as its own conventional `docs(kairos)` commit and leaves the tree clean. The finish menu then ships the branch with the closeout in it; a failure at this node stops before the menu, never runs the finish over an uncommitted closeout
- **Read**: whichever branch applies — with a phase row: the phase's plan / spec / overall version rows + the parent-overall Phase inventory; without one: the standalone spec's own version row + its `issues:` line — plus `git status`
- **Exit**: closeout committed + tree clean → `finish?`
- **Fail**: dirty tree / write error → stop + report (do not enter the finish menu with an uncommitted closeout)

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

- **Do**: Close the issues that shipped with the finished work — for each `#NNN` in the finished work's scope, `gh issue close NNN` with the shipped state. The scope read follows the same two branches the closeout took: a registered phase reads the parent overall's item row for the phase, a standalone single-spec reads its own `issues:` line
- **Read**: the finished work's Issue inventory — a registered phase: the parent overall's item row for that phase + the spec's Issue inventory; a standalone single-spec: the spec's own `issues:` front-matter line — plus the finished branch
- **Exit**: Issues closed → the APPROVED terminal
- **Fail**: `gh` unavailable → report + fail-open (do not block the finish)

## Invariants

| # | Invariant |
|---|---|
| I1 | **No Worktrees** — work finishes in a normal repository, never in a worktree; worktree state is a pre-development violation (not cdd-close's scope), so the menu carries one form |
| I2 | **Conventional Commits + No Attribution** — merge commit / PR title follows conventional commits; no trailers / footers / inline attribution |
| I3 | **Finish is the terminal gate** — the finish decision is a human-decision surface: it ends the flow at the gate + terminal (no review self-loop); a blocked round carries its reason on stderr, with no `next:` line consumed here |
| I4 | **Closeout before finish** — the closeout backfill lands before the finish menu runs, in full for whichever branch shape the work carries: with a phase row, the closeout version rows + Phase inventory → Done; without one (a standalone single-spec), only the spec's own version row + change-history row and no Phase inventory touched. Committed, tree clean, before the menu — the finish decision never ships an un-backfilled branch |

## Failure Modes

| failure | behavior | reason |
|---|---|---|
| Tests red before merge | BLOCKED (fix tests) | Do not merge/PR a red branch |
| Menu unrecognized input reaches the 3-attempt limit | BLOCKED (menu exhausted) | Cannot obtain user decision |
| Merge conflict / push rejected / PR open failure | implicit fail-open (stop + report; branch and base retained; user recovers then re-runs cdd-close) | Do not auto-resolve |
| `mattpocock-skills` missing while the menu selected PR | report the readable missing the reference names, open the PR with a plainly authored body, and keep `close-issues` reachable | The reference owns the body's shape, never this merge's value |
| Closeout backfill fails (dirty tree / write error) | stop + report + fail-open | Do not enter the finish menu with an uncommitted closeout |
