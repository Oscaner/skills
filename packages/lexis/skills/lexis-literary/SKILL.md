---
name: lexis-literary
description: Plan, draft through the named upstream writing sessions, or audit the literary layer of prose and the personal essay (personal essay, reflective and lyric prose, prose sketch, and literary nonfiction shaped by theme, observation, association and voice) in English or Chinese across focus, material, shape, voice, texture and closure, with a gated review before polishing. Runs a hard prerequisite on lexis-style and reads the language file for the piece's language; excludes poetry, fiction, drama, narrative nonfiction, argumentative essays, explanatory writing, short-form copy, academic papers and practical writing.
---

# Lexis Literary

## Flow Digraph

```mermaid
flowchart TD
  start[run-lexis-style-session] --> mode{mode?}
  start -->|lexis-style missing| blockedStyle((BLOCKED: load lexis-style))

  subgraph planning[planning]
    focus[focus] --> material[material]
    material --> shape[shape]
    shape --> voice[voice]
    voice --> texture[texture]
    texture --> closure[closure]
  end

  subgraph drafting[drafting]
    fragments[run-writing-fragments-session] --> shapeDraft[run-writing-shape-session]
  end

  subgraph review[review]
    literaryReview[literary-review] --> reviewQ{review?}
  end

  subgraph auditBoundary[audit-boundary]
    auditFocus[audit-focus] --> auditMaterial[audit-material]
    auditMaterial --> auditShape[audit-shape]
    auditShape --> auditVoice[audit-voice]
    auditVoice --> auditTexture[audit-texture]
    auditTexture --> auditClosure[audit-closure]
    auditClosure --> deliverReport[deliver-report]
  end

  mode -->|compose| focus
  mode -->|audit| auditFocus
  closure -->|plan complete| fragments
  shapeDraft -->|draft ready| literaryReview
  reviewQ -->|focus gap| focus
  reviewQ -->|material gap| material
  reviewQ -->|shape gap| shape
  reviewQ -->|voice gap| voice
  reviewQ -->|texture gap| texture
  reviewQ -->|closure gap| closure
  reviewQ -->|pass| polish[run-lexis-polish-session]
  polish -->|lexis-polish missing| blockedPolish((BLOCKED: load lexis-polish))
  polish --> doneLiterary((DONE: literary delivered))
  deliverReport -->|report complete| doneReport((DONE: report delivered))
```

## Node Definitions

### `run-lexis-style-session`

- **Do**: Load the `lexis-style` rule contract before any literary judgment. In Claude Code run `/lexis:lexis-style`; in pi run `/skill:lexis-style`. Read its four rule groups (`paragraphs`, `connectives`, `reference`, `punctuation`) into the current context and refer to them by group name only; do not restate their rule text. Language-specific prose and essay conventions, terms, examples and sources for the piece's language live in [locales/english.md](./locales/english.md) for English and [locales/chinese.md](./locales/chinese.md) for Chinese.
- **Read**: the current context, the author's request, the piece's language and any manuscript or material in hand.
- **Exit**: the `lexis-style` rule contract is present in context → `mode?`.
- **Fail**: `lexis-style` is missing or cannot be loaded → `BLOCKED (load lexis-style)`.

### `mode?`

- **Do**: Choose the mode. `compose` applies when the author asks to write a prose piece or personal essay or plan its literary layer; `audit` applies when the author asks to review the literary layer of an existing prose piece or essay. Ask the author when the request cannot decide the mode. This genre covers prose and the personal essay — personal essay, reflective and lyric prose, prose sketch, and literary nonfiction shaped by theme, observation, association and voice — and it is judged by the writing driving force, not by subject matter or length. It leaves poetry, fiction and drama outside it, leaves event-driven real experience, memoir fragments and people stories to `lexis-narrative`, argumentation to `lexis-argument`, explaining an object through logical development to `lexis-exposition`, and keeps the existing boundaries of `lexis-copy` short-form copy, `lexis-paper` academic paper and citation format, and `lexis-practical` practical writing; it performs no topic research, no citation formatting, no domain asset work and no mechanical content gate. Name that boundary when the request lies outside it.
- **Read**: the author's request and whether an existing manuscript or planning material is in hand.
- **Exit**: `compose` → `focus`; `audit` → `audit-focus`.
- **Fail**: the mode cannot be determined from the request → ask the author which mode they want before continuing.

