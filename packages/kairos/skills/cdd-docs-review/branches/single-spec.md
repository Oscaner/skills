# single-spec branch

**This branch serves the target type `single-spec`** — the round context's `TARGET_TYPE` cell, this file's own name, and the procedure's branch selector are the same string. It is the `phase-spec` branch with one node removed, and it writes that one difference and nothing beside it: the criteria prose, the lens questions and the per-node Do and Exit all live in `phase-spec.md`, and a second copy of any of them here would be the copy that drifts.

**A stale pair is visible, never silent.** The skill and the engine ship from separate packages and a consumer's engine is usually the newer of the two. Naming the type this file serves is what makes a mismatch legible: a round reading this file knows which branch it is in, so a criterion the file does not carry reads as a missing branch rather than as a document that passed.

A single spec is not a phase: it carries no `program:` front-matter and no `INPUT_OVERALL`, and it is not registered in any charter's Phase inventory. Its downstream is the implementation face directly, one step below it, with no plan in between.

## Lens vocabulary

A finding's `lens` field is drawn from this table and from nowhere else. The three words are the same set the `phase-spec` branch declares, because both targets are one review kind; the question each word asks is stated once, beside the table in `phase-spec.md`, and is not repeated here.

| lens | the question it asks |
| --- | --- |
| `completeness` | stated in `phase-spec.md`, under the lens table |
| `consistency` | stated in `phase-spec.md`, under the lens table |
| `clarity` | stated in `phase-spec.md`, under the lens table |

This is the closed set for the `lens` field: a finding carries one of these three words and no other. Where one of the same spellings occurs below as an ordinary noun — a document's own table name, a section's own heading — it is prose, and a reader resolves it by position rather than by this table. Severity is the engine's, carried by the prompt's shared calibration, and is never declared here.

## Node chain

Four nodes, walked in this order, in one pass, with the Do, Read and Exit of each read from `phase-spec.md` — the nodes carry the same names there, so a reader lands on the same section without a mapping:

1. `advance face`
2. `carrier sweep`
3. `reading evaluation`
4. `whole-doc self-read`

This branch's last node is `whole-doc self-read`, and its Exit is the one `phase-spec.md` states for that node: a conclusion form that reports the pairs found and the pairs agreed, both counts named. Its comparisons are the same comparisons, so the same two-sided counts are owed.

## Delta from the `phase-spec` branch

One difference, and it is the whole difference:

- **No `resolution check` node.** That node judges whether the document's resolution matches the step its downstream must take, and this type's downstream is the implementation face rather than a plan: there is no intermediate author whose guessing a too-coarse condition would turn into a wrong implementation, so the node would have nothing to consume. The carrier list the `carrier sweep` computes is therefore concluded by that node itself, under the Exit stated there, and not re-landed by a fifth one.

## Criteria carried

The six families are this type's criteria, and every one of them is carried sentence for sentence in `phase-spec.md`, where the same review kind's prose has its one home. What follows names each family and what it binds to in a four-node round, so that a family silently missing from the branch it points at is visible from here as well:

- **URC — one cycle, lens-tagged findings.** One pass over the four nodes, every finding carrying exactly one word from the lens table. Binds to all four nodes.
- **Verification evidence — both sides reported.** The reviewer runs the repository's typecheck and test commands and reports both commands with their outcomes. Binds to `carrier sweep`.
- **Claimed to pin — every behaviour claim is pinned where it lives.** A behaviour claim cites a colocated pin by module path plus symbol name; a line number is not a pin; a count carries no mechanical face; a claim with no pin is a finding under the lens its subject belongs to. Binds to `carrier sweep` and `reading evaluation`.
- **Present tense is refused.** A present-tense description of the tree as it stands is restated as the condition that must hold; a prose `path:line` is never the form; mechanism prose takes one anchor at most. In a single spec a measurement input is a lens-tagged finding unless it is restated as a condition. Binds to `carrier sweep` and `whole-doc self-read`.
- **Program conformance — not applicable to this type.** A single spec carries no `program:` and no `INPUT_OVERALL`, and it is not a phase, so there is no charter row for it to sit inside: the check has nothing to stand on here, and a round that ran it anyway would invent a parent the document does not have.
- **Closed waves are history.** A finding on the content face of an already-closed task block is answered by amending the document to align with the delivered split, never by carrying work into or out of a closed task. Binds to `whole-doc self-read`.

## Enumeration obligation

Before judging, enumerate. Within this round, number every sentence of the document that asserts a tree fact or a parameter — the whole list, not the interesting ones — and give each numbered sentence one of three conclusions:

- `核过` — checked, with the evidence named beside it;
- `红` — red, with the reason named beside it;
- `未核` — not checked, with the reason it could not be.

The list stays in the round's `report` (`OUTPUT_REPORT`), sentence by sentence, with those three words as its only conclusions. Whether a sentence reaches a conclusion is decided by whether it is in the enumeration, never by whether this round happened to notice it: a short list of all-wording entries makes a thin round visible, where a finding count alone cannot.
