---
name: lexis-practical
description: Plan, draft through the named upstream writing sessions, or audit the practical writing layer of official documents, transaction documents and work letters or emails in English or Chinese across situation, reader, material, structure, register and closure, with a gated review before polishing. Runs a hard prerequisite on lexis-style and reads the language file for the document's language; covers practical writing judged by transactional purpose, addressee relationship and authority or responsibility rather than a genre list; excludes argumentative essays, explanatory writing, narrative nonfiction, literary prose, the personal essay, academic papers, short-form copy and fiction; does not do topic or policy research, legal or compliance review, formal issuance procedure or format-compliance determination.
---

# Lexis Practical

## Flow Digraph

```mermaid
flowchart TD
  start[run-lexis-style-session] --> mode{mode?}
  start -->|lexis-style missing| blockedStyle((BLOCKED: load lexis-style))

  subgraph planning[planning]
    situation[situation] --> reader[reader]
    reader --> material[material]
    material --> structure[structure]
    structure --> register[register]
    register --> closure[closure]
  end

  subgraph drafting[drafting]
    fragments[run-writing-fragments-session] --> shapeDraft[run-writing-shape-session]
  end

  subgraph review[review]
    practicalReview[practical-review] --> reviewQ{review?}
  end

  subgraph auditBoundary[audit-boundary]
    auditSituation[audit-situation] --> auditReader[audit-reader]
    auditReader --> auditMaterial[audit-material]
    auditMaterial --> auditStructure[audit-structure]
    auditStructure --> auditRegister[audit-register]
    auditRegister --> auditClosure[audit-closure]
    auditClosure --> deliverReport[deliver-report]
  end

  mode -->|compose| situation
  mode -->|audit| auditSituation
  closure -->|plan complete| fragments
  shapeDraft -->|draft ready| practicalReview
  reviewQ -->|situation gap| situation
  reviewQ -->|reader gap| reader
  reviewQ -->|material gap| material
  reviewQ -->|structure gap| structure
  reviewQ -->|register gap| register
  reviewQ -->|closure gap| closure
  reviewQ -->|pass| polish[run-lexis-polish-session]
  polish -->|lexis-polish missing| blockedPolish((BLOCKED: load lexis-polish))
  polish --> donePractical((DONE: practical document delivered))
  deliverReport -->|report complete| doneReport((DONE: report delivered))
```

## Node Definitions

### `run-lexis-style-session`

- **Do**: Load the `lexis-style` rule contract before any practical document judgment. In Claude Code run `/lexis:lexis-style`; in pi run `/skill:lexis-style`. Read its four rule groups (`paragraphs`, `connectives`, `reference`, `punctuation`) into the current context and refer to them by group name only; do not restate their rule text. Language-specific practical writing conventions, forms of address, register, terms, examples and sources live in [locales/english.md](./locales/english.md) for English and [locales/chinese.md](./locales/chinese.md) for Chinese.
- **Read**: the current context, the author's request, the document's language and any manuscript or material in hand.
- **Exit**: the `lexis-style` rule contract is present in context → `mode?`.
- **Fail**: `lexis-style` is missing or cannot be loaded → `BLOCKED (load lexis-style)`.

### `mode?`

- **Do**: Choose the mode. `compose` applies when the author asks to write a practical document or plan its writing layer; `audit` applies when the author asks to review an existing practical document. Ask the author when the request cannot be determined between the two modes. This layer covers practical writing by the test of a concrete addressee, a clear transactional purpose and binding authority or responsibility: official documents (notices, requests for instructions, reports, inter-office letters, meeting minutes and similar), transaction documents (plans, summaries, applications, proposals and similar) and work letters or emails (including job and business correspondence), in English or Chinese and partitioned by transactional situation rather than by language. Every specific document type enters by transactional purpose, addressee relationship and authority or responsibility rather than an exhaustive genre list. It leaves argumentative essays to `lexis-argument`, explanatory and science-communication writing to `lexis-exposition`, narrative nonfiction to `lexis-narrative`, literary prose and the personal essay to `lexis-literary`, academic papers to `lexis-paper`, short-form copy to `lexis-copy`, and fiction outside every layer. It performs no topic or policy research, no legal or compliance review, no formal issuance procedure and no format-compliance determination, and it works with no domain asset; formal format and issuance procedure appear only as the author's organization-supplied input material. Name that boundary when the request lies outside it.
- **Read**: the author's request and whether an existing document or planning material is in hand.
- **Exit**: `compose` → `situation`; `audit` → `audit-situation`.
- **Fail**: the mode cannot be determined from the request → ask the author which mode they want before continuing.

