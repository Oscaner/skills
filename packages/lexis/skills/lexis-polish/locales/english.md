# English guidance — lexis-polish

English contrast examples and language-specific diagnosis guidance for the `lexis-polish` workflow. The rules themselves live in `lexis-style`; these examples calibrate the findings `diagnose` names and the fixes `repair` applies, drawn from the same sources as the rule groups rather than restating them.

## Contrast examples

### Paragraph openers

| Weak opener | Better |
| --- | --- |
| The cache is cold. The reason is simple: nothing warmed it. | The cache is cold. Nothing warmed it. |
| Three options exist. First: merge. | Three options exist: merge, rebase and squash. |

In the second row the colon introduces a list and stays; in the first row it labels a sentence and goes.

### Punctuation

| Instead of | Write |
| --- | --- |
| The reason is simple: the cache is cold. | The reason is simple. The cache is cold. |
| He rewrote the parser — slowly, carefully — and shipped it. | He rewrote the parser slowly and carefully, then shipped it. |
| Three options: merge, rebase, squash. | Three options are merge, rebase and squash. |

## Diagnosis notes

- **Paragraphs.** Put each paragraph's first sentence beside the sentence before it and name the seam; name the relation or referent the new paragraph fails to share before offering a rewrite.
- **Connectives.** Flag a connective that fakes a relation, stacked connectives, a connective repeated down a page, and an English relation left unclear where an explicit connective would carry it.
- **Reference and terms.** Locate every pronoun, time or scope expression and ellipsis that can be read two ways, and flag a fresh figure where the piece already has a concrete word.
- **Punctuation.** Run the `punctuation` rule group's scan on the passage and cite that rule group for each hit; name its house-style status when reporting.
