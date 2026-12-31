---
name: cdd-code-review
description: Reviews a code change on one face family. One procedure serves two consumers — a dispatched wave or branch review round (findings into the round's carrier, status derived by the engine, nothing printed) and the author-side self-check an implement or fix round runs on its own commit (defects fixed in place, no carrier, no status, nothing printed). Both modes call the upstream mattpocock-skills code review for its two axes and judge the change against the clean-code-as-document concept and the face's tier rows, lens vocabulary and axis questions. One-pass procedure, no self-loop.
user-invocable: false
---

# Kairos CDD-Code-Review

## Flow Digraph

```mermaid
flowchart TD
  A[read-scope] --> B[run-mattpocock-code-review-session]
  B --> C[judge]
  C --> D{defect?}
  D -->|clean| E((APPROVED: clean))
  D -->|defect found| F[carry]
  F -->|dispatch round| G((findings carried))
  F -->|author-side self-check| H((defects fixed in place))
  A -->|missing input| X((BLOCKED: named blocking reason))
  B -->|upstream missing or input unreadable| X
  C -->|unanswerable question| X
  D -->|incomplete judgement| X
  F -->|refused carrier field| X
  X -->|return to judge| C
```

## Node Definitions

### `read-scope`

- **Do**: Read the scope the judgement rests on, per mode. **Dispatch review round** — read this round's branch file `branches/<TARGET_TYPE>.md` (the file's name is the round's target type, `wave` or `branch`, with no mapping table between the two) and the inputs the round context names for this face: the fixed point / `BASE_BRANCH`, the standards source, the spec source, and on the wave face the wave brief at `INPUT_WAVE_BRIEF`. **Author-side self-check** — read no branch file and ask the user nothing; the scope is this round's own commit (`HEAD~1..HEAD`, committed to the current branch before this check runs) plus the inputs the round context carries: the spec source handed by name per round — an `implement` round hands `INPUT_WAVE_BRIEF`; a `fix` round hands `INPUT_REVIEWS` plus whichever of `INPUT_WAVE_BRIEF` · `INPUT_PLAN` · `INPUT_SPEC` are present, and an absent optional line is not handed, so each round has a required input and the Spec axis is never dropped for want of a source — and the standards source, which is the repository's own writing-standards documents (`AGENTS.md` · `CODING_STANDARDS.md` · `CONTRIBUTING.md` and the like) plus this procedure's `docs/clean-code-as-document.md`.
- **Read**: the round context; `branches/<TARGET_TYPE>.md` (a dispatch review round only); the changed surface; the standards source and the spec source
- **Exit**: the three upstream inputs — the fixed point, the standards source and the spec source — each resolve to readable bytes → `run-mattpocock-code-review-session`
- **Fail**: a required input cannot be resolved → BLOCKED (name the missing input; a judgement is never invented from a missing input)

### `run-mattpocock-code-review-session`

- **Do**: Both modes walk this node. Call `/mattpocock-skills:code-review`（pi：`/skill:code-review`）by name and hand it only the upstream two axes (Standards / Spec) and three inputs — the standards source (the repository's writing-standards documents plus this procedure's `docs/clean-code-as-document.md`), the spec source (`read-scope` named it for this round), and the fixed point (a dispatch review round takes the fixed point the round context names; the author-side self-check takes `HEAD~1`). Copy none of the upstream flow, ask the user nothing, and never degrade silently.
- **Read**: the three inputs `read-scope` resolved; the upstream `mattpocock-skills:code-review` procedure
- **Exit**: the upstream two-axis report is in hand → `judge`
- **Fail**: any one of the three inputs is unreadable → BLOCKED (name which of the three is missing); the upstream skill is absent → BLOCKED (report that `mattpocock-skills` is missing and the install line its README carries)

### `judge`

- **Do**: Take the upstream two-axis report first. **Dispatch review round** — then answer the branch file's axis questions and its `## Lens vocabulary` closed-set questions one by one, in the order the branch file states, against the same reading, and grade each finding on this procedure's calibration block. **Author-side self-check** — read no branch file; judge the changes of this round's commit against the four points of `docs/clean-code-as-document.md` (the write-surface boundary, the same-file mirror ban, self-explanatory code, and the round-end self-check). Both modes judge those four points.
- **Read**: the upstream two-axis report; this round's branch file (a dispatch review round only); `docs/clean-code-as-document.md`
- **Exit**: both upstream axes reported, the four concept points judged in either mode, and (a dispatch review round) every branch question answered → `defect?`
- **Fail**: a question cannot be answered from the inputs the round context named → BLOCKED (report the question and the input it needs)

### `defect?`

- **Do**: Gate on the judgement — any axis finding, any unanswered question, or any of the four points unmet sends the round to `carry`; a judgement with none of those ends it at the clean terminal.
- **Read**: the judgement record
- **Exit**: clean → the APPROVED clean terminal; any defect → `carry`
- **Fail**: the judgement record is incomplete → BLOCKED (return to `judge` before gating)

### `carry`

- **Do**: **Dispatch review round** — one finding per defect, each carrying its summary, the severity this procedure's calibration block assigns (the two tiers in ## Invariants, I7 blocker and I8 warn, and the tail's obligations there), and the `lens` word this round's branch file declares, taken from the question that raised it. The carrier's field set is the one the prompt's `### Handoff schema` declares — severity · lens · section · line · summary · fix · impact · regrade · contract · evidence — with no field added; the node a finding came from is written into this round's `OUTPUT_REPORT`, never into the carrier. Write the findings into the round's findings carrier (`OUTPUT_HANDOFF`) and stop. **Author-side self-check** — fix the defect in place inside this round's write surface and read the touched code back, then land those fixes as a separate fix commit on top of this round's commit; there is no carrier, no status and no printing here. **A finding names its class, not one instance**: when the defect is a kind, list every instance proved and carry the one command that enumerates them.
- **Read**: the judgement record; the carrier schema the prompt's `### Handoff schema` declares (a dispatch review round only)
- **Exit**: findings written → the `findings carried` terminal (dispatch review round); defects fixed in place with the fix commit landed → the `defects fixed in place` terminal (author-side self-check)
- **Fail**: the carrier refuses a finding (a required field missing or mistyped) → BLOCKED (report the refused field, never a carrier the schema does not accept)