### `planning`

- **Do**: Bound the practical-document planning stage of compose. The six planning nodes run in order, `situation` → `reader` → `material` → `structure` → `register` → `closure`, each writing its own section of the working file, which serves as both the practical document plan and the material pile. The stage exits only when the closure section is written; a gap found inside one node is recorded as a named gap at that node and never silently carried forward, and the boundary does not itself draft the document. The working file path is the author's explicit path when given; otherwise it is the default `<stem>-working.md` beside the draft path (same directory, draft file name without its `.md` suffix plus `-working.md`, or the draft file name plus `-working.md` when it does not end in `.md`), derived and told to the author without asking separately for the working file path. When the draft path is unnamed, ask the author once for it before deriving; when the working file path already exists, ask the author once whether to continue that file or choose another instead of overwriting it silently. The default placement never picks `/tmp`, a home directory, a system temporary directory or a hidden directory; that ban binds only a location the skill itself chooses, and an author-named draft path anchors the derivation even inside one of those places. One compose run writes one practical document; when the author names multiple documents or transactional topics at once, ask once which single one this run serves, and only when the author separately asks does each other one get its own compose run with its own working file and draft path.
- **Read**: the author's request, the working file path, the document this run serves and the material in hand.
- **Exit**: the working file carries all six planning sections, including the material pile → `run-writing-fragments-session`.
- **Fail**: no transactional situation or material is available → ask the author for it instead of inventing content or choosing a file silently; the draft path is unnamed → ask the author once for the draft path; multiple documents or topics are named → ask once which one this run serves.

### `situation`

- **Do**: Fix the transactional situation, the reason for writing, the purpose, the document type and the constraints — why this document is written, to whom it asks for what, which kind of document fits the transaction and which organizational or occasion limits apply, judged by transactional purpose, addressee relationship and authority or responsibility rather than a genre list. Write the situation into the situation section of the working file, which serves as both the practical document plan and the material pile. Use the author's explicit working file path when given, otherwise derive the default `<stem>-working.md` beside the draft path and tell the author, and when the working file path already exists ask the author whether to continue that file or choose another instead of overwriting it silently. When the author names multiple documents or transactional topics at once, ask once which single one this run serves; only when the author explicitly asks does each other one get its own compose run. Read the language-specific practical writing conventions in [locales/english.md](./locales/english.md) for English or [locales/chinese.md](./locales/chinese.md) for Chinese when calibrating the document type and the transactional context.
- **Read**: the author's request, the material in hand, any existing working file at the working file path (the author's explicit path or the default one), and the language file for the document's language.
- **Exit**: the transactional situation, reason for writing, purpose, document type and constraints are written into the working file's situation section → `reader`.
- **Fail**: no transactional situation or material is in hand → ask the author for it; the working file path collides with an existing file → ask the author once whether to continue that file or choose another; multiple documents or topics are named → ask once which one this run serves.

### `reader`

- **Do**: Fix the addressee or principal recipient, the relationship between sender and recipient, what the reader already knows and what the reader should know, approve, execute or reply after reading. Address the reader the transaction serves rather than an abstract audience, and record any unknown recipient role or relationship as a named gap asking the author. Write the reader decisions into the reader section of the working file, using the language-specific forms of address and reader conventions in the language file. Read the language-specific conventions in [locales/english.md](./locales/english.md) for English or [locales/chinese.md](./locales/chinese.md) for Chinese when address forms and reader expectations follow a language-specific habit.
- **Read**: the working file's situation section, the author's material, and the language file for the document's language.
- **Exit**: the addressee, relationship, prior knowledge and expected action are written into the working file's reader section → `material`.
- **Fail**: the recipient role, relationship or expected action is missing → record a named gap and ask the author instead of inventing a recipient or an action.

### `material`

