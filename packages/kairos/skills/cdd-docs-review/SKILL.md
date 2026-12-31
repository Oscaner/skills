---
name: cdd-docs-review
description: Reviews one CDD document — a spec or a plan — against the tree it describes. Judges three faces (the world the document asserts, the document's self-consistency, conformance with the decisions the engine already renders), a seven-form failure catalogue and the self-check obligations, and walks one branch per reviewed document type, whose own file carries that type's questions, node order and lens words; a decision record has no review round, so its branch file only declares the type's lens words, coordinate tier and calibration pointer. One procedure serves two consumers — a dispatched review round (one reviewer per round, findings into the round's carrier, status derived by the engine, nothing printed) and an author-side self-check inside a writing flow (defects fixed in place, no carrier, no status, nothing printed). One-pass procedure, no self-loop, not a workflow stage of its own.
user-invocable: false
---

# Kairos CDD-Docs-Review

## Flow Digraph

```mermaid
flowchart TD
  A[read-target] --> B[judge]
  B --> C{defect?}
  C -->|clean| E((APPROVED: clean))
  C -->|defect found| D[carry]
  D -->|dispatch round| F((findings carried))
  D -->|author-side self-check| G((defects fixed in place))
  A -->|missing input| X((BLOCKED: named blocking reason))
  B -->|unanswerable question| X
  C -->|incomplete judgement| X
  D -->|refused carrier field| X
  X -->|return to judge| B
```

## Node Definitions

### `read-target`

- **Do**: Read the target and the facts the judgement rests on — the target document's own bytes, every tree fact it asserts (does the path exist, is the symbol there, how many places state the same thing) and the branch file this type's name selects — `branches/<TARGET_TYPE>.md` — which states the criteria this type is judged by. In an author-side self-check the target is the document being written in this session and no branch file is read.
- **Read**: the target document; the tree paths and symbols it names; `branches/<TARGET_TYPE>.md`, the file whose name is the round's target type — read in a dispatch round only, and with no mapping table between the two
- **Exit**: every asserted tree fact has been checked against the tree as it stands → `judge`
- **Fail**: the target cannot be resolved, or a face this type's branch names has no readable input → BLOCKED (a judgement is never invented from a missing input)

### `judge`

- **Do**: Judge the target on three faces, in this order — **world face**: every tree fact the document states, and for each one whether the symbol or path exists, how many places state it, and who writes it, who reads it, at which step is it folded away; **self-consistency face**: the same fact's second statement, whether that second home is the bilingual README pair, a doc comment, two adjacent sentences or a count against the items it counts; **contract-conformance face**: never re-judge the contract — the decisions the engine already renders stand as given, and this face only asks whether the prose agrees with the decision. In a dispatch round, then answer this type's branch questions one by one, in the node order that branch states, against the same reading. Then hold the failure catalogue below as identification questions — a document exhibiting one is defective even when every face read green:
  - **An assertion the tree does not support** — does this sentence survive a check against the tree as it stands?
  - **One fact, two statements** — do both statements still agree, and would the reader go wrong if only one were taken?
  - **A criterion narrower than what it governs** — does the rule cover every case it claims, or only the case its author had in mind?
  - **A definition domain missing a cell** — what happens when the value is empty, unchanged, one-to-many, or absent from an old record?
  - **A split or an ownership that hides work** — is a requirement owned by no task, or owned by two?
  - **A number counted from prose** — where was this count read from, and does it move the day the thing it counts moves?
  - **A gate that passes because it does nothing** — could this check stay green on the very violation it names?
- **Read**: the target document; the tree facts it asserts; this type's branch file, for its questions, its node order and its lens words
- **Exit**: every face read, in a dispatch round every question this type's branch lists answered, and the failure catalogue walked → `defect?`
- **Fail**: a question cannot be answered from the inputs the round context named → BLOCKED (report the question and the input it needs)

### `defect?`

- **Do**: Gate on the judgement — any face finding, any unanswered question or any failure form the catalogue recognised sends the round to `carry`; a judgement with none of those ends it at the clean terminal.
- **Read**: the judgement record
- **Exit**: clean → the APPROVED clean terminal; any defect → `carry`
- **Fail**: the judgement record is incomplete → BLOCKED (return to `judge` before gating)

### `carry`

- **Do**: Dispatch round — one finding per defect, each carrying its summary, the tree fact it rests on, the severity this procedure's calibration block assigns — the two tiers in ## Invariants (I7 blocker · I8 warn) and the tail's obligations there (I9–I14) — and the `lens` word this type's branch declares, taken from the node that raised it; write them into the round's findings carrier and stop. Author-side self-check — fix the defect in place in the document under review, in this round, and read the touched clause back. When a defect says the direction itself must change, it is not carried as a finding: return to `/kairos:cdd-design`（pi：/skill:cdd-design） to land a new decision record that `supersedes` the old one, then resume the round against that record. **A finding names its class, not one instance.** When the defect is a kind — a fact restated in four places, an enumeration that disagrees with its own source — the finding lists every instance it can prove and carries the one command that enumerates them; a finding that cites a single instance it did not sweep hands the next round the work it had already found.
- **Read**: the judgement record; the carrier schema the prompt's `### Handoff schema` declares (a dispatch round only)
- **Exit**: findings written → the `findings carried` terminal (dispatch round); defects fixed in place → the `defects fixed in place` terminal (author-side self-check)
- **Fail**: the carrier refuses a finding (a required field missing or mistyped) → BLOCKED (report the refused field, never a carrier the schema does not accept)