## Invariants

| # | Invariant |
|---|---|
| I1 | **One home for the judgement** — the two upstream axes, the four points of `clean-code-as-document`, the tier rows, the lens vocabulary and the axis questions are stated once, here and in each branch file; a call site takes each from its one home instead of restating it |
| I2 | **The reviewer never judges its own round** — in a dispatch review round the status is derived by the engine from the findings carrier, and nothing is printed |
| I3 | **One reviewer per round** — a round runs one agent and never fans out into parallel sub-agents |
| I4 | **A missing input is reported, never filled in** — a missing fixed point, standards source, spec source, or an absent upstream skill, is a BLOCKED round |
| I5 | **No second vocabulary** — the lens word set is this round's branch file and the severity scale is this procedure's calibration block, so a call site that restates either ships a second copy |
| I6 | **The self-check fixes, it does not record** — an author-side self-check lands its fixes in place and in a separate fix commit, and grants no approval: the downstream review still has to happen |
| I7 | `blocker` — the finding does: the functional result departs from expectation or sows a functional defect, because the bytes, exit code or rendering a consumer receives contradict the declared contract, or a legal input reaches an undeclared outcome — a declared acceptance gate, contract or prompt violated where the consumer can see it, a legal input escaping the declared failure face, a gate that fails or a suite that can never go red, or a security or privacy defect. A blocker owes a reproducible scenario: the legal input or condition → what actually happens → what was expected, and a non-blank `evidence.repro` a reader can re-run |
| I8 | `warn` — the finding does not change this round's functional result: it leaves the next person believing the wrong thing (debt — a duplicated policy, a stale docstring, a missing coverage case — a misleading claim, a gap nobody verifies, dead code that tempts a later reader) or it is pure expression outside the exemption, and it owes the consequence — who will take which step wrongly, and when |
| I9 | within one run a defect already graded in the same class keeps that grade |
| I10 | crossing grades names its reason in the finding |
| I11 | the reviewed change is a vision rather than an exhaustive enumeration, so behavior it is silent on is judged by what a reasonable reader would expect, its silence is not permission, and a finding's severity grades that expectation rather than whether the text mentions the trigger |
| I12 | before the verdict, list every behavior considered and set aside as outside the reviewed scope, one line each with the reason, nothing set aside dropped silently, and an empty list meaning nothing was set aside |
| I13 | report every axis separately and never merge several axes into one 'most severe' finding, because a cross-axis ranking hides which axis the finding speaks for |
| I14 | acknowledge what was done well before listing findings, since accurate praise earns the rest of the report its trust |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| a required input (the fixed point, the standards source or the spec source) is unreadable | BLOCKED (named input) | a judgement invented from a missing input is worse than none (I4) | report which input is missing; the round re-dispatches once it is named |
| the upstream `mattpocock-skills:code-review` skill is absent | BLOCKED (upstream missing) | the two axes are the upstream procedure's, and a copy of its flow would be a second home | report that `mattpocock-skills` is missing and the install line its README carries |
| a question this round's branch file lists cannot be answered from the named inputs | BLOCKED (unanswerable question) | an unanswered question is never a pass | report the question and the input it needs |
| the judgement record is incomplete at the gate | BLOCKED (incomplete judgement) | a partial judgement cannot route clean or defective | return to the judge node and finish the judgement |
| the findings carrier refuses a finding | BLOCKED (carrier field) | the carrier is the whole product of a dispatch review round (I2) | name the refused field and rewrite the finding |
| an author-side self-check surfaces a defect it cannot fix in place | BLOCKED (unfixable in place) | a self-check that records instead of fixing leaves the defect in the tree | report the defect and the code; the round's author decides |

