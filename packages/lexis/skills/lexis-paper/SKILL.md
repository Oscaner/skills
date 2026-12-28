---
name: lexis-paper
description: Plan, draft through the named upstream writing sessions, or audit the academic paper layer of academic papers, theses, dissertations and review articles in English or Chinese across focus, evidence, argument, shape, voice and closure, with a gated review before polishing. Runs a hard prerequisite on lexis-style and reads the language file for the paper's language; excludes argumentative essays, explanatory writing, narrative nonfiction, literary prose and the personal essay, short-form copy, practical writing and fiction; does not do topic research, data collection or statistical analysis, method design, citation formatting, submission templates or mechanical citation checking.
---

# Lexis Paper

## Flow Digraph

```mermaid
flowchart TD
  start[run-lexis-style-session] --> mode{mode?}
  start -->|lexis-style missing| blockedStyle((BLOCKED: load lexis-style))

  subgraph planning[planning]
    focus[focus] --> evidence[evidence]
    evidence --> argument[argument]
    argument --> shape[shape]
    shape --> voice[voice]
    voice --> closure[closure]
  end

  subgraph drafting[drafting]
    fragments[run-writing-fragments-session] --> shapeDraft[run-writing-shape-session]
  end

  subgraph review[review]
    paperReview[paper-review] --> reviewQ{review?}
  end

  subgraph auditBoundary[audit-boundary]
    auditFocus[audit-focus] --> auditEvidence[audit-evidence]
    auditEvidence --> auditArgument[audit-argument]
    auditArgument --> auditShape[audit-shape]
    auditShape --> auditVoice[audit-voice]
    auditVoice --> auditClosure[audit-closure]
    auditClosure --> deliverReport[deliver-report]
  end

  mode -->|compose| focus
  mode -->|audit| auditFocus
  closure -->|plan complete| fragments
  shapeDraft -->|draft ready| paperReview
  reviewQ -->|focus gap| focus
  reviewQ -->|evidence gap| evidence
  reviewQ -->|argument gap| argument
  reviewQ -->|shape gap| shape
  reviewQ -->|voice gap| voice
  reviewQ -->|closure gap| closure
  reviewQ -->|pass| polish[run-lexis-polish-session]
  polish -->|lexis-polish missing| blockedPolish((BLOCKED: load lexis-polish))
  polish --> donePaper((DONE: paper delivered))
  deliverReport -->|report complete| doneReport((DONE: report delivered))
```

## Node Definitions

### `run-lexis-style-session`

- **Do**: Load the `lexis-style` rule contract before any paper judgment. In Claude Code run `/lexis:lexis-style`; in pi run `/skill:lexis-style`. Read its four rule groups (`paragraphs`, `connectives`, `reference`, `punctuation`) into the current context and refer to them by group name only; do not restate their rule text. Language-specific academic writing conventions, terms, examples and sources live in [locales/english.md](./locales/english.md) for English and [locales/chinese.md](./locales/chinese.md) for Chinese.
- **Read**: the current context, the author's request, the paper's language and any manuscript or material in hand.
- **Exit**: the `lexis-style` rule contract is present in context → `mode?`.
- **Fail**: `lexis-style` is missing or cannot be loaded → `BLOCKED (load lexis-style)`.

### `mode?`

- **Do**: Choose the mode. `compose` applies when the author asks to write an academic paper or plan its paper layer; `audit` applies when the author asks to review the paper layer of an existing academic paper. Ask the author when the request cannot be determined between the two modes. This genre covers academic papers, theses, dissertations and review articles whose core is a research question, evidence, argument, structure and academic register, judged by genre form rather than discipline, in English or Chinese and across disciplines. It leaves argumentative essays to `lexis-argument`, explanatory and science-communication pieces to `lexis-exposition`, real-experience narrative to `lexis-narrative`, literary prose and the personal essay to `lexis-literary`, short-form copy to `lexis-copy`, practical writing to `lexis-practical`, and poetry, fiction and drama outside every layer. It performs no topic research, no data collection or statistical analysis, no method design, no citation formatting, no submission template generation and no mechanical citation checking, and it works with no domain asset; name that boundary when the request lies outside it.
- **Read**: the author's request and whether an existing manuscript or planning material is in hand.
- **Exit**: `compose` → `focus`; `audit` → `audit-focus`.
- **Fail**: the mode cannot be determined from the request → ask the author which mode they want before continuing.

