# decision type

**This type file serves the target type `decision`** — the round context's `TARGET_TYPE` cell, this file's own name, and the procedure's type file selector are the same string. A decision record has no dispatched review round: the `decision` group carries no `review` leaf, and the author-side self-check reads no type file — so nothing walks this file, and it claims no self-check consumer. It exists because every document type ships one type file of its own, so the type that has no review face still declares its lens words, its coordinate tier and its calibration pointer here rather than borrowing another type's.

**A stale pair is visible, never silent.** The skill and the engine ship from separate packages and a consumer's engine is usually the newer of the two. Naming the type this file serves is what makes a mismatch legible: this file declares the type it serves, so a future round that reads it knows which type it is judging rather than judging by a file that quietly said nothing.

This file owns no calibration of its own — outside the type criteria this file owns, the calibration lives in the procedure's `The document face's calibration` discipline, and a copy here would be the second home.

## Lens vocabulary

A finding's `lens` field is drawn from this table and from nowhere else; the three words are the whole set a judgment on a decision record may attach to a defect.

| lens | the question it asks |
| --- | --- |
| `completeness` | Is a premise, a rejected approach or a consequence left unwritten, so a later reader cannot tell what the decision settled? |
| `consistency` | Do two places — a front-matter link, a relation key and the prose around it — state the record's identity or its links differently? |
| `clarity` | Can a statement be read two reasonable ways, and do the two readings settle different decisions? |

This is the closed set for the `lens` field: a finding carries one of these three words and no other. Where one of the same spellings occurs below as an ordinary noun it is prose, and a reader resolves it by position rather than by this table. The severity of a finding is not this file's to declare: it arrives with the procedure's calibration block.

## Coordinate tier

The discipline's only default is a pin: one fact points to one place, a module-level symbol written `<path>#<SYMBOL>` and a class member `<path>#<Class>#<member>`. A coordinate is a sight line and never an assertion, so this type's tier is fixed row by row below — one row is one criterion, and the row's key is its identity while its wording is this file's own.

| row key | what this type file reads | this type's tier | where the disposition lands |
| --- | --- | --- | --- |
| `coordinate-tier` | whether a coordinate may stand in this document at all, and what it is worth | not written: a landed decision is a frozen record of what was decided and why, and a coordinate is stale before the next reader arrives | no finding on a coordinate as such; a sentence written as one is restated as the condition it meant |
| `symbol-absent` | whether the symbol a pin names sits where the sentence says it does | a blocker, whatever this document's type — a pin's failure, not a coordinate's | a blocker in the round's carrier |
| `range-drift` | whether a coordinate still lands where the sentence claims, followed as a reading question | the pointer is judged by where it lands, never by the number it carries | two, split by this round's own write surface: a round already changing this document carries a warn and owes the finding one disposition; a round that only read it leaves one observation in the report, outside the carrier |

## Enumeration obligation

Before judging, enumerate. Within this round, number every sentence of the document that asserts a tree fact or a parameter — the whole list, not the interesting ones — and give each numbered sentence one of three conclusions:

- `核过` — checked, with the evidence named beside it;
- `红` — red, with the reason named beside it;
- `未核` — not checked, with the reason it could not be.

The list stays in the round's `report` (`OUTPUT_REPORT`), sentence by sentence, with those three words as its only conclusions.
