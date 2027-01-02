---
name: lexis-exposition
description: Plan, draft through the named upstream writing sessions, or audit the explanation layer of explanatory writing (popular science, cultural interpretation, knowledge longform) in English or Chinese across focus, grounding, structure, evidence, terminology, register and closure, with a gated review before polishing. Explains concepts, classification, process, history and cultural context, and mechanism, and allows examples, narrative and closing commentary; excludes the argument layer, academic citation format, short social copy and literary prose. Runs a hard prerequisite on `lexis-style`.
---

# Lexis Exposition

## Flow Digraph

```mermaid
flowchart TD
  start[run-lexis-style-session] --> mode{mode?}
  start -->|lexis-style missing| blockedStyle((BLOCKED: load lexis-style))

  subgraph planning[planning]
    focus[focus] --> grounding[grounding]
    grounding --> structure[structure]
    structure --> evidence[evidence]
    evidence --> terminology[terminology]
    terminology --> register[register]
    register --> closure[closure]
  end

  subgraph drafting[drafting]
    fragments[run-writing-fragments-session] --> shape[run-writing-shape-session]
  end

  subgraph review[review]
    expositionReview[exposition-review] --> reviewQ{review?}
  end

  subgraph auditBoundary[audit-boundary]
    auditFocus[audit-focus] --> auditGrounding[audit-grounding]
    auditGrounding --> auditStructure[audit-structure]
    auditStructure --> auditEvidence[audit-evidence]
    auditEvidence --> auditTerminology[audit-terminology]
    auditTerminology --> auditRegister[audit-register]
    auditRegister --> auditClosure[audit-closure]
    auditClosure --> deliverReport[deliver-report]
  end

  mode -->|compose| focus
  mode -->|audit| auditFocus
  closure -->|plan complete| fragments
  shape -->|draft ready| expositionReview
  reviewQ -->|focus gap| focus
  reviewQ -->|grounding gap| grounding
  reviewQ -->|structure gap| structure
  reviewQ -->|evidence gap| evidence
  reviewQ -->|terminology gap| terminology
  reviewQ -->|register gap| register
  reviewQ -->|closure gap| closure
  reviewQ -->|pass| polish[run-lexis-polish-session]
  polish -->|lexis-polish missing| blockedPolish((BLOCKED: load lexis-polish))
  polish --> doneEssay((DONE: essay delivered))
  deliverReport -->|report complete| doneReport((DONE: report delivered))
```

## Node Definitions

### `run-lexis-style-session`

- **Do**: Load the `lexis-style` rule contract before any explanation judgment. Run the `lexis-style` skill by name. Read its four rule groups (`paragraphs`, `connectives`, `reference`, `punctuation`) into the current context and refer to them by group name only; do not restate their rule text. Language-specific explanatory conventions, terms, examples and sources for the piece's language live in [locales/english.md](./locales/english.md) for English and [locales/chinese.md](./locales/chinese.md) for Chinese.
- **Read**: the current context, the author's request, the piece's language and any manuscript or material in hand.
- **Exit**: the `lexis-style` rule contract is present in context → `mode?`.
- **Fail**: `lexis-style` is missing or cannot be loaded → `BLOCKED (load lexis-style)`.

### `mode?`

- **Do**: Choose the mode. `compose` applies when the author asks to write an explanation piece or plan its explanation layer; `audit` applies when the author asks to review the explanation layer of an existing manuscript. Ask the author when the request cannot decide the mode. This genre covers explanatory writing, popular science, cultural interpretation and knowledge longform, explains concepts, classification, process, history and cultural context, and mechanism, allows examples, narrative and closing commentary, and excludes the argument layer, academic citation format, short social copy and literary prose; name that boundary when the request lies outside it.
- **Read**: the author's request and whether an existing manuscript or planning material is in hand.
- **Exit**: `compose` → `focus`; `audit` → `audit-focus`.
- **Fail**: the mode cannot be determined from the request → ask the author which mode they want before continuing.

### `planning`

