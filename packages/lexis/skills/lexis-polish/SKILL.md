---
name: lexis-polish
description: Polish or diagnose a passage in English or Chinese against the lexis-style rule groups. Runs a hard prerequisite on loading lexis-style, diagnoses the passage group by group, repairs only when asked and only in a named file, and ends with a six-question final check before delivering a rewrite or a diagnostic report.
---

# Lexis Polish

## Flow Digraph

```mermaid
flowchart TD
  A[run-lexis-style-session] --> B{mode?}
  A -->|lexis-style missing| X((BLOCKED: load lexis-style))
  B -->|rewrite| C[diagnose]
  B -->|diagnose-only| C
  C --> D{repair?}
  D -->|rewrite| E[repair]
  D -->|diagnose-only| F[deliver]
  E --> F
  F --> G((DONE: report delivered))
```

## Node Definitions

### `run-lexis-style-session`

- **Do**: Load the `lexis-style` rule contract before any judgment. In Claude Code run `/lexis:lexis-style`; in pi run `/skill:lexis-style`. Read its four rule groups (`paragraphs`, `connectives`, `reference`, `punctuation`) into the current context and do not proceed on memory of a rule; if the skill is missing, stop with `BLOCKED (load lexis-style)`.
- **Read**: the current context; the passage or file the author named, if any.
- **Exit**: the `lexis-style` rule contract is present in context → `mode?`.
- **Fail**: `lexis-style` is missing or cannot be loaded → `BLOCKED (load lexis-style)`.

### `mode?`

- **Do**: Choose the delivery mode. `rewrite` is the default when the author wants a corrected passage; `diagnose-only` applies when the author wants advice and no rewrite. Ask when the request makes the mode impossible to tell.
- **Read**: the author's request and whether the author asked for an edit, an opinion, or both.
- **Exit**: `rewrite` → `diagnose`; `diagnose-only` → `diagnose`.
- **Fail**: the request states neither a rewrite nor a diagnosis goal → ask the author which delivery they want before continuing.

### `diagnose`

- **Do**: Check the passage against the `lexis-style` rule groups one group at a time, in the order `paragraphs`, `connectives`, `reference`, `punctuation`, and name the problem without restating the rule text. For a paragraph seam, put the last sentence of one paragraph beside the first sentence of the next, name what they fail to share, and name the missing relation before any rewrite; do not add a connective to supply a missing referent. For reference, locate each pronoun, time or scope expression, and ellipsis that can be read two ways, for example 会议前两天他出差了 → 离会议还有两天时他出差了, 会议改到周五前 → 会议改到周五上午, and 请他在它还很小的时候看看 → 请他在项目还很小的时候看一眼项目. For terms, flag a fresh figure where the piece already has a concrete word. For punctuation, list every `：`, `: `, `—`, `——` and `–` hit that is not quoted speech, code, YAML, a table, a block lead-in or a list.
- **Read**: the passage's paragraph boundaries, first and last sentences, register changes, connectives, pronouns and time or scope phrases, ellipses, repeated terms and fresh synonyms, and punctuation marks.
- **Exit**: one finding list per rule group, each finding naming the missing relation, referent or expression → `repair?`.
- **Fail**: no passage or manuscript text is in hand → ask the author for the text instead of inventing an example or a passage.

Contrast examples to calibrate each finding, drawn from the same sources as the `lexis-style` rules rather than restating them:

| Weak opener | Better |
| --- | --- |
| The cache is cold. The reason is simple: nothing warmed it. | The cache is cold. Nothing warmed it. |
| Three options exist. First: merge. | Three options exist: merge, rebase and squash. |
| 我在这行做了十年，也带团队。 | 带团队是这十年里才有的事。 |

| Seam | Bridge |
| --- | --- |
| … 我知道这事瞒不了一周。→ 第二天我到了公司才发现晚了。 | … 我知道这事瞒不了一周。→ 没瞒住，第二天到了公司就有人问起。 |

| Instead of | Write |
| --- | --- |
| The reason is simple: the cache is cold. | The reason is simple. The cache is cold. |
| He rewrote the parser — slowly, carefully — and shipped it. | He rewrote the parser slowly and carefully, then shipped it. |
| Three options: merge, rebase, squash. | Three options are merge, rebase and squash. |
| 我算了下：还差三小时。 | 我算了下，还差三小时。 |
| 他不是懒 —— 是不敢。 | 他不是懒。他是不敢。 |
| 首先，我们要分析问题。其次，我们要提出方案。 | 先看清问题，再谈方案。 |

### `repair?`