### `planning`

- **Do**: Bound the academic paper-planning stage of compose. The six planning nodes run in order, `focus` → `evidence` → `argument` → `shape` → `voice` → `closure`, each writing its own section of the working file, which serves as both the paper plan and the material pile. The stage exits only when the closure section is written; a gap found inside one node is recorded as a named gap at that node and never silently carried forward, and the boundary does not itself draft the paper. The working file path is the author's explicit path when given; otherwise it is the default `<stem>-working.md` beside the draft path (same directory, draft file name without its `.md` suffix plus `-working.md`, or the draft file name plus `-working.md` when it does not end in `.md`), derived and told to the author without asking separately for the working file path. When the draft path is unnamed, ask the author once for it before deriving; when the working file path already exists, ask the author once whether to continue that file or choose another instead of overwriting it silently. The default placement never picks `/tmp`, a home directory, a system temporary directory or a hidden directory; that ban binds only a location the skill itself chooses, and an author-named draft path anchors the derivation even inside one of those places. One compose run writes one paper; when the author names multiple papers or topics at once, ask once which single paper this run serves, and only when the author separately asks does each other one get its own compose run with its own working file and draft path.
- **Read**: the author's request, the working file path, the paper this run serves and the material in hand.
- **Exit**: the working file carries all six planning sections, including the material pile → `run-writing-fragments-session`.
- **Fail**: no research question or material is available → ask the author for it instead of inventing content or choosing a file silently; the draft path is unnamed → ask the author once for the draft path; multiple papers or topics are named → ask once which one this run serves.

### `focus`

- **Do**: Fix the research question, the research gap, the contribution and the reader or venue — what this paper answers, what gap it fills, and to whom and at which venue it states what contribution. Write the focus into the focus section of the working file, which serves as both the paper plan and the material pile; use the author's explicit working file path when given, otherwise derive the default `<stem>-working.md` beside the draft path and tell the author, and when the working file path already exists ask the author whether to continue that file or choose another instead of overwriting it silently. When the author names multiple papers or topics at once, ask once which single paper this run serves; only when the author explicitly asks does each other one get its own compose run. Read the language-specific academic writing conventions in [locales/english.md](./locales/english.md) for English or [locales/chinese.md](./locales/chinese.md) for Chinese when calibrating the research question and the reader or venue.
- **Read**: the author's request, the material in hand, any existing working file at the working file path (the author's explicit path or the default one), and the language file for the paper's language.
- **Exit**: the research question, research gap, contribution and reader or venue are written into the working file's focus section → `evidence`.
- **Fail**: no research question or material is in hand → ask the author for it; the working file path collides with an existing file → ask the author once whether to continue that file or choose another; multiple papers or topics are named → ask once which one this run serves.

### `evidence`

- **Do**: Gather the literature, data and source base, the evidence strength and the limitations the author supplied, and for each key claim record which source or data supports it. Record any missing or insufficient literature, data or source as a named gap asking the author to supply it instead of filling it in; never fabricate a literature item, citation, data point or result. Do not format citations or perform mechanical citation checking; citation formatting is outside this skill. Write the evidence base into the evidence section of the working file. Read the language-specific academic conventions in the language file when source integration follows a language-specific habit.
- **Read**: the working file's focus section, the author's material, and the language file for the paper's language.
- **Exit**: the evidence base drawn from the author's material, together with its named gaps, is written into the working file's evidence section → `argument`.
- **Fail**: evidence is missing or insufficient → record a named gap and ask the author; never invent a literature item, citation, data point, result or finding.

### `argument`

