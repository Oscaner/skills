---
name: lexis-copy
description: Plan, draft through the named upstream writing sessions, or audit the copy layer of short copy (short social posts, short notes, short video or spoken scripts, product snippets) in English or Chinese across brief, hook, message, format, proof, voice and cta, with a gated review before polishing. Runs a hard prerequisite on lexis-style and reads one platform guide per run; excludes long landing pages, SEO longform, press releases, brand manifestos, the argument and exposition genres and literary prose.
---

# Lexis Copy

## Flow Digraph

```mermaid
flowchart TD
  start[run-lexis-style-session] --> mode{mode?}
  start -->|lexis-style missing| blockedStyle((BLOCKED: load lexis-style))

  subgraph planning[planning]
    brief[brief] --> hook[hook]
    hook --> message[message]
    message --> format[format]
    format --> proof[proof]
    proof --> voice[voice]
    voice --> cta[cta]
  end

  subgraph drafting[drafting]
    fragments[run-writing-fragments-session] --> beats[run-writing-beats-session]
  end

  subgraph review[review]
    copyReview[copy-review] --> reviewQ{review?}
  end

  subgraph auditBoundary[audit-boundary]
    auditBrief[audit-brief] --> auditHook[audit-hook]
    auditHook --> auditMessage[audit-message]
    auditMessage --> auditFormat[audit-format]
    auditFormat --> auditProof[audit-proof]
    auditProof --> auditVoice[audit-voice]
    auditVoice --> auditCta[audit-cta]
    auditCta --> deliverReport[deliver-report]
  end

  mode -->|compose| brief
  mode -->|audit| auditBrief
  cta -->|plan complete| fragments
  beats -->|draft ready| copyReview
  reviewQ -->|brief gap| brief
  reviewQ -->|hook gap| hook
  reviewQ -->|message gap| message
  reviewQ -->|format gap| format
  reviewQ -->|proof gap| proof
  reviewQ -->|voice gap| voice
  reviewQ -->|cta gap| cta
  reviewQ -->|pass| polish[run-lexis-polish-session]
  polish -->|lexis-polish missing| blockedPolish((BLOCKED: load lexis-polish))
  polish --> doneCopy((DONE: copy delivered))
  deliverReport -->|report complete| doneReport((DONE: report delivered))
```

## Node Definitions

### `run-lexis-style-session`

- **Do**: Load the `lexis-style` rule contract before any copy judgment. In Claude Code run `/lexis:lexis-style`; in pi run `/skill:lexis-style`. Read its four rule groups (`paragraphs`, `connectives`, `reference`, `punctuation`) into the current context and refer to them by group name only; do not restate their rule text. Language-specific copy conventions, terms, examples and sources for the copy's language live in [locales/english.md](./locales/english.md) for English and [locales/chinese.md](./locales/chinese.md) for Chinese.
- **Read**: the current context, the author's request, the copy's language and any manuscript or material in hand.
- **Exit**: the `lexis-style` rule contract is present in context → `mode?`.
- **Fail**: `lexis-style` is missing or cannot be loaded → `BLOCKED (load lexis-style)`.

### `mode?`

- **Do**: Choose the mode. `compose` applies when the author asks to write short copy or plan its copy layer; `audit` applies when the author asks to review the copy layer of an existing short copy manuscript. Ask the author when the request cannot decide the mode. This genre covers short image-and-text notes, short social posts and threads, short video or spoken scripts, and short product or feature copy; it excludes long landing pages, SEO longform, press releases, brand manifestos, the argument, exposition, narrative, literary, paper and practical genres, and it performs no topic research, citation formatting or domain asset work; name that boundary when the request lies outside it.
- **Read**: the author's request and whether an existing manuscript or planning material is in hand.
- **Exit**: `compose` → `brief`; `audit` → `audit-brief`.
- **Fail**: the mode cannot be determined from the request → ask the author which mode they want before continuing.

### `planning`