### `planning`

- **Do**: Bound the literary-planning stage of compose. The six planning nodes run in order, `focus` → `material` → `shape` → `voice` → `texture` → `closure`, each writing its own section of the working file, which serves as both the literary plan and the material pile. The stage exits only when the closure section is written; a gap found inside one node is recorded as a named gap at that node and never silently carried forward, and the boundary does not itself draft prose. The working file path is the author's explicit path when given; otherwise it is the default `<stem>-working.md` beside the draft file path (same directory, draft file name without its `.md` suffix plus `-working.md`, or the draft file name plus `-working.md` when it does not end in `.md`), derived and told to the author without asking separately for the working file path. When the draft file path is unnamed, ask the author once for it before deriving; when the working file path already exists, ask the author once whether to continue that file or choose another instead of overwriting it silently. The default placement never picks `/tmp`, a home directory, a system temporary directory or a hidden directory; that ban binds only a location the skill itself chooses, and an author-named draft file path anchors the derivation even inside one of those places. One compose run writes one theme; when the author names multiple themes at once, ask once which single theme this run serves, and only when the author separately asks does each other theme get its own compose run with its own working file and draft path.
- **Read**: the author's request, the working file path, the theme this run serves and the material in hand.
- **Exit**: the working file carries all six planning sections, including the material pile → `run-writing-fragments-session`.
- **Fail**: no theme or material is available → ask the author for it instead of inventing content or choosing a file silently; the draft file path is unnamed → ask the author once for the draft file path; multiple themes are named → ask once which one this run serves.

### `focus`

- **Do**: Fix the theme, the angle and the reader's experience — what this piece is to become, why write it now, and what the reader leaves with. Write the focus into the focus section of the working file, which serves as both the literary plan and the material pile; use the author's explicit working file path when given, otherwise derive the default `<stem>-working.md` beside the draft file path and tell the author, and when the working file path already exists ask the author whether to continue that file or choose another instead of overwriting it silently. When the author names multiple themes at once, ask once which single theme this run serves; only when the author explicitly asks does each other theme get its own compose run. Read the language-specific prose and essay conventions in [locales/english.md](./locales/english.md) for English or [locales/chinese.md](./locales/chinese.md) for Chinese when calibrating the angle and the reader's takeaway.
- **Read**: the author's request, the material in hand, any existing working file at the working file path (the author's explicit path or the default one), and the language file for the piece's language.
- **Exit**: the theme, angle and reader experience are written into the working file's focus section → `material`.
- **Fail**: no material or theme is in hand → ask the author for it; the working file path collides with an existing file → ask the author once whether to continue that file or choose another; multiple themes are named → ask once which theme this run serves.

### `material`

- **Do**: Gather the observations, fragments, details, quotations and association lines the author supplied, and draw them only from the author's material; record any missing observation, detail, quotation or association line as a named gap asking the author to supply it instead of filling it in. Write the material pile into the material section of the working file. The author's material may be compressed, reshaped and reordered, but the facts it carries are never changed and no fact, event, person, dialogue or direct quotation is invented. A marked intention or figurative imagination may be proposed as craft, clearly marked as such and never presented as fact. Read the language-specific prose and essay conventions in the language file when detail and quotation follow a language-specific habit.
- **Read**: the working file's focus section, the author's material, and the language file for the piece's language.
- **Exit**: the material pile drawn from the author's material, together with its named gaps, is written into the working file's material section → `shape`.
- **Fail**: material is missing → record a named gap and ask the author; never invent a fact, event, person, dialogue, direct quotation or association line.

