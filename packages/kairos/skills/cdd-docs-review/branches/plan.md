# plan branch

**This branch serves the target type `plan`** — the round context's `TARGET_TYPE` cell, this file's own name, and the procedure's branch selector are the same string. It states the order a `plan` round walks, the labels its findings carry, and the criteria sentences that are this type's alone. The three faces, the failure catalogue and the self-check obligations stay the review procedure's own and are not restated here; nowhere does this file restate the calibration either — outside the type criteria this file owns, the calibration lives in the procedure's `The document face's calibration` discipline.

**A stale pair is visible, never silent.** The skill and the engine ship from separate packages, and a consumer's engine is usually the newer of the two. Naming the type this file serves is what makes the mismatch legible: a round reading this file knows which branch it is in, so a criterion the file does not carry reads as a missing branch rather than as a plan that passed.

A plan is judged against its design spec at `INPUT_SPEC` — the round context cell that names the design document the plan's `slug` resolves to, never a key the plan's front-matter carries. This branch therefore starts with the arithmetic that comparison permits and ends with prose: the reading set and the attribution union are computed first, so the round begins with a difference rather than with an impression. Judged from that difference, the person acting on this document is the dispatcher who turns it into waves, so what they would build wrong is the dispatch: the wrong wave, when a requirement owned by no task or a step that cannot run goes unnoticed, or the wrong home for a difference, when a frozen block is brought into line instead of a section of the phase record.

## Lens vocabulary

A finding's `lens` field is drawn from this table and from nowhere else. Each of the four nodes below carries exactly one of the four words, so a finding's lens names the node that raised it.

| lens | node it belongs to | the question it asks |
| --- | --- | --- |
| `completeness` | `mapping sweep` | Is a spec requirement owned by no task, so implementation skips it silently and the requirement never ships? |
| `decomposition` | `write-surface sweep` | Does the task granularity make a step impossible to verify on its own, so a defect crosses steps with nobody noticing? |
| `buildability` | `spec-literal sweep` | Is a step of the plan not executable against the tree as it stands — a missing prerequisite, a command that does not exist, an order no edge permits? |
| `consistency` | `marker sweep` | Does the plan state a fact the tree owns, so the two homes disagree the day either moves? |

This is the closed set for the `lens` field: a finding carries one of these four words and no other. Where one of the same spellings occurs below as an ordinary noun — a document's own table name, a section's own heading — it is prose, and a reader resolves it by position rather than by this table. Severity is not this file's to declare: it arrives with the procedure's calibration block.

## Node chain

Four nodes, walked in this order, in one pass. A defect is carried from the node that found it and never repaired by re-walking an earlier node.

### `mapping sweep`

- **Do**: Compute the difference the round opens with, before reading for anything else. The reading set `R` is every requirement the design spec at `INPUT_SPEC` states, enumerated at the granularity of its own sections and deduplicated. The attribution union `U` is every requirement the tasks' `Consumes` spec anchors name, unioned across the tasks. Then report both member counts and both differences: what `R` holds and `U` does not is a spec requirement owned by no task — a completeness finding, named requirement by requirement; what `U` holds and `R` does not is an anchor naming something the spec never states, carried as the anchor defect it is. Then read the write surface, the prose and the markers with the difference already on the page, and ask of every reading a step or an acceptance line cites: what is the subject of this reading, and can the task that owns it edit the files its hits land in? A reading whose hits leave its owning task's `Files` is a completeness finding: the step citing it cannot carry it.
- **Read**: the design spec at `INPUT_SPEC`; every task's `Consumes`, taken as a set of requirements and as nothing else.
- **Exit**: the counts are on the page and the differences are enumerated member by member — the size of `R`, the size of `U`, and each side of the difference named rather than summarised. A report that says only that the difference is empty cannot be refuted by the next round; two counts can.

**The `Consumes` discipline this node depends on.** `U` is computable only if each task's `Consumes` says which kind of input each line is, because the three kinds are not interchangeable. A plan states them under three separate labels, and this discipline is a reading rule for this round — it adds no document field and no gate:

- **A spec anchor** is written as the spec section it lands in followed by the requirement that section states — one requirement per line, the section named once and its requirements listed under it. That is what makes the anchor a set: the round can union the lines and count them. An anchor written as a topic, a paraphrase or a bare section name states no member and contributes nothing to `U`.
- **A symbol on the tree** is written as its path plus the symbol name, and contributes nothing to `U`: it is a place the work touches, not a requirement the spec states.
- **A prior task's delivery** is written as the task it waits on plus what that task hands over, and contributes nothing to `U` either: it is an edge in the order, not a requirement.

The three kinds are listed separately rather than mixed in one list, because a mixed list is exactly the state in which `R` minus `U` has no definition.

### `write-surface sweep`

