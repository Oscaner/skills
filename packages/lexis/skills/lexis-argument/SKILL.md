---
name: lexis-argument
description: Plan, draft through the named upstream writing sessions, or audit the argument layer of an essay in English or Chinese across thesis, skeleton, evidence, rebuttal, fallacies, register and closure, with a gated review before polishing. Runs a hard prerequisite on lexis-style.
---

# Lexis Argument

## Flow Digraph

```mermaid
flowchart TD
  start[run-lexis-style-session] --> mode{mode?}
  start -->|lexis-style missing| blockedStyle((BLOCKED: load lexis-style))

  subgraph planning[planning]
    thesis[thesis] --> skeleton[skeleton]
    skeleton --> evidence[evidence]
    evidence --> rebuttal[rebuttal]
    rebuttal --> fallacies[fallacies]
    fallacies --> register[register]
    register --> closure[closure]
  end

  subgraph drafting[drafting]
    fragments[run-writing-fragments-session] --> shape[run-writing-shape-session]
  end

  subgraph review[review]
    essayReview[essay-review] --> reviewQ{review?}
  end

  subgraph auditBoundary[audit-boundary]
    auditThesis[audit-thesis] --> auditSkeleton[audit-skeleton]
    auditSkeleton --> auditEvidence[audit-evidence]
    auditEvidence --> auditRebuttal[audit-rebuttal]
    auditRebuttal --> auditFallacies[audit-fallacies]
    auditFallacies --> auditRegister[audit-register]
    auditRegister --> auditClosure[audit-closure]
    auditClosure --> deliverReport[deliver-report]
  end

  mode -->|compose| thesis
  mode -->|audit| auditThesis
  closure -->|plan complete| fragments
  shape -->|draft ready| essayReview
  reviewQ -->|thesis gap| thesis
  reviewQ -->|skeleton gap| skeleton
  reviewQ -->|evidence gap| evidence
  reviewQ -->|rebuttal gap| rebuttal
  reviewQ -->|fallacies gap| fallacies
  reviewQ -->|register gap| register
  reviewQ -->|closure gap| closure
  reviewQ -->|pass| polish[run-lexis-polish-session]
  polish -->|lexis-polish missing| blockedPolish((BLOCKED: load lexis-polish))
  polish --> doneEssay((DONE: essay delivered))
  deliverReport -->|report complete| doneReport((DONE: report delivered))
```

## Node Definitions

### `run-lexis-style-session`

- **Do**: Load the `lexis-style` rule contract before any argument judgment. In Claude Code run `/lexis:lexis-style`; in pi run `/skill:lexis-style`. Read its four rule groups (`paragraphs`, `connectives`, `reference`, `punctuation`) into the current context and refer to them by group name only; do not restate their rule text. Language-specific argument conventions, terms, examples and sources for the essay's language live in [locales/english.md](./locales/english.md) for English and [locales/chinese.md](./locales/chinese.md) for Chinese.
- **Read**: the current context, the author's request, the essay language and any manuscript or material in hand.
- **Exit**: the `lexis-style` rule contract is present in context → `mode?`.
- **Fail**: `lexis-style` is missing or cannot be loaded → `BLOCKED (load lexis-style)`.

### `mode?`

- **Do**: Choose the mode. `compose` applies when the author asks to write an essay or plan its argument layer; `audit` applies when the author asks to review the argument layer of an existing manuscript. Ask the author when the request cannot decide the mode.
- **Read**: the author's request and whether an existing manuscript or drafting material is in hand.
- **Exit**: `compose` → `thesis`; `audit` → `audit-thesis`.
- **Fail**: the mode cannot be determined from the request → ask the author which mode they want before continuing.

### `planning`

