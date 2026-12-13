---
name: cdd-spec-writer
description: Independent spec-writer -- Node-anchored flow with digraph as single control-flow source of truth. Lands the design decisions in this session, then authors the target spec (single-spec / phase-spec / charter — one parameterized flow), commits it before the review-fix loop, and runs the loop following the engine's next face — the engine's next directive carries the pipeline continuation. Callable standalone; invoke as kairos:cdd-spec-writer（pi：/skill:cdd-spec-writer）.
---

# Kairos CDD-Spec-Writer

Writes the target spec from the design decisions the session lands — single-spec / phase-spec / charter under one parameterized flow (the schema target + scope gates + authoring differ by variant; the review-fix rhythm and the Invariants are the single shared skeleton) — commits it before reviewing under the cdd spec contract; on closure the engine's `next:` face carries the pipeline continuation.

**Invocation discipline** — every engine command runs as a background dispatch: launch it in the background and await the completion notification — never poll — then read the whole output once, before any other command touches that file; a query on the same file afterwards reads what is already there, and the query may never be the first read — a first read that filters is precisely how a round nobody ran passes for finished, because what remains always reads like a conclusion. Foreground is not a slower way to do the same thing: among the engine's commands only the three that take the tree — `implement` · `review` · `fix` — occupy the in-flight record, and so one of those three is killed, not slow, when it runs in the foreground, with the abort leaving an in-flight record that blocks the next dispatch; the read commands (`board` · `base` · `schema` · `check`) and the previews take no lock and write no record. **Dispatch boundary** — the obligation runs both ways: a dispatched child carries every verification / build command to completion inside its own turn, never ending that turn to await a background task it launched itself — ending the turn terminates the child, so the awaited notification never arrives and the round dies half-finished while still looking successful; the launching side certifies success by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0. This flow books on the `document ledger` alone — no wave line, no branch line — and each row is read by its `end.cause`, never by an exit code, since a row exists only where occupancy returned `ran`; the killed attempt books no row, so a row's absence is a kill and not an argument against booking. **Round rhythm** — one review pass per dispatch; a fix round re-enters the review while the route is not done; commit the authored spec before the first review round; ensure the working tree is clean before entering review (dirty → BLOCKED; the orchestrator writes no tree during dispatch). **Approval gate** — before the first NEXT-LOOP dispatch, submit the authored spec together with the request it would make to the author and stop; dispatch only after an explicit approval, and a dispatch without one is a violation — the submitted line declares its authorship plainly: `this document was written by the orchestrator in this session`. Three things that sentence must leave with the author, in this order: the approval is the author's, since the author is the only party in this flow who can give one; it authorizes ONE round — the round the engine's `next:` names, never the spec's finished state and never a general "continue", because an approval buys one dispatch and not a finished document; and that round is nominated by the engine, so point the author at `cdd board --spec <path>` and take the `next:` value it prints, rather than typing the dispatch yourself — the board is where that value is produced, and prose that spells the command hands the fact "which round is next" a second home. The self-check above is not a source of permission: it is a pre-commit read of the spec inside this flow, it writes the spec, it carries no findings and reports no status, so no dispatch is ever authorized by it. Nor is an empty answer a licence — when the printed `next:` value names no round that can be dispatched, there is no round to authorize, and this gate asks the author to approve nothing. **Write authority** — the two lanes are one split, and neither borrows the other. The author writes the document; the fix round writes the dispositions. Authoring the spec stays the orchestrator's — it is written in this session, never handed to a subagent that holds only a brief, because the ruling's reasons live in the session while the brief is not part of the document, so a paraphrase that drifts has no reader who could see it; and the author never takes the fix round's half either — a finding is answered in the sidecar and applied by a dispatched fix round, never edited in place as a substitute. A dispatched implement or fix round holds no part of the spec: its write surface is the code and the tests it writes in place, the spec's content face is read-only to it, a finding that needs a document edit leaves that round as `needs-document-edit` for the orchestrator to batch onto the spec's own line, and its structure face (the generated section skeleton) stays as generated — the orchestrator alone reshapes it. That split has a reason, and it is one sentence: an in-place edit moves the spec's digest off the version the review recorded, so the engine answers `doc-drift` and hands the same face back — the chain in full lives in `cdd-design`'s Review Convergence invariant. **Failure face** — cross-node failure handling lives in the Failure Modes table below (the single source); node `Fail` entries keep only local behavior.

## Flow Digraph

```mermaid
flowchart TD
  A[author-spec] --> S[run-cdd-docs-review-session]
  S --> C[commit-spec]
  C --> L[NEXT-LOOP]
  L -->|until next is terminal| L
  L -->|no next| Z2((BLOCKED))
```

## Node Definitions

### `author-spec`

