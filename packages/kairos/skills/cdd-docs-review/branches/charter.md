# charter branch

**This branch serves the target type `charter`** — the round context's `TARGET_TYPE` cell, this file's own name, and the procedure's branch selector are the same string. It states the order a charter round walks, the labels its findings carry, and the criteria sentences that are this type's alone: judge the charter as a program charter, on its own criteria and nothing it does not own.

**A stale pair is visible, never silent.** The skill and the engine ship from separate packages, and a consumer's engine is usually the newer of the two. Naming the type this file serves is what makes the mismatch legible: a round reading this file knows which branch it is in, so a criterion the file does not carry reads as a missing branch rather than as a charter that passed.

The three faces, the failure catalogue and the self-check obligations stay the review procedure's own and are not restated here. Neither is the calibration: outside the type criteria this file owns, the calibration lives in the procedure's `The document face's calibration` discipline, and a copy here would be the second home. For this type the person acting on this document is the program owner who registers phases in the inventory and draws the fence: what they would build wrong is a registered phase whose scope descends into implementation detail, a dependency edge that collides in the schedule, or a non-goal that filters nothing. A charter's phases are not waves, its records are not plans, and its five nodes therefore share no order with the nodes of either spec branch or of a plan branch.

## Lens vocabulary

A finding's `lens` field is drawn from this table and from nowhere else. Each of the five nodes carries exactly one word, so a finding's lens names the node that raised it, and these five words are the whole set this type's findings may carry.

| lens | node it belongs to | the question it asks |
| --- | --- | --- |
| `scope` | `scope` | Does the phase's scope descend to implementation detail, leaving the increment that phase delivers undecidable? |
| `inventory` | `inventory` | Does the registry disagree with the tree, so "delivered" stops being credible? |
| `dependency` | `dependency` | Does a dependency edge disagree with the actual serial order, so the schedule collides? |
| `acceptance` | `acceptance` | Is an acceptance cell undecidable when the phase closes? |
| `boundary` | `boundary` | Is a non-goal drawn so loosely that it filters nothing? |

This is the closed set for the `lens` field: a finding carries one of these five words and no other. Where one of the same spellings occurs below as an ordinary noun — a document's own table name, a section's own heading — it is prose, and a reader resolves it by position rather than by this table. Severity is never declared here: it arrives with the procedure's calibration block.

## Node chain

Five nodes, one per criterion face, walked in this order, in one pass. A defect is carried from the node that found it and never repaired by re-walking an earlier node.

### `scope`

- **Do**: Judge the conclusion of every phase row as a program increment: does it name what the PROGRAM gains there — a capability, a boundary, a contract — or does it descend into implementation detail such as a file list or a step-by-step walkthrough. The second is a scope finding, and the test is what the sentence names, not how long it is.
- **Read**: every phase row's conclusion; the registered phase it belongs to.
- **Exit**: each phase row's conclusion is stated in one line — either the increment it delivers, named, or the finding it raised — with both counts reported: the phase rows read and the conclusions stated.

### `inventory`

- **Do**: Two criteria, both about record-keeping. First, the change record is a decision record: each entry states what was decided and why, with its decision id where the program keeps one, and never a work log of rounds and dispatches — a diary entry is an inventory finding. Second, ledger and reality agree: a phase the tree shows closed is marked Done, a phase still in flight is not, and work no registered phase carries never appears as a delivered increment.
- **Read**: every change-record entry; every inventory row's status cell; the tree — the phases the plan documents and the records show as landed; every table the charter carries, cell by cell; the column classes the charter declares; the order each table's rows declare.
- **Exit**: two verdicts, one per criterion, each phase row concluded — the count of rows marked Done against the count of phases the tree shows closed, both numbers reported, and every row the two sides disagree on named individually rather than absorbed into a total.

  Beside that row-level pair stand three product-level pairs, each producing its own two numbers and none folded into another. Every table a charter carries is a product — one table, its rows the row families, its columns the data columns it declares — so read each of its cells four times: ① does this cell have content; ② which byte this row family, in this column, at this tier really prints — the cell's byte is that one and the read passes, a placeholder such as `—` or `n/a` is a defect, a cell saying the family does not print while this tier can print it is a defect, and a cell saying so because this tier really does not print that family is a legal reading counted into the cells that pass all four reads; ③ has the document declared its column classes — measurement, identity, narrative — and, once declared, does each printed measurement cell write one unit from the closed set `runs` · `segments` · `counts` · `set members` and never `identities`; ④ does each row's position note give its predecessor and successor, or does one sentence give the whole order. The fourth read is the one each table carries by its own declared order, named table by table: `## Phase inventory` by phase number, the decision index by id, the issue registry by entry, the change history by version. A table whose column classes are undeclared raises that finding itself, and that table's four reads do not run: the absence is the finding, not a set of cells that passed. Two pairs go unproduced, each named by its owner: that table's own cell pair — its cells defined against its cells passing all four reads — and, the column classes being the document's to declare, the document's measurement-column pair, the measurement columns it declares against the measurement columns judged. Each of those numbers is missing rather than zero. The pairs are: for each table, its own cells defined against its cells passing all four reads — a tier that really does not print a family counts its cell into the cells that pass, while a placeholder and a false `does not print` do not — one pair per table, never the tables' counts added into one pair; the measurement columns the document declares against the measurement columns judged; and the measurements two documents share against the measurements written in one place with every other site pointing there.