- **Do**: Bound the argument-planning stage of compose. The seven planning nodes run in order, `thesis` → `skeleton` → `evidence` → `rebuttal` → `fallacies` → `register` → `closure`, each writing its own section of the working file, which serves as both argument plan and material pile. The stage exits only when the closure section is written without a new claim or evidence; a gap found inside one node is fixed at that node and never silently carried forward, and the boundary does not itself draft prose. The working file path is the author's explicit path when given; otherwise it is the default `<stem>-working.md` beside the essay file path (same directory, essay file name without its `.md` suffix plus `-working.md`, or the essay file name plus `-working.md` when it does not end in `.md`), derived and told to the author without asking separately for the working file path. When the essay file path is unnamed, ask the author once for it before deriving; when the working file path already exists, ask the author once whether to continue that file or choose another instead of overwriting it silently. The default placement never picks `/tmp`, a home directory, a system temporary directory or a hidden directory; that ban binds only a location the skill itself chooses, and an author-named essay file path anchors the derivation even inside one of those places.
- **Read**: the author's request, the working file path and the material in hand.
- **Exit**: the working file carries all seven planning sections → `run-writing-fragments-session`.
- **Fail**: no topic or material is available → ask the author for it instead of inventing content or choosing a file silently; the essay file path is unnamed → ask the author once for the essay file path.

### `thesis`

- **Do**: Turn the topic or question into a defensible central thesis, fixing scope, audience and stance, and separating a topic from an arguable claim. Write the conclusion into the thesis section of the working file; use the author's explicit working file path when given, otherwise derive the default `<stem>-working.md` beside the essay file path and tell the author, and when the working file path already exists ask the author whether to continue that file or choose another instead of overwriting silently. Read the language conventions in [locales/english.md](./locales/english.md) for English or [locales/chinese.md](./locales/chinese.md) for Chinese when calibrating the claim's scope.
- **Read**: the author's request, topic and material, any existing working file at the working file path (the author's explicit path or the default one), and the language file for the essay's language.
- **Exit**: a central thesis with scope, audience and stance written into the working file's thesis section → `skeleton`.
- **Fail**: no topic or material is in hand → ask the author for it; the working file path collides with an existing file → ask the author once whether to continue that file or choose another.

### `skeleton`

- **Do**: Arrange the central thesis, sub-claims or reasons, and their order into a checkable argument mainline with visible layers. Write the skeleton into its own section of the working file as an outline, never as prose paragraphs. Read the language conventions in the essay's language file when the outline's ordering follows a language-specific convention.
- **Read**: the working file's thesis section, the author's material, and the language file for the essay's language.
- **Exit**: an ordered argument skeleton written into the working file → `evidence`.
- **Fail**: the thesis section is missing or too ambiguous to order → return to `thesis` and resolve the claim first.

### `evidence`

- **Do**: Pair every reason in the skeleton with evidence and check the evidence's relevance, sufficiency and credibility, plus the warrant that is the implicit premise between the claim and its evidence. Name a missing evidence item or an unstated warrant instead of filling it in; do not check citation format and do not invent facts, evidence, quotations or sources. Write the evidence notes into the working file's evidence section. Use the term tables and minimal neutral examples in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md) for the essay's language.
- **Read**: the working file's skeleton, the author's material and existing citations, and the language file for the essay's language.
- **Exit**: every reason carries an evidence note or a named gap, written into the working file → `rebuttal`.
- **Fail**: no evidence or material is in hand for a reason → ask the author for it and never fabricate support.

### `rebuttal`

- **Do**: Find the strongest opposing view or objection to the thesis, distinguish a concession from a rebuttal, and write the response or the qualification the argument accepts. Do not replace the opposing view with a straw man. Write the rebuttal section of the working file, using the language-specific counterargument and rebuttal conventions and terms in the essay's language file.
- **Read**: the working file's thesis, skeleton and evidence sections, the author's material, and the language file for the essay's language.
- **Exit**: the strongest objection with its concession or rebuttal response recorded in the working file → `fallacies`.
- **Fail**: the objection cannot be identified from the material in hand → ask the author or narrow the claim; never substitute a weaker invented objection.

### `fallacies`