- **Do**: Trace the claim-warrant link: for each claim, the reason drawn from the evidence, the counterargument or alternative explanation, and the scope of application. Never present an inference with insufficient evidence as a conclusion and never overclaim beyond what the evidence supports; a claim whose reason or counterargument is missing becomes a named gap or returns to `evidence`. Write the argument structure into the argument section of the working file, using the language-specific academic conventions in the language file where the reasoning follows a language-specific habit.
- **Read**: the working file's focus and evidence sections, the author's material, and the language file for the paper's language.
- **Exit**: the claim-warrant links, counterarguments and scope are written into the working file's argument section → `shape`.
- **Fail**: a claim lacks support the material carries → record a named gap or return to `evidence`; never state insufficient evidence as a conclusion or overclaim.

### `shape`

- **Do**: Shape the paper's overall structure, abstract and section roles, paragraphs and transitions by genre and disciplinary convention. The IMRaD structure, the five-paragraph essay and any other fixed formula are optional common patterns at most, never the single mandatory form; never manufacture a false section logic or a false transition between sections. Write the shape into the shape section of the working file, using the language-specific academic conventions in the language file where paragraph and section movement follows a language-specific habit.
- **Read**: the working file's focus through argument sections, the author's material, and the language file for the paper's language.
- **Exit**: the overall structure, abstract, section roles, paragraphs and transitions shaped from the author's material are written into the working file's shape section → `voice`.
- **Fail**: the material carries no section logic the author's purpose can use → ask the author or return to the owning earlier node instead of inventing a section logic or imposing a template.

### `voice`

- **Do**: Settle the academic register, stance, hedging, precision, person and tense, and source integration: keep qualification and precision, never replace the argument with decorative wording, and integrate sources verified in the author's material rather than fabricating a citation. Write the voice decisions into the voice section of the working file, using the language-specific academic conventions in the language file where register, stance, person and tense follow a language-specific habit.
- **Read**: the working file's focus through shape sections, the author's material, and the language file for the paper's language.
- **Exit**: the register, stance, hedging, precision, person and tense confirmed by the author are written into the working file's voice section → `closure`.
- **Fail**: the stance or register cannot be settled from the author's material → ask the author instead of choosing a stance silently or fabricating a citation to support it.

### `closure`

- **Do**: State the conclusions, the limitations, the implications and the contribution: explain the boundary of the results and the limiting conditions, and never overclaim the contribution or extrapolate the conclusions beyond the evidence. Write the closure into the closure section of the working file, completing the plan that becomes the material pile, using the language-specific academic conventions in the language file where a conclusion follows a language-specific habit.
- **Read**: the working file's focus through voice sections, the author's material, and the language file for the paper's language.
- **Exit**: the closure section is written without a new result or citation and the working file holds the complete plan and material pile → `run-writing-fragments-session`.
- **Fail**: the closure needs a result, limitation or implication the material does not carry → return to the owning earlier node or ask the author instead of inventing it or overclaiming.

### `drafting`

- **Do**: Bound the upstream drafting stage. `run-writing-fragments-session` appends fragments to the same working file, which sits at the author's explicit working file path or, when none is named, at the default `<stem>-working.md` beside the draft path; then `run-writing-shape-session` shapes that file as the raw material pile into the finished paper written to a separate draft path the author names (ask the author once for the draft path when unnamed). When an upstream drafting skill is not in the session's callable skill list, the owning inner node hands the turn back to the author for a manual run and never silently degrades; the stage exits only when the file at the draft path is written. Candidate versions are produced only when the author explicitly asks, written to the author-named draft file or another path the author names, with no third mode; no file the author did not name is written, except the working file path derived by the default placement, and the author's original manuscript is never overwritten.
- **Read**: the working plan and pile file, the draft path, whether the author asked for candidate versions, and the session's callable skill list.
- **Exit**: the file at the draft path is written from the working pile → `paper-review`; the stage does not advance while an inner node is docked.
- **Fail**: an upstream drafting skill is not callable → the inner node submits its docking line and stops; the callable branch cannot invoke the upstream skill or completes without its output in the file, or the docked author declines to run the upstream skill or runs it without output landing in the file → stop and report, never draft in the inner node's place and never skip; the author refuses to name the draft path → ask once before continuing; the author's original manuscript would be overwritten → ask the author for another path.