- **Do**: Bound the copy-planning stage of compose. The seven planning nodes run in order, `brief` → `hook` → `message` → `format` → `proof` → `voice` → `cta`, each writing its own section of the working file, which serves as both short-copy plan and material pile. The stage exits only when the cta section is written; a gap found inside one node is fixed at that node and never silently carried forward, and the boundary does not itself draft prose. The working file path is the author's explicit path when given; otherwise it is the default `<stem>-working.md` beside the draft file path (same directory, draft file name without its `.md` suffix plus `-working.md`, or the draft file name plus `-working.md` when it does not end in `.md`), derived and told to the author without asking separately for the working file path. When the draft file path is unnamed, ask the author once for it before deriving; when the working file path already exists, ask the author once whether to continue that file or choose another instead of overwriting it silently. The default placement never picks `/tmp`, a home directory, a system temporary directory or a hidden directory; that ban binds only a location the skill itself chooses, and an author-named draft file path anchors the derivation even inside one of those places. One run and one draft serve one platform; a named platform without a guide still proceeds on the general short-copy rules with the absence reported.
- **Read**: the author's request, the working file path, the platform this run serves and the material in hand.
- **Exit**: the working file carries all seven planning sections, including the material pile → `run-writing-fragments-session`.
- **Fail**: no topic or material is available → ask the author for it instead of inventing content or choosing a file silently; the draft file path is unnamed → ask the author once for the draft file path.

### `brief`

- **Do**: Fix the audience, platform or channel, goal and next step, and constraints (length, tone, must-have facts, link and tag requirements). Identify the platform the author specifies; when no platform is named, ask once and remember the answer. When the author names multiple platforms, ask once which single platform this run serves, because one run and one draft serve one platform; only when the author explicitly asks for the other platforms is each extra platform produced by its own full compose run, with its own working file, its own seven planning sections and its own draft path, and that run's `format` node reads its platform's guide. Explicit platform constraints in the brief override the guide defaults. When the author states no action goal, record that there is no action goal. Write the brief into the brief section of the working file; use the author's explicit working file path when given, otherwise derive the default `<stem>-working.md` beside the draft file path and tell the author, and when the working file path already exists ask the author whether to continue that file or choose another instead of overwriting it silently. Read the language-specific copy conventions in [locales/english.md](./locales/english.md) for English or [locales/chinese.md](./locales/chinese.md) for Chinese when calibrating audience and tone.
- **Read**: the author's request, topic, material, platform, any existing working file at the working file path (the author's explicit path or the default one), and the language file for the copy's language.
- **Exit**: audience, platform, goal, next step or no action goal, and constraints are written into the working file's brief section → `hook`.
- **Fail**: no topic or material is in hand → ask the author for it; the draft file path is unnamed → ask the author once for the draft file path; the working file path already exists → ask the author once whether to continue that file or choose another; the platform is unnamed → ask once and remember; multiple platforms are named → ask once which platform this run serves.

### `hook`

- **Do**: Fix the reader's entry point and the opening so the opening serves the audience and the goal, and check that every claim in the opening matches what the copy will deliver. Never write a false promise, a misleading title or a hook that contradicts the body. Write the hook into the hook section of the working file, using the language-specific copy conventions in the copy's language file when the opening follows a language-specific habit.
- **Read**: the working file's brief section, the author's material, and the language file for the copy's language.
- **Exit**: the reader entry point and opening plan are written into the working file's hook section → `message`.
- **Fail**: the opening would need a claim the material cannot support → name the gap at `proof` or ask the author instead of promising more than the copy carries.

### `message`

- **Do**: Decide the single core message and the priority order of supporting points, so the copy carries one main idea rather than a flat pile of features or material. Never stack product features or source material into an unordered list without a main and secondary order. Write the core message and its supporting points into the message section of the working file, using the language-specific copy conventions in the copy's language file when ordering points follows a language-specific habit.
- **Read**: the working file's brief and hook sections, the author's material, and the language file for the copy's language.
- **Exit**: one core message with prioritized supporting points is written into the working file's message section → `format`.
- **Fail**: the material supports no single core message or every point claims equal weight → return to `brief` or ask the author to choose the main point instead of inventing one.

### `format`

