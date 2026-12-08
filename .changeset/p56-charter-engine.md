---
"@oscaner-skills/cdd-engine": minor
---

rename the document type word `overall` to `charter` — `--type charter`, `doc-type: charter`, a `charter` board row, and a `--type overall` refusal that names its replacement. The four document types are now derived from the one tuple each; `RENAMED_TYPES` is the retired word's only hand-written home. The prompt band's `$version` moves to 33, since the band's bytes moved with the round-context cell named below.

Migration — four in-package moves, all landed in this release:

- **The phase spec's `## Deviations` table header** is now `| Charter assumption | Phase decision | Charter updated? |`. A phase spec written against the previous header is no longer judged on that row — the row is conditional, so the old header matches nothing and raises no finding rather than reporting a mismatch. Rename the three column headers in any existing phase spec.
- **The charter doc root moved**: `docs/kairos/overalls/` → `docs/kairos/charters/`, and the file-name suffix `-overall.md` → `-charter.md`. The engine reads the root from its one declared segment, so a document left under the old directory falls outside every doc-root scan and is invisible rather than refused. Move the directory and the file names by hand.
- **The dispatch's round context renamed one cell**: `INPUT_OVERALL` → `INPUT_CHARTER`. The engine writes it and the installed plugin's procedures read it, so the rename is a wire format between the two packages — upgrade `@oscaner-skills/kairos` in the same batch (the kairos changeset carries its side).
