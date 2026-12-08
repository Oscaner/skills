---
"@oscaner-skills/cdd-engine": minor
---

rename the document type word `overall` to `charter` — `--type charter`, `doc-type: charter`, a `charter` board row, and a `--type overall` refusal that names its replacement. The four document types are now derived from the one tuple each; `RENAMED_TYPES` is the retired word's only hand-written home.

Migration: the phase spec's `## Deviations` table header is now `| Charter assumption | Phase decision | Charter updated? |`. A phase spec written against the previous header is no longer judged on that row — the row is conditional, so the old header matches nothing and raises no finding rather than reporting a mismatch. Rename the three column headers in any existing phase spec.
