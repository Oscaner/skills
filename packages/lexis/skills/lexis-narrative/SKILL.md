---
name: lexis-narrative
description: Plan, draft through the named upstream writing sessions, or audit the narrative layer of narrative nonfiction (personal narrative, memoir fragments, experience recaps, people stories, narrative nonfiction) in English or Chinese across focus, sequence, scene, tension, voice and reflection, with a gated review before polishing. Runs a hard prerequisite on lexis-style and reads the language file for the piece's language; excludes poetry, fiction, drama, short-form copy, academic papers and practical writing.
---

# Lexis Narrative

## Flow Digraph

```mermaid
flowchart TD
  start[run-lexis-style-session] --> mode{mode?}
  start -->|lexis-style missing| blockedStyle((BLOCKED: load lexis-style))

  subgraph planning[planning]
    focus[focus] --> sequence[sequence]
    sequence --> scene[scene]
    scene --> tension[tension]
    tension --> voice[voice]
    voice --> reflection[reflection]
  end

  subgraph drafting[drafting]
    fragments[run-writing-fragments-session] --> shape[run-writing-shape-session]
  end

  subgraph review[review]
    narrativeReview[narrative-review] --> reviewQ{review?}
  end

  subgraph auditBoundary[audit-boundary]
    auditFocus[audit-focus] --> auditSequence[audit-sequence]
    auditSequence --> auditScene[audit-scene]
    auditScene --> auditTension[audit-tension]
    auditTension --> auditVoice[audit-voice]
    auditVoice --> auditReflection[audit-reflection]
    auditReflection --> deliverReport[deliver-report]
  end

  mode -->|compose| focus
  mode -->|audit| auditFocus
  reflection -->|plan complete| fragments
  shape -->|draft ready| narrativeReview
  reviewQ -->|focus gap| focus
  reviewQ -->|sequence gap| sequence
  reviewQ -->|scene gap| scene
  reviewQ -->|tension gap| tension
  reviewQ -->|voice gap| voice
  reviewQ -->|reflection gap| reflection
  reviewQ -->|pass| polish[run-lexis-polish-session]
  polish -->|lexis-polish missing| blockedPolish((BLOCKED: load lexis-polish))
  polish --> doneNarrative((DONE: narrative delivered))
  deliverReport -->|report complete| doneReport((DONE: report delivered))
```

## Node Definitions

### `run-lexis-style-session`

- **Do**: Load the `lexis-style` rule contract before any narrative judgment. In Claude Code run `/lexis:lexis-style`; in pi run `/skill:lexis-style`. Read its four rule groups (`paragraphs`, `connectives`, `reference`, `punctuation`) into the current context and refer to them by group name only; do not restate their rule text. Language-specific narrative conventions, terms, examples and sources for the piece's language live in [locales/english.md](./locales/english.md) for English and [locales/chinese.md](./locales/chinese.md) for Chinese.
- **Read**: the current context, the author's request, the piece's language and any manuscript or material in hand.
- **Exit**: the `lexis-style` rule contract is present in context → `mode?`.
- **Fail**: `lexis-style` is missing or cannot be loaded → `BLOCKED (load lexis-style)`.

### `mode?`

- **Do**: Choose the mode. `compose` applies when the author asks to write a narrative or plan its narrative layer; `audit` applies when the author asks to review the narrative layer of an existing manuscript. Ask the author when the request cannot decide the mode. This genre covers real experience and narrative nonfiction — personal narrative, memoir fragments, experience recaps, people stories and narrative nonfiction — where the piece carries an event, a change or tension, and a scene. It leaves prose and the personal essay centered on language, emotion and contemplation outside its scope, leaves concepts and mechanisms to `lexis-exposition` (which does not take over scene and tension) and argumentation to `lexis-argument`, excludes poetry, fiction and drama, and keeps the existing boundaries of `lexis-copy` short-form copy, academic paper and practical writing; it performs no topic research, no citation formatting, no domain asset work and no mechanical content gate. Name that boundary when the request lies outside it.
- **Read**: the author's request and whether an existing manuscript or planning material is in hand.
- **Exit**: `compose` → `focus`; `audit` → `audit-focus`.
- **Fail**: the mode cannot be determined from the request → ask the author which mode they want before continuing.

### `planning`