- **Do**: Write the target spec document from the design decisions landed in this session — `charter` lands in `docs/kairos/charters/`, `phase-spec` and `single-spec` in `docs/kairos/specs/` — generate the canonical skeleton first for the target type (`npx -y @oscaner-skills/cdd-engine@latest schema get <charter|phase-spec|single-spec> --output skeleton <target path>`) and fill its slots in place; the structure stays as generated. The landed document carries its identity in the front-matter `slug:` key (the engine keys the workspace and the board on it, never on the file name); a **phase-spec** additionally carries `program:` — the parent charter's `slug:`, the phase's attribution to its program. Per the target variant:
  - **single-spec** — the free-form spec form; the docs-lane doc-contract gate asserts the version-lineage on every reviewed spec
  - **phase-spec** — the phase scope is an increment only: when the phase scope changed vs the parent charter, sync the parent charter (Issue/Phase inventory + version bump + change history) BEFORE writing (the sync ordering across those tables; the sync is the registration gate, never a silent skip)
  - **charter** — the phase registration for a new phase is the parent's own table sync (see run-cdd-design's `run-cdd-charter · sync`)

  The target (single-spec / phase-spec / charter) is the session parameter: it selects the schema target, the scope gates and the handoff of the flow.

  Before writing the acceptance, name where this phase is tested: prefer a seam that already exists, take the highest one able to reach the behaviour, and keep the seam set as small as it goes — the user confirms those seams through the existing approval gate, never a second confirmation round, and an acceptance line points at its seam.

  Registered disciplines bind while filling: `facets-before-filling` · `one-todo-per-sentence` · `count-is-not-identity`.

  Every row the run lands follows one discipline — one line asserts, the record explains: the row carries the identity, the single-sentence conclusion, the status and the relation, and the phase and decision records carry the reasoning behind them.

  In a phase-spec or a charter document, every section that defines a product — one table per tier of one board — gives that table one row family per row, the data columns that board declares, and, stated in the table's header or in a sentence of that section, each column's class: `measurement`, `identity` or `narrative`; each cell states what this row family prints in this column at this tier, and a tier that prints none says so; a `measurement` cell writes its unit, one of `runs`, `segments`, `counts` and `set members`, an `identity` column's unit `identities` comes from the class declaration and is never written into a cell, and a `narrative` column carries no unit; and every row states its position in a row-level note — its predecessor and successor, with `(first)` and `(last)` on the endpoints, or one total-order sentence covering both endpoints.

  A summary the document carries — a conclusion cell, a criteria list, a one-line verdict — points at the clause or the document that owns the criterion — by its number or by its path — and never restates it.

  State the condition, never a snapshot of today's tree — three claim shapes, one line each:

  **One fact, one statement.** When two sections need the same fact, one of them states it and the other points at that statement — a restatement is a second copy that only one of the two will get updated, and the gap is then found one round at a time.
  - **pin** — one fact points to one place: a behavior claim cites a colocated pin, a closed set reports its declaration site plus a member table read from that site, and a precondition names the accessor instead of restating its internals; a module-level symbol is written `<path>#<SYMBOL>`, a class member `<path>#<Class>#<member>`, and a line coordinate is not a pin
  - **count** — a count carries no mechanical face — no census registry exists and no gate compares the value; a bare integer plus a count unit in prose is the writing convention, not a refusal — while an arithmetic over live counts still is; naming the guard that maintains the value is the reason for the reference, not its form
  - **narrative** — a present-tense description of the tree as it stands belongs to neither document: what belongs to the plan is the work item (`- Modify: <path>`); the condition that must hold belongs to the spec, so restate such a description as that condition; and a coordinate is neither — never the substitute for a work item and never an assertion, so a plan may carry one as a sight line while in a spec its occurrence is a writing observation a docs-fix round deletes
- **Read**: the design decisions landed in this session + the target's structural contract (phase-spec/charter variants also read the parent charter)
- **Exit**: File written → `run-cdd-docs-review-session`
- **Fail**: The landed design decisions unusable or write error → BLOCKED (missing design input)

### `run-cdd-docs-review-session`