- **Do**: Bound the explanation-planning stage of compose. The seven planning nodes run in order, `focus` → `grounding` → `structure` → `evidence` → `terminology` → `register` → `closure`, each writing its own section of the working file, which serves as both explanation plan and material pile. The stage exits only when the closure section is written without introducing a new concept; a gap found inside one node is fixed at that node and never silently carried forward, and the boundary does not itself draft prose. The working file path is the author's explicit path when given; otherwise it is the default `<stem>-working.md` beside the essay file path (same directory, essay file name without its `.md` suffix plus `-working.md`, or the essay file name plus `-working.md` when it does not end in `.md`), derived and told to the author without asking separately for the working file path. When the essay file path is unnamed, ask the author once for it before deriving; when the working file path already exists, ask the author once whether to continue that file or choose another instead of overwriting it silently. The default placement never picks `/tmp`, a home directory, a system temporary directory or a hidden directory; that ban binds only a location the skill itself chooses, and an author-named essay file path anchors the derivation even inside one of those places.
- **Read**: the author's request, the working file path and the material in hand.
- **Exit**: the working file carries all seven planning sections, including the material pile → `run-writing-fragments-session`.
- **Fail**: no topic or material is available → ask the author for it instead of inventing content or choosing a file silently; the essay file path is unnamed → ask the author once for the essay file path.

### `focus`

- **Do**: Fix the explanation object, its scope and what the reader should take away after reading; separate the topic from the concept or mechanism to be explained, and refuse scope creep beyond the piece's purpose. Write the focus into the focus section of the working file; use the author's explicit working file path when given, otherwise derive the default `<stem>-working.md` beside the essay file path and tell the author, and when the working file path already exists ask the author whether to continue that file or choose another instead of overwriting it silently. Read the language-specific explanatory conventions in [locales/english.md](./locales/english.md) for English or [locales/chinese.md](./locales/chinese.md) for Chinese when calibrating the object and the reader takeaway.
- **Read**: the author's request, topic and material, any existing working file at the working file path (the author's explicit path or the default one), and the language file for the piece's language.
- **Exit**: the explanation object, scope and reader takeaway written into the working file's focus section → `grounding`.
- **Fail**: no topic or material is in hand → ask the author for it; the working file path collides with an existing file → ask the author once whether to continue that file or choose another.

### `grounding`

- **Do**: Establish the reader's starting point and the prerequisite concepts the piece assumes; ground every term and concept before its first use so no explanation rests on an unstated idea. Write the grounding notes into the grounding section of the working file. Apply `material name`: list the task material's names (stimulus types, task names) and any dominant term coined in the working file into the grounding list, so a material name is introduced before it is used. Read the language-specific conventions in the piece's language file when the order of prerequisites follows a language-specific habit.
- **Read**: the working file's focus section, the author's material, and the language file for the piece's language.
- **Exit**: the reader's starting point, prerequisite concepts and the `material name` list are written into the working file's grounding section → `structure`.
- **Fail**: the reader's starting point or a prerequisite concept cannot be identified → ask the author or narrow the scope; never assume knowledge the piece has not established.

### `structure`

- **Do**: Choose the organizing logic the subject calls for, such as definition, components, classification, process, cause and effect, comparison or chronology, and arrange the section order and emphasis accordingly. Write the structure as an outline into the structure section of the working file, never as prose paragraphs and never as a one-to-one copy of the material's order. Read the language-specific explanatory conventions in the piece's language file when the order follows a language-specific habit.
- **Read**: the working file's focus and grounding sections, the author's material, and the language file for the piece's language.
- **Exit**: an ordered explanation outline carrying the chosen organizing logic is written into the working file's structure section → `evidence`.
- **Fail**: the material cannot support the chosen organizing logic → return to `focus` or `grounding` and resolve the object or prerequisites first.

### `evidence`