- **Do**: Bound the narrative-planning stage of compose. The six planning nodes run in order, `focus` → `sequence` → `scene` → `tension` → `voice` → `reflection`, each writing its own section of the working file, which serves as both narrative plan and material pile. The stage exits only when the reflection section is written; a gap found inside one node is recorded as a named gap at that node and never silently carried forward, and the boundary does not itself draft prose. The working file path is the author's explicit path when given; otherwise it is the default `<stem>-working.md` beside the narrative draft file path (same directory, narrative draft file name without its `.md` suffix plus `-working.md`, or the narrative draft file name plus `-working.md` when it does not end in `.md`), derived and told to the author without asking separately for the working file path. When the narrative draft file path is unnamed, ask the author once for it before deriving; when the working file path already exists, ask the author once whether to continue that file or choose another instead of overwriting it silently. The default placement never picks `/tmp`, a home directory, a system temporary directory or a hidden directory; that ban binds only a location the skill itself chooses, and an author-named narrative draft file path anchors the derivation even inside one of those places. One compose run writes one narrative topic; when the author names multiple topics at once, ask once which single topic this run serves, and only when the author separately asks does each other topic get its own compose run with its own working file and draft path.
- **Read**: the author's request, the working file path, the narrative topic this run serves and the material in hand.
- **Exit**: the working file carries all six planning sections, including the material pile → `run-writing-fragments-session`.
- **Fail**: no topic or material is available → ask the author for it instead of inventing content or choosing a file silently; the narrative draft file path is unnamed → ask the author once for the narrative draft file path; multiple topics are named → ask once which one this run serves.

### `focus`

- **Do**: Fix the core event and the telling purpose — what the reader carries away; separate the theme from the event, and do not pile unrelated events into one narrative. Write the focus into the focus section of the working file, which serves as both narrative plan and material pile; use the author's explicit working file path when given, otherwise derive the default `<stem>-working.md` beside the narrative draft file path and tell the author, and when the working file path already exists ask the author whether to continue that file or choose another instead of overwriting it silently. When the author names multiple topics at once, ask once which single topic this run serves; only when the author explicitly asks does each other topic get its own compose run. Read the language-specific narrative conventions in [locales/english.md](./locales/english.md) for English or [locales/chinese.md](./locales/chinese.md) for Chinese when calibrating the event and the reader takeaway.
- **Read**: the author's request, the material in hand, any existing working file at the working file path (the author's explicit path or the default one), and the language file for the piece's language.
- **Exit**: the core event, telling purpose and reader takeaway are written into the working file's focus section → `sequence`.
- **Fail**: no material or topic is in hand → ask the author for it; the working file path collides with an existing file → ask the author once whether to continue that file or choose another; multiple topics are named → ask once which topic this run serves.

### `sequence`

- **Do**: Order the events, their causal links and the timeline, using only the facts and time relations the author gave; never invent an event or a causal relation. Write the sequence into the sequence section of the working file, and record any missing time relation as a named gap asking the author to supply it instead of filling it in.
- **Read**: the working file's focus section, the author's material, and the language file for the piece's language.
- **Exit**: the event order, causal links and timeline built from the author's facts are written into the working file's sequence section → `scene`.
- **Fail**: a time relation the sequence needs is missing from the material → record a named gap and ask the author; never invent an event or a causal link.

### `scene`

- **Do**: Select the key scenes, details and dialogue, using only the scene material the author supplied. A missing sensory detail, line of dialogue or inner state becomes a named gap with a request to the author instead of being written in, and the scene section records only what the material carries. Read the language-specific narrative conventions in the language file when scene and summary follow a language-specific habit.
- **Read**: the working file's focus and sequence sections, the author's material, and the language file for the piece's language.
- **Exit**: the key scenes, details and dialogue drawn from the author's material, together with their named gaps, are written into the working file's scene section → `tension`.
- **Fail**: scene material is missing → record a named gap and ask the author; never fabricate dialogue, sensory detail or an inner state.

### `tension`

- **Do**: Identify the tension, the turn, the suspense or the unresolved strand the material carries, and decide where it surfaces in the piece; never manufacture a conflict or narrative pressure the author's facts do not support. Write the tension into the tension section of the working file.
- **Read**: the working file's focus through scene sections, the author's material, and the language file for the piece's language.
- **Exit**: the tension, turn or unresolved strand carried by the material is written into the working file's tension section → `voice`.
- **Fail**: the material carries no tension and the author's purpose needs one → ask the author or return to `focus` instead of inventing a conflict.

