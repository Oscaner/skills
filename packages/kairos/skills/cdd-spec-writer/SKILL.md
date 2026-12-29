---
name: cdd-spec-writer
description: Independent spec-writer -- Node-anchored flow with digraph as single control-flow source of truth. Writes the target spec from the design decisions the session lands — standalone-spec / phase-spec / charter under one parameterized flow (the schema target + scope gates + authoring differ by variant; the review-fix rhythm and the Invariants are the single shared skeleton) — commits the authored spec before the review-fix loop only when the document root is tracked in git (an untracked document root lands the spec on disk as the fact), and runs the loop following the engine's next face; on closure that face carries the pipeline continuation. Callable standalone; invoke as kairos:cdd-spec-writer（pi：/skill:cdd-spec-writer）.
---

# Kairos CDD-Spec-Writer

## Flow Digraph

```mermaid
flowchart TD
  A[author-spec] --> S[run-cdd-docs-review-session]
  S --> D{doc-tracked?}
  D -->|tracked| C[commit-spec]
  D -->|untracked| I[intent-window]
  C --> I
  I -->|continue| R
  I -->|change| A
  subgraph L[NEXT-LOOP]
    R[review-round] -->|fix| F[fix-round]
    R -->|backfill?| B[backfill-document]
    F -->|review| R
    F -->|backfill?| B
  end
  L -->|until next is terminal| L
  L -->|no next| Z2((BLOCKED))
  B --> R
```

## Node Definitions

### `author-spec`

- **Do**: Write the target spec document from the design decisions landed in this session — `charter` lands in `docs/kairos/charters/`, `phase-spec` and `standalone-spec` in `docs/kairos/specs/` — generate the canonical skeleton first for the target type (`npx -y @oscaner-skills/cdd-engine@latest schema get <charter|phase-spec|standalone-spec> --output skeleton <target path>`) and fill its slots in place; the structure stays as generated. The landed document carries its identity in the front-matter `slug:` key (the engine keys the workspace and the board on it, never on the file name); a **phase-spec** additionally carries `program:` — the parent charter's `slug:`, the phase's attribution to its program. Per the target variant:
  - **standalone-spec** — the free-form spec form; the docs-lane doc-contract gate asserts the version-lineage on every reviewed spec
  - **phase-spec** — the phase scope is an increment only: when the phase scope changed vs the parent charter, sync the parent charter (Issue/Phase inventory + version bump + change history) BEFORE writing (the sync ordering across those tables; the sync is the registration gate, never a silent skip)
  - **charter** — the phase registration for a new phase is the parent's own table sync (see run-cdd-design's `run-cdd-charter · sync`)

  The target (standalone-spec / phase-spec / charter) is the session parameter: it selects the schema target, the scope gates and the handoff of the flow.

  Before writing the acceptance, name where this phase is tested: prefer a seam that already exists, take the highest one able to reach the behaviour, and keep the seam set as small as it goes — the user confirms those seams at the intent window, never a second confirmation round, and an acceptance line points at its seam.

  Registered disciplines bind while filling: `facets-before-filling` · `one-todo-per-sentence` · `count-is-not-identity`.

  Every row the run lands follows one discipline — one line asserts, the record explains: the row carries the identity, the single-sentence conclusion, the status and the relation, and the phase and decision records carry the reasoning behind them.

  In a phase-spec or a charter document, every section that defines a product — one table per tier of one board — gives that table one row family per row, the data columns that board declares, and, stated in the table's header or in a sentence of that section, each column's class: `measurement`, `identity` or `narrative`; each cell states what this row family prints in this column at this tier, and a tier that prints none says so; a `measurement` cell writes its unit, one of `runs`, `segments`, `counts` and `set members`, an `identity` column's unit `identities` comes from the class declaration and is never written into a cell, and a `narrative` column carries no unit; and every row states its position in a row-level note — its predecessor and successor, with `(first)` and `(last)` on the endpoints, or one total-order sentence covering both endpoints.

  A summary the document carries — a conclusion cell, a criteria list, a one-line verdict — points at the clause or the document that owns the criterion — by its number or by its path — and never restates it.

  State the condition, never a snapshot of today's tree — three claim shapes, one line each:

  **One fact, one statement.** When two sections need the same fact, one of them states it and the other points at that statement — a restatement is a second copy that only one of the two will get updated, and the gap is then found one round at a time.
  - **pin** — one fact points to one place: a behavior claim cites a colocated pin, a closed set reports its declaration site plus a member table read from that site, and a precondition names the accessor instead of restating its internals; a module-level symbol is written `<path>#<SYMBOL>`, a class member `<path>#<Class>#<member>`, and a line coordinate is not a pin
  - **count** — a count carries no mechanical face — no census registry exists and no gate compares the value; a bare integer plus a count unit in prose is the writing convention, not a refusal — while an arithmetic over live counts still is; naming the guard that maintains the value is the reason for the reference, not its form
  - **narrative** — a present-tense description of the tree as it stands belongs to neither document: what belongs to the plan is the work item (`- Modify: <path>`); the condition that must hold belongs to the spec, so restate such a description as that condition; and a coordinate is neither — never the substitute for a work item and never an assertion, so a plan may carry one as a sight line while in a spec its occurrence is a writing observation a docs-fix round deletes

  **Who may write this document.** Authoring the spec stays the orchestrator's — it is written in this session, and the reason sits in the session, not in a brief a subagent could be handed. A dispatched round holds the spec's content face read-only, while its structure face — the generated section skeleton — stays the orchestrator's and is snapshotted by the engine at dispatch.