## Invariants

| # | Invariant |
|---|---|
| I1 | **One home for the judgement** — the three faces, the failure catalogue and the obligation ids are stated once, here, and each type's questions, node order and lens words once in that type's branch; a call site takes each from its one home instead of restating it |
| I3 | **The reviewer never judges its own round** — in a dispatch round the status is derived by the engine from the findings carrier, and nothing is printed |
| I4 | **One reviewer per round** — a round on the document face runs one agent and never fans out into parallel sub-agents; the generic two-axis code review fans out by default, and that default is overridden here, on the document face only |
| I5 | **A missing input is reported, never filled in** — a face this type's branch names with no readable input, a target that does not resolve or a question its inputs cannot answer is a BLOCKED round |
| I6 | **No second vocabulary** — this procedure carries no per-criterion label set and no second severity scale; the label set is the type's branch and the scale is this procedure's own calibration block, so a call site that restates either ships a second copy |
| I7 | `blocker` — the finding does: that person would have to build something different, or could not tell which half of a self-contradicting rule applies, and this round can say which |
| I8 | `warn` — the finding does not: only what a reader believes is wrong, or the document leaves a choice that person can write into the artefact it governs |
| I9 | within one run a defect already graded in the same class keeps that grade |
| I10 | crossing grades names its reason in the finding |
| I11 | the reviewed document is a vision rather than an exhaustive enumeration, so behavior it is silent on is judged by what a reasonable reader would expect, its silence is not permission, and a finding's severity grades that expectation rather than whether the text mentions the trigger |
| I12 | before the verdict, list every behavior considered and set aside as outside the reviewed scope, one line each with the reason, nothing set aside dropped silently, and an empty list meaning nothing was set aside |
| I13 | report every axis separately and never merge several axes into one 'most severe' finding, because a cross-axis ranking hides which axis the finding speaks for |
| I14 | acknowledge what was done well before listing findings, since accurate praise earns the rest of the report its trust |
| I15 | **`evidence-before-assertion`** — did I run it and read its whole output, or am I reporting an intention? |
| I16 | **`two-axis-self-check`** — does this hold against both the repository's existing standard and the document it was authored from? |
| I17 | **`fix-in-round`** — is every defect this pass surfaced fixed in this round, or merely recorded? |
| I18 | **`self-check-is-not-review`** — am I treating this pass as an approval, when the downstream review still has to happen? |
| I19 | **`assertion-refutable-layer`** — which layer would refute this assertion, the design read alone or the implementation read alone, and does it sit where only that layer can refute it? |
| I20 | **`tree-fact-checked-in-round`** — was this tree fact checked against the tree in this round, or written from memory? |
| I21 | **`domain-before-rule`** — does the rule define the empty value, the unchanged value, the one-to-many relation and the record missing the field? |
| I22 | **`field-provenance`** — who writes this field, who reads it, and at which step is it folded away? |
| I23 | **`alternatives-before-design`** — are the rejected approaches stated with the death of each, before the first design line? |
| I24 | **`facets-before-filling`** — are the faces all listed before any one of them is filled? |
| I25 | **`count-is-not-identity`** — is a count standing where a type or a set could name the same fact? |
| I26 | **`one-todo-per-sentence`** — does a sentence carry two todos, so a reader acting on it can finish only one? |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| a face this type's branch names has no readable input | BLOCKED (unnamed input) | a judgement invented from a missing input is worse than none (I5) | report the missing face; the round re-dispatches once it is named |
| the target document cannot be resolved | BLOCKED (no target) | one round, one target — there is nothing else to judge | report the path the round context named |
| a question this type's branch lists cannot be answered from the named inputs | BLOCKED (unanswerable question) | an unanswered question is never a pass | report the question and the input it needs |
| the judgement record is incomplete at the gate | BLOCKED (incomplete judgement) | a partial judgement cannot route clean or defective | return to the judge node and finish the faces |
| the findings carrier refuses a finding | BLOCKED (carrier field) | the carrier is the whole product of a dispatch round (I3) | name the refused field and rewrite the finding |
| an author-side self-check surfaces a defect it cannot fix | BLOCKED (unfixable in place) | a self-check that records instead of fixing leaves the defect in the document | report the defect and the clause; the flow's author decides |

## Disciplines

### Invocation discipline