- **Do**: Check every planned reasoning chain in the working file against the fixed twelve-item core list of fallacies, naming each by the gap it leaves between claim and evidence rather than by a label attached to a person. The closed core list is: straw man (answers a weaker or distorted version of the opposing claim instead of the strongest one), ad hominem (attacks the person or motive instead of the claim's evidence), false dilemma (presents two options as exhaustive when another exists), slippery slope (claims an inevitable chain of consequences without support for each link), circular reasoning (uses the conclusion as its own evidence), hasty generalization (draws a broad conclusion from too few or unrepresentative cases), false cause / post hoc (treats sequence or correlation as causation), appeal to authority (accepts a claim because of the speaker's status without relevant evidence), appeal to emotion (substitutes emotional response for evidence), false analogy (treats two cases as alike in the relevant respect without support), equivocation (shifts the meaning of a key term between premise and conclusion), red herring (introduces an irrelevant issue that diverts from the claim). The list is closed: do not expand it into an unbounded catalogue. Write each gap found into the fallacies section of the working file, with the repair clue pointing at the planning node that owns it.
- **Read**: the working file's thesis through rebuttal sections, the fixed core list above, and the language file for the essay's language.
- **Exit**: every planned reasoning chain assessed and each gap named in the working file → `register`.
- **Fail**: a reasoning chain is incomplete or unreadable → ask the author for the missing premise or evidence rather than guessing it.

### `register`

- **Do**: Settle the essay's register tier before closure by asking the three tenor questions: who the reader is and how much background they bring; how distant or close the author's relation to that reader is; and whether the essay is kept for reference, read for the first time or passed on. Fix the tier and the reader profile those answers imply, then write the reader profile, the chosen tier and the author's confirmation into the register section of the working file. An explicit register instruction from the author, whether in the working file, the request or the conversation, is recorded as given and never overridden or rewritten. When the author has not indicated one, propose the tier the register conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md) suggest for this genre and confirm that proposal once with the author before recording it. When neither the material nor the request can settle a tier, ask the author once and never choose a tier silently; when the author says "you decide", record the proposed tier and mark it as a proposal. Judge no specific word and keep no word list: tier names are judgment questions in the language file.
- **Read**: the working file's thesis through fallacies sections, the author's material and request, and the register conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md) for the essay's language.
- **Exit**: the reader profile, the chosen tier and the author's confirmation are written into the working file's register section → `closure`.
- **Fail**: no tier can be settled from the material and request and the author does not answer or refuses to give one → stop and report instead of choosing a tier silently.

### `closure`

- **Do**: Close the argument back to the central thesis, answer the opening and the concession recorded at `rebuttal`, and state the argument's significance or its limits. Introduce no new claim and no new evidence; when the ending needs either, name that need for the owning earlier node instead. Write the closure into the working file's closure section, finishing the plan that becomes the material pile.
- **Read**: the working file's thesis, skeleton, evidence, rebuttal, fallacies and register sections, and the language file for the essay's language.
- **Exit**: the closure section is written without a new claim or evidence and the working file holds the complete plan and pile → `run-writing-fragments-session`.
- **Fail**: the closure requires a new claim or evidence → return to `evidence` or `rebuttal` first instead of smuggling it into the ending.

### `drafting`

- **Do**: Bound the upstream drafting stage. `run-writing-fragments-session` appends fragments to the same working file, which sits at the author's explicit working file path or, when none is named, at the default `<stem>-working.md` beside the essay file path; then `run-writing-shape-session` shapes that file as the raw material pile into the finished essay written to a separate essay file path the author names (ask the author once for the essay file path when unnamed). When an upstream drafting skill is not in the session's callable skill list, the owning inner node hands the turn back to the author for a manual run and never silently degrades; the stage exits only when the file at the essay file path is written.
- **Read**: the working plan and pile file, the essay file path, and the session's callable skill list.
- **Exit**: the file at the essay file path is written from the working pile → `essay-review`; the stage does not advance while an inner node is docked.
- **Fail**: an upstream drafting skill is not callable → the inner node submits its docking line and stops; the callable branch cannot invoke the upstream skill or completes without its output in the file, or the docked author declines to run the upstream skill or runs it without output landing in the file → stop and report, never draft in the inner node's place and never skip; the author refuses to name the essay file path → ask once before continuing.

### `run-writing-fragments-session`