- **Do**: Supply facts, examples, mechanisms and sources for every point in the outline and check their accuracy; distinguish fact, inference and uncertainty, and never fabricate data, quotations, examples or sources. Record evidence notes and source references into the evidence section of the working file. Apply three claims checks. `comparison closure`: every comparison of a condition names the reference condition and the other side compared; the direction, statistic and significance of a paired comparison sit in the same sentence or the sentence right after, and a non-significant contrast is never omitted. `unit and referent`: keep a percentage change apart from a percentage-point difference, name both compared values behind every difference, and check the source's rounding. `quotation attribution`: hold every quoted passage to the `punctuation` rule group of `lexis-style`, which carries the quotation rule, instead of restating that rule here. Do not perform topic research or check citation format; ask the author for a missing fact or source instead of supplying it. Calibrate against the data-claim conventions, terminology and minimal neutral examples in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md) for the piece's language.
- **Read**: the working file's outline, the author's material and existing sources, and the language file for the piece's language.
- **Exit**: every outline point carries an evidence note with the `comparison closure`, `unit and referent` and `quotation attribution` checks recorded, or a named gap, written into the working file → `terminology`.
- **Fail**: no fact, example or source is in hand for a point → ask the author for it and never invent support.

### `terminology`

- **Do**: Define each key term at first use, keep one term for one thing, and use as few unexplained terms as possible; never replace a concrete word already given with a fresh metaphor. Record term decisions into the terminology section of the working file. Apply two claims checks. `condition-label cross-reference`: keep a table from the source label to the working-language name to the operational definition, one term for one thing throughout and the definition at first use; when the source gives no operational definition, mark that gap in the table and ask the author for it instead of inventing one, and when a modifier is absent from the source, mark it as this piece's working name and never write it as the source's word. `statistic expansion`: expand a statistical claim into readable form — independent variable → mediator → dependent variable, the indirect effect and whether its confidence interval includes 0 — keep the caution the source itself marks such as an exploratory analysis or full mediation, and never promote an exploratory finding to a settled causal claim. Mark a coined term in the working file's terminology section as this piece's name rather than the source's term, keep the body sentence to a negative constraint that the naming is not attributed to the source, and require no fixed literal phrase. Use the term tables and minimal neutral examples in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md) for the piece's language.
- **Read**: the working file's focus through evidence sections, the author's material, and the language file for the piece's language.
- **Exit**: the `condition-label cross-reference` table, the coined-term marking and `statistic expansion` are recorded in the working file's terminology section → `register`.
- **Fail**: a key term cannot be defined from the author's material → ask the author or return to `grounding`; never invent a definition.

### `register`

- **Do**: Settle the explanation's register tier before closure by asking the three tenor questions: who the reader is and how much background they already have; how distant or close the author's relation to that reader is; and whether the piece is kept for reference, read for the first time or passed on. Fix the tier and the reader profile those answers imply, then write the reader profile, the chosen tier and the author's confirmation into the register section of the working file. An explicit register instruction from the author, whether in the working file, the request or the conversation, is recorded as given and never overridden or rewritten. When the author has not indicated one, propose the tier the register conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md) suggest for this genre and confirm that proposal once with the author before recording it. When neither the material nor the request can settle a tier, ask the author once and never choose a tier silently; when the author says "you decide", record the proposed tier and mark it as a proposal. Judge no specific word and keep no word list: tier names are judgment questions in the language file.
- **Read**: the working file's focus through terminology sections, the author's material and request, and the register conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md) for the piece's language.
- **Exit**: the reader profile, the chosen tier and the author's confirmation are written into the working file's register section → `closure`.
- **Fail**: no tier can be settled from the material and request and the author does not answer or refuses to give one → stop and report instead of choosing a tier silently.

### `closure`

- **Do**: Close the explanation back to its object and the reader's takeaway, stating the mechanism's significance or its practical implications; introduce no new concept and no new evidence. When the ending needs either, name that need for the owning earlier node instead. Write the closure into the closure section of the working file, completing the plan that becomes the material pile.
- **Read**: the working file's focus, grounding, structure, evidence, terminology and register sections, and the language file for the piece's language.
- **Exit**: the closure section is written without a new concept and the working file holds the complete plan and material pile → `run-writing-fragments-session`.
- **Fail**: the closure requires a new concept or evidence → return to the owning earlier node instead of smuggling it into the ending.

### `drafting`

