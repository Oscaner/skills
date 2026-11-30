---
"@oscaner-skills/cdd-engine": minor
---

A round record now states how the round ended, and a round's ending is a recorded fact instead of
a value inferred from a status word.

- **New optional keys.** `end` carries `cause` (`completed` · `child-exit` · `spawn-failure` ·
  `over-budget` · `stalled` · `signal`), `logPath` and `logTail` (the tail holds the last 20 lines
  or 4096 bytes, whichever binds first, or states that the coordinate could not be read);
  `docGrowth` carries `added` and `removed`. Both keys are optional and an absent key is an absent
  fact — an older record keeps no key, and nothing backfills `completed` or `+0/−0`.
- **The capsule's report changed.** A round's status word is its carrier's own conclusion —
  `status: BLOCKED` means the carrier declared it, never that the child died. A round that
  stopped (`end.cause` short of `completed`) keeps that word, `APPROVED` included, prints one
  `reason:` row and no `next:` row, and exits 1; a round whose carrier declared a failure prints
  the same failure shape whatever its ending. The `reason:` row's cells are joined by ` · ` in a
  fixed order — the stop word, the round's ending sentence, then the log coordinate behind the
  fixed `log: ` prefix — and a ` · ` inside the ending sentence is rewritten to ` / `, so a
  row's own cells never come from prose. A succeeded round with a hop keeps `next:`, and its
  `reason:` row now carries the ending's `log: ` coordinate after the hop's own reason. The
  exit code and the summary row now follow whether the round failed, not which status word its
  carrier holds. A completed round with no carrier prints the word table's absent-carrier
  sentence instead of a blank slot, and a record carrying `docGrowth` prints `doc: +N/−M` after
  the summary row and before the route rows. `cdd board` prints no `reason:` row and keeps
  `next: (none)` when it has no hop; with a hop it prints `next: <value>` and `reason: <reason>`.
- **A carrier on disk that does not parse is a carrier, not an absence.** The ledger's carrier
  lookup answers a coordinate from three states instead of two: the record's own `carrierPath`,
  then the finalized carrier, then the draft the round wrote — and only a MISSING file reads as
  absent. A file that is on disk while its JSON does not parse now answers ITS OWN path, where it
  used to answer the empty coordinate that also meant "this round wrote no carrier". Four readings
  move with it: the capsule's `handoff:` cell prints that path instead of the absent-carrier
  sentence; `cdd board`'s artifact list gains a row for a broken review carrier (it can name the
  coordinate now); its orphan list loses one, because a carrier on disk whose name carries no
  round identity and whose bytes do not parse now reads as claimed; and a fix round's requesting
  carrier resolves instead of landing on the absent side — the findings it reads stay empty, so
  the dispositions a fix round owes are unchanged. The round-token content cell is unchanged: it
  parses the JSON itself, so a broken carrier still reads `NO_CARRIER` there. The absent-carrier
  sentence therefore means exactly one thing now — this round wrote no carrier. Older records are
  untouched: a carrier that is not on disk (never written, or deleted since) still reads absent,
  `carrierPath` stays optional, and nothing is backfilled.
- **A new status word.** `UNREAD` joins the carrier statuses for a judge round whose carrier
  cannot be read, so "the conclusion was requested" and "the carrier handed none over" no longer
  share a spelling.
- **Four materials, delivered as material.** A wave round's brief ends with up to three extra
  paragraphs in fixed order: `refs:` (the resolved/unresolved counts, then each unresolved token
  of the document the round judges with its host line, after an em dash and joined by `; `),
  `reach:` (the tokens this round changed that other lines still mention, their line list capped
  at 12 and followed by `… · <N> total`), and `hot:` (one row per document section that has
  accumulated three or more findings across rounds — keyed on the carrier's own `section`, which
  together with `line` now reaches the read projection instead of being dropped there, so a
  finding written without `section` takes no part in the aggregation). `--dry-run` prints the
  same `refs:` table for the same document, and the capsule prints the `doc:` growth row for an
  already dispatched round. None of the four adds a gate or a rule-table row.
- **No `undefined` on the refusal face.** A `--recover` request that reaches the double-gap leg
  prints one declared sentence under the bare `cdd <verb>:` anchor.

The `#561` hotfix — `LifecycleReads#touchedDoc` binding the path the document line actually binds
— ships as its own `patch` entry in `.changeset/hotfix-touched-doc-path.md`; this changeset does
not restate it.