- **Do**: When the upstream `writing-fragments` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-fragments`, in Claude Code `/mattpocock-skills:writing-fragments` — handing it both the working file path and the essay file path, and append fragments to that same working file. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes its fragments into the same working file: name `writing-fragments`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the essay file path for the manual run, then give the next step — if installed, run `/skill:writing-fragments` in pi or `/mattpocock-skills:writing-fragments` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the fragments yourself.
- **Read**: the session's callable skill list, the working file path, the essay file path, and the author's request.
- **Exit**: fragments are appended to the working file → `run-writing-shape-session`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-fragments` with the working file path and the essay file path or completes without fragments written into the working file path → stop and report, never draft the fragments yourself and never skip; the docked author declines to run `writing-fragments` or runs it and nothing lands in the working file path → stop and report, never draft the fragments yourself and never skip.

### `run-writing-shape-session`

- **Do**: When the upstream `writing-shape` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-shape`, in Claude Code `/mattpocock-skills:writing-shape` — handing it both the working file path as the raw material pile and the essay file path as the finished target, and writing the finished essay to the separate essay file path. Ask once when the essay file path is unnamed and remember it; never overwrite the author's original manuscript. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes the draft into the essay file path: name `writing-shape`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the essay file path for the manual run, then give the next step — if installed, run `/skill:writing-shape` in pi or `/mattpocock-skills:writing-shape` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the essay yourself.
- **Read**: the session's callable skill list, the working file path as raw material pile, the essay file path and the author's request.
- **Exit**: the draft is written to the essay file path → `essay-review`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-shape` with the working file path and the essay file path or completes without the draft written into the essay file path → stop and report, never draft the essay yourself and never skip; the docked author declines to run `writing-shape` or runs it and nothing lands in the essay file path → stop and report, never draft the essay yourself and never skip; the essay file path is unnamed → ask once before writing.

### `review`

- **Do**: Bound the post-drafting gate. `essay-review` rechecks the finished essay against the seven argument duties and the working plan, and `review?` sends every gap back to its owning planning node while a pass enters `run-lexis-polish-session`. There is no edge that bypasses the gate straight to polish; a failure inside the boundary stops at its own face rather than crossing silently.
- **Read**: the essay file, the working plan and the `essay-review` record.
- **Exit**: a pass routes to `run-lexis-polish-session`; a named gap routes back to its owning planning node.
- **Fail**: the review is incomplete or a gap cannot be classified → stop and ask the author instead of passing the essay on.

### `essay-review`

- **Do**: After drafting, recheck the finished essay against the seven argument duties (thesis, skeleton, evidence, rebuttal, fallacies, register, closure) and the working plan, and record the review result. Recheck the essay's register against the register decision and reader profile recorded in the working file. Name every gap with the planning node that owns it: a thesis gap, skeleton gap, evidence gap, rebuttal gap, fallacies gap, register gap or closure gap. Recheck fallacies against the fixed twelve-item core list in this skill. Do not rewrite the essay body.
- **Read**: the finished essay file, the working plan, the fixed core fallacy list and the language file for the essay's language.
- **Exit**: a review record with either a pass or named gaps, each carrying its owning planning node → `review?`.
- **Fail**: the essay or the working plan is unavailable → ask the author for it; a gap fits none of the seven duties → stop and report it rather than silently passing.

### `review?`

- **Do**: Route the review record. On a pass, continue to `run-lexis-polish-session`. On a named gap, return along the labeled edge to its owning planning node — `thesis gap` → `thesis`, `skeleton gap` → `skeleton`, `evidence gap` → `evidence`, `rebuttal gap` → `rebuttal`, `fallacies gap` → `fallacies`, `register gap` → `register`, `closure gap` → `closure` — after the author confirms the plan update, then rerun the downstream nodes. Never pass an essay with an open gap to polish.
- **Read**: the `essay-review` record and the author's confirmation of any plan update.
- **Exit**: `pass` → `run-lexis-polish-session`; a named gap → its owning planning node.
- **Fail**: a gap cannot be classified or the author declines to update the plan → stop and report the findings instead of routing or silently passing.

