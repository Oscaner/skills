---
name: cdd-dev
description: Independent cdd-dev orchestrator -- Node-anchored flow with digraph as single control-flow source of truth. Determines base via the engine artifact, then executes the planned tasks through the engine's implement / review / fix chain — its own orchestrator decisions (mode chain, final review) following the engine's next face, with no installed-engine precondition (npx pulls the engine on demand); on closure that face carries the pipeline continuation, and the branch final review runs under it. Callable standalone; referenced by no other skill.
---

# Kairos CDD-Dev

## Flow Digraph

```mermaid
flowchart TD
  A[determine-base] --> B0[set-base]
  B0 --> W[waiting-approval]
  W --> C[implement-wave]
  W --> R
  C --> R
  subgraph L[NEXT-LOOP]
    R[review-round] -->|fix| F[fix-round]
    R -->|backfill?| D[backfill-document]
    F -->|review| R
    F -->|backfill?| D
    F -->|next-wave| C
  end
  L -->|until next is terminal| L
  L -->|no next| Z1((BLOCKED))
  D --> W
```

## Node Definitions

### `determine-base`

- **Do**: Resolve the base branch — inference sources in order: plan `base` field → branch upstream (`git rev-parse --abbrev-ref @{u}`) → conversation context; if none yields a definitive base, ask the user — do not guess. When inference fails entirely, ask the base in this node's own question stop — independent of the approval stop; after the answer, `set-base` persists the base and `waiting-approval` follows. The base may already be present in the artifact (`npx -y @oscaner-skills/cdd-engine@latest base get --plan <path>`); skip inference when the artifact is present.
- **Read**: plan document + git upstream + conversation context + `npx -y @oscaner-skills/cdd-engine@latest base get --plan <path>`
- **Exit**: base resolved → `set-base`
- **Fail**: user refuses to confirm → BLOCKED: base-undecided

### `set-base`

- **Do**: Persist the base via the engine CLI — `npx -y @oscaner-skills/cdd-engine@latest base set --plan <path> --base <branch> --source <enum>`, where `source` is `plan-field` | `branch-upstream` | `conversation-context` | `user-confirmed`. The engine is the sole write/read path for the artifact — never hand-write it; `set` is idempotent, refusals and validation errors are engine-handled.
- **Read**: `npx -y @oscaner-skills/cdd-engine@latest base get --plan <path>` (the artifact on stdout)
- **Exit**: artifact written (or already present) → `waiting-approval`
- **Fail**: engine refusal / validation error → report to user; user decides (no hand-written artifact)

### `implement-wave`