- **Read**: the design decisions landed in this session + the target's structural contract (phase-spec/charter variants also read the parent charter)
- **Exit**: File written → `run-cdd-docs-review-session`
- **Fail**: The landed design decisions unusable or write error → BLOCKED (missing design input)

### `run-cdd-docs-review-session`

- **Do**: Import `/kairos:cdd-docs-review`（pi：/skill:cdd-docs-review） and run its author-side self-check mode over the just-written spec — on the tracked arm before the commit, on the untracked arm before the document lands on disk as the fact; it lands the self-check verdict. This variant's supplement holds what the procedure leaves to the flow — the five checks, substance first: (1) **capture** — every design decision the session landed is in the spec, every ruling recorded; (2) **sufficiency** — could the downstream plan author act without guessing? Name each place where a wrong guess would change what gets built; (3) **consistency** — doc-type / naming / cross-references agree; (4) **failure modes** — the design addresses the failure modes and edge conditions it implies; (5) **proportion** — the spec carries decisions, not a transcript of the work. Then the mechanical tail: zero leftover `:::fill` markers and zero unfilled `<>` skeleton fields — the check is about unreplaced skeleton slots, never about a placeholder inside prose. Issues found are fixed inline on the same file; this is a self-check inside this flow before the commit or the landing, not a review round (no `next:` dispatch, no findings carrier).
- **Read**: nothing before the import
- **Exit**: verdict landed → `doc-tracked?`
- **Fail**: Target skill missing → BLOCKED (install kairos — see the kairos README's installation table); an unresolvable defect needing design input → BLOCKED (missing design input)

### `doc-tracked?`

- **Do**: Determine whether the document root is tracked in git with one check over the whole root — `git ls-files -- docs/kairos/`: non-empty output ⇒ `tracked`; empty output ⇒ `untracked`. The question is the root's index membership, asked once for the repository and never per file and never an ignore check, so a newly written file in a tracked root is still `tracked`.
- **Read**: the document root `docs/kairos/` (one answer per repository)
- **Exit**: index entries exist → `tracked` ⇒ `commit-spec`; none exist → `untracked` ⇒ `intent-window`, leaving the document on disk as the fact with no commit
- **Fail**: the check command cannot run (git unavailable) → report and take the `untracked` arm (fail-open, never block the user's flow)

### `commit-spec`

- **Do**: On the tracked arm only — `git add` the spec + one conventional commit, so the authored spec commits before the first review round and the tree is clean when the review is dispatched. A rewrite that landed not one contract byte skips this node — no empty commit — and returns straight to `intent-window`.
- **Read**: The spec file path (a new file in a tracked document root belongs in this commit)
- **Exit**: Commit complete → `intent-window`
- **Fail**: Git error → report + fail-open (do not block user spec review)

### `intent-window`

- **Do**: Restate the key points of the contract written in this session in the conversation, then ask the author whether anything should be added or changed — the restatement is spoken here, read straight off the contract in hand, never rendered by the engine and never landed as a second document. The four points and the sections they come from follow the contract's skeleton: the what-to-do and the explicit what-not-to-do come from a phase-spec's `## Design` and a standalone-spec's `## Design decisions`; the acceptance comes from a standalone-spec's `## Acceptance` and a phase-spec's `### Acceptance criteria`; the rejected approaches come from either one's `## Rejected approaches`. The charter skeleton carries no acceptance section and no rejected-approaches section, so the charter arm restates only what its own sections supply — `### Goal` for the what-to-do, `### Non-goals` for the explicit what-not-to-do, `## Decision index` for the rulings already settled and `## Boundary rules` for the boundary rules — invents nothing for acceptance or rejected approaches, says this contract has none (or passes over them), and asks the skeleton for nothing it does not carry.
- **Read**: the contract written in this session
- **Exit**: author answers continue → `review-round`; author answers one change → `author-spec`, whose rewrite runs the same path the first write ran — `run-cdd-docs-review-session` self-check, then `doc-tracked?`, the tracked arm through `commit-spec` as one standalone commit and the untracked arm onto disk as the fact — and returns here to restate the new contract and ask again; a rewrite that changed not one contract byte lands no empty commit: the tracked arm skips `commit-spec` and both arms return here directly
- **Fail**: an empty answer, the author declining to answer, or an answer that is neither continue nor one change → answered in the conversation and the flow stays at `intent-window` waiting again, with nothing dispatched — the window has only the two exits

### `NEXT-LOOP`

- **Do**: Run the review-fix rhythm for the authored spec as the compound subgraph node above the inner dispatch rounds — one review pass per dispatch, with the inner nodes `review-round`, `fix-round` and `backfill-document` carrying each hop's own dispatch. Fixes dispatch via the fix round — never an in-place edit as a substitute; a BLOCKED/TIMEOUT round's carried reason is reported, never overridden.

  Starting this loop follows the `Intent window` discipline — the author's continue at the window authorizes the engine's `next:` face along this whole phase line to closure. The spec's rounds book on the document ledger — this flow dispatches no wave round and routes no branch, so the document line alone carries what it did.
- **Read**: the full stdout — the review conclusion, the findings handoff path, and the engine's `next:` face
- **Exit**: the engine's `next:` line is the only instruction — read it, follow the next line literally, and never derive the next state from what the loop looks like it ought to do. The hub carries the two pinned loop conditions on its own out-edges: the `until next is terminal` self-loop keeps the loop alive while the route does, and `no next` ends at the `BLOCKED` terminal. The engine derives one of four outcomes and prints which on `next:`, so the four below are read as recognition, never as a judgement to make — a route that once returned a blocker earns one confirming review after the fix, and a `next:` that names a further review is that confirmation rather than a judgement on the spec; a warn-only round closes after its fix, and that fix landing carries the spec to its next stage; a round that returned neither blocker nor warning closes as it stands, with no fix round; and an in-place edit during the loop — the orchestrator's own backfill rather than a fix, routed through `backfill-document` — makes the engine answer `doc-drift`, so that spec is re-reviewed before another verdict counts. Two departures are out of bounds: never step ahead of the line by closing on the expectation that the loop must be done, and never run an extra round on the expectation that another review is still owed; a route that leaves the loop ends this skill's flow
- **Fail**: Re-running a review after a closure conclusion → violates Review convergence (stop + report)

### `review-round`

- **Do**: Dispatch the review round on the current ref, `--type` naming the session target's own word — `npx -y @oscaner-skills/cdd-engine@latest round review --type <standalone-spec|phase-spec|charter> --spec <path>` (a fixed word would have this skill author one kind and review another) — and read the findings handoff path it hands back. One review pass per dispatch; a BLOCKED/TIMEOUT round's carried reason is reported, never overridden.
- **Read**: the full stdout — the review conclusion, the findings handoff path, and the engine's `next:` face
- **Exit**: follow the engine's `next:` line — `round fix` → `fix-round`; `backfill?` → `backfill-document`; a terminal `next:` leaves the loop and ends this skill's flow
- **Fail**: the round reports no output or a refusal → report the carried reason (BLOCKED; no override of the engine's answer)

### `fix-round`

- **Do**: Dispatch the fix round with the findings path the review round printed — `npx -y @oscaner-skills/cdd-engine@latest round fix --type <standalone-spec|phase-spec|charter> --spec <path> --reviews <findings path>` — and never substitute an in-place edit; a BLOCKED/TIMEOUT round's carried reason is reported, never overridden.
- **Read**: the full stdout — the fix conclusion and the engine's `next:` face
- **Exit**: follow the engine's `next:` line — `round review` → `review-round`; `backfill?` → `backfill-document`; a terminal `next:` leaves the loop and ends this skill's flow
- **Fail**: the round reports no output or a refusal → report the carried reason (BLOCKED; no override of the engine's answer)

### `backfill-document`

- **Do**: Land the orchestrator's own mid-loop rewrite of this document through the state its incoming edge selects; the orchestrator's own rewrite passes through no window and reopens no author question — it returns straight to `review-round`. **State 1 — entered from `review-round`**: while that review round is still in flight, kill the review-round child, land the backfill (tracked arm: one standalone commit; untracked arm: on disk as the fact), and dispatch `review-round` again; the stale in-flight record is cleared by the next dispatch along the existing `--cutover` takeover path and the abort books on the existing killed-attempt count — no new engine abort or withdrawal contract is added. When the review round finished with `next: round fix`, the backfill makes the document drift outrank the pending fix, so the pending fix hop is void and `review-round` is dispatched again instead of running `fix-round` (saving the pending fix round). When the finished route was on the exit side (no findings, due to close), the backfill makes the document drift reopen through the existing exit-side reopen, so `review-round` is dispatched again. When the backfill changes no document bytes, no drift pair forms and the flow continues as normal with no new review round. **State 2 — entered from `fix-round`**: land the backfill and dispatch `review-round` through the existing exit-side drift reopen, carrying the `doc-drift` reason when the post-fix route is still review.
- **Read**: the user's ruling or backfill + the document + the drift state
- **Exit**: backfill landed → `review-round`
- **Fail**: tracked-arm backfill not landed as a standalone commit, or a write error → stop + report

## Disciplines

### Invocation discipline

- **Applies to**: `author-spec` · `run-cdd-docs-review-session` · `doc-tracked?` · `commit-spec` · `intent-window` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Launch every invocation in the background, await its completion notification without polling, then read the whole output once before anything else touches that file — a later query rereads what the flow already holds and is never the first read. A round that takes the tree is dispatched like any other: left in the foreground it is killed, not slow, and the in-flight record it leaves behind blocks the next dispatch. That refusal names who blocks, so the reader judges liveness at that line and never by re-running the command: a live holder is identified there, a holder that is gone prints no identity instead, and an unreadable record names its own damage. Every shape that is not a live holder carries the `--cutover` step that takes it over, and a live holder is refused whatever the flag says. The read commands (`inspect board` · `base` · `schema` · `inspect check`) and the previews take no lock and write no record, so the only thing they cost in the foreground is their own running time.
- **Reason**: A filtered first read is what a step that never ran looks like when it wants to look decided — whatever lines survived will still answer something.
- **Authority**: words:CDD_BLOCKED:

### Dispatch boundary

- **Applies to**: `author-spec` · `run-cdd-docs-review-session` · `doc-tracked?` · `commit-spec` · `intent-window` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Carry every verification and build invocation to completion inside the turn that launched it — a dispatched child never ends its own turn to await a background task it started, and the launching side certifies success by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0. That contract is booked by line, not by process: a round this flow dispatches lands one row on the ledger its line belongs to, and a row is read by its `end.cause`, never by an exit code, because a row exists only where occupancy returned `ran` — the killed attempt books no row, so a missing row is a kill and never a counter-example to booking.
- **Reason**: A child that ends its turn to wait is terminated before the notification arrives, so the round dies half-finished while still looking successful.
- **Authority**: words:status:

### Round rhythm

- **Applies to**: `doc-tracked?` · `commit-spec` · `intent-window` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: One review pass per dispatch; a fix round re-enters the review while the route is not done; on the tracked arm every commit this flow owes lands before the review round it precedes, and ensure the working tree is clean before entering review (dirty → BLOCKED) — on the untracked arm the document lands on disk as the fact and the tree stays clean without a commit; the orchestrator writes no tree during a dispatch.
- **Reason**: A review round reads the document body as dispatched, so on the tracked arm a round dispatched over uncommitted work judges bytes no commit carries and the fix that follows lands on top of a document the review never saw; on the untracked arm the document on disk is the fact and git sees nothing to stage.
- **Authority**: words:status:

### Intent window

- **Applies to**: `commit-spec` · `intent-window` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: The unique approval stop is the `intent-window` node, and this discipline lives in this file alone — another skill that names the stop points here by name and copies none of this text. Only a hop that passes through `intent-window` stops for the author; a hop that does not pass through it dispatches directly. At the window the orchestrator restates the contract's key points in the conversation and asks whether anything should be added or changed, and the author is the only party in this flow who answers. An empty answer is not a continue and still waits; an answer that is neither continue nor one change is answered in the conversation and the flow stays at `intent-window` waiting again — the window has only the two exits, continue and change. The author's continue authorizes the engine's `next:` face along this whole phase line — the contract review, the plan review, the dispatch and the wave review — to closure (a terminal `next:`), and authorizes no round outside that line. The window is not an approval of the content and leaves behind no "document approved" fact: it asks nothing about whether the author read the document. Every answer of change is rewritten and the window asks again, restating the new contract. The orchestrator's own rewrite of the document — the review round's fix backfill or a `backfill-document` — passes through no window and reopens nothing: the flow returns straight to `review-round`. A self-check grants nothing: the author-side pass over the document writes it, carries no findings and reports no status, so it is never the source of a dispatch.
- **Reason**: The window is a moment in time rather than a signature on the content — the contract just written is where a requirement is cheapest to add and a decision cheapest to take back, and the author's continue covers the whole phase line's `next:` face to closure, so a gate that stops again over review-fix writes asks for a continue already given, while a window that read an empty answer as a go would dispatch on an author who said nothing.
- **Authority**: human-gate

### Write authority

- **Applies to**: `author-spec` · `intent-window` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Creation stays the orchestrator's: the flow's own documents are written in this session, never handed wholesale to a subagent that holds only a brief. A dispatched implement or fix round writes code and the tests it writes in place, so a document's content face is read-only to it — a finding that needs a document edit does not land in that round: it leaves the round's findings with its `fix` cell reading `needs-document-edit`, and the orchestrator batches it onto that document's own line. The structure face — the skeleton the engine generated and the section set the document is built on — is never the round's: the engine snapshots it at dispatch and judges hard on a round-internal change.
- **Reason**: An in-place edit moves a document's digest off the version the review recorded, so the engine answers `doc-drift` and hands the same face back — the round is judged twice against two different documents.
- **Authority**: procedure:self

### Failure face

- **Applies to**: `author-spec` · `run-cdd-docs-review-session` · `doc-tracked?` · `commit-spec` · `intent-window` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Keep this skill's own cross-node failure handling in the Failure Modes table as its single source, and let a node's `Fail` element state only that node's local behaviour; cross-skill shared failure rules live in their discipline family.
- **Reason**: Two homes for one failure give the same round two answers, and the one the reader finds is not the one that was maintained.
- **Authority**: failure-modes:self

### Review convergence

- **Applies to**: `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: a review closes by its conclusion (APPROVED / CHANGES_REQUESTED / REVIEW_FIX); the loop advances by the engine's `next:` face, never by orchestrator guesswork. A mid-backfill or a user adjudication that lands governs over the suggestion (current world state wins). Fixes always dispatch via the fix round; the orchestrator must not edit in place as a substitute; on the tracked arm a fix commit opens a new review, and on the untracked arm the fixed bytes on disk open it at the next dispatch — never a re-run of a closed one. Two lanes, and no borrowing between them: a decision the human states lands on the page, because it exists nowhere else; a finding a review names lands in the sidecar and is applied by the fix round, because an in-place edit moves the document's digest off the version the review recorded, so the next dispatch is handed the same face again and the shortcut costs a round and changes nothing.
- **Reason**: A loop steered by anything other than the engine's `next:` face re-runs a round that already closed or skips one that was owed, and an in-place edit spends a round without advancing the document.
- **Authority**: words:status:

### Mid-flight backfill

- **Applies to**: `NEXT-LOOP` · `intent-window` · `backfill-document`
- **Rule**: a user-raised backfill of charter/spec/plan docs surfaced while a dispatch is in flight lands through four ordered steps on the current call's return: (1) **land immediately** — hot context, no deferral; (2) **land on its own** — on the tracked arm commit it as a standalone change, never mixed with implementation commits, while on the untracked arm it lands on disk as the fact; (3) **pause the loop until clean** — on the tracked arm an uncommitted backfill trips the next review's entry gate (dirty → BLOCKED), while on the untracked arm the tree stays clean; (4) **audit in-band on resume** — the next review audits the backfill in-band; a backfill rewriting the current task's own plan/spec text routes through the orchestrator's plan write authority.
- **Reason**: A backfill deferred past the call that raised it loses the hot context, and one mixed into implementation commits makes the review judge bytes the backfill's own round never saw.
- **Authority**: words:status:

### Ruling landing

- **Applies to**: `NEXT-LOOP` · `review-round` · `fix-round`
- **Rule**: when a fix dispatch needs a ruling on a finding, the ruling lands at the sidecar path the engine prints in `next:`; the orchestrator never derives that path itself. When the engine prints `none`, there is nothing to land: a sibling file whose name is not the one printed is not an input, never fetch it from disk yourself.
- **Reason**: A path derived rather than printed is a second home for the engine's own fact, and the ruling it lands on is not the one the round was dispatched for.
- **Authority**: words:next:

### Document commit discipline

- **Applies to**: `commit-spec` · `intent-window` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: on the tracked arm (the document root is tracked in git) the authored document commits before the first review round and each fix round commits its own changes, so the loop closes on a committed state; on the untracked arm the authored document and each fix round land on disk as the fact, with no commit and the tree clean; do not wait for dev merge. On the tracked arm a fix round's terminal state is three facts together: the document changed by the number of rulings it declares, the working tree clean, and one commit — a round that never landed is not a round that found nothing to do. A git commit error reports and fails open: tracked arm only — on the untracked arm the document lands on disk and no commit runs; do not block user review.
- **Reason**: A document reviewed over uncommitted work is a document no review read, and a commit error that blocked the user would trade a local tooling failure for a stuck flow.
- **Authority**: words:doc:

### Round failure handling

- **Applies to**: `NEXT-LOOP` · `review-round` · `fix-round`
- **Rule**: a completed round with no `next:` line that is neither BLOCKED nor TIMEOUT is HARD_ERROR — report the carried reason and re-run the same command to continue.
- **Reason**: A round that ended without a next line leaves no round to dispatch, so the carried reason is reported and the same command is re-run.
- **Authority**: words:status:

## Invariants

| # | Invariant |
|---|---|

## Failure Modes

| failure | behavior | reason |
|---|---|---|
