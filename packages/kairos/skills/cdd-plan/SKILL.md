---
name: cdd-plan
description: Independent plan-writing orchestrator -- Node-anchored flow with digraph as single control-flow source of truth. Writes the plan document from the approved spec in this session, backfills the design spec on substantive drift before authoring, commits the authored plan before the review-fix loop only when the document root is tracked in git (an untracked document root lands the plan on disk as the fact), and runs the loop following the engine's next face — the engine's next directive carries the pipeline continuation. Callable standalone; invoke as kairos:cdd-plan（pi：/skill:cdd-plan）.
---

# Kairos CDD-Plan

## Flow Digraph

```mermaid
flowchart TD
  A[backfill-design] --> C[author-plan]
  C --> S[run-cdd-docs-review-session]
  S --> D{doc-tracked?}
  D -->|tracked| K[commit-plan]
  D -->|untracked| W[waiting-approval]
  K --> W
  W --> R
  subgraph L[NEXT-LOOP]
    R[review-round] -->|fix| F[fix-round]
    R -->|backfill?| B[backfill-document]
    F -->|review| R
    F -->|backfill?| B
  end
  L -->|until next is terminal| L
  L -->|no next| Z2((BLOCKED))
  B --> W
```

## Node Definitions

### `backfill-design`

- **Do**: Read the approved spec, draft the plan from it, then check that draft against the approved design. Substantive drift (factual error / missing constraint / a new implementation step the design does not cover) → **backfill the design spec first** — revise the spec + record the drift — so spec and plan agree before plan-review (the design-backfill rule). Cross-phase matters still backfill to the parent charter per Boundary rules
- **Read**: approved spec + the design decisions landed in this session
- **Exit**: spec ↔ plan consistent → `author-plan`
- **Fail**: Entering plan-review with an un-backfilled drift → violates the design-backfill rule

### `author-plan`