### `run-lexis-polish-session`

- **Do**: After the review gate passes, invoke `lexis-polish` by name only — in Claude Code `/lexis:lexis-polish`, in pi `/skill:lexis-polish` — on the essay file for sentence and paragraph polishing. Do not restate its rules or its procedure, and do not use it to cover an argument gap.
- **Read**: the essay file that passed review and the review record.
- **Exit**: the polishing session completes and the essay is delivered → `((DONE: essay delivered))`.
- **Fail**: `lexis-polish` is missing or cannot be loaded → `BLOCKED (load lexis-polish)`.

### `audit-boundary`

- **Do**: Bound the audit stage. The seven read-only audit nodes run in order, `audit-thesis` → `audit-skeleton` → `audit-evidence` → `audit-rebuttal` → `audit-fallacies` → `audit-register` → `audit-closure`, then `deliver-report` aggregates their findings. The stage only reads the author's named manuscript and records findings; it never rewrites the manuscript and never enters the drafting upstream skills or `run-lexis-polish-session` on its own. A failure inside the boundary is reported at its own face and never crosses silently.
- **Read**: the author's named manuscript and the findings recorded so far.
- **Exit**: `deliver-report` delivers the report → `((DONE: report delivered))`.
- **Fail**: no manuscript is in hand → ask the author for it; a required audit node has recorded no finding → return to that node before reporting.

### `audit-thesis`

- **Do**: Read the author's manuscript and judge only the thesis duty: whether the central claim is clear, arguable and properly scoped, and whether a topic has been mistaken for a claim. Record thesis findings only; do not rewrite the manuscript and do not wander into the other six duties.
- **Read**: the author's manuscript and the language conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md).
- **Exit**: the thesis findings are recorded → `audit-skeleton`.
- **Fail**: no manuscript is in hand → ask the author for the manuscript instead of inventing text.

### `audit-skeleton`

- **Do**: Read the manuscript and judge only the skeleton duty: whether the thesis, sub-claims or reasons and their order form a visible, checkable argument mainline. Record skeleton findings only; do not rewrite the manuscript.
- **Read**: the manuscript and the recorded thesis findings.
- **Exit**: the skeleton findings are recorded → `audit-evidence`.
- **Fail**: no manuscript is in hand → ask the author for it; the argument's structure cannot be followed → ask the author rather than assuming an outline.

### `audit-evidence`

- **Do**: Read the manuscript and judge only the evidence duty: whether each reason has relevant, sufficient and credible evidence, and whether the implicit warrant between claim and evidence is stated or missing. Record evidence findings only; do not check citation format, do not rewrite, and never invent evidence or sources.
- **Read**: the manuscript and the language file for the manuscript's language.
- **Exit**: the evidence findings are recorded → `audit-rebuttal`.
- **Fail**: no manuscript or no visible evidence is in hand → ask the author for it and fabricate nothing.

### `audit-rebuttal`

- **Do**: Read the manuscript and judge only the rebuttal duty: whether the strongest opposing view is engaged, whether concession is distinguished from rebuttal, and whether a straw man replaces the objection. Record rebuttal findings only; do not rewrite the manuscript.
- **Read**: the manuscript and the language file for the manuscript's language.
- **Exit**: the rebuttal findings are recorded → `audit-fallacies`.
- **Fail**: no manuscript is in hand → ask the author for it instead of inventing an objection.

### `audit-fallacies`

- **Do**: Check the manuscript's reasoning chains against the fixed twelve-item core list of fallacies defined at `fallacies` in this skill, naming each finding by the gap it leaves between claim and evidence. The list is closed: do not expand it. Record fallacies findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the fixed core fallacy list in this skill, and the language file for the manuscript's language.
- **Exit**: the fallacies findings are recorded, each naming its claim-evidence gap → `audit-register`.
- **Fail**: no manuscript is in hand → ask the author for it; a chain is incomplete → record the missing premise as the finding rather than guessing it.

### `audit-register`