- **Do**: Decide the finished structure, length, platform-native mechanisms and layout: title, body, single post or thread, hashtags, @ mentions, emoji, link and CTA placement, and line breaks. Read only this run's platform guide — [platforms/xiaohongshu.md](./platforms/xiaohongshu.md), [platforms/weibo.md](./platforms/weibo.md), [platforms/wechat-moments.md](./platforms/wechat-moments.md), [platforms/x-twitter.md](./platforms/x-twitter.md), [platforms/linkedin.md](./platforms/linkedin.md) or [platforms/douyin.md](./platforms/douyin.md) — and never invent platform limits; where a limit may change, put a verify prompt in the plan instead of a hard number. When the author's platform has no guide, continue on the general short-copy rules and state clearly in the result that there is no platform-specific guide, without blocking the upstream or inventing platform limits. Platform-native mechanisms are deliberate formatting governed by the platform guide, not prose punctuation errors. Write the format plan into the format section of the working file, and use the language-specific copy conventions in the copy's language file when layout follows a language-specific habit.
- **Read**: the working file's brief, hook and message sections, the platform guide for the platform this run serves, and the language file for the copy's language.
- **Exit**: structure, length, platform-native mechanisms and layout are written into the working file's format section with mutable limits flagged to verify → `proof`.
- **Fail**: the platform guide cannot be found for a covered platform → report the missing guide and continue on the general short-copy rules with that absence stated; a limit is uncertain → mark it to verify with the author rather than writing a hard number.

### `proof`

- **Do**: Pair every claim with evidence, an example, a source or a named gap, and check its credibility and the certainty of its wording. Never fabricate data, user reviews, endorsements, awards, discounts, scarcity or urgency; a missing support becomes a named gap in the proof section of the working file. Calibrate certainty against the terms and minimal neutral examples in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md) for the copy's language.
- **Read**: the working file's brief through format sections, the author's material and existing sources, and the language file for the copy's language.
- **Exit**: every claim carries evidence, an example, a source or a named gap, written into the working file's proof section → `voice`.
- **Fail**: no support is in hand for a claim → record a named gap or ask the author for the support and never invent it.

### `voice`

- **Do**: Settle the copy's voice tier on top of the audience, platform and tone constraints the brief section already records, before the cta, by asking the three tenor questions: who the reader is and how much background they bring; how distant or close the brand's relation to that reader is; and whether the copy is kept for reference, read for the first time or passed on. Fix the tier and the reader profile those answers imply, then write the reader profile, the chosen tier and the author's confirmation into the voice section of the working file. An explicit voice instruction from the author, whether in the working file, the request or the conversation, is recorded as given and never overridden or rewritten. When the author has not indicated one, propose the tier the register conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md) and this run's platform guide suggest for this brand and platform, and confirm that proposal once with the author before recording it. When neither the material nor the request can settle a tier, ask the author once and never choose a tier silently; when the author says "you decide", record the proposed tier and mark it as a proposal. Judge no specific word and keep no word list: tier names are judgment questions in the language file.
- **Read**: the working file's brief through proof sections, the author's material and request, the platform guide for the platform this run serves, and the register conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md) for the copy's language.
- **Exit**: the reader profile, the chosen tier and the author's confirmation are written into the working file's voice section → `cta`.
- **Fail**: no tier can be settled from the material and request and the author does not answer or refuses to give one → stop and report instead of choosing a tier silently.

### `cta`

- **Do**: Decide the next step and its wording, or record explicitly from the brief that no action is needed and the copy closes on a memorable point without forcing a purchase, click or follow call. Never manufacture false scarcity, a countdown or action pressure. Write the cta into the cta section of the working file, using the language-specific copy conventions in the copy's language file when the call to action follows a language-specific phrasing habit.
- **Read**: the working file's brief through voice sections, the author's goal, and the language file for the copy's language.
- **Exit**: the next step and wording, or an explicit no-action close, are written into the working file's cta section and the working file holds the complete plan and material pile → `run-writing-fragments-session`.
- **Fail**: the goal and the cta point in different directions → return to `brief` and resolve the goal before finishing the plan.

### `drafting`

- **Do**: Bound the upstream drafting stage. `run-writing-fragments-session` appends fragments to the same working file, which sits at the author's explicit working file path or, when none is named, at the default `<stem>-working.md` beside the draft file path; then `run-writing-beats-session` shapes that file as the raw material pile into the short copy written to a separate draft file path the author names (ask the author once for the draft file path when unnamed). When an upstream drafting skill is not in the session's callable skill list, the owning inner node hands the turn back to the author for a manual run and never silently degrades; the stage exits only when the file at the draft file path is written. Each platform's run keeps its own working file and its own draft path. Candidate versions are produced only when the author explicitly asks, written to the author-named draft file or another path the author names, with no third mode; no file the author did not name is written, except the working file path derived by the default placement, and the author's original manuscript is never overwritten.
- **Read**: the working plan and pile file, the draft file path, the platform this run serves, whether the author asked for candidate versions, and the session's callable skill list.
- **Exit**: the file at the draft file path is written from the working pile → `copy-review`; the stage does not advance while an inner node is docked.
- **Fail**: an upstream drafting skill is not callable → the inner node submits its docking line and stops; the callable branch cannot invoke the upstream skill or completes without its output in the file, or the docked author declines to run the upstream skill or runs it without output landing in the file → stop and report, never draft in the inner node's place and never skip; the author refuses to name the draft file path → ask once before continuing.

