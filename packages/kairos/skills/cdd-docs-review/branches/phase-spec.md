# phase-spec branch

**This branch serves the target type `phase-spec`** — the round context's `TARGET_TYPE` cell, this file's own name, and the procedure's branch selector are the same string, so there is no table to consult and nothing to keep in step. It states the order a `phase-spec` round walks, the labels its findings carry, and the criteria sentences that are this type's alone. The three faces, the failure catalogue and the self-check obligations stay the review procedure's own; this file does not restate them. It does not restate the calibration either: outside the type criteria this file owns, the calibration lives in the procedure's `The document face's calibration` discipline, and a copy here would be the second home.

**A stale pair is visible, never silent.** The skill ships from one package and the engine from another, and a consumer's engine is usually the newer of the two. Because this file opens by naming the type it serves, a round reading it can tell that it is reading its own branch; a mismatch between what the engine sends and what this file expects shows up as a criterion this file does not carry, not as a round that quietly judged nothing.

A `phase-spec` is the design contract a plan consumes. Its downstream is the plan, one resolution step below it — which is why this branch closes on a resolution node and why the `single-spec` branch, whose downstream is the implementation face directly, does not. One step down, that plan turns this document into tasks, and the person acting on this document is the implementer who builds from those tasks, so what they would build wrong is the code itself: a condition this document leaves unwritten becomes a task whose implementer guesses, and the code built against that guess is the wrong thing.

## Lens vocabulary

A finding's `lens` field is drawn from this table and from nowhere else; the three words are the whole set this branch may attach to a defect.

| lens | the question it asks |
| --- | --- |
| `completeness` | Is a condition that must hold left unwritten, so the downstream author can only guess — and guessing wrong changes behaviour? |
| `consistency` | Do two places state the same fact differently, so the downstream reader goes wrong whichever one is taken — and when the document gives a reading (a count, a list, an enumeration), which items does it count, and are those items still on the tree? |
| `clarity` | Can a statement be read two reasonable ways, and do the two readings derive different implementations? |

This is the closed set for the `lens` field: a finding carries one of these three words and no other. Where one of the same spellings occurs below as an ordinary noun — a document's own table name, a section's own heading — it is prose, and a reader resolves it by position rather than by this table. The severity of a finding is not this file's to declare: it arrives with the procedure's calibration block.

## Node chain

Five nodes, walked in this order, in one pass. A defect is carried from the node that found it and never repaired by re-walking an earlier node.

### `advance face`

- **Do**: Read what the engine already renders for this target — whether it is present, what its change history says, how it chains against the documents it points at, and what residue it leaves — and judge one thing only: does the prose agree with that rendered decision. The decision itself stands as given and is never re-judged here.
- **Read**: the rendered decisions for this target; the document's own sentences that speak about them.
- **Exit**: every rendered decision for this target carries a verdict — agreed in one sentence, or carried as a finding that names the decision it contradicts — with both sides counted: the number of decisions rendered and the number of verdicts given.

### `carrier sweep`

- **Do**: The world face. Take every sentence that asserts a tree fact — a path, a symbol, a file that must exist, a thing another document already declares — and check it against the tree as it stands. Then take the carriers the document names by class rather than by line: the docstring that describes its own module, the count, the test that pins a behaviour, the ledger row. For each: does it exist, is it the one the document points at, and is it in the place the document says.
- **Read**: the tree paths and symbols the document asserts; the carriers the document itself names by class; the tree as it stands.
- **Exit**: every asserted tree fact and every named carrier carries a one-line verdict with its evidence — the path that resolves, the symbol where the document says it is, the row that exists — and both sides are counted: the sentences enumerated and the sentences concluded. Beside that pair stand two pairs of its own, neither folded into it and neither folded into the other. A criterion pinned to a field owes the fact that the field carries the meaning the criterion needs — its type and its value domain are the same fact as the criterion's semantics — and not merely that the field exists: the carriers the document names against the carriers whose field was judged to carry that meaning. And a sentence naming a mechanism the tree already carries — a test, an arm, a criteria table, a rendered line, a suffix, a path — owes the shape read at that place, one anchor plus one condition, the shape itself staying in this round's report as its evidence: the sentences that name a tree mechanism against the sentences carrying the shape they read.

### `reading evaluation`

- **Do**: Take every place the document gives a reading — a count, an enumeration, a list, an ordinal — and ask what it counts: are the items still on the tree, does the same list appear a second time in the document, and does the number move the day the items move. A reading whose items have left the tree is a finding in its own right, not a stale footnote.
- **Read**: each reading in the document; the items it counts, on the tree.
- **Exit**: each reading is concluded with both sides counted — the document's number against the tree's count of the same items — or is named as a reading the tree cannot count, with the reason. Beside that pair, and never folded into it, the boundary read reports its own two numbers: every rule the document names, counted from the audited document itself rather than from the few rules this round happened to read, and the rules among them that state a conclusion on all five boundary inputs — the four cells the `domain-before-rule` self-check names, and the tie key, which asks which of two things colliding on one key comes first. A rule missing one of the five is named in the report and not counted into the second number, so a round that read only a few rules cannot fill the left side.

