---
"@oscaner-skills/cdd-engine": minor
"@oscaner-skills/kairos": minor
---

The board is now a conclusion screen instead of an echo of the ledger.

- **One depth axis.** `cdd board` takes `--detail <brief|standard|full>` (default `standard`): `brief` folds to the header, the conclusion segment, the contract rows and, on the program board alone, the `done` tail line and the charter-unreadable note; `standard` adds the table, the `stuck:` section, the fact block and the anomalous artifact rows; `full` adds every artifact observation plus the node board's note count and its note bodies. `--notes` and `--artifacts` retire into `full` — depth is one axis with one name, not two booleans beside it.
- **Note bodies leave the cell.** Each note prints on its own line in an observation block after the `stuck:` section, as `notes: <row> · <op> <cycle>·a<attempt> — <body>`; the round cell keeps only the `notes +M` count. One board therefore prints the same table columns at `standard` and at `full`, however long the bodies are.
- **Six shared columns on both boards.** `row` · `status` · `version/tasks/wave` · `rounds` · `findings` · `blockers`, with `findings` named once in the header and printed bare in the cell.
- **Judged and killed stay apart.** The tree-level observation splits into `died:` (the interruption family, each cell carrying its recovery sentence) and `blocked:` (the ruling family, each cell ending at its cause); every cell names the row it belongs to. `crashed` no longer appears.
- **Absence readings are two conclusions.** `?` is a value whose carrier could not be read (path empty · no owning row · carrier absent from the tree · unparsable · digest mismatch), `—` is a row that carries no value at all; neither prints `0`.

The two packages release together: the judgement byte and the calibration that reads it are one contract, so a consumer that receives the engine's board without the matching skill text (or the reverse) gets two halves that disagree.