### `run-writing-fragments-session`

- **Do**: When the upstream `writing-fragments` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-fragments`, in Claude Code `/mattpocock-skills:writing-fragments` — handing it both the working file path and the draft file path, and append fragments to that same working file. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes its fragments into the same working file: name `writing-fragments`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the draft file path for the manual run, then give the next step — if installed, run `/skill:writing-fragments` in pi or `/mattpocock-skills:writing-fragments` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the fragments yourself.
- **Read**: the session's callable skill list, the working file path, the draft file path, and the author's request.
- **Exit**: fragments are appended to the working file → `run-writing-beats-session`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-fragments` with the working file path and the draft file path or completes without fragments written into the working file path → stop and report, never draft the fragments yourself and never skip; the docked author declines to run `writing-fragments` or runs it and nothing lands in the working file path → stop and report, never draft the fragments yourself and never skip.

### `run-writing-beats-session`

- **Do**: When the upstream `writing-beats` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-beats`, in Claude Code `/mattpocock-skills:writing-beats` — handing it both the working file path as the raw material pile and the draft file path as the finished target, and writing the short copy to the separate draft file path. Ask once when the draft file path is unnamed and remember it; never overwrite the author's original manuscript. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes the draft into the draft file path: name `writing-beats`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the draft file path for the manual run, then give the next step — if installed, run `/skill:writing-beats` in pi or `/mattpocock-skills:writing-beats` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the copy yourself.
- **Read**: the session's callable skill list, the working file path as raw material pile, the draft file path and the author's request.
- **Exit**: the draft is written to the draft file path → `copy-review`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-beats` with the working file path and the draft file path or completes without the draft written into the draft file path → stop and report, never draft the copy yourself and never skip; the docked author declines to run `writing-beats` or runs it and nothing lands in the draft file path → stop and report, never draft the copy yourself and never skip; the draft file path is unnamed → ask once before writing.

### `review`

- **Do**: Bound the post-drafting gate. `copy-review` rechecks the finished copy against the seven copy duties, the author's platform guide and the working plan, and `review?` sends every gap back to its owning planning node while a pass enters `run-lexis-polish-session`. There is no edge that bypasses the gate straight to polish; a failure inside the boundary stops at its own face rather than crossing silently.
- **Read**: the draft file, the working plan, the platform guide for this run's platform and the `copy-review` record.
- **Exit**: a pass routes to `run-lexis-polish-session`; a named gap routes back to its owning planning node.
- **Fail**: the review is incomplete or a gap cannot be classified → stop and ask the author instead of passing the copy on.

### `copy-review`

- **Do**: After drafting, recheck the finished copy against the seven copy duties (brief, hook, message, format, proof, voice, cta), the author's platform guide and the working plan, and record the review result. Recheck the copy's voice against the voice decision and reader profile recorded in the working file. Name every gap with the planning node that owns it: `brief gap`, `hook gap`, `message gap`, `format gap`, `proof gap`, `voice gap` or `cta gap`. Do not rewrite the copy body.
- **Read**: the finished draft file, the working plan, the platform guide for the platform this run serves, and the language file for the copy's language.
- **Exit**: a review record with either a pass or named gaps, each carrying its owning planning node → `review?`.
- **Fail**: the draft file or the working plan is unavailable → ask the author for it; a gap fits none of the seven duties → stop and report it rather than silently passing.

### `review?`

- **Do**: Route the review record. On a pass, continue to `run-lexis-polish-session`. On a named gap, return along the labeled edge to its owning planning node — `brief gap` → `brief`, `hook gap` → `hook`, `message gap` → `message`, `format gap` → `format`, `proof gap` → `proof`, `voice gap` → `voice`, `cta gap` → `cta` — after the author confirms the plan update, then rerun the downstream nodes. Never pass a copy with an open gap to polish.
- **Read**: the `copy-review` record and the author's confirmation of any plan update.
- **Exit**: `pass` → `run-lexis-polish-session`; a named gap → its owning planning node.
- **Fail**: a gap cannot be classified or the author declines to update the plan → stop and report the findings instead of routing or silently passing.