### `run-writing-fragments-session`

- **Do**: When the upstream `writing-fragments` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-fragments`, in Claude Code `/mattpocock-skills:writing-fragments` — handing it both the working file path and the draft path, and append fragments to that same working file. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes its fragments into the same working file: name `writing-fragments`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the draft path for the manual run, then give the next step — if installed, run `/skill:writing-fragments` in pi or `/mattpocock-skills:writing-fragments` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the fragments yourself.
- **Read**: the session's callable skill list, the working file path, the draft path, and the author's request.
- **Exit**: fragments are appended to the working file → `run-writing-shape-session`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-fragments` with the working file path and the draft path or completes without fragments written into the working file path → stop and report, never draft the fragments yourself and never skip; the docked author declines to run `writing-fragments` or runs it and nothing lands in the working file path → stop and report, never draft the fragments yourself and never skip.

### `run-writing-shape-session`

- **Do**: When the upstream `writing-shape` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-shape`, in Claude Code `/mattpocock-skills:writing-shape` — handing it both the working file path as the raw material pile and the draft path as the finished target, and writing the finished paper to the separate draft path. Ask once when the draft path is unnamed and remember it; never overwrite the author's original manuscript. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes the draft into the draft path: name `writing-shape`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the draft path for the manual run, then give the next step — if installed, run `/skill:writing-shape` in pi or `/mattpocock-skills:writing-shape` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the paper yourself.
- **Read**: the session's callable skill list, the working file path as raw material pile, the draft path and the author's request.
- **Exit**: the draft is written to the draft path → `paper-review`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-shape` with the working file path and the draft path or completes without the draft written into the draft path → stop and report, never draft the paper yourself and never skip; the docked author declines to run `writing-shape` or runs it and nothing lands in the draft path → stop and report, never draft the paper yourself and never skip; the draft path is unnamed → ask once before writing; the target is the author's original manuscript → ask for another path instead of overwriting.

### `review`

- **Do**: Bound the post-drafting gate. `paper-review` rechecks the finished paper against the six paper duties and the working plan, and `review?` sends every named gap back to its owning planning node while a pass enters `run-lexis-polish-session`. There is no edge that bypasses the gate straight to polish; a failure inside the boundary stops at its own face rather than crossing silently.
- **Read**: the draft file, the working plan and the `paper-review` record.
- **Exit**: a pass routes to `run-lexis-polish-session`; a named gap routes back to its owning planning node.
- **Fail**: the review is incomplete or a gap cannot be classified → stop and ask the author instead of passing the paper on.

### `paper-review`

- **Do**: After drafting, recheck the finished paper against the six paper duties (focus, evidence, argument, shape, voice, closure) and the working plan, and record the review result. Name every gap with the planning node that owns it: a `focus gap`, `evidence gap`, `argument gap`, `shape gap`, `voice gap` or `closure gap`. Record only a pass or named gaps; never rewrite the paper body.
- **Read**: the finished draft file, the working plan, and the language file for the paper's language.
- **Exit**: a review record with either a pass or named gaps, each carrying its owning planning node → `review?`.
- **Fail**: the draft file or the working plan is unavailable → ask the author for it; a gap is unclassifiable → stop and report it rather than silently passing; never rewrite the body.

### `review?`

- **Do**: Route the review record. On a pass, continue to `run-lexis-polish-session`. On a named gap, return along the labeled edge to its owning planning node — `focus gap` → `focus`, `evidence gap` → `evidence`, `argument gap` → `argument`, `shape gap` → `shape`, `voice gap` → `voice`, `closure gap` → `closure` — after the author confirms the plan update, then re-walk the downstream nodes. Never pass a paper with an open gap to polish.
- **Read**: the `paper-review` record and the author's confirmation of any plan update.
- **Exit**: `pass` → `run-lexis-polish-session`; a named gap → its owning planning node.
- **Fail**: a gap is unclassifiable or the author declines to update the plan → stop and report the findings instead of routing or silently passing.

