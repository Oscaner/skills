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
- **The capsule's report changed.** A stopped round prints `status: BLOCKED` with a `reason:` row
  carrying its stop word, the round's ending sentence and ` · log: <path>`, and prints no `next:`
  row; a round that has a hop keeps `next:` and gains the `reason:` cells behind the fixed
  `log: ` prefix and ` / ` separator. The exit code and the summary row now follow whether the
  round failed, not which status word its carrier holds. A completed round with no carrier prints
  the word table's absent-carrier sentence instead of a blank slot, and a record carrying
  `docGrowth` prints `doc: +N/−M` between the status and the route rows. `cdd board` keeps
  `next: (none)` and prints no `reason:` row.
- **A new status word.** `UNREAD` joins the carrier statuses for a judge round whose carrier
  cannot be read, so "the conclusion was requested" and "the carrier handed none over" no longer
  share a spelling.
- **Four materials, delivered as material.** A wave round's brief ends with up to three extra
  paragraphs in fixed order: `refs:` (one line per unresolved token of the document the round
  judges, with the token's host line), `reach:` (the tokens this round changed that other lines
  still mention, their line list capped at 12 and followed by `… · <N> total`), and `hot:` (one
  row per document section that has accumulated three or more findings across rounds). `--dry-run`
  prints the same `refs:` table for the same document, and the capsule prints the `doc:` growth
  row for an already dispatched round. None of the four adds a gate or a rule-table row.
- **No `undefined` on the refusal face.** A `--recover` request that reaches the double-gap leg
  prints one declared sentence under the bare `cdd <verb>:` anchor.

The `#561` hotfix — `LifecycleReads#touchedDoc` binding the path the document line actually binds
— ships as its own `patch` entry in `.changeset/hotfix-touched-doc-path.md`; this changeset does
not restate it.
