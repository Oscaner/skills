---
name: cdd-docs-review
description: Reviews one CDD document — a phase spec, a single spec, a plan or a program charter — against the tree it describes. Judges three faces (the world the document asserts, the document's self-consistency, conformance with the decisions the engine already renders), a seven-form failure catalogue and the self-check obligations, and walks one branch per document type, whose own file carries that type's questions, node order and lens words. One procedure serves two consumers — a dispatched review round (one reviewer per round, findings into the round's carrier, status derived by the engine, nothing printed) and an author-side self-check inside a writing flow (defects fixed in place, no carrier, no status, nothing printed). One-pass procedure, no self-loop, not a workflow stage of its own.
user-invocable: false
---

# Kairos CDD-Docs-Review

The document face's review procedure — one pass from the target to its terminal. It reads what a document says about the tree, and it never re-judges what the engine already decides: the branch file this type's name selects carries the criteria this type is judged by, and this procedure supplies the judgement those criteria ask for, with the calibration block below as the scale a document finding is graded against.

**The document face's calibration block** — this procedure carries the document face's calibration block — its opening line, its two tiers and its tail — as the one home for how a document finding is graded, and the prompt's criteria line points here. Its opening line is the stance this face reads for itself: calibrate findings by real severity, not everything is a blocker. On a document that stance is a different test, because the reproducible scenario costs nothing — a document's legal input is the document plus this tree, so a finding arrives with its scenario already in hand and one class of defect sits a tier higher than the same defect in code. The criterion is therefore whether the finding changes what the person acting on this document has to do:

- `blocker` — it does: that person would have to build something different, or could not tell which half of a self-contradicting rule applies, and this round can say which.
- `warn` — it does not: only what a reader believes is wrong, or the document leaves a choice that person can write into the artefact it governs.

Its tail is the duty the whole face keeps, unchanged across the types: within one run a defect already graded in the same class keeps that grade, and crossing grades names its reason in the finding; the reviewed document is a vision rather than an exhaustive enumeration, so behavior it is silent on is judged by what a reasonable reader would expect, its silence is not permission, and a finding's severity grades that expectation rather than whether the text mentions the trigger; before the verdict, list every behavior considered and set aside as outside the reviewed scope, one line each with the reason, nothing set aside dropped silently, and an empty list meaning nothing was set aside; report every axis separately and never merge several axes into one 'most severe' finding, because a cross-axis ranking hides which axis the finding speaks for; and acknowledge what was done well before listing findings, since accurate praise earns the rest of the report its trust. The block is one block of bytes for every document type — a type's branch owns its questions and never its own copy of this — and the code face's rubric is the engine's, a different grading table that is never imported here.

**Invocation discipline** — every engine command runs as a background dispatch: launch it in the background and await the completion notification — never poll — then read the whole output once, before any other command touches it; querying that same file for one passage afterwards is fine, and the query may never be the first read — a first read that filtered is exactly the disguise under which a round that never ran looks judged, because a surviving subset can be read into any verdict. Running one in the foreground is not merely slower: among the engine's commands only the three that take the tree — `implement` · `review` · `fix` — occupy the in-flight record, so one of those three is killed, not slow, when it runs in the foreground, and that abort's in-flight record blocks the next dispatch; the read commands (`board` · `base` · `schema` · `check`) and the previews take no lock and write no record. **Dispatch boundary** — the obligation runs both ways: a dispatched child carries every verification / build command to completion inside its own turn, never ending that turn to await a background task it launched itself — ending the turn terminates the child, so the awaited notification never arrives and the round dies half-finished while still looking successful; the launching side certifies success by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0. **Failure face** — cross-node failure handling lives in the Failure Modes table below (the single source); node `Fail` entries keep only local behavior.

**Dispatch round** — the mode a review round uses. Take the three faces, the failure catalogue and the obligation ids from this procedure, and the questions, node order and lens words from this type's branch. A defect becomes a finding that carries its summary, the tree fact it rests on, the severity this procedure's calibration block assigns — its opening line, its two tiers and its tail — and the `lens` field the finding schema declares, its word taken from this type's branch and from the node that raised it; the findings are written into the round's findings carrier — `OUTPUT_HANDOFF`, the path the round context names — and the round stops there. The round's status is the engine's to derive from that carrier: the reviewer never judges the status of its own round, and it prints nothing — no verdict, no summary, no finding list on stdout or stderr.

**Author-side self-check** — the mode a writing flow uses before it hands a document off. Take the three faces, the failure catalogue and the obligation ids as a checklist. A defect is fixed in place in the document under review, inside the same round, and the touched clause is read back afterwards. There is no carrier, no status and no printing here: this is a self-check inside the flow, not a review round, and it grants no approval — the downstream review still has to happen.

**One reviewer per round** — a round on the document face runs one agent and never fans out into parallel sub-agents; the generic two-axis code review fans out by default, and that default is overridden here, on the document face only. **Named by type, branched by type** — the round context names the target type, and this procedure branches on that name: the branch lists which faces this type walks and in what order. Adding a face changes the branch it belongs to; adding a type adds a branch. **No second vocabulary** — this procedure owns no per-criterion label set and no second severity scale: the label set is the type's branch, and the scale is the calibration block above — its opening line, its two tiers and its tail — so a call site that restates either has shipped a second copy.

**The self-check obligations** — the obligation ids, the checklist an author-side run holds itself to. The question beside an id is what the id asks in this procedure's own words:

- `evidence-before-assertion` — did I run it and read its whole output, or am I reporting an intention?
- `two-axis-self-check` — does this hold against both the repository's existing standard and the document it was authored from?
- `fix-in-round` — is every defect this pass surfaced fixed in this round, or merely recorded?
- `self-check-is-not-review` — am I treating this pass as an approval, when the downstream review still has to happen?
- `assertion-refutable-layer` — which layer would refute this assertion, the design read alone or the implementation read alone, and does it sit where only that layer can refute it?
- `tree-fact-checked-in-round` — was this tree fact checked against the tree in this round, or written from memory?
- `domain-before-rule` — does the rule define the empty value, the unchanged value, the one-to-many relation and the record missing the field?
- `field-provenance` — who writes this field, who reads it, and at which step is it folded away?
- `alternatives-before-design` — are the rejected approaches stated with the death of each, before the first design line?
- `facets-before-filling` — are the faces all listed before any one of them is filled?
- `count-is-not-identity` — is a count standing where a type or a set could name the same fact?
- `one-todo-per-sentence` — does a sentence carry two todos, so a reader acting on it can finish only one?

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

- **Do**: Dispatch round — one finding per defect, each carrying its summary, the tree fact it rests on, the severity this procedure's calibration block assigns — its opening line, its two tiers and its tail — and the `lens` word this type's branch declares, taken from the node that raised it; write them into the round's findings carrier and stop. Author-side self-check — fix the defect in place in the document under review, in this round, and read the touched clause back. **A finding names its class, not one instance.** When the defect is a kind — a fact restated in four places, an enumeration that disagrees with its own source — the finding lists every instance it can prove and carries the one command that enumerates them; a finding that cites a single instance it did not sweep hands the next round the work it had already found.
- **Read**: the judgement record; the carrier schema the prompt's `## Handoff schema` declares (a dispatch round only)
- **Exit**: findings written → the `findings carried` terminal (dispatch round); defects fixed in place → the `defects fixed in place` terminal (author-side self-check)
- **Fail**: the carrier refuses a finding (a required field missing or mistyped) → BLOCKED (report the refused field, never a carrier the schema does not accept)

## Invariants

| # | Invariant |
|---|---|
| I1 | **One home for the judgement** — the three faces, the failure catalogue and the obligation ids are stated once, here, and each type's questions, node order and lens words once in that type's branch; a call site takes each from its one home instead of restating it |
| I2 | **No contract re-judgement** — a decision the engine already renders (`presence` · `change-history-*` · `cross-doc-chain` · `residue`) stands as given; the contract-conformance face only asks whether the prose agrees with it |
| I3 | **The reviewer never judges its own round** — in a dispatch round the status is derived by the engine from the findings carrier, and nothing is printed |
| I4 | **One reviewer per round** — a round on the document face runs one agent and never fans out into parallel sub-agents |
| I5 | **A missing input is reported, never filled in** — a face this type's branch names with no readable input, a target that does not resolve or a question its inputs cannot answer is a BLOCKED round |
| I6 | **No second vocabulary** — this procedure carries no per-criterion label set and no second severity scale; the label set is the type's branch and the scale is this procedure's own calibration block, so a call site that restates either ships a second copy |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| a face this type's branch names has no readable input | BLOCKED (unnamed input) | a judgement invented from a missing input is worse than none (I5) | report the missing face; the round re-dispatches once it is named |
| the target document cannot be resolved | BLOCKED (no target) | one round, one target — there is nothing else to judge | report the path the round context named |
| a question this type's branch lists cannot be answered from the named inputs | BLOCKED (unanswerable question) | an unanswered question is never a pass | report the question and the input it needs |
| the judgement record is incomplete at the gate | BLOCKED (incomplete judgement) | a partial judgement cannot route clean or defective | return to the judge node and finish the faces |
| the findings carrier refuses a finding | BLOCKED (carrier field) | the carrier is the whole product of a dispatch round (I3) | name the refused field and rewrite the finding |
| an author-side self-check surfaces a defect it cannot fix | BLOCKED (unfixable in place) | a self-check that records instead of fixing leaves the defect in the document | report the defect and the clause; the flow's author decides |