### `run-lexis-polish-session`

- **Do**: After the review gate passes, invoke `lexis-polish` by name only — in Claude Code `/lexis:lexis-polish`, in pi `/skill:lexis-polish` — on the draft file for sentence and paragraph polishing. Do not restate its rules or its procedure, and do not use it to cover a paper-layer gap.
- **Read**: the draft file that passed review and the review record.
- **Exit**: the polishing session completes and the paper is delivered → `((DONE: paper delivered))`.
- **Fail**: `lexis-polish` is missing or cannot be loaded → `BLOCKED (load lexis-polish)`.

### `audit-boundary`

- **Do**: Bound the audit stage. One audit run reads one author-named manuscript; when the author names multiple manuscripts at once, ask once which single manuscript this run audits, and only when the author separately asks does each other manuscript get its own audit run. The six read-only audit nodes run in order, `audit-focus` → `audit-evidence` → `audit-argument` → `audit-shape` → `audit-voice` → `audit-closure`, then `deliver-report` aggregates their findings. The stage only reads the author's named manuscript and records findings; it never rewrites the manuscript and never enters the drafting upstream skills or `run-lexis-polish-session` on its own — when the author separately asks, route them to the matching skill or compose mode in a new request. A failure inside the boundary is reported at its own face and never crosses silently.
- **Read**: the author's named manuscript, the paper it covers and the findings recorded so far.
- **Exit**: `deliver-report` delivers the report → `((DONE: report delivered))`.
- **Fail**: no manuscript is in hand → ask the author for it; multiple manuscripts are named → ask once which one this run audits; a required audit node has recorded no finding → return to that node before reporting.

### `audit-focus`

- **Do**: Read the author's manuscript and judge only the focus duty: whether the research question, research gap, contribution and reader or venue are clear, and whether the paper promises something other than what it gives. Record focus findings only; do not rewrite the manuscript and do not wander into the other five duties.
- **Read**: the author's manuscript and the language conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md).
- **Exit**: the focus findings are recorded → `audit-evidence`.
- **Fail**: no manuscript is in hand → ask the author for the manuscript instead of inventing text.

### `audit-evidence`

- **Do**: Read the manuscript and judge only the evidence duty: whether the literature, data and source base trace back to the author's material, whether each key claim rests on a named source or data, whether any literature item, citation, data point or result has been invented, and whether missing or insufficient evidence is recorded as a named gap rather than filled in. Citation formatting and mechanical citation checking are outside this skill. Record evidence findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus findings and the language file for the manuscript's language.
- **Exit**: the evidence findings are recorded, each unsupported item named → `audit-argument`.
- **Fail**: no manuscript is in hand → ask the author for it; an item cannot be traced to the author's material → record it as the finding and fabricate nothing.

### `audit-argument`

- **Do**: Read the manuscript and judge only the argument duty: whether each claim carries its claim-warrant reason chain from the evidence, whether a counterargument or alternative explanation and the scope of application are addressed, whether the paper overclaims, and whether an inference with insufficient evidence is stated as a conclusion. Record argument findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus and evidence findings, and the language file for the manuscript's language.
- **Exit**: the argument findings are recorded → `audit-shape`.
- **Fail**: no manuscript is in hand → ask the author for it; an argument defect belongs to an earlier duty → record it there and note the link rather than rewriting.

### `audit-shape`

- **Do**: Read the manuscript and judge only the shape duty: whether the overall structure, abstract and section roles, paragraphs and transitions are shaped by genre and disciplinary convention, whether a fixed formula such as IMRaD or the five-paragraph essay is imposed as the single mandatory form, and whether any false section logic has been manufactured. Record shape findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus through argument findings, and the language file for the manuscript's language.
- **Exit**: the shape findings are recorded → `audit-voice`.
- **Fail**: no manuscript is in hand → ask the author for it; a shape defect belongs to an earlier duty → record it there and note the link rather than rewriting.