- **Do**: Import `/kairos:cdd-docs-review`（pi：/skill:cdd-docs-review） and run its author-side self-check mode over the just-written spec before committing; it lands the self-check verdict. This variant's supplement holds what the procedure leaves to the flow — the five checks, substance first: (1) **capture** — every design decision the session landed is in the spec, every ruling recorded; (2) **sufficiency** — could the downstream plan author act without guessing? Name each place where a wrong guess would change what gets built; (3) **consistency** — doc-type / naming / cross-references agree; (4) **failure modes** — the design addresses the failure modes and edge conditions it implies; (5) **proportion** — the spec carries decisions, not a transcript of the work. Then the mechanical tail: zero leftover `:::fill` markers and zero unfilled `<>` skeleton fields — the check is about unreplaced skeleton slots, never about a placeholder inside prose. Issues found are fixed inline on the same file; this is a pre-commit self-check inside this flow, not a review round (no `next:` dispatch, no findings carrier).
- **Read**: nothing before the import
- **Exit**: verdict landed → `commit-spec`
- **Fail**: Target skill missing → BLOCKED (install kairos — see the kairos README's installation table); an unresolvable defect needing design input → BLOCKED (missing design input)

### `commit-spec`

- **Do**: `git add` the spec + conventional commit.
- **Read**: The committed spec file path
- **Exit**: Commit complete → `NEXT-LOOP`
- **Fail**: Git error → report + fail-open (do not block user spec review)

### `NEXT-LOOP`

- **Do**: Run the review-fix rhythm for the authored spec — one review pass per dispatch. Dispatch the review round on the current ref, `--type` naming the session target's own word — `npx -y @oscaner-skills/cdd-engine@latest review --type <single-spec|phase-spec|charter> --spec <path>` (a fixed word would have this skill author one kind and review another); every later hop follows the engine's `next:` face. Fixes dispatch via the fix round — never an in-place edit as a substitute; a BLOCKED/TIMEOUT round's carried reason is reported, never overridden.
- **Read**: the full stdout — the review conclusion, the findings handoff path, and the engine's `next:` face
- **Exit**: the engine's `next:` line is the only instruction — read it, follow the next line literally, and never derive the next state from what the loop looks like it ought to do. Each fix pass re-enters this hub while that route keeps the loop alive (the `until next is terminal` self-loop); the engine derives one of four outcomes and prints which on `next:`, so the four below are read as recognition, never as a judgement to make — a route that once returned a blocker earns one confirming review after the fix, and a `next:` that names a further review is that confirmation rather than a judgement on the spec; a warn-only round closes after its fix, and that fix landing carries the spec to its next stage; a round that returned neither blocker nor warning closes as it stands, with no fix round; and an in-place edit during the loop — the orchestrator's own backfill rather than a fix — makes the engine answer `doc-drift`, so that spec is re-reviewed before another verdict counts. Two departures are out of bounds: never step ahead of the line by closing on the expectation that the loop must be done, and never run an extra round on the expectation that another review is still owed; a route that leaves the loop ends this skill's flow
- **Fail**: Re-running a review after a closure conclusion → violates Review Convergence (stop + report)

## Invariants

| # | Invariant |
|---|---|
| I1 | **Review Convergence** — a review closes by its conclusion (APPROVED / CHANGES_REQUESTED / REVIEW_FIX); the loop advances by the engine's `next:` face, never by orchestrator guesswork. A mid-backfill or a user adjudication that lands governs over the suggestion (current world state wins). Fixes always dispatch via the fix round; the orchestrator must not edit in place as a substitute; a fix commit opens a new review, never a re-run of a closed one |
| I2 | **Spec commit discipline** — the authored spec commits before the first review round; each fix round commits its own changes — approval closes the loop on a committed state; do not wait for dev merge. A fix round's terminal state is three facts together: the document changed by the number of rulings it declares, the working tree clean, and one commit — `doc: +0/−0` printed beside `fixed N > 0` is the fingerprint of a round that never landed, not a round that found nothing to do |
| I3 | **Mid-Flight Backfill** — a user-raised backfill of charter/spec/plan docs surfaced while a dispatch is in flight lands through four ordered steps on the current call's return: (1) **land immediately** — hot context, no deferral; (2) **commit on its own** — a standalone change, never mixed with implementation commits; (3) **pause the loop until clean** — an uncommitted backfill trips the next review's entry gate (dirty → BLOCKED); (4) **audit in-band on resume** — the next review audits the backfill in-band; a backfill rewriting the current task's own plan/spec text routes through the orchestrator's plan write authority |
| I4 | **Ruling Landing** — when a fix dispatch needs a ruling on a finding, the ruling lands at the sidecar path the engine prints in `next:`; the orchestrator never derives that path itself. When the engine prints `none`, there is nothing to land: a sibling file whose name is not the one printed is not an input, never fetch it from disk yourself. |

## Failure Modes

| failure | behavior | reason |
|---|---|---|
| review re-run after a closure conclusion (REVIEW_FIX / APPROVED) | Violates I1 (Review Convergence) — stop + report to user | A fix commit opens a new review, never a re-run of a closed one |
| Git commit error | report + fail-open | Do not block user spec review |
| Completed round with no `next:` line (not BLOCKED/TIMEOUT) | HARD_ERROR — report the carried reason, re-run the same command to continue | No dispatchable next |