### `whole-doc self-read`

- **Do**: The self-consistency face over the whole document. Find the second statement of every fact wherever it sits — two adjacent sentences, a front-matter cell against its prose, a summary against the section it summarises, a pair of documents that must agree. Then read for clarity: a sentence whose two reasonable readings derive different implementations is a defect even when both readings are defensible.

  Two further questions ride on the same enumeration. Does every word and symbol the document defines — including one the engine already spells the same way — keep one definition and one use, read in this version's own prose: a change-history row and an old sentence quoted in a record are history and are not judged, while a criterion's current entry in a record is not history, so a word whose referent moved inside that entry is that entry contradicting the spec rather than a history line. And is every prohibition in the document closed or derived: is its scope derived from what the prohibition is about, and its exceptions from the nature of the objects it names, rather than enumerated on two sides that each miss the cell its author stands on?

  And the product fallback, one cell at a time. For every product this document defines — one table, its rows the row families, its columns the data columns that board declares — ask the four questions. ① Does this cell have content at all? ② Which byte does this row family, in this column, at this tier really print — is the byte the cell carries that one? ③ Has the document declared its column classes at all — measurement, identity, narrative, in the header or in one sentence of that section — and, once declared, does each printed measurement cell write one unit from the closed set `runs` · `segments` · `counts` · `set members` and never `identities`, while an identity column is read by its declared class and spells no unit in a cell and a narrative column carries none? ④ Does each row's position note give what sits before it and after it, or does one sentence give the whole order? The second question is asked as four outcomes, in this order: the cell writes what this tier and this column really print — pass; the cell writes a placeholder such as `—` or `n/a` — a defect; this tier can print that family and the cell says the family does not print — a defect; this tier really does not print that family, so the cell saying so is a legal reading, and that cell counts into the cells that pass all four reads. A product whose column classes are undeclared cannot run the third question at all: that absence is itself the finding, not a set of cells that passed.
- **Read**: the whole document, end to end, once; the second home of every fact it states; every product it defines, cell by cell; the column classes it declares; the order each product's rows declare.
- **Exit**: the second statements are enumerated as pairs, with the number of pairs found and the number agreed reported, and every pair is either agreed or carried. Beside that pair, and never folded into it, the fallback reports three pairs of its own, each producing its own two numbers and none merged into another: the cells the document defines against the cells that pass all four reads — a tier that really does not print a family counts its cell in, a placeholder and a false `does not print` do not; the measurement columns the document declares against the measurement columns judged, a document that declared no column class having already raised that finding, so neither number of this pair is produced; and the measurements two documents share against the measurements written in one place with every other site pointing there. Beside the fallback's three pairs stand two of its own, neither folded into them and neither folded into the other: the words and symbols the document defines against the words and symbols reported as one definition and one use — counted from this version's prose with history rows excluded, and not from the few words this round happened to scan, while a word whose two uses point at two things is already a finding of its own and does not count into the second number; and the prohibitions the document states against the prohibitions whose scope is closed or derived.

### `resolution check`

- **Do**: Judge the resolution the plan's author will need to act on. A closing criterion stated so coarsely that the plan must invent the missing part, and one stated so finely that it spells mechanism the implementation owns, fail from opposite sides. This node closes the conclusion the `carrier sweep` computed: it does not recompute the carrier list, it lands it.
- **Read**: the criteria the document's closing section states; the carrier list the `carrier sweep` produced; every reading that carries a parameter.
- **Exit**: the conclusion this branch owes — the per-item verdict of the carrier list, and for every parameterised reading the substituted result (the parameter, the value put in its place, and the count it produces) — with both sides' member counts reported for each comparison the sweep made: the carriers named against the carriers concluded, and the items the document counts against the items the tree holds. A retirement owes a red assertion — the retired thing zero times in the output — so beside that pair: the retired items against the retired items carrying a red zero-occurrence arm, a retirement whose only trace is prose counting as no retirement at all. And an acceptance line that asks for a new red assertion owes two names — the mechanism it judges and the existing arm it does not duplicate, the line pointing at that arm whenever one already holds the same invariant, because a second arm over one invariant is a second owner that keeps half the judgement when one side moves: the acceptance items that require a new red assertion against the acceptance items that name an existing arm or show that none holds the invariant. A conclusion that says only that the difference is empty cannot be refuted by the next round; a pair of side counts can.

## Coordinate tier

The discipline's only default is a pin: one fact points to one place, a module-level symbol written `<path>#<SYMBOL>` and a class member `<path>#<Class>#<member>`. A coordinate is a sight line and never an assertion, so this type's tier is fixed row by row below — one row is one criterion, and the row's key is its identity while its wording is this file's own.