- **Do**: Read the manuscript and judge only the register duty: whether the manuscript's register matches the register decision and the reader profile recorded in the working file's register section, and whether the essay holds one tier throughout rather than shifting without a bridge. Take that recorded register section as the only basis for the judgment; record register findings only, do not rewrite the manuscript, and never re-tier the essay by ear. When the working file has no register section, record that absence as the register gap rather than filling the tier in for the author.
- **Read**: the manuscript and the register section of the working file. When the working file carries no register section, record the missing section as the gap.
- **Exit**: the register findings are recorded → `audit-closure`.
- **Fail**: no manuscript is in hand → ask the author for the manuscript; the working file's register section is missing → record the missing register section as the gap instead of inventing a tier.

### `audit-closure`

- **Do**: Read the manuscript and judge only the closure duty: whether the ending returns to the central thesis, answers the opening and the concession, states significance or limits, and introduces no new claim or evidence. Record closure findings only; do not rewrite the manuscript.
- **Read**: the manuscript and all prior audit findings.
- **Exit**: the closure findings are recorded → `deliver-report`.
- **Fail**: no manuscript is in hand → ask the author for it; a closure defect belongs to an earlier duty → record it there and note the link rather than rewriting.

### `deliver-report`

- **Do**: Aggregate the seven audit nodes' findings into one report delivered to the author, each finding labeled by its owning argument duty. Do not edit the manuscript; if the author separately asks for a fix, route them to the matching skill or compose mode in a new request. The audit chain carries no edge into drafting or polishing.
- **Read**: the seven sets of audit findings and the manuscript's identity.
- **Exit**: the report is delivered → `((DONE: report delivered))`.
- **Fail**: any audit node has recorded no finding → return to that node before delivering; no manuscript is in hand → ask the author for it.

## Disciplines

### Load the contract first

- **Applies to**: `run-lexis-style-session`
- **Rule**: Load `lexis-style` through `run-lexis-style-session` before diagnosing or repairing anything; do not judge from memory of the rules.
- **Reason**: `lexis-style` is the one home for the rule text, reasons and sources, so a judgment made before loading it invites a second copy and a drifting rule.
- **Authority**: procedure:self

### Argument rules have one home

- **Applies to**: `thesis` · `skeleton` · `evidence` · `rebuttal` · `fallacies` · `register` · `closure` · `audit-thesis` · `audit-skeleton` · `audit-evidence` · `audit-rebuttal` · `audit-fallacies` · `audit-register` · `audit-closure`
- **Rule**: Keep the argument-layer rules, reasons, fallacy definitions and procedures in this skill only. Reference the `lexis-style` rule groups by name for sentence and paragraph concerns and the `lexis-polish` session by name for polishing; never restate their rule text or copy the upstream drafting flow.
- **Reason**: One home per rule keeps an argument judgment from drifting against a second copy, and the genre orchestrator stays a thin composition of argument rules, upstream drafting and the polishing session.
- **Authority**: procedure:self

### Review is a gate

- **Applies to**: `essay-review` · `review?`
- **Rule**: Route every reviewed essay through `essay-review` and `review?` before `run-lexis-polish-session`; send an open gap back to its owning planning node only after the author confirms the plan update, and stop to report when the author declines or the gap cannot be classified.
- **Reason**: Sentence and paragraph polish cannot cover an argument gap, so an ungated pass would deliver a smoother essay that still fails its own argument.
- **Authority**: human-gate

### Keep the author's material intact

- **Applies to**: `evidence` · `rebuttal` · `run-writing-fragments-session` · `run-writing-shape-session` · `audit-thesis` · `audit-skeleton` · `audit-evidence` · `audit-rebuttal` · `audit-fallacies` · `audit-register` · `audit-closure` · `deliver-report`
- **Rule**: Preserve the author's facts, stance, degree of certainty, quotations and existing citations, edit only files the author named, except the working file path derived by the default placement, and never overwrite the author's original manuscript; ask for missing material instead of inventing it.
- **Reason**: The argument layer judges and plans the author's own argument, not a replacement; invented facts or a silent rewrite change what is being claimed.
- **Authority**: procedure:self