- **Applies to**: `read-target` · `judge` · `defect?` · `carry`
- **Rule**: Launch every invocation in the background, await its completion notification without polling, then read the whole output once before anything else touches that file — a later query rereads what the flow already holds and is never the first read. A round that takes the tree is dispatched like any other: left in the foreground it is killed, not slow, and the in-flight record it leaves behind blocks the next dispatch. That refusal names who blocks, so the reader judges liveness at that line and never by re-running the command: a live holder is identified there, a holder that is gone prints no identity instead, and an unreadable record names its own damage. Every shape that is not a live holder carries the `--cutover` step that takes it over, and a live holder is refused whatever the flag says. The read commands (`spec board` · `plan board` · `decision board` · `spec check` · `plan check` · `decision check` · `plan base` · `spec schema` · `plan schema` · `decision schema`) and the previews take no lock and write no record, so the only thing they cost in the foreground is their own running time.
- **Reason**: A filtered first read is what a step that never ran looks like when it wants to look decided — whatever lines survived will still answer something.
- **Authority**: words:CDD_BLOCKED:

### Dispatch boundary

- **Applies to**: `read-target` · `judge` · `defect?` · `carry`
- **Rule**: Carry every verification and build invocation to completion inside the turn that launched it — a dispatched child never ends its own turn to await a background task it started, and the launching side certifies success by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0. That contract is booked by line, not by process: a round this flow dispatches lands one row on the ledger its line belongs to, and a row is read by its `end.cause`, never by an exit code, because a row exists only where occupancy returned `ran` — the killed attempt books no row, so a missing row is a kill and never a counter-example to booking.
- **Reason**: A child that ends its turn to wait is terminated before the notification arrives, so the round dies half-finished while still looking successful.
- **Authority**: words:status:

### Failure face

- **Applies to**: `read-target` · `judge` · `defect?` · `carry`
- **Rule**: Keep this skill's own cross-node failure handling in the Failure Modes table as its single source, and let a node's `Fail` element state only that node's local behaviour; cross-skill shared failure rules live in their discipline family.
- **Reason**: Two homes for one failure give the same round two answers, and the one the reader finds is not the one that was maintained.
- **Authority**: failure-modes:self

### Dispatch round

- **Applies to**: `judge` · `carry`
- **Rule**: The mode a review round uses. Take the three faces, the failure catalogue and the obligation ids from this procedure — `I1` is their one home, and this discipline states no second copy of them — and the questions, node order and lens words from this type's branch. A defect becomes a finding that carries its summary, the tree fact it rests on, the severity this procedure's calibration block assigns — the two tiers in ## Invariants (I7 blocker · I8 warn) and the tail's obligations there (I9–I14) — and the `lens` field the finding schema declares, its word taken from this type's branch and from the node that raised it; the findings are written into the round's findings carrier — `OUTPUT_HANDOFF`, the path the round context names — and the round stops there. The round's status is the engine's to derive from that carrier — `I3` carries that rule — and the mode prints nothing: no verdict, no summary, no finding list on stdout or stderr.
- **Reason**: A mode that restated the faces or the status rule would keep a second copy of each, and that copy is the one that drifts the day the procedure's own home changes.
- **Authority**: procedure:self

### Author-side self-check

- **Applies to**: `judge` · `carry`
- **Rule**: The mode a writing flow uses before it hands a document off. Take the three faces, the failure catalogue and the obligation ids as a checklist — `I1` is their one home, and this discipline states no second copy of them. The obligation ids are what the checklist is made of, and the question beside an id is what the id asks in this procedure's own words. A defect is fixed in place in the document under review, inside the same round, and the touched clause is read back afterwards. There is no carrier, no status and no printing here: this is a self-check inside the flow, not a review round, and it grants no approval — the downstream review still has to happen.
- **Reason**: A self-check that recorded instead of fixing would leave the defect in the document and hand the next round work it had already found.
- **Authority**: procedure:self

### Named by type, branched by type

- **Applies to**: `read-target` · `judge` · `defect?` · `carry`
- **Rule**: The round context names the target type, and this procedure branches on that name: the branch lists which faces this type walks and in what order. Adding a face changes the branch it belongs to; adding a type adds a branch.
- **Reason**: The type's own name is the selector, so a table between a type and its branch would be a second home for the same fact — the one that drifts when a type is added.
- **Authority**: procedure:self

### The document face's calibration

- **Applies to**: `judge` · `defect?`
- **Rule**: this procedure carries the document face's calibration block — the stance it states, the two tiers in ## Invariants and the tail's obligations there — as the one home for how a document finding is graded, and the prompt's criteria line points here. The stance is: calibrate findings by real severity, not everything is a blocker. The block is one block of bytes for every document type — a type's branch owns its questions and never its own copy of this — and the code face's rubric is the code review procedure's (`kairos:cdd-code-review`), a different grading table that is never imported here.
- **Reason**: The criterion is therefore whether the finding changes what the person acting on this document has to do: the two tiers in ## Invariants — I7 (blocker) and I8 (warn) — answer it. On a document that stance is a different test, because the reproducible scenario costs nothing — a document's legal input is the document plus this tree, so a finding arrives with its scenario already in hand and one class of defect sits a tier higher than the same defect in code.
- **Authority**: procedure:self