| row key | what this branch reads | this type's tier | where the disposition lands |
| --- | --- | --- | --- |
| `coordinate-tier` | whether a coordinate may stand in this document at all, and what it is worth | avoided while the document is written; an occurrence is a writing observation and never an accuracy judgment — a spec fixes direction and a design decision, and a line number is the implementation detail it does not own | a docs-fix round deletes the occurrence, and no round grades its accuracy |
| `symbol-absent` | whether the symbol a pin names sits where the sentence says it does | a blocker, whatever this document's type — a pin's failure, not a coordinate's | a blocker in the round's carrier |
| `range-drift` | whether a coordinate still lands where the sentence claims, followed as a reading question | the pointer is judged by where it lands, never by the number it carries | two, split by this round's own write surface: a round already changing this document carries a warn and owes the finding one disposition; a round that only read it leaves one observation in the report, outside the carrier |

The table is where the tier lives. The `Present tense is refused` family below is the sentence it lands, so the two answer one question rather than two.

## Criteria carried

The six families below are this type's criterion prose. The calibration block is not among them and is not repeated here. Each family names the nodes it binds to, so a family that is silently dropped leaves a visible gap rather than an evenly green round.

### URC — one cycle, lens-tagged findings

Follow URC: single-cycle, lens-tagged findings. The round walks this branch's nodes once, in the order above; a second pass over the same evidence is a new round, not a retry inside this one. Every finding carries exactly one word from the lens table and nothing else in that field, and a finding raised by a node is attributed to that node. Binds to: all five nodes.

### Verification evidence — both sides reported

The reviewer runs the repository's typecheck command and its test command itself, and self-reports the dual evidence: the command and its outcome on both sides. A finding that rests on a build or a test that did not run is not a finding yet — it is an intention, and it says so. Binds to: `carrier sweep` (a tree fact a command decides), `resolution check`.

### Claimed to pin — every behaviour claim is pinned where it lives

Every behaviour claim — a usage-line attribution, a semantic contract, a byte face — cites a pin where the thing it claims lives, and how a pin is written is stated once: in the `pin` declaration line that `author-spec` carries in `cdd-spec-writer` and that `author-plan` carries in `cdd-plan`, and this branch points there instead of restating the spelling. A count carries no mechanical face — no census registry exists and no gate compares the value — so a bare integer plus a count unit in prose is a writing convention rather than a refusal, while an arithmetic over live counts still is a refusal. Naming the guard that maintains a value is the reason for a reference, not its form. The round checks every claim against its pin, claim by claim, and a claim with no pin is a finding under the lens its subject belongs to. Binds to: `carrier sweep`, `reading evaluation`, `resolution check`.

### Present tense is refused

A present-tense description of the tree as it stands is refused in a spec and in a plan alike. What belongs to the plan is the work item — a `- Modify: <path>` line — and what belongs to the spec is the condition that must hold. Restate such a description as that condition. A coordinate is neither: never the substitute for a work item and never an assertion, and the coordinate tier above says what this type reads of one — a plan may carry one as a sight line, while in a spec its appearance is a writing observation a docs-fix round deletes. And ask of every assertion which layer would refute it: a statement only a reading of the implementation can refute — which symbol, which filter, what order, which file — is mechanism prose, so it takes one anchor at most or belongs to the plan. In a design spec a measurement input is a lens-tagged finding unless it is restated as a condition that must hold. Binds to: `carrier sweep`, `whole-doc self-read`.

### Program conformance — the phase sits inside its charter's row

A phase is not judged on its own. Judge it against its parent charter at `INPUT_CHARTER` — the charter its `program:` names: the phase must sit inside the row the charter's Phase inventory registered for it, and a phase that reaches beyond that row is a completeness finding. The same defect reads from the other side when no row registers the phase at all, and it is stated as that missing row rather than as an over-reach. Binds to: `advance face`, `resolution check`.

### Closed waves are history

A closed wave is history: what it delivered is settled, and the difference between what the plan carried and what was built is recorded in the phase record — one difference to one section, appended and never rewritten. A finding on a clause the plan that consumes this spec has already delivered against therefore has exactly two dispositions and no third: record the difference in the phase record, or carry the work as a new task on the plan — never an edit that brings the clause into line with what was delivered, and never work carried into or out of the closed wave. This branch meets the rule whenever the plan that consumes the spec has already closed a wave against one of its clauses: the finding states the difference, and it never becomes an instruction to re-open the split. Binds to: `resolution check`.

## Enumeration obligation

Before judging, enumerate. Within this round, number every sentence of the document that asserts a tree fact or a parameter — the whole list, not the interesting ones — and give each numbered sentence one of three conclusions:

- `核过` — checked, with the evidence named beside it;
- `红` — red, with the reason named beside it;
- `未核` — not checked, with the reason it could not be.

The list stays in the round's `report` (`OUTPUT_REPORT`), sentence by sentence, with those three words as its only conclusions. It changes what coverage means rather than how much work a round is: whether a sentence reaches a conclusion is decided by whether it is in the enumeration, never by whether this round happened to notice it. A list of a dozen entries that are all wording makes a thin round visible; a finding count alone cannot, because few findings may mean a good document or a round that did not look.