### `shape`

- **Do**: Shape the paragraphs, the jumps, the echoes and the overall movement of the piece by theme and association, never by a fixed template; the three-act structure, the three-part essay and a fixed beginning-middle-end are optional common patterns at most, never a requirement. Never manufacture a false causality between two observations to hold the shape together. Write the shape into the shape section of the working file, using the language-specific prose conventions in the language file where paragraph movement follows a language-specific habit.
- **Read**: the working file's focus and material sections, the author's material, and the language file for the piece's language.
- **Exit**: the paragraphs, jumps, echoes and overall movement shaped from the author's material are written into the working file's shape section → `voice`.
- **Fail**: the material carries no movement the author's purpose can use → ask the author or return to `focus` instead of inventing a causal link or imposing a template.

### `voice`

- **Do**: Settle the narrator's position, register, rhythm, person and tense, determined or confirmed by the author; never invent an experience or a narrator persona. Write the voice decisions into the voice section of the working file, using the language-specific prose conventions in the piece's language file where person and tense follow a language-specific habit.
- **Read**: the working file's focus through shape sections, the author's material, and the language file for the piece's language.
- **Exit**: narrator position, register, rhythm, person and tense confirmed by the author are written into the working file's voice section → `texture`.
- **Fail**: the narrator's position cannot be decided from the author's material → ask the author instead of choosing a persona silently.

### `texture`

- **Do**: Work the imagery, the sensory detail, the rhetoric and the syntax so that they serve the expression, without piling up stock phrases; never disguise an invented detail as fact, and keep a marked intention or figurative imagination visible as craft rather than as a claim about what happened. Write the texture decisions into the texture section of the working file, using the language-specific conventions in the language file where imagery and syntax follow a language-specific habit.
- **Read**: the working file's focus through voice sections, the author's material, and the language file for the piece's language.
- **Exit**: the imagery, sensory detail, rhetoric and syntax choices drawn from the author's material and marked craft are written into the working file's texture section → `closure`.
- **Fail**: a sensory detail or image the texture needs is not in the material → record a named gap and ask the author instead of inventing it or presenting it as fact.

### `closure`

- **Do**: Find the landing point, the return and the resonance of the piece; the ending may stay open or settle quietly, and the piece is never forced into moralizing, an elevation the material does not support, or a rewrite into an argument. Write the closure into the closure section of the working file, completing the plan that becomes the material pile.
- **Read**: the working file's focus through texture sections, the author's material, and the language file for the piece's language.
- **Exit**: the closure section is written without a new fact and the working file holds the complete plan and material pile → `run-writing-fragments-session`.
- **Fail**: the closure needs a fact the material does not carry → return to the owning earlier node or ask the author instead of inventing it or forcing a moral.

### `drafting`

- **Do**: Bound the upstream drafting stage. `run-writing-fragments-session` appends fragments to the same working file, which sits at the author's explicit working file path or, when none is named, at the default `<stem>-working.md` beside the draft file path; then `run-writing-shape-session` shapes that file as the raw material pile into the finished prose written to a separate draft file path the author names (ask the author once for the draft file path when unnamed). When an upstream drafting skill is not in the session's callable skill list, the owning inner node hands the turn back to the author for a manual run and never silently degrades; the stage exits only when the file at the draft file path is written. Candidate versions are produced only when the author explicitly asks, written to the author-named draft file or another path the author names, with no third mode; no file the author did not name is written, except the working file path derived by the default placement, and the author's original manuscript is never overwritten.
- **Read**: the working plan and pile file, the draft file path, whether the author asked for candidate versions, and the session's callable skill list.
- **Exit**: the file at the draft file path is written from the working pile → `literary-review`; the stage does not advance while an inner node is docked.
- **Fail**: an upstream drafting skill is not callable → the inner node submits its docking line and stops; the callable branch cannot invoke the upstream skill or completes without its output in the file, or the docked author declines to run the upstream skill or runs it without output landing in the file → stop and report, never draft in the inner node's place and never skip; the author refuses to name the draft file path → ask once before continuing.