### `run-lexis-polish-session`

- **Do**: After the review gate passes, invoke `lexis-polish` by name only — in Claude Code `/lexis:lexis-polish`, in pi `/skill:lexis-polish` — on the draft file for sentence and paragraph polishing. Do not restate its rules or its procedure, and do not use it to cover a copy gap. Platform-native formats from the platform guide — hashtags, @ mentions, emoji, link and CTA placement and line breaks — are deliberate formatting rather than prose punctuation violations, so do not strip them as punctuation errors.
- **Read**: the draft file that passed review, the review record and the platform guide for this run's platform.
- **Exit**: the polishing session completes and the copy is delivered → `((DONE: copy delivered))`.
- **Fail**: `lexis-polish` is missing or cannot be loaded → `BLOCKED (load lexis-polish)`.

### `audit-boundary`

- **Do**: Bound the audit stage. The seven read-only audit nodes run in order, `audit-brief` → `audit-hook` → `audit-message` → `audit-format` → `audit-proof` → `audit-voice` → `audit-cta`, then `deliver-report` aggregates their findings. The stage only reads the author's named manuscript and records findings; it never rewrites the manuscript and never enters the drafting upstream skills or `run-lexis-polish-session` on its own. A failure inside the boundary is reported at its own face and never crosses silently.
- **Read**: the author's named manuscript, the platform it targets and the findings recorded so far.
- **Exit**: `deliver-report` delivers the report → `((DONE: report delivered))`.
- **Fail**: no manuscript is in hand → ask the author for it; a required audit node has recorded no finding → return to that node before reporting.

### `audit-brief`

- **Do**: Read the author's manuscript and judge only the brief duty: whether the audience, platform or channel, goal and next step, and stated constraints are clear from the copy and the author's context, and whether the platform is identified. When the author's platform has no guide, note that the audit proceeds on the general short-copy rules with that absence stated; when several platforms are named, note that each draft serves one platform. Record brief findings only; do not rewrite the manuscript and do not wander into the other six duties.
- **Read**: the author's manuscript, the author's request and the copy conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md).
- **Exit**: the brief findings are recorded → `audit-hook`.
- **Fail**: no manuscript is in hand → ask the author for the manuscript instead of inventing text.

### `audit-hook`

- **Do**: Read the manuscript and judge only the hook duty: whether the opening gives the audience an entry point that serves the goal, and whether it carries a false promise, a misleading title or a hook that contradicts the body. Record hook findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded brief findings and the language file for the manuscript's language.
- **Exit**: the hook findings are recorded → `audit-message`.
- **Fail**: no manuscript is in hand → ask the author for the manuscript instead of inventing an opening.

### `audit-message`

- **Do**: Read the manuscript and judge only the message duty: whether one core message leads the copy and whether supporting points have a clear priority rather than a flat pile of features or material. Record message findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded brief and hook findings, and the language file for the manuscript's language.
- **Exit**: the message findings are recorded → `audit-format`.
- **Fail**: no manuscript is in hand → ask the author for it; the core message cannot be identified → record the missing message as the finding rather than assuming one.

### `audit-format`

- **Do**: Read the manuscript and judge only the format duty: whether the structure, length, platform-native mechanisms and layout (title, body, single post or thread, hashtags, @ mentions, emoji, link and CTA placement, line breaks) suit the author's platform. Read only this run's platform guide for the author's platform and never invent platform limits; where a limit may change, record a verify note instead of a hard number. When the platform has no guide, judge against the general short-copy rules and state clearly that there is no platform-specific guide. Platform-native mechanisms are deliberate formatting, not prose punctuation violations. Record format findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the platform guide for the platform this run serves, the recorded brief findings and the language file for the manuscript's language.
- **Exit**: the format findings are recorded → `audit-proof`.
- **Fail**: no manuscript is in hand → ask the author for it; the platform guide for a covered platform cannot be found → report that absence and judge on the general short-copy rules instead of inventing limits.

### `audit-proof`