### `voice`

- **Do**: Settle the narrator's position, point of view, tense and tone, determined or confirmed by the author; never invent an experience or a narrator persona. Write the voice decisions into the voice section of the working file, using the language-specific narrative conventions in the piece's language file where tense and viewpoint follow a language-specific habit.
- **Read**: the working file's focus through tension sections, the author's material, and the language file for the piece's language.
- **Exit**: narrator position, point of view, tense and tone confirmed by the author are written into the working file's voice section → `reflection`.
- **Fail**: the narrator's position cannot be decided from the author's material → ask the author instead of choosing a persona silently.

### `reflection`

- **Do**: Close on the change, the reflection and the resonance the events carry; a moral lesson is not required, and the narrative is never turned into an argument or forced into an elevation the material does not support. Write the reflection into the reflection section of the working file, completing the plan that becomes the material pile.
- **Read**: the working file's focus through voice sections, the author's material, and the language file for the piece's language.
- **Exit**: the reflection section is written without a new event or fact and the working file holds the complete plan and material pile → `run-writing-fragments-session`.
- **Fail**: the reflection needs a fact the material does not carry → return to the owning earlier node or ask the author instead of inventing it.

### `drafting`

- **Do**: Bound the upstream drafting stage. `run-writing-fragments-session` appends fragments to the same working file, which sits at the author's explicit working file path or, when none is named, at the default `<stem>-working.md` beside the narrative draft file path; then `run-writing-shape-session` shapes that file as the raw material pile into the finished narrative written to a separate narrative draft file path the author names (ask the author once for the narrative draft file path when unnamed). When an upstream drafting skill is not in the session's callable skill list, the owning inner node hands the turn back to the author for a manual run and never silently degrades; the stage exits only when the file at the narrative draft file path is written. Candidate versions are produced only when the author explicitly asks, written to the author-named draft file or another path the author names, with no third mode; no file the author did not name is written, except the working file path derived by the default placement, and the author's original manuscript is never overwritten.
- **Read**: the working plan and pile file, the narrative draft file path, whether the author asked for candidate versions, and the session's callable skill list.
- **Exit**: the file at the narrative draft file path is written from the working pile → `narrative-review`; the stage does not advance while an inner node is docked.
- **Fail**: an upstream drafting skill is not callable → the inner node submits its docking line and stops; the callable branch cannot invoke the upstream skill or completes without its output in the file, or the docked author declines to run the upstream skill or runs it without output landing in the file → stop and report, never draft in the inner node's place and never skip; the author refuses to name the narrative draft file path → ask once before continuing.

### `run-writing-fragments-session`

- **Do**: When the upstream `writing-fragments` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-fragments`, in Claude Code `/mattpocock-skills:writing-fragments` — handing it both the working file path and the narrative draft file path, and append fragments to that same working file. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes its fragments into the same working file: name `writing-fragments`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the narrative draft file path for the manual run, then give the next step — if installed, run `/skill:writing-fragments` in pi or `/mattpocock-skills:writing-fragments` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the fragments yourself.
- **Read**: the session's callable skill list, the working file path, the narrative draft file path, and the author's request.
- **Exit**: fragments are appended to the working file → `run-writing-shape-session`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-fragments` with the working file path and the narrative draft file path or completes without fragments written into the working file path → stop and report, never draft the fragments yourself and never skip; the docked author declines to run `writing-fragments` or runs it and nothing lands in the working file path → stop and report, never draft the fragments yourself and never skip.

### `run-writing-shape-session`

- **Do**: When the upstream `writing-shape` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-shape`, in Claude Code `/mattpocock-skills:writing-shape` — handing it both the working file path as the raw material pile and the narrative draft file path as the finished target, and writing the finished narrative to the separate narrative draft file path. Ask once when the narrative draft file path is unnamed and remember it; never overwrite the author's original manuscript. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes the draft into the narrative draft file path: name `writing-shape`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the narrative draft file path for the manual run, then give the next step — if installed, run `/skill:writing-shape` in pi or `/mattpocock-skills:writing-shape` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the narrative yourself.
- **Read**: the session's callable skill list, the working file path as raw material pile, the narrative draft file path and the author's request.
- **Exit**: the draft is written to the narrative draft file path → `narrative-review`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-shape` with the working file path and the narrative draft file path or completes without the draft written into the narrative draft file path → stop and report, never draft the narrative yourself and never skip; the docked author declines to run `writing-shape` or runs it and nothing lands in the narrative draft file path → stop and report, never draft the narrative yourself and never skip; the narrative draft file path is unnamed → ask once before writing.

