# English guidance — lexis-polish

English-specific calibration for `lexis-polish`: general diagnostic patterns and minimal contrast pairs. The rule text lives in `lexis-style`; the pairs below show the shape of a finding, not a script for one passage, so substitute the author's subject, terms and facts.

## Contrast examples

### Paragraph openers and transitions

| Pattern | Weak | Better |
| --- | --- | --- |
| Explanation opened with a label | The task failed. The reason is simple: one step was skipped. | The task failed. One step was skipped. |
| A label before a list | Three steps remain. First: review. | Three steps remain: review, test and release. |
| A new paragraph without a backward link | The premise is unproven. → The experiment failed. | The premise is unproven. → The premise failed, so the experiment proved nothing. |

### Reference and terms

| Pattern | Ambiguous | Clearer |
| --- | --- | --- |
| Time or scope expression with two readings | Reply within three days. | Reply within three days of receiving the notice. |
| Pronoun with two possible antecedents | The plan outgrew the draft, so it was revised. | The plan outgrew the draft, so the draft was revised. |
| New figure for a thing already named | The method is slow. The approach needs a rewrite. | The method is slow. The method needs a rewrite. |

### Punctuation

| Pattern | Instead of | Write |
| --- | --- | --- |
| Label colon | The result is simple: the check failed. | The result is simple. The check failed. |
| Dash joining two assertions | The task failed — the cause was clear. | The task failed. The cause was clear. |
| Label before a list | Requirements: speed, safety, cost. | The requirements are speed, safety and cost. |

## Diagnosis notes

- **Paragraphs.** Put each paragraph's first sentence beside the sentence before it and name the seam; name the relation or referent the new paragraph fails to share before offering a rewrite.
- **Connectives.** Flag a connective that fakes a relation, stacked connectives, a connective repeated down a page, and an English relation left unclear where an explicit connective would carry it.
- **Reference and terms.** Locate every pronoun, time or scope expression and ellipsis that can be read two ways, and flag a fresh figure where the piece already has a concrete word.
- **Punctuation.** Run the `punctuation` rule group's scan on the passage and cite that rule group for each hit; name its house-style status when reporting.