- **Do**: Gather the facts, grounds, policy or data, authority and responsibility boundary and the missing items: for each matter record which material or authorization it rests on, distinguish fact from request or proposal, and record any missing or unverified item as a named gap asking the author to supply it instead of filling it in. Never fabricate a policy, a legal basis, an institution, a name, a datum, a date, a commitment, a qualification or the addressee's opinion, and never present an unverified ground or a placeholder as real content; mark every placeholder explicitly and never treat it as a confirmed fact. Write the material base into the material section of the working file, using the language-specific practical terms in the language file. Read the language-specific conventions in the language file when policy, data or authority references follow a language-specific habit.
- **Read**: the working file's situation and reader sections, the author's material, and the language file for the document's language.
- **Exit**: the material base drawn from the author's material, together with its named gaps, is written into the working file's material section → `structure`.
- **Fail**: a policy, legal basis, institution, name, datum, date, commitment or qualification is missing or unverified → record a named gap and ask the author to supply it or remove the unsupported content; never invent it and never present a placeholder as a confirmed fact.

### `structure`

- **Do**: Shape the document type's structure, the order of matters, the level of items and the place of attachments by the document type's convention and the transaction's logic. Set no template or fixed format as the single mandatory form, and manufacture no false procedure, hierarchy or attachment link. Write the structure into the structure section of the working file, using the language-specific structural conventions in the language file where item order or section movement follows a language-specific habit.
- **Read**: the working file's situation through material sections, the author's material, and the language file for the document's language.
- **Exit**: the document structure, matter order, item levels and attachment placement shaped from the author's material are written into the working file's structure section → `register`.
- **Fail**: the material carries no matter order the author's purpose can use → ask the author or return to the owning earlier node instead of inventing a procedure or imposing a template.

### `register`

- **Do**: Settle the official, transaction or letter register, the forms of address, courtesy, concision and convention: keep the tone appropriate, accurate and restrained, never replace clarity with flowery wording or bureaucratic padding, and follow the language-specific forms of address and courtesy conventions. Write the register decisions into the register section of the working file, using the language-specific register and address conventions in the language file.
- **Read**: the working file's situation through structure sections, the author's material, and the language file for the document's language.
- **Exit**: the register, address forms, courtesy and concision confirmed by the author are written into the working file's register section → `closure`.
- **Fail**: the register or address form cannot be settled from the author's material → ask the author instead of choosing a register silently or inventing a courtesy formula the author did not supply.

### `closure`

- **Do**: Settle the closing, signature, date, attachments, handling requirements and requested action: state the next action, the time limit or the reply request, and check that the body, signature, attachments and date agree; leave no handling requirement out. Placeholders stay explicitly marked and unconfirmed facts are not restated as confirmed. Write the closure into the closure section of the working file, completing the plan that becomes the material pile, using the language-specific closing conventions in the language file where a closing or signature follows a language-specific habit.
- **Read**: the working file's situation through register sections, the author's material, and the language file for the document's language.
- **Exit**: the closure section is written with its next action, signature, date, attachments and handling requirements and the working file holds the complete plan and material pile → `run-writing-fragments-session`.
- **Fail**: the closure needs a next action, time limit, commitment or qualification the material does not carry → return to the owning earlier node or ask the author instead of inventing it.

### `drafting`

- **Do**: Bound the upstream drafting stage. `run-writing-fragments-session` appends fragments to the same working file, which sits at the author's explicit working file path or, when none is named, at the default `<stem>-working.md` beside the draft path; then `run-writing-shape-session` shapes that file as the raw material pile into the finished practical document written to a separate draft path the author names (ask the author once for the draft path when unnamed). When an upstream drafting skill is not in the session's callable skill list, the owning inner node hands the turn back to the author for a manual run and never silently degrades; the stage exits only when the file at the draft path is written. Candidate versions are produced only when the author explicitly asks, written to the author-named draft file or another path the author names, with no third mode; no file the author did not name is written, except the working file path derived by the default placement, and the author's original manuscript is never overwritten.
- **Read**: the working plan and pile file, the draft path, whether the author asked for candidate versions, and the session's callable skill list.
- **Exit**: the file at the draft path is written from the working pile → `practical-review`; the stage does not advance while an inner node is docked.
- **Fail**: an upstream drafting skill is not callable → the inner node submits its docking line and stops; the callable branch cannot invoke the upstream skill or completes without its output in the file, or the docked author declines to run the upstream skill or runs it without output landing in the file → stop and report, never draft in the inner node's place and never skip; the author refuses to name the draft path → ask once before continuing; the author's original manuscript would be overwritten → ask the author for another path.