### `review`

- **Do**: Bound the post-drafting gate. `narrative-review` rechecks the finished narrative against the six narrative duties and the working plan, and `review?` sends every named gap back to its owning planning node while a pass enters `run-lexis-polish-session`. There is no edge that bypasses the gate straight to polish; a failure inside the boundary stops at its own face rather than crossing silently.
- **Read**: the draft file, the working plan and the `narrative-review` record.
- **Exit**: a pass routes to `run-lexis-polish-session`; a named gap routes back to its owning planning node.
- **Fail**: the review is incomplete or a gap cannot be classified → stop and ask the author instead of passing the narrative on.

### `narrative-review`

- **Do**: After drafting, recheck the finished narrative against the six narrative duties (focus, sequence, scene, tension, voice, reflection) and the working plan, and record the review result. Name every gap with the planning node that owns it: a `focus gap`, `sequence gap`, `scene gap`, `tension gap`, `voice gap` or `reflection gap`. Record only a pass or named gaps; do not rewrite the narrative body.
- **Read**: the finished draft file, the working plan, and the language file for the piece's language.
- **Exit**: a review record with either a pass or named gaps, each carrying its owning planning node → `review?`.
- **Fail**: the draft file or the working plan is unavailable → ask the author for it; a gap is unclassifiable → stop and report it rather than silently passing; never rewrite the body.

### `review?`

- **Do**: Route the review record. On a pass, continue to `run-lexis-polish-session`. On a named gap, return along the labeled edge to its owning planning node — `focus gap` → `focus`, `sequence gap` → `sequence`, `scene gap` → `scene`, `tension gap` → `tension`, `voice gap` → `voice`, `reflection gap` → `reflection` — after the author confirms the plan update, then re-walk the downstream nodes. Never pass a narrative with an open gap to polish.
- **Read**: the `narrative-review` record and the author's confirmation of any plan update.
- **Exit**: `pass` → `run-lexis-polish-session`; a named gap → its owning planning node.
- **Fail**: a gap is unclassifiable or the author declines to update the plan → stop and report the findings instead of routing or silently passing.

### `run-lexis-polish-session`

- **Do**: After the review gate passes, invoke `lexis-polish` by name only — in Claude Code `/lexis:lexis-polish`, in pi `/skill:lexis-polish` — on the draft file for sentence and paragraph polishing. Do not restate its rules or its procedure, and do not use it to cover a narrative gap.
- **Read**: the draft file that passed review and the review record.
- **Exit**: the polishing session completes and the narrative is delivered → `((DONE: narrative delivered))`.
- **Fail**: `lexis-polish` is missing or cannot be loaded → `BLOCKED (load lexis-polish)`.

### `audit-boundary`

- **Do**: Bound the audit stage. One audit run reads one author-named manuscript; when the author names multiple manuscripts at once, ask once which single manuscript this run audits, and only when the author separately asks does each other manuscript get its own audit run. The six read-only audit nodes run in order, `audit-focus` → `audit-sequence` → `audit-scene` → `audit-tension` → `audit-voice` → `audit-reflection`, then `deliver-report` aggregates their findings. The stage only reads the author's named manuscript and records findings; it never rewrites the manuscript and never enters the drafting upstream skills or `run-lexis-polish-session` on its own. A failure inside the boundary is reported at its own face and never crosses silently.
- **Read**: the author's named manuscript, the narrative topic it covers and the findings recorded so far.
- **Exit**: `deliver-report` delivers the report → `((DONE: report delivered))`.
- **Fail**: no manuscript is in hand → ask the author for it; multiple manuscripts are named → ask once which one this run audits; a required audit node has recorded no finding → return to that node before reporting.

### `audit-focus`

- **Do**: Read the author's manuscript and judge only the focus duty: whether the core event, the telling purpose and the reader takeaway are clear, and whether unrelated events have been piled into one narrative instead of one event carrying the theme. Record focus findings only; do not rewrite the manuscript and do not wander into the other five duties.
- **Read**: the author's manuscript and the language conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md).
- **Exit**: the focus findings are recorded → `audit-sequence`.
- **Fail**: no manuscript is in hand → ask the author for the manuscript instead of inventing text.