### `audit-voice`

- **Do**: Read the manuscript and judge only the voice duty: whether the academic register, stance, hedging, precision, person and tense hold consistently, whether source integration uses verified sources, whether decorative wording replaces the argument, and whether an invented or unverified citation is presented as real. Record voice findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus through shape findings, and the language file for the manuscript's language.
- **Exit**: the voice findings are recorded → `audit-closure`.
- **Fail**: no manuscript is in hand → ask the author for it; the stance cannot be determined from the text → record it as the finding rather than fabricating a citation or assuming a stance.

### `audit-closure`

- **Do**: Read the manuscript and judge only the closure duty: whether the conclusions, limitations, implications and contribution state the boundary of the results and the limiting conditions, and whether the paper overclaims the contribution or extrapolates the conclusions beyond the evidence. Record closure findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus through voice findings, and the language file for the manuscript's language.
- **Exit**: the closure findings are recorded → `deliver-report`.
- **Fail**: no manuscript is in hand → ask the author for it; a closure defect belongs to an earlier duty → record it there and note the link rather than rewriting.

### `deliver-report`

- **Do**: Aggregate the six findings from the six audit nodes into one report delivered to the author, each finding labeled by its owning paper duty and its owning planning node. Do not edit the manuscript; if the author separately asks for a fix, route them to the matching skill or compose mode in a new request. The audit chain carries no edge into drafting or polishing.
- **Read**: the six sets of audit findings and the manuscript's identity.
- **Exit**: the report is delivered → `((DONE: report delivered))`.
- **Fail**: any audit node has recorded no finding → return to that node before delivering; no manuscript is in hand → ask the author for the manuscript instead of inventing text.

## Invariants