### `dependency`

- **Do**: Judge the inventory and dependency cells against each other: every inventory row carries a Dependency cell, every depends-on target resolves to a row of the same inventory, and every class mark stays inside the declared vocabulary. A target no row declares, or a cell whose clauses leave that grammar, is a dependency finding. Then ask the serial question the cells claim to answer: could the order the edges permit actually run.
- **Read**: every inventory row's Dependency cell; the rows its targets name; the declared class vocabulary.
- **Exit**: every target named by a cell is concluded as resolved or carried, and both counts are reported: the rows carrying a cell and the targets those cells name, then the targets resolved and the targets named. A cycle named only as "ordering looks wrong" is not this node's exit; the edges on it are.

### `acceptance`

- **Do**: Judge whether each phase's record decides anything when that phase closes: it names the outcome and the evidence that decides it, never a placeholder — not a TBD, not a restated goal, not a criterion only the program's end can settle.
- **Read**: every phase row's record; the type of evidence it names.
- **Exit**: each phase row's record is concluded in one line — what decides it and where that evidence lives, or the finding — with both counts reported: the phase rows and the records that name a decidable outcome. A row whose record is a restated goal is named, not counted as decidable.

### `boundary`

- **Do**: Judge the fence the Non-goals draw, one non-goal at a time rather than as a whole. Every registered phase must sit inside it, and a non-goal that excludes nothing is a boundary finding — the test is which phase rows a row would filter out, not whether the row sounds restrictive.
- **Read**: the Non-goals section, row by row; the registered phases.
- **Exit**: for every non-goal row, the phase rows it excludes are named — or the row is carried as a finding because it excludes nothing; and both counts are reported: the non-goal rows read and the rows that exclude at least one registered phase. A section read as a whole and called clear is not this node's exit.

## Coordinate tier

The discipline's only default is a pin: one fact points to one place, a module-level symbol written `<path>#<SYMBOL>` and a class member `<path>#<Class>#<member>`. A coordinate is a sight line and never an assertion, so this type's tier is fixed row by row below — one row is one criterion, and the row's key is its identity while its wording is this file's own.

This type's file speaks for two durable shapes. A record ships no branch file of its own — the four document types this procedure ships are the ones the engine's type set names, and a record is judged here, by the tier below — so the tier a record reads is stated in this file rather than in a fifth one nothing would select.

| row key | what this branch reads | this type's tier | where the disposition lands |
| --- | --- | --- | --- |
| `coordinate-tier` | whether a coordinate may stand in this document at all, and what it is worth | not written: a charter and a record are the durable face, and a coordinate is stale before the next reader arrives — every change this document records lands through a registered row and a change-history entry, never through a pointer | no finding on a coordinate as such; a sentence written as one is restated as the row or the condition it meant |
| `symbol-absent` | whether the symbol a pin names sits where the sentence says it does | a blocker, whatever this document's type — a pin's failure, not a coordinate's | a blocker in the round's carrier |
| `range-drift` | whether a coordinate still lands where the sentence claims, followed as a reading question | the pointer is judged by where it lands, never by the number it carries | two, split by this round's own write surface: a round already changing this document carries a warn and owes the finding one disposition; a round that only read it leaves one observation in the report, outside the carrier |

The table is where the tier lives. The `Present tense — the ledger states the tree, a conclusion states the work` family below is the sentence it lands, so the two answer one question rather than two.

## The charter's own criteria

The criteria below are what a program charter is judged on, and nothing the charter does not own; the headings are the enumeration, so they are the count. Each names the node that judges it, so a dropped criterion leaves a visible gap rather than an evenly green round.

### URC — one cycle, lens-tagged findings

Follow URC: single-cycle, lens-tagged findings. The round walks the five nodes once, in the order above, and every finding carries exactly one lens word from the table — the word naming the node that raised it. A second pass over the same evidence is a new round, not a retry inside this one. Binds to: all five nodes.

### The conclusion is a program increment