## Invariants

| # | Invariant |
|---|---|
| I1 | **Load the contract first** — `lexis-style` is loaded through `run-lexis-style-session` before any argument judgment; when it is missing the run stops at `BLOCKED (load lexis-style)` |
| I2 | **Argument rules have one home** — argument-layer rules, fallacy definitions and procedures live only in this skill; `lexis-style` rule groups are referenced by name and never restated, and polishing belongs to `lexis-polish` |
| I3 | **Audit is read-only** — every audit node reads the author's manuscript and records its own findings only; no audit node rewrites the manuscript, and the audit chain has no edge into drafting or polishing |
| I4 | **Compose does not rewrite the body** — planning writes the working file, drafting is delegated to `writing-fragments` then `writing-shape`, and polishing is delegated to `lexis-polish`; `review?` has no bypass into polish |
| I5 | **No research or citation formatting** — the skill performs no topic research and does not check citation format; it never invents facts, evidence, quotations or sources |
| I6 | **Author-named files only** — no file the author did not name is edited, except the working file path derived by the default placement beside the essay file path (`<stem>-working.md`, or the author-named path), which is an ordinary project file kept in place after delivery — the skill runs no git command, writes no ignore entry, and never deletes or moves it unless the author asks; the original manuscript is never overwritten, and a plan change is made only after the author confirms it |
| I7 | **No invented text** — when no manuscript, topic or material is in hand, the run asks the author for it |
| I8 | **Upstream drafting is author-triggered and never bypassed or written for** — when an upstream drafting skill is in the session's callable skill list it is delegated by name, and when it is not the run docks at the drafting node and waits for the author to run it; this skill never drafts fragments or the essay itself |
| I9 | **The register decision is recorded and author-confirmed** — the register tier and reader profile are written into the working file's register section; an explicit author instruction is recorded as given, an unspecified tier is proposed once and confirmed by the author, an undeterminable tier is asked once; `essay-review` and the audit nodes judge the essay against that record and never re-tier it by ear |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| `lexis-style` is missing | stop with `BLOCKED (load lexis-style)` | the rule contract is the prerequisite and no judgment runs without it | load it with `/lexis:lexis-style` in Claude Code or `/skill:lexis-style` in pi, then rerun |
| an upstream drafting skill (`writing-fragments`, `writing-shape`) is not in the callable skill list — uninstalled, or installed but `disable-model-invocation: true` manual-only | stop at the drafting node and submit the docking line; the callable branch cannot invoke it or leaves no output in the file → stop and report | upstream drafting is a declared prerequisite and is never vendored, bypassed or written in its place | if installed, run `/skill:<name>` in pi or `/mattpocock-skills:<name>` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command |
| `lexis-polish` is missing | stop with `BLOCKED (load lexis-polish)` | polishing is delegated to its own skill and the argument layer does not restate it | load `lexis-polish` with `/lexis:lexis-polish` in Claude Code or `/skill:lexis-polish` in pi, then rerun |
| no manuscript or no material is in hand | ask the author for the manuscript, topic or material instead of inventing text | invented text or sources teaches a made-up case and change the author's claim | request the missing manuscript or material, then resume the run at the node that needed it |
| `essay-review` finds a gap | return to the planning node that owns the gap, after the author confirms the plan update, and rerun downstream nodes | a gap in the argument layer cannot be repaired by polishing prose | confirm the plan update with the author, route along the matching gap edge, and redo the review gate |
| the author declines to update the plan | stop and report the findings; do not enter `run-lexis-polish-session` | delivering past an open gap or forcing a plan change both override the author's judgment | present the findings with their owning nodes and wait for the author's decision |
| the working file path is unnamed, already exists, or the essay file path is unnamed | when the working file path is unnamed, derive the default `<stem>-working.md` beside the essay file path and tell the author; when the working file path already exists, ask the author once whether to continue that file or choose another; when the essay file path is unnamed, ask the author once for the essay file path | an unnamed edit writes where the author did not ask, and a silent overwrite destroys material | derive the default working file path or record the author's choice, then write only to the chosen file |