| # | Invariant |
|---|---|
| I1 | **Load the contract first** — `lexis-style` is loaded through `run-lexis-style-session` before any paper judgment; when it is missing the run stops at `BLOCKED (load lexis-style)` |
| I2 | **Paper rules have one home** — paper-layer rules, reasons, procedures and orchestration live only in this skill; `lexis-style` rule groups are referenced by name and never restated, the argument-layer rules of `lexis-argument` are not copied, and polishing belongs to `lexis-polish` |
| I3 | **Audit is read-only** — every audit node reads the author's manuscript and records its own findings only; no audit node rewrites the manuscript, and the audit chain has no edge into drafting or polishing |
| I4 | **Compose delegates the draft body** — planning writes the working file, drafting is delegated to `writing-fragments` then `writing-shape`, and polishing is delegated to `lexis-polish`; `paper-review` and `review?` gate every pass and have no bypass into polish |
| I5 | **No fabricated source** — no node may invent literature, a citation, data, a result, an author's viewpoint or a review comment, and no node may present an invented or unverified source as real; a missing or insufficient literature item, data point, result or citation becomes a named gap asking the author to supply it or delete the unsupported assertion, and the author's material may be compressed, reshaped and reordered without changing the facts it carries |
| I6 | **No fixed formula** — IMRaD, the five-paragraph essay and any other fixed structure are optional common patterns at most, never a mandatory template; the six paper duties are the judging standard, not a fill-in-the-blank form, and no false section logic is manufactured |
| I7 | **Author-named files only** — no file the author did not name is edited, except the working file path derived by the default placement, the author's original manuscript is never overwritten, and a plan change is made only after the author confirms it |
| I8 | **One working file, one draft path** — compose keeps the paper plan and the material pile in one working markdown file (its path is the author's explicit path or the default `<stem>-working.md` beside the draft path, told to the author; an existing file is never overwritten without asking whether to continue it or choose another), it is an ordinary project file kept in place after delivery, and the skill runs no git command, writes no ignore entry, and never deletes or moves it unless the author asks, the six planning nodes write its six planning sections, `run-writing-fragments-session` appends fragments to that same file, `run-writing-shape-session` uses it as the raw material pile, and the finished paper is written to a separate draft path named by the author or asked once; candidate versions are produced only when the author explicitly asks, written to the author-named draft file or another path the author names, with no third mode and no file written that the author did not name, except the working file path derived by the default placement; `audit` reads the author-named manuscript only |
| I9 | **One run serves one paper or manuscript** — `audit` audits one author-named manuscript per run and `compose` writes one paper per run; when the author names multiple manuscripts or papers at once, ask once which one this run serves, and only when the author separately asks does each other one get its own independent run |
| I10 | **No invented text and no research scope creep** — when no manuscript, research question or material is in hand, the run asks the author for it; the skill performs no topic research, no data collection or statistical analysis, no method design, no citation formatting, no submission template generation and no mechanical citation checking, does no domain asset work, and adds no mechanical content gate |
| I11 | **Genre boundary holds** — this layer covers academic papers, theses, dissertations and review articles by genre form and academic register, and leaves argumentative essays to `lexis-argument`, explanatory and science-communication writing to `lexis-exposition`, real-experience narrative to `lexis-narrative`, literary prose and the personal essay to `lexis-literary`, short-form copy to `lexis-copy`, practical writing to `lexis-practical`, and poetry, fiction and drama outside every layer; it depends on no external workflow engine, vendors or copies no upstream text, and adds no mechanical content gate |
| I12 | **Upstream drafting is author-triggered and never bypassed or written for** — when an upstream drafting skill is in the session's callable skill list it is delegated by name, and when it is not the run docks at the drafting node and waits for the author to run it; this skill never drafts fragments or the paper itself |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| `lexis-style` is missing | stop with `BLOCKED (load lexis-style)` | the rule contract is the prerequisite and no paper judgment runs without it | load it with `/lexis:lexis-style` in Claude Code or `/skill:lexis-style` in pi, then rerun |
| an upstream drafting skill (`writing-fragments`, `writing-shape`) is not in the callable skill list — uninstalled, or installed but `disable-model-invocation: true` manual-only | stop at the drafting node and submit the docking line; the callable branch cannot invoke it or leaves no output in the file → stop and report | upstream drafting is a declared prerequisite and is never vendored, bypassed or written in its place | if installed, run `/skill:<name>` in pi or `/mattpocock-skills:<name>` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command |
| `lexis-polish` is missing | stop with `BLOCKED (load lexis-polish)` | polishing is delegated to its own skill and the paper layer does not restate it | load `lexis-polish` with `/lexis:lexis-polish` in Claude Code or `/skill:lexis-polish` in pi, then rerun |
| no manuscript, research question or material is in hand | ask the author for the manuscript, research question or material instead of inventing text | invented text, literature or data packages something the author did not write as the author's own work | request the missing manuscript or material, then resume the run at the node that needed it |
| `paper-review` finds a gap | return to the owning planning node — `focus`, `evidence`, `argument`, `shape`, `voice` or `closure` — after the author confirms the plan update, and re-walk the downstream nodes | a gap in the paper layer cannot be repaired by sentence and paragraph polishing | confirm the plan update with the author, route along the matching gap edge, and redo the review gate |
| the author declines to update the plan or a gap is unclassifiable | stop and report the findings; do not enter `run-lexis-polish-session` and never silently pass | delivering past an open gap or forcing a plan change both override the author's judgment | present the findings with their owning nodes and wait for the author's decision |
| the working file path is unnamed, already exists, or the draft path is unnamed | when the working file path is unnamed, derive the default `<stem>-working.md` beside the draft path and tell the author; when the working file path already exists, ask the author once whether to continue that file or choose another; when the draft path is unnamed, ask the author once for the draft path | an unnamed edit writes where the author did not ask, and a silent overwrite destroys material | derive the default working file path or record the author's choice, then write only to the chosen file |
| the draft path is unnamed | ask the author once for the draft path and remember it | the finished paper must land where the author asked, not in a file the skill picked | record the author's choice, then let `run-writing-shape-session` write that file |
| literature, a citation, data, a result or a viewpoint is missing, or a citation is unverified | record a named gap and ask the author to supply it or delete the unsupported assertion; never invent it and never present an unverified source as real | a paper is judged on its evidence and sources, so an invented or unverified citation misrepresents the record | keep the named gap in the plan or report, and write only what the author supplied |
| the author asks for several candidate versions | produce them only when explicitly asked, writing to the author-named draft file or another path the author names, with no third mode and no file the author did not name, except the working file path derived by the default placement | candidate versions and an ad-hoc mode both write where the author did not ask, and a silent extra file splits the record of which version was chosen | write the requested candidates to the named paths, then let the review gate treat the selected draft as the paper |
| the author names multiple manuscripts or papers | ask once which single manuscript or paper this run serves; only when the author explicitly asks, give each other one its own independent run | one audit run reads one manuscript and one compose run writes one paper, so each needs its own plan and file | record which one this run serves, finish it, then run again for each explicitly requested one |

## Disciplines

### Load the contract first

- **Applies to**: `run-lexis-style-session`
- **Rule**: Load `lexis-style` through `run-lexis-style-session` before diagnosing or repairing anything; do not judge from memory of the rules.
- **Reason**: `lexis-style` is the one home for the rule text, reasons and sources, so a judgment made before loading it invites a second copy and a drifting rule.
- **Authority**: procedure:self

### Paper rules have one home

- **Applies to**: `focus` · `evidence` · `argument` · `shape` · `voice` · `closure` · `audit-focus` · `audit-evidence` · `audit-argument` · `audit-shape` · `audit-voice` · `audit-closure`
- **Rule**: Keep the paper-layer rules, reasons, procedure guidance and orchestration in this skill only. Reference the `lexis-style` rule groups by name for sentence and paragraph concerns and the `lexis-polish` session by name for polishing; never restate their rule text, copy the argument-layer rules of `lexis-argument` or copy the upstream drafting flow.
- **Reason**: One home per rule keeps a paper judgment from drifting against a second copy, and the genre orchestrator stays a thin composition of paper rules, upstream drafting and the polishing session.
- **Authority**: procedure:self

### Paper review is a gate

- **Applies to**: `paper-review` · `review?`
- **Rule**: Route every drafted paper through `paper-review` and `review?` before `run-lexis-polish-session`; send an open gap back to its owning planning node only after the author confirms the plan update, and stop to report when the author declines or the gap cannot be classified.
- **Reason**: Sentence and paragraph polish cannot cover a gap in the paper layer, so an ungated pass would deliver a smoother paper that still fails its own evidence, argument or shape duty.
- **Authority**: human-gate

### Keep the author's material intact

- **Applies to**: `focus` · `evidence` · `argument` · `shape` · `voice` · `closure` · `run-writing-fragments-session` · `run-writing-shape-session` · `paper-review` · `review?` · `audit-focus` · `audit-evidence` · `audit-argument` · `audit-shape` · `audit-voice` · `audit-closure` · `deliver-report`
- **Rule**: Preserve the author's facts, stance, degree of certainty, quotations and existing citations, edit only files the author named, except the working file path derived by the default placement, and never overwrite the author's original manuscript; ask for missing material instead of inventing it.
- **Reason**: The argument layer judges and plans the author's own argument, not a replacement; invented facts or a silent rewrite change what is being claimed.
- **Authority**: procedure:self

### No fabricated source

- **Applies to**: `focus` · `evidence` · `argument` · `shape` · `voice` · `closure` · `run-writing-fragments-session` · `run-writing-shape-session` · `paper-review` · `review?` · `audit-focus` · `audit-evidence` · `audit-argument` · `audit-shape` · `audit-voice` · `audit-closure` · `deliver-report`
- **Rule**: Never fabricate literature, a citation, data, a result, an author's viewpoint or a review comment in any planning, drafting, review or audit node; never present an invented source or an unverified citation as real; a missing literature item, data point or source becomes a named gap asking the author to supply it or delete the unsupported assertion.
- **Reason**: The paper layer works on the author's own evidence and sources, so an invented citation or data point misrepresents the record and cannot be repaired later by polishing.
- **Authority**: procedure:self