- **Do**: Read what each task declares it writes — the files it modifies and the files it creates — and judge the split, not the paths alone. Two tasks that write one file are not separable steps, and a step whose write surface is a whole subtree is not verifiable on its own; either is a decomposition finding. Then ask of every line a task's `Files` declares: which reading decides this line? A path a task declares and no reading judges is a task not finished — a decomposition finding, not a small one. Then check the surface against the tree: a path a task writes is either already there or created by a task the order permits to run first.
- **Read**: each task's declared write surface; the order its dependencies permit; the tree as it stands.
- **Exit**: every declared path carries a verdict — exists, created by an earlier task, or carried as a finding — and both sides are counted: the tasks whose surface was read and the surfaces that resolved. **And every shape a task changes is followed to its callers**: a request / response shape, a function signature or a field set that changes carries the production call sites and the existing tests the change will red, counted both ways — the callers named and the callers found. A shape change with no caller list is an unanswered task, not a small one: the callers are what makes the change costly, and a plan that asserts "the tests still pass" without naming them has not looked.

### `spec-literal sweep`

- **Do**: Judge the plan's prose against the spec's literal statements. Every requirement the spec states must be carried by a task at the resolution the spec states it, and a step that restates a requirement as something looser or as something the spec does not say is not executable by the author who reads it. A step that names a command, a flag or a path the tree does not have is the same defect with a different cause. Then ask of the plan's own set of landing points: is it, member for member, exactly the set the design spec declares? A fourth kind the spec never states is not the plan's to invent.
- **Read**: the spec's sentences at `INPUT_SPEC`; the task's own wording; the tree where a step names something on it.
- **Exit**: each requirement carried by a task is concluded with both sides named — the spec sentence and the plan sentence, or the reason they cannot be lined up — and the counts are reported: requirements carried and requirements concluded.

### `marker sweep`

- **Do**: Read the tenses and the markers last. A plan states work — `- Modify: <path>` — and never a present-tense description of the tree as it stands, and never a prose `path:line` in place of a work item; where such a description sits, it is restated as the condition that must hold. Then close the conclusion `mapping sweep` computed: this node lands that difference, it does not recompute it.
- **Read**: the plan's sentences for tense and for marker shape; the difference the `mapping sweep` produced.
- **Exit**: the conclusion this branch owes — the size of the reading set `R` and the size of the attribution union `U`, with the difference enumerated member by member and each marker verdict stated in one line. Both member counts are owed here even when the difference is empty: the counts are what a later round can contradict, and an empty difference with no counts is a claim nothing can refute.

## Coordinate tier

The discipline's only default is a pin: one fact points to one place, a module-level symbol written `<path>#<SYMBOL>` and a class member `<path>#<Class>#<member>`. A coordinate is a sight line and never an assertion, so what this type reads of one is fixed row by row below — one row is one criterion, and the row's key is its identity while its wording is this file's own.

| row key | what this branch reads | this type's tier | where the disposition lands |
| --- | --- | --- | --- |
| `coordinate-tier` | whether a coordinate may stand in this document at all, and what it is worth | allowed, optional, and never judged for accuracy — a sight line at most, never the substitute for the work item a `- Modify: <path>` line states and never an assertion | no finding on the coordinate itself; the reading question it opens is the `range-drift` row |
| `existence-by-verb` | whether a path a `Files` line declares is on the tree, read by that line's own verb | a `Create:` path already on the tree is a blocker; a `Modify:` · `Delete:` or `Test:` path absent from it is a blocker | a blocker in the round's carrier |
| `create-row-range` | whether a coordinate on a `Create:` row is judged at all | not judged — a path that is not on the tree yet has no line to read | no finding; the row sits outside the reading |
| `symbol-absent` | whether the symbol a pin names sits where the sentence says it does | a blocker, whatever this document's type — a pin's failure, not a coordinate's | a blocker in the round's carrier |
| `range-drift` | whether a coordinate still lands where the sentence claims, followed as a reading question | the pointer is judged by where it lands, never by the number it carries | two, split by this round's own write surface: a round already changing this document carries a warn and owes the finding one disposition; a round that only read it leaves one observation in the report, outside the carrier |

The table is where the tier lives. The `Present tense is refused` family below is the sentence it lands, so the two answer one question rather than two.

## Criteria carried

The families below are this type's criterion prose, and the headings that carry them are the count. The calibration block is not among them and is not repeated. Each family names the node it binds to, so a family silently dropped leaves a visible gap rather than an evenly green round.

### URC — one cycle, lens-tagged findings

Follow URC: single-cycle, lens-tagged findings. The round walks the four nodes once, in the order above; a second pass over the same evidence is a new round, not a retry inside this one. Every finding carries exactly one lens word from the table, and that word names the node that raised it. Binds to: all four nodes.

### Spec conformance — the plan is judged against its spec

The plan is judged against its design spec at `INPUT_SPEC`, the design document whose `slug` this plan shares: every spec requirement must map to a task, and a spec requirement with no owning task is a completeness finding. The mapping is computed as a difference before the prose is read, so the finding is a member the round can name, not a suspicion it formed while reading. Binds to: `mapping sweep`.

### Verification evidence — both sides reported

The reviewer runs the repository's typecheck command and its test command itself and self-reports the dual evidence, both commands with their outcomes. A finding that rests on a command names both; a claim that rests on neither is reported as a reading rather than as a verification. Binds to: `write-surface sweep`, `spec-literal sweep`.

### Claimed to pin — every behaviour claim is pinned where it lives