- **Do**: Gate on the mode chosen at `mode?`. In `rewrite` mode continue to `repair`; in `diagnose-only` mode skip `repair` and go straight to `deliver`.
- **Read**: the chosen mode and the diagnosis record.
- **Exit**: `rewrite` → `repair`; `diagnose-only` → `deliver`.
- **Fail**: the mode is missing or unreadable → return to `mode?` and ask again.

### `repair`

- **Do**: Apply the fixes the diagnosis named while preserving every fact, the degree of certainty, citations and the author's voice. Edit a file in place only when the author named that file and asked for an edit; otherwise put the rewritten passage in the reply. Do not reorder the paragraph structure, and do not add a new claim to smooth a seam. Keep each change tied to the rule group that found it, for example replacing a label colon with a sentence, naming a missing referent in the first sentence of the new paragraph, or restoring one term for one thing, calibrated against the contrast examples listed under `diagnose`.
- **Read**: the diagnosis, the source passage or named file, and the chosen mode.
- **Exit**: the rewritten passage, or the named file edited in place → `deliver`.
- **Fail**: the source text is missing, or the author asked for an edit without naming a file → ask before editing and deliver no silent file change.

### `deliver`

- **Do**: Deliver the rewrite in `rewrite` mode or the diagnostic report in `diagnose-only` mode, then run the six-question final check before finishing: (1) does every paragraph's first sentence share something with the sentence before it; (2) does every register change have a concrete bridge; (3) is every connective marking a real relation and none of them stacked; (4) is any pronoun, time or scope phrase readable two ways; (5) is there one term per thing and no fresh figure for something already named; (6) does any colon, dash or "X is not Y — it is Z" shape remain, and does it survive the punctuation check. Also scan the delivered text for `：`, `: `, `—`, `——` and `–`; every hit must be quoted speech, code, YAML, a table, a block lead-in or a list, or it is rewritten into a sentence.
- **Read**: the diagnosis and the rewritten passage, or the diagnostic report.
- **Exit**: the rewrite or the diagnostic report is delivered with the final check answered → `((DONE: report delivered))`.
- **Fail**: the final check finds an unresolved break in a rewrite → name the break and return to `repair` before delivering.

## Disciplines

### Load the contract first

- **Applies to**: `run-lexis-style-session`
- **Rule**: Load `lexis-style` through `run-lexis-style-session` before diagnosing or repairing anything; do not judge from memory of the rules.
- **Reason**: `lexis-style` is the one home for the rule text, reasons and sources, so a judgment made before loading it invites a second copy and a drifting rule.
- **Authority**: procedure:self

### Report the missing relation before the rewrite

- **Applies to**: `diagnose` · `repair` · `deliver`
- **Rule**: Name the missing relation, referent or expression and the rule group that found it before offering a rewrite; do not silently smooth a seam or pad it with a connective.
- **Reason**: A silent rewrite leaves the pattern in place for the next paragraph, and a connective can only mark a relation the sentences already carry.
- **Authority**: procedure:self

### Keep facts and certainty intact

- **Applies to**: `diagnose` · `repair` · `deliver`
- **Rule**: Preserve every fact, the degree of certainty, citations and the author's voice; change wording for a diagnosed reason and never add a claim, reorder the paragraph structure, or edit a file the author did not name.
- **Reason**: Polish serves the author's argument, not a different one; a smoother sentence that changes what is claimed or how sure the author is has broken the draft.
- **Authority**: procedure:self

## Invariants

| # | Invariant |
|---|---|
| I1 | **Load the contract first** — `lexis-style` is loaded through `run-lexis-style-session` before any judgment; when it is missing the run stops at `BLOCKED (load lexis-style)` |
| I2 | **No rule restatement** — findings name the `lexis-style` rule group rather than repeating its rule text |
| I3 | **`diagnose-only` never edits** — that mode delivers a diagnostic report and no rewritten draft or file change |
| I4 | **File edits only when named** — a file is edited in place only when the author named that file and asked for an edit |
| I5 | **No structural rewrite** — the paragraph structure is preserved; repair changes sentences and references, never the order of the argument |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| `lexis-style` is missing | stop with `BLOCKED (load lexis-style)` | the rule contract is the prerequisite and no judgment runs without it | load it with `/lexis:lexis-style` in Claude Code or `/skill:lexis-style` in pi, then rerun |
| no text is available to diagnose | ask the author for the passage instead of inventing one | invented text teaches a made-up case rather than the draft | request the passage or file the author wants diagnosed, then run the rule groups on it |
| the author asks for an edit without naming a file | deliver the rewrite in the reply and ask before touching any file | an unnamed edit writes where the author did not ask | ask which file to edit, or leave the change in the reply |
| the final check finds a remaining seam | name the seam and return to `repair` before delivery | a delivered rewrite that still fails the check is an unfinished repair | fix the named seam, then rerun the six-question final check |