### `run-writing-fragments-session`

- **Do**: When the upstream `writing-fragments` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-fragments`, in Claude Code `/mattpocock-skills:writing-fragments` — handing it both the working file path and the draft file path, and append fragments to that same working file. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes its fragments into the same working file: name `writing-fragments`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the draft file path for the manual run, then give the next step — if installed, run `/skill:writing-fragments` in pi or `/mattpocock-skills:writing-fragments` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the fragments yourself.
- **Read**: the session's callable skill list, the working file path, the draft file path, and the author's request.
- **Exit**: fragments are appended to the working file → `run-writing-shape-session`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-fragments` with the working file path and the draft file path or completes without fragments written into the working file path → stop and report, never draft the fragments yourself and never skip; the docked author declines to run `writing-fragments` or runs it and nothing lands in the working file path → stop and report, never draft the fragments yourself and never skip.

### `run-writing-shape-session`

- **Do**: When the upstream `writing-shape` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-shape`, in Claude Code `/mattpocock-skills:writing-shape` — handing it both the working file path as the raw material pile and the draft file path as the finished target, and writing the finished prose to the separate draft file path. Ask once when the draft file path is unnamed and remember it; never overwrite the author's original manuscript. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes the draft into the draft file path: name `writing-shape`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the draft file path for the manual run, then give the next step — if installed, run `/skill:writing-shape` in pi or `/mattpocock-skills:writing-shape` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the prose yourself.
- **Read**: the session's callable skill list, the working file path as raw material pile, the draft file path and the author's request.
- **Exit**: the draft is written to the draft file path → `literary-review`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-shape` with the working file path and the draft file path or completes without the draft written into the draft file path → stop and report, never draft the prose yourself and never skip; the docked author declines to run `writing-shape` or runs it and nothing lands in the draft file path → stop and report, never draft the prose yourself and never skip; the draft file path is unnamed → ask once before writing.

### `review`

- **Do**: Bound the post-drafting gate. `literary-review` rechecks the finished prose against the six literary duties and the working plan, and `review?` sends every named gap back to its owning planning node while a pass enters `run-lexis-polish-session`. There is no edge that bypasses the gate straight to polish; a failure inside the boundary stops at its own face rather than crossing silently.
- **Read**: the draft file, the working plan and the `literary-review` record.
- **Exit**: a pass routes to `run-lexis-polish-session`; a named gap routes back to its owning planning node.
- **Fail**: the review is incomplete or a gap cannot be classified → stop and ask the author instead of passing the piece on.

### `literary-review`

- **Do**: After drafting, recheck the finished prose against the six literary duties (focus, material, shape, voice, texture, closure) and the working plan, and record the review result. Name every gap with the planning node that owns it: a `focus gap`, `material gap`, `shape gap`, `voice gap`, `texture gap` or `closure gap`. Record only a pass or named gaps; never rewrite the prose body.
- **Read**: the finished draft file, the working plan, and the language file for the piece's language.
- **Exit**: a review record with either a pass or named gaps, each carrying its owning planning node → `review?`.
- **Fail**: the draft file or the working plan is unavailable → ask the author for it; a gap is unclassifiable → stop and report it rather than silently passing; never rewrite the body.

### `review?`

- **Do**: Route the review record. On a pass, continue to `run-lexis-polish-session`. On a named gap, return along the labeled edge to its owning planning node — `focus gap` → `focus`, `material gap` → `material`, `shape gap` → `shape`, `voice gap` → `voice`, `texture gap` → `texture`, `closure gap` → `closure` — after the author confirms the plan update, then re-walk the downstream nodes. Never pass a piece with an open gap to polish.
- **Read**: the `literary-review` record and the author's confirmation of any plan update.
- **Exit**: `pass` → `run-lexis-polish-session`; a named gap → its owning planning node.
- **Fail**: a gap is unclassifiable or the author declines to update the plan → stop and report the findings instead of routing or silently passing.