Every behaviour claim — a usage-line attribution, a semantic contract, a byte face — cites a pin where the thing it claims lives, and how a pin is written is stated once: in the `pin` declaration line that `author-plan` carries in `cdd-plan` and that `author-spec` carries in `cdd-spec-writer`, and this branch points there for it. The round checks every claim against its pin, claim by claim, and a claim with no pin is a finding under the lens of the node that read it. A count carries no mechanical face — no census registry exists and no gate compares the value — so a bare integer plus a count unit in prose is a writing convention rather than a refusal, while an arithmetic over live counts still is a refusal; and naming the guard that maintains a value is the reason for a reference, not its form. Binds to: `write-surface sweep`, `spec-literal sweep`.

### Present tense is refused

A present-tense description of the tree as it stands is refused in a spec and in a plan alike. What belongs to the plan is the work item — a `- Modify: <path>` line — and the condition that must hold belongs to the spec; restate such a description as that condition. A coordinate is neither: never the substitute for a work item and never an assertion, and the coordinate tier above says what this type reads of one — a plan allows one as a sight line and never judges its accuracy, while in a spec its occurrence is deleted by a docs-fix round. And ask of every assertion which layer would refute it: a statement only a reading of the implementation can refute — which symbol, which filter, what order, which file — is mechanism prose, so it takes one anchor at most or belongs to the plan.

A sentence of that shape names a mechanism the tree already carries — a test, an arm, a criteria table, a rendered line, a suffix, a path. Written before that place was read, the sentence asserts the tree in the author's memory, and the cell between that tree and the tree is exactly the defect this family catches. So such a sentence carries one anchor written in the `pin` form the two authoring skills declare — `<path>#<SYMBOL>` — and one condition that must hold; the shape read (which lines it reads, what it asserts, what it judges) belongs to the round's report as its evidence, and the anchor is never a second home for it. Binds to: `marker sweep`.

### Frozen blocks — the difference is the yardstick

A task block the wave closed is frozen: from the moment its task set first closed, none of its existing bytes changes — an append included. The frozen face is one continuous range of the block — its heading line through its last line, so every section between them, `Objective` and `DependsOn` among them, is inside it, and the face is never a collection assembled from section names — and the freeze is monotone: a wave recomputed, a wave reopened or a new layer inserted beneath it unfreezes nothing.

Two questions, split by that line:

- **A task block the plan has not dispatched** — is this sentence executable against the tree as it stands today? A missing prerequisite, a path the tree does not have, an order no dependency edge permits is a buildability finding: a prediction has to be executable.
- **A task block already frozen** — judge it for consistency with itself and nothing else: does the block contradict itself, and is there a sentence that cancels its own `Acceptance`? Nobody reads "the tree as it stood when this block froze" — that moment is a boolean, it holds no snapshot — so it is not judged, on either side.

Then ask where a finding goes. One that lands on a frozen block has exactly two dispositions: append a section of the difference to the phase record (`docs/kairos/records/<phase>.md` — one difference to one section, a fenced block of three lines, `delivered-as: <task id>`, `planned: …`, `built: …`, appended and never rewritten; the records directory is outside the document world, so writing it moves no digest and re-books nothing), or carry the work as a new task under the appending-work discipline, whose layer lands strictly later than the last dispatched wave. Nothing else answers it: the plan document is not brought into line with what was built, and a difference already written down stays as it is — no new deviation, no edit to the section that holds the old one. A third shape sits beside those two and is neither a finding nor this round's to raise: a user's ruling that re-scopes a closed task is the orchestrator's own edit, landed outside any round — that is not an exemption from this family, it is outside the face the family reads.

Whether delivery satisfied the block is not a question this branch asks: it reads a block, never a block's delivery. Binds to: `write-surface sweep`, `marker sweep`.

### Program conformance — not applicable to this type

A plan carries no `program:` front-matter and it is not a phase, so no charter's Phase inventory holds a row for it: the family's row-level criteria have nothing to stand on. The charter is not missing from the round, though — when the design spec at `INPUT_SPEC` carries a `program:`, the round context hands that charter in at `INPUT_CHARTER`, and both inputs are conformance references at different resolutions: `INPUT_SPEC` is the sentence-by-sentence alignment baseline, `INPUT_CHARTER` is the boundary of the program the phase belongs to. A plan that reaches past either is a completeness finding against what that document states, never a program-conformance finding of this family.

## Enumeration obligation

Before judging, enumerate. Within this round, number every sentence of the document that asserts a tree fact or a parameter — the whole list, not the interesting ones — and give each numbered sentence one of three conclusions:

- `核过` — checked, with the evidence named beside it;
- `红` — red, with the reason named beside it;
- `未核` — not checked, with the reason it could not be.

The list stays in the round's `report` (`OUTPUT_REPORT`), sentence by sentence, with those three words as its only conclusions. It changes what coverage means rather than how much work a round is: whether a sentence reaches a conclusion is decided by whether it is in the enumeration, never by whether this round happened to notice it. A list of a dozen entries that are all wording makes a thin round visible; a finding count alone cannot, because few findings may mean a good plan or a round that did not look.