- **Do**: Write the complete plan document to `docs/kairos/plans/YYYY-MM-DD-<feature>.md` — generate the canonical skeleton first (`npx -y @oscaner-skills/cdd-engine@latest schema get plan --output skeleton <target path>`) and fill its slots in place; the structure stays as generated. Plan header MUST carry the document identity in its front-matter `slug:` key, **inherited from the approved spec it plans** — the same value the spec carries, so spec and plan resolve as one run (the generated skeleton emits the `slug:` key for you to fill). The plan declares no attribution key of its own: its program chain is implied by the identity document of the same slug, so a program attribution resolves through that chain (workspace plan record → the plan's `slug:` → the identity document of that slug, read through its own attribution — a phase-spec's `program:`, or, for a charter / single-spec, its own inventory), the plan record being the first hop of its program chain. Plan assertions stay inside what is judgeable while the code does not yet exist — task boundaries, wave edges, acceptance conditions, frozen consumer-surface bytes; per-module delivery attribution is not one of them, arriving in the implement round and judged by the wave review against the real diff. Registered disciplines bind while filling: `facets-before-filling` · `one-todo-per-sentence` · `count-is-not-identity`.
  - **Constraints** — the `## Constraints` section declares the constraint surface the implement child reads — zero separately materialized constraints file; declaring no constraint rows never blocks a dispatch — no silent fallback, no phantom rules file.
  - **Dependencies** — declare each task's dependencies as the single directed edge in its task record's `#### DependsOn` section — one line of comma-separated task ids under that heading (any existing task id; forward references are legal; `none` = the explicit no-dependency declaration); the declared edges group the tasks into dispatch waves.
  - **Task sizing** — a task is the work one context window holds; when a task does not fit, split it, and each half must still be verifiable on its own.
  - **Wide refactors** — a mechanical change whose blast radius runs across the whole tree does not belong in one green slice: expand → migrate → contract, with the edges expressed by the existing `#### DependsOn` sections — no new field, no new slot.
  - **Appending work** — work that surfaces after the plan has been reviewed enters as new tasks, and every appended task's layer lands strictly later than the last dispatched wave's layer — the dispatch record has already written that wave's task set, so a task merged in afterwards leaves one wave with two readings. The object is the layer, not the identity of an edge's target: the wave rows a `cdd inspect board` run renders are the layers of the dependency graph as it stands today, while the plan record keeps the wave keys of the day, so an appended task hung off an earlier layer re-wraps an already-closed wave into a fresh layer and the board shows work already built as current. A set appended in one pass may chain inside the appended group — the chain grows forward from the layer after the last dispatched wave — while `DependsOn: none` belongs to the first wave alone. The threshold is structural, and it is why no gate catches this: no mechanical rule rereads a closed wave's layer — a wave that has closed is settled and is never re-entered, so a re-wrapped wave lies outside what such a rule reads at all, not merely beyond what it judges, and this discipline is what closes the case; never rewrite the content of an already-closed task (a closed wave's content is history — later work enters as a new task); a user adjudication that re-scopes a closed task is the one exception and lands under Plan write authority (I3); an appended task declares its `Acceptance` exactly like any other. **Append's first action is off the tree**: the plan is the very input the round that surfaced the work is reading, so an in-place edit would make that round close as `doc-drift` — land the draft where that round reads nothing (a `/tmp` file or one under `scratch/`), and once the tree is clean write the plan in one pass.
    - **The freeze point** — the RECORD's own form, and only that. The difference between the plan and what was delivered is recorded in the phase record — one difference to one section, a fenced block of three lines, `delivered-as: <task id>`, `planned: …`, `built: …`, one per line — appended and never rewritten; the records directory is outside the document world, so writing it moves no digest and re-books nothing. **Four cases, one line each, and no fifth name for any of them:** **empty (no difference)** — a wave closed and the plan matches what was delivered, so the record carries no `delivered-as:` section for that task; **unchanged (the difference is already recorded)** — a section is written and no new deviation has appeared since, so that section is untouched, byte for byte; **one-to-many (one task, several deviations)** — one section per deviation, appended in the order they happened, never merged and the earlier section never rewritten (a single deviation is this case's one-member form); **missing field (a block with no end of life)** — a task block never dispatched has no freeze point, so the record carries no section for it and that block stays correctable by later knowledge. What a frozen block IS, and what a finding landing on one may do with it, belongs to the `Frozen block` discipline in this document's `## Disciplines` — read it there; this bullet keeps the record's form and restates none of it.
  - **Write authority** — cross-task adjudication surfaced later (user adjudication / phase-level re-scope) is handled by the orchestrator under Plan write authority (I3): it amends the target task's `#### Objective` / `#### Files` / `#### Consumes` / `#### Produces` / `#### Steps` / `#### Acceptance` / `#### DependsOn` sections directly — the reserved-section set, which is the whole face that authority covers, and the only place this file enumerates sections at all.
  - **Citations** — the plan owns the work item (`- Modify: <path>`); a coordinate is a sight line a task may carry and never the substitute for one, and no gate reads its accuracy — the default stays a pin, so a task names the file it changes or a colocated pin, and a coordinate, where one is written, is a way of finding that place rather than a second statement of it. A reading's subject is the write surface of the task that owns it, and four clauses each stand on their own: every hit the reading reports lies inside that task's `Files`; `Steps` and `Acceptance` cite the same reading with one spelling; two readings are never merged into one; and one reading never mixes two faces. A `Files` line no reading judges is a task not finished. Each of the five `Files` verbs carries its own sentence with its own polarity, written as a command plus that command's failure shape: a `Modify:` path must be hit by `git ls-files <path>` and a miss is the failure; a `Create:` path must not be hit and a hit is the failure; a `Delete:` path must be hit — a path that does not exist cannot be deleted, so it sits with `Modify:` and never with `Create:`; a `Test:` path must be hit, because the test file is that reading's home on the tree; and an `Other:` line says on the same line why it is none of the first four, then passes the same existence check. Two tasks in one wave never co-write a file: a conflict narrows the write surface rather than moving a dependency. A reading never requires a later wave to finish; the part that depends on later delivery is rewritten as what this task can judge plus one written expectation of red. A zero-change acceptance is a condition — `git diff --stat … -- <path>` comes out empty and the path is named — because a number and a diff are facts a tool answers, never prose. And a reading that declares zero hits is written as one command plus that command's failure shape — `rg` answers empty stdout with exit 2 when the path does not exist and exit 1 when there is no hit, so the exit code is what the reading checks — and that same sentence says what the rule is not: `Step checkable` is the skeleton's field anchor, while this bullet is a writing rule, the same name for two different things, and nothing here names a path.
  - **Files granularity** — a `**Files:**` entry is a slice token or an exact path; a slice token is a trailing `/` behind at least one non-empty segment, and the bare `/`, an empty segment (`docs//`) and a pattern (`<slug>/`) declare no slice. A slice is the segment that guards one invariant, not an arbitrary directory, so the coarse form carries the plan's claim; an exact path is reserved for an entry that must not be guessed — the composition root, a rewired config, the file a pin lives in, a file whose name is itself the contract.
  - **Entry-level `Consumes` / `Produces`** — name the slice's public door and its data-face constants, never every module: one `Produces` claim then answers to one entry a review can spot-check, not a module roster.

  **One fact, one statement.** When two sections need the same fact, one of them states it and the other points at that statement — a restatement is a second copy that only one of the two will get updated, and the gap is then found one round at a time.
  - **pin** — one fact points to one place: a behavior claim cites a colocated pin, a closed set reports its declaration site plus a member table read from that site, and a precondition names the accessor instead of restating its internals; a module-level symbol is written `<path>#<SYMBOL>`, a class member `<path>#<Class>#<member>`, and a line coordinate is not a pin
  - **count** — a count carries no mechanical face — no census registry exists and no gate compares the value; a bare integer plus a count unit in prose is the writing convention, not a refusal — while an arithmetic over live counts still is; naming the guard that maintains the value is the reason for the reference, not its form
  - **narrative** — a present-tense description of the tree as it stands belongs to neither document: what belongs to the plan is the work item (`- Modify: <path>`); the condition that must hold belongs to the spec, so restate such a description as that condition; and a coordinate is neither — never the substitute for a work item and never an assertion, so a plan may carry one as a sight line while in a spec its occurrence is a writing observation a docs-fix round deletes

  Rows written from this plan keep the same discipline the charter's rows keep — one line asserts, the record explains: the row carries the identity, the single-sentence conclusion, the status and the relation, and the reasoning lives in the record the row names, never beside the assertion.

  A summary this plan carries — a conclusion row, a criteria list, a one-line verdict — points at the clause or the document that owns the criterion, by its number or its path, and never restates the criterion it points at.

  **Who may write this document.** Authoring the plan stays the orchestrator's — it is written in this session, and the reason sits in the session, not in a brief a subagent could be handed. A dispatched round holds the plan's content face read-only, while its structure face — its Task id set and every task's `DependsOn` set — stays the orchestrator's and is snapshotted by the engine at dispatch.