- **Do**: Bound the upstream drafting stage. `run-writing-fragments-session` appends fragments to the same working file, which sits at the author's explicit working file path or, when none is named, at the default `<stem>-working.md` beside the essay file path; then `run-writing-shape-session` shapes that file as the raw material pile into the finished explanation written to a separate essay file path the author names (ask the author once for the essay file path when unnamed). When an upstream drafting skill is not in the session's callable skill list, the owning inner node hands the turn back to the author for a manual run and never silently degrades; the stage exits only when the file at the essay file path is written.
- **Read**: the working plan and pile file, the essay file path, and the session's callable skill list.
- **Exit**: the file at the essay file path is written from the working pile → `exposition-review`; the stage does not advance while an inner node is docked.
- **Fail**: an upstream drafting skill is not callable → the inner node submits its docking line and stops; the callable branch cannot invoke the upstream skill or completes without its output in the file, or the docked author declines to run the upstream skill or runs it without output landing in the file → stop and report, never draft in the inner node's place and never skip; the author refuses to name the essay file path → ask once before continuing.

### `run-writing-fragments-session`

- **Do**: When the upstream `writing-fragments` skill is in the session's callable skill list, invoke the `writing-fragments` skill by name — handing it both the working file path and the essay file path, and append fragments to that same working file. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes its fragments into the same working file: name `writing-fragments`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the essay file path for the manual run, then give the next step — if installed, run the `writing-fragments` skill by name in the harness that owns it and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run that skill by name. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the fragments yourself.
- **Read**: the session's callable skill list, the working file path, the essay file path, and the author's request.
- **Exit**: fragments are appended to the working file → `run-writing-shape-session`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-fragments` with the working file path and the essay file path or completes without fragments written into the working file path → stop and report, never draft the fragments yourself and never skip; the docked author declines to run `writing-fragments` or runs it and nothing lands in the working file path → stop and report, never draft the fragments yourself and never skip.

### `run-writing-shape-session`

- **Do**: When the upstream `writing-shape` skill is in the session's callable skill list, invoke the `writing-shape` skill by name — handing it both the working file path as the raw material pile and the essay file path as the finished target, and writing the finished explanation to the separate essay file path. Ask once when the essay file path is unnamed and remember it; never overwrite the author's original manuscript. When it is not in the callable skill list, submit one docking line and stop at this node until the author runs it and the upstream writes the draft into the essay file path: name `writing-shape`, state that it is not in this session's callable skill list and may be uninstalled or installed but manual-only (`disable-model-invocation: true`), give the working file path and the essay file path for the manual run, then give the next step — if installed, run the `writing-shape` skill by name in the harness that owns it and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run that skill by name. The docking line never claims which install state holds, does not probe the filesystem or package directories, and writes no install layout. Do not copy, inline or restate the upstream flow, and never draft the explanation yourself.
- **Read**: the session's callable skill list, the working file path as raw material pile, the essay file path and the author's request.
- **Exit**: the draft is written to the essay file path → `exposition-review`; the dock does not advance until the author has run the upstream and its output is written into the file.
- **Fail**: the callable branch cannot invoke `writing-shape` with the working file path and the essay file path or completes without the draft written into the essay file path → stop and report, never draft the explanation yourself and never skip; the docked author declines to run `writing-shape` or runs it and nothing lands in the essay file path → stop and report, never draft the explanation yourself and never skip; the essay file path is unnamed → ask once before writing.

### `review`

- **Do**: Bound the post-drafting gate. `exposition-review` rechecks the finished piece against the seven explanation duties and the working plan, and `review?` sends every gap back to its owning planning node while a pass enters `run-lexis-polish-session`. There is no edge that bypasses the gate straight to polish; a failure inside the boundary stops at its own face rather than crossing silently.
- **Read**: the essay file, the working plan and the `exposition-review` record.
- **Exit**: a pass routes to `run-lexis-polish-session`; a named gap routes back to its owning planning node.
- **Fail**: the review is incomplete or a gap cannot be classified → stop and ask the author instead of passing the piece on.

### `exposition-review`

- **Do**: After drafting, recheck the finished piece against the seven explanation duties (focus, grounding, structure, evidence, terminology, register, closure) and the working plan, and record the review result. Recheck the piece's register against the register decision and reader profile recorded in the working file. Name every gap with the planning node that owns it: a focus gap, grounding gap, structure gap, evidence gap, terminology gap, register gap or closure gap. Record the data-claim checks as a five-row template, each row naming the check, its owning duty, its closure status (`open` / `closed` / `n/a`) and its gap word (`terminology gap` · `evidence gap` · `grounding gap`), where `n/a` means the manuscript has no instance of that check: row 1 `condition-label cross-reference` on `terminology` · `terminology gap`; row 2 `comparison closure` on `evidence` · `evidence gap`; row 3 `unit and referent` on `evidence` · `evidence gap`; row 4 carries two cells, each with its own closure status — `statistic expansion` on `terminology` · `terminology gap` and `material name` on `grounding` · `grounding gap`; row 5 `quotation attribution` on `evidence` · `evidence gap`. Do not rewrite the piece body.
- **Read**: the finished essay file, the working plan, and the language file for the piece's language.
- **Exit**: a review record with either a pass or named gaps, each carrying its owning planning node → `review?`.
- **Fail**: the essay file or the working plan is unavailable → ask the author for it; a gap fits none of the seven duties → stop and report it rather than silently passing.

### `review?`

- **Do**: Route the review record. On a pass, continue to `run-lexis-polish-session`. Rule on the five-row template cell by cell: any cell still `open` blocks a pass and returns along that cell's gap edge to its owning node — `terminology gap` → `terminology` for `condition-label cross-reference` and `statistic expansion`, `evidence gap` → `evidence` for `comparison closure`, `unit and referent` and `quotation attribution`, `grounding gap` → `grounding` for `material name`; when both cells of the two-cell row are `open`, take both edges; a cell marked `n/a` does not block a pass. On a named gap, return along the labeled edge to its owning planning node — `focus gap` → `focus`, `grounding gap` → `grounding`, `structure gap` → `structure`, `evidence gap` → `evidence`, `terminology gap` → `terminology`, `register gap` → `register`, `closure gap` → `closure` — after the author confirms the plan update, then rerun the downstream nodes. Never pass a piece with an open gap to polish.
- **Read**: the `exposition-review` record and the author's confirmation of any plan update.
- **Exit**: `pass` → `run-lexis-polish-session`; a named gap → its owning planning node.
- **Fail**: a gap cannot be classified or the author declines to update the plan → stop and report the findings instead of routing or silently passing.

### `run-lexis-polish-session`

- **Do**: After the review gate passes, invoke the `lexis-polish` skill by name — on the essay file for sentence and paragraph polishing. Do not restate its rules or its procedure, and do not use it to cover an explanation gap.
- **Read**: the essay file that passed review and the review record.
- **Exit**: the polishing session completes and the essay is delivered → `((DONE: essay delivered))`.
- **Fail**: `lexis-polish` is missing or cannot be loaded → `BLOCKED (load lexis-polish)`.

### `audit-boundary`

- **Do**: Bound the audit stage. The seven read-only audit nodes run in order, `audit-focus` → `audit-grounding` → `audit-structure` → `audit-evidence` → `audit-terminology` → `audit-register` → `audit-closure`, then `deliver-report` aggregates their findings. The stage only reads the author's named manuscript and records findings; it never rewrites the manuscript and never enters the drafting upstream skills or `run-lexis-polish-session` on its own. A failure inside the boundary is reported at its own face and never crosses silently.
- **Read**: the author's named manuscript and the findings recorded so far.
- **Exit**: `deliver-report` delivers the report → `((DONE: report delivered))`.
- **Fail**: no manuscript is in hand → ask the author for it; a required audit node has recorded no finding → return to that node before reporting.

### `audit-focus`

- **Do**: Read the author's manuscript and judge only the focus duty: whether the explanation object, scope and reader takeaway are clear, and whether a mechanism has been replaced by a mere topic label. Record focus findings only; do not rewrite the manuscript and do not wander into the other six duties.
- **Read**: the author's manuscript and the language conventions in [locales/english.md](./locales/english.md) or [locales/chinese.md](./locales/chinese.md).
- **Exit**: the focus findings are recorded → `audit-grounding`.
- **Fail**: no manuscript is in hand → ask the author for the manuscript instead of inventing text.

### `audit-grounding`

- **Do**: Read the manuscript and judge only the grounding duty: whether the reader's starting point is addressed and whether every prerequisite concept and term is grounded before first use, and whether every task material name and coined dominant term is listed in the grounding list (`material name`). Record grounding findings only; do not rewrite the manuscript.
- **Read**: the manuscript and the recorded focus findings.
- **Exit**: the grounding findings are recorded → `audit-structure`.
- **Fail**: no manuscript is in hand → ask the author for it; a prerequisite concept cannot be identified in the text → record the missing grounding as the finding rather than assuming it.

### `audit-structure`

- **Do**: Read the manuscript and judge only the structure duty: whether the organizing logic (definition, components, classification, process, cause and effect, comparison or chronology) fits the subject, whether section order and emphasis carry it, and whether the draft merely copies the material's order. Record structure findings only; do not rewrite the manuscript.
- **Read**: the manuscript and the recorded focus and grounding findings.
- **Exit**: the structure findings are recorded → `audit-evidence`.
- **Fail**: no manuscript is in hand → ask the author for it; the organizing logic cannot be followed → ask the author rather than assuming an outline.

### `audit-evidence`

- **Do**: Read the manuscript and judge only the evidence duty: whether facts, examples, mechanisms and sources support each point, whether fact, inference and uncertainty are distinguished, and whether any data, quotation, example or source is missing. Apply the same three claims checks as the compose face: `comparison closure` (the reference condition named, direction, statistic and significance together, no omitted non-significant contrast), `unit and referent` (percentage change apart from percentage-point difference, both compared values named, the source's rounding checked) and `quotation attribution` (hold the manuscript's quotations to the `punctuation` rule group of `lexis-style`, which carries the quotation rule). Record evidence findings only; do not check citation format, do not rewrite, and never invent evidence or sources.
- **Read**: the manuscript and the language file for the manuscript's language.
- **Exit**: the evidence findings are recorded → `audit-terminology`.
- **Fail**: no manuscript or no visible evidence is in hand → ask the author for it and fabricate nothing.

### `audit-terminology`

- **Do**: Read the manuscript and judge only the terminology duty: whether each key term is defined at first use, whether one term holds one thing, whether unexplained terms crowd the text, and whether a fresh metaphor replaces an already-given concrete word. Apply the same two claims checks as the compose face: `condition-label cross-reference` (source label to working name to operational definition, a missing source definition marked rather than invented, a modifier absent from the source marked as the piece's working name) and `statistic expansion` (the claim expanded into readable form with its confidence interval read, the source's own caution kept, an exploratory finding not promoted to a settled causal claim, a coined term marked as the piece's name under a negative non-attribution constraint). Record terminology findings only; do not rewrite the manuscript.
- **Read**: the manuscript, the term tables in the manuscript's language file, and all prior audit findings.
- **Exit**: the terminology findings are recorded → `audit-register`.
- **Fail**: no manuscript is in hand → ask the author for it; a term's meaning cannot be determined from the manuscript → record the undefined term as the finding instead of inventing a definition.

### `audit-register`

- **Do**: Read the manuscript and judge only the register duty: whether the manuscript's register matches the register decision and the reader profile recorded in the working file's register section, and whether the piece holds one tier throughout rather than shifting without a bridge. Take that recorded register section as the only basis for the judgment; record register findings only, do not rewrite the manuscript, and never re-tier the piece by ear. When the working file has no register section, record that absence as the register gap rather than filling the tier in for the author.
- **Read**: the manuscript and the register section of the working file. When the working file carries no register section, record the missing section as the gap.
- **Exit**: the register findings are recorded → `audit-closure`.
- **Fail**: no manuscript is in hand → ask the author for the manuscript; the working file's register section is missing → record the missing register section as the gap instead of inventing a tier.

### `audit-closure`

- **Do**: Read the manuscript and judge only the closure duty: whether the ending returns to the explanation object and reader takeaway, states significance or practical implications, and introduces no new concept or evidence. Record closure findings only; do not rewrite the manuscript.
- **Read**: the manuscript and all prior audit findings.
- **Exit**: the closure findings are recorded → `deliver-report`.
- **Fail**: no manuscript is in hand → ask the author for it; a closure defect belongs to an earlier duty → record it there and note the link rather than rewriting.

### `deliver-report`

- **Do**: Aggregate the seven audit nodes' findings into one report delivered to the author, each finding labeled by its owning explanation duty. Do not edit the manuscript; if the author separately asks for a fix, route them to the matching skill or compose mode in a new request. The audit chain carries no edge into drafting or polishing.
- **Read**: the seven sets of audit findings and the manuscript's identity.
- **Exit**: the report is delivered → `((DONE: report delivered))`.
- **Fail**: any audit node has recorded no finding → return to that node before delivering; no manuscript is in hand → ask the author for it.

## Disciplines

### Load the contract first

- **Applies to**: `run-lexis-style-session`
- **Rule**: Load `lexis-style` through `run-lexis-style-session` before diagnosing or repairing anything; do not judge from memory of the rules.
- **Reason**: `lexis-style` is the one home for the rule text, reasons and sources, so a judgment made before loading it invites a second copy and a drifting rule.
- **Authority**: procedure:self

### Explanation rules have one home

- **Applies to**: `focus` · `grounding` · `structure` · `evidence` · `terminology` · `register` · `closure` · `audit-focus` · `audit-grounding` · `audit-structure` · `audit-evidence` · `audit-terminology` · `audit-register` · `audit-closure`
- **Rule**: Keep the exposition-layer rules, reasons, explanation-method guidance and procedures in this skill only. Reference the `lexis-style` rule groups by name for sentence and paragraph concerns and the `lexis-polish` session by name for polishing; never restate their rule text or copy the upstream drafting flow.
- **Reason**: One home per rule keeps an explanation judgment from drifting against a second copy, and the genre orchestrator stays a thin composition of explanation rules, upstream drafting and the polishing session.
- **Authority**: procedure:self

### Explanation review is a gate

- **Applies to**: `exposition-review` · `review?`
- **Rule**: Route every reviewed piece through `exposition-review` and `review?` before `run-lexis-polish-session`; send an open gap back to its owning planning node only after the author confirms the plan update, and stop to report when the author declines or the gap cannot be classified.
- **Reason**: Sentence and paragraph polish cannot cover an explanation gap, so an ungated pass would deliver a smoother piece that still fails its own explanation duty.
- **Authority**: human-gate

### Keep the author's material intact

- **Applies to**: `evidence` · `terminology` · `run-writing-fragments-session` · `run-writing-shape-session` · `audit-focus` · `audit-grounding` · `audit-structure` · `audit-evidence` · `audit-terminology` · `audit-register` · `audit-closure` · `deliver-report`
- **Rule**: Preserve the author's facts, stance, degree of certainty and existing citations, and keep source fidelity: a source label, comparison, unit and quotation land in the piece as the source gives them, while any modifier or naming the source lacks is marked as the piece's own. Edit only files the author named, except the working file path derived by the default placement, and never overwrite the author's original manuscript; ask for missing material instead of inventing it.
- **Reason**: The argument layer judges and plans the author's own argument, not a replacement; invented facts or a silent rewrite change what is being claimed.
- **Authority**: procedure:self

## Invariants

| # | Invariant |
|---|---|
| I1 | **Load the contract first** — `lexis-style` is loaded through `run-lexis-style-session` before any explanation judgment; when it is missing the run stops at `BLOCKED (load lexis-style)` |
| I2 | **Explanation rules have one home** — exposition-layer rules, explanation-method guidance and procedures live only in this skill; `lexis-style` rule groups are referenced by name and never restated, and polishing belongs to `lexis-polish` |
| I3 | **Audit is read-only** — every audit node reads the author's manuscript and records its own findings only; no audit node rewrites the manuscript, and the audit chain has no edge into drafting or polishing |
| I4 | **Compose does not rewrite the body** — planning writes the working file, drafting is delegated to `writing-fragments` then `writing-shape`, and polishing is delegated to `lexis-polish`; `review?` has no bypass into polish |
| I5 | **No topic research or citation formatting** — the skill performs no topic research and does not check citation format; it never invents facts, examples, quotations or sources |
| I6 | **Author-named files only** — no file the author did not name is edited, except the working file path derived by the default placement, the original manuscript is never overwritten, and a plan change is made only after the author confirms it |
| I7 | **No invented text** — when no manuscript, topic or material is in hand, the run asks the author for it |
| I8 | **One working file, one final essay file** — compose keeps the explanation plan and the material pile in one working markdown file (its path is the author's explicit path or the default `<stem>-working.md` beside the essay file path, told to the author; an existing file is never overwritten without asking whether to continue it or choose another), it is an ordinary project file kept in place after delivery, and the skill runs no git command, writes no ignore entry, and never deletes or moves it unless the author asks, the seven planning nodes write its seven planning sections, `run-writing-fragments-session` appends fragments to that same file, `run-writing-shape-session` uses it as the raw material pile, and the finished piece is written to a separate essay file path named by the author or asked once; `audit` reads the author-named manuscript only |
| I9 | **The register decision is recorded and author-confirmed** — the register tier and reader profile are written into the working file's register section; an explicit author instruction is recorded as given, an unspecified tier is proposed once and confirmed by the author, an undeterminable tier is asked once; `exposition-review` and the audit nodes judge the piece against that record and never re-tier it by ear |
| I10 | **Upstream drafting is author-triggered and never bypassed or written for** — when an upstream drafting skill is in the session's callable skill list it is delegated by name, and when it is not the run docks at the drafting node and waits for the author to run it; this skill never drafts fragments or the essay itself |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| `lexis-style` is missing | stop with `BLOCKED (load lexis-style)` | the rule contract is the prerequisite and no judgment runs without it | load the `lexis-style` skill by name, then rerun |
| an upstream drafting skill (`writing-fragments`, `writing-shape`) is not in the callable skill list — uninstalled, or installed but `disable-model-invocation: true` manual-only | stop at the drafting node and submit the docking line; the callable branch cannot invoke it or leaves no output in the file → stop and report | upstream drafting is a declared prerequisite and is never vendored, bypassed or written in its place | if installed, run the named skill by name in the harness that owns it and continue; if uninstalled, install `mattpocock-skills` per the Installation section of the Lexis README and run that skill by name |
| `lexis-polish` is missing | stop with `BLOCKED (load lexis-polish)` | polishing is delegated to its own skill and the explanation layer does not restate it | load the `lexis-polish` skill by name, then rerun |
| no manuscript or no material is in hand | ask the author for the manuscript, topic or material instead of inventing text | invented text or sources teaches a made-up case and changes the author's subject | request the missing manuscript or material, then resume the run at the node that needed it |
| `exposition-review` finds a gap | return to the planning node that owns the gap, after the author confirms the plan update, and rerun downstream nodes | a gap in the explanation layer cannot be repaired by polishing prose | confirm the plan update with the author, route along the matching gap edge, and redo the review gate |
| the author declines to update the plan | stop and report the findings; do not enter `run-lexis-polish-session` | delivering past an open gap or forcing a plan change both override the author's judgment | present the findings with their owning nodes and wait for the author's decision |
| the working file path is unnamed or already exists | when the working file path is unnamed, derive the default `<stem>-working.md` beside the essay file path and tell the author; when the working file path already exists, ask the author once whether to continue that file or choose another | an unnamed edit writes where the author did not ask, and a silent overwrite destroys material | derive the default working file path or record the author's choice, then write only to the chosen file |
| the essay file path is unnamed | ask the author once for the essay file path and remember it | the finished explanation must land where the author asked, not in a file the skill picked | record the author's choice, then let `run-writing-shape-session` write that file |