### `run-lexis-polish-session`

- **Do**: After the review gate passes, invoke `lexis-polish` by name only — in Claude Code `/lexis:lexis-polish`, in pi `/skill:lexis-polish` — on the draft file for sentence and paragraph polishing. Do not restate its rules or its procedure, and do not use it to cover a literary gap.
- **Read**: the draft file that passed review and the review record.
- **Exit**: the polishing session completes and the piece is delivered → `((DONE: literary delivered))`.
- **Fail**: `lexis-polish` is missing or cannot be loaded → `BLOCKED (load lexis-polish)`.

### `audit-boundary`

- **Do**: Bound the audit stage. One audit run reads one author-named manuscript; when the author names multiple manuscripts at once, ask once which single manuscript this run audits, and only when the author separately asks does each other manuscript get its own audit run. The six read-only audit nodes run in order, `audit-focus` → `audit-material` → `audit-shape` → `audit-voice` → `audit-texture` → `audit-closure`, then `deliver-report` aggregates their findings. The stage only reads the author's named manuscript and records findings; it never rewrites the manuscript and never enters the drafting upstream skills or `run-lexis-polish-session` on its own — when the author separately asks, route them to the matching skill or compose mode in a new request. A failure inside the boundary is reported at its own face and never crosses silently.
- **Read**: the author's named manuscript, the theme it covers and the findings recorded so far.
- **Exit**: `deliver-report` delivers the report → `((DONE: report delivered))`.
- **Fail**: no manuscript is in hand → ask the author for it; multiple manuscripts are named → ask once which one this run audits; a required audit node has recorded no finding → return to that node before reporting.

### `audit-focus`

- **Do**: Read the author's manuscript and judge only the focus duty: whether the theme, the angle and the reader's experience are clear, and whether the piece promises something other than what it gives. Record focus findings only; do not rewrite the manuscript and do not wander into the other five duties.
- **Read**: the author's manuscript and the language conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md).
- **Exit**: the focus findings are recorded → `audit-material`.
- **Fail**: no manuscript is in hand → ask the author for the manuscript instead of inventing text.

### `audit-material`

- **Do**: Read the manuscript and judge only the material duty: whether the observations, fragments, details, quotations and association lines trace back to the author's material, whether any fact, event, person, dialogue or direct quotation has been invented, and whether a missing item is marked as a named gap rather than filled in. Record material findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus findings and the language file for the manuscript's language.
- **Exit**: the material findings are recorded, each unsupported item named → `audit-shape`.
- **Fail**: no manuscript is in hand → ask the author for it; an item cannot be traced to the author's material → record it as the finding and fabricate nothing.

### `audit-shape`

- **Do**: Read the manuscript and judge only the shape duty: whether the paragraphs, jumps, echoes and overall movement are shaped by theme and association, whether a fixed template has been imposed, and whether any false causality has been manufactured between observations. Record shape findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus and material findings, and the language file for the manuscript's language.
- **Exit**: the shape findings are recorded → `audit-voice`.
- **Fail**: no manuscript is in hand → ask the author for it; a shape defect belongs to an earlier duty → record it there and note the link rather than rewriting.

### `audit-voice`

- **Do**: Read the manuscript and judge only the voice duty: whether the narrator's position, register, rhythm, person and tense hold consistently, and whether an experience or a narrator persona has been invented. Record voice findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus through shape findings, and the language file for the manuscript's language.
- **Exit**: the voice findings are recorded → `audit-texture`.
- **Fail**: no manuscript is in hand → ask the author for it; the narrator's position cannot be determined from the text → record it as the finding rather than assuming a persona.