- **Read**: approved spec + `backfill-design` output + the plan's structural contract (the same structure fact the review reads)
- **Exit**: File written → `run-cdd-docs-review-session`
- **Fail**: Schema read fails or the draft plan is unusable → BLOCKED (missing plan input)

### `run-cdd-docs-review-session`

- **Do**: Import `/kairos:cdd-docs-review`（pi：/skill:cdd-docs-review） and run its author-side self-check mode over the just-written plan — on the tracked arm before the commit, on the untracked arm before the document lands on disk as the fact; it lands the self-check verdict. This variant's supplement holds what the procedure leaves to the flow — the five checks, substance first: (1) **coverage** — every approved-spec requirement maps to a task; (2) **step decidability** — each step lets the implementer write exactly one reasonable thing (a line that decides nothing, or a signature-and-tests-determined transcript, is a defect); (3) **consistency** — task ids / `DependsOn` edges / naming agree; (4) **failure-mode coverage** — every failure mode the spec implies has a task whose checkable exercises it; (5) **proportion** — the plan is not many times the length of the spec it implements. Then the mechanical tail: zero leftover `:::fill` markers and zero unfilled `<>` skeleton fields — the check is about unreplaced skeleton slots, never about a placeholder inside prose. Issues found are fixed inline on the same file; this is a self-check inside this flow before the commit or the landing, not a review round (no `next:` dispatch, no findings carrier).
- **Read**: nothing before the import
- **Exit**: verdict landed → `doc-tracked?`
- **Fail**: Target skill missing → BLOCKED (install kairos — see the kairos README's installation table); an unresolvable defect needing design input → BLOCKED (missing plan input)

### `doc-tracked?`

- **Do**: Determine whether the document root is tracked in git with one check over the whole root — `git ls-files -- docs/kairos/`: non-empty output ⇒ `tracked`; empty output ⇒ `untracked`. The question is the root's index membership, asked once for the repository and never per file and never an ignore check, so a newly written file in a tracked root is still `tracked`.
- **Read**: the document root `docs/kairos/` (one answer per repository)
- **Exit**: index entries exist → `tracked` ⇒ `commit-plan`; none exist → `untracked` ⇒ `waiting-approval`, leaving the document on disk as the fact with no commit
- **Fail**: the check command cannot run (git unavailable) → report and take the `untracked` arm (fail-open, never block the user's flow)

### `commit-plan`

- **Do**: On the tracked arm only — `git add` the plan + one conventional commit, so the authored plan commits before the first review round and the tree is clean when the review is dispatched.
- **Read**: The plan file path (a new file in a tracked document root belongs in this commit)
- **Exit**: Commit complete → `waiting-approval`
- **Fail**: Git error → report + fail-open (do not block user plan review)

### `waiting-approval`

- **Do**: Submit the flow's own plan document to the author and stop — the unique approval stop of the `Approval gate` discipline. The submitted line declares the document's authorship plainly: `this document was written by the orchestrator in this session`, and points the author at the `next:` value `cdd inspect board --plan <path>` prints (`cdd inspect board --spec <path>` where the document is a spec), then waits for an explicit approval. A self-check grants nothing and an empty answer is not a licence: dispatch only after an explicit approval.
- **Read**: the document + the `next:` value `cdd inspect board --plan <path>` prints (the board's `next:` line)
- **Exit**: author approved → `review-round`; one approval authorizes the engine's `next:` face along this document line's review and fix rounds to closure, and the approval is invalidated only when the orchestrator itself rewrites the document through `backfill-document` and returns here
- **Fail**: author refuses approval → stop + report (no dispatch)

### `NEXT-LOOP`

- **Do**: Run the review-fix rhythm for the authored plan as the compound subgraph node above the inner dispatch rounds — one review pass per dispatch, with the inner nodes `review-round`, `fix-round` and `backfill-document` carrying each hop's own dispatch. Fixes dispatch via the fix round — never an in-place edit as a substitute; a BLOCKED/TIMEOUT round's carried reason is reported, never overridden. Closed waves are history: a finding that lands on the content face of an already-frozen task block is answered where the `Frozen block` discipline says it is answered. Approval of the plan follows the `Approval gate` discipline. The plan's rounds book on the document ledger — this flow dispatches no wave round and routes no branch, so the document line is the one that carries what it did.
- **Read**: the full stdout — the review conclusion, the findings handoff path, and the engine's `next:` face
- **Exit**: the engine's `next:` line is the only instruction — read it, follow the next line literally, and never derive the next state from what the loop looks like it ought to do. The hub carries the two pinned loop conditions on its own out-edges: the `until next is terminal` self-loop keeps the loop alive while the route does, and `no next` ends at the `BLOCKED` terminal. The engine derives one of four outcomes and prints which on `next:`, so the four below are read as recognition, never as a judgement to make — a route that returned a blocker gets one confirming review once its fix has landed, and a `next:` naming another review is that confirmation, not a finding that the plan is still wrong; a warn-only round closes after its fix, that fix landing then ending the review and approving the plan; a round that raised neither blocker nor warning closes with no fix round; and a plan edited in place during the loop — the orchestrator's backfill, not a fix round, routed through `backfill-document` — makes the engine answer `doc-drift`, so that plan is re-reviewed before another verdict counts. Two departures are out of bounds: never step ahead of the line by closing on the expectation that the loop must be done, and never run an extra round on the expectation that another review is still owed; a route that leaves the loop ends this skill's flow
- **Fail**: Re-running a review after a closure conclusion → violates Review convergence (stop + report)

### `review-round`

- **Do**: Dispatch the review round on the current ref — `npx -y @oscaner-skills/cdd-engine@latest round review --type plan --plan <path>` — and read the findings handoff path it hands back. One review pass per dispatch; a BLOCKED/TIMEOUT round's carried reason is reported, never overridden.
- **Read**: the full stdout — the review conclusion, the findings handoff path, and the engine's `next:` face
- **Exit**: follow the engine's `next:` line — `round fix` → `fix-round`; `backfill?` → `backfill-document`; a terminal `next:` leaves the loop and ends this skill's flow
- **Fail**: the round reports no output or a refusal → report the carried reason (BLOCKED; no override of the engine's answer)

### `fix-round`

- **Do**: Dispatch the fix round with the findings path the review round printed — `npx -y @oscaner-skills/cdd-engine@latest round fix --type plan --plan <path> --reviews <findings path>` — and never substitute an in-place edit; a BLOCKED/TIMEOUT round's carried reason is reported, never overridden.
- **Read**: the full stdout — the fix conclusion and the engine's `next:` face
- **Exit**: follow the engine's `next:` line — `round review` → `review-round`; `backfill?` → `backfill-document`; a terminal `next:` leaves the loop and ends this skill's flow
- **Fail**: the round reports no output or a refusal → report the carried reason (BLOCKED; no override of the engine's answer)

### `backfill-document`

- **Do**: Land the orchestrator's own mid-loop rewrite of this document through the state its incoming edge selects; this rewrite invalidates the approval and always returns through `waiting-approval` for a fresh approval. **State 1 — entered from `review-round`**: while that review round is still in flight, kill the review-round child, land the backfill (tracked arm: one standalone commit; untracked arm: on disk as the fact), pass through `waiting-approval`, and dispatch `review-round` again; the stale in-flight record is cleared by the next dispatch along the existing `--cutover` takeover path and the abort books on the existing killed-attempt count — no new engine abort or withdrawal contract is added. When the review round finished with `next: round fix`, the backfill makes the document drift outrank the pending fix, so the pending fix hop is void and `review-round` is dispatched again after `waiting-approval` instead of running `fix-round` (saving the pending fix round). When the finished route was on the exit side (no findings, due to close), the backfill makes the document drift reopen through the existing exit-side reopen, so after `waiting-approval` `review-round` is dispatched again. When the backfill changes no document bytes, no drift pair forms and the flow continues as normal with no new review round. **State 2 — entered from `fix-round`**: land the backfill, pass through `waiting-approval`, and dispatch `review-round` through the existing exit-side drift reopen, carrying the `doc-drift` reason when the post-fix route is still review.
- **Read**: the user's ruling or backfill + the document + the drift state
- **Exit**: backfill landed and re-approved at `waiting-approval` → `review-round`
- **Fail**: tracked-arm backfill not landed as a standalone commit, or a write error → stop + report

## Disciplines

### Invocation discipline

- **Applies to**: `backfill-design` · `author-plan` · `run-cdd-docs-review-session` · `doc-tracked?` · `commit-plan` · `waiting-approval` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Launch every invocation in the background, await its completion notification without polling, then read the whole output once before anything else touches that file — a later query rereads what the flow already holds and is never the first read. A round that takes the tree is dispatched like any other: left in the foreground it is killed, not slow, and the in-flight record it leaves behind blocks the next dispatch. That refusal names who blocks, so the reader judges liveness at that line and never by re-running the command: a live holder is identified there, a holder that is gone prints no identity instead, and an unreadable record names its own damage. Every shape that is not a live holder carries the `--cutover` step that takes it over, and a live holder is refused whatever the flag says. The read commands (`inspect board` · `base` · `schema` · `inspect check`) and the previews take no lock and write no record, so the only thing they cost in the foreground is their own running time.
- **Reason**: A filtered first read is what a step that never ran looks like when it wants to look decided — whatever lines survived will still answer something.
- **Authority**: words:CDD_BLOCKED:

### Dispatch boundary

- **Applies to**: `backfill-design` · `author-plan` · `run-cdd-docs-review-session` · `doc-tracked?` · `commit-plan` · `waiting-approval` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Carry every verification and build invocation to completion inside the turn that launched it — a dispatched child never ends its own turn to await a background task it started, and the launching side certifies success by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0. That contract is booked by line, not by process: a round this flow dispatches lands one row on the ledger its line belongs to, and a row is read by its `end.cause`, never by an exit code, because a row exists only where occupancy returned `ran` — the killed attempt books no row, so a missing row is a kill and never a counter-example to booking.
- **Reason**: A child that ends its turn to wait is terminated before the notification arrives, so the round dies half-finished while still looking successful.
- **Authority**: words:status:

### Round rhythm

- **Applies to**: `doc-tracked?` · `commit-plan` · `waiting-approval` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: One review pass per dispatch; a fix round re-enters the review while the route is not done; on the tracked arm every commit this flow owes lands before the review round it precedes, and ensure the working tree is clean before entering review (dirty → BLOCKED) — on the untracked arm the document lands on disk as the fact and the tree stays clean without a commit; the orchestrator writes no tree during a dispatch.
- **Reason**: A review round reads the document body as dispatched, so on the tracked arm a round dispatched over uncommitted work judges bytes no commit carries and the fix that follows lands on top of a document the review never saw; on the untracked arm the document on disk is the fact and git sees nothing to stage.
- **Authority**: words:status:

### Approval gate

- **Applies to**: `commit-plan` · `waiting-approval` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: The unique approval stop is the `waiting-approval` node: only a hop that passes through that node stops for the author's approval, and a hop that does not pass through it is treated as already approved and dispatches directly. At `waiting-approval`, submit this flow's own document to the author and stop; dispatch only after an explicit approval. The approval is the author's, and the author is the only party in this flow who can give one; what the author approves is the content and direction the orchestrator authored in this session before the first review round, and one approval authorizes the engine's `next:` face along that document line's review and fix rounds to closure (a terminal `next:`) — it still does not authorize the document's finished state itself, and does not authorize any round outside that document line. That approval is invalidated only when the orchestrator itself rewrites the document — a user adjudication or backfill the orchestrator lands, routed through the `backfill-document` node back to `waiting-approval` — and then the flow waits for a fresh approval at `waiting-approval`. The submitted line declares the document's authorship plainly: `this document was written by the orchestrator in this session`, and points the author at the `next:` value `cdd inspect board --plan <path>` prints (`cdd inspect board --spec <path>` where the document is a spec) rather than at a command retyped into this prose — a second spelling of "which round is next" is a second home for that fact. A self-check grants nothing: the author-side pass over the document writes it, carries no findings and reports no status, so it is never the source of a dispatch. Nor is an empty answer a licence — when the printed value names no round that can be dispatched, there is no round to authorize, and this gate asks the author to approve nothing.
- **Reason**: The approval is the author's, given to the content and direction authored in this session; one approval covers the `next:` face's review and fix rounds to closure, so a gate that stops again over review-fix writes asks for an approval already given, while a document the orchestrator rewrote itself or one with no recorded approval leaves the author unasked — and a round authorized by a general continue is a round nobody approved.
- **Authority**: human-gate

### Write authority

- **Applies to**: `author-plan` · `waiting-approval` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Creation stays the orchestrator's: the flow's own documents are written in this session, never handed wholesale to a subagent that holds only a brief. A dispatched implement or fix round writes code and the tests it writes in place, so a document's content face is read-only to it — a finding that needs a document edit does not land in that round: it leaves the round's findings with its `fix` cell reading `needs-document-edit`, and the orchestrator batches it onto that document's own line. The structure face — the skeleton the engine generated and the section set the document is built on — is never the round's: the engine snapshots it at dispatch and judges hard on a round-internal change.
- **Reason**: An in-place edit moves a document's digest off the version the review recorded, so the engine answers `doc-drift` and hands the same face back — the round is judged twice against two different documents.
- **Authority**: procedure:self

### Failure face

- **Applies to**: `backfill-design` · `author-plan` · `run-cdd-docs-review-session` · `doc-tracked?` · `commit-plan` · `waiting-approval` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: Keep this skill's own cross-node failure handling in the Failure Modes table as its single source, and let a node's `Fail` element state only that node's local behaviour; cross-skill shared failure rules live in their discipline family.
- **Reason**: Two homes for one failure give the same round two answers, and the one the reader finds is not the one that was maintained.
- **Authority**: failure-modes:self

### Frozen block

- **Applies to**: `author-plan` · `waiting-approval` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: A task block freezes when its task set first closes: from that moment not one of the block's existing bytes changes, appended lines included, and the freeze is monotone — a recomputed wave, a reopened wave or a new layer beneath it unfreezes nothing. The frozen face is the block taken as one continuous run of bytes — its heading line through its last line, every section inside that range included and nothing filtered out by section name. A dispatch declares the frozen set it was given, and that declared set is the whole of what an adjudication may assume: a block the declaration does not name is not frozen, whatever the plan's own task set says. A finding that lands on a frozen block has two dispositions and no third: append a difference section to the phase record, or carry the work as a new task on the same document's line — the block itself is never brought into line with what was built. A difference is read on one of two routes, and the program's own shape picks it: a program with a charter reads it through the phase `Record` cell's checked relation, whose target file must exist; a program with no charter — a single-spec one included — reads it through the two-way pointers between its record at `docs/kairos/records/<slug>.md` and the spec and the plan, the record's header naming those two documents as the only sources it is read against; the records directory lives outside the document world, so no phase cell points at it, and the phase cell stands in for the pointer form on no program.
- **Reason**: The record is the only artefact that can prove the plan once diverged from what was delivered; a block rewritten in place leaves nothing to compare, so the divergence would be recorded nowhere.
- **Authority**: words:plan-freeze:

### Review convergence

- **Applies to**: `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: a review closes by its conclusion (APPROVED / CHANGES_REQUESTED / REVIEW_FIX); the loop advances by the engine's `next:` face, never by orchestrator guesswork. A mid-backfill or a user adjudication that lands governs over the suggestion (current world state wins). Fixes always dispatch via the fix round; the orchestrator must not edit in place as a substitute; on the tracked arm a fix commit opens a new review, and on the untracked arm the fixed bytes on disk open it at the next dispatch — never a re-run of a closed one. Two lanes, and no borrowing between them: a decision the human states lands on the page, because it exists nowhere else; a finding a review names lands in the sidecar and is applied by the fix round, because an in-place edit moves the document's digest off the version the review recorded, so the next dispatch is handed the same face again and the shortcut costs a round and changes nothing.
- **Reason**: A loop steered by anything other than the engine's `next:` face re-runs a round that already closed or skips one that was owed, and an in-place edit spends a round without advancing the document.
- **Authority**: words:status:

### Mid-flight backfill

- **Applies to**: `NEXT-LOOP` · `waiting-approval` · `backfill-document`
- **Rule**: a user-raised backfill of charter/spec/plan docs surfaced while a dispatch is in flight lands through four ordered steps on the current call's return: (1) **land immediately** — hot context, no deferral; (2) **land on its own** — on the tracked arm commit it as a standalone change, never mixed with implementation commits, while on the untracked arm it lands on disk as the fact; (3) **pause the loop until clean** — on the tracked arm an uncommitted backfill trips the next review's entry gate (dirty → BLOCKED), while on the untracked arm the tree stays clean; (4) **audit in-band on resume** — the next review audits the backfill in-band; a backfill rewriting the current task's own plan/spec text routes through the orchestrator's plan write authority.
- **Reason**: A backfill deferred past the call that raised it loses the hot context, and one mixed into implementation commits makes the review judge bytes the backfill's own round never saw.
- **Authority**: words:status:

### Ruling landing

- **Applies to**: `NEXT-LOOP` · `review-round` · `fix-round`
- **Rule**: when a fix dispatch needs a ruling on a finding, the ruling lands at the sidecar path the engine prints in `next:`; the orchestrator never derives that path itself. When the engine prints `none`, there is nothing to land: a sibling file whose name is not the one printed is not an input, never fetch it from disk yourself.
- **Reason**: A path derived rather than printed is a second home for the engine's own fact, and the ruling it lands on is not the one the round was dispatched for.
- **Authority**: words:next:

### Document commit discipline

- **Applies to**: `commit-plan` · `waiting-approval` · `NEXT-LOOP` · `review-round` · `fix-round` · `backfill-document`
- **Rule**: on the tracked arm (the document root is tracked in git) the authored document commits before the first review round and each fix round commits its own changes, so approval closes the loop on a committed state; on the untracked arm the authored document and each fix round land on disk as the fact, with no commit and the tree clean; do not wait for dev merge. On the tracked arm a fix round's terminal state is three facts together: the document changed by the number of rulings it declares, the working tree clean, and one commit — a round that never landed is not a round that found nothing to do. A git commit error reports and fails open: tracked arm only — on the untracked arm the document lands on disk and no commit runs; do not block user review.
- **Reason**: A document approved over uncommitted work is a document no review read, and a commit error that blocked the user would trade a local tooling failure for a stuck flow.
- **Authority**: words:doc:

### Round failure handling

- **Applies to**: `NEXT-LOOP` · `review-round` · `fix-round`
- **Rule**: a completed round with no `next:` line that is neither BLOCKED nor TIMEOUT is HARD_ERROR — report the carried reason and re-run the same command to continue.
- **Reason**: A round that ended without a next line leaves no round to dispatch, so the carried reason is reported and the same command is re-run.
- **Authority**: words:status:

## Invariants

| # | Invariant |
|---|---|
| I3 | **Plan write authority** — the plan's writes discriminate by trigger: review findings land through the fix round dispatch only; a user adjudication or durable backfill lands through the orchestrator's own standalone commit on the tracked arm (the document root is tracked in git), or on disk as the fact on the untracked arm, amending the target task's data fields directly; fix/implement agents hold zero plan-structure authority and no content-face authority either — their write surface is the write-authority clause above, code and the tests a round writes in place, with the plan's content face read-only. The reason is one line: an in-place edit moves the plan's digest off the version the review recorded, so the next dispatch is handed the same face again — the rule lives in the `Review convergence` discipline |

## Failure Modes

| failure | behavior | reason |
|---|---|---|
| Entering review with an un-backfilled drift | Violates the design-backfill rule — stop + backfill first | Spec and plan must agree before review |