- **Do**: Dispatch `npx -y @oscaner-skills/cdd-engine@latest round implement --tasks <n|n,n,…> --plan <path>` — one dispatch wave per iteration; dispatch each wave as the engine returns it, never a hand-picked subset. A pre-flight row reading `plan leads ledger by N tasks` is a hint, not an error — the plan legitimately runs ahead of the ledger, so dispatch the new wave as usual. A round cut short is recovered from the working tree: look at the working tree first, commit the changes that work on the tracked arm (document edits in an untracked document root stay on disk as the fact), discard the ones that are broken. Approval of this round follows the `Approval gate` discipline, and on the tracked arm the implement child commits its own work while on the untracked arm its document edits land on disk as the fact, so the tree is clean before the review round that follows; this flow's wave rounds land on the wave ledger. The dispatched implement and fix rounds write code and the tests they write in place — a finding that needs a document edit does not land there: it leaves the round as `needs-document-edit` for the orchestrator to batch onto that document's own line.
- **Read**: the full stdout — its conclusion and the engine's `next:` face; a dispatched round's ending is stated there too, as the capsule's `reason:` row carrying the stop word and the log coordinate (the pre-dispatch `CDD_BLOCKED` anchor is not this channel)
- **Exit**: dispatch complete → `review-round`
- **Fail**: nested CLI exits with no output → BLOCKED: engine-error (report via the repository's issue forms — `.github/ISSUE_TEMPLATE`)

### `waiting-approval`

- **Do**: Submit the flow's plan document to the author and stop — the unique approval stop of the `Approval gate` discipline. The submitted line declares the document's authorship plainly: `this document was written by the orchestrator in this session`, and points the author at the `next:` value `cdd inspect board --plan <path>` prints (`cdd inspect board --spec <path>` where the document is a spec), then waits for an explicit approval. A self-check grants nothing and an empty answer is not a licence: dispatch only after an explicit approval.
- **Read**: the plan document + the `next:` value `cdd inspect board --plan <path>` prints (the board's `next:` line)
- **Exit**: author approved → `implement-wave` on the first pass, or → `review-round` when re-entering after a backfill; one approval authorizes the engine's `next:` face along this document line's review and fix rounds to closure, and the approval is invalidated only when the orchestrator itself rewrites the document through `backfill-document` and returns here
- **Fail**: author refuses approval → stop + report (no dispatch)

### `NEXT-LOOP`

- **Do**: Run the wave review-fix rhythm as the compound subgraph node above the inner dispatch rounds — one review pass per dispatch, with the inner nodes `review-round`, `fix-round` and `backfill-document` carrying each hop's own dispatch. Every later hop follows the engine's `next:` face — including the branch line, which the engine routes on its own. Fixes dispatch via the fix round — never an in-place edit as a substitute; a BLOCKED/TIMEOUT round's carried reason is reported, never overridden.

  **The document face's repair.** A document row handed on from this hub is landed by the document face's own repair program — `/kairos:cdd-docs-fix`（pi：/skill:cdd-docs-fix） — the same procedure a dispatched docs-fix round reads; what it does is that program's own entry's business and is never restated here.

- **Read**: the full stdout — the review conclusion, the findings handoff path, and the engine's `next:` face
- **Exit**: the engine's `next:` line is the only instruction — read it, follow the next line literally, and never derive the next state from what the loop looks like it ought to do. The hub carries the two pinned loop conditions on its own out-edges: the `until next is terminal` self-loop keeps the loop alive while the route does, and `no next` ends at the `BLOCKED` terminal. The engine derives one of four outcomes and prints which on `next:`, so the four below are read as recognition, never as a judgement to make — a route that returned a blocker earns one confirming review once its fix has landed, and a `next:` that points at another review is that confirmation, never a verdict that the wave is still wrong; a warn-only round closes after its fix, that fix landing then ending the wave and passing it on; a round with neither blocker nor warning closes as it stands, with no fix round; and a document edited in place during the loop — the orchestrator's own backfill, not a dispatched fix, routed through `backfill-document` — makes the engine answer `doc-drift`, so that document is re-reviewed before another verdict counts. **The difference is the wave review's to judge** — at the moment of delivery it asks whether what landed satisfies the frozen task block — while what a finding on a frozen block may do with it is the `Frozen block` discipline's answer, read there and never restated here. The same case arrives from the carrier's side as a findings row whose `fix` cell reads `needs-document-edit`: the orchestrator collects those rows, hands them to that document's own line, and that line re-books once — a review or fix round on the document face, never a document edit made here. The branch review this hub routes itself lands on the branch ledger, one row, read the same way; a fix round dispatched from here writes code and the tests it writes in place, so a document's content face is read-only to it. Two departures are out of bounds: never step ahead of the line by closing on the expectation that the loop must be done, and never run an extra round on the expectation that another review is still owed; a route that leaves the loop ends this skill's flow
- **Fail**: review exits with no output → BLOCKED: engine-error

### `review-round`

- **Do**: Dispatch the review round the engine's `next:` names — the wave review `npx -y @oscaner-skills/cdd-engine@latest round review --type wave --tasks <n|n,n,…> --plan <path>`, or the branch review `npx -y @oscaner-skills/cdd-engine@latest round review --type branch --plan <path>` — and read the findings handoff path it hands back. One review pass per dispatch; the branch line is routed on its own; a BLOCKED/TIMEOUT round's carried reason is reported, never overridden.
- **Read**: the full stdout — the review conclusion, the findings handoff path, and the engine's `next:` face
- **Exit**: follow the engine's `next:` line — `round fix` → `fix-round`; `backfill?` → `backfill-document`; a terminal `next:` leaves the loop and ends this skill's flow
- **Fail**: the round reports no output or a refusal → report the carried reason (BLOCKED; no override of the engine's answer)

### `fix-round`

- **Do**: Dispatch the fix round with the findings path the review round printed — the wave fix `npx -y @oscaner-skills/cdd-engine@latest round fix --type wave --tasks <n|n,n,…> --plan <path> --reviews <findings path>`, or the branch fix `npx -y @oscaner-skills/cdd-engine@latest round fix --type branch --reviews <findings path> --plan <path>` — and never substitute an in-place edit; a BLOCKED/TIMEOUT round's carried reason is reported, never overridden.
- **Read**: the full stdout — the fix conclusion and the engine's `next:` face
- **Exit**: follow the engine's `next:` line — `round review` → `review-round`; `next-wave` → `implement-wave`; `backfill?` → `backfill-document`; a terminal `next:` leaves the loop and ends this skill's flow
- **Fail**: the round reports no output or a refusal → report the carried reason (BLOCKED; no override of the engine's answer)

### `backfill-document`

- **Do**: Land the orchestrator's own mid-loop rewrite of this document through the state its incoming edge selects; this rewrite invalidates the approval and always returns through `waiting-approval` for a fresh approval. **State 1 — entered from `review-round`**: while that review round is still in flight, kill the review-round child, land the backfill (tracked arm: one standalone commit; untracked arm: on disk as the fact), pass through `waiting-approval`, and dispatch `review-round` again; the stale in-flight record is cleared by the next dispatch along the existing `--cutover` takeover path and the abort books on the existing killed-attempt count — no new engine abort or withdrawal contract is added. When the review round finished with `next: round fix`, the backfill makes the document drift outrank the pending fix, so the pending fix hop is void and `review-round` is dispatched again after `waiting-approval` instead of running `fix-round` (saving the pending fix round). When the finished route was on the exit side (no findings, due to close), the backfill makes the document drift reopen through the existing exit-side reopen, so after `waiting-approval` `review-round` is dispatched again. When the backfill changes no document bytes, no drift pair forms and the flow continues as normal with no new review round. **State 2 — entered from `fix-round`**: land the backfill, pass through `waiting-approval`, and dispatch `review-round` through the existing exit-side drift reopen, carrying the `doc-drift` reason when the post-fix route is still review.
- **Read**: the user's ruling or backfill + the document + the drift state
- **Exit**: backfill landed and re-approved at `waiting-approval` → `review-round`
- **Fail**: tracked-arm backfill not landed as a standalone commit, or a write error → stop + report

## Disciplines

### Invocation discipline

- **Applies to**: `determine-base` · `set-base` · `waiting-approval` · `implement-wave` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Launch every invocation in the background, await its completion notification without polling, then read the whole output once before anything else touches that file — a later query rereads what the flow already holds and is never the first read. A round that takes the tree is dispatched like any other: left in the foreground it is killed, not slow, and the in-flight record it leaves behind blocks the next dispatch. That refusal names who blocks, so the reader judges liveness at that line and never by re-running the command: a live holder is identified there, a holder that is gone prints no identity instead, and an unreadable record names its own damage. Every shape that is not a live holder carries the `--cutover` step that takes it over, and a live holder is refused whatever the flag says. The read commands (`inspect board` · `base` · `schema` · `inspect check`) and the previews take no lock and write no record, so the only thing they cost in the foreground is their own running time.
- **Reason**: A filtered first read is what a step that never ran looks like when it wants to look decided — whatever lines survived will still answer something.
- **Authority**: words:CDD_BLOCKED:

### Dispatch boundary

- **Applies to**: `determine-base` · `set-base` · `waiting-approval` · `implement-wave` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Carry every verification and build invocation to completion inside the turn that launched it — a dispatched child never ends its own turn to await a background task it started, and the launching side certifies success by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0. That contract is booked by line, not by process: a round this flow dispatches lands one row on the ledger its line belongs to, and a row is read by its `end.cause`, never by an exit code, because a row exists only where occupancy returned `ran` — the killed attempt books no row, so a missing row is a kill and never a counter-example to booking.
- **Reason**: A child that ends its turn to wait is terminated before the notification arrives, so the round dies half-finished while still looking successful.
- **Authority**: words:status:

### Round rhythm

- **Applies to**: `waiting-approval` · `implement-wave` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: One review pass per dispatch; a fix round re-enters the review while the route is not done; on the tracked arm every commit this flow owes lands before the review round it precedes, and ensure the working tree is clean before entering review (dirty → BLOCKED) — on the untracked arm the document lands on disk as the fact and the tree stays clean without a commit; the orchestrator writes no tree during a dispatch.
- **Reason**: A review round reads the document body as dispatched, so on the tracked arm a round dispatched over uncommitted work judges bytes no commit carries and the fix that follows lands on top of a document the review never saw; on the untracked arm the document on disk is the fact and git sees nothing to stage.
- **Authority**: words:status:

### Approval gate

- **Applies to**: `set-base` · `waiting-approval` · `implement-wave` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: The unique approval stop is the `waiting-approval` node: only a hop that passes through that node stops for the author's approval, and a hop that does not pass through it is treated as already approved and dispatches directly. At `waiting-approval`, submit this flow's own document to the author and stop; dispatch only after an explicit approval. The approval is the author's, and the author is the only party in this flow who can give one; what the author approves is the content and direction the orchestrator authored in this session before the first review round, and one approval authorizes the engine's `next:` face along that document line's review and fix rounds to closure (a terminal `next:`) — it still does not authorize the document's finished state itself, and does not authorize any round outside that document line. That approval is invalidated only when the orchestrator itself rewrites the document — a user adjudication or backfill the orchestrator lands, routed through the `backfill-document` node back to `waiting-approval` — and then the flow waits for a fresh approval at `waiting-approval`. The submitted line declares the document's authorship plainly: `this document was written by the orchestrator in this session`, and points the author at the `next:` value `cdd inspect board --plan <path>` prints (`cdd inspect board --spec <path>` where the document is a spec) rather than at a command retyped into this prose — a second spelling of "which round is next" is a second home for that fact. A self-check grants nothing: the author-side pass over the document writes it, carries no findings and reports no status, so it is never the source of a dispatch. Nor is an empty answer a licence — when the printed value names no round that can be dispatched, there is no round to authorize, and this gate asks the author to approve nothing.
- **Reason**: The approval is the author's, given to the content and direction authored in this session; one approval covers the `next:` face's review and fix rounds to closure, so a gate that stops again over review-fix writes asks for an approval already given, while a document the orchestrator rewrote itself or one with no recorded approval leaves the author unasked — and a round authorized by a general continue is a round nobody approved.
- **Authority**: human-gate

### Write authority

- **Applies to**: `waiting-approval` · `implement-wave` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Creation stays the orchestrator's: the flow's own documents are written in this session, never handed wholesale to a subagent that holds only a brief. A dispatched implement or fix round writes code and the tests it writes in place, so a document's content face is read-only to it — a finding that needs a document edit does not land in that round: it leaves the round's findings with its `fix` cell reading `needs-document-edit`, and the orchestrator batches it onto that document's own line. The structure face — the skeleton the engine generated and the section set the document is built on — is never the round's: the engine snapshots it at dispatch and judges hard on a round-internal change.
- **Reason**: An in-place edit moves a document's digest off the version the review recorded, so the engine answers `doc-drift` and hands the same face back — the round is judged twice against two different documents.
- **Authority**: procedure:self

### Failure face

- **Applies to**: `determine-base` · `set-base` · `waiting-approval` · `implement-wave` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Keep this skill's own cross-node failure handling in the Failure Modes table as its single source, and let a node's `Fail` element state only that node's local behaviour; cross-skill shared failure rules live in their discipline family.
- **Reason**: Two homes for one failure give the same round two answers, and the one the reader finds is not the one that was maintained.
- **Authority**: failure-modes:self

### Frozen block

- **Applies to**: `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: A task block freezes when its task set first closes: from that moment not one of the block's existing bytes changes, appended lines included, and the freeze is monotone — a recomputed wave, a reopened wave or a new layer beneath it unfreezes nothing. The frozen face is the block taken as one continuous run of bytes — its heading line through its last line, every section inside that range included and nothing filtered out by section name. A dispatch declares the frozen set it was given, and that declared set is the whole of what an adjudication may assume: a block the declaration does not name is not frozen, whatever the plan's own task set says. A finding that lands on a frozen block has two dispositions and no third: append a difference section to the phase record, or carry the work as a new task on the same document's line — the block itself is never brought into line with what was built. A difference is read on one of two routes, and the program's own shape picks it: a program with a charter reads it through the phase `Record` cell's checked relation, whose target file must exist; a program with no charter — a single-spec one included — reads it through the two-way pointers between its record at `docs/kairos/records/<slug>.md` and the spec and the plan, the record's header naming those two documents as the only sources it is read against; the records directory lives outside the document world, so no phase cell points at it, and the phase cell stands in for the pointer form on no program.
- **Reason**: The record is the only artefact that can prove the plan once diverged from what was delivered; a block rewritten in place leaves nothing to compare, so the divergence would be recorded nowhere.
- **Authority**: words:plan-freeze:

### Round logs

- **Applies to**: `implement-wave` · `review-round` · `fix-round`
- **Rule**: Every dispatch child's own output lands in `.kairos/cdd/<slug>/logs/<stem>.log`, and the prompt bytes it received land beside it in `.kairos/cdd/<slug>/prompts/<stem>.md` under the same stem (an existing record keeps its bytes and a new one lands at `<stem>.<n>.md`; only a real dispatch writes one, and a write failure is silent fail-open); the `CDD_BLOCKED` anchor on stderr belongs to the face that refuses a dispatch, and it names no round's log — a dispatched round's ending reaches the dispatcher through the capsule instead, whose `reason:` row carries the log coordinate the record's `end.logPath` holds, and that row together with the file it names is where a dispatched failure is read.
- **Reason**: A log path printed only on failure would be a path the reader has to derive; naming it in the ending row is what makes the file reachable from the round that produced it.
- **Authority**: words:log:

### Output contract

- **Applies to**: `waiting-approval` · `implement-wave` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Three reader obligations, and nothing beside them. One: what announces that a dispatched round has ended is the capsule alone — its `status:` · `reason:` · `next:` rows, and no line beside them. Two: `CDD_BLOCKED:` is a different face, and it announces that no round was dispatched at all — a dispatched round whose carrier declares `BLOCKED` reaches the dispatcher as `status: BLOCKED` together with a `reason:` row, never through that anchor. Three: the dispatch face's own refusal of the same shape prints its `next:` value on the line below its body and indented two spaces, while the capsule's `next:` sits flush left — a reader scanning for a line that begins with `next:` is asking the capsule's question, and the indent, never the label, is what separates the two rows.
- **Reason**: Two faces answering whether the round is over give the reader two answers to one question, and the one it finds first is not the one that is true.
- **Authority**: words:CDD_BLOCKED:

### Review convergence

- **Applies to**: `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: a review closes by its conclusion (APPROVED / CHANGES_REQUESTED / REVIEW_FIX); the loop advances by the engine's `next:` face, never by orchestrator guesswork. A mid-backfill or a user adjudication that lands governs over the suggestion (current world state wins). Fixes always dispatch via the fix round; the orchestrator must not edit in place as a substitute; on the tracked arm a fix commit opens a new review, and on the untracked arm the fixed bytes on disk open it at the next dispatch — never a re-run of a closed one. Two lanes, and no borrowing between them: a decision the human states lands on the page, because it exists nowhere else; a finding a review names lands in the sidecar and is applied by the fix round, because an in-place edit moves the document's digest off the version the review recorded, so the next dispatch is handed the same face again and the shortcut costs a round and changes nothing.
- **Reason**: A loop steered by anything other than the engine's `next:` face re-runs a round that already closed or skips one that was owed, and an in-place edit spends a round without advancing the document.
- **Authority**: words:status:

### Mid-flight backfill

- **Applies to**: `waiting-approval` · `implement-wave` · `NEXT-LOOP` · `backfill-document`
- **Rule**: a user-raised backfill of charter/spec/plan docs surfaced while a dispatch is in flight lands through four ordered steps on the current call's return: (1) **land immediately** — hot context, no deferral; (2) **land on its own** — on the tracked arm commit it as a standalone change, never mixed with implementation commits, while on the untracked arm it lands on disk as the fact; (3) **pause the loop until clean** — on the tracked arm an uncommitted backfill trips the next review's entry gate (dirty → BLOCKED), while on the untracked arm the tree stays clean; (4) **audit in-band on resume** — the next review audits the backfill in-band; a backfill rewriting the current task's own plan/spec text routes through the orchestrator's plan write authority.
- **Reason**: A backfill deferred past the call that raised it loses the hot context, and one mixed into implementation commits makes the review judge bytes the backfill's own round never saw.
- **Authority**: words:status:

### Ruling landing

- **Applies to**: `NEXT-LOOP` · `review-round` · `fix-round`
- **Rule**: when a fix dispatch needs a ruling on a finding, the ruling lands at the sidecar path the engine prints in `next:`; the orchestrator never derives that path itself. When the engine prints `none`, there is nothing to land: a sibling file whose name is not the one printed is not an input, never fetch it from disk yourself.
- **Reason**: A path derived rather than printed is a second home for the engine's own fact, and the ruling it lands on is not the one the round was dispatched for.
- **Authority**: words:next:

### Round failure handling

- **Applies to**: `NEXT-LOOP` · `review-round` · `fix-round`
- **Rule**: a completed round with no `next:` line that is neither BLOCKED nor TIMEOUT is HARD_ERROR — report the carried reason and re-run the same command to continue.
- **Reason**: A round that ended without a next line leaves no round to dispatch, so the carried reason is reported and the same command is re-run.
- **Authority**: words:status:

## Invariants

| # | Invariant |
|---|---|
| I3 | **Wave-Chain Completeness** — every dispatch wave (a singleton task or a merged wave) goes through the full implement → review → (fix if findings) chain; review is unskippable, and a fix dispatch requires a prior review handoff for that wave |
| I4 | **No Controller Bypass** — the orchestrator must not hand-write control-flow bypasses; all task execution / review / fix dispatch go through engine CLI calls, and the engine's `next:` face decides the order — never orchestrator guesswork |
| I7 | **Requirement lands in the documents first** — a requirement the user adds or adjusts, whether the phase is in flight or already closed, never enters the tree directly: it is written into the current phase's spec (the design face) and plan (a new task, or the acceptance of an existing one), and the tree changes only through the wave a `next:`-derived dispatch produces. A commit that changes shipped surface for a user-raised requirement before those two documents have said it violates this invariant: that change has no wave to judge it, and where the face is already closed no round reads it either — and a change no round judged is indistinguishable from one nobody wrote. |

## Failure Modes

Cross-node failure handling (complements node Fail fields):

| category | handling |
|---|---|
| TIMEOUT | a round that timed out; retry within the handoff's counters cap, then terminal per the output contract |
| BLOCKED | a round the engine refused to advance (no `next:` line); report the carried reason to the user and let them decide — never silently override the plan |
| branch blockers persist | implicit fail-open — stop + report; the branch is preserved and the user decides (the branch line carries its own closure through the engine's next face) |

**Fail-open vs BLOCKED convention**:

- **BLOCKED**: explicit terminal state; requires user intervention to recover.
- **implicit fail-open**: node-level failure (not in digraph); flow stops + reports to user.