### `audit-texture`

- **Do**: Read the manuscript and judge only the texture duty: whether the imagery, sensory detail, rhetoric and syntax serve the expression, whether stock phrases are piled up, and whether an invented detail is disguised as fact instead of being marked as craft. Record texture findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus through voice findings, and the language file for the manuscript's language.
- **Exit**: the texture findings are recorded → `audit-closure`.
- **Fail**: no manuscript is in hand → ask the author for it; a detail cannot be traced to the author's material or to a marked craft choice → record it as the finding and fabricate nothing.

### `audit-closure`

- **Do**: Read the manuscript and judge only the closure duty: whether the landing point, return and resonance hold, and whether the ending has been forced into moralizing, an elevation the material does not support, or a rewrite into an argument. Record closure findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus through texture findings, and the language file for the manuscript's language.
- **Exit**: the closure findings are recorded → `deliver-report`.
- **Fail**: no manuscript is in hand → ask the author for it; a closure defect belongs to an earlier duty → record it there and note the link rather than rewriting.

### `deliver-report`

- **Do**: Aggregate the six findings from the six audit nodes into one report delivered to the author, each finding labeled by its owning literary duty and its owning planning node. Do not edit the manuscript; if the author separately asks for a fix, route them to the matching skill or compose mode in a new request. The audit chain carries no edge into drafting or polishing.
- **Read**: the six sets of audit findings and the manuscript's identity.
- **Exit**: the report is delivered → `((DONE: report delivered))`.
- **Fail**: any audit node has recorded no finding → return to that node before delivering; no manuscript is in hand → ask the author for the manuscript instead of inventing text.

## Invariants