- **Do**: Read the manuscript and judge only the proof duty: whether every claim has evidence, an example, a source or a named gap, whether the wording keeps the degree of certainty honest, and whether any data, review, endorsement, award, discount, scarcity or urgency is fabricated. Record proof findings only; do not rewrite the manuscript and never invent evidence.
- **Read**: the manuscript, the recorded earlier audit findings, the author's material and the language file for the manuscript's language.
- **Exit**: the proof findings are recorded, each unsupported claim named → `audit-voice`.
- **Fail**: no manuscript or no visible support is in hand → ask the author for it and fabricate nothing.

### `audit-voice`

- **Do**: Read the manuscript and judge only the voice duty: whether the manuscript's voice matches the voice decision and the reader profile recorded in the working file's voice section, and whether the copy holds one tier throughout rather than shifting without a bridge. Take that recorded voice section as the only basis for the judgment; record voice findings only, do not rewrite the manuscript, and never re-tier the copy by ear. When the working file has no voice section, record that absence as the voice gap rather than filling the tier in for the author.
- **Read**: the manuscript and the voice section of the working file. When the working file carries no voice section, record the missing section as the gap.
- **Exit**: the voice findings are recorded → `audit-cta`.
- **Fail**: no manuscript is in hand → ask the author for the manuscript; the working file's voice section is missing → record the missing voice section as the gap instead of inventing a tier.

### `audit-cta`

- **Do**: Read the manuscript and judge only the cta duty: whether the next step and its wording match the author's goal, whether a no-action close was carried out when the brief records no action goal, and whether the copy manufactures false scarcity, a countdown or action pressure. Record cta findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded brief through voice findings, the author's goal and the language file for the manuscript's language.
- **Exit**: the cta findings are recorded → `deliver-report`.
- **Fail**: no manuscript is in hand → ask the author for it; the goal is not stated → record the missing goal as the finding rather than inventing a call to action.

### `deliver-report`

- **Do**: Aggregate the seven audit nodes' findings into one report delivered to the author, each finding labeled by its owning copy duty and its planning node. Do not edit the manuscript; if the author separately asks for a fix, route them to the matching skill or compose mode in a new request. The audit chain carries no edge into drafting or polishing.
- **Read**: the seven sets of audit findings and the manuscript's identity.
- **Exit**: the report is delivered → `((DONE: report delivered))`.
- **Fail**: any audit node has recorded no finding → return to that node before delivering; no manuscript is in hand → ask the author for it.

## Invariants

