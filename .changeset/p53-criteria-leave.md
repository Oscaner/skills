---
"@oscaner-skills/cdd-engine": minor
---

The document faces' criteria leave the dispatch prompt, the criteria table keeps only the code
faces, and the self-review obligation registry retires.

- **The prompt carries the type and the shared calibration, nothing per type.** The four document
  faces — `plan`, `phase-spec`, `single-spec`, `overall` — no longer render the lens label row and
  no longer carry that type's criteria prose or its numbered question list: the `**Criteria —
  <type>:**` line keeps only the shared severity calibration, substituted by `reviewGuideOf`. The
  review clause that pointed at the criteria below moves from the shared frame onto the per-type
  shell lines, so the document faces point at the branch the type's name selects while the code
  faces — `wave` and `branch` — keep their bytes exactly as they were; their rendered prompts
  differ from before in the version token alone. `PROMPT_VERSION` is raised once, for all six
  bands together.
- **The table is code-face only.** `CRITERIA_BODIES` is a partial record declaring the two code
  faces and nothing else — no document-face key, no empty string. `bodyOf` answers a document kind
  with a named refusal that says where that type's criteria do live (the review procedure's branch
  for it), rather than an empty string or an undefined crash; `blockOf`, `textOf` and
  `Documents#criteriaOf` narrow to the same code-face key set, so passing a document kind is a
  type error rather than a runtime one. The document faces' lens rows retire with the bodies; the
  code faces' stored questions, `LensQuestions.of()` and the `TargetType → ReviewKind` mapping are
  untouched, and the board's two readers keep reading it.
- **The obligation registry leaves the contract surface.** `SELF_REVIEW_OBLIGATIONS` is deleted
  from `docs/judging`'s contract and from the internal barrel's re-exports: its bodies and titles
  had no reader, and its ids' only reader was the test reconciling them with the procedure's own
  id block. `CLOSED_WAVE_DISCIPLINE` leaves that barrel in the same pass — the two document-face
  bodies retired here were its only readers, so it has no reader left to serve. That is two
  exports, not one. The procedure is now the one definition home, and the reconciliation is
  one-directional — every discipline id a shipped flow cites must resolve in that block; the block
  may carry ids no flow cites. Nothing a consumer installs reached either retired export: this
  package publishes a `bin` and `dist/`, with no library entry, so no published path led to the
  internal barrel. The channels, the round-context cells, the handoff schema, the severity scale
  and every pass condition stay as they were — this changes where the criteria live, never who
  decides a round.

**Upgrade both packages in the same batch.** `@oscaner-skills/kairos` ships the branch files that
now hold each type's criteria; this package no longer carries them in the prompt. An engine newer
than the installed skill is the normal consumer state, and that pair would dispatch a document
face with no criteria at all — the shared calibration and the branch name, nothing else to judge
against. Each branch file names the type it serves, so a mismatched pair reads as a missing branch
rather than as a document that passed; upgrade both anyway.