### `audit-sequence`

- **Do**: Read the manuscript and judge only the sequence duty: whether the event order, causal links and timeline follow the author's facts, and whether any event, time relation or causal link has been invented or contradicted. Record sequence findings only; do not rewrite the manuscript and never add an event or causal link to fill a gap.
- **Read**: the manuscript, the recorded focus findings and the language file for the manuscript's language.
- **Exit**: the sequence findings are recorded, each missing time relation named → `audit-scene`.
- **Fail**: no manuscript is in hand → ask the author for it; a time relation cannot be determined from the text → record the missing relation as the finding rather than inventing one.

### `audit-scene`

- **Do**: Read the manuscript and judge only the scene duty: whether the key scenes, details and dialogue are carried by the author's material, and whether any sensory detail, line of dialogue or inner state has been invented rather than supplied or left as a named gap. Record scene findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus and sequence findings, and the language file for the manuscript's language.
- **Exit**: the scene findings are recorded, each unsupported detail named → `audit-tension`.
- **Fail**: no manuscript is in hand → ask the author for it; a detail cannot be traced to the author's material → record it as the finding and fabricate nothing.

### `audit-tension`

- **Do**: Read the manuscript and judge only the tension duty: whether the tension, turn, suspense or unresolved strand comes from the author's facts, and whether any conflict or narrative pressure has been manufactured. Record tension findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus through scene findings, and the language file for the manuscript's language.
- **Exit**: the tension findings are recorded → `audit-voice`.
- **Fail**: no manuscript is in hand → ask the author for it; no tension is visible and the author's purpose needs one → record the missing tension as the finding instead of inventing conflict.

### `audit-voice`

- **Do**: Read the manuscript and judge only the voice duty: whether the narrator's position, point of view, tense and tone are consistent and hold without an invented experience or narrator persona. Record voice findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus through tension findings, and the language file for the manuscript's language.
- **Exit**: the voice findings are recorded → `audit-reflection`.
- **Fail**: no manuscript is in hand → ask the author for it; the narrator's stance cannot be determined from the text → record it as the finding rather than assuming a persona.

### `audit-reflection`

- **Do**: Read the manuscript and judge only the reflection duty: whether the ending returns to the change, the reflection and the resonance the events carry, and whether a moral lesson has been forced or the narrative rewritten into an argument. Record reflection findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded focus through voice findings, and the language file for the manuscript's language.
- **Exit**: the reflection findings are recorded → `deliver-report`.
- **Fail**: no manuscript is in hand → ask the author for it; a reflection defect belongs to an earlier duty → record it there and note the link rather than rewriting.

### `deliver-report`

- **Do**: Aggregate the six findings from the six audit nodes into one report delivered to the author, each finding labeled by its owning narrative duty and its owning planning node. Do not edit the manuscript; if the author separately asks for a fix, route them to the matching skill or compose mode in a new request. The audit chain carries no edge into drafting or polishing.
- **Read**: the six sets of audit findings and the manuscript's identity.
- **Exit**: the report is delivered → `((DONE: report delivered))`.
- **Fail**: any audit node has recorded no finding → return to that node before delivering; no manuscript is in hand → ask the author for the manuscript instead of inventing text.

## Invariants