Every phase row's conclusion names what the PROGRAM gains there — a capability, a boundary, a contract — never implementation detail such as a file list or a step-by-step walkthrough; a conclusion that descends to code is a scope finding. Binds to: `scope`.

### Inventory and dependency cells agree

Every Phase inventory row carries a Dependency cell, every depends-on target resolves to a row of the same inventory, and every class mark stays inside the declared vocabulary: a target no row declares, or a cell whose clauses leave that grammar, is a dependency finding. Binds to: `dependency`.

### Records are phase-judgeable

Every phase row's record names the outcome, and the evidence that decides it, when that phase closes, never a placeholder — a TBD, a restated goal, a criterion only the program's end can settle; a record that decides nothing is an acceptance finding. Binds to: `acceptance`.

### Non-goals fence the program

Every registered phase sits inside the boundary the Non-goals draw, and a non-goal drawn so loosely that it excludes nothing is a boundary finding. Binds to: `boundary`.

### The change record is a decision record

Each entry states what was decided and why, with its decision id where the program keeps one, never a work log of rounds and dispatches; a diary entry is an inventory finding. Binds to: `inventory`.

### Ledger and reality agree

A phase the tree shows closed is marked Done, a phase still in flight is not, and work no registered phase carries never appears as a delivered increment; a drift between the inventory and the tree is an inventory finding. Binds to: `inventory`.

## Criteria carried — the cross-type families

The families below bind every branch. URC opens the group above because it is also this type's first criterion; the rest are here, and this branch names each of them — the ones that apply say which node, and the ones that do not say why they cannot. The calibration block is in neither group: outside the type criteria this file owns, it arrives with the procedure's entry.

### Claimed to pin — a delivered increment names the row that carries it

A claim that a phase delivered an increment must cite the row that carries it and the evidence that decides it; a claim with no such home is a finding under the lens it was read under. A count carries no mechanical face — no census registry exists and no gate compares the value — so a bare integer plus a count unit in prose is a writing convention rather than a refusal, while an arithmetic over live counts still is a refusal; naming the guard that maintains a value is the reason for a reference, not its form. A count standing where a set could name the same fact is the weaker claim, and the round reads the set. Binds to: `inventory`, `acceptance`.

### Present tense — the ledger states the tree, a conclusion states the work

A charter differs from a spec and a plan here rather than being exempt from them. Its inventory is a ledger, so a row stating that a phase is Done describes the tree on purpose — that is the cell's job, and the tense rule does not refuse it. What the rule refuses is the same refusal in a charter's clothes: a conclusion that descends to a file list or a step-by-step walkthrough is a scope finding, a mechanism statement in the form `path:line` belongs to a plan rather than here, and the condition that must hold belongs to the spec rather than to the charter's prose. Binds to: `scope`, `inventory`.

### Closed waves are history — transposed to closed phases

A charter has phases rather than waves, so the rule reaches this branch in its transposed form, and this transposition is this branch's own: a finding on a phase row the tree shows closed is answered by aligning the cell with what was delivered, never by re-opening that phase's scope, and a finding that would rewrite the split the phase registered is not raised. Where a difference between what a plan carried and what was built is recorded belongs to the plan face's `Frozen block` discipline, not to a second statement here. Binds to: `inventory`, `boundary`.

### Verification evidence — not applicable to this type

The dual evidence the review procedure asks for belongs to branches that judge work a command can decide. A charter asserts program decisions — a phase's scope, its record, its edge — and no build or test decides any of them: the evidence here is a tree read, a plan document, a record. A round on this branch therefore runs no command and says so, and it names the reads it made instead of implying a verification it did not perform.

### Program conformance — not applicable to this type

A charter is the program's own top document: the Phase inventory the check uses to bound a phase is the charter's own table, so there is no row above it for the charter to sit inside. Where a phase's conformance is judged at all, it is judged on the phase spec's branch, at the charter the spec names. A round that ran the check here would compare the document against itself.

## Enumeration obligation

Before judging, enumerate. Within this round, number every sentence of the document that asserts a tree fact or a parameter — the whole list, not the interesting ones — and give each numbered sentence one of three conclusions:

- `核过` — checked, with the evidence named beside it;
- `红` — red, with the reason named beside it;
- `未核` — not checked, with the reason it could not be.

The list stays in the round's `report` (`OUTPUT_REPORT`), sentence by sentence, with those three words as its only conclusions. It changes what coverage means rather than how much work a round is: whether a sentence reaches a conclusion is decided by whether it is in the enumeration, never by whether this round happened to notice it. A list of a dozen entries that are all wording makes a thin round visible; a finding count alone cannot, because few findings may mean a sound charter or a round that did not look.