| # | Invariant |
|---|---|
| I1 | **Load the contract first** — `lexis-style` is loaded through `run-lexis-style-session` before any literary judgment; when it is missing the run stops at `BLOCKED (load lexis-style)` |
| I2 | **Literary rules have one home** — literary-layer rules, reasons, procedures and orchestration live only in this skill; `lexis-style` rule groups are referenced by name and never restated, and polishing belongs to `lexis-polish` |
| I3 | **Audit is read-only** — every audit node reads the author's manuscript and records its own findings only; no audit node rewrites the manuscript, and the audit chain has no edge into drafting or polishing |
| I4 | **Compose delegates the draft body** — planning writes the working file, drafting is delegated to `writing-fragments` then `writing-shape`, and polishing is delegated to `lexis-polish`; `literary-review` and `review?` gate every pass and have no bypass into polish |
| I5 | **No fabricated fact** — no node may invent facts, events, people, dialogue, a direct quotation, or present an imagined experience or emotion as real; a marked intention and figurative imagination are allowed as craft only when they are not disguised as fact; a missing observation, detail, quotation or association line becomes a named gap and a request to the author, and the author's material may be compressed, reshaped and reordered without changing the facts it carries |
| I6 | **No fixed formula** — the three-act structure, the three-part essay and a fixed beginning-middle-end are optional common patterns at most, never a mandatory template; the six literary duties are the judging standard, not a fill-in-the-blank form |
| I7 | **Author-named files only** — no file the author did not name is edited, except the working file path derived by the default placement, the author's original manuscript is never overwritten, and a plan change is made only after the author confirms it |
| I8 | **One working file, one draft file** — compose keeps the literary plan and the material pile in one working markdown file (its path is the author's explicit path or the default `<stem>-working.md` beside the draft file path, told to the author; an existing file is never overwritten without asking whether to continue it or choose another), it is an ordinary project file kept in place after delivery, and the skill runs no git command, writes no ignore entry, and never deletes or moves it unless the author asks, the six planning nodes write its six planning sections, `run-writing-fragments-session` appends fragments to that same file, `run-writing-shape-session` uses it as the raw material pile, and the finished prose is written to a separate draft file path named by the author or asked once; candidate versions are produced only when the author explicitly asks, written to the author-named draft file or another path the author names, with no third mode and no file written that the author did not name, except the working file path derived by the default placement; `audit` reads the author-named manuscript only |
| I9 | **One run serves one manuscript or one theme** — `audit` audits one author-named manuscript per run and `compose` writes one theme per run; when the author names multiple manuscripts or themes at once, ask once which one this run serves, and only when the author separately asks does each other one get its own independent run |
| I10 | **No invented text and no research scope creep** — when no manuscript, theme or material is in hand, the run asks the author for it; the skill performs no topic research, does not check citation format, and does no domain asset work |
| I11 | **Genre boundary holds** — this layer covers prose and the personal essay — personal essay, reflective and lyric prose, prose sketch and literary nonfiction — and leaves poetry, fiction and drama outside it; it does not take event-driven real experience, memoir fragments or people stories from `lexis-narrative`, argumentation from `lexis-argument`, or explaining an object through logical development from `lexis-exposition`, keeps the established short-form copy, academic paper and practical writing boundaries, depends on no external workflow engine, vendors or copies no upstream text, and adds no mechanical content gate |
| I12 | **Upstream drafting is author-triggered and never bypassed or written for** — when an upstream drafting skill is in the session's callable skill list it is delegated by name, and when it is not the run docks at the drafting node and waits for the author to run it; this skill never drafts fragments or the prose itself |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| `lexis-style` is missing | stop with `BLOCKED (load lexis-style)` | the rule contract is the prerequisite and no literary judgment runs without it | load it with `/lexis:lexis-style` in Claude Code or `/skill:lexis-style` in pi, then rerun |
| an upstream drafting skill (`writing-fragments`, `writing-shape`) is not in the callable skill list — uninstalled, or installed but `disable-model-invocation: true` manual-only | stop at the drafting node and submit the docking line; the callable branch cannot invoke it or leaves no output in the file → stop and report | upstream drafting is a declared prerequisite and is never vendored, bypassed or written in its place | if installed, run `/skill:<name>` in pi or `/mattpocock-skills:<name>` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command |
| `lexis-polish` is missing | stop with `BLOCKED (load lexis-polish)` | polishing is delegated to its own skill and the literary layer does not restate it | load `lexis-polish` with `/lexis:lexis-polish` in Claude Code or `/skill:lexis-polish` in pi, then rerun |
| no manuscript or no material is in hand | ask the author for the manuscript, theme or material instead of inventing text | invented text, facts or quotations package something that did not happen as the author's own experience | request the missing manuscript or material, then resume the run at the node that needed it |
| `literary-review` finds a gap | return to the owning planning node — `focus`, `material`, `shape`, `voice`, `texture` or `closure` — after the author confirms the plan update, and re-walk the downstream nodes | a gap in the literary layer cannot be repaired by polishing prose | confirm the plan update with the author, route along the matching gap edge, and redo the review gate |
| the author declines to update the plan or a gap is unclassifiable | stop and report the findings; do not enter `run-lexis-polish-session` and never silently pass | delivering past an open gap or forcing a plan change both override the author's judgment | present the findings with their owning nodes and wait for the author's decision |
| the working file path is unnamed, already exists, or the draft file path is unnamed | when the working file path is unnamed, derive the default `<stem>-working.md` beside the draft file path and tell the author; when the working file path already exists, ask the author once whether to continue that file or choose another; when the draft file path is unnamed, ask the author once for the draft file path | an unnamed edit writes where the author did not ask, and a silent overwrite destroys material | derive the default working file path or record the author's choice, then write only to the chosen file |
| the draft path is unnamed | ask the author once for the draft file path and remember it | the finished prose must land where the author asked, not in a file the skill picked | record the author's choice, then let `run-writing-shape-session` write that file |
| a fact, observation, detail, quotation or association line is missing | record a named gap and ask the author for it; never invent it | the piece is nonfiction built on the author's own observations, so an invented detail changes what it reports | keep the named gap in the plan or report, and write only what the author supplied |
| the author asks for several candidate versions | produce them only when explicitly asked, writing to the author-named draft file or another path the author names, with no third mode and no file the author did not name, except the working file path derived by the default placement | candidate versions and an ad-hoc mode both write where the author did not ask, and a silent extra draft splits the record of which version was chosen | write the requested candidates to the named paths, then let the review gate treat the selected draft as the piece |
| the author names multiple manuscripts or themes | ask once which single manuscript or theme this run serves; only when the author explicitly asks, give each other one its own independent run | one audit run reads one manuscript and one compose run writes one theme, so each needs its own plan and file | record which one this run serves, finish it, then run again for each explicitly requested one |

## Disciplines

### Load the contract first

- **Applies to**: `run-lexis-style-session`
- **Rule**: Load `lexis-style` through `run-lexis-style-session` before diagnosing or repairing anything; do not judge from memory of the rules.
- **Reason**: `lexis-style` is the one home for the rule text, reasons and sources, so a judgment made before loading it invites a second copy and a drifting rule.
- **Authority**: procedure:self

### Literary rules have one home

- **Applies to**: `focus` · `material` · `shape` · `voice` · `texture` · `closure` · `audit-focus` · `audit-material` · `audit-shape` · `audit-voice` · `audit-texture` · `audit-closure`
- **Rule**: Keep the literary-layer rules, reasons, procedure guidance and orchestration in this skill only. Reference the `lexis-style` rule groups by name for sentence and paragraph concerns and the `lexis-polish` session by name for polishing; never restate their rule text or copy the upstream drafting flow.
- **Reason**: One home per rule keeps a literary judgment from drifting against a second copy, and the genre orchestrator stays a thin composition of literary rules, upstream drafting and the polishing session.
- **Authority**: procedure:self

### Literary review is a gate

- **Applies to**: `literary-review` · `review?`
- **Rule**: Route every reviewed piece through `literary-review` and `review?` before `run-lexis-polish-session`; send an open gap back to its owning planning node only after the author confirms the plan update, and stop to report when the author declines or the gap cannot be classified.
- **Reason**: Sentence and paragraph polish cannot cover a literary gap, so an ungated pass would deliver a smoother piece that still fails its own literary duty.
- **Authority**: human-gate

### Keep the author's material intact

- **Applies to**: `focus` · `material` · `shape` · `voice` · `texture` · `closure` · `run-writing-fragments-session` · `run-writing-shape-session` · `literary-review` · `review?` · `audit-focus` · `audit-material` · `audit-shape` · `audit-voice` · `audit-texture` · `audit-closure` · `deliver-report`
- **Rule**: Preserve the author's facts, stance, degree of certainty, quotations and existing citations, edit only files the author named, except the working file path derived by the default placement, and never overwrite the author's original manuscript; ask for missing material instead of inventing it.
- **Reason**: The argument layer judges and plans the author's own argument, not a replacement; invented facts or a silent rewrite change what is being claimed.
- **Authority**: procedure:self

### No fabricated fact

- **Applies to**: `focus` · `material` · `shape` · `voice` · `texture` · `closure` · `run-writing-fragments-session` · `run-writing-shape-session` · `literary-review` · `review?` · `audit-focus` · `audit-material` · `audit-shape` · `audit-voice` · `audit-texture` · `audit-closure` · `deliver-report`
- **Rule**: Never fabricate facts, events, people, dialogue, a direct quotation or an emotion in any planning, drafting, review or audit node; allow a marked intention and figurative imagination as craft without disguising them as fact; a missing observation, detail, quotation or association line becomes a named gap asking the author to supply it.
- **Reason**: The literary layer works on nonfiction built from the author's own observations, so an invented fact, quotation or feeling misrepresents what the piece reports and cannot be repaired later by polishing.
- **Authority**: procedure:self