| # | Invariant |
|---|---|
| I1 | **Load the contract first** — `lexis-style` is loaded through `run-lexis-style-session` before any narrative judgment; when it is missing the run stops at `BLOCKED (load lexis-style)` |
| I2 | **Narrative rules have one home** — narrative-layer rules, reasons, procedures and orchestration live only in this skill; `lexis-style` rule groups are referenced by name and never restated, and polishing belongs to `lexis-polish` |
| I3 | **Audit is read-only** — every audit node reads the author's manuscript and records its own findings only; no audit node rewrites the manuscript, and the audit chain has no edge into drafting or polishing |
| I4 | **Compose delegates the draft body** — planning writes the working file, drafting is delegated to `writing-fragments` then `writing-shape`, and polishing is delegated to `lexis-polish`; `narrative-review` and `review?` gate every pass and have no bypass into polish |
| I5 | **No fabricated detail** — no node may invent facts, a timeline, people, dialogue, sensory detail or emotion; a missing scene detail, line of dialogue or inner state becomes a named gap and a request to the author, and an event that did not happen is never packaged as a scene |
| I6 | **No fixed formula** — the Hero's Journey, the three-act structure and a beat sheet are optional common patterns at most, never a mandatory template; the six narrative duties are the judging standard, not a fill-in-the-blank form |
| I7 | **Author-named files only** — no file the author did not name is edited, except the working file path derived by the default placement, the author's original manuscript is never overwritten, and a plan change is made only after the author confirms it |
| I8 | **One working file, one draft file** — compose keeps the narrative plan and the material pile in one working markdown file (its path is the author's explicit path or the default `<stem>-working.md` beside the narrative draft file path, told to the author; an existing file is never overwritten without asking whether to continue it or choose another), it is an ordinary project file kept in place after delivery, and the skill runs no git command, writes no ignore entry, and never deletes or moves it unless the author asks, the six planning nodes write its six planning sections, `run-writing-fragments-session` appends fragments to that same file, `run-writing-shape-session` uses it as the raw material pile, and the finished narrative is written to a separate narrative draft file path named by the author or asked once; candidate versions are produced only when the author explicitly asks, written to the author-named draft file or another path the author names, with no third mode and no file written that the author did not name, except the working file path derived by the default placement; `audit` reads the author-named manuscript only |
| I9 | **One run serves one manuscript or one topic** — `audit` audits one author-named manuscript per run and `compose` writes one narrative topic per run; when the author names multiple manuscripts or topics at once, ask once which one this run serves, and only when the author separately asks does each other one get its own independent run |
| I10 | **No invented text and no research scope creep** — when no manuscript, topic or material is in hand, the run asks the author for it; the skill performs no topic research, does not check citation format, and does no domain asset work |
| I11 | **Genre boundary holds** — this layer covers real experience and narrative nonfiction and leaves poetry, fiction and drama outside it; it does not take concepts and mechanisms from `lexis-exposition`, argumentation from `lexis-argument`, or the established short-form copy, academic paper and practical writing boundaries, and it adds no mechanical content gate |
| I12 | **Upstream drafting is author-triggered and never bypassed or written for** — when an upstream drafting skill is in the session's callable skill list it is delegated by name, and when it is not the run docks at the drafting node and waits for the author to run it; this skill never drafts fragments or the narrative itself |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| `lexis-style` is missing | stop with `BLOCKED (load lexis-style)` | the rule contract is the prerequisite and no judgment runs without it | load it with `/lexis:lexis-style` in Claude Code or `/skill:lexis-style` in pi, then rerun |
| an upstream drafting skill (`writing-fragments`, `writing-shape`) is not in the callable skill list — uninstalled, or installed but `disable-model-invocation: true` manual-only | stop at the drafting node and submit the docking line; the callable branch cannot invoke it or leaves no output in the file → stop and report | upstream drafting is a declared prerequisite and is never vendored, bypassed or written in its place | if installed, run `/skill:<name>` in pi or `/mattpocock-skills:<name>` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command |
| `lexis-polish` is missing | stop with `BLOCKED (load lexis-polish)` | polishing is delegated to its own skill and the narrative layer does not restate it | load `lexis-polish` with `/lexis:lexis-polish` in Claude Code or `/skill:lexis-polish` in pi, then rerun |
| no manuscript or no material is in hand | ask the author for the manuscript, topic or material instead of inventing text | invented text or scenes packages events that did not happen as the author's experience | request the missing manuscript or material, then resume the run at the node that needed it |
| `narrative-review` finds a gap | return to the owning planning node — `focus`, `sequence`, `scene`, `tension`, `voice` or `reflection` — after the author confirms the plan update, and re-walk the downstream nodes | a gap in the narrative layer cannot be repaired by polishing prose | confirm the plan update with the author, route along the matching gap edge, and redo the review gate |
| the author declines to update the plan or a gap is unclassifiable | stop and report the findings; do not enter `run-lexis-polish-session` and never silently pass | delivering past an open gap or forcing a plan change both override the author's judgment | present the findings with their owning nodes and wait for the author's decision |
| the working file path is unnamed, already exists, or the narrative draft file path is unnamed | when the working file path is unnamed, derive the default `<stem>-working.md` beside the narrative draft file path and tell the author; when the working file path already exists, ask the author once whether to continue that file or choose another; when the narrative draft file path is unnamed, ask the author once for the narrative draft file path | an unnamed edit writes where the author did not ask, and a silent overwrite destroys material | derive the default working file path or record the author's choice, then write only to the chosen file |
| the draft path is unnamed | ask the author once for the draft file path and remember it | the finished narrative must land where the author asked, not in a file the skill picked | record the author's choice, then let `run-writing-shape-session` write that file |
| a fact, timeline, scene detail, line of dialogue or emotion is missing | record a named gap and ask the author for it; never invent it | the piece is nonfiction about the author's own experience, so an invented detail changes what happened | keep the named gap in the plan or report, and write only what the author supplied |
| the author asks for several candidate versions | produce them only when explicitly asked, writing to the author-named draft file or another path the author names, with no third mode and no file the author did not name, except the working file path derived by the default placement | candidate versions and an ad-hoc mode both write where the author did not ask, and a silent extra draft splits the record of which version was chosen | write the requested candidates to the named paths, then let the review gate treat the selected draft as the narrative |
| the author names multiple manuscripts or topics | ask once which single manuscript or topic this run serves; only when the author explicitly asks, give each other one its own independent run | one audit run reads one manuscript and one compose run writes one topic, so each needs its own plan and file | record which one this run serves, finish it, then run again for each explicitly requested one |

## Disciplines

### Load the contract first

- **Applies to**: `run-lexis-style-session`
- **Rule**: Load `lexis-style` through `run-lexis-style-session` before diagnosing or repairing anything; do not judge from memory of the rules.
- **Reason**: `lexis-style` is the one home for the rule text, reasons and sources, so a judgment made before loading it invites a second copy and a drifting rule.
- **Authority**: procedure:self

### Narrative rules have one home

- **Applies to**: `focus` · `sequence` · `scene` · `tension` · `voice` · `reflection` · `audit-focus` · `audit-sequence` · `audit-scene` · `audit-tension` · `audit-voice` · `audit-reflection`
- **Rule**: Keep the narrative-layer rules, reasons, procedure guidance and orchestration in this skill only. Reference the `lexis-style` rule groups by name for sentence and paragraph concerns and the `lexis-polish` session by name for polishing; never restate their rule text or copy the upstream drafting flow.
- **Reason**: One home per rule keeps a narrative judgment from drifting against a second copy, and the genre orchestrator stays a thin composition of narrative rules, upstream drafting and the polishing session.
- **Authority**: procedure:self

### Narrative review is a gate

- **Applies to**: `narrative-review` · `review?`
- **Rule**: Route every reviewed narrative through `narrative-review` and `review?` before `run-lexis-polish-session`; send an open gap back to its owning planning node only after the author confirms the plan update, and stop to report when the author declines or the gap cannot be classified.
- **Reason**: Sentence and paragraph polish cannot cover a narrative gap, so an ungated pass would deliver a smoother piece that still fails its own narrative duty.
- **Authority**: human-gate

### Keep the author's material intact

- **Applies to**: `focus` · `sequence` · `scene` · `tension` · `voice` · `reflection` · `run-writing-fragments-session` · `run-writing-shape-session` · `narrative-review` · `review?` · `audit-focus` · `audit-sequence` · `audit-scene` · `audit-tension` · `audit-voice` · `audit-reflection` · `deliver-report`
- **Rule**: Preserve the author's facts, stance, degree of certainty, quotations and existing citations, edit only files the author named, except the working file path derived by the default placement, and never overwrite the author's original manuscript; ask for missing material instead of inventing it.
- **Reason**: The argument layer judges and plans the author's own argument, not a replacement; invented facts or a silent rewrite change what is being claimed.
- **Authority**: procedure:self

### No fabricated detail

- **Applies to**: `focus` · `sequence` · `scene` · `tension` · `voice` · `reflection` · `run-writing-fragments-session` · `run-writing-shape-session` · `narrative-review` · `review?` · `audit-focus` · `audit-sequence` · `audit-scene` · `audit-tension` · `audit-voice` · `audit-reflection` · `deliver-report`
- **Rule**: Never fabricate facts, a timeline, people, dialogue, sensory detail or emotion in any planning, drafting, review or audit node; a missing scene detail, line of dialogue or inner state becomes a named gap asking the author to supply it.
- **Reason**: The narrative layer is nonfiction about the author's own experience, so an invented fact, line of dialogue or feeling misrepresents what happened and cannot be repaired later by polishing.
- **Authority**: procedure:self