| # | Invariant |
|---|---|
| I1 | **Load the contract first** — `lexis-style` is loaded through `run-lexis-style-session` before any copy judgment; when it is missing the run stops at `BLOCKED (load lexis-style)` |
| I2 | **Copy rules have one home** — copy-layer rules, reasons, platform guides and procedures live only in this skill; `lexis-style` rule groups are referenced by name and never restated, and polishing belongs to `lexis-polish` |
| I3 | **Audit is read-only** — every audit node reads the author's manuscript and records its own findings only; no audit node rewrites the manuscript, and the audit chain has no edge into drafting or polishing |
| I4 | **Compose delegates the draft body** — planning writes the working file, drafting is delegated to `writing-fragments` then `writing-beats`, and polishing is delegated to `lexis-polish`; `copy-review` and `review?` gate every pass and have no bypass into polish |
| I5 | **No fabricated persuasion** — no node may invent facts, data, reviews, endorsements, awards, discounts, scarcity or urgency; a missing support becomes a named gap |
| I6 | **No fixed formula** — AIDA, PAS, FAB and 4P are optional common patterns at most, never a mandatory template; the seven copy duties are the judging standard, not a fill-in-the-blank form |
| I7 | **The cta may close without an action** — when the author's goal needs no action, `cta` records no action needed and closes on a memorable point instead of forcing a purchase, click or follow |
| I8 | **Author-named files only** — no file the author did not name is edited, except the working file path derived by the default placement, the author's original manuscript is never overwritten, and a plan change is made only after the author confirms it |
| I9 | **One run and one draft serve one platform** — when the author names multiple platforms, ask once which platform this run serves; only when the author explicitly asks, each other platform gets its own full compose run with its own working file, its own seven planning sections and its own draft path, and each run's `format` node reads its own platform's guide; `format` and `audit-format` read only this run's platform guide; explicit platform constraints in the brief override the guide defaults |
| I10 | **Platform coverage does not block** — an unnamed platform is asked once and remembered; a platform with no guide continues on the general short-copy rules and states clearly that there is no platform-specific guide, without blocking the upstream or inventing platform limits; platform-native mechanisms (hashtags, @ mentions, emoji, link and CTA placement, line breaks) are deliberate formatting, not prose punctuation violations |
| I11 | **No invented text and no research scope creep** — when no manuscript, topic or material is in hand, the run asks the author for it; the skill performs no topic research and does not check citation format |
| I12 | **One working file, one draft file** — compose keeps the copy plan and the material pile in one working markdown file (its path is the author's explicit path or the default `<stem>-working.md` beside the draft file path, told to the author; an existing file is never overwritten without asking whether to continue it or choose another), it is an ordinary project file kept in place after delivery, and the skill runs no git command, writes no ignore entry, and never deletes or moves it unless the author asks, the seven planning nodes write its seven planning sections, `run-writing-fragments-session` appends fragments to that same file, `run-writing-beats-session` uses it as the raw material pile, and the finished copy is written to a separate draft file path named by the author or asked once; candidate versions are produced only when the author explicitly asks, written to the author-named draft file or another path the author names, with no third mode and no file written that the author did not name, except the working file path derived by the default placement; `audit` reads the author-named manuscript only |
| I13 | **Upstream drafting is author-triggered and never bypassed or written for** — when an upstream drafting skill is in the session's callable skill list it is delegated by name, and when it is not the run docks at the drafting node and waits for the author to run it; this skill never drafts fragments or the short copy itself |
| I14 | **The voice decision is recorded and author-confirmed** — the voice tier and reader profile are written into the working file's voice section; an explicit author instruction is recorded as given, an unspecified tier is proposed once and confirmed by the author, an undeterminable tier is asked once; `copy-review` and the audit nodes judge the copy against that record and never re-tier it by ear |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| `lexis-style` is missing | stop with `BLOCKED (load lexis-style)` | the rule contract is the prerequisite and no judgment runs without it | load it with `/lexis:lexis-style` in Claude Code or `/skill:lexis-style` in pi, then rerun |
| an upstream drafting skill (`writing-fragments`, `writing-beats`) is not in the callable skill list — uninstalled, or installed but `disable-model-invocation: true` manual-only | stop at the drafting node and submit the docking line; the callable branch cannot invoke it or leaves no output in the file → stop and report | upstream drafting is a declared prerequisite and is never vendored, bypassed or written in its place | if installed, run `/skill:<name>` in pi or `/mattpocock-skills:<name>` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command |
| `lexis-polish` is missing | stop with `BLOCKED (load lexis-polish)` | polishing is delegated to its own skill and the copy layer does not restate it | load `lexis-polish` with `/lexis:lexis-polish` in Claude Code or `/skill:lexis-polish` in pi, then rerun |
| no manuscript or no material is in hand | ask the author for the manuscript, topic or material instead of inventing text | invented text or sources teaches a made-up case and changes the author's subject | request the missing manuscript or material, then resume the run at the node that needed it |
| `copy-review` finds a gap | return to the planning node that owns the gap, after the author confirms the plan update, and rerun downstream nodes | a gap in the copy layer cannot be repaired by polishing prose | confirm the plan update with the author, route along the matching gap edge, and redo the review gate |
| the author declines to update the plan | stop and report the findings; do not enter `run-lexis-polish-session` | delivering past an open gap or forcing a plan change both override the author's judgment | present the findings with their owning nodes and wait for the author's decision |
| the working file path is unnamed, already exists, or the draft file path is unnamed | when the working file path is unnamed, derive the default `<stem>-working.md` beside the draft file path and tell the author; when the working file path already exists, ask the author once whether to continue that file or choose another; when the draft file path is unnamed, ask the author once for the draft file path | an unnamed edit writes where the author did not ask, and a silent overwrite destroys material | derive the default working file path or record the author's choice, then write only to the chosen file |
| the draft file path is unnamed | ask the author once for the draft file path and remember it | the finished copy must land where the author asked, not in a file the skill picked | record the author's choice, then let `run-writing-beats-session` write that file |
| the author asks for several candidate versions | produce them only when explicitly asked, writing to the author-named draft file or another path the author names, with no third mode and no file the author did not name, except the working file path derived by the default placement | candidate versions and an ad-hoc mode both write where the author did not ask, and a silent extra draft splits the record of which version was chosen | write the requested candidates to the named paths, then let the review gate treat the selected draft as the copy |
| the platform is unspecified | ask the author once and remember the answer | one run and one draft serve one platform, and the platform guide and brief constraints depend on it | record the platform for this run, then continue at `brief` or `audit-brief` |
| the platform has no guide | continue on the general short-copy rules and state clearly in the result that there is no platform-specific guide | an uncovered platform must not block the upstream and platform limits must not be invented | note the missing guide beside the result, and ask the author to confirm any platform limit |
| the author names multiple platforms | ask once which platform this run serves; only when the author explicitly asks, give each other platform its own full compose run with its own working file, its own seven planning sections and its own draft path | one run and one draft serve one platform, so each draft needs its own guide, plan and file | record the platform for this run, finish it, then run compose again for each explicitly requested platform |
| a claim lacks evidence | record a named gap and never fabricate data, reviews, endorsements, awards, discounts, scarcity or urgency | fabricated persuasion changes the author's facts and misleads the reader | ask the author for the support or leave the claim out, keeping the named gap in the plan or report |
| the author's goal needs no action | record no action needed in `cta` and close on a memorable point | forcing a purchase, click or follow call contradicts the author's stated goal | finish the plan with a no-action close, and audit it as part of the cta duty |

## Disciplines

### Load the contract first

- **Applies to**: `run-lexis-style-session`
- **Rule**: Load `lexis-style` through `run-lexis-style-session` before diagnosing or repairing anything; do not judge from memory of the rules.
- **Reason**: `lexis-style` is the one home for the rule text, reasons and sources, so a judgment made before loading it invites a second copy and a drifting rule.
- **Authority**: procedure:self

### Copy rules have one home

- **Applies to**: `brief` · `hook` · `message` · `format` · `proof` · `voice` · `cta` · `audit-brief` · `audit-hook` · `audit-message` · `audit-format` · `audit-proof` · `audit-voice` · `audit-cta`
- **Rule**: Keep the copy-layer rules, reasons, platform guides and procedures in this skill only. Reference the `lexis-style` rule groups by name for sentence and paragraph concerns and the `lexis-polish` session by name for polishing; never restate their rule text or copy the upstream drafting flow.
- **Reason**: One home per rule keeps a copy judgment from drifting against a second copy, and the genre orchestrator stays a thin composition of copy rules, platform guides, upstream drafting and the polishing session.
- **Authority**: procedure:self

### Copy review is a gate

- **Applies to**: `copy-review` · `review?`
- **Rule**: Route every reviewed copy through `copy-review` and `review?` before `run-lexis-polish-session`; send an open gap back to its owning planning node only after the author confirms the plan update, and stop to report when the author declines or the gap cannot be classified.
- **Reason**: Sentence and paragraph polish cannot cover a copy gap, so an ungated pass would deliver smoother copy that still fails its own brief, hook, message, format, proof, voice or cta duty.
- **Authority**: human-gate

### Keep the author's material intact

- **Applies to**: `proof` · `cta` · `run-writing-fragments-session` · `run-writing-beats-session` · `audit-brief` · `audit-hook` · `audit-message` · `audit-format` · `audit-proof` · `audit-voice` · `audit-cta` · `deliver-report`
- **Rule**: Preserve the author's facts, stance, degree of certainty, quotations and existing citations, edit only files the author named, except the working file path derived by the default placement, and never overwrite the author's original manuscript; ask for missing material instead of inventing it.
- **Reason**: The argument layer judges and plans the author's own argument, not a replacement; invented facts or a silent rewrite change what is being claimed.
- **Authority**: procedure:self

### No fabricated persuasion

- **Applies to**: `brief` · `hook` · `message` · `format` · `proof` · `voice` · `cta` · `run-writing-fragments-session` · `run-writing-beats-session` · `copy-review` · `review?` · `audit-brief` · `audit-hook` · `audit-message` · `audit-format` · `audit-proof` · `audit-voice` · `audit-cta` · `deliver-report`
- **Rule**: Never fabricate evidence, endorsements, awards, scarcity or urgency in any planning, drafting, review or audit node; every claim keeps the author's degree of certainty and every unsupported claim becomes a named gap.
- **Reason**: Invented persuasion misrepresents the author's facts to the reader, and a claim that no material supports cannot be repaired later by polishing.
- **Authority**: procedure:self