### `run-writing-fragments-session`

- **Do**: When the upstream `writing-fragments` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-fragments`, in Claude Code `/mattpocock-skills:writing-fragments` — handing it both the working file path and the draft path, and append fragments to that same working file. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes its fragments into the same working file: name `writing-fragments`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the draft path for the manual run, then give the next step — if installed, run `/skill:writing-fragments` in pi or `/mattpocock-skills:writing-fragments` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the fragments yourself.
- **Read**: the session's callable skill list, the working file path, the draft path, and the author's request.
- **Exit**: fragments are appended to the working file → `run-writing-shape-session`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-fragments` with the working file path and the draft path or completes without fragments written into the working file path → stop and report, never draft the fragments yourself and never skip; the docked author declines to run `writing-fragments` or runs it and nothing lands in the working file path → stop and report, never draft the fragments yourself and never skip.

### `run-writing-shape-session`

- **Do**: When the upstream `writing-shape` skill is in the session's callable skill list, invoke it by name only — in pi `/skill:writing-shape`, in Claude Code `/mattpocock-skills:writing-shape` — handing it both the working file path as the raw material pile and the draft path as the finished target, and writing the finished practical document to the separate draft path. Ask once when the draft path is unnamed and remember it; never overwrite the author's original manuscript. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes the draft into the draft path: name `writing-shape`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the draft path for the manual run, then give the next step — if installed, run `/skill:writing-shape` in pi or `/mattpocock-skills:writing-shape` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the practical document yourself.
- **Read**: the session's callable skill list, the working file path as raw material pile, the draft path and the author's request.
- **Exit**: the draft is written to the draft path → `practical-review`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-shape` with the working file path and the draft path or completes without the draft written into the draft path → stop and report, never draft the practical document yourself and never skip; the docked author declines to run `writing-shape` or runs it and nothing lands in the draft path → stop and report, never draft the practical document yourself and never skip; the draft path is unnamed → ask once before writing; the target is the author's original manuscript → ask for another path instead of overwriting.

### `review`

- **Do**: Bound the post-drafting gate. `practical-review` rechecks the finished document against the six practical duties and the working plan, and `review?` sends every named gap back to its owning planning node while a pass enters `run-lexis-polish-session`. There is no edge that bypasses the gate straight to polish; a failure inside the boundary stops at its own face rather than crossing silently.
- **Read**: the draft file, the working plan and the `practical-review` record.
- **Exit**: a pass routes to `run-lexis-polish-session`; a named gap routes back to its owning planning node.
- **Fail**: the review is incomplete or a gap cannot be classified → stop and ask the author instead of passing the document on.

### `practical-review`

- **Do**: After drafting, recheck the finished practical document against the six practical duties (situation, reader, material, structure, register, closure) and the working plan, and record the review result. Name every gap with the planning node that owns it: a `situation gap`, `reader gap`, `material gap`, `structure gap`, `register gap` or `closure gap`. Record only a pass or named gaps; never rewrite the document body.
- **Read**: the finished draft file, the working plan, and the language file for the document's language.
- **Exit**: a review record with either a pass or named gaps, each carrying its owning planning node → `review?`.
- **Fail**: the draft file or the working plan is unavailable → ask the author for it; a gap is unclassifiable → stop and report it rather than silently passing; never rewrite the body.

### `review?`

- **Do**: Route the review record. On a pass, continue to `run-lexis-polish-session`. On a named gap, return along the labeled edge to its owning planning node — `situation gap` → `situation`, `reader gap` → `reader`, `material gap` → `material`, `structure gap` → `structure`, `register gap` → `register`, `closure gap` → `closure` — after the author confirms the plan update, then re-walk the downstream nodes. Never pass a document with an open gap to polish.
- **Read**: the `practical-review` record and the author's confirmation of any plan update.
- **Exit**: `pass` → `run-lexis-polish-session`; a named gap → its owning planning node.
- **Fail**: a gap is unclassifiable or the author declines to update the plan → stop and report the findings instead of routing or silently passing.

### `run-lexis-polish-session`

- **Do**: After the review gate passes, invoke `lexis-polish` by name only — in Claude Code `/lexis:lexis-polish`, in pi `/skill:lexis-polish` — on the draft file for sentence and paragraph polishing. Do not restate its rules or its procedure, and do not use it to cover a practical-layer gap.
- **Read**: the draft file that passed review and the review record.
- **Exit**: the polishing session completes and the practical document is delivered → `((DONE: practical document delivered))`.
- **Fail**: `lexis-polish` is missing or cannot be loaded → `BLOCKED (load lexis-polish)`.

### `audit-boundary`

- **Do**: Bound the audit stage. One audit run reads one author-named manuscript; when the author names multiple manuscripts or transactional topics at once, ask once which single manuscript this run audits, and only when the author separately asks does each other manuscript get its own audit run. The six read-only audit nodes run in order, `audit-situation` → `audit-reader` → `audit-material` → `audit-structure` → `audit-register` → `audit-closure`, then `deliver-report` aggregates their findings. The stage only reads the author's named manuscript and records findings; it never rewrites the manuscript and never enters the drafting upstream skills or `run-lexis-polish-session` on its own — when the author separately asks, route them to the matching skill or compose mode in a new request. A failure inside the boundary is reported at its own face and never crosses silently.
- **Read**: the author's named manuscript, the document it covers and the findings recorded so far.
- **Exit**: `deliver-report` delivers the report → `((DONE: report delivered))`.
- **Fail**: no manuscript is in hand → ask the author for it; multiple manuscripts are named → ask once which one this run audits; a required audit node has recorded no finding → return to that node before reporting.

### `audit-situation`

- **Do**: Read the author's manuscript and judge only the situation duty: whether the transactional situation, reason for writing, purpose, document type and constraints are clear, whether the document type fits the transaction by transactional purpose, addressee relationship and authority or responsibility, and whether the document promises something other than what it gives. Record situation findings only; do not rewrite the manuscript and do not wander into the other five duties.
- **Read**: the author's manuscript and the language conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md).
- **Exit**: the situation findings are recorded → `audit-reader`.
- **Fail**: no manuscript is in hand → ask the author for the manuscript instead of inventing text.

### `audit-reader`

- **Do**: Read the manuscript and judge only the reader duty: whether the addressee or principal recipient and the sender-recipient relationship are clear, whether the document accounts for what the reader already knows, and whether the reader can tell what to know, approve, execute or reply after reading. Record reader findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded situation findings and the language file for the manuscript's language.
- **Exit**: the reader findings are recorded → `audit-material`.
- **Fail**: no manuscript is in hand → ask the author for it; a reader defect belongs to an earlier duty → record it there and note the link rather than rewriting.

### `audit-material`

- **Do**: Read the manuscript and judge only the material duty: whether the facts, grounds, policy or data, authority and responsibility boundary trace back to the author's material, whether any policy, legal basis, institution, name, datum, date, commitment, qualification or addressee opinion has been invented, whether an unverified ground or a placeholder is presented as real, and whether missing or unverified items are recorded as named gaps. Record material findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded situation and reader findings and the language file for the manuscript's language.
- **Exit**: the material findings are recorded, each unsupported item and unmarked placeholder named → `audit-structure`.
- **Fail**: no manuscript is in hand → ask the author for it; an item cannot be traced to the author's material → record it as the finding and fabricate nothing.

### `audit-structure`

- **Do**: Read the manuscript and judge only the structure duty: whether the document type's structure, matter order, item levels and attachment placement follow the document type's convention and the transaction's logic, whether a fixed template is imposed as the single mandatory form, and whether any false procedure or hierarchy has been manufactured. Record structure findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded situation through material findings, and the language file for the manuscript's language.
- **Exit**: the structure findings are recorded → `audit-register`.
- **Fail**: no manuscript is in hand → ask the author for it; a structure defect belongs to an earlier duty → record it there and note the link rather than rewriting.

### `audit-register`

- **Do**: Read the manuscript and judge only the register duty: whether the official, transaction or letter register, forms of address, courtesy, concision and convention hold consistently, whether flowery wording or bureaucratic padding replaces clarity, and whether the language-specific address and courtesy conventions are followed. Record register findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded situation through structure findings, and the language file for the manuscript's language.
- **Exit**: the register findings are recorded → `audit-closure`.
- **Fail**: no manuscript is in hand → ask the author for it; the register cannot be determined from the text → record it as the finding rather than assuming a register.

### `audit-closure`

- **Do**: Read the manuscript and judge only the closure duty: whether the closing, signature, date, attachments, handling requirements and requested action are complete and consistent with the body, and whether the next action, time limit or reply request is stated. Record closure findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the recorded situation through register findings, and the language file for the manuscript's language.
- **Exit**: the closure findings are recorded → `deliver-report`.
- **Fail**: no manuscript is in hand → ask the author for it; a closure defect belongs to an earlier duty → record it there and note the link rather than rewriting.

### `deliver-report`

- **Do**: Aggregate the six findings from the six audit nodes into one report delivered to the author, each finding labeled by its owning practical duty and its owning planning node. Do not edit the manuscript; if the author separately asks for a fix, route them to the matching skill or compose mode in a new request. The audit chain carries no edge into drafting or polishing.
- **Read**: the six sets of audit findings and the manuscript's identity.
- **Exit**: the report is delivered → `((DONE: report delivered))`.
- **Fail**: any audit node has recorded no finding → return to that node before delivering; no manuscript is in hand → ask the author for the manuscript instead of inventing text.

## Invariants

| # | Invariant |
|---|---|
| I1 | **Load the contract first** — `lexis-style` is loaded through `run-lexis-style-session` before any practical document judgment; when it is missing the run stops at `BLOCKED (load lexis-style)` |
| I2 | **Practical rules have one home** — practical-layer rules, reasons, procedures and orchestration live only in this skill; `lexis-style` rule groups are referenced by name and never restated, the rules of other genre layers are not copied, and polishing belongs to `lexis-polish` |
| I3 | **Audit is read-only** — every audit node reads the author's manuscript and records its own findings only; no audit node rewrites the manuscript, and the audit chain has no edge into drafting or polishing |
| I4 | **Compose delegates the draft body** — planning writes the working file, drafting is delegated to `writing-fragments` then `writing-shape`, and polishing is delegated to `lexis-polish`; `practical-review` and `review?` gate every pass and have no bypass into polish |
| I5 | **No fabricated authority** — no node may invent a policy, a legal basis, an institution, a name, a datum, a date, a commitment, a qualification or the addressee's opinion, and no node may present an unverified ground or a placeholder as real content; every placeholder is explicitly marked and never treated as a confirmed fact; a missing or unverified item becomes a named gap asking the author to supply it or delete the unsupported content, and the author's material may be compressed, reshaped and reordered without changing the facts it carries |
| I6 | **Writing expression only** — the skill is responsible for writing expression and structure only; it does not guarantee policy or legal correctness, gives no compliance advice, performs no topic or policy research, no legal or compliance review, no formal issuance procedure and no format-compliance determination, and executes no issuance or delivery; formal format and issuance procedure enter only as the author's organization-supplied input material |
| I7 | **No fixed formula** — no document template, format or structure is the single mandatory form; the six practical duties are the judging standard, not a fill-in-the-blank form, and no false procedure or hierarchy is manufactured |
| I8 | **Author-named files only** — no file the author did not name is edited, except the working file path derived by the default placement, the author's original manuscript is never overwritten, and a plan change is made only after the author confirms it |
| I9 | **One working file, one draft path** — compose keeps the practical document plan and the material pile in one working markdown file (its path is the author's explicit path or the default `<stem>-working.md` beside the draft path, told to the author; an existing file is never overwritten without asking whether to continue it or choose another), it is an ordinary project file kept in place after delivery, and the skill runs no git command, writes no ignore entry, and never deletes or moves it unless the author asks, the six planning nodes write its six planning sections, `run-writing-fragments-session` appends fragments to that same file, `run-writing-shape-session` uses it as the raw material pile, and the finished document is written to a separate draft path named by the author or asked once; candidate versions are produced only when the author explicitly asks, written to the author-named draft file or another path the author names, with no third mode and no file written that the author did not name, except the working file path derived by the default placement; `audit` reads the author-named manuscript only |
| I10 | **One run serves one document or manuscript** — `audit` audits one author-named manuscript per run and `compose` writes one practical document per run; when the author names multiple documents, manuscripts or transactional topics at once, ask once which one this run serves, and only when the author separately asks does each other one get its own independent run |
| I11 | **No invented text and no scope creep** — when no manuscript, transactional situation or material is in hand, the run asks the author for it; the skill introduces no domain asset, depends on no external workflow engine, vendors or copies no upstream text, and adds no mechanical content gate |
| I12 | **Genre boundary holds** — this layer covers practical writing by transactional purpose, addressee relationship and authority or responsibility; it leaves argumentative essays to `lexis-argument`, explanatory and science-communication writing to `lexis-exposition`, narrative nonfiction to `lexis-narrative`, literary prose and the personal essay to `lexis-literary`, academic papers to `lexis-paper`, short-form copy to `lexis-copy`, and fiction outside every layer |
| I13 | **Upstream drafting is author-triggered and never bypassed or written for** — when an upstream drafting skill is in the session's callable skill list it is delegated by name, and when it is not the run docks at the drafting node and waits for the author to run it; this skill never drafts fragments or the document itself |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| `lexis-style` is missing | stop with `BLOCKED (load lexis-style)` | the rule contract is the prerequisite and no practical document judgment runs without it | load it with `/lexis:lexis-style` in Claude Code or `/skill:lexis-style` in pi, then rerun |
| an upstream drafting skill (`writing-fragments`, `writing-shape`) is not in the callable skill list — uninstalled, or installed but `disable-model-invocation: true` manual-only | stop at the drafting node and submit the docking line; the callable branch cannot invoke it or leaves no output in the file → stop and report | upstream drafting is a declared prerequisite and is never vendored, bypassed or written in its place | if installed, run `/skill:<name>` in pi or `/mattpocock-skills:<name>` in Claude Code and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run the same command |
| `lexis-polish` is missing | stop with `BLOCKED (load lexis-polish)` | polishing is delegated to its own skill and the practical layer does not restate it | load `lexis-polish` with `/lexis:lexis-polish` in Claude Code or `/skill:lexis-polish` in pi, then rerun |
| no manuscript, transactional situation or material is in hand | ask the author for the manuscript, situation or material instead of inventing text | invented text, policy, data or authority packages something the author did not write as the author's own work | request the missing manuscript or material, then resume the run at the node that needed it |
| `practical-review` finds a gap | return to the owning planning node — `situation`, `reader`, `material`, `structure`, `register` or `closure` — after the author confirms the plan update, and re-walk the downstream nodes | a gap in the practical layer cannot be repaired by sentence and paragraph polishing | confirm the plan update with the author, route along the matching gap edge, and redo the review gate |
| the author declines to update the plan or a gap is unclassifiable | stop and report the findings; do not enter `run-lexis-polish-session` and never silently pass | delivering past an open gap or forcing a plan change both override the author's judgment | present the findings with their owning nodes and wait for the author's decision |
| the working file path is unnamed, already exists, or the draft path is unnamed | when the working file path is unnamed, derive the default `<stem>-working.md` beside the draft path and tell the author; when the working file path already exists, ask the author once whether to continue that file or choose another; when the draft path is unnamed, ask the author once for the draft path | an unnamed edit writes where the author did not ask, and a silent overwrite destroys material | derive the default working file path or record the author's choice, then write only to the chosen file |
| the draft path is unnamed | ask the author once for the draft path and remember it | the finished document must land where the author asked, not in a file the skill picked | record the author's choice, then let `run-writing-shape-session` write that file |
| a policy, legal basis, institution, name, datum, date, commitment, qualification or addressee opinion is missing or unverified | record a named gap and ask the author to supply it or remove the unsupported content; never invent it and never present an unverified ground or placeholder as real | a practical document binds the author's organization and its addressee, so an invented or unverified ground misrepresents the record | keep the named gap in the plan or report, and write only what the author supplied |
| a placeholder is mistaken for a confirmed fact | mark the placeholder explicitly and ask the author to confirm the content; never present it as real | an unmarked placeholder or an unconfirmed fact travels as real authority and commitment | label the placeholder in the document and record the named gap until the author confirms it |
| the author asks for several candidate versions | produce them only when explicitly asked, writing to the author-named draft file or another path the author names, with no third mode and no file the author did not name, except the working file path derived by the default placement | candidate versions and an ad-hoc mode both write where the author did not ask, and a silent extra file splits the record of which version was chosen | write the requested candidates to the named paths, then let the review gate treat the selected draft as the document |
| the author names multiple documents or transactional topics | ask once which single document or topic this run serves; only when the author explicitly asks, give each other one its own independent run | one audit run reads one manuscript and one compose run writes one practical document, so each needs its own plan and file | record which one this run serves, finish it, then run again for each explicitly requested one |

## Disciplines

### Load the contract first

- **Applies to**: `run-lexis-style-session`
- **Rule**: Load `lexis-style` through `run-lexis-style-session` before diagnosing or repairing anything; do not judge from memory of the rules.
- **Reason**: `lexis-style` is the one home for the rule text, reasons and sources, so a judgment made before loading it invites a second copy and a drifting rule.
- **Authority**: procedure:self

### Practical rules have one home

- **Applies to**: `situation` · `reader` · `material` · `structure` · `register` · `closure` · `audit-situation` · `audit-reader` · `audit-material` · `audit-structure` · `audit-register` · `audit-closure`
- **Rule**: Keep the practical-layer rules, reasons, procedure guidance and orchestration in this skill only. Reference the `lexis-style` rule groups by name for sentence and paragraph concerns and the `lexis-polish` session by name for polishing; never restate their rule text, copy the rules of another genre layer or copy the upstream drafting flow.
- **Reason**: One home per rule keeps a practical document judgment from drifting against a second copy, and the genre orchestrator stays a thin composition of practical rules, upstream drafting and the polishing session.
- **Authority**: procedure:self

### Practical review is a gate

- **Applies to**: `practical-review` · `review?`
- **Rule**: Route every drafted practical document through `practical-review` and `review?` before `run-lexis-polish-session`; send an open gap back to its owning planning node only after the author confirms the plan update, and stop to report when the author declines or the gap cannot be classified.
- **Reason**: Sentence and paragraph polish cannot cover a gap in the practical layer, so an ungated pass would deliver a smoother document that still fails its own situation, reader, material, structure, register or closure duty.
- **Authority**: human-gate

### Keep the author's material intact

- **Applies to**: `situation` · `reader` · `material` · `structure` · `register` · `closure` · `run-writing-fragments-session` · `run-writing-shape-session` · `practical-review` · `review?` · `audit-situation` · `audit-reader` · `audit-material` · `audit-structure` · `audit-register` · `audit-closure` · `deliver-report`
- **Rule**: Preserve the author's facts, stance, degree of certainty, quotations and existing citations, edit only files the author named, except the working file path derived by the default placement, and never overwrite the author's original manuscript; ask for missing material instead of inventing it.
- **Reason**: The argument layer judges and plans the author's own argument, not a replacement; invented facts or a silent rewrite change what is being claimed.
- **Authority**: procedure:self

### No fabricated authority

- **Applies to**: `situation` · `reader` · `material` · `structure` · `register` · `closure` · `run-writing-fragments-session` · `run-writing-shape-session` · `practical-review` · `review?` · `audit-situation` · `audit-reader` · `audit-material` · `audit-structure` · `audit-register` · `audit-closure` · `deliver-report`
- **Rule**: Never fabricate a policy, a legal basis, an institution, a name, a datum, a date, a commitment, a qualification or the addressee's opinion in any planning, drafting, review or audit node; never present an unverified ground or a placeholder as real content; mark every placeholder explicitly; a missing or unverified item becomes a named gap asking the author to supply it or delete the unsupported content.
- **Reason**: A practical document ties the author's organization to a concrete addressee and transaction, so an invented or unverified authority misrepresents the record and cannot be repaired later by polishing.
- **Authority**: procedure:self
