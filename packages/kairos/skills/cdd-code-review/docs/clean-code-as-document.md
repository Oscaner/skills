# clean-code-as-document

The concept this procedure judges by, and the standard an `implement` or `fix` round self-checks against. It is the one home of the concept: the engine prompt points here, the branch files' tier rows and lens questions judge by it, and no other file restates it.

## The four points

1. **Write-surface boundary.** A comment or docstring carries only what the code cannot express: an external constraint, a platform-forced non-obvious behaviour, a link. Everything else the code says itself — a comment that restates what its code already says is not evidence about the code, it is a second copy that nothing keeps in step.

2. **Same-file mirror ban.** A docstring or comment must not restate the members of a data symbol in the same file — a constant, a registry, a route table, an enum. Point at the symbol instead of enumerating it; when the table changes, delete the enumerating prose rather than lengthening it. A review reports the mirror pair: the docstring line against the symbol it mirrors.

3. **Self-explanatory code.** Naming carries domain meaning, types encode constraints, one unit one responsibility, structure mirrors the domain. Surprise is removed with a rename, an extract, a type or a restructure — never with prose that explains the code.

4. **Round-end self-check.** An `implement` or `fix` round commits its change to the current branch, then loads this procedure by name (`/kairos:cdd-code-review`, pi `/skill:cdd-code-review`) and runs its author-side self-check over this round's write surface alone, with `HEAD~1` as the fixed point. Every defect is fixed in place, and the fixes land as a separate fix commit on top of the round's commit.

## The review-face mapping

Each point is judged on the review face by one of three carriers — a tier row, a lens question, or a write-surface clause — and none of the three restates the concept:

| point | judged by | where |
| --- | --- | --- |
| 1 — write-surface boundary | the tier rows `prose-restates-code` (its counter-example draws the line: an external constraint, a platform-forced non-obvious behaviour, a link) and `expression-only` (a comment or docstring that restates its code sits outside its exemption) | this procedure's branch files |
| 2 — same-file mirror ban | the tier row `prose-restates-code` (its body and duty name the mirror pair and its report) and the `readability` lens question (a change to a data symbol against the docstring in the same file) | this procedure's branch files |
| 3 — self-explanatory code | the `readability` lens question (does a reader learn the behaviour only from comments or prose) and the `standards` lens question where the repository's own writing standard names it | this procedure's branch files |
| 4 — round-end self-check | the write-surface clause `cl:clean-code-as-document` | the engine prompt of an `implement` or `fix` round |

The two modes judge the four points differently:

- **A dispatch review round** reads the branch file for its target type and answers its axis questions and `## Lens vocabulary` questions; the four points arrive through those questions and the tier rows, so the round grades points 1–3 against the change and reads point 4 as whether the writing round ran its own self-check.
- **The author-side self-check** reads no branch file. It judges the changes of its own commit (`HEAD~1..HEAD`) against the four points directly, fixes every defect in place, and lands the fixes as a separate fix commit.

The clause binds the writing round and the branch files bind the reviewing round; the concept itself lives only here.
