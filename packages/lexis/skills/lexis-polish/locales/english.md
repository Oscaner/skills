# English guidance — lexis-polish

English contrast examples and language-specific diagnosis guidance for the `lexis-polish` workflow. The rules themselves live in `lexis-style`; these examples calibrate the findings `diagnose` names and the fixes `repair` applies, drawn from the same sources as the rule groups rather than restating them.

## Contrast examples

### Paragraph openers

| Weak opener | Better |
| --- | --- |
| The cache is cold. The reason is simple: nothing warmed it. | The cache is cold. Nothing warmed it. |
| Three options exist. First: merge. | Three options exist: merge, rebase and squash. |

A colon is fine when it introduces a list or a code block, and quoted speech is always fine: a colon there marks a turn of voice, not a label on a sentence.

### Punctuation

| Instead of | Write |
| --- | --- |
| The reason is simple: the cache is cold. | The reason is simple. The cache is cold. |
| He rewrote the parser — slowly, carefully — and shipped it. | He rewrote the parser slowly and carefully, then shipped it. |
| Three options: merge, rebase, squash. | Three options are merge, rebase and squash. |

## Diagnosis notes

- **Paragraphs.** Check the first sentence against the sentence before it: a verdict opener or a signpost that could open any paragraph is the seam; name the relation the next paragraph fails to share before rewriting. Name the missing relation before offering a rewrite; a connective can only mark a relation the sentences already carry.
- **Connectives.** Flag a connective that fakes a relation, stacked connectives and a repeated one down a page. English keeps the explicit connective where it marks a real relation; the opposite failure is a connective added to look rigorous when the relation was already clear.
- **Reference and terms.** Locate every pronoun, time or scope expression and ellipsis that can be read two ways, and flag a fresh figure where the piece already has a concrete word. One term per thing; prefer the plain word already in use.
- **Punctuation.** Scan for `: `, `—` and `–`; every hit must be quoted speech, code, YAML, a table, a block lead-in or a list, or it is a rewrite target. Cite the `punctuation` rule group for each hit; the ban on label colons and dashes is house style, not a universal norm, so name it as house style.
- **Final check.** (1) Does every paragraph's first sentence share something with the sentence before it; (2) does every register change have a concrete bridge; (3) is every connective marking a real relation and none of them stacked; (4) is any pronoun, time or scope phrase readable two ways; (5) is there one term per thing and no fresh figure for something already named; (6) does any colon, dash or "X is not Y — it is Z" shape remain, and does it survive the `punctuation` rule group's scan.