## Disciplines

### Invocation discipline

- **Applies to**: `read-scope` · `run-mattpocock-code-review-session` · `judge` · `defect?` · `carry`
- **Rule**: Launch every invocation in the background, await its completion notification without polling, then read the whole output once before anything else touches that file — a later query rereads what the flow already holds and is never the first read. A round that takes the tree is dispatched like any other: left in the foreground it is killed, not slow, and the in-flight record it leaves behind blocks the next dispatch. That refusal names who blocks, so the reader judges liveness at that line and never by re-running the command: a live holder is identified there, a holder that is gone prints no identity instead, and an unreadable record names its own damage. Every shape that is not a live holder carries the `--cutover` step that takes it over, and a live holder is refused whatever the flag says. The read commands (`spec board` · `plan board` · `decision board` · `spec check` · `plan check` · `decision check` · `plan base` · `spec schema` · `plan schema` · `decision schema`) and the previews take no lock and write no record, so the only thing they cost in the foreground is their own running time.
- **Reason**: A filtered first read is what a step that never ran looks like when it wants to look decided — whatever lines survived will still answer something.
- **Authority**: words:CDD_BLOCKED:

### Dispatch boundary

- **Applies to**: `read-scope` · `run-mattpocock-code-review-session` · `judge` · `defect?` · `carry`
- **Rule**: Carry every verification and build invocation to completion inside the turn that launched it — a dispatched child never ends its own turn to await a background task it started, and the launching side certifies success by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0. That contract is booked by line, not by process: a round this flow dispatches lands one row on the ledger its line belongs to, and a row is read by its `end.cause`, never by an exit code, because a row exists only where occupancy returned `ran` — the killed attempt books no row, so a missing row is a kill and never a counter-example to booking.
- **Reason**: A child that ends its turn to wait is terminated before the notification arrives, so the round dies half-finished while still looking successful.
- **Authority**: words:status:

### Failure face

- **Applies to**: `read-scope` · `run-mattpocock-code-review-session` · `judge` · `defect?` · `carry`
- **Rule**: Keep this skill's own cross-node failure handling in the Failure Modes table as its single source, and let a node's `Fail` element state only that node's local behaviour; cross-skill shared failure rules live in their discipline family.
- **Reason**: Two homes for one failure give the same round two answers, and the one the reader finds is not the one that was maintained.
- **Authority**: failure-modes:self

### Dispatch review round

- **Applies to**: `judge` · `carry`
- **Rule**: The mode a dispatched code review round uses. Take the two upstream axes, the four points of `clean-code-as-document` and the obligation ids from this procedure — `I1` is their one home, and this discipline states no second copy of them — and the axis questions, tier rows and lens words from this round's branch file. A defect becomes a finding carrying its summary, the severity this procedure's calibration block assigns — the two tiers in ## Invariants (I7 blocker · I8 warn) and the tail's obligations there (I9–I14) — and the `lens` field the finding schema declares, its word taken from the branch file and from the question that raised it. The findings are written into the round's findings carrier — `OUTPUT_HANDOFF`, the path the round context names — and the round stops there. The round's status is the engine's to derive from that carrier — `I2` carries that rule — and the mode prints nothing: no verdict, no summary, no finding list on stdout or stderr.
- **Reason**: A mode that restated the axes or the status rule would keep a second copy of each, and that copy is the one that drifts the day the procedure's own home changes.
- **Authority**: procedure:self

### Code author-side self-check

- **Applies to**: `read-scope` · `judge` · `carry`
- **Rule**: The mode an `implement` or `fix` round runs on its own commit before it hands the change off. Read no branch file; take the four points of `docs/clean-code-as-document.md` and the obligation ids of this procedure as the checklist — `I1` is their one home, and this discipline states no second copy of them. The round commits its change to the current branch first, then runs this check with `HEAD~1` as the fixed point over this round's write surface alone. A defect is fixed in place, inside the same round, and the fixes land as a separate fix commit on top of this round's commit. There is no carrier, no status and no printing here: this is a self-check inside the round, not a review round, and it grants no approval — the downstream review still has to happen.
- **Reason**: A self-check that recorded instead of fixing would leave the defect in the tree and hand the next round work it had already found.
- **Authority**: procedure:self

### Named by type, branched by type

- **Applies to**: `read-scope` · `judge` · `defect?` · `carry`
- **Rule**: The round context names the target type, and this procedure branches on that name: the branch lists which faces this type walks and in what order. Adding a face changes the branch it belongs to; adding a type adds a branch.
- **Reason**: The type's own name is the selector, so a table between a type and its branch would be a second home for the same fact — the one that drifts when a type is added.
- **Authority**: procedure:self

### The code face's calibration

- **Applies to**: `judge` · `defect?`
- **Rule**: this procedure carries the code face's calibration block — the stance it states, the two tiers in ## Invariants and the tail's obligations there — as the one home for how a code finding is graded, and the engine prompt's criteria line points here. The stance is: calibrate findings by real severity, not everything is a blocker. The block is one block of bytes for both code faces — a face's branch owns its tier rows, lens vocabulary and axis questions, and never its own copy of this — and the document face's calibration is the document review procedure's, a different grading table that is never imported here.
- **Reason**: The criterion is therefore whether the finding changes what the person acting on this change has to do: the two tiers in ## Invariants — I7 (blocker) and I8 (warn) — answer it. A code finding is graded by the consequence its own description states: a deviation you can describe but cannot back with a reproducible scenario is a warn, not a blocker, and an unrefutable deviation is not yet a functional impact.
- **Authority**: procedure:self
