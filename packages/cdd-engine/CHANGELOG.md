# @oscaner-skills/cdd-engine

## 5.2.0

### Minor Changes

- [#823](https://github.com/Oscaner/skills/pull/823) [`39d072d`](https://github.com/Oscaner/skills/commit/39d072d4d6a0d491e377438248db14afaa8e4eca) Thanks [@Oscaner](https://github.com/Oscaner)! - Carry code review on its own kairos procedure: `cdd-code-review` judges the wave and branch faces against the clean-code-as-document concept, and the engine dispatch points at it instead of folding the code-face criteria into the prompt.

- [#822](https://github.com/Oscaner/skills/pull/822) [`5429e59`](https://github.com/Oscaner/skills/commit/5429e59c533f2fc4cd8cb87b620a800cfb22d05f) Thanks [@Oscaner](https://github.com/Oscaner)! - Realign the CLI command surface on the document type: the `spec` / `plan` / `decision` groups carry the `check` / `review` / `fix` / `board` / `schema` leaves, `wave` and `branch` carry the round verbs, `prune` is the single docs scan, and the retired `round` / `inspect` / `schema get` spellings are gone.

- [#826](https://github.com/Oscaner/skills/pull/826) [`faf3af7`](https://github.com/Oscaner/skills/commit/faf3af7ee4bea6f946437c1f6aaf074e96aa0b8f) Thanks [@Oscaner](https://github.com/Oscaner)! - Call the per-type files type files: the calibration pointer reads `in its entry and in its type file for this type`, and the `cl:clean-code-as-document` clause names the `cdd-code-review` skill without a harness slash form.

## 5.1.0

### Minor Changes

- [#816](https://github.com/Oscaner/skills/pull/816) [`732bcc2`](https://github.com/Oscaner/skills/commit/732bcc29f0f55ce698d90a381ce443d87002e302) Thanks [@Oscaner](https://github.com/Oscaner)! - Rename the writing skill to `cdd-writing-docs`, its skill and node names, and the `role` union word across the engine, kairos skills and skill-anatomy contract.

## 5.0.0

### Major Changes

- [#810](https://github.com/Oscaner/skills/pull/810) [`06d012d`](https://github.com/Oscaner/skills/commit/06d012dad64419fba0a2be6e09feb730e0a2414a) Thanks [@Oscaner](https://github.com/Oscaner)! - Retire charter and phase-spec, make the decision record a frozen first-class document type, freeze a landed decision by its whole-file digest in `.kairos/decisions.json`, and require `driven-by` on every spec.
  
  Methodology: the document vocabulary collapses into decision → spec → plan, a landed decision is immutable, and every spec names the decisions that drive it — a change to the CDD methodology contract itself.

## 4.55.0

### Minor Changes

- [#806](https://github.com/Oscaner/skills/pull/806) [`05ae48c`](https://github.com/Oscaner/skills/commit/05ae48cdf48a403a506d5db89ea3c97985035a99) Thanks [@Oscaner](https://github.com/Oscaner)! - `--harness <claude|pi>` is now a program-level flag, and `cdd init` prompts for a harness when it is omitted on a TTY (falling back to detection on a non-TTY).

## 4.54.0

### Minor Changes

- [#801](https://github.com/Oscaner/skills/pull/801) [`299747b`](https://github.com/Oscaner/skills/commit/299747b9ddad4df050f61e1f390dbf03c4356a8d) Thanks [@Oscaner](https://github.com/Oscaner)! - Restructure the dispatch prompt bands: every mode and review target's fixed region now renders named sections — `## Round task`, `## Capability`, `## Evidence & checks`, `## Discipline`, `## Handoff` and the `### Handoff schema` subheading — instead of one flat `## Instructions` block; the fixed-region self-description sentence is retired, the scope lock becomes a discipline clause, and the discipline clause list is grouped under Write surface, Tool use, Report & evidence and Safety headings, each heading set off by a blank line. The band contract version moves to 46; the rendered bytes of every dispatch prompt change. The implement band's `## Handoff` section now carries the handoff-draft sentence that used to close its `## Round task` line, so every `##` section of every band renders at least one content line. The `cdd-docs-review` skill names that `### Handoff schema` subheading.

## 4.53.0

### Minor Changes

- [#796](https://github.com/Oscaner/skills/pull/796) [`58b920d`](https://github.com/Oscaner/skills/commit/58b920dab400eb3eae01c289aa644e999ed3d043) Thanks [@Oscaner](https://github.com/Oscaner)! - Add the code-as-documentation stance to the prompt plane: the `implement` and `fix` prompt shells name a `cl:code-carries-behaviour` discipline clause (comments carry only what the code cannot express; behaviour lives in naming, types, one unit one responsibility and structure, with surprise removed by rename, extract, type or restructure; and a file a round writes has the comments that restate its code deleted so the code says it instead — inside the round's write surface that cleanup is part of the change, not scope creep); the code review criteria narrow the `expression-only` comment exemption, add the `prose-restates-code` warn row, and add a `readability` lens question to both code review faces.

## 4.52.0

### Minor Changes

- [#792](https://github.com/Oscaner/skills/pull/792) [`f4dffc8`](https://github.com/Oscaner/skills/commit/f4dffc8cb39f4ceb41053997c4eaba7fa7441bf5) Thanks [@Oscaner](https://github.com/Oscaner)! - The document type `single-spec` is renamed to `standalone-spec`. The new spelling is the only one the value domain accepts: `--type` and `cdd schema get` take `standalone-spec`, generated skeletons and the `doc-type:` schema pattern emit `standalone-spec`, and the `doc-type: single-spec` frontmatter value is rejected by name with a message pointing to `standalone-spec`. The CLI's other document type tokens, the `--spec` flag and the command spellings are unchanged.

## 4.51.0

### Minor Changes

- [#748](https://github.com/Oscaner/skills/pull/748) [`d80be20`](https://github.com/Oscaner/skills/commit/d80be204cdda6b7ebb86c7545fd17d9ab5816115) Thanks [@Oscaner](https://github.com/Oscaner)! - Group the cdd CLI under the first-level commands `round` · `inspect` · `base` · `schema` · `init` — `round` carries `implement` / `review` / `fix`, `inspect` carries `check` / `board` / `prune` — with the help face rendered as sections, usage lines printing the new paths, and the named commands (the round faces and `check`) prefixed by their new command path.
  
  The retired flat spellings are hard-cut: they are now refused with a retirement directive that names the regrouped command in place of the old one, and the old spelling never parses, dispatches, takes a lock or writes a record. The kairos consumer surface, the README pairs, `AGENTS.md`, the diagram sources and the `cl:check-document` prompt band are resynchronised to the grouped command tree.

## 4.50.0

### Minor Changes

- [#744](https://github.com/Oscaner/skills/pull/744) [`aa44e67`](https://github.com/Oscaner/skills/commit/aa44e6748fc9a9f7ac138b73fb9ce58a4443435b) Thanks [@Oscaner](https://github.com/Oscaner)! - Fold the `checked:` block into a counting summary line plus the non-passing rows by default, and add `--checks failed|all` to `implement`, `review` and `fix` so a full checked list stays one flag away.

## 4.49.0

### Minor Changes

- [#734](https://github.com/Oscaner/skills/pull/734) [`5a158ae`](https://github.com/Oscaner/skills/commit/5a158ae82a8785837a3353e2fe44884dc6f47289) Thanks [@Oscaner](https://github.com/Oscaner)! - Move the shared skill-anatomy contract and check out of the engine into the shared skill-anatomy workspace package.

## 4.48.0

### Minor Changes

- [#728](https://github.com/Oscaner/skills/pull/728) [`6b5733a`](https://github.com/Oscaner/skills/commit/6b5733aaeeebf6e25833061f5485f9417d689b62) Thanks [@Oscaner](https://github.com/Oscaner)! - Record each dispatched round's prompt bytes under `.kairos/cdd/<slug>/prompts/<stem>.md` (same-stem collisions land at `<stem>.<n>.md`), and append each host's session-suppression flag to dispatch commands (`--no-session-persistence` on claude, `--no-session` on pi).

## 4.47.0

### Minor Changes

- [#723](https://github.com/Oscaner/skills/pull/723) [`f5d900a`](https://github.com/Oscaner/skills/commit/f5d900a6394f00375ab11b27128d374b9d3bd24e) Thanks [@Oscaner](https://github.com/Oscaner)! - Interactive surface i18n: locale detection and message catalog loading.

## 4.46.0

### Minor Changes

- [#719](https://github.com/Oscaner/skills/pull/719) [`767ddaf`](https://github.com/Oscaner/skills/commit/767ddaf8caa2a7b7402ca8b5747a8d1be5a6bce1) Thanks [@Oscaner](https://github.com/Oscaner)! - Exclude the harness session running `cdd prune` itself from prune candidates via each host's current-session identity environment keys.

## 4.45.0

### Minor Changes

- [#715](https://github.com/Oscaner/skills/pull/715) [`312b58a`](https://github.com/Oscaner/skills/commit/312b58a87947689a2fa4379d25e1b972fa23d716) Thanks [@Oscaner](https://github.com/Oscaner)! - Add the read-only `cdd prune` subcommand with its `--face=<docs|sessions>` selector: it scans expired documents, ledgers and harness dispatch transcripts and prints the uniform entry list, writing nothing, taking no lock and offering no deletion option or bypass channel; the harness registry gains each host's session-store path and cwd encoding.

## 4.44.0

### Minor Changes

- [#710](https://github.com/Oscaner/skills/pull/710) [`12f3a8a`](https://github.com/Oscaner/skills/commit/12f3a8a3ad72fce5ff00db6462452fb04a225ad9) Thanks [@Oscaner](https://github.com/Oscaner)! - Node the approval gate and turn `NEXT-LOOP` into a composite subgraph (skeleton v3). `waiting-approval` becomes the sole approval stop: an approval binds the orchestrator's authoring pass, authorizes the engine's `next:` face to run the document's review/fix rounds through closure, and lapses only when the orchestrator itself rewrites the document through `backfill-document`. The `NEXT-LOOP` hub keeps its two pinned exits while `review-round`, `fix-round` and `backfill-document` move inside the subgraph, and `backfill-document` covers both mid-loop states: a backfill between `review-round` and `fix-round` aborts any in-flight review child before the rewrite lands, and a backfill after `fix-round` lands directly, each returning through `waiting-approval` before a fresh review round. The engine's document line now lets drift outrank a pending fix so a backfill reopens to review instead of stalling on the superseded fix hop.

- [#709](https://github.com/Oscaner/skills/pull/709) [`19679eb`](https://github.com/Oscaner/skills/commit/19679ebed448c2e05d82e29c3df9007fd244f86d) Thanks [@Oscaner](https://github.com/Oscaner)! - Disable the background-run tool family on dispatched children from the host row itself: the pi row declares `--exclude-tools` with the `bg_*` pattern (covering all observed `bg_*` tools, including `bg_delegate`), the claude row reuses the existing `env` column with `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1`, and the preview `child:` line derives from the same host row and invoke assembly so child `bash` / `read` stay enabled.

## 4.43.0

### Minor Changes

- [#704](https://github.com/Oscaner/skills/pull/704) [`4ed3b69`](https://github.com/Oscaner/skills/commit/4ed3b69a81389c1bfa6035abb16ca89824bbb7c5) Thanks [@Oscaner](https://github.com/Oscaner)! - Retire the review-cycle soft cap: remove the `soft-cap` route, its constants and counter path, its rendering branch and exports, and update the docs and tests for the convergence-only rule.

## 4.42.0

### Minor Changes

- [#700](https://github.com/Oscaner/skills/pull/700) [`8166e10`](https://github.com/Oscaner/skills/commit/8166e10962da320cf4ec9f512bfc58dad6564e3d) Thanks [@Oscaner](https://github.com/Oscaner)! - Register the five rule-table discipline families and their carriers in the skill-anatomy declaration, and remove the two unused invariants / failureModes row-pattern declarations.

## 4.41.0

### Minor Changes

- [#696](https://github.com/Oscaner/skills/pull/696) [`69e7b7e`](https://github.com/Oscaner/skills/commit/69e7b7ec6e5af4952d873728f5b0034075b67f13) Thanks [@Oscaner](https://github.com/Oscaner)! - The `cl:atomic-commit` clause is now conditional on the document root's index membership: a tracked root commits this round's changed paths including new files together as one commit; an untracked root keeps document edits on disk as the fact while code, tests and metadata still commit. `$version` moves to 39 and the band contract seal is re-anchored.

- [#689](https://github.com/Oscaner/skills/pull/689) [`d5ca669`](https://github.com/Oscaner/skills/commit/d5ca669d57ace455ff6ba68eb2e752d2200d3c85) Thanks [@Oscaner](https://github.com/Oscaner)! - The document readouts (`docGrowthOf` · `docRevisionsOf` · `touchedDoc`) now measure the baseline snapshot against the current document body through `docTextDiffOf`, so tracked and untracked documents read the same and the diff never asks git for commits, paths or a HEAD sha. Dispatch writes the bound document's projected body into the round workspace as `<round>.base.md`.

## 4.40.0

### Minor Changes

- [#683](https://github.com/Oscaner/skills/pull/683) [`1e36cda`](https://github.com/Oscaner/skills/commit/1e36cda0d7c3a5bf0579082e24fcfb5cb63a980e) Thanks [@Oscaner](https://github.com/Oscaner)! - Split the dispatched commit clause by band: the three work bands (`implement` · `fix` · `docs-fix`) now carry only the commit obligation, and the six review bands carry only the read-only statement. The prompt bytes change on every band, so `$version` moves to 38.

## 4.39.0

### Minor Changes

- [#677](https://github.com/Oscaner/skills/pull/677) [`0d6eee1`](https://github.com/Oscaner/skills/commit/0d6eee180666c760d4885b84878543bf775e7903) Thanks [@Oscaner](https://github.com/Oscaner)! - A `next:` value now says which task blocks a completed wave has frozen. When the target is a
  plan and the ledger holds a closed wave, the line ends with `(plan-freeze: {3, 7})` — the same
  ids the `checked:` block already declares — so a reader of the board, the capsule or a refusal
  sees the protected set before a round starts rather than after it is refused. The parenthetical
  is composed once, in the word table, from the row name the gate declares and the one block-list
  spelling the `checked:` face prints; an empty set appends nothing, so every line that carried no
  tail yesterday is byte-identical today.
  
  The dispatch prompt's capability sentence keeps its ` except blocks {…}` narrowing, now composed
  by the same word table instead of inside the record's assembly — the prompt bytes, the record's
  slot name and the checked row are unchanged.
  
  The `cdd-plan` and `cdd-dev` skills carry the frozen-block rule as one discipline instead of inside
  the prose of the nodes that meet it, and it names the landing point of each reader: a charter
  program's phase `Record` cell, or — for a program with no charter, a single-spec one included —
  `docs/kairos/records/<slug>.md`, whose header names the spec and the plan as the only sources it
  is read against. The document review's branch files point at that discipline rather than restating
  it, so a difference goes to one stated home wherever a round meets it.

- [#673](https://github.com/Oscaner/skills/pull/673) [`b7d6d69`](https://github.com/Oscaner/skills/commit/b7d6d699c73802f3d7e56ca75c83258494efa329) Thanks [@Oscaner](https://github.com/Oscaner)! - A `SKILL.md` gains one typed section and the skeleton gains four arms that judge it. `## Disciplines` holds a skill's cross-node rules, one `### ` title per discipline, each block carrying four declared fields: `Applies to` (the digraph nodes the discipline governs, as a `·`-joined run of backticked node names), `Rule`, `Reason` and `Authority`. An empty section is legal — a skill with no cross-node rule writes the heading and moves on.
  
  The four arms are named in the finding label: `(a)` the discipline titles are a closed set, so a title outside the family table is registry-external; `(b)` `Applies to` is judged both ways, every value it names being a node of the skill's own digraph and every node whose `Do` block dispatches an engine round being named by at least one discipline — a node that dispatches nothing needs no discipline's silence; `(c)` two blocks mapped to the same family must carry equal `Rule`, `Reason` and `Authority` bytes, so one rule has one spelling, while `Applies to` names that skill's own nodes and is exempt; `(d)` `Authority` is a member of a set derived from the declaration surface — the labels the engine prints for a reader, the skill's own failure table, a human decision, or the discipline's own rule — never a hand-copied list.
  
  `### ` headings are now judged per section rather than over the whole file. `## Node Definitions` keeps the node-name closure, `## Disciplines` titles are judged by the family table instead, and every other `### ` form — the preamble region, `## Invariants`, `## Failure Modes`, `## Flow Digraph`, any section nobody registered — is registry-external, where before only the backticked form was read. The skeleton also declares the `# ` title: exactly one such line after the front matter and before the first `## `.
  
  This phase ships `disciplineStage: seeded`, one switch with two states and no third: the arms judge the skills that carry the section, and the section is not yet required of any skill. Requiring it, and refusing preamble prose, is the closing phase's flip — a skill cannot stay behind by declaring a field of its own.
  
  On the `kairos` side the two pilot skills migrate. `cdd-close` states four disciplines — invocation discipline, dispatch boundary, finish as the terminal gate, and the failure face — and `cdd-docs-fix` one, its division with the dispatch band. Both lose the region that preceded their first section: the program introduction moves into the front-matter `description`, and the bold run-in clauses become the discipline blocks. The bytes a reader follows are unchanged; where they are written is not.
  
  The other skills are untouched. Their preamble and their inline rules stay as they are until their own migration lands, and the arms have nothing to say about them while the stage is `seeded`.

- [#674](https://github.com/Oscaner/skills/pull/674) [`82e3766`](https://github.com/Oscaner/skills/commit/82e37667cc6e6ab7813a789a78cbf26eb3de0985) Thanks [@Oscaner](https://github.com/Oscaner)! - The orchestration skills' cross-node rules now live in one canonical place. `cdd-close`,
  `cdd-dev`, `cdd-plan` and `cdd-spec-writer` each carry a `## Disciplines` section whose blocks
  are drawn from one shared set of family titles — `Invocation discipline`, `Dispatch boundary`,
  `Failure face` in all four, and `Round rhythm`, `Approval gate`, `Write authority` in the three
  that orchestrate a pipeline. `cdd-dev` adds its own `Round logs` and `Output contract`. Two
  blocks mapped to the same family carry equal `Rule`, `Reason` and `Authority` bytes, so one rule
  has one spelling across the family, while `Applies to` names each skill's own digraph nodes and
  is the one field a shared block is allowed to differ on. The engine's discipline family table
  declares the new titles (`Round rhythm`, `Approval gate`, `Write authority`, `Round logs`,
  `Output contract`), so the closure and byte-equality arms judge them from the declaration surface
  rather than from a list typed into a test.
  
  `cdd-close` gains the two reader obligations its own flow owes: the in-flight refusal names who
  blocks and what every non-live shape costs, and its read commands and previews take no lock and
  write no record — the only thing they spend in the foreground is their own running time. Its
  `Dispatch boundary` now says a ledger row is read by its `end.cause`, never by an exit code, and
  that a missing row is a kill rather than a counter-example.
  
  Sentence-level instances that only one skill needs — which plan a dispatch implements, who
  commits the authored document, which ledger a round reads, the authoring-versus-content split —
  have moved out of the shared blocks and into the node text that needs them. The three
  orchestration skills' preamble prose is gone, and each program introduction now rides the
  front matter's `description`, which the anatomy gate parses as YAML and keeps colon-free.
  
  `cdd-dev` is no longer required to spell out the gate's row vocabulary: the arm that demanded
  it is retired and replaced by one that forbids it, so a discipline block naming the roster is a
  finding instead of an obligation.

- [#676](https://github.com/Oscaner/skills/pull/676) [`0c523e3`](https://github.com/Oscaner/skills/commit/0c523e3bcffec3fc5c670848757ce5ea6746a2e1) Thanks [@Oscaner](https://github.com/Oscaner)! - The discipline stage closes. `## Disciplines` is now required of every skill: a skill with no
  cross-node rule still writes the heading and moves on, but the section itself is no longer
  optional, and a missing one is a finding on every skill rather than only on the skills that
  opted in. The arms stay silent when the section is absent — they read it by its own name and
  have nothing to say about a section that is not there — so the requirement is stated once and
  cannot be met by declining to write the section.
  
  Preamble prose is refused. Between the front-matter fence and the first `## `, the only
  non-empty text a `SKILL.md` may carry is its single `# ` title line; the left boundary is the
  fence rather than that line, so a paragraph written above the title is judged too. The
  interval is owned by the check that already judges the title, which gains a fourth label
  beside the three it printed before, so a preamble paragraph is a finding in the vocabulary
  that was already there rather than a second one. Fenced content is a sample — the example
  table in `## Failure Modes`, a path sample under `skills/` — not this skill's own prose, and
  it stays outside the reading.
  
  `cdd-design` and `cdd-docs-review` migrate last. Their program introductions are gone, each
  fact in them already having a home, and their bold run-in rules become `## Disciplines`
  blocks: `Position discipline` and `Write boundary` for the brainstorm flow, `Dispatch round`,
  `Author-side self-check`, `Named by type` and `The document face's calibration` for the
  document review. The document face's calibration block and its self-check obligations table
  stop being bold paragraphs: the grading stance, its reason and the criterion stay a
  discipline's `Rule` and `Reason`, while the two severity tiers, the tail's six obligations and
  the twelve obligation ids become rows of `## Invariants`, one judgement per row. `One reviewer
  per round` and `No second vocabulary` stay where they are, neither executed by a single node
  on its own, so `## Invariants` is their home.
  
  The engine's discipline family table declares the six new titles, so the byte-equality arm
  judges the shared blocks from the declaration surface instead of from a list typed into a
  test.

## 4.38.0

### Minor Changes

- [#667](https://github.com/Oscaner/skills/pull/667) [`4313959`](https://github.com/Oscaner/skills/commit/4313959104bea9aef8be7894f89291252b4dc886) Thanks [@Oscaner](https://github.com/Oscaner)! - The approval gate states its contract in three facts, and a `route` refusal names the round it demands.
  
  On the `kairos` side the three orchestrator `Approval gate` clauses — `cdd-dev`, `cdd-plan`, `cdd-spec-writer` — now read the same three things in one order: the approval is the author's, since the author is the only party in the flow who can give one; it authorizes one round rather than the document's finished state; and that round is nominated by the `next:` value `cdd board` prints, never typed into the prose. A self-check grants nothing — it writes the document, carries no findings and reports no status, so it was never the source of a dispatch — and an empty `next:` names no round to authorize, so the gate asks the author to approve nothing. The trigger is unchanged: a slug's first implement / review / fix dispatch on `cdd-dev`, the first NEXT-LOOP dispatch on the two writing flows.
  
  The `kairos` README says the same in both languages: the orchestrator presents its artifact and stops, the approval is the author's alone, and what it authorizes is the round `cdd board` prints on its `next:` line; a self-check that passed authorizes nothing, because it is the orchestrator's own read of the document and never the approval a dispatch waits on.
  
  `cdd-docs-review` and `cdd-docs-fix` declare `user-invocable: false`. Both are procedures a dispatched round and an author-side self-check read, neither has a human to ask, and so neither belongs in the `/` menu.
  
  On the `cdd-engine` side a `route` refusal — the one that rejects a request for not being the round the head names — prints the `next:` value it demands as one detail row below its body:
  
  ```text
    next: <value>
  ```
  
  The value is the board's `next:` value, the capsule's `next:` row and the task-leg refusal's inline suffix, verbatim: one producer spells all of them, so the four faces cannot disagree about one hop. Only `route` gains the row, and it gains it because its recovery sentence says "dispatch exactly that round (no flag opens a deviation)" — a refusal whose recovery is something else (a dirty tree to clean, a holder to take over, a graph to fix, a ledger row to book, a document to pass, an input to supply) keeps its bytes. The refusal's cause sentence, the record's `detail` cell and the board's `refused:` row are unchanged.

## 4.37.0

### Minor Changes

- [#663](https://github.com/Oscaner/skills/pull/663) [`596ab47`](https://github.com/Oscaner/skills/commit/596ab4759d9bdae1a91410db51687118c3d523ee) Thanks [@Oscaner](https://github.com/Oscaner)! - The engine no longer judges a document's prose shape. The two mechanical rules that read a sentence — a prose `path:line` coordinate and an arithmetic over live counts — are retired from the rule registry, together with the face map and the walkers that existed only for them. A coordinate is now a sight line the review procedure reads per document type, never an assertion a gate grades.
  
  What replaces them is structure. An undeclared heading, and body prose before the first section, are refused by the new `declared-section` rule; the dependency chain reads every `DependsOn` value line through the plan grammar's own reader; the dependency cell's head and class words, the `Files` label vocabulary and the placeholder exemption move into the declaration surface, so no judging rule carries a literal vocabulary word of its own; and a `Files` label outside that vocabulary is now a `single-create` finding on `Files` instead of a line that silently claims nothing.
  
  The consumer face of the engine loses four exports and one option: `Translator`, `LocalizedWord`, `RowSource` and `CanonicalDocument` retire with the whole-document translation path, and `DocumentsOptions#localeRows` retires with them. The skeleton has one language — headings, front-matter keys, table columns, cell vocabularies, placeholder shapes and `Files` labels are English — and the engine provides no locale detection or rendering path: a non-English spelling is a finding by design, not a gap in the tool.
  
  The shipped skills state the same change where an author and a reviewer read it. The review procedure's four branch files carry the coordinate tier for their own document type — a plan allows a coordinate as a sight line, a spec avoids one and a docs-fix round repairs an occurrence, a charter and a record write none — while a missing symbol stays a blocker whatever the type, and a coordinate that has drifted carries one of two dispositions, split by whether the round is already changing that document. The two authoring skills keep their three claim-shape lines byte-identical and no longer name a retired rule id, and the plan's `Citations` clause states the tier instead of a gate that no longer exists.

- [#662](https://github.com/Oscaner/skills/pull/662) [`14e9483`](https://github.com/Oscaner/skills/commit/14e948387e3e84f4ffbe4d6e2944619fbd0779f8) Thanks [@Oscaner](https://github.com/Oscaner)! - `cdd --version` now tells a reader when a newer version of the engine has been published. After the version line, one line on stderr names the published version beside the installed one: the hint is a reader's line, never a machine's, so the bytes on stdout, the exit code and every other invocation stay exactly as they were.
  
  The check is bounded and silent. It runs only when stderr is a terminal, it never delays the printed version and never changes the exit code whatever it finds — a hung or refused connection, a response that is not a success, a body that carries no usable version, and a version that is not a plain three-segment number all print nothing. Set `CDD_NO_UPDATE_CHECK=1` to switch the check off entirely.

## 4.36.0

### Minor Changes

- [#656](https://github.com/Oscaner/skills/pull/656) [`5589764`](https://github.com/Oscaner/skills/commit/558976441c4e855ad5c33e2711c6d354b35d64d9) Thanks [@Oscaner](https://github.com/Oscaner)! - `cdd --version` answers the installed engine's version: one line on the standard stream, exit 0. `cdd --help` answers the whole help block, and so does a bare `cdd help`. Both questions are about the CLI itself rather than about the tree it is run in, so both answer before any command runs and answer anywhere, including a directory that is not a repository; previously either one failed there. A version flag behind a command (`cdd review --version`) answers the version without running that command, and a version flag after the `--` operand separator stays an operand, handed to the command that owns it.
  
  The one route whose exit code did change is the bare one: an argument list naming no command answers that same help block, on the diagnostic stream, with exit 2 — unchanged inside a repository, and now 2 rather than 1 outside one, where the missing working tree used to fail first. A bare invocation says nothing about what to do, wherever it runs.
  
  The help block also names the flags accepted at any position from the command declaration rather than from a hand-written list, so `--version` and `--help` appear in it as the declaration spells them.

- [#655](https://github.com/Oscaner/skills/pull/655) [`cbd2b86`](https://github.com/Oscaner/skills/commit/cbd2b8656f0bed76a62ec09043a300217933a5f0) Thanks [@Oscaner](https://github.com/Oscaner)! - `cdd check` — one document's own judgment, asked before its editor commits. It reads a single document and answers the same rule set the pre-dispatch `doc-contract` row answers, through the document slice's one judging gate: no rule row is added, no severity is invented, and no gate row, in-flight record, refusal entry or turn is taken — it is a read, like `board`. For a readable document whose head declares a known type, exit 0 means the pre-dispatch structure rows would not refuse it on the unchanged tree, and it means that because both sides read the same judgment rather than because two spellings are kept in step.
  
  - Target: `--spec <path>` or `--plan <path>`, exactly one per invocation. Two flags, or none, are usage rejections naming what was wrong. The type is never argv: it comes from the `doc-type:` the document's own front matter declares, and a head that declares no usable type is a usage rejection rather than a default face — any default would judge a rule set the document never declared. A plan is judged as a plan, layers included, so the wave-width rule judges it instead of yielding; a plan whose task blocks do not parse yields the existing `no-plan-layers` row and is never read as a pass.
  - Output: one row per finding in the `kind@field: message` form the gate's refusal details already print — one author for both, so the bytes are equal by construction — grouped block first and warn second, each group under its heading only where it carries rows; a conclusion row last; one `<row id>: skipped (closed document)` row wherever a document's closure exempts a row, so a skipped judgment never reads as a green one. On the plan face the command also reports graph issues (missing edge, missing id, self-loop, cycle) through the same author the gate prints them with.
  - Exit: `0` no blocking finding and, on the plan face, no graph issue (warnings may stand); `1` any blocking finding or any graph issue; `2` a usage error or a target with nothing to judge.
  
  Rendered rounds move with the command. The five document bands — the docs-fix mode and the four document review faces — carry one shared clause holding the command, its call form and the rule that a non-zero exit names a defect of this document, each band writing only its own consequence beside it: on the docs-fix band the round repairs that defect in the judged document; on a review band each printed row is one finding at the severity the row carries (`warn` → `warn`, `block` → `blocker`) under `lens: consistency` on the `judge` node. The band contract version moves 35 → 36 and its seals are re-taken in the same change, the four document review faces take new pinned line counts, and the two code faces are untouched — neither judges a document. `--dry-run` rejects the new command as a usage error without a hand-written row: the declared scope of the command is pure, and the refusal is derived from that scope.

## 4.35.0

### Minor Changes

- [#645](https://github.com/Oscaner/skills/pull/645) [`1179321`](https://github.com/Oscaner/skills/commit/117932129c04eac223788b9d53ce27f89cdb6fc6) Thanks [@Oscaner](https://github.com/Oscaner)! - A document fix round now launches its repair procedure through the dispatch instead of being left with no reference at all. The engine's `fix` row for a document target — `--type phase-spec` · `--type single-spec` · `--type plan` · `--type charter` — resolves to `kairos:cdd-docs-fix`, so a document fix child receives the repair procedure's slash form at the head of its one positional, and the code targets keep `mattpocock-skills:diagnosing-bugs`. The two faces' row types are one type now: a dispatch slot is `{ ref }`, and the explicit empty answer the document group used to carry is gone, so no reader has an absence to branch on.
  
  Migration — two moves, both landed in this release:
  
  - **A document fix round's prompt gains a leading reference.** Everything after the leading reference is the prompt the round received before, except the one line the next bullet retires and the `$version` line every band leads with; the positional a harness receives now begins with `/kairos:cdd-docs-fix` (claude) or `/skill:cdd-docs-fix` (pi). A consumer that matches, splits or snapshots that positional needs to account for the prefix. Nothing else in a document fix round changes: the round still applies findings to the one judged document.
  - **`$version` 35 replaces 34.** The `docs-fix` shell dropped its *Repair program* line — the sentence that said the round's repair procedure lives in that procedure. With the ref at the head of the positional the band would otherwise deliver the same procedure twice, so the sentence is retired and the band contract moves. A consumer holding the band bytes should re-read them against `$version 35`; the dispatch-time pins are unchanged, and apart from that shared `$version` line every band leads with, the other bands' bytes are untouched.
  
  The repair procedure itself states the same fact in its own words now: its *one home for the repair program* invariant reads that the dispatch launches the procedure and never restates its clauses, and the README family plus the architecture diagram describe a document fix round as dispatched rather than reached by pointer.

## 4.34.0

### Minor Changes

- [#634](https://github.com/Oscaner/skills/pull/634) [`252c4d2`](https://github.com/Oscaner/skills/commit/252c4d20b785d384267204e156d0aa562cb75c01) Thanks [@Oscaner](https://github.com/Oscaner)! - point the `docs-fix` dispatch band at the document face's repair program, and seal it. The band gains one line, labelled **Repair program:**, which names the round's repair procedure — `kairos:cdd-docs-fix` — and points at its entry and its steps instead of restating them; it carries no step count and the program's own text stays the only place that says what it does. The band's `$version` moves to 34, because the band's bytes moved, and the engine's ref table now resolves the key that line names.
  
  Migration — two moves, both landed in this release:
  
  - **The `docs-fix` band carries one added line** — the **Repair program:** pointer after `**Written shape:**`. Every other line of the band is byte-identical, so a diff against the previous band reads as that one insertion plus the `$version` seal.
  - **That pointer is a wire format between the two packages.** `kairos:cdd-docs-fix` resolves against the installed plugin, so upgrade `@oscaner-skills/kairos` in the same batch — an engine whose band names a procedure the installed plugin does not carry hands the round a pointer it cannot follow, and nothing fails loudly.

## 4.33.0

### Minor Changes

- [#630](https://github.com/Oscaner/skills/pull/630) [`0945d26`](https://github.com/Oscaner/skills/commit/0945d2640295dac0ec8638213b85394e1bf111d9) Thanks [@Oscaner](https://github.com/Oscaner)! - rename the document type word `overall` to `charter` — `--type charter`, `doc-type: charter`, a `charter` board row. The four document types are now derived from the one tuple each. The prompt band's `$version` moves to 33, since the band's bytes moved with the round-context cell named below.
  
  Migration — four in-package moves, all landed in this release:
  
  - **The phase spec's `## Deviations` table header** is now `| Charter assumption | Phase decision | Charter updated? |`. A phase spec written against the previous header is no longer judged on that row — the row is conditional, so the old header matches nothing and raises no finding rather than reporting a mismatch. Rename the three column headers in any existing phase spec.
  - **The charter doc root moved**: `docs/kairos/overalls/` → `docs/kairos/charters/`, and the file-name suffix `-overall.md` → `-charter.md`. The engine reads the root from its one declared segment, so a document left under the old directory falls outside every doc-root scan and is invisible rather than refused. Move the directory and the file names by hand.
  - **The dispatch's round context renamed one cell**: `INPUT_OVERALL` → `INPUT_CHARTER`. The engine writes it and the installed plugin's procedures read it, so the rename is a wire format between the two packages — upgrade `@oscaner-skills/kairos` in the same batch (the kairos changeset carries its side).

## 4.32.0

### Minor Changes

- [#623](https://github.com/Oscaner/skills/pull/623) [`425a6ef`](https://github.com/Oscaner/skills/commit/425a6effce5a3ee647ad9fe0f08618233806effe) Thanks [@Oscaner](https://github.com/Oscaner)! - The in-flight recovery hint prescribes the flag, not the command that died. A dead holder's record is taken over by whatever dispatch comes next — the authority rests on liveness alone, and identity decides only whether the takeover counts as an abort — so "re-run the same command with `--cutover`" read as a condition the engine does not impose. The hint now reads `re-run with --cutover to take the in-flight record over`, in both the gone-process and the gone-target forms.

- [#623](https://github.com/Oscaner/skills/pull/623) [`425a6ef`](https://github.com/Oscaner/skills/commit/425a6effce5a3ee647ad9fe0f08618233806effe) Thanks [@Oscaner](https://github.com/Oscaner)! - **The round's context states its own round, and every band's fixed text states three disciplines.** A `CYCLE` cell joins the round's context — its value is the ledger's `cycle` for this op, printed by all four round-context layouts (implement, fix, docs-fix, review) — so a round can name itself instead of counting its predecessors' carriers. Every band's fixed text now carries three sentences: this is round N of this op on this line; the prior rounds' findings and decision sidecars sit under `WORKSPACE_DIR` and may be read there as context, never as this round's input contract; and a prior `rejected` is a precedent rather than a command — it may be raised again, but the attempt must write how it differs from that disposition, while bytes a prior round already judged, unchanged in this version and untouched by the change, need not be judged again. The prompt version is bumped together with the text.
  
  **A criterion is judged by whether it changes what its actor has to do, and a document's products are judged complete.**
  
  - **Two tiers, one question.** The document face's calibration asks whether the finding changes what the person acting on the document has to do: `blocker` when it does — that person would have to build something different, or could not tell which half of a self-contradicting rule applies — and `warn` when it does not, so only what a reader believes is wrong, or the document leaves a choice that person can write into the artefact it governs.
  - **Completeness is read per product.** A section that defines a product gives one row family per row, each of its columns with its declared class (`measurement`, `identity`, `narrative`), each cell's value at that tier with its unit, and every row's position.
  - **A reading names its subject.** A reading's subject is the write surface of the task that owns it, and a summary points at the clause or the document that owns the criterion instead of restating it.
  - **One `pin` per fact.** A behaviour claim cites one place, so a closed set reports its declaration site plus the member table read from that site.
  - **An absent sidecar is read as absent.** A ruling sidecar the engine reports as `none` is not fetched from disk.
  
  **A plan's task is finished only when a reading judges its `Files` line, and each of the five `Files` verbs carries its own polarity.**
  
  - **A `Files` line no reading judges is a task not finished.** Every hit the reading reports lies inside that task's `Files`; `Steps` and `Acceptance` cite the same reading with one spelling; two readings are never merged into one, and one reading never mixes two faces.
  - **Five verbs, five polarities, one shape each.** A `Modify:` path must be hit by `git ls-files <path>` and a miss is the failure; a `Create:` path must not be hit and a hit is the failure; a `Delete:` path must be hit — a path that does not exist cannot be deleted — so it sits with `Modify:` and never with `Create:`; a `Test:` path must be hit, because the test file is that reading's home on the tree; and an `Other:` line says on the same line why it is none of the first four, then passes the same existence check.
  - **One wave, no co-written file.** Two tasks in one wave never write the same file: a conflict narrows the write surface rather than moving a dependency.
  - **A reading never waits for a later wave.** The part that depends on later delivery is rewritten as what this task can judge plus one written expectation of red.
  - **A zero-change acceptance is a condition.** `git diff --stat … -- <path>` comes out empty and the path is named, because a number and a diff are facts a tool answers, never prose.
  - **A zero-hit reading is a command and its failure shape.** `rg` answers empty stdout with exit 2 when the path does not exist and exit 1 when there is no hit, so the exit code is what the reading checks; the same sentence says what the rule is not — the skeleton's `Step checkable` field anchor and this writing rule are the same name for two different things, and nothing here names a path.
  
  **The phase-spec branch's exits carry the pairs their own readings produce, beside the pair each node already had and folded into neither.**
  
  - **The boundary read counts rules, not the rules this round happened to read.** Every rule the document names, counted from the audited document itself, against the rules among them that state a conclusion on all five boundary inputs — the four cells the `domain-before-rule` self-check names and the tie key; a rule missing one of the five is named in the report and not counted into the second number.
  - **A field carries the criterion's meaning.** A criterion pinned to a field owes the fact that the field's type and value domain are the criterion's semantics, not merely that the field exists.
  - **A named mechanism owes its shape.** A sentence naming a mechanism the tree already carries — a test, an arm, a criteria table, a rendered line, a suffix, a path — owes the shape read at that place, one anchor plus one condition, the shape itself staying in the round's report as its evidence.
  - **A retirement owes a red arm.** A retirement is one only when the retired thing is asserted zero times in the output; a retirement whose only trace is prose counts as no retirement at all.
  - **A new arm names the arm it does not duplicate.** An acceptance line asking for a new red assertion names both the mechanism it judges and the existing arm it does not duplicate, pointing at that arm wherever one already holds the same invariant — a second arm over one invariant is a second owner that keeps half the judgement when one side moves.
  - **One word, one use.** The words and symbols the document defines against the words and symbols reported as one definition and one use, counted from this version's prose with the history rows excluded; a word whose two uses point at two things is already a finding of its own and does not count into the second number.
  - **A prohibition's scope is closed or derived.** The prohibitions the document states against the prohibitions whose scope is closed or derived.
  - **One measurement, one home.** The measurements two documents share against the measurements written in one place with every other site pointing there.

## 4.31.0

### Minor Changes

- [#617](https://github.com/Oscaner/skills/pull/617) [`0cc0eb0`](https://github.com/Oscaner/skills/commit/0cc0eb09d130b268319f8cdc52e7b16e9a42bf4c) Thanks [@Oscaner](https://github.com/Oscaner)! - The board is now a conclusion screen instead of an echo of the ledger.
  
  - **One depth axis.** `cdd board` takes `--detail <brief|standard|full>` (default `standard`): `brief` folds to the header, the conclusion segment, the contract rows and, on the program board alone, the `done` tail line and the charter-unreadable note; `standard` adds the table, the `stuck:` section, the fact block and the anomalous artifact rows; `full` adds every artifact observation plus the node board's note count and its note bodies. `--notes` and `--artifacts` retire into `full` — depth is one axis with one name, not two booleans beside it.
  - **Note bodies leave the cell.** Each note prints on its own line in an observation block after the `stuck:` section, as `notes: <row> · <op> <cycle>·a<attempt> — <body>`; the round cell keeps only the `notes +M` count. One board therefore prints the same table columns at `standard` and at `full`, however long the bodies are.
  - **Six shared columns on both boards.** `row` · `status` · `version/tasks/wave` · `rounds` · `findings` · `blockers`, with `findings` named once in the header and printed bare in the cell.
  - **Judged and killed stay apart.** The tree-level observation splits into `died:` (the interruption family, each cell carrying its recovery sentence) and `blocked:` (the ruling family, each cell ending at its cause); every cell names the row it belongs to. `crashed` no longer appears.
  - **Absence readings are two conclusions.** `?` is a value whose carrier could not be read (path empty · no owning row · carrier absent from the tree · unparsable · digest mismatch), `—` is a row that carries no value at all; neither prints `0`.
  
  The two packages release together: the judgement byte and the calibration that reads it are one contract, so a consumer that receives the engine's board without the matching skill text (or the reverse) gets two halves that disagree.

- [#617](https://github.com/Oscaner/skills/pull/617) [`0cc0eb0`](https://github.com/Oscaner/skills/commit/0cc0eb09d130b268319f8cdc52e7b16e9a42bf4c) Thanks [@Oscaner](https://github.com/Oscaner)! - The dispatch boundary refuses a round that is not the step the route head names.
  
  - **`route` is a pre-dispatch row.** A request whose command, or whose target type, is not the step the board's `next:` row names is refused before a child exists, in the pre-dispatch refusal channel, with the word `not-your-turn` on the `refused:` row. No flag opens a deviation: `--cutover` takes over a record, it does not authorize a round. A head that names no step (a closure, a face-to-face handoff, the soft-cap adjudication) judges nothing — there is no second named step to be out of turn with.
  - **One comparison, two halves.** The head's verb is folded onto the ledger's verbs once (`branch-review` reads as `review`), and the target is compared by TYPE only, so a head naming the wave's review and a request for the branch review are two different steps while the wave's own identity stays the wave gate's. Both halves are judged: an op-only comparison would admit exactly those two mirrors.
  - **The three answers keep three homes.** `route · not-your-turn` is a refusal word on the pre-dispatch refusal face; `pending-fix` stays the `reason:` row's routing word, printed beside the command the fix round would run; `split` stays the wave gate's own row. `refused:` and `reason:` never carry each other's vocabulary, and `DISPATCH_REASON` is unchanged.
  - **A fix round's own edit is re-booked.** A fix round whose commits edited the document it judges now binds that revision even when the round completed nothing. Without it the pre-fix digest stayed on record and the next dispatch answered `doc-drift` for an edit the round it blamed had already made.
  
  The two packages release together: the row the engine refuses on joins the roster the skill spells out, so an engine without the matching skill text (or the reverse) leaves a consumer one row short of the channel it reads.

- [#617](https://github.com/Oscaner/skills/pull/617) [`0cc0eb0`](https://github.com/Oscaner/skills/commit/0cc0eb09d130b268319f8cdc52e7b16e9a42bf4c) Thanks [@Oscaner](https://github.com/Oscaner)! - The document face grades on its own calibration, and two round-state silences become visible.
  
  - **The document face's criteria line is a pointer.** The four document review bands (`phase-spec` · `single-spec` · `plan` · `overall`) keep their `**Criteria — <type>:**` line and now print a pointer to the review procedure — its entry and the branch for that type — instead of the code face's severity rubric. `docs/judging/criteria.ts#REVIEW_BODY_TEXT` narrows to the two code faces, `reviewGuideOf` reads code faces alone, and the rubric's own bytes are unchanged.
  - **The procedure carries the document face's block.** `cdd-docs-review`'s entry states the calibration block in full — its opening line, its two tiers (would the person acting on this document build the wrong thing?) and its tail — with one pair of general nouns for every type, so one block serves four shells. No shipped file sends the scale back to the prompt or to the engine any more.
  - **Each branch names the actor the scale is asked about.** The two tiers stay stated once, in the entry; each of the four branches now adds the one sentence that fills the slot for its own type — who acts on that document (the implementer at the end of a phase-spec's chain, the implementer of a single spec, the dispatcher of a plan, the program owner of a charter) and what they would build wrong. One scale, four actors, and no branch restates the tier vocabulary.
  - **The implementation line writes code.** The `implement` and `fix` dispatch bands declare `may.amend = code`: the document face is read-only to a work round, and a finding that needs a document edit leaves the round as `needs-document-edit` for the orchestrator to batch onto that document's own line. `docs-fix` keeps `content` (narrowed to `content except blocks {…}` over a frozen block set) and now names only the one document it judges.
  - **A frozen task block is history, and the difference is recorded.** A block freezes the moment its task set first closes: no existing byte changes, append included. A finding on a frozen block has two dispositions — a difference section in the phase record (`delivered-as:` · `planned:` · `built:`, appended, never rewritten) or a new task — and whether delivery satisfied the block is the wave review's question at the moment of delivery. The plan line's own criteria state the four cases (empty · unchanged · one-to-many · missing field), and `cdd-plan`'s write authority enumerates the reserved-section set rather than three sections.
  - **`round: committed without a report`.** A round that committed while its log tail read empty (and the group carries a commit), or a document-line round reporting `fixed N > 0` beside `doc: +0/−0`, now prints that row on its own report face — the last row before the route rows — and does not close as a success. It is not a capsule emit-key, a route value or a `checked:` row; a normal round omits it.
  - **A fix round's terminal state is three facts.** Both writing flows now say so: the document changed by the number of rulings it declares, the working tree clean, and one commit — `doc: +0/−0` beside `fixed N > 0` is the fingerprint of a round that never landed.
  - **The band contract moves to `$version` 29.** The four document bands' criteria line becoming a pointer and the implementation bands' capability line reading `may.amend = code` both change what a dispatched child reads, so the number that claims identity over those bytes moves with them. `surface/render/__tests__/render.test.ts` seals the six bands' contract bytes (row, shared return zone, round-context layout, version line excluded) under the version that declares them, so a band edited with the number standing still reddens there instead of shipping two contracts under one `$version`. Template contract `$version` 29.
  
  The two packages release together: the pointer the prompt prints and the block the procedure carries are one contract, so an engine without the matching skill text sends a document round to a home that does not answer.

- [#617](https://github.com/Oscaner/skills/pull/617) [`0cc0eb0`](https://github.com/Oscaner/skills/commit/0cc0eb09d130b268319f8cdc52e7b16e9a42bf4c) Thanks [@Oscaner](https://github.com/Oscaner)! - Every path a round context carries is a repository coordinate, and the frozen face of a task block is one continuous range.
  
  - **The three write paths name the workspace.** `OUTPUT_REPORT`, `OUTPUT_EVIDENCE` and `OUTPUT_HANDOFF` now render as `.<workspace>/<name>` — the same coordinate the engine reads and writes — instead of the bare artifact name. A bare name was not a shorter spelling of the path but a second basis: a child resolved it against its own working directory, so the carrier landed at the repository root while the engine read it under the workspace, and the same mechanism produced three different failures in one night (a round booked `UNREAD`, two runs that only dirtied the tree).
  - **One roster declares which cells carry a path.** The dispatch's value assembly now carries a `PATH_CELLS` declaration — cell, producer, basis, anchor root — with the record's keys partitioned across it and `PLAIN_CELLS`. Membership is decided there and never by the prompt band's `path: true` bit, whose meaning is "the file this value names exists": the four cells the engine itself writes name files that do not exist at dispatch time, so classifying by that bit would leave exactly those four out and an arm built on the roster would pass the violation it exists for.
  - **The frozen face is one range, not a set of section names.** Two consumer sentences described a closed task block's frozen face as its reserved-section set, while the freeze is one continuous run of bytes from the block's heading line to its last line — a heading or an inter-section edit inside that range is frozen even though no section name changed. Both sentences now say the range.
  - **Appending work waits for the dispatched wave.** `cdd-plan`'s appending-work discipline now anchors on the last **dispatched** wave's layer instead of the last recorded one, in both places that section states it — the layer's start and the chain's — and the `plan` branch's difference-disposition sentence carries the same value. A wave that has been dispatched but not yet reviewed already has its task set written in the dispatch record, so a task merged in beside it leaves one wave with two task-set readings. The section also names append's first action: land the draft off the tree (a `/tmp` file or one under `scratch/`) and write the plan in one pass once the tree is clean, because the plan is the very input the round that surfaced the work is reading — an in-place edit makes that round close as `doc-drift`.

## 4.30.0

### Minor Changes

- [#603](https://github.com/Oscaner/skills/pull/603) [`62f3e7e`](https://github.com/Oscaner/skills/commit/62f3e7e9f0ebddfa691f411da632a3b0667a597c) Thanks [@Oscaner](https://github.com/Oscaner)! - The document faces' criteria leave the dispatch prompt, the criteria table keeps only the code
  faces, and the self-review obligation registry retires.
  
  - **The prompt carries the type and the shared calibration, nothing per type.** The four document
    faces — `plan`, `phase-spec`, `single-spec`, `overall` — no longer render the lens label row and
    no longer carry that type's criteria prose or its numbered question list: the `**Criteria —
    <type>:**` line keeps only the shared severity calibration, substituted by `reviewGuideOf`. The
    review clause that pointed at the criteria below moves from the shared frame onto the per-type
    shell lines, so the document faces point at the branch the type's name selects while the code
    faces — `wave` and `branch` — keep their bytes exactly as they were; their rendered prompts
    differ from before in the version token alone. `PROMPT_VERSION` is raised once, for all six
    bands together.
  - **The table is code-face only.** `CRITERIA_BODIES` is a partial record declaring the two code
    faces and nothing else — no document-face key, no empty string. `bodyOf` answers a document kind
    with a named refusal that says where that type's criteria do live (the review procedure's branch
    for it), rather than an empty string or an undefined crash; `blockOf`, `textOf` and
    `Documents#criteriaOf` narrow to the same code-face key set, so passing a document kind is a
    type error rather than a runtime one. The document faces' lens rows retire with the bodies; the
    code faces' stored questions, `LensQuestions.of()` and the `TargetType → ReviewKind` mapping are
    untouched, and the board's two readers keep reading it.
  - **The obligation registry leaves the contract surface.** `SELF_REVIEW_OBLIGATIONS` is deleted
    from `docs/judging`'s contract and from the internal barrel's re-exports: its bodies and titles
    had no reader, and its ids' only reader was the test reconciling them with the procedure's own
    id block. `CLOSED_WAVE_DISCIPLINE` leaves that barrel in the same pass — the two document-face
    bodies retired here were its only readers, so it has no reader left to serve. That is two
    exports, not one. The procedure is now the one definition home, and the reconciliation is
    one-directional — every discipline id a shipped flow cites must resolve in that block; the block
    may carry ids no flow cites. Nothing a consumer installs reached either retired export: this
    package publishes a `bin` and `dist/`, with no library entry, so no published path led to the
    internal barrel. The channels, the round-context cells, the handoff schema, the severity scale
    and every pass condition stay as they were — this changes where the criteria live, never who
    decides a round.
  
  **Upgrade both packages in the same batch.** `@oscaner-skills/kairos` ships the branch files that
  now hold each type's criteria; this package no longer carries them in the prompt. An engine newer
  than the installed skill is the normal consumer state, and that pair would dispatch a document
  face with no criteria at all — the shared calibration and the branch name, nothing else to judge
  against. Each branch file names the type it serves, so a mismatched pair reads as a missing branch
  rather than as a document that passed; upgrade both anyway.

## 4.29.0

### Minor Changes

- [#599](https://github.com/Oscaner/skills/pull/599) [`303f1ba`](https://github.com/Oscaner/skills/commit/303f1ba2dbeea6c11a0f21a53e1d882b90f82f73) Thanks [@Oscaner](https://github.com/Oscaner)! - `--cutover` takes over any dead holder, a killed attempt is counted rather than booked, and the
  dispatch refusal and the preview read one answer.
  
  - **The takeover is wired, not rebuilt.** The gate's authorization threads through `occupy` to
    `InFlight`'s existing stale takeover, so a dispatch carrying `--cutover` over a record whose
    holder is gone clears the carrier through `Lock.discardCarrier()` and proceeds; without the
    flag the same record is still refused. The record whose holder is gone is one of the shapes
    the takeover already closed on — a dead pid, an unreadable record with its carrier still on
    disk, a carrier left with no record behind it — and every one of them is taken over now. What
    is threaded is the authorization, never the bare flag: `occupy` receives two named answers,
    `authorized` and `booksAbort`. `authorized` is liveness alone — this record is not a live
    holder — so a dead record naming another round is taken over as well; `booksAbort` is
    identity, so only a takeover of this round's own killed attempt increments
    `harnessAbortCount`.
  - **The killed attempt is counted, not booked.** `Ledger#recordAbort` becomes the one writer of
    `harnessAbortCount`, called from the takeover path before the child starts; the killed attempt
    books no `waves` row, exactly like a refusal does — a round is booked when `occupy` returns
    `ran`, and a round killed by the harness returns nothing. The three shapes above are all
    taken over; only the one whose record names this round is counted, which is why a carrier
    swept with no record behind it counts nothing — no attempt was killed for the counter to book.
  - **One answer per state.** The occupancy hold's refusal (`Cli#reportHeld`) prints the stale
    word instead of the identity sentence for a dead pid, and the preview's held block
    (`Preview#heldBlock`) stops printing a `lock:` row and a takeover hint for that state: the
    status rides the `in-flight:` row of `checked:` alone, once per preview output. Those are the
    two faces a dispatch and a preview reach, and both read the same `InFlight.inspect` answer;
    the structure leg prints through the same dead-holder sentence (`Cli#heldReportOf`), the
    stale word has one filler (`Words#inFlightStale`), and the lock layer gains no liveness read.
    A live holder keeps its identity sentence on every face. A record that is absent while its
    carrier still stands is a state of its own: the `checked:` row prints `carrier-only` instead
    of `free` — `free` is left for a tree no dispatch claims — so a preview over that tree without
    `--cutover` takes the held face and prints no `would record:` row, while the same preview
    carrying `--cutover` forecasts the sweep and the row the real dispatch does land; the real
    dispatch's refusal says the same thing with the flag it takes to clear the residue. That row
    states the fact alone; the step out of it — re-run with `--cutover` — is appended by the face
    that prints it, only while the request carried no flag, so a forecast or dispatch that already
    passed `--cutover` names the residue without reading the flag back to itself while a flagless
    run still names the way out. Where the line leg refuses that same request, the preview answers
    the line refusal first, the order the dispatch itself takes: the occupancy is never reached, so
    the carrier word's `--cutover` step would sweep nothing.
  - **The retired promise leaves the source.** No comment in `run/gate/authority.ts` or
    `run/dispatch/` says a killed round is folded into the ledger any more, each deleted half is
    replaced by the shape that holds, and the `COUNTER_ZERO` note states the truth again now that
    one of the counters it names has a writer.

## 4.28.0

### Minor Changes

- [#595](https://github.com/Oscaner/skills/pull/595) [`370c322`](https://github.com/Oscaner/skills/commit/370c322a06a7217ada44d4d5906e14720cd55fe9) Thanks [@Oscaner](https://github.com/Oscaner)! - The charter's decision ledger becomes an index of single-assertion rows whose reasoning lives
  in linked record files, and the dependency graph's hand-written second copy retires with it.
  
  - **The declaration set retires and gains.** `## Dependency graph`, `Hard edge`, `Soft edge`,
    `Graph legend` and the overall's `## Rejected approaches` leave
    `declaredRegistries.overall`; `### 设计决策留存` stays as a legacy `optional` facet — its
    `registration` face row survives, because a face row whose anchor names no element derives no
    role and would turn the old heading's lines into prose-shape findings — and `## Decision
    index` joins as a `home: section` element with the columns `#` · `Decision` · `Ruling` ·
    `Status`. The Phase-inventory columns rename `Scope` → `Conclusion` and `Acceptance
    criteria` → `Record`, a decision row's `#` cell is the address itself, and the new `Phase
    record cell` declares the phase row's own. `Home` loses `graph`; `Walk` loses `graphEdge`.
  - **The judgments the new shape owes.** `decision-index-row-shape` fixes the index's header and
    row width, and `phase-inventory-row-shape` holds the Phase-inventory table to the same two
    arms against its own seven-column set — the header arm is load-bearing, because the parser
    takes the `Record` and `Dependency` cells by header name, so an old header would otherwise
    switch the record and dependency faces off while the contract reported nothing; `decision-id-unique` holds the marker to one row per index;
    `decision-address-unique` holds one ruling to one resolved file, compared by parsed file
    identity so a repo-root spelling and a doc-relative spelling of the same path still collide;
    `dependency-cell-grammar`
    reads the RAW dependency cell, because its annotations are free text and no declaration can
    carry that grammar; `record-not-doc-root-entry` refuses a record link naming a direct entry of
    a document root, since that entry reaches the world scan's non-recursive read and is
    discarded there.
  - **The existing legs widen to the record face.** A record address is the same `markdown-link`
    ref kind the plan and spec cells already declare — `RefKind`'s member set is unchanged, and
    the whole-cell link shape lives in `valuePattern` (`^\[[^\]]+\]\([^)]+\)$`) because the
    judgment plane holds no refKind → shape map. The cell locators are value-independent, so a
    blank cell is located and judged rather than silently skipped. A record address is exempt from
    the sibling scan (its basename is never in a doc family) and keeps its own halves:
    `file-existence` plus the direct-entry ban.
  - **The skeleton agrees with the declaration in what it emits and what it samples.** `##
    Dependency graph` and `## Rejected approaches` stop being emitted and `## Decision index`
    arrives with the renamed Phase-inventory header; the graph truth rows give way to the status
    truth row, the sample decision row and the sample phase rows compose their addresses from one
    marker, and the sample targets are whole-cell angle-bracket placeholders — the shared
    placeholder form the link judgments skip, so a generated charter is never refused for naming a
    file that does not exist yet.
  - **The parser and the hollow check register the new table in one batch.** `OverallParser` reads
    the `## Decision index` table and `ChainPhase` gains `recordCell`; `OVERALL_TABLE_NAMES` names
    the index on that same batch, so the new table is not the one section in seat with zero data
    rows and no report. `FaceMap.rows` and `FaceMap.roleIn` accept an injected registry set, so a
    judgment can ask what removing an element reports.
  - The charter's criteria body renames its assertion faces to the table it now judges —
    conclusion, dependency cells, record, status — and leaves the boundary, change-record and
    ledger criteria as they were.
  
  **Migration — what an old charter needs before it passes again.** The `Phase inventory` header
  must carry the new column names — a header that keeps `Scope` / `Acceptance criteria` is
  refused once, on the line, instead of silently losing the record-address and dependency
  judgments — and each row's `Dependency` cell must state the clause grammar
  (`depends-on <target>（hard|satisfied：<annotation>）`, or `‖（<annotation>）` when nothing blocks
  it) instead of the retired arrow form; each row's `Record` cell must be one whole markdown link
  to an existing record file, written as a bare relative path, never a file sitting directly in
  `docs/kairos/{overalls,specs,plans}/`. `## Dependency graph` and `## Rejected approaches` must
  go — their edges belong in the `Dependency` cells, their prose in records — and the decision
  prose moves into `## Decision index`, whose `#` cell carries the record link and whose `Status`
  cell holds one of `accepted` · `superseded` · `deprecated`. The index itself is `recommended`
  rather than required, so a charter that never wrote one is not refused for its absence; a
  charter that wrote its dependencies inside the graph section is refused for the section, because
  the heading now has no declared face. No migration tool ships: records are the author's to
  place, and their file names are nobody's rule.

## 4.27.0

### Minor Changes

- [#585](https://github.com/Oscaner/skills/pull/585) [`20a164b`](https://github.com/Oscaner/skills/commit/20a164baf1f2371592b55bca88c1b07071365132) Thanks [@Oscaner](https://github.com/Oscaner)! - The dispatch table's key domain is spelled once as a TYPE: `SLOT_WORDS` derives `SlotWord`, and both faces of `DispatchTable` key off it.
  
  - `env/process/host.ts` — `SLOT_WORDS` is the one spelling of the target-type words as a type, and `DispatchTable.review` / `DispatchTable.fix` both key their rows by the derived `SlotWord`. Both names stay module-local: the tuple is `DISPATCH`'s key domain, not the home of the target vocabulary (that home is the identity module's `TargetType`), so nothing outside this file keys off either. The value rows still spell their keys as literals: an `as const` table needs literal keys, and those rows are exactly what `satisfies DispatchTable` checks — deriving them would leave the check with nothing to check. A tuple word changed at the type face while the values keep the original now reds at that `satisfies`.
  - `run/dispatch/frame-assembly.ts` — `REVIEW_SLOTS` / `FIX_SLOTS` keep their names and comments as PINS, one per keyed face, not a second copy of the rows. A target-type word added to the vocabulary and missing from the table now fails at the pin instead of at the index below — the error's location moves, it is not covered, and a word dropped from the vocabulary passes both sides.
  - The leaf property is unchanged: `env/process/host.ts` still imports nothing, so the host contract stays replaceable without dragging the identity vocabulary in.

- [#584](https://github.com/Oscaner/skills/pull/584) [`b6fcd54`](https://github.com/Oscaner/skills/commit/b6fcd54560de60553a5495bbe3b99f6694f70259) Thanks [@Oscaner](https://github.com/Oscaner)! - The fix dispatch face answers: `DISPATCH` gains a `fix` row set keyed by the target type, and `dispatchSlotOf` becomes exhaustive over the round phases — the fall-through `return null` retires because every phase now has an answer.
  
  - `DISPATCH.fix` — the code-fix group (`wave` · `branch`) points at `mattpocock-skills:diagnosing-bugs`; the docs-fix group (the document targets) answers an explicit `none`, so "this target's fix face carries no reference" is a value rather than the absence of a face. The row type is its own discriminated union, not the review row's ref-only shape.
  - `REF_KEYS` gains `mattpocock-skills:diagnosing-bugs`; the install roster is unchanged, since the key's namespace is an already-declared row.
  - Code-fix child prompts now open their single positional with the debugging discipline's per-harness form; docs-fix prompts are byte-identical to before.
  - Both existing exercise arms widen to the new rows: the orphan-slot arm covers the fix rows, and the per-harness roster derives its members from the fix face's referenced group as well.
  - The prose that explained the retirement changes with it — the dispatch table's comment, the slot resolution's comment and its caller's doc comment, the assembly pin's file header, its inline comment and its test title — each now states the surviving rule: the fix face carries a reference on the node targets and none on the document targets.

- [#584](https://github.com/Oscaner/skills/pull/584) [`2962af6`](https://github.com/Oscaner/skills/commit/2962af678dd82031984b6a4106b3a3110a04cbd8) Thanks [@Oscaner](https://github.com/Oscaner)! - `--round` retires: the flag had no reader, and a flag nothing reads teaches its readers that it does something.
  
  - The declaration's both sides go together — the argv channel's row and the `review` key set's entry that referenced it. The existing channel-closure arm guards the pair: leaving either side alone turns it red, because an orphan channel row and a key naming no row are the same defect from opposite directions.
  - The parse face changes from silent to loud: a call carrying the flag used to be accepted with its value discarded, and now exits non-zero with a usage refusal that names `--round`. That half is what a consumer is most likely to meet.
  - The publish face follows: the shipped README's option example names a declared key instead (`--recover`), in both languages, so the two stay the same shape.
  
  The round and its attempt stay ledger-derived — `--round` never fed them, which is why deleting it costs no capability.

## 4.26.0

### Minor Changes

- [#577](https://github.com/Oscaner/skills/pull/577) [`10a6033`](https://github.com/Oscaner/skills/commit/10a6033fc8842a30542beeba42f551015358c969) Thanks [@Oscaner](https://github.com/Oscaner)! - `cdd init` installs one upstream instead of two, and every reference key the engine dispatches
  is now resolved before the round starts.
  
  - **The install roster loses its superpowers row.** `env/provision/plugins.ts#PLUGINS` no longer
    carries the `superpowers` entry, so `cdd init` installs `kairos` and `mattpocock-skills` and
    prints one step fewer; the step count is derived from the roster, never declared. **Migration:**
    an already-installed superpowers needs no action — the row's absence removes it from future
    installs and updates, and nothing reads the package at runtime.
  - **`REF_KEYS` loses the superpowers family.** `superpowers:brainstorming` ·
    `superpowers:writing-plans` · `superpowers:finishing-a-development-branch` leave, and
    `mattpocock-skills:pr` joins the remaining mattpocock keys; every `kairos:` key is
    unchanged.
  - **A new pre-dispatch station, `skill-ref`.** `run/gate/preflight.ts#PreFlightGateName` gains the
    value beside `no-host` · `carrier` · `dispatch-input` · `artifact`. Every dispatched key is
    resolved against the install roster through `PluginRoster`, which owns the one reading of
    "which row owns this reference": a key that resolves to no row prints `refused: skill-ref` and
    the dispatch does not happen. Prose that counted the stations now enumerates them instead.
  - **`Presence` gains a fourth value, `recommended`.** A `recommended` section is projected into
    the skeleton of the phase-spec, single-spec and overall families as a heading plus one `:::fill`
    line — `## Rejected approaches` is the first such section — and the presence invariant does not
    judge it filled. The plan family does not carry it.
  - **`SELF_REVIEW_OBLIGATIONS` grows from eight rows to twelve.** `alternatives-before-design` ·
    `facets-before-filling` · `count-is-not-identity` · `one-todo-per-sentence` join the shared
    registry, each an imperative sentence plus at most one consequence and no checker.

## 4.25.0

### Minor Changes

- [#570](https://github.com/Oscaner/skills/pull/570) [`feaf301`](https://github.com/Oscaner/skills/commit/feaf301653e28ebe351b8c3d5ece9c804e06c128) Thanks [@Oscaner](https://github.com/Oscaner)! - The document reviews move from the engine's renderer to a shipped review procedure, and the CLI
  loses its issue face.
  
  - **`cdd-docs-review` takes the retired `cdd-report` seat.** The roster stays six — five
    orchestrators plus one document-review procedure, the count unmoved by the swap; `cdd-report` and
    its reference key are off the tree, and the reference set and the two repository issue forms carry
    the new name. The engine now ROUTES all four document target types (`plan` · `phase-spec` ·
    `single-spec` · `overall`) at `kairos:cdd-docs-review`, so a document review's child receives the
    procedure's prefix instead of carrying the criteria in the prompt alone; the `wave` and `branch`
    rows keep resolving the code-review skill, because a wave is judged by the code it changed. What the
    procedure JUDGES is the procedure's: the eleven lens questions (plan's three, spec's three, the
    charter's five) are stated in that skill and nowhere else, so the prompt never prints a second
    copy of a sentence the procedure owns.
  - **`cdd issue` is gone.** The CLI is seven subcommands — `implement` · `review` · `fix` · `base`
    · `schema` · `board` · `init` — and `--help` answers so. The renderer, its stdin contract, the
    issue-type word table and the `issue-report` outcome are off the tree together; a script that
    still calls the retired verb gets the ordinary unknown-command refusal. Nothing else about the
    dispatch, schema, board or init faces changes.
  - **The published engine package ships one template fewer.** `templates/report/issue-body.json`
    no longer travels with `@oscaner-skills/cdd-engine` — the package's shipped files are its build
    output alone — because rendering an issue body was the engine's job only while the engine owned
    that skill. The template itself still exists in this repository's root and still generates the
    two issue forms; a consumer who imported the engine's copy loses it with no replacement, since
    the file is repository automation, not part of the CLI's contract.
  - **A document review's criteria list is a reference table, not a question list.** Where the
    numbered list under `**Criteria — <type>:**` used to print each lens row's question sentence for
    every target type, it now prints `1. <id> (<lens>)` on the four document faces and leaves the
    sentence to the procedure. The `wave` and `branch` prompts are unchanged — they still print the
    question beside its number — and the row ids, the lens labels and the `lens` word a finding
    carries are the same enum either way, so a finding graded before this release keeps its lens.
  - **The architecture diagram counts seven commands.** Both language sources of
    `docs/diagrams/src/architecture.*.json` tag the engine card `7 commands` / `7 条命令` and name
    the enumeration in the same order the CLI prints it, so the diagram no longer shows an `issue`
    face the binary does not have.

## 4.24.0

### Minor Changes

- [#566](https://github.com/Oscaner/skills/pull/566) [`1a15d3a`](https://github.com/Oscaner/skills/commit/1a15d3acfc8716835deddd0fd6cd9dccc5ed78f4) Thanks [@Oscaner](https://github.com/Oscaner)! - The orchestrator's ruling sidecar is prose, a finding carries no `id`, and `cross-doc-chain` no
  longer reads a `parent-version` pointer.
  
  - **The ruling sidecar is prose.** A fix dispatch reads its rulings from
    `<line>-<op>-<n>.c<N>.rulings.md`, in the directory of the review carrier it answers. The engine
    answers whether the file exists and what its path is, and holds no opinion about what it says: no
    key set, no schema, no finding membership. The `Rulings` value class, its two record types and
    its two vocabularies are off the tree, and the ledger's three ruling members with them; the
    `rulings` / `regrades` cells an older progress document already carries stay on the row and are
    read by nothing.
  - **An unrenamed sidecar is never read again.** The retired `<line>-<op>-<n>.rulings.json`
    spelling — and the `.c<N>.rulings.json` the release before this one rendered — belongs to no
    artifact kind at all, so it attributes to nothing: the ledger lists it among the workspace's
    unattributed names and the fix dispatch prints `INPUT_RULINGS: none`, with no refusal on either
    face. The engine never moves and never rewrites an artifact, so the rename is a one-time action
    you run by hand; both READMEs carry the command.
  - **A finding has no `id`.** `FINDING` (the child's own table schema), `RoundFinding` (the
    conclusion and cross-round read face) and `RequestedFinding` (the completion judgment's input)
    all drop the key. A carrier that still writes one keeps it as a cell nobody reads: a finding is
    identified by its position in the requesting carrier's `findings` array and by its `summary`.
  - **A disposition pairs by ordinal or by summary.** The key is the finding's one-based ordinal in
    the requesting carrier's `findings` array (`"1"`, `"2"`, …) or its `summary` text verbatim, and
    both READMEs state the two forms. One row answers one finding: when two findings resolve to the
    same key — the same summary, or a summary that spells another finding's ordinal — neither is
    covered, and the refusal names the pair on a `conflict:` row. The criterion and the count read
    the one occupancy table, so a `done` round never prints zero counts.
  - **An ordinal-keyed table is ordinary, a summary-keyed one is the compatibility face.**
    `FIX_LEGACY_INPUT` now reports that at least one disposition paired on the finding's summary and
    names the ordinal as the direct form; a table keyed `"1"`…`"n"` records no such observation,
    because it is what a current carrier produces rather than a trace of the retired column. A
    disposition keyed by a retired `id` (`"F1"`) is not a third form and covers nothing.
  - **The dispatch prompts carry the same key contract.** The `**Dispositions:**` sentence in
    both the `fix` and the `docs-fix` band names the two legal keys and the shared-key refusal the
    criterion answers, and the `**Rulings:**` sentence beside it names a ruling's finding by that
    same key — the one-based ordinal in the requesting carrier or the summary verbatim — stating
    that `section` only disambiguates. A render pin holds both bands to both sentences.
  - **`cross-doc-chain` loses its phase-spec arm.** `parent-version` leaves `PHASE_SPEC`'s element
    table together with the head-token read it depended on, so the invariant judges two chain roots —
    the overall's phase inventory and the plan's same-slug identity document — instead of three. A
    phase-spec that still carries `parent-version:` is neither refused nor read: the key is nobody's.
    `RefKind`'s `version-lineage` member stays, since other registry elements name it.

## 4.23.0

### Minor Changes

- [#562](https://github.com/Oscaner/skills/pull/562) [`78f8f47`](https://github.com/Oscaner/skills/commit/78f8f47d3e6f5b88b79195780296bb8537bd3d00) Thanks [@Oscaner](https://github.com/Oscaner)! - A round record now states how the round ended, and a round's ending is a recorded fact instead of
  a value inferred from a status word.
  
  - **New optional keys.** `end` carries `cause` (`completed` · `child-exit` · `spawn-failure` ·
    `over-budget` · `stalled` · `signal`), `logPath` and `logTail` (the tail holds the last 20 lines
    or 4096 bytes, whichever binds first, or states that the coordinate could not be read);
    `docGrowth` carries `added` and `removed`. Both keys are optional and an absent key is an absent
    fact — an older record keeps no key, and nothing backfills `completed` or `+0/−0`.
  - **The capsule's report changed.** A round's status word is its carrier's own conclusion —
    `status: BLOCKED` means the carrier declared it, never that the child died. A round that
    stopped (`end.cause` short of `completed`) keeps that word, `APPROVED` included, prints one
    `reason:` row and no `next:` row, and exits 1; a round whose carrier declared a failure prints
    the same failure shape whatever its ending. The `reason:` row's cells are joined by ` · ` in a
    fixed order — the stop word, the round's ending sentence, then the log coordinate behind the
    fixed `log: ` prefix — and a ` · ` inside the ending sentence is rewritten to ` / `, so a
    row's own cells never come from prose. A succeeded round with a hop keeps `next:`, and its
    `reason:` row now carries the ending's `log: ` coordinate after the hop's own reason. The
    exit code and the summary row now follow whether the round failed, not which status word its
    carrier holds. A completed round with no carrier prints the word table's absent-carrier
    sentence instead of a blank slot, and a record carrying `docGrowth` prints `doc: +N/−M` after
    the summary row and before the route rows. `cdd board` prints no `reason:` row and keeps
    `next: (none)` when it has no hop; with a hop it prints `next: <value>` and `reason: <reason>`.
  - **A carrier on disk that does not parse is a carrier, not an absence.** The ledger's carrier
    lookup answers a coordinate from three states instead of two: the record's own `carrierPath`,
    then the finalized carrier, then the draft the round wrote — and only a MISSING file reads as
    absent. A file that is on disk while its JSON does not parse now answers ITS OWN path, where it
    used to answer the empty coordinate that also meant "this round wrote no carrier". Four readings
    move with it: the capsule's `handoff:` cell prints that path instead of the absent-carrier
    sentence; `cdd board`'s artifact list gains a row for a broken review carrier (it can name the
    coordinate now); its orphan list loses one, because a carrier on disk whose name carries no
    round identity and whose bytes do not parse now reads as claimed; and a fix round's requesting
    carrier resolves instead of landing on the absent side — the findings it reads stay empty, so
    the dispositions a fix round owes are unchanged. The round-token content cell is unchanged: it
    parses the JSON itself, so a broken carrier still reads `NO_CARRIER` there. The absent-carrier
    sentence therefore means exactly one thing now — this round wrote no carrier. Older records are
    untouched: a carrier that is not on disk (never written, or deleted since) still reads absent,
    `carrierPath` stays optional, and nothing is backfilled.
  - **A new status word.** `UNREAD` joins the carrier statuses for a judge round whose carrier
    cannot be read, so "the conclusion was requested" and "the carrier handed none over" no longer
    share a spelling.
  - **Four materials, delivered as material.** A wave round's brief ends with up to three extra
    paragraphs in fixed order: `refs:` (the resolved/unresolved counts, then each unresolved token
    of the document the round judges with its host line, after an em dash and joined by `; `),
    `reach:` (the tokens this round changed that other lines still mention, their line list capped
    at 12 and followed by `… · <N> total`), and `hot:` (one row per document section that has
    accumulated three or more findings across rounds — keyed on the carrier's own `section`, which
    together with `line` now reaches the read projection instead of being dropped there, so a
    finding written without `section` takes no part in the aggregation). `--dry-run` prints the
    same `refs:` table for the same document, and the capsule prints the `doc:` growth row for an
    already dispatched round. None of the four adds a gate or a rule-table row.
  - **No `undefined` on the refusal face.** A `--recover` request that reaches the double-gap leg
    prints one declared sentence under the bare `cdd <verb>:` anchor.
  
  The `[#561](https://github.com/Oscaner/skills/issues/561)` hotfix — `LifecycleReads#touchedDoc` binding the path the document line actually binds
  — ships as its own `patch` entry in `.changeset/hotfix-touched-doc-path.md`; this changeset does
  not restate it.

### Patch Changes

- [#562](https://github.com/Oscaner/skills/pull/562) [`16ca36a`](https://github.com/Oscaner/skills/commit/16ca36a7c4f0bde62655f9e2a5238c1c1daf6e59) Thanks [@Oscaner](https://github.com/Oscaner)! - `LifecycleReads#touchedDoc` now measures the path the line actually binds (`frame.doc`, falling
  back to `planPath`) instead of the plan alone.
  
  A `fix` round binds the digest it produced so its own bytes are not read as an out-of-round drift
  when it closes. On a `phase-spec` line with no plan yet, `planPath` is `null`, so the old
  measurement answered `false`, the binding was skipped, and every clean fix was reopened as
  `doc-drift` — a line could never close on its own fix. Measured on P46's spec line: every fix
  with no blocker printed `next: review · reason: doc-drift`.
  
  The caller-level test this defect asks for (a doc-line fix that edits its document must close)
  landed in this branch: the read level in `run/advance/__tests__/reads.test.ts` (the `touchedDoc`
  unit test pins the doc branch, the `planPath` fallback and a foreign path) and the routing pair in
  `run/advance/__tests__/advance.test.ts` (an edited document's fix lands in the closed class with
  its `reason` reading `closed-line`, an unedited one reopens the line as `doc-drift`).

## 4.22.0

### Minor Changes

- [#550](https://github.com/Oscaner/skills/pull/550) [`e04fa80`](https://github.com/Oscaner/skills/commit/e04fa806f09d4a118dd0203e2cc18a95bbf23425) Thanks [@Oscaner](https://github.com/Oscaner)! - A document's version becomes a **derived read**: the newest row of its `## Change history`
  register is the version, and the front-matter `version:` key answers only when the register
  declares no version at all. `docs/grammar/lineage.ts#Lineage` is that read — `versions`
  collects the version token from every body row's first cell whatever the row's width,
  `versionOf(declared)` answers the newest of them in numeric order (`v0.10` outranks `v0.9`),
  and `Lineage.rankOf` owns the one ordering expression the doc plane has (`Invariant.versionRank`
  now delegates to it). The section is located through `namesChangeHistory`, the predicate
  `docBodyOf` already strips with, so the body projection and the version read cannot disagree
  about where the register starts.
  
  **Two rules retire, so no dispatch is refused for a bookkeeping mismatch any more.**
  `change-history-latest-matches-front-matter` and `front-matter-version-in-lineage` leave whole —
  their registry rows, their classes, their fixture cells and the `membershipVersions` helper — so
  the registry reads 29 doc-scope rows + 2 ledger-scope rows, and the module header that
  enumerated the change-history family no longer names them. What survives judges sentences and
  order: `change-history-version-unique` · `change-history-newest-last` ·
  `change-history-row-shape` · `change-history-header-columns`.
  `CrossDocChainInvariant.#parentLineage` migrates onto the same read (`Lineage.versions`, the head
  key included when declared) with its member set unchanged — a parent whose newest row
  hard-wraps still contributes its token — and `Boot.docFactsOf` reports `Lineage.versionOf`, so
  the board's version cell reads the register and a document carrying no head key still has a
  version. Where the two faces must agree, the projection is membership: `docFactsOf`'s answer is
  always a member of the lineage set.
  
  **The generated skeleton stops emitting `version:`.** `RegistryElement` gains
  `skeleton: "emit" | "omit"` (absent means `emit`); the four `version` rows and `parent-version`
  declare `omit`, `Projector.#frontmatterSlots` reads that cell instead of its hardcoded
  `parent-version` skip, and `SkeletonAssembler.#frontmatterTruth` loses its `version` case. Each
  skipped key states its reason beside its own row. The four `version` rows also relax
  `required → optional`, so an existing document keeps its key and the old `^v\d+\.\d+$` domain
  still judges it — dropping the key is a new-document effect only.
  
  **A refusal delivers the shape it knows.** `presence` prints the element's declared
  `valuePattern` verbatim plus the nearest heading literal above its declared location — `missing
  required element: Acceptance entry — the declared shape is ^- \` under ### Acceptance criteria`
  — and the two unreadable cells answer with the other half alone (a location starting at the
  document root has no heading to name, an element declaring no pattern has no shape half). A task
  block's missing field names the `#### Key` heading rather than a bullet line that could never
  satisfy a heading-shaped section. The trigger surface is unchanged: a bad entry mixed in among
  conforming ones is still zero findings, because the locator filters rows by shape.
  
  **The plan skeleton carries fill shapes rather than slot names.** `#### Files` emits
  `:::fill file-path-or-slice-dir/` — a file token, or a slice token whose trailing `/` sits
  inside the placeholder the author replaces, one slot line and no sample row, so the form the
  reader admits is the form the fill teaches. The acceptance entry emits
  `- \`:::fill subject\` — :::fill claim`, so the declared `^- \`` shape survives a filled line.
  
  **`single-create` admits the slice form.** Its domain is token identity over two written tokens:
  a file (no trailing `/`) and a slice (a trailing `/` behind at least one non-empty segment, so
  the bare `/`, an empty segment and a `<slug>/` pattern declare no location). It still judges the
  two things a plan's own text can contradict — two `Create:` claims on one token, and a `Create:`
  landing after an earlier claim on it — and it still does not judge which file inside a slice
  belongs to which wave, because that question needs the code to exist. `FileDeclarations` gains
  the reading that admission needs: segments split outside parentheses and inline-code spans, and
  a segment that STATES a label owns itself and every bare continuation after it, whatever that
  label claims — the vocabulary decides the claim, never the ownership, so a `测试` / `Tests:`
  grouping label lends its test list `none` rather than the `Create:` from further back. A
  parenthetical span claims nothing and re-labels nothing after it — a path drawn from a citation
  no longer enters the claim set.
  
  **The shipped prompts follow the read.** The `docs-fix` round's change-history entry now states
  that the newly added row *is* this version and that only a document still carrying the head key
  gets it bumped alongside. The wave-review Scope axis reads a `**Files:**` entry as a slice token
  when a trailing `/` sits behind a non-empty segment, and a brief declaring one makes the declared
  surface the whole subtree beneath it; the attribution clause for every other file is unchanged.
  The spec axis asks which layer would refute an assertion, so a statement only the implementation
  can refute takes one anchor at most or belongs to the plan. The `doc-drift` comment family —
  `Pipeline.#docDriftOf` · `Pipeline.#reopenedRoute` · `frame.ts` · `line-phase.ts` ·
  `line-rows.ts` · `drift-station.ts` · `lifecycle.ts` · `brief.ts` and the ledger's `doc_hash`
  prose in `Ledger` / `ReviewedIdentity` — calls what a review binds a **digest**, because it
  always compared `docBodyOf` output and never a version label; `DocFacts.version` and
  `BoardDoc.version` describe the derived read in the same batch.

## 4.21.1

### Patch Changes

- [#542](https://github.com/Oscaner/skills/pull/542) [`254c340`](https://github.com/Oscaner/skills/commit/254c3408a766c233dcb2eb4cba48d4d8b42dc6ed) Thanks [@Oscaner](https://github.com/Oscaner)! - Fix the entry guard so the published `cdd` bin actually runs.
  
  A package bin is installed as a symlink — `node_modules/.bin/cdd` → `dist/bin.js` — so
  `process.argv[1]` is the link while `import.meta.url` is its target. The guard compared
  `path.resolve` of the two, answered "not the entry" for every consumer invocation, and the
  process exited 0 having printed nothing at all. 4.21.0 shipped with that: `npx cdd-engine`
  and `./node_modules/.bin/cdd` were both silent no-ops.
  
  The question is now answered on resolved paths (`realpathSync` on both sides), so the link
  and its target are the same entry.
  
  `check:dist-smoke` grew the arm that would have caught it: it runs the built entry twice —
  directly and through a symlink — and asserts both print the same non-empty skeleton. Exit
  code alone was the reason the old arm stayed green while doing nothing.

## 4.21.0

### Minor Changes

- [#537](https://github.com/Oscaner/skills/pull/537) [`e37b88f`](https://github.com/Oscaner/skills/commit/e37b88fcd2d06abadd67c6d86ae5a1dd33326537) Thanks [@Oscaner](https://github.com/Oscaner)! - Rebuild three engine segments on the new tree: the run fact layer (`run/ledger` — round
  identity, lines, reviewed versions, rulings, artifact reads) and the run gate (`run/gate` —
  the one closed gate row set shared by the structural legs and the four pre-dispatch stations,
  the tree-level refusal fact with its two expiry triggers, and the takeover's three legs),
  `env/provision` (the harness install/update sequence behind one declared step plan, plus
  `Env`'s fifth segment), and `docs/judging` + `docs/skeleton` (the review criteria and lens
  tables, the completion criteria, the wave-width ceiling and the task graph, the four skeleton
  families, the rule table and the invariant family it points at, the judgment coordinator, the
  locator engine, the reference lint, the path grammar, the document index with its
  proven-closure reading, and the downgrade note's one display composition). The parity harness
  gained a named-deferral state over a declared registration table, and its entry placeholder
  driver retired. One consumer byte moves, and it is declared here: the tree-level refusal
  record's `detail` cell carries the gate's own conclusion as data (the closed reason word, the
  row's first finding line, or a dispatch station's own body) instead of the render-time
  sentence, and `cdd board`'s `refused:` row prints that cell verbatim — so for a record the gate
  writes the row reads in the gate's vocabulary. The holder facts the old sentence folded in
  (pid · command · started · uptime) remain on the board's own `in-flight:` row, which already
  states them once. A second consumer byte moves on the same face, and it is declared here too:
  the dispatch prompt's first line is `$version <n>` — `surface/render/templates.ts#PromptBandsRenderer#bandOf`
  places that line as the band's first fixed cell, where the retired assembler opened with the
  shell's own first line — so every dispatched prompt of the four work modes and the review
  family now opens with the band contract's version. The value is unchanged (27); only the line
  moved. A reader comparing two engines' prompts therefore sees one added first line per band,
  and nothing else in the band's bytes. A third consumer byte moves, declared here as well: `cdd board`'s `next:` line (with the `reason:` row beside it) on a workspace whose recorded revision cell carries a coordinate that is not the reviewed document's path. The retired drift gate compared that cell's coordinate with the document's path as one half of the revision identity; the gate here compares the two digests (the recorded revision and today's reviewed body), so a face reopens only when its document really moved. Where the two answers part: a document line whose cell holds something other than the document's own path reads `drift` under the retired gate — its closed face reopens and `next:` names the topmost recorded document, whose bytes had not moved at all — while this tree reads the facts and prints the waiting face's own round. That is the shape "a closed, unmoved document line above a face that is still waiting", met whenever the coordinate layer and the document's path disagree: a recorded revision whose coordinate is a line word, or a document whose recorded path is no longer the path it is read at. Which engine writes which coordinate: every released engine through 4.20.0 records the document's path in that cell, this tree records the same one, and the cells that carry a line word were written by the rounds this tree's own writer booked before this fix, when the booking had no coordinate to hand over at all (`run/ledger/ledger.ts#recordDocReview` banked the line word, and `Lifecycle#bindReviewed` had nothing else to give it); the booking now passes the document's own path, pinned at the cell (`run/ledger/__tests__/ledger.test.ts`) and at the call site (`run/advance/__tests__/advance.test.ts`). The cell itself therefore does not change shape between a released engine and this one. The same rule holds one row over: a `brief-revision` cell's `plan` layer is the plan the brief renders from — the layer every released engine recorded — and the booking now passes that plan path (`frame.planPath`) instead of the landed carrier's own name for one dispatch, pinned the same two ways; no board or prompt line reads that layer, so it is a recorded coordinate returning to the shipped shape, not a moved consumer byte.

### Patch Changes

- [#537](https://github.com/Oscaner/skills/pull/537) [`1f90fb5`](https://github.com/Oscaner/skills/commit/1f90fb58b33a88b4bfb1619c81ff98f229605041) Thanks [@Oscaner](https://github.com/Oscaner)! - Flip the engine's release entry onto the rebuilt tree and retire the old one. The build target
  (`tsconfig.build.json`'s `rootDir` / `include` / `exclude`), and with it the source the compiled
  entry is built from, now reads `packages/cdd-engine/src/`; the publication face is unchanged —
  `bin` still resolves `./dist/bin.js`, `main` / `exports` still name it, and `files` still ships
  `dist/` and `templates/`. The parallel tree the rebuild grew beside it is deleted whole — so the
  four slices (`env/` · `docs/` · `run/` · `surface/`) are the only tree the published binary is
  compiled from. The flip moves no consumer byte: every command, flag, rendered line and refusal the
  engine prints is the one the old tree printed, and the parity reconciler held that account
  until the reconciliation corpus and its harness were retired in the same step. The declared
  changeset level is `patch` for that reason — only the release entry and the build target
  move here; the consumer-facing byte moves ride the phase's `minor` declarations, not this
  one.

## 4.20.0

### Minor Changes

- [#528](https://github.com/Oscaner/skills/pull/528) [`2ed536a`](https://github.com/Oscaner/skills/commit/2ed536a9f43ee697bea0e6476f018a7329ef037c) Thanks [@Oscaner](https://github.com/Oscaner)! - Takeover becomes an authorization of two facts, and the `single-home` rule retires (P44).
  
  `--recover` still never crosses `alive === true`: a live holder is refused, and a vanished
  target is never grounds for an automatic release. What changed is the authority behind the
  flag. It used to ride a structure leg the dispatch could skip; it is now the **conjunction**
  of two readings — the `in-flight:` row present in the seam's `checked:` face (the in-flight
  gate ran and passed) *and* a non-null `InFlight.staleState()` (the record is genuinely stale).
  Neither reading stands alone: the row is pushed before the refusal it may itself carry, and
  `staleState()` says nothing about the tree-clean gate that returns ahead of it. The judgment
  therefore runs whenever the derived flag is set, refusal or not, and it no longer steals the
  first refuser's verdict — a structure refusal with no landed leg returns `allowed`, so
  `CDD_BLOCKED: in-flight` (with the holder's pid and command) appears only for a live holder,
  `CDD_BLOCKED: tree-clean` for a dirty tree under the flag, and a document-refused tree under
  the flag takes the record over, clears it, and books exactly one `interrupted` abort record
  with no second dispatch. The in-flight gate itself stays judge-only: `acquire` and
  `foldAbort` keep the writes, `session/preflight.ts` gains none.
  
  A held record now judges its **own target facts** — the plan it names and the workspace
  directory of its slug — as two cells on the held branch, with no third boolean: "the target
  is gone" is the derived fold of the cells, stored nowhere, because a folded cell could not
  say which fact read out missing. The fourth state renders through one row
  (`CAPSULE_WORDS.inFlight.targetGone`) with only the cells that read out missing, and one
  choice of takeover hint serves its four readers — the `in-flight:` checked row, the blocking
  report, the board row and the dry-run hint. A record with a live pid renders the held bytes
  whatever its cells read, and `stealable` keeps its one meaning ("the holder is gone, the
  target still stands").
  
  `single-home` retires with its machinery: the `SingleHomeInvariant`, the sentence index (the
  length floor, the Jaccard threshold, the work-item exemption, the 3-gram comparison) and its
  fixture leave the rule plane, so the shape gate's roster is `line-coordinate` ·
  `live-arithmetic` · `change-history-date-shape` and the registry reads 31 doc-scope rows + 2
  ledger-scope rows. A word-boundary scan of the `contract/` and `face/` source planes keeps the
  retired id at zero — the pattern is the kebab spelling, so the ordinary-English prose forms
  (`single-homed`, "one home") live on those same planes without matching it, and they stay off
  the scan's verdict by virtue of the pattern, not by living elsewhere. The selector-coverage
  neighbourhood plant moves to `CrossDocChainInvariant#specChain` (a carrier whose `program:`
  names a planted overall outside its `parent-version` lineage) rather than a second sweep.
  
  Four prompt-plane bytes ride along. Two render text already ruled: the shared `spec-lens` row
  gains S4 ("looks implemented, the implementation looks wrong") and the calibration tail gains
  S5 (report every axis separately, never one "most severe" finding). Two carry a new reading:
  the `spec-consistency` lens row asks a reading **which items it counts and whether those items
  are still on the tree** (the reading/referent drift is that question's answer, never a new
  criterion), and the `cl:own-document` discipline clause bounds a round's write authority to its
  own document set — a review round's half naming the same write set that round's `Read-only`
  sentence names (the prescribed `OUTPUT_*` artifacts, the `findings` carrier among them), since
  "its only write is its `findings` carrier" contradicted the `OUTPUT_REPORT` row every review
  round context prescribes. `TEMPLATE_PROMPT.$version` is their one mechanical signal, and it
  stands at 27 — 26 for the four bytes, one more for the review half's write-set correction.
  Zero new lens labels, zero new tiers, zero new gate names: the lens row and cell counts are
  untouched.

## 4.19.0

### Minor Changes

- [#519](https://github.com/Oscaner/skills/pull/519) [`70d4203`](https://github.com/Oscaner/skills/commit/70d4203c1dd1a41b5b50c1a5f3bd166c9b9d01da) Thanks [@Oscaner](https://github.com/Oscaner)! - `cdd board` now prints each round's `notes` as a count. Every round's note bodies used to be inlined into its progress cell, so a phase board's bytes were mostly prose; the token now stops at `notes +M`, keeps that count exactly where it sat, and appends the same folded rows under a new bool flag, `--notes` (no counted variant). A board rendered with `--notes` is byte-identical to the previous output, a board rendered without it carries the count and no body, and neither form changes the token order (`verb · body · mark · +N · downgrade note · notes +M`) or the one-line-per-token shape.
  
  The closure reading that `doc-contract` receives is now a reader of its own (`ClosedDocument`), enumerated through the same identity index the command preamble already builds; the fence-aware markdown reader and the path grammar moved onto the rule plane — those three legs keep judging.
  
  The pin gate itself retires whole. A document's backticked path, symbol and test title are no longer judged: the criterion row that named the gate leaves `CRITERIA_ROWS` (the rubric renders one row shorter, and the row `face` vocabulary loses its `test` value), a round no longer injects warn rows into a review's `findings`, and the review criteria table carries no engine-authored lens. No flag is removed — `cdd review`, `cdd plan` and the handoff schema are unchanged.
  
  The census face retires whole, grammar included: `contract/census.ts` leaves the tree with its one reader — the `measure-literal` shape row, whose span read of a `census:<id> = <n>` form was the module's only caller — so no judgment reads a `census:` form any more, and a document's counts are writing convention rather than a machine-checked form. The rule declaration surface's seat vocabulary loses its `corpus` value in the same batch: a doc row now declares `dispatch` · `close`, a ledger row `ledger`. The count sentence the spec review rubric and the two authoring skills teach retires its census half with the row — a count carries no mechanical face, a bare integer beside a count unit is the writing convention rather than a refusal, while an arithmetic over live counts is still refused — and the shape gate's single zero-candidate reading passes to `line-coordinate`, so a document whose face map places nothing is still reported instead of read as clean. The retired corpus arms leave their rules with the fixtures they had (a violation reports, a neighbour stays silent, an empty candidate set is measured). Both packages are named in this note: the engine carries every judgment above, and `@oscaner-skills/kairos` ships the changed skill text — the two authoring nodes' `count` line now states the writing convention instead of a form no gate reads — so a consumer installing the released skills stops reading an instruction whose mechanism is gone.
  
  The generated-product comparison keeps one execution face. A diagram source is no longer judged against the artifact committed beside it by a test: `pnpm run emit:check` compares each source with a fresh render of itself, one assertion per leg — the citation multiset and its count, the source's revision pin against the artifact's evidence block, the copy cells, a source's node `tag`, and the retired command spellings (absent from the render). The engine's `DiagramTwin` product readers retire with their only callers, and both architecture artifacts are re-rendered so their embedded engine citation follows the `init` block into `face/cli.ts`. No published file moves — `dist/` and `templates/` are untouched — and no artifact is edited by hand; what changes is where the products are compared, and the artifacts remain the same products, now judged beside their sources.

## 4.18.0

### Minor Changes

- [#512](https://github.com/Oscaner/skills/pull/512) [`aa2f72f`](https://github.com/Oscaner/skills/commit/aa2f72fba631bff5c0ef8d73e04c90f5d1c0fbb5) Thanks [@Oscaner](https://github.com/Oscaner)! - The review face closes on **two severity tiers**. `nit` retires from the write vocabulary: `FindingSeverity`, `CriteriaTier` and the carrier's `findings.severity` enum accept `blocker` | `warn` only, and the third tier survives on the READ face alone (a stored `nit` row keeps its cell and still rolls up to `REVIEW_FIX`). The two criteria rows that carried `nit` stay as rows and are re-graded `warn` — `census:criteria.rows` does not move — so the rubric still teaches where a light observation goes: it is a `notes` line, not a finding.
  
  `notes` becomes a real carrying face: the wave brief lists the previous review round's notes verbatim, and the board's line token appends `notes +M` after the regrade mark. Engine-written prose (dropped draft fields, artifact deviations) moves to the existing soft-violation channel and never rides a carrier's `notes`.
  
  Four new `doc-contract` rows land at `block`, closing the phase's own gate on itself: `single-create` (one `Create:` per path, never later than another claim on it), `dangling-task-ref` (`(Task N)` naming an undeclared task in `Consumes` / `Produces`), `depends-on-cycle` (`DependsOn` edges that close a cycle) and `change-history-newest-last` (the lineage's version sequence must be monotonic — either direction; the id is historical). `RuleDeclarationBase` gains a `seat` column declaring every place a row executes.
  
  Two retractions, which is why this is a minor and not merely an addition: a decision-face document that `line-coordinate` used to refuse for a decimal ratio (`4.5:1`, `2.25:1`, `1.5:1`) now passes, because a coordinate needs a letter before the colon; and `temporal-indicator` retires whole — its row, its class, its vocabulary, its fixtures and its `checked:` line — so a decision-face document carrying `今天` / `仍` beside a symbol passes instead of being refused. The claim-shape vocabulary the authoring skills carry names `line-coordinate` for its narrative shape again, and its `count` shape keeps `measure-literal` · `live-arithmetic`.
  
  One more consumer-visible strictness, and it is a refusal rather than a new shape: a member pin is judged in the file its carrier resolves to — a path carrier by resolution, a bare class name by its single declaration site, zero or several declarers reading as one finding rather than a guess — so a `path#member` or `Class.member` pin whose member lives in another file is refused. Two known edges sit inside that refusal and are registered as such: under a `semi: false` layout, a member body whose members carry no semicolons leaves every member but the first — and the modifiers-led next one — out of the recogniser's member column, so those member pins read as missing members although the file declares them; and a carrier that appears only as a destructuring default value (`const { a = Carrier } = opts`) is read as a binding at that `=`, so it resolves to more than one declaration file and reads as ambiguous rather than as a missing member. The finding's shape and tier do not move, and a data-file carrier (`package.json`) judges nothing.
  
  The re-review gate moves inside the round: a `docs-fix` round re-runs `doc-contract` at its close-out, refuses to advance on any finding the round itself added (a multiset difference over `kind@field@message`), and reuses the existing `contract-violation` cause and `CDD_BLOCKED` channel — no new message shape, no new exit code. `next:` lines and existing refusal messages are byte-identical.

## 4.17.0

### Minor Changes

- [#507](https://github.com/Oscaner/skills/pull/507) [`638f4f9`](https://github.com/Oscaner/skills/commit/638f4f92413f0485784e0f44dca1b9f20adae06c) Thanks [@Oscaner](https://github.com/Oscaner)! - The `doc-contract` gate now refuses the claims a document cannot verify. Six rule rows land in `contract/rules.ts#RULE_REGISTRY` — `measure-literal` · `line-coordinate` · `live-arithmetic` · `temporal-indicator` (the four variable classes) · `single-home` (one criterion, one home) · `change-history-date-shape` — and they ship at `block`, so a hit refuses the round instead of annotating it. The `checked:` face gains the tiered words (`warned — <n> warning(s)`) and the two skips (`skipped (closed document)` · `skipped (no doc target)`), the refusal gains one `details` row naming a missing closure registration, findings gain the `evidence` key (`CDD_BLOCKED: evidence-missing:` is the one new refusal message), and the rulings sidecar gains `verdict` / `probe`. The claim-shape vocabulary the spec review rubric and the two authoring skills share now states a count only as `census:<id> = <n>`, the id taken from the census registry — naming the guard that maintains the value is the reason for the reference, not the form — and `cdd-plan`'s `author-plan` node carries the same three lines `cdd-spec-writer`'s `author-spec` node does. Closed documents are exempt from the six shape rows; every other rule keeps judging them. A `第 N 行` coordinate is refused by `line-coordinate` alone — `行` is also a measurement unit, so the count grammar steps off that shape rather than refusing one sentence twice.

## 4.16.0

### Minor Changes

- [#502](https://github.com/Oscaner/skills/pull/502) [`ad1e701`](https://github.com/Oscaner/skills/commit/ad1e701712efce829a8d4f70920e735acc4807d4) Thanks [@Oscaner](https://github.com/Oscaner)! - Refuse a dispatch before the round exists, and record the refusal as the tree's own fact (P40).
  
  The four in-dispatch gates — no-host · carrier · dispatch-input · artifact — move into the
  pre-flight `DispatchAuthority` structure leg as its rows 6–9, reusing the existing
  `DispatchRefusal` and `structureRefusal()`. A structure-leg refusal never reaches
  `Ledger#recordRound`: no round number is consumed, `board` prints no `crashed:` line, and a
  re-dispatch reads as the round it would have been. The refusal lands as one tree-level record,
  `.kairos/cdd/refusal.json` — a new artifact, the neighbour of `in-flight.json` — with eight
  cells `{at, slug, op, type, cycle, attempt, station, detail}`, and `board` renders it as one
  `refused:` line. One record per tree, with two expiry triggers: the gate clears it whenever the
  structure leg does not refuse — nine rows passing, or the four pre-dispatch rows standing down
  on a batch-less wave dispatch — and the dispatch body clears an `in-flight` record when its
  holder is released.
  
  Six consumer-visible changes, one per spec constraint:
  
  - ① `no-host`, `carrier` and `artifact` now print their station as the first segment of their
    first line — `CDD_BLOCKED: no-host · …`, `CDD_BLOCKED: carrier · carrier-mismatch · …`,
    `CDD_BLOCKED: artifact · artifact-identity · …`. The detail text is unchanged byte for byte;
    only the station prefix is new, and it applies to the first line only — the artifact row's
    `derived:` / `found:` / `identity:` / `repair:` continuation lines follow unchanged.
  - ② A structure-leg refusal under `--dry-run` is stated by the stdout preview block
    (`refused:  <station> · <detail>` plus the seam's continuation lines, the details rows and
    the `checked:` face) instead of the five-row forecast, on both channels — `CDD_BLOCKED:` and
    `cdd <verb>: `. ③ That same entry carries its other half: in a tree with no harness,
    `--dry-run` changes from "five-row forecast + exit 0" to "preview block + exit 1". A tree
    with a harness still forecasts and still exits 0.
  - ④ The `checked:` face gains four rows on every input-faced dispatch that reaches them —
    no-host · carrier · dispatch-input · artifact, all always, with no fix-only arm (`carrier` and
    `artifact` short-circuit to null on non-fix faces and still record a row). Every pinned read of
    the existing `checked:` bytes therefore moves; that is the named change, not a regression. The
    four rows stand down in two places, both named: a wave dispatch whose predicted batch is empty
    has no input face (the whole batch retires and the verdict goes to the line leg), and a
    dispatch refused by whichever row is judged before them never reaches them — `checked:`
    stops at the refusing row, so a dirty tree records `tree-clean` alone.
  - ⑤ `board` gains two lines on the NODE board: the standing
    `refused: {op} {cycle}·a{attempt} {station} · {detail}` line at the tail of the tree-level
    fact block (after `in-flight:` · `orphan:` · `crashed:`), and `refused: unreadable refusal
    record` when the record on disk cannot be read — never silently treated as "no refusal".
    The program board (`cdd board --spec <overall>`) renders no tree-level fact block, so it
    shows neither line. The new artifact `refusal.json` is the fact behind both.
  - ⑥ When both legs fail at once, the message now belongs to the structure leg instead of the
    line leg, because the four migrated gates run before it. The line leg's own refusals stay
    reachable after the nine structure rows pass.

## 4.15.0

### Minor Changes

- [#495](https://github.com/Oscaner/skills/pull/495) [`c75b7d6`](https://github.com/Oscaner/skills/commit/c75b7d6117a88822dc522d56f799dc417e7816a0) Thanks [@Oscaner](https://github.com/Oscaner)! - A dispatch now refuses a round whose declared inputs cannot stand (P38).
  
  Every round-context row declares what it needs and what an absence means, and one pure
  read judges the values about to be rendered — before the round exists:
  
  - `ContextLine` replaces the plain layout string: `absent` (`drop` / `none`), `path`
    (the read cells whose value must exist on disk), `preview` (`value` / `satisfied`) and
    `requiredOn` (arms, conjoined per cell) ride the row they guard. `ModePromptRow.serves`
    is each row's real target-type set — the base the dead-cell criterion compares against,
    never the union of that row's own arms.
  - `TemplateAssembler#assertDeclarations` judges those declarations once, at construction:
    a shell token no layout carries, a `requiredOn` naming a type the row does not serve, a
    layout slot no round-context token registers, or a registered round-context token that no
    row carries stops the assembler from being built. The post-render `#assertShellLayout`
    check is gone.
  - `dispatch-input` is the new pre-dispatch gate. It reads the values, the two DECLARED
    scene cells (`program:` / `doc-type:` — never the resolved links, so a broken chain
    cannot read as an absence) and, for `path: true` cells only, the file system. It answers
    one `CDD_BLOCKED: dispatch-input · <row> · <TOKEN> · <reason>` line listing every
    offending cell, `; `-joined. The reason set is closed: `empty-value` ·
    `target-absent`. A refusal spawns no child, books no cycle and leaves no in-flight
    record.
  - Four behaviours reverse, all named: a declared `program:` whose charter does not resolve
    is `target-absent`; a fix round whose review carrier is empty, or whose composed family
    name is not on disk, is `empty-value` / `target-absent` (recover by re-dispatching the
    review round so a carrier exists, or by giving `--reviews` a path that exists at the repo
    root — a fix round cannot supply its own input); `INPUT_RULINGS` renders the bare word
    `none` instead of dropping its line, and the fix and docs-fix shells say so in one
    half-sentence; a tree review with no `base.json` is `BASE_BRANCH · empty-value` (recover
    with `cdd base set`) instead of silently reviewing the working tree. Every other cell
    renders the bytes it rendered before.
  - The `cdd fix --help` example now spells `--reviews` repo-root-relative
    (`.kairos/cdd/<slug>/tasks-1-review-1.json`), the base the engine resolves against,
    instead of a bare carrier name that could never exist there.
  - `--dry-run` asks the same judgment by name and prints the first refusal the real run
    would print, in the same order — carrier integrity, then dispatch input, then artifact
    identity. The one exception is the brief the preview does not write: `preview:
    satisfied` answers that cell from its naming line, without an existence read or a write.
  - Every dispatch shell now carries the scratch discipline: round-local scratch goes under
    the round context's `WORKSPACE_DIR` in `scratch/<round-id>/`, never the workspace root,
    and nothing there is evidence. `TEMPLATE_PROMPT.$version` is 25.
  
  The CDD methodology itself is unchanged — this is a consumer-visible change in rendered
  bytes and in what a dispatch accepts, which is a `minor` under D74.

## 4.14.0

### Minor Changes

- [#491](https://github.com/Oscaner/skills/pull/491) [`198f555`](https://github.com/Oscaner/skills/commit/198f5554c207ba6bb63dbff3579b8c72a7df44bc) Thanks [@Oscaner](https://github.com/Oscaner)! - Grading becomes checkable end to end (P37).
  
  - The three tier boundaries, each tier's evidence duty and each tier's counterexample
    are rows in one criteria registry, and the severity rubric is assembled from them —
    the tier prose is no longer a second copy of the criteria.
  - A `blocker` finding owes a reproducible `impact.scenario`; a blocker without one is
    refused on the handoff read-back with `CDD_BLOCKED: grading-impact-missing`, naming
    every offending finding. `warn` / `nit` owe nothing, and the review rollup still
    returns one status.
  - Each lens declares what counts as crossing into functional impact: nineteen
    (review kind, lens) questions live in their own table, and every review prompt now
    ends its criteria line with that kind's numbered question list. The two
    `(severity by your judgment)` escapes are gone and the wave / branch lens enums gain
    the `scope` value their guides already judged.
  - Wave and branch reviews see the phase contract: the round context carries
    `INPUT_SPEC` (and `INPUT_OVERALL` when the identity document has a `program:`), so a
    contract violation is visible on the code-review face.
  - Cross-round regrade: when a finding returns one tier lower while the earlier round
    carried a non-empty `impact.scenario`, the new round owes a `regrade` reason. A
    missing reason prints one visible mark on the board's verb token and one on the
    capsule's summary line; a stated reason prints the reason itself, once on each face —
    display only: no finding row, no carrier entry, and the round's conclusion is
    unchanged.
  - Pin parseability gate: a document's path, bare-symbol or test-title claims must
    resolve in the tree. One criterion, three corpora: the engine suite scans the whole
    docs corpus, a document review scans the judged document's own body, and the handoff
    read-back judges each finding's `contract.path`. A path resolves in three ordered
    tiers — an exact repo entry, else a unique suffix, else the gate reports an ambiguity
    finding that names every candidate instead of silently picking a first hit. A line bound is
    judged on the file's own real lines, so a claim one line past the end is dead rather than
    lenient by one. A token carrying a `/` is a path whatever its extension (an asset
    coordinate is a claim like any other), while a dotted member name such as `process.env`
    stays a symbol. A bare
    symbol resolves only as a code declaration — a name that survives merely in a comment
    or a retirement guard's regex is dead, and the index is the reviewed repo's own
    sources rather than a fixed list of tree names, so the gate judges a consumer
    repository's declarations instead of reading an empty index there. A path a plan's `Create:` line declares while
    the tree has not landed it is pending, not dead: the judged document's own plan (its
    `slug:`, or the `program:` its identity document declares) opens that skip, and the
    program charter's `✔ Done（…）` row closes it. A dead pin is a real `warn` finding
    under the reviewed face's own lens — `consistency` on the spec shapes, `inventory` on
    a charter, `buildability` on a plan, `standards` on a wave or branch, always a label
    that face's prompt declares — it never refuses a round, but it does move a review to
    `REVIEW_FIX`. The shipped docs corpus is clean against that criterion — the tier ①→③
    reading over the whole declared corpus is zero after the one-off migration — and the
    engine suite's structural test holds it there: a document entering the corpus, a
    claim that stops resolving, or a path that starts naming more than one entry turns it
    red.
  - Counts become checkable. A measured number in a document now carries a
    `census:<id> = <n>` reference, and a gate compares that `<n>` with the registered row's
    export — unequal is red, and an id nobody registered throws instead of reading as a
    number without a producer. Seven rows are registered: the pin census (`pin.symbol` ·
    `pin.path` · `pin.total` · `pin.files` — four readings off ONE scan, with `pin.path`
    covering the test pins too and `pin.files` the corpus volume rather than a finding
    count) and the two shipped registries (`criteria.rows` · `questions.rows` ·
    `questions.cells`). The reference grammar is half the judgment: a `census:` word
    outside the fixed form is prose about the form, while a well-formed but unregistered
    id still throws, so the gate's floor is not weakened by skipping metacharacters. A
    gate that compared zero references is red rather than silently green. At this point it
    measures one level — a document's count against the code that produces that number:
    the pin corpus and the two criteria tables, nothing inferred from prose.

## 4.13.0

### Minor Changes

- [#487](https://github.com/Oscaner/skills/pull/487) [`677a634`](https://github.com/Oscaner/skills/commit/677a6344f6b81b098a339cf832d5fe82a73a127c) Thanks [@Oscaner](https://github.com/Oscaner)! - Show the artifact judgment on the board and stop restating the sidecar's naming rule. `cdd board` renders one `art:` fact block (`art:` header + `derived` + `found`, or `reason` for a schema refusal) for every observed review round whose ruling sidecar is `misplaced` or `invalid`; a healthy tree adds zero bytes, the block sits after the line rows and before `next:` / `reason:`, and it joins no count — the findings axis and the artifact axis stay two axes. Both board shapes project the same judgment: a `--spec` program board shows its own overall line's rounds, so `--artifacts` is never a silent no-op there. `cdd board --artifacts` opens the full inventory (one row per observed round, one column per kind), and the observed set is the document line's own review records, never a directory scan: a name no record claims stays an `orphan:` observation.
  
  The read itself moved to a frame-free seam (`session/artifact-reads.ts`): the matrix's read composed with the strict sidecar schema, shared by the lifecycle's prompt cell and the board, so no face composes a second judgment.
  
  The fix line's readback sentence now prints the RESOLVED sidecar path (rendered from the carrier's round identity) instead of teaching the `.json` → `.rulings.json` transformation; a carrier outside the matrix renders the bare `cdd fix … --reviews <path>` with no sentence at all. `INPUT_RULINGS` names the path alone — the ruling bodies stay in the sidecar — and both fix shells state how to read it. The sidecar schema accepts `id` for `finding` (normalized internally, unknown keys still refused), with the acceptance set declared once in the artifact matrix.

- [#487](https://github.com/Oscaner/skills/pull/487) [`98ad43f`](https://github.com/Oscaner/skills/commit/98ad43fdd2793b5e8841a0769d358a271712f809) Thanks [@Oscaner](https://github.com/Oscaner)! - Refuse a rulings sidecar that sits off its rendered name. The fix dispatch composes the artifact matrix's read (names · presence · `misplaced` · `absent`) with the strict sidecar schema in ONE value, so the round-context cell and the pre-dispatch gate can never disagree: a sidecar that attributes to the reviewed round but is not its rendered name (`<line>-<op>-<cycle>.c<cycle>.rulings.json`) stops the round before the in-flight record and the child with `CDD_BLOCKED: artifact-identity` — every candidate listed, none selected, and a `repair:` section naming the rename the orchestrator owns. A rendered name that exists but cannot be read is `invalid(…, "unreadable")`, never `absent`. `--dry-run` prints the same refusal, so a preview cannot forecast a dispatch the real run refuses. The gate judges only the kind this round resolves (`rulings`), so a carrier spelled with an explicit `-a1` still dispatches.
  
  The retired spellings are no longer read: the `spec` ledger row key (`RETIRED_SPEC_KEY` / `RETIRED_SPEC_LINE_KEYS`, `Ledger#rowFor`'s fallback and `#retiredSpecApplies`), the `spec-<op>-<round>.json` carrier (`#retiredCarrierName`), the cycle-less implement read rung (`#legacyCarrierName`) and the old row-key mappings (`#ownerRow` / `#lineWord`) are gone. A pre-P36 workspace now shows the missing document row plus `orphan:` observation lines — history is never rewritten, and no dispatch is refused because of it.
  
  The four `--help` examples name `--plan <path>` / `--spec <path>` instead of interpolating a document root, and a structural door (`doc-path-door.test.ts`) fails any new template or `path.join` composition built on a doc root outside the three declared sites.

- [#487](https://github.com/Oscaner/skills/pull/487) [`d636f98`](https://github.com/Oscaner/skills/commit/d636f98d9f261aacacbf5f10a5bab3d01b6a022d) Thanks [@Oscaner](https://github.com/Oscaner)! - Register the round and document identity domains in the artifact matrix. `CarrierRulings.pathFor` is retired: the rulings sidecar's name is rendered from the REVIEWED round's identity, so a fix dispatch handed a draft carrier reads the same `<line>-<op>-<cycle>.c<cycle>.rulings.json` sidecar a final carrier names. `SlugIndex#identityDoc` / `#planOf` are retired in favour of `docsOf(slug)` (the set, 0/1/n) and `hasIdentity(slug)`; the document domain's `read` reports a duplicated identity as `invalid(found)` while `attribute` still answers the identity.

- [#487](https://github.com/Oscaner/skills/pull/487) [`0d76cee`](https://github.com/Oscaner/skills/commit/0d76ceea749d5a47fcdb520d67dc0168cc05e212) Thanks [@Oscaner](https://github.com/Oscaner)! - Read the plan and the document identities through the index, and judge ownership through the matrix. `PlanSource` now takes the command's ONE `SlugIndex` and asks it both questions: the plan path is the index's plan row `rel` (the `<slug>.md` / `<slug>-design.md` derivations are gone from the engine), a clean-miss surface answers `undeclared` / `spec-absent`, and a surface that dropped or failed to register candidates answers an undecided read — today's board bytes plus one counted `CDD_WARN:` line, zero refusal. A slug naming two plans answers the set (`MARK_SLUG_DUPLICATED` plus every `rel`, no `kairos:cdd-plan` hop) instead of "no plan". `SlugIndex#discarded()` exposes the per-root dropped/unregistered counts, and `cross-doc-chain` reads the same counts so a plan whose identity document merely could not be read is no longer refused. `CarrierSeal.sweep` takes the matrix (required, nullable: no matrix seals nothing) and follows its `sealed` column only, `RoundNaming.isCarrierName` and the ledger's two carrier patterns are retired, `Ledger#orphanHandoffs` becomes the two-tier predicate over the whole workspace listing (`attribute → null`, or a round-domain carrier no record claims), `Workspace#names()` is the one directory read, and the round/workspace read face reports a same-identity variant beside the rendered name as `misplaced`.

### Patch Changes

- [#487](https://github.com/Oscaner/skills/pull/487) [`518861b`](https://github.com/Oscaner/skills/commit/518861b9606c9e603b88f17aa771f1c0b1740666) Thanks [@Oscaner](https://github.com/Oscaner)! - Consolidate the workspace artifact names (`progress.json` · `base.json` · `in-flight.json` · `tasks-{tasks}-brief.md`) into the artifact matrix's workspace domain: one registration table now answers both the name render and the name→identity reverse port, and every read face asks the matrix instead of spelling a literal. The names are byte-identical; the registry is constructed once per command and injected into the ledger, the next-step router, the lifecycle's seal sweep and the board.

## 4.12.0

### Minor Changes

- [#480](https://github.com/Oscaner/skills/pull/480) [`36bde3a`](https://github.com/Oscaner/skills/commit/36bde3aeba3d0d360009361f5abf1ddf5efa4f45) Thanks [@Oscaner](https://github.com/Oscaner)! - The plan is read once per command, and that read is the authority for every face.
  
  - `PlanSource` is constructed once in the command preamble and threaded to the work scene, the board chain, the pre-flight and the ledger — nine former read points (the scene, the wave board, the usage check, the pre-flight graph gate, the plan-ledger facts, the plan-ledger input, the lifecycle snapshot, the brief and the ledger's brief revision) now share one `PlanRead` value, and the three policies they used to apply (render `null`, throw, swallow) collapse into four explicit states: undeclared, unreadable, ready and the orphan mark.
  - `BriefRenderer`'s three faces take `(text, doc, tasks)`: the renderer owns no parser, `WorkScene.plan` replaces `planText`, `PreFlightContext.plan` replaces `planText`, and the lifecycle's plan path becomes a read value instead of a string it re-reads.
  - A non-ready plan degrades to the empty run state instead of throwing; a plan the argv names but cannot read still stops at the usage face (`cannot read file: <path>`, exit 2); a plan the GRAMMAR refuses no longer aborts the round when the dispatch measures its verification cell — the document reads as "declares no empty `Files` row", the shape an absent or unreadable plan already had.
  - Every plan-carrying dispatch face (`wave` / `plan` / `branch`) refuses a plan the read cannot turn into a document: the existing `doc-contract` gate and reason token are reused (no new token), the message names the plan path and, for a grammar break, the offending field, and the refusal runs before the graph gate and before the wave brief — so a broken plan never reaches a renderer. `--dry-run` refuses with it.
  - A plan whose `slug:` names no `<slug>-design.md` is refused the same way on those three faces: a plan is written for one phase, so an orphan is an identity break rather than a look-ahead gap. The reverse lookup probes existence only — a `<slug>-design.md` that is present but unreadable is not an orphan, and the board renders that spec row as the undecided `(none)` instead of fabricating `! no-spec`.
  - `slug` remains the whole identity: a phase whose plan sits on a file name other than `<slug>.md` reads as "no plan yet" (`wave     (none)`, exit 0) with no error and no fallback to an index guess.
  - The pipeline frontier takes the command's plan read instead of a separately injected graph, so its wave face and its `next:` cells read one document through one parse, and the lifecycle no longer carries a second plan-graph field. Doc faces take their plan path from the read itself: a plan that reads out is entered even when the index does not register it, a plan whose bytes do not read keeps the phase-spec hand-off (`route to kairos:cdd-plan skill`), and a plan whose grammar breaks routes to the plan face's exit phrase (`route to kairos:cdd-dev skill`) rather than a literal that fills in the path.
  - The branch line's reviewed plan revision is read through the same seam as every other plan read (`PlanSource#readPath`) instead of a raw byte read of the path the scene handed over: a round that closes over a plan the read cannot turn into a document records no identity at all (present facts only, the same failure face as the wave brief revision), so the next board cannot read that line as drifted off a revision it never bound.
  - The board holds no plan read of its own: `BoardView.planGraph` is gone, `Cli#runBoard` builds the ordered per-phase table (`index.phaseSpecsOf` row order) once and hands it to `BoardView.render` / `#programBoard`, and the node board, the wave segment, `pipelineFacts` and `BoardNext.of` take a single value — so the board can no longer report one document and route on another.
  - The plan row is decided status-first: `unreadable` and the `spec-absent` orphan render `<repo-relative path> · <mark>`, a healthy indexed plan keeps today's `name version · status` cell, and a readable plan the index does not name renders the bare path. A broken identity keeps the existing `(BLOCKED)` marker and exit 2.
  - `cdd board --plan` on a present but unreadable plan now refuses with `cdd board: cannot read --plan <path>` (exit 2, no board) instead of the not-found face; the classification order is existence → bytes → index membership → grammar, and a board that also carries `--spec` never opens the `--plan` bytes.
  - A phase with no plan still renders `(none)` (program cell `""`), a healthy plan with no task block renders `(empty plan)`, a read failure renders `! unparseable` / `! unreadable`, and a plan whose `slug:` names no `<slug>-design.md` folds every derived cell to `! no-spec` and leaves exit 0.
  - Every bad plan, orphan and slug-less plan writes one `CDD_WARN:` line to stderr (stdout unchanged); a plan that cannot be read or names no phase also derives no wave route (`next:    (none)`, no `reason:` row).
  - One read per command means every wave-bearing face agrees: the board's `W1 {…}` rows, the graph the pre-flight judges and the frontier's wave keys are the same list, and a plan that changes on disk after the read never makes one face report a different document.

## 4.11.0

### Minor Changes

- [#471](https://github.com/Oscaner/skills/pull/471) [`97a5d4e`](https://github.com/Oscaner/skills/commit/97a5d4efaa5562fba1add559f3e86286beb53fe1) Thanks [@Oscaner](https://github.com/Oscaner)! - A dispatch prompt now states which target it judges, names the face each sentence
  actually reads, and bounds its own discipline clauses.
  
  **The target type renders.** The token that selected the review variant was supplied
  but never printed, so a fix or docs-fix child never read the target word its `--type`
  declared. It is now `TARGET_TYPE`, rendered as ``- `TARGET_TYPE`: <target word>``
  immediately below `ROLE` on the six review faces, the two fix faces (`wave` ·
  `branch`) and the four document-fix faces (`plan` · `phase-spec` · `overall` ·
  `single-spec`). The value is the CLI `--type` word, so the prompt speaks the same
  vocabulary the command line does. An implement round has no target, so its layout
  omits the line and the empty value is dropped — no blank slot.
  
  **Each sentence names its own face.** The shared review sentence had folded the branch
  review into the plan review, contradicting the branch criteria body in the same prompt.
  The branch review now names the live tree against its base branch, with `INPUT_PLAN` as
  its plan-conformance reference; the plan, spec and overall reviews each name their own
  judged document. The fix sentence no longer describes a spec line — a document fix runs
  the docs-fix row, so that face never appears there; on a branch line `INPUT_SPEC` is
  what it always was, the design spec as a conformance reference and never the judged
  document. A docs-fix round on a plan line marks its `INPUT_SPEC` reference un-editable.
  
  **One charter anchor on the overall face.** The overall round injected the same charter
  path into both `INPUT_SPEC` and `INPUT_OVERALL`, asking for the charter to be judged
  against itself. `INPUT_SPEC` is now empty on that face in both its rounds, leaving
  `INPUT_OVERALL` as the single charter anchor; the four other document faces keep their
  `INPUT_SPEC` unchanged.
  
  **The discipline clauses bound their own scope.** The freeze clause asserted an absolute
  freeze beside the `capability: may.amend = content` declaration and the docs-fix
  in-place instruction, so a document round read an authorization, an order and an
  absolute prohibition in one prompt. It now freezes approved plan/spec files only beyond
  this round's declared amending scope, with the structure face outside amending authority
  in every round. The capability declaration names the judged document families
  (phase-spec · single-spec · overall charter · plan) so it agrees with that clause on
  every face, including a docs-fix round on a charter. The commit clause states that a
  read-only round has nothing to commit and its only writes are the prescribed `OUTPUT_*`
  artifacts, instead of contradicting the round's `**Read-only:**` discipline.
  
  **Three renamed-concept residues are gone.** The program-conformance criterion is scoped
  to phase-spec — a single-spec carries no `program:` and no `INPUT_OVERALL` and is not a
  phase, so it is no longer asked to judge against a parent that cannot exist. The branch
  criteria body speaks `wave` rather than the retired `task`. The charter's severity
  rubric reads charter / phase author instead of "the reviewed spec" against "a reasonable
  downstream author".
  
  Shell titles, the `**Criteria — …:**` labels and the `**Lens labels:**` lines stay
  byte-identical; a criteria body may change only where the scoping above requires it,
  uniformly across the variants that share it. The template contract's `$version` moves
  20 → 23 to mark the token- and shell-text changes.

- [#473](https://github.com/Oscaner/skills/pull/473) [`246d99a`](https://github.com/Oscaner/skills/commit/246d99acb3f52b96d01a5aa6bd2fd89c185adf54) Thanks [@Oscaner](https://github.com/Oscaner)! - Every round artifact now derives its name from one place, the board names a crashed
  round, and the handoff read-back refuses only the slots a child actually owes.
  
  **One name derivation.** `RoundNaming` renders every artifact from a `RoundArtifact`
  identity — line, op, cycle, attempt — so the draft, the final carrier, the report, the
  log, the crash record and the evidence file can no longer disagree about a round's own
  identity. The `-a{n}` attempt suffix is inserted at the stem tail (before `.c{c}`) and
  omitted at attempt 1; the implement family carries its cycle like the review and fix
  families do, so a task's implement carrier is `tasks-1-implement-1.json` and never
  shadows a later attempt. Round records no longer carry `carrierPath` / `draftPath`: the
  ledger derives both from the record's own identity, so a record cannot disagree with the
  name it was written under, and an existing row's values are still read as history. A
  row that never recorded a path still resolves its carrier: the read ladder probes the
  retired spellings first — `spec-{op}-{round}.json`, and the cycle-less
  `tasks-{tasks}-implement.json` of a first-cycle implement — before reporting the carrier
  absent, so a folded legacy row and the orphan scan agree about the same file.
  
  **The fix resume names the review's own attempt.** A fix round that resumes over a
  review record whose carrier is gone falls back to the review family's name with only the
  cycle in hand: the family's attempt comes from its own recorded round, never from the
  retrying fix frame, so a crashed review is resumed on a name review attempt 1 actually
  wrote.
  
  **The board names a crash.** A round that booked a withheld target action with at least
  one hard violation renders its token in the top fact block's single `crashed:` row —
  op, cycle · attempt, and the first hard cause — with every crashed round joined by
  ` · ` on that one line. The row is an observation: the counts, the legend and the
  `next:` hop are byte-identical with or without it. A round that declared its own
  BLOCKED / TIMEOUT and booked only soft entries has no crashed token; the failure entry
  the engine synthesizes for a round that authored no fact of its own is booked as
  `round-blocked`, never `contract-violation` — a declared conclusion is not a broken
  contract.
  
  **The read-back has two tiers.** A required slot that breaks its declaration still
  blocks the round; a decorative slot — `notes` on either plane, the judge plane's
  `artifacts`, a work round's `dispositions`, or a finding's `id` / `section` / `line` /
  `fix` — is dropped from the draft in place and surfaced once on the carrier's notes. A
  wrong optional column costs a field, never a round. A finding's own `id` is the one
  decorative column with an engine replacement: the drop retires the child's value and the
  engine stamps its `F{n}` key afterwards, so the persisted row always carries the
  primary key the next fix round's dispositions are keyed by.
  
  **Only an open wave is judged against the layers.** `closed-wave-fits-depends-on-layers`
  now reads the ledger's open waves: a closed wave's layer fit was judged when it was
  dispatchable, so a later plan edit no longer retro-flags a shipped wave. The rule id is
  unchanged.
  
  **The evidence sentence names its slot.** The injected contract text asks for "the file
  named by `OUTPUT_EVIDENCE`" instead of spelling a family-prefixed file name, so the
  naming face stays the single source of the artifact spelling.

### Patch Changes

- [#475](https://github.com/Oscaner/skills/pull/475) [`14ea677`](https://github.com/Oscaner/skills/commit/14ea6775a18c883ebc0335a75af96d17dec6a1dd) Thanks [@Oscaner](https://github.com/Oscaner)! - The published `cdd` binary no longer throws at import. The carrier-name predicate
  was a private static field initialized from a private static method of its own
  class; TypeScript down-levels that shape into a temp assigned after the class
  body, so the built `dist` died with `Receiver must be class RoundNaming` before
  any command ran. The pattern is now a module-scope const.

## 4.10.0

### Minor Changes

- [#466](https://github.com/Oscaner/skills/pull/466) [`1037166`](https://github.com/Oscaner/skills/commit/1037166e2c306dd7e750e41c87add57c4246455a) Thanks [@Oscaner](https://github.com/Oscaner)! - review-cycle soft cap `REVIEW_CYCLE_CAP` 50 → 80（session routing · user mandate 2026-11-11）:
  
  - The soft cap is a budget, not a convergence rule. After `REVIEW_CYCLE_CAP` consecutive blocker review cycles the engine stops proposing the next hop and hands the decision to the user (`soft-cap`). Raising it only buys a longer autonomous marathon before the line interrupts the user; the severity-graded convergence table (any blocker → fix → re-review · warn/nit-only → `REVIEW_FIX` closure · zero findings → pass) is byte-identical.
  - Pins re-anchored at both levels — the runtime `toBe` and the compile-time literal type in `session/__tests__/next.test.ts` — and the `next-loop` twin diagram sources (EN + zh-CN) now state 80 consecutive blocker cycles, so either side moving turns the pair red.

## 4.9.1

### Patch Changes

- [#460](https://github.com/Oscaner/skills/pull/460) [`7181770`](https://github.com/Oscaner/skills/commit/718177024b16107deca2081ae6283b334a3d1fb5) Thanks [@Oscaner](https://github.com/Oscaner)! - The write-back judgment is split by phase: `ReviewedIdentity#gatedByTouchedDoc` answers
  `true` for `fix` alone, so `#bookkeep` applies the `touchedDoc` condition to the fix
  phases only while every judging phase writes its reviewed revision back unconditionally.
  A completed `review` or `branch-review` now binds the revision it concluded on even when
  the round touched no document — the completion, not the file edit, is the write-back
  condition, so an out-of-round edit re-drifts to `review` instead of leaving the line
  endlessly re-dispatched with the ledger's `reviewedRevision` never advancing.
  The `fix` side keeps [#446](https://github.com/Oscaner/skills/issues/446) exactly as it was: `touchedDoc: true` binds the current
  revision, `false` keeps the old binding, `null` binds and carries one `soft` observation,
  and an absent value defaults to binding — `REVIEWED_WRITE_PHASES` and the `touchedDoc`
  fact computation (`face/lifecycle.ts#touchedDocOf`) are untouched, as is
  `session/next.ts`.

## 4.9.0

### Minor Changes

- [#454](https://github.com/Oscaner/skills/pull/454) [`b1fb2ab`](https://github.com/Oscaner/skills/commit/b1fb2abfb2a0122c7401a635bbfa33780d44f4aa) Thanks [@Oscaner](https://github.com/Oscaner)! - A round's ledger facts now have to survive the disk: a carrier cannot be silently
  rewritten, a fix round's write-back binds only to the bytes that round touched, and a
  change-history header must be exactly the declared four columns.
  
  - **Rulings ride a sidecar, not the carrier.** A finding's ruling is a `.rulings.json`
    sibling of its review carrier (same stem, ending `.json` → `.rulings.json`), authored by
    the orchestrator — no new CLI verb, no `--ruling` flag. A fix / docs-fix dispatch with a
    valid sidecar carries an `INPUT_RULINGS` round-context line naming that path; an absent
    sidecar renders no line at all. The sidecar is judged strictly before spawn: a missing
    `rulings` key, non-JSON bytes, a ruling without `finding` / `ruling`, an unknown key at
    either level, or a finding id that is not in the carrier each stop the dispatch as
    `CDD_BLOCKED` with the offending path, and the child is never spawned.
  - **A carrier carries its own digest, and is read-only once it lands.** Every carrier the
    engine authors records the digest of its payload (`contentSha256`, plus
    `RoundRecord.carrierDigest`), and every read entry — the fix input, the board counts, the
    capsule — compares the bytes with it; a tampered carrier is refused as `carrier-mismatch`
    on the `CDD_BLOCKED` channel naming both ends (`recorded=` / `current=`), instead of being
    read as the round's answer. The carrier is sealed `0o444` from the instant it is authored:
    a dispatch unseals exactly its own two names, every terminal — booked, rejected, aborted,
    gate-refused, holder-race-lost — seals them again, and the next preflight sweeps any
    carrier a process killed outside the engine left writable. Ruling sidecars are never
    sealed, and a digest-less historical record is read as a present fact (no mismatch, no
    backfill, no `chmod` walk).
  - **The draft stays the draft; the final lands beside it.** `bookkeep` no longer overwrites
    the child's handoff: the finalized payload is written at a settled `<stem>.c<N>.json`
    beside the draft, the round record names both (`carrierPath` → final, `draftPath` →
    draft), and every face that names the fix input — `--reviews`, resume, the ruling sidecar
    sibling — names the final.
  - **Write-back binds only bytes this round touched.** `reviewedRevision` moves to the
    reviewed document's revision only when this round's own commits (`dispatchBase..HEAD`)
    touched it. A review that concluded before an out-of-round edit keeps pointing at the
    reviewed bytes, so the next review reports drift rather than `unchanged`; a fix that
    edited the document binds the new bytes; when git cannot be read the binding stays put
    and the round carries one `soft` observation, with its verdict unchanged.
  - **The change-history header is inside the gate.** A new `change-history-header-columns`
    invariant requires the header row to be exactly `Version · date · summary · author`
    (trimmed, cell by cell), so a hand-added fifth column is a finding instead of a row width
    nobody checks; `change-history-row-shape` keeps the orthogonal row-width leg, and the
    corpus carries zero findings of the new kind.

## 4.8.0

### Minor Changes

- [#448](https://github.com/Oscaner/skills/pull/448) [`a2fba0a`](https://github.com/Oscaner/skills/commit/a2fba0a091019fe18eab2d578845750ee16f975a) Thanks [@Oscaner](https://github.com/Oscaner)! - `--steal-stale` retires into one `--recover` flag that books the killed round's abort and
  reopens a drifted pending-fix line, the completion gate accepts a verification wave's green
  evidence in place of commits, a review carrier's findings carry engine-written `F1`-style ids
  that fix dispositions key by, and the change-history lineage legs pin row shape and
  front-matter version matching across the whole in-repo doc corpus. `cdd-plan`'s `NEXT-LOOP` hop
  now states the closed-wave discipline: a finding on an already-closed task block's content face is
  answered by amending the document to the shipped split, never by carrying work across that
  boundary.

## 4.7.0

### Minor Changes

- [#439](https://github.com/Oscaner/skills/pull/439) [`f20e682`](https://github.com/Oscaner/skills/commit/f20e6823b6d82d255eb91aa486fc6f39bea2fca2) Thanks [@Oscaner](https://github.com/Oscaner)! - A wave's brief fingerprint now covers the task sections alone, a closed wave no longer holds
  later dispatches, and the two kinds of drift are told apart on the refusal line.
  
  - **Task-only brief hash.** The wave line's reviewed identity hashes the brief's task
    projection: a `## Constraints` reword — dispatch input for the child, never part of the
    reopen fingerprint — no longer reopens a reviewed wave, while a change inside the wave's
    own tasks still does. The child brief keeps carrying the full plan mirror, Constraints
    included.
  - **Closed waves are not re-trodden.** The upstream station reads brief drift only over
    batches that are not yet closed, so a plan edit after a wave finished can no longer block
    the branch review with an upstream drift that names a round nobody will run again.
  - **`brief-drift` beside `doc-drift`.** A reason token per layer: a wave brief's movement and
    a document revision's movement no longer share one word. A drifted open wave refuses the
    faces below it as `brief-drift` and points `next:` at that batch's own wave review
    (`review --type wave --tasks …`), instead of hanging the pipeline frontier's branch hop on
    the brief's reason; document drift keeps `doc-drift` with its review reopen unchanged.
  - **Mandatory drift diagnosis.** Every `brief-drift` / `doc-drift` refusal line now prints the
    layer, the line key and both hash ends (`recorded=` / `current=`) — the facts an operator
    used to reconstruct by hand.
  - **`issue render` related shape gate.** A flattened or non-object `related` value is refused
    with exit 1 and its field path, exactly as `findings[]` already was; a legal nested object
    still renders the dedup / related sections, and an absent `related` stays legal.

## 4.6.0

### Minor Changes

- [#432](https://github.com/Oscaner/skills/pull/432) [`e7e9c76`](https://github.com/Oscaner/skills/commit/e7e9c768fc7aa10ca62d5b43383b97a2364ec8bf) Thanks [@Oscaner](https://github.com/Oscaner)! - The diagram twin gate now names its own repair. Every mismatch it reports — citation multiset, copy twin, revision pin — ends with `— regenerate: pnpm run emit`, because a twin red always means the same thing: the source moved and the artifact did not follow, and the repository's emit is the one fix that needs no extra install. The semantic gate (`face/__tests__/diagrams.guard.test.ts`) stays deliberately hint-free — there the source itself is wrong, so regenerating would only re-print the mistake — and a comparative pin now keeps that distinction from eroding. `docs/diagrams/README.md` and `AGENTS.md` point daily regeneration at `pnpm run emit`, with `archify finalize` kept as the documented manual full-gate path.

- [#432](https://github.com/Oscaner/skills/pull/432) [`4516f94`](https://github.com/Oscaner/skills/commit/4516f94a415a4f4446489927a10c0bdb9428c555) Thanks [@Oscaner](https://github.com/Oscaner)! - The spec review prompt and the two authoring skills now ask for a claim's **shape**, not a snapshot of today's tree. `render/templates.ts#docNarrativeAxes` carries the three-shape `Claimed→pin` clause — a pin cites the module path + symbol name (a line number is not a pin), a count is stated as pinned by the named guard or test, and a present-tense description of today's shape belongs to the plan while a design spec states the condition that must hold; the plan variant is byte-unchanged, because a plan's `path:line` is a delivery target. `cdd-spec-writer`'s `author-spec` node states the same three shapes in three lines and `cdd-plan`'s `author-plan` node keeps citations in the plan, so the citation line never migrates into a spec. No new gate: the writing moment is ungated, the review is where a violation surfaces.

## 4.5.0

### Minor Changes

- [#423](https://github.com/Oscaner/skills/pull/423) [`082b9b3`](https://github.com/Oscaner/skills/commit/082b9b330be2402966b2b6221ccad29d7c212296) Thanks [@Oscaner](https://github.com/Oscaner)! - P26 — the closeout surface's remaining debts and the doc-shape ownership criterion.
  
  `cdd-engine` (consumer-visible):
  
  - **Body-only doc revisions ([#417](https://github.com/Oscaner/skills/issues/417)).** Every `doc-revision` (plan line, spec line, branch line) now hashes the document BODY: the YAML front matter and the `## Change history` section are projected away by the contract plane's `DocBodyProjection`. A bookkeeping write (a `version:` bump, an appended change-history row) no longer reopens a reviewed line, while a substantive body edit still drifts. The doc-revision rejection message follows (`amend body to open a new review`).
  - **Six diagram twins + journey semantics ([#418](https://github.com/Oscaner/skills/issues/418)).** `diagram-twin.guard.test.ts` twins all six diagram sources (architecture · journey · next-loop, each en + zh-CN) against their generated HTML — citation multiset, `referenceCount`, revision pin, and every label / sublabel / tag / card title / card item — and `journey-twin.test.ts` pins the journey pair's wave width, `--type` vocabulary and log path to the runtime constants. No product is written and no Archify dependency is added.
  - **A closed single-spec hands off to `cdd-plan`.** `PIPELINE_NEXT["single-spec"]` is now the `kairos:cdd-plan` ref (the `overall` charter stays the only program-level terminal), so a closed standalone spec renders `next: route to <host cdd-plan> skill` with `reason: closed-line` instead of `next: done` — in the capsule and on the board.
  - **A Phase-inventory row's Design spec must be a phase-spec (§4.4).** The new doc-contract rule `phase-design-spec-is-phase-spec` (`docKeys: ["overall"]`) resolves each row's Design-spec link target through the existing chain-link resolution and reads its front-matter `doc-type:`. A target declaring anything other than `phase-spec` turns the overall review red and names the offending row, with both fixes (`register it as a phase` / `drop the row`); a cell with no link target (`[Pending]`, `Done`) or an unreadable target is not judged.
  
  `kairos` skill text (`@oscaner-skills/kairos`, the same phase, wave 2):
  
  - `cdd-design`: the `mode?` question becomes an OWNERSHIP judgment (does the change fall inside a registered program's scope?), `size?` narrows to charter-or-not, and a `phase-within-program` producing a single-spec is BLOCKED.
  - `cdd-close`: the `closeout-backfill` node carries its two branches explicitly (a registered phase row → Done + delivery evidence; a standalone single-spec → close only the spec's own version row, change history and issue).

- [#426](https://github.com/Oscaner/skills/pull/426) [`172da2b`](https://github.com/Oscaner/skills/commit/172da2b717725abf349020810fae5b0f6fa26064) Thanks [@Oscaner](https://github.com/Oscaner)! - P27 — one dispatch authority: the line's phase becomes a verdict, and `next:` joins it.
  
  `cdd-engine` (consumer-visible):
  
  - **One verdict object.** `DispatchAuthority` (`src-next/session/dispatch-authority.ts`) judges a work dispatch over three legs in one priority order — structure → upstream → line — and returns the single `DispatchVerdict` (`{ allowed }` or `{ allowed: false, leg, reason, next }`). The two parallel call sites are gone: the wave face's phase judgment leaves the pre-flight seam (`session/preflight.ts` no longer runs `WaveGate.vet`, and its gate list is now the structure gates alone), and the doc/branch line's readiness judgment leaves the CLI (`face/cli.ts` no longer calls `CliGate#lineGate`). `CliGate#lineGate` stays as the face's line-fact read, never a dispatch authority.
  - **Nine refusal rows, one table.** The wave face's five rows (`mixed-batch` · `wave-too-wide` · `too-many-tasks` · `split` · `wrong-phase`) and the doc/branch rows (`pending-fix` · `unchanged` · `face-closed`) now yield a reason token from the ONE table (`DISPATCH_REASON`). The semantics are unchanged row for row; `unchanged` is the new token for the same-revision refusal, which used to carry prose only.
  - **`reason · next:` on the refusal line.** A line refusal renders one line — `<reason> · next: <command>` — where the command is the SAME hop the capsule and the board print (`PipelineFrontier#hopOf` through the shared route renderer), so the engine never names a round another face refuses. The wave gate's prose rows and the doc line's identity prose (`already reviewed at vX …`, `the pending fix applies to the unchanged doc …`) retire from that line. A structure refusal renders `<reason> · <the pre-flight's own wording>` and names no `next:` — a dirty tree or a broken plan graph has no dispatchable round.
  - **`NextHop.reason` is the reason table's domain.** The hop's named fact is typed as a table token, so a dispatch verdict carries it without a second spelling.
  - **An open upstream station refuses downstream dispatch.** The upstream leg now judges every face that precedes the request's face, read off `PIPELINE_FACES` (the one order): a face whose reviewed identity moved (a doc line's `reviewGate` drift, a wave line's `briefDrifted`) refuses as `doc-drift`, and a face that has not closed for the request (a doc line's `lineStateAt`, the wave face's exhaustion over `closedWaves()`) refuses with that station's own reason (`task-open` · `pending-fix` · `closed-line`). The refusal line names the frontier's hop, so `implement --tasks …` after a plan revision now exits 1 with `doc-drift · next: review --type plan --plan <path>` instead of dispatching. A face the pipeline never entered holds no station, so a first dispatch is unaffected; a closed-but-drifted wave is caught by the identity criterion because exhaustion never reads the brief. The leg only reads — it opens no round and leaves `progress.json` untouched.

## 4.4.0

### Minor Changes

- [#413](https://github.com/Oscaner/skills/pull/413) [`b73b088`](https://github.com/Oscaner/skills/commit/b73b08864576499cefbc1e3634f4c00f3cda09df) Thanks [@Oscaner](https://github.com/Oscaner)! - **`cdd init --include-recommends` — the recommended plugin tier (P23).** The three core
  packages remain the install contract and the six recommended pi capability packages are
  opt-in: `PLUGINS` grows one `tier` field (`"core" | "recommended"`) and six rows
  (`@ff-labs/pi-fff` · `@juicesharp/rpiv-todo` · `@juicesharp/rpiv-ask-user-question` ·
  `pi-web-access` · `pi-background-tasks` · `pi-agentsmd`), in roster order, and the single
  flatten point filters on `tier === "core"` unless the flag is present.
  
  Consumer-visible effects. `cdd init --harness=pi` without the flag is byte-identical to
  before: three steps, `init: 3 steps ok (pi · install)`, the same failure line and the same
  `--update` hint. With the flag, `--harness=pi` runs nine steps and the summary reads
  `<c> core + <r> recommended`; `--harness=claude` gains no step (the six capabilities are
  native there, so its recommended column is an empty array and the README renders `—`) and
  prints `init: no recommended packages for claude`. A recommended-tier failure stops at the
  first failure with exit 1 and appends one line naming the package as recommended —
  `init: <package> is a recommended package — the core plugin set is already installed` for
  the install shape, `init: <package> is a recommended package — run cdd init
  --harness=<host> --include-recommends without --update first` for `--update` — after the
  existing failure line and before the unchanged hint. The engine never parses harness
  output, so no step is skipped on the strength of what a subprocess printed.
  
  The kairos README family carries the consumer face: a tier-split lead-in, the nine-row
  install table (every recommended claude cell `—`), one grouped six-line rationale below the
  table, and the `cdd init --harness=pi --update --include-recommends` usage line; the
  root READMEs name the flag once in Installation and the engine READMEs' `init` row reads
  `cdd init --harness=<claude|pi> [--update] [--include-recommends]`. Zero `SKILL.md`
  change: the install surface belongs to the READMEs, and a guard sweeps the shipped skill
  prose (six `SKILL.md` plus `cdd-dev/docs/base.md`) for the flag literal and the six
  package names.

- [#415](https://github.com/Oscaner/skills/pull/415) [`f073a1f`](https://github.com/Oscaner/skills/commit/f073a1f6a8cd1b6378424fbb9ce299bc51630a58) Thanks [@Oscaner](https://github.com/Oscaner)! - **A completed fix round advances the line's reviewed identity, every hop-rendered `next:`
  line gains a `reason:` row, a drifted wave hop names `doc-drift`, and the round capsule
  renders the board's own hop (P24).** Consumer-visible face changes carried by one release
  entry:
  
  The reviewed-revision write-back now fires on a completed **fix** round, not only on a
  review: the round that moved the document is the round that binds the new identity, so a
  warn-only fix no longer leaves the line drifting in its own delta and the `next:` row
  closes (`done` / the pipeline handoff / the next wave) where it used to print
  `review --type …` forever. A `BLOCKED` / `TIMEOUT` fix binds nothing, an out-of-round
  document edit still reopens the review, and `progress.json` keeps its key set.
  
  Each `next:` line a hop renders is followed by exactly one `reason: <token>` row carrying
  one of the seven named facts (`doc-drift`, `pending-fix`, `soft-cap`, `task-open`,
  `doc-class-blocked`, `face-closed`, `closed-line`). The `next:` bytes are unchanged — the
  diagnostic fact takes its own line, so the literal still pastes into a shell verbatim. A
  round with no hop (BLOCKED / TIMEOUT) prints neither row. The capsule takes the row's
  prefix from the word table (a fifth `reason:` station), the board from its own 11-column
  layout literal; both render the same token for the same hop. The `--dry-run` preview gains
  the fix leg and reports the branch line's `reviewedRevision(doc)` write-back it always
  performed.
  
  A wave hop whose brief moved after the review bound it now says `doc-drift`: the row that
  could only say `task-open` in that state now names the movement, on `cdd board --plan
  <path>` and in the `peekNext` directive alike. The wave still derives its hop from a single
  `nextHopOf` call — the brief-drift fact is one conditional field on that input object,
  never a second route, and it never moves the wave's station.
  
  The board's pipeline frontier reads drift on the spec and plan lines too: a spec (or plan)
  whose content moved after a clean review no longer counts as a closed face, so the frontier
  holds on that document's face and renders its review lead with `reason: doc-drift` instead
  of walking on to the next command (the wave's `implement --plan … --tasks …`, which the
  dispatch would reject). Once that re-review closes, the frontier advances again. An absent
  spec or plan is judged exactly as before.
  
  The round capsule now renders the object `cdd board` renders. One assembly in the session
  plane answers both — the verdict's target supplies the hop, its document and the named
  reason — so where the capsule used to print this line's own next step it prints the
  pipeline frontier's, `next:` and `reason:` alike, and the two faces can no longer disagree.
  On a closed line that also holds a same-slug plan, the three documents that own the
  identity slot take the successor plan face's review literal: a closed phase-spec prints
  `review --type plan --plan …` with `reason: task-open` (it printed `route to …:cdd-plan
  skill` with `reason: closed-line`), and a closed `overall` charter and a closed
  `single-spec` print the same literal (they printed `done` with `closed-line` / `face-closed`
  respectively). A closed charter with no plan document keeps its `next: done` /
  `reason: closed-line` bytes, and a node with no spec document keeps its line-local hop
  unchanged.
  
  The board's summary cell no longer conflates success volume with failure history. Within
  the board's summary cell, a verb that carries a failed attempt now shows an ok/attempts
  ratio (omitted when that verb has no successful round, so a failure-only row keeps its
  bare ✗ token) and marks a recovered retry with `✗→✓`; every row that carries no failed
  attempt keeps its bytes unchanged. The cell renders the plan line's own
  history as `review 13 ✓+74 · fix 13/14 ✓ · fix 12 ✗→✓` where it printed `review 13 ✓+74 ·
  fix 11 ✓ · fix 1 ✗ · fix 2 ✓`: the count reads as attempts, the failed round is named by
  its cycle instead of a re-counted segment, and a failed attempt whose same-cycle
  re-dispatch completed is marked as recovered.

- [#416](https://github.com/Oscaner/skills/pull/416) [`be216c5`](https://github.com/Oscaner/skills/commit/be216c58a4b85c53c819c5e6081caaecc84e22cf) Thanks [@Oscaner](https://github.com/Oscaner)! - **The reviewed-revision write-back is decided in one place, and a plan that just closed
  hands off to `cdd-dev` instead of holding its wave face (P25).** One release entry
  covering two distinct faces:
  
  The write-back judgment — which completed round binds a reviewed revision, and to which
  leg — now has a single home (`session/reviewed-identity.ts`): the phase whitelist
  (review · branch-review · fix) is declared once and the kind → leg mapping (`doc` ·
  `brief` · `branch`) is decided once, so the lifecycle's record (`session/run.ts`) and
  the dry-run preview (`face/preview.ts`) can no longer drift from each other. **This half
  is byte-identical on the consumer face**: `cdd fix --dry-run` and every real run print
  and record exactly what they printed and recorded before, and the five `would record:`
  assertions of the preview suite are unmodified — that is the evidence. The two
  asymmetries the two faces have always carried stay as they were, now stated beside the
  judgment instead of being an undocumented divergence: the verdict flag survives on a
  real run alone (a dry run holds no verdict), and a wave round whose line carries no plan
  path records nothing while the preview still states the brief leg.
  
  The plan-to-dev handoff is a **consumer-visible byte change**, and it is why this entry
  is `minor`. In the window where a plan has just closed, carries a task graph, and its
  wave face has no round on record, the board's and the capsule's `next:` row reads
  `route to /skill:cdd-dev skill` where it printed `implement --plan <plan> --tasks <N>`,
  and the `reason:` row reads `closed-line` where it printed `task-open` (the `claude`
  host spells the same handoff `route to /kairos:cdd-dev skill`). The wave face is now
  judged entered by its own face-level fact — any batch of the plan carrying an implement,
  review or fix round — instead of by the line's next hop, which a fresh line always
  fills. A same-plan multi-batch run therefore keeps rendering `implement --plan … --tasks
  2` at each batch boundary, and once any wave round is recorded both faces return to
  their previous bytes. Outside that window nothing changes.
  
  `minor` rather than `patch` by D74: consumer-visible bytes moved. `minor` rather than
  `major`: the methodology — design → spec → plan → dev → close — is untouched.

## 4.3.0

### Minor Changes

- [#399](https://github.com/Oscaner/skills/pull/399) [`af9a02a`](https://github.com/Oscaner/skills/commit/af9a02a087f1bf3ae654a3cabe50fea5e6d2900c) Thanks [@Oscaner](https://github.com/Oscaner)! - **The contract plane's ONE document model — identity and location separated (P21 §7.5).** Every registry element now carries two facts instead of one: its `anchor` stays the element's IDENTITY (the schema property name, the `required[]` key, the skeleton truth-table key, the lint lookup key, the `field:` of a finding) and a new `selector` carries its LOCATION — a composable query over the new `MarkdownTree` (`frontmatter` / `heading` / `table` / `row` / `cell` / `list` / `taskField` / `taskStep` / `graphEdge` walks, an optional `match`, a `when` guard and a `column` guard for cell locators). Consumer-visible identity is unchanged: every `anchor` (the schema property name, the `required[]` key, the skeleton truth-table key, the lint lookup key and the `field:` of a finding) is untouched, the 21 judgment rules keep their finding fields, and `cdd schema get <type> --output skeleton` renders the same bytes as before for every type but `plan`, whose task blocks carry the `####` field sections instead (see the P21 one-read/write-path note). One deliberate domain refinement rides along in `cdd schema get overall --output json`: the two Phase-inventory cell shapes now declare the evidence-appended `✔ Done（…） <prose>` form the canonical documents carry (they demanded a bare `Done` while the selector located the decorated cell), and the soft-edge shape now declares its target token (`P<n> -> P<m> (soft)`). Both rules were vacuous before — the elements never located a node.
  
  The four doc types, the home extractors and the 21 invariant strategies now read one tree — `mdast` with the gfm + front-matter extensions, one parse per document — instead of hand-written line scans. A resolved node is line-faithful (`text` is the node's raw line, `bare` the same line with its `inlineCode` spans removed), so the declared value shapes and the citation boundary both run on node text. A cell locator is column-precise: it judges its own column and never a sibling column whose value shares its shape. The section table read folds only the headerless continuation runs a blank line detaches (a separately-headed table stays its own table), and a fenced code block that shows the table shape is never read as table data. The block grammar (`task-blocks.ts`) is a facade over the tree, the canonicalize pass runs once per document through a `RowSource`, and the skeleton round-trip is pinned: bytes → tree → headings, table headers and element order read back unchanged. Retired with the scanning layer: the line-level heading-rank, `|`-split table, graph-edge and backtick first-to-last primitives.

- [#398](https://github.com/Oscaner/skills/pull/398) [`1dbf885`](https://github.com/Oscaner/skills/commit/1dbf8857584c1b2d5aba8dd0ba3c64bf636f5012) Thanks [@Oscaner](https://github.com/Oscaner)! - **Dispatch contract — the `cl:no-secret-access` discipline clause (issue [#390](https://github.com/Oscaner/skills/issues/390)).** A dispatched child runs as a full harness agent (an unrestricted Bash tool), so the discipline plane was the only surface that could bar it from user credentials — and that plane carried zero credential entries. Every dispatch shell (`implement` / `fix` / `docs-fix` / the four `review` variants) now carries one shared clause forbidding the reading, printing, or derivation of any user secret: macOS keychain (`security find-generic-password` / `dump-keychain` / `login.keychain-db`), `~/.ssh/*`, `~/.aws/credentials`, `~/.netrc`, a host CLI credential store, and token-bearing environment variables (`*_TOKEN` / `*_API_KEY` / `*_SECRET`). A missing or failing credential is never the child's to obtain: it is reported as `status: BLOCKED` on a work round or as a finding on a review round, then the round continues with the rest. Any secret that reaches a report, evidence file, handoff draft, commit, or issue body has leaked; one already visible in the inputs is redacted as `[REDACTED]` and never echoed.
  
  The clause lives only in `CLAUSES` + the shared `LICENSE_ITEMS` cell (one source, every shell byte-identical), and the template contract's `$version` moves 16 → 17. A regression gate renders all seven shells and pins the clause's required tokens (the named credential surfaces, the report-don't-acquire exit, and the redaction rule) on each.

- [#399](https://github.com/Oscaner/skills/pull/399) [`d42cd05`](https://github.com/Oscaner/skills/commit/d42cd0583559c3e25e668cfb713d1a00721b16e0) Thanks [@Oscaner](https://github.com/Oscaner)! - **One read/write path for the working tree — the in-flight record, the strict lock, and the plan-ledger gate (P21).** A dispatch now records its intent before it spawns: an `InFlight` record (pid, command, start time, wave, slug) written under the exclusive lock the engine keeps for the working tree, updated by the sampling loop and released on every graceful exit. A second dispatch in the same tree is refused — any slug, not only its own — and the refusal names the holder (pid, command, started time, elapsed time, wave, slug). The judgment is the record's existence plus its holder pid's liveness; whether the lock is still held never decides anything, because a clean exit removes its own lock. A record whose holder is gone is refused too, and the only takeover path is the explicit `--steal-stale` flag (`implement` / `review` / `fix`, never `--dry-run`, which keeps its zero-write preview and exits 1 while the tree is held). An unreadable record is a three-state fact, not a fail-open: unreadable and locked stays held, unreadable and unlocked stays held, and the sole exit is `--steal-stale` — never a silent clean. `board` and the preview report the takeover as a hint and write nothing. Process facts move behind one OS read face: `ps-list` answers liveness, the PPID chain and the start-time tolerance that guards pid reuse (`|startTime − startedAt| <= 60s`; an unreadable start time is treated as a live holder), while the process-GROUP cumulative CPU reading stays `ps -g` as the declared exception to "prefer a mature package" — `pidusage` is never adopted, and a PPID descent would miscount a leader that exits and a `setsid` grandchild. Three runtime dependencies join (`proper-lockfile`, `write-file-atomic`, `ps-list`), and the standalone `liveness.json` diagnostic product is gone — one writer, three readers, one record.
  
  The pre-flight runs in a fixed gate order — `tree-clean → in-flight → graph → plan-ledger → wave → doc-contract` — and renders that order with the checked list. The new `plan-ledger` gate evaluates the two ledger-scope rules (`closed-wave-fits-depends-on-layers` · `planned-tasks-vs-recorded-tasks`) on plan, wave and branch dispatches, and both rules now derive from the contract's rule-declaration plane instead of fifteen hard-coded constructions. "The plan leads the ledger" is an informational row (`plan-ledger: info (plan leads ledger by N tasks)`), never a refusal: a wave's planned tasks legitimately run ahead of the recorded ones. Appending mid-plan is a supported path and it is decided on fact, not on a new declaration field — every closing wave row stamps the plan's task set at that moment, so a mixed batch's unstarted member is an append when it is absent from the snapshot (it dispatches as a new wave) and a stale entry when it is present (it stays `mixed-batch`). A wave row without a snapshot reads as unknown and stays conservative. The plan document's own shape moves with it: task blocks are `### Task N:` sections whose fields are `####` headings, and `cdd schema get plan --output skeleton` emits only that form — while the former `- **Field**:` bullet shape stays readable as input, so an existing plan parses unchanged.
  
  Round counters read as CYCLE numbers, not ordinals: `rounds.fix = [2,3]` means the fixes of review 2 and 3, and `board` renders it that way (`review×1,2,3 · fix×2,3`). Crash artefacts now derive their name and their attempted-handoff pointer from the round's single identity, so a crash record names its real wave, the stale artifact name is gone, and `CrashRecord` gains the two post-hoc facts `dispatchBase` (HEAD before the dispatch) and `commitsSince` (the commits landed after it) — diagnostics only, outside every reviewed identity and every gate.
  
  The kairos skills carry the consumer face of the same contract: `cdd-plan` declares how appended work enters (real `DependsOn` edges onto closed tasks, a fresh wave, no rewrite of a closed task's content, `Acceptance` as usual), and `cdd-dev` states that a ledger behind the plan is a hint rather than an error and quotes the three canonical recovery sentences — look at the working tree first · commit the changes that work · discard the ones that are broken. The same three sentences are the engine's word face, and a regression gate keeps `pgrep`, `git stash` and `checkout --` out of every shipped skill.

- [#405](https://github.com/Oscaner/skills/pull/405) [`1cd8248`](https://github.com/Oscaner/skills/commit/1cd82485aa0865fdd2938deb3591be2f595f0cc9) Thanks [@Oscaner](https://github.com/Oscaner)! - **A plan revision reopens the branch face.** A branch re-review judges the plan revision, so the branch line's identity document is the plan itself — and its dispatch gate now reads that identity: once a plan revision moves past the one a completed branch review bound, `cdd review --type branch` is accepted as the reopened branch-review round instead of being refused as a closed face. An unchanged plan keeps the closed face and its refusal, so a clean branch line is never re-dispatchable by accident.
  
  The derived next hop follows the same identity: a drift-reopened line's active hop is its review lead, so whatever exit-side route a read face observed (the line's own closure, a face-to-face station, or no route at all) is presented as the reopened review hop. `board`'s `next:` and the CLI refusal therefore name one object — `doc-drift · the next round is branch-review` on the branch face — which is the shape the wave closure already hands the user when it points at a branch review. The board's branch row reads that same judgment, so its mark and its `next:` line can no longer disagree: a drift-reopened line shows as the current face (`▶ open`) instead of `✔ closed` beside a live review command. The satisfaction of a dispatch is the gate's ruling and nothing else: the next-step count table's judgment (blocker / warn / nit, the soft cap, the fix hop) is untouched, and an already-open hop keeps its route, because a pending fix outranks drift.
  
  The dispatch gate reads that same reopen scope, so the scope is one fact on every face. A moved document reopens the review lead only where the line's own next hop is an exit-side route (its closure, a face-to-face station, or none); a line that still owes a fix keeps the pending fix as its next round even after its document moves, and the gate accepts exactly the verb the next-hop derivation names. The lifecycle frontier derives its hop through the same assembly, so a drift-reopened closed line's lookahead renders the same `next:` line the board does instead of an absent hop.

- [#405](https://github.com/Oscaner/skills/pull/405) [`fd74b68`](https://github.com/Oscaner/skills/commit/fd74b68f88e16899a9ba51fe98505b9231cc1d9a) Thanks [@Oscaner](https://github.com/Oscaner)! - **A charter is judged by charter criteria.** `cdd review --type overall` no longer borrows the phase-spec narrative criteria: the charter has its own criteria body with its own five lenses — `scope` · `inventory` · `dependency` · `acceptance` · `boundary` — and it judges six things, and only those: each phase's Scope names a program increment rather than implementation detail; the Phase inventory, the dependency graph and the documented execution order agree (every edge marked hard or soft, every order one the edges allow); each acceptance cell is decidable when its phase closes; the Non-goals actually fence the program; the change record is a decision record rather than a work log; and the inventory agrees with the tree (a closed phase is marked Done, and work no registered phase carries never appears as a delivered increment). A charter review carries none of the implementation-face evidence duty: the reviewer is not asked to run the repository's typecheck or test commands, and not to pin every claim to a `path:line`. Lending the charter the phase-spec criteria is what pulled implementation detail into charters — the charter owns the program's shape, never a phase's code. The shared severity calibration still rides every criteria body unchanged (the four blocker questions, the silence-is-not-permission sentence with its artifact / audience slots, the set-aside ledger and the closing acknowledgement).
  
  Criteria-body selection is now explicit (`reviewBodyOf`): `wave` · `branch` · `plan` · `overall` each select the criteria body of their own name, and the two spec-shaped document targets (`phase-spec` · `single-spec`) share the ONE narrative body under the `spec` criteria key — a second prose copy does not exist. The criteria line of a review prompt still speaks the target-type word the `--type` flag declares, so a `phase-spec` or `single-spec` review keeps naming its own document shape while reading the shared body. The template contract's `$version` moves to 20 (the `overall` row's fixed prefix changed).
  
  The package README (both languages) gains a review-criteria table: one row per target type, naming the criteria body each one selects and the charter's charter-only rule.

- [#405](https://github.com/Oscaner/skills/pull/405) [`13ed323`](https://github.com/Oscaner/skills/commit/13ed323e521b57ea2b8c225d93ce90cb520c6099) Thanks [@Oscaner](https://github.com/Oscaner)! - **The output face closes: a two-key capsule and a trailing `next:` (P22 §10).** A round's capsule line is now `status: <status> · handoff: <handoff>` — the `blocker` cell is gone. Its whole information content was the blocker count, and the count is already decided by the status above it (any blocker ⇒ `CHANGES_REQUESTED`, warn/nit-only ⇒ `REVIEW_FIX`, none ⇒ `APPROVED`), so the cell made every consumer read a number it could derive. The failure face (`BLOCKED` / `TIMEOUT`) is byte-identical to before: it never printed that cell, and its `handoff` cell still appears only when the round wrote a crash record.
  
  The fix round's disposition line moved too. `fixed N · rejected M` used to print after the capsule's `next:` suggestion; it now prints between the status line and `next:` — the consumer's output ends on the one line it executes.
  
  ```
  status: APPROVED · handoff: .kairos/cdd/p3/tasks-1-fix-1.json
  fixed 1 · rejected 1
  next: review --type wave --tasks 1 --plan docs/kairos/plans/p3.md
  ```
  
  Nothing else changed: the `next:` literal, the failure stderr channel, the round records and the disposition accounting are untouched. The blocker count still drives convergence in `NextStepRouter.next` — only its rendering was retired.

- [#405](https://github.com/Oscaner/skills/pull/405) [`7afa4b8`](https://github.com/Oscaner/skills/commit/7afa4b8f7469a9d271119798b5d220190eadb120) Thanks [@Oscaner](https://github.com/Oscaner)! - **The `status` front-matter field is retired from the document contract.** It declared three times (`overall` · `phase-spec` · `single-spec`) and no rule ever read it, yet every writing agent had to keep it in sync by hand — and 21 of the repo's 22 documents sat at `Draft` for their whole life, the single `Approved` being a hand-written literal. The three registry elements are gone, so the field is no longer required, no longer domain-checked, and no longer emitted by the skeleton: `cdd schema get <type> --output skeleton` now produces a head of `title` · `doc-type` · `version` · `date` · `slug` · the type's own keys · `author`, and every rendered skeleton still passes its own contract judgment.
  
  No gate replaces it. A document that still carries a `status:` key parses and judges exactly as before — the stray head key is a residue of a retired field, not a violation, and a "no residual `status`" rule would be a new machine paying for an old field. Code that reads a document head keeps answering `status` when the key is present (the board's doc line still renders it), so existing documents degrade to a shorter line rather than to an error.
  
  The corpus shipped with this package's own repository drops the line from all 22 documents (`docs/kairos/overalls/**` · `docs/kairos/specs/**`), with the corresponding skeleton, registry, projection-snapshot and CLI pins reanchored. Only document heads lose the line: a phase spec that quotes the historical head shape inside a code fence keeps it, because that fence documents that phase's own head rather than a live one.

- [#405](https://github.com/Oscaner/skills/pull/405) [`daca220`](https://github.com/Oscaner/skills/commit/daca220ef6f9d11041ee0071172d7266c54cc854) Thanks [@Oscaner](https://github.com/Oscaner)! - **One target vocabulary — from the CLI to the pipeline (P22 D73).** The engine's target types are now the six words the documents themselves declare: `phase-spec`, `overall`, `plan`, `single-spec` (the document shapes) and `wave`, `branch` (the node shapes). `--type spec` is retired and the `spec ⇄ phase-spec` translation class is gone, so a dispatch names its target once and every downstream face reads that same word: the faces table (`targetFaces`), the pipeline table (`PIPELINE_NEXT`, now keyed by `TargetType`), the ledger line keys, the handoff carrier names, the round report/log names, the crash records and the rendered `next:` literals.
  
  Consumer-visible effects. `cdd review` / `cdd fix` accept `--type phase-spec` (the previous `--type spec` spelling is rejected by the enum); `--type overall` and `--type single-spec` are dispatchable targets of their own, each with its own round line (`overall-review-N`, `single-spec-review-N`) instead of folding the charter's rounds into the phase-spec line — the board's `overall` row reads the `overall` line and its `spec` row reads the line the document itself declares (`phase-spec` for a phase spec, `single-spec` for a standalone spec), including that line's own pipeline station (a closed `single-spec` renders `done`, never the phase-spec line's `cdd-plan` handoff). The `--spec` flag is retained unchanged; only its help text now reads "the document under review — a phase-spec, an overall charter or a single-spec". The doc-contract gate judges all four document shapes by the document's declared `doc-type:` key rather than by the command's `--type`.
  
  Renamed engine artefacts (the byte face of a run in progress). A phase-spec round's carrier is `phase-spec-review-{round}.json` / `phase-spec-fix-{round}.json` (previously `spec-*`), and the overall / single-spec lines carry `overall-*` / `single-spec-*` families; round reports, logs and crash records follow the same `{type}-…` stem. Rounds already on disk under the retired spelling are never rewritten; they are still READ. A one-release read alias resolves a `spec`-keyed ledger row and a `spec-review-{N}.json` / `spec-fix-{N}.json` carrier as the line the workspace's identity document DECLARES — a phase that was mid-flight across the rename keeps its recorded reviews and fixes, and so does a charter (whose pre-rename rounds sat under the retired spelling because `spec` was the only document word the enum carried). Before this release a legacy row rendered no round counts and its `next:` re-opened the line at `review`; after, the line renders its counts again and a closed line stays closed, handing off to the next pipeline face (or, for a standalone single-spec, to the terminal `done`). The alias is scoped to one ledger file, and that scope is what makes it unambiguous: a ledger lives at `.kairos/cdd/<slug>/progress.json` keyed by the reviewed document's own declared `slug:`, so a charter's rounds sit in the program-slug workspace and a phase's in the phase workspace — within one file a retired `spec` key can only be that workspace document's own line, so the declaration names which line word reads it. New rounds book on the same row (a stored row key is never rewritten) while their carriers are written under the new spelling — the alias is read-only, and it retires with the release after this one. The alias also reports the name it resolved: a hop that points the next round at a migrated carrier (the rendered `--reviews`, `INPUT_REVIEWS`, the fix criterion's input set) names the file that exists, so a fix round mid-flight across the rename reads the review it must dispose of instead of an empty canonical path. `PipelineKey` is now derived (`Exclude<TargetType, "single-spec">`), and the `overall` / `single-spec` pipeline rows are the program-level terminals (`{ kind: "done" }`).
  
  The kairos skills carry the consumer face of the same rename: `cdd-spec-writer`, which authors all three document shapes, dispatches its review round with the session target's own word — `review --type <single-spec|phase-spec|overall> --spec <path>`.

- [#405](https://github.com/Oscaner/skills/pull/405) [`1898d44`](https://github.com/Oscaner/skills/commit/1898d440886a7389e749c8313213fcddba1ab282) Thanks [@Oscaner](https://github.com/Oscaner)! - **A round is judged by its terminal verdict, and its liveness is read from the child alone.** Every dispatched round now closes with a verdict — `{ treeClean, targetAction }` — written into its own round record, and the record itself is unconditional: a blocked or timed-out round books a record too (`op`, cycle, attempt, the pre-dispatch HEAD as `dispatchBase`, the verdict, the graded violations and the carrier path), so "the round did nothing" is never a silent absence. Completion is a criterion per verb, never the child's exit code: `implement` requires a commit since the group's baseline (the earliest round record's `dispatchBase`), `review` requires a findings carrier that exists and validates (`{"findings": []}` is an approving carrier, not a violation), and `fix` requires a disposition for every finding of the requesting review handoff. Hard violations (an empty round, a missing or malformed judge carrier, an unmet disposition criterion, a missing or contract-violating test-evidence file, a plan structure edit made inside the round) exit non-zero and are booked; soft ones (an absent implement carrier, a dirty tree) only warn and join the derived `contractViolationCount`. The persisted counter retires — the count derives from the records, the tree observation rides `verdict.treeClean`, and `completedCycles` answers "did this round succeed" as a verdict rather than a membership test.
  
  The fix disposition slot is new on the work carrier: a map keyed by the requesting finding's `summary` text verbatim, valued `{ status: "fixed" | "rejected", reason?: string }`, with six named hard cases around it. The requesting handoff stays read-only apart from a ruling appended to its `notes`, and the docs-fix shell carries the same obligation as the work-fix shell.
  
  Each round also gets its own log: the three dispatch verbs run the child over pipes and land its stdout and stderr in `.kairos/cdd/<slug>/logs/<stem>.log` (the report stem, `-a{attempt}` on a re-dispatch, created before the spawn, drained and closed after the exit, never echoed). The round's own `CDD_BLOCKED` line — rejected, cut short, timed out or hard-judged — now names that path; a pre-flight refusal (dirty tree · in-flight · doc contract) names none, because no round was ever dispatched. Liveness loses its workspace-mtime leg: the sampler reads two child-owned signals instead (log growth and process-group CPU advance), any one advancing leg counts as progress, and the four states are unchanged — including `stalled` after the idle threshold when a single leg is readable and `unknown` (fail-open) only when no leg is readable at all. A wave carries at most three tasks, enforced as a hard gate in two places — the plan-scope rule `wave-width-at-most-three` and the wave gate's `wave-too-wide` / `too-many-tasks` refusals, both naming the offending task ids and the `DependsOn` repair. The engine never splits, truncates or reorders a wave.
  
  "Next" converges to one derivation: `NextStepRouter#nextHop` answers the face, the in-face hop, the face-to-face station and the rendering route in one object, read by the capsule, the dispatch gate, the board and the lifecycle frontier alike — while the loop-versus-converge judgment stays exactly where it was, in the blocker/warn/nit count table. The board renders per verb: `review 10 ✓ · fix 10 ✓`, a `✗` mark that cannot be omitted, findings as a `+N` suffix (omitted at zero), an attempt superscript only above the first attempt, and no range form — there is no `--verbose` flag. The round record's plan-structure snapshot judges a structural plan edit made inside a round as a hard violation, presented only through that round's `violations`.
  
  The package README (both languages) now states the round log path, the two wave-width refusals and their repair, the `dispositions` slot and the review-cycle soft cap (by constant name — no copied number). `cdd implement --help` states the wave width alone, in its `description` and on the `--tasks` options line.

## 4.2.0

### Minor Changes

- [#392](https://github.com/Oscaner/skills/pull/392) [`c8af116`](https://github.com/Oscaner/skills/commit/c8af1163220b1802b0440e9b73d00d6bf14d27fe) Thanks [@Oscaner](https://github.com/Oscaner)! - **`cdd-engine` — new eighth verb `cdd init` (minor).** `cdd init --harness=<claude|pi> [--update]` bootstraps `kairos` and its two upstream packages through the harness's own command channel: a serial per-step sequence, first failure stops the run, exit code 1 on failure with the failing step's argv and exit code on stderr, `127` when the harness binary is missing. The command bytes live only in the `PLUGINS` table (`face/plugins.ts`), so the install sequence and the README install table share one source; the verb is repo-independent (no `.kairos/` workspace, no ledger, no doc reads), and `--dry-run` renders the step plan it would run (`would run:` per step plus a summary line, exit 0, zero spawn). This release also retires the dead `INSTALL_ROWS` / `HostRow.install` / `infra/process.ts` (`ProcessRunner`) declarations and re-anchors the command-surface pins on the eight-verb enum: the kairos-side `CDD_SUBCOMMANDS` gate now derives from the engine's `CLI_COMMANDS`, and `CliVerb` / the help tables / the per-command help legend carry `init`.
  
  **`kairos` — README install surface (patch).** The install section collapses to one command plus one table (`Package | Claude Code | Pi`, three rows in `PLUGINS` order), the retired `### From pi` / `### Upstream dependency install` sections are gone, and the nine install pointers in the four shipped `SKILL.md` files (`cdd-design` six, `cdd-plan` one, `cdd-close` one, `cdd-spec-writer` one) now target the kairos README's installation table.
  
  **Post-publish verification (deliberately outside this release's acceptance surface).** The published `@latest` form of `cdd init` is verified after release: until this changeset is published, `npx -y @oscaner-skills/cdd-engine@latest init` exits 2 with `unknown command 'init'`, which is expected rather than a gap in this change. The pre-release manual check is the local-source form (`node packages/cdd-engine/src-next/bin.ts init --harness=<claude|pi>` plus `--update`) run in an empty non-git directory with no global `cdd` — it really installs packages, so it is a pre-release human step, not CI.

## 4.1.0

### Minor Changes

- [#381](https://github.com/Oscaner/skills/pull/381) [`8d09b73`](https://github.com/Oscaner/skills/commit/8d09b7399c69c7e2ba63b92083a5f25ea4a1d99b) Thanks [@Oscaner](https://github.com/Oscaner)! - **cdd-engine** — child dispatch pins the prompt cache to five minutes: a claude child is spawned with `FORCE_PROMPT_CACHING_5M=1` and a pi child with `PI_CACHE_RETENTION=short`, both merged over the inherited environment so an inherited opposite value is overridden. The cursor host retires: `HostId` is `claude | pi`, detection no longer reads `CURSOR_TRACE_ID`, and no cursor-specific manifest is emitted.
  
  **kairos** — the `.cursor-plugin` manifest retires from the emitted marketplace, and the README family names Claude Code and Pi only.

## 4.0.1

### Patch Changes

- [#377](https://github.com/Oscaner/skills/pull/377) [`7e5192e`](https://github.com/Oscaner/skills/commit/7e5192efc404793e8047586d3e6385f4465690c2) Thanks [@Oscaner](https://github.com/Oscaner)! - claude dispatch: pass `--exclude-dynamic-system-prompt-sections` so the per-machine sections (cwd, env, memory paths, git status) move out of the system prompt into the first user message. Every CDD dispatch starts a new harness session, so a changing git status alone used to invalidate the tools+system prompt prefix on every round; with the flag the prefix stays byte-stable across dispatches and can be served from the harness prompt cache.

## 4.0.0

### Major Changes

- [#370](https://github.com/Oscaner/skills/pull/370) [`bd125f0`](https://github.com/Oscaner/skills/commit/bd125f0e23b93ccde273978606fa3d936dcf1fa2) Thanks [@Oscaner](https://github.com/Oscaner)! - P15: document identity moves to the declared front-matter `slug:` key, and the file-name-derived identity retires — a **major breaking** change with **zero dual-read**. The board command takes document paths (`cdd board --plan <path>` / `cdd board --spec <path>`) instead of a positional slug, per-run workspaces are keyed by `slug:` (`.kairos/cdd/<slug>/`, the same key the board renders from), and the retired path keys (`spec:` / `parent-program:`) are no longer read. The kairos skills follow the same key: the authoring nodes land `slug:` on every document (a phase-spec also lands `program:`), the plan header inherits its `slug:` from the approved spec it plans, and cdd-report resolves program attribution through `progress.json#plan` → the plan's `slug:` → the spec of that slug → the spec's `program:` → the overall.
  
  The redundant `depends-on:` front-matter key retires in the same major. It was declared on three doc types (optional on a plan, required on a phase-spec / single-spec) but read by nothing: the phase-level dependency edge is the overall spec's **Dependency graph** plus its **Phase inventory**, and the task-level edge is the plan body's `DependsOn` field — the only dependency fact the engine enforces. `schema get <doc-type> --output skeleton` no longer emits the key, the `ChainRoot` parse no longer carries it, and the doc-contract gate accepts documents with or without it — deleting the line from an existing document is the migration, and leaving it in place changes nothing.

- [#372](https://github.com/Oscaner/skills/pull/372) [`6926baa`](https://github.com/Oscaner/skills/commit/6926baab3690850cbe39dffa0bc49a458af1a3c6) Thanks [@Oscaner](https://github.com/Oscaner)! - P17: the `overall-spec` doc type retires and the charter's class name becomes `overall` — a **major breaking** change with **zero dual-read**. The new value lands once in `DOC_TYPE_VALUES` and every derived surface follows it: the `doc-type:` front-matter value, the declaration registry key, the `cdd schema get overall` key, and the pipeline's doc-key branches. Overalls also move to a third doc root, `docs/kairos/overalls/` (alongside `docs/kairos/specs/` and `docs/kairos/plans/`). Migrating a consumer is two edits: change the document's `doc-type: overall-spec` to `doc-type: overall`, and move the file from `docs/kairos/specs/` to `docs/kairos/overalls/` — the engine reads no legacy spelling; the `docs/kairos/overalls/` location is the new convention that the kairos tooling and docs assume. The kairos skills and the README family follow the same spelling and doc-root move.
  
  The review read face gains `INPUT_OVERALL`: a face whose spec carries a `program:` now carries the parent charter, and the spec axis judges **program conformance** — the phase must sit inside the scope the overall's Phase inventory registered for it, and a phase that reaches beyond it is a completeness finding. Template contract `$version` 15.
  
  A document declaring the retired `doc-type: overall-spec` now reports the accurate failure — the value sits outside the declared domain and the wording names the allowed domain — instead of the previous false "missing `doc-type:` key" finding.
  
  The handoff carrier is one op-derived plane instead of the face-bisected pair: `implement` / `fix` write the `work` plane (`status` · `artifacts` · `notes`) and `review` writes the `judge` plane (`findings` · `artifacts` · `notes`), so the `delivery` / `findings` carrier split and `HandoffFamily.schema` are gone. A docs-fix round now reports `status` like every other work round — the residual-findings encoding and the dead `failure_category` field are removed — and the template contract moves to `$version` 16. The wave gate also gains a static-batch guard: dispatching a `--tasks` set that hits a derived `DependsOn` batch mixing closed and open tasks returns a `mixed-batch` BLOCK (a batch closes as a unit) instead of letting the leftover tasks ride out as their own wave.

### Minor Changes

- [#369](https://github.com/Oscaner/skills/pull/369) [`64dcf5d`](https://github.com/Oscaner/skills/commit/64dcf5dac45e99376dff9dd9814b982cfdea2173) Thanks [@Oscaner](https://github.com/Oscaner)! - P14: one-shot CDD child sync-completion clause, `handoff-absent` crash cause with `contractViolationCount`, and a dirty-tree BLOCK message that names orchestrator-side recovery while the engine only refuses — never stashing, making a temporary commit, or resuming a dirty tree.

- [#370](https://github.com/Oscaner/skills/pull/370) [`9f740c6`](https://github.com/Oscaner/skills/commit/9f740c62dd115cd564c47fe354f98690674d27fe) Thanks [@Oscaner](https://github.com/Oscaner)! - Child prompt Bash discipline: the shared clause set now (a) requires a `timeout` on every Bash command with a hard per-invocation ceiling sourced from `TerminationPolicy.CHILD_BASH_TIMEOUT_MS` (a discipline constant, not a phase budget), and (b) forbids unbounded loops (`while True: pass`, spin-waits) — every wait must carry its own terminating condition. Template contract `$version` 12.

- [#371](https://github.com/Oscaner/skills/pull/371) [`f4f456d`](https://github.com/Oscaner/skills/commit/f4f456db1ac0710c4b52a703eb84c1a954582660) Thanks [@Oscaner](https://github.com/Oscaner)! - Review-face discipline hardening: the shared review shell now carries two hard disciplines — (a) read-only: a review mutates no tracked content, index, HEAD, or branch state; its prescribed `OUTPUT_*` artifacts are the only writes, and history is read through `git show` / `git diff` / `git log`; (b) single agent: a review does the whole diff itself and never spawns a subagent for part of it or for a second opinion, overriding any dispatched skill's parallel-sub-agent default. The branch axis gains three judgment points a green run cannot show — design (does the changed structure fit the codebase and is it the simplest structure that solves the plan's problem), test adequacy (would these tests fail if the code broke), and migration (does every breaking change name the path a not-yet-migrated consumer takes). Template contract `$version` 13.
  
  One-shot child-prompt hardening (landed under the same minor): the shared sync-completion clause now names the fact that makes it absolute — ending your turn with anything still running exits the process and the work and the handoff die with it — and the subagent class: a background subagent is a yield-and-wait path exactly like a background command, where `bg_run` / `bg_delegate` had been the only names. Template contract `$version` 14.

## 3.1.0

### Minor Changes

- [#364](https://github.com/Oscaner/skills/pull/364) [`eb4298a`](https://github.com/Oscaner/skills/commit/eb4298ad07fb39de403330fd5aa185619e65d4d0) Thanks [@Oscaner](https://github.com/Oscaner)! - Child dispatch hardening for terminated rounds: the child's stdin is closed and its process group is reclaimed when it exits, so an open stdin or a grandchild holding the output pipes no longer hangs a round. The termination fact now rides `DispatchOutcome.termination` (cause, idle time, last sample), and `timeoutCount` increments from that fact alone. A terminated review round whose handoff draft is valid and carries at least one finding is promoted — read back normally, recorded, exit 0 with a single `CDD_WARN`, and its crash record is marked `promoted: true`; every other terminated round keeps the TIMEOUT failure face. TIMEOUT and BLOCKED summary lines no longer print a placeholder `blocker:` value, and `handoff:` appears only when the round wrote a crash record and then points at it. A terminated round now reports its idle time and last sample verdict on its single `CDD_BLOCKED` stderr line, and its crash record carries `idleMs` and `lastSample`.

## 3.0.1

### Patch Changes

- [#355](https://github.com/Oscaner/skills/pull/355) [`f8c93ab`](https://github.com/Oscaner/skills/commit/f8c93abe818ca5b64207e50681bc4694e222138d) Thanks [@Oscaner](https://github.com/Oscaner)! - fix: publish the compiled `dist/` instead of raw `.ts` sources, so `npx @oscaner-skills/cdd-engine` no longer fails with `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING` on Node versions that refuse type stripping under `node_modules`.

## 3.0.0

### Major Changes

- [#344](https://github.com/Oscaner/skills/pull/344) [`4148e01`](https://github.com/Oscaner/skills/commit/4148e017e175af474b5eae3d089a092e492f6994) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: 文档头部 front-matter 化 + 登记表驱动正文解析统一（major breaking · 零 legacy 兼容）:
  
  - **头部元组全量 front-matter 化** — 四类文档头部的 bullet 元组（`**Version**` / `**Status**` / `**Author**` / `**Spec:**` / `**Parent program**` / `**Depends on**` / `**Base**` / `- **Doc type**:`）整面退休，改为 YAML front-matter 键（`title` / `doc-type` / `version` / `date` / `status` / `author` / `spec` / `parent-program` / `parent-version` / `depends-on` / `base` / `issues`）；正文 H1 删除，`title:` 为唯一标题源。消费者需自行迁移既有文档（`schema get <type> --output skeleton` 可重吐头部）。
  - **判定改走 typed head record** — presence / domain / 版本血缘 / 父血缘等头部判定从行扫改为读 `FrontMatterExtractor` 拆出的 typed head；`Finding.field` 改 front-matter key 形态、固定 message 去 bullet 字面量；`doc.ts` 死头成员（`headerLines` / `markerLine` / `markerValue` 家族）整删。
  - **skeleton 吐 front-matter 头** — `schema get … --output skeleton` 的头部段经节点焊接（`yaml` 的 `YAMLMap`+`Pair`+`Scalar`）强制发射：content 填充槽单引号（`:::fill` 引号化，杜绝 YAML flow 歧义）、版本/链接/状态键保持裸标量，链接槽吐 `<docs/kairos/specs/…-overall.md>` / `<docs/kairos/specs/…-design.md>` 路径示例——占位符本身即头部形状规约（D3 骨架同源）。头部键集是**独立的发射清单**（投影的 `frontmatter` 列表：必填头键 + 该型的可选头键），故 plan 骨架吐 `depends-on:` / `base:`、single-spec 骨架吐 `issues:`；`parent-version` 是唯一的显式排除（optional shape-typed 键，`v<n>.<m>` 域不接受任何占位形态）。
  - **front-matter 解析错误携位（[#341](https://github.com/Oscaner/skills/issues/341)）** — `FrontMatterExtractor.split` 不再把 YAML 解析失败吞成 null head：引擎的 `YAMLParseError` 经 `LineCounter` 喂出 `linePos`，型化为 `FrontMatterParseError{line, column, reason, source}` 挂在 head 上；pre-flight 对不可解析 front-matter 报「not valid YAML: {reason} on line {line}, column {column} (`{source}`)」BLOCK，不再误判为「declares no `doc-type:`」（D1 错误携位）。
  - **链接形态见型单判（[#342](https://github.com/Oscaner/skills/issues/342)）** — `LinkTargetShape` 值类统一链接 target 形状：裸相对路径合法，markdown-shell `[l](p)`、URL `://`、空白与 `()[]<>` 拒绝；`link-shape` 是全解析面唯一的格式报告者，resolution 策略对非法 target 静默 `continue`，chainRoot 不再以 `{target: 原始字符串}` 提交双重失败（D2 形态见型，单 finding）。

- [#347](https://github.com/Oscaner/skills/pull/347) [`ef0276e`](https://github.com/Oscaner/skills/commit/ef0276e3eec397cd38c3628040f84df4b8c71234) Thanks [@Oscaner](https://github.com/Oscaner)! - feat!: P11 dispatch contract 收口——child Return 去结构化 + `--dry-run` 真只读预览（D50）:
  
  - **① child Return 去结构化** — agent 的返回结构不稳定，引擎对 child stdout 固定两行（`status:` / `artifacts:`）的解析导致无意义 BLOCK，而该结构今日已是**死数据 + 一道 presence 门**（`#parseBlockReturn` 的 status 零消费者 · stdout 的 `artifacts:` 仅 hermetic fallback 用）。改为：模板 `## Return` 收为**单个散文契约块**（`RETURN_PROSE`，`RETURN_STDOUT_BLOCK` 更名）；引擎**零解析** child stdout——删 `#parseBlockReturn` · 删「exit 0 但无 status 行 → BLOCKED」门 · 删 `DispatchOutcome.artifacts` 与 `ReturnZone` 接口/`returnFormats()` 内省；唯一进程信号 = child 非零退出码，结论一律来自 **handoff 草稿 + test-evidence 回读**；散文不转发到 stdout（机器面），仅存入 crash record 的 `stdoutTail`（`STDOUT_TAIL_MAX` 限界）。
  - **② `--dry-run` 真只读预览**（issue [#345](https://github.com/Oscaner/skills/issues/345) 采纳方案 b）— 旧语义是「模拟派发并 book 一轮」（写 `<kind>-review-N.json`、消耗 review 唯一槽位、经合成 dispatch `() => ({ status: "APPROVED", findings: [] })` 伪造结论），与「不写产物」的文档承诺相反。改为**纯读的下一步预告**：零 repo 写入（不 `Workspace.ensure()` · 不 `migrateJsonChild` · 不 `renderBrief` · 不 `persistHandoff`/`recordRound`/`recordReviewed*` · 不写 crash record）、不占轮次；输出单块 `cdd <verb>: preview (no repo changes)` + `step:` / `reads:` / `would write:` / `would record:` / `child:` 五行，**不打印 `status:` / `next:`**（结论未定，打印即伪造）。pre-flight 四门照常跑（纯读），拒绝则输出与真实运行一致的拒绝面并 exit 1。合成 dispatch 删除。收窄为 implement / review / fix 专用——其余命令（`base` / `schema` / `issue` / `board`）携带该旗标 → usage 报错、exit 2（静默忽略的旗标是消费者心智负担）。
  - **③ 抽象与遗留清理** — 预期产物名由 `CliLifecycle` 的私有散点（`#outputOf` / `#evidenceName` / `#evidencePrefix`）提取为 `RoundNaming` 类（session 面），由 `CliLifecycle` 与 preview **两面共用**；写点自 ensure 收口——`#sceneOf` / `#runBase` 两处显式 `Workspace.ensure()` 调用点退休，`#runWork` 在预检后、首个写点前对**所有面**补一次（`dryRun` 跳过）；`migrateJsonChild` 全调用点 + 方法本体 + 直测退休（`#readBase` 改走 `Workspace.readJson`）。
  - **④ 文档面** — `declare.ts` flag help + `README.md` + `README.zh-CN.md` 同批一致为「preview the next dispatch step and its expected artifacts — zero repo writes, no round consumed」。
  - **⑤ dispatch 输入面命名收口（breaking）** — 旗标 `--findings` 指向的是评审轮的产出文档（`<kind>-review-<N>.json`）而非 findings 本身，改名 `--reviews`：argv 通道键、`PathArgs.findings` → `PathArgs.reviews`、prompt token `INPUT_FINDINGS` → `INPUT_REVIEWS`、`Route` 的 fix 跳、`Round.findingsPath` → `Round.reviewsPath` 同步。领域词 findings（`Round.findings` 行集、`CARRIER_FINDINGS`、严重度枚举）保留。

### Minor Changes

- [#350](https://github.com/Oscaner/skills/pull/350) [`481edb9`](https://github.com/Oscaner/skills/commit/481edb97552c5a0a30d2bd7438af75037914830d) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: child-dispatch termination face (P12 · issue [#346](https://github.com/Oscaner/skills/issues/346)):
  
  - **Async dispatch** — `DispatchStep` is now asynchronous (internal type seam, not part of the package contract); the old synchronous signature is dropped with no compatibility shim. Process-group creation, group kill, SIGTERM→SIGKILL escalation, parent-exit cleanup and the wall-clock cap are all delegated to execa.
  - **Stall judge and dual-signal sampler** — a stateful, zero-I/O `StallJudge` plus a two-leg I/O `Sampler`; an unreadable leg fails open (never kills).
  - **Sampling loop with heartbeat** — immediate first sample, then an unref'd 60s tick; the heartbeat file is overwritten each sample, deleted on normal completion and kept on termination.
  - **Stall kill trigger** — the sampling loop's first `stalled` verdict fires the terminator's group kill (`subprocess.kill()` via execa; zero engine signal logic, `detached` never set).
  - **Three-cause derivation + fallback** — `over-budget` (execa `timedOut`), `stalled` (the engine's own kill, judged ahead of the signal leg), `signal` (any external signal, by semantic never the literal), `unknown` (the unattributable fallback).
  - **Terminated rounds conclude `TIMEOUT`** — the lifecycle judges the termination fact BEFORE the child-exit branch (a killed child's code is null), the reason rides the CDD_BLOCKED channel, and the failure face is unchanged: no `next:` line, no auto-retry.
  - **Crash record for terminated rounds** — the death-facts object gains the `termination` fact: derived cause, the in-memory last sample (`lastSample`), and an honest `exitCode: number | null`.
  - **`timeoutCount` increments** — the progress counter's first real writer: one TIMEOUT round lands, the count goes up by one.
  - **Known boundary** — execa's `killDescendants` is best-effort and does not reach descendants that created their own process group or session (e.g. `setsid` daemons).

- [#340](https://github.com/Oscaner/skills/pull/340) [`8d4f89b`](https://github.com/Oscaner/skills/commit/8d4f89b2c3377c0172dd0179e5e16779ca61004d) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: plan review round context 注入 spec doc（`INPUT_SPEC` · D44）:
  
  - **`INPUT_SPEC` token** — plan-review 的 round context 新增 `INPUT_SPEC`：从 plan 文档头的 `**Spec:**` 链（`PlanDocType.chainRoot.specLink`）派生的设计 spec 锚（spec 完全不可见 → 现可见），使 reviewer 能judge 计划是否与其设计 spec 对齐。
  - **plan 评审判据** — `REVIEWS.plan.axesGuide` 增 spec conformance 轴：每条 spec 需求必须映射到一个 task；无 task 承接的 spec 需求 = completeness finding。
  - **注入链** — `cli#sceneOf` 的 `case "plan"` 复用已读的 `planText` 派生 `specLink`（零二次文件读）→ `DispatchScene.specLink` → `Lifecycle#valuesOf` → `REVIEW_CONTEXT` + `TOKENS`；off-plan 面 slot 空（assembler 丢弃）。

### Patch Changes

- [#340](https://github.com/Oscaner/skills/pull/340) [`5ca0510`](https://github.com/Oscaner/skills/commit/5ca05102f76e8a75ad0e755d5d9c53b4b156ab8e) Thanks [@Oscaner](https://github.com/Oscaner)! - fix: board `next:` 单源于引擎面间派生（`NextStepRouter.walk` · D45 ⑳）:
  
  - **根因** — `board-view.ts#nextOf` 复制了引擎的面间派生规则：取「首条未闭合线」后用**该线自身**的 `PIPELINE_NEXT` 键 handoff。spec 闭合 + plan 未开始（`docs.plan === null`）时，board 取**未开始的 plan 线**自身键 → `cdd-dev`，而正确应为**刚闭合的 spec 面**的出口 → `cdd-plan`（面边界差一格）；同类：全 phase 闭合时 board 渲 `done` 而引擎吐 `/kairos:cdd-close`。
  - **单源化** — `session/next.ts` 增 `NextStepRouter.walk(report)`：板报**观测事实**（每面的 closed / active / target · keyed by `PIPELINE_FACES`），router 判**下一步**（面序 + frontier + 入口 + 锚皆单源 · `PIPELINE_FACES` 序与 `PIPELINE_NEXT` 出口同栖一处）。`board-view.ts#nextOf` 退化为纯消费者（零 forked selector）。
  - **回归** — `next.test.ts` 增 walk 用例（含 off-by-one 守卫 +6）· `board-view.test.ts` 三处 pin 重锚（`cdd-dev`→`cdd-plan`）。board 实测 `next: /kairos:cdd-plan`，与引擎一致。

- [#351](https://github.com/Oscaner/skills/pull/351) [`8673202`](https://github.com/Oscaner/skills/commit/867320278924f09f595eadeb11ba1cd4712aa0ef) Thanks [@Oscaner](https://github.com/Oscaner)! - fix: P9 单源化通审——repoRoot 路径基准 / 值对象 / 缺门补齐（合并 P9 全部施工与 review 收口）:
  
  - **`--root` 退役（breaking）** — `implement`/`review`/`fix`/`board` 四命令的 `--root <path>` 旗标删除；残留 `cdd <cmd> --root X` 现落入 `error: unknown option '--root'`（退 2）。
  - **repoRoot 唯一转换点** — 生产面 `process.cwd()` → repoRoot 转换恰 1 处（`Cli#rootOf`）；三注入缝退役，child spawn cwd 归一为 repoRoot。cwd 不在任何 git 仓内时 `CDD_BLOCKED` 退 1。
  - **路径值对象** — 新增 `RepoRoot` + 品牌 `RepoPath`（`infra/root.ts`）：相对形态升为类型，唯一构造 `relativize` / 唯一擦除 `resolve`。输入漏斗（`Cli#funnel`）对 `--plan`/`--spec`/`--findings` 恰归一一次，仓库外路径接并经 `CDD_WARN:` 提示。
  - **全面 repoRoot 相对** — child round-context 全部 8 个路径 token（含 link-space 回归的 `INPUT_SPEC`）、`next:` 字面、capsule `handoff:`、board 文档 cells、`base` 回显、graph title 内嵌路径一律 repoRoot 相对；落盘 `progress.json`/`base.json` 路径字段归一并带一次性迁移，写出字节规范（EOF `\n`）。
  - **单源与缺门** — issue-body label 表、node floor（`engines` ↔ README）、`DocKey`、`base.md` ↔ `BaseArtifact`、`PHASE_SUFFIX_CORE`、`chore` 契约、`edgeConditionWords`、`INSTALL_ROWS` ↔ README、`PIPELINE_NEXT` ↔ `REFS` 各收归单源并补一致性门；skeleton 补 `**Doc type**` 头行；SKILL.md `description` 的裸 `: ` 改写并加 frontmatter 契约门；README node install floor 由 `>= 22.12.0` 校正为 `>= 24`。
  - **死声明清理** — `HOSTS[*].cache`、`HandoffFamily` 死字段、`CRASH_TAIL_LINES` 幽灵注释等移除。

- [#344](https://github.com/Oscaner/skills/pull/344) [`cf9bc16`](https://github.com/Oscaner/skills/commit/cf9bc169fc533556d794b81a814e7fa5c5a87020) Thanks [@Oscaner](https://github.com/Oscaner)! - fix: review-cycle 软上限 `REVIEW_CYCLE_CAP` 10 → 20（session 路由 · 用户裁定 2026-10-17）:
  
  - **review-cycle 软上限上调** — 连续 `consecutiveS1` review-cycle 达到上限时 fix face 将下一跳交给用户裁定（`soft-cap` 建议，soft by nature：可被用户 / plan write authority 覆写）。用户裁定把上限从 10 提高到 20：给长 review-fix 马拉松（多任务 plan）更多自主回合后才打扰用户。行为面零改动——`next.ts` 路由逻辑、`SOFT_CAP_SUGGESTION` 措辞、退出码与 `next:` 字面全部不变，仅阈值变化。
  - **测试** — `next.test.ts` 的字面 pin（`toBe(20)` ×2 · 编译期 `const cap: 20`）同步；`run.test.ts` 的 cap 驱动 walk 自适应（注释声明「a cap change needs no test edit」）。

- [#344](https://github.com/Oscaner/skills/pull/344) [`b83b4ec`](https://github.com/Oscaner/skills/commit/b83b4ec55eb2491af379574f85089bc0a6e8e2e3) Thanks [@Oscaner](https://github.com/Oscaner)! - refactor(cdd-engine): round context 退役 `INPUT_DOC` —— 语义化 `INPUT_PLAN` / `INPUT_SPEC` 双锚（用户 backfill 2026-10-18）:
  
  - **`INPUT_DOC` 退役** — 通用「judged doc」锚拆分：plan/branch 线带 `INPUT_PLAN`（计划文档）`+` `INPUT_SPEC`（计划 `spec:` design-spec 引用）；spec 线带 `INPUT_SPEC`（judged spec）；wave 线无 doc 锚（空槽由 assembler 丢弃）。
  - **branch 双锚** — branch review round context 同时携带 `INPUT_PLAN` + `INPUT_SPEC`：branch 帧在 CLI seam 读计划、派生 spec-link（原 `case "plan"` 独享的 §2.2 seam 路径收归 plan/branch 共享），评审可判 plan→spec 一致性。
  - **`AuditTarget.kind` 拆分** — `{ kind: "doc" }` 全部拆为 `{ kind: "plan" }` / `{ kind: "spec" }`（run.ts 类型 + cli/gate/lifecycle 13 消费判别 + 测试钉）：doc 身份语义显式化，`kind` 即被审文档类型。
  - **模板契约 $version 8** — TOKENS 注册表 `INPUT_DOC` → `INPUT_PLAN`；review/fix/docs-fix 指令 prose 与 round-context 行改语义对；`INPUT_PLAN` 自退役词表复活为语义名。

## 2.0.0

### Major Changes

- [#328](https://github.com/Oscaner/skills/pull/328) [`c804ecd`](https://github.com/Oscaner/skills/commit/c804ecda94321d6cd453721958fb515ae53ba087) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: the engine CLI is frameworkized on commander ^15, and the deferred doc-tooling phases — the P1 overall-contract review, help-display rebuild, and docKey vocabulary, plus the P2 schema-gen templates and CLAUDE.md flow-block retirement — fold into this same major. The composition root, validation, and every help/error/usage byte are now commander-native, and the review gate keys on doc revision instead of a pending-fix latch.
  
  - **Composition root rebuilt on commander ^15** — the hand-written parse/help pipeline is replaced by a single declaration-driven projection: `face/declare.ts` is the one home of the CLI surface (channel rows, command table, value-domain vocabulary, conditional-required groups), and a `CommandTreeBuilder` class projects it into the commander command tree at construction — options/arguments, injected help, `parseArg` value parsers, and the `preAction` group hook. The legacy `Cli#parse()` entry is retired; `runArgv` remains the single parsed entry, and domain runs wire through thin `.action()` shells with zero value rewriting.
  - **Help and error bytes are commander-native output** — the self-built help renderer, the did-you-mean hint engine, and the `usageFor` corpus are deleted; usage lines on domain failures come from commander's own help output. Program and per-command help show commander's `Usage/Options/Commands` layout plus the injected Examples block; the program-flag footer carries only `--dry-run`.
  - **Validation is commander-native** — value domains and the type vocabulary are enforced by `parseArg` parsers raising `commander.InvalidArgumentError`; the `--type` conditional-required groups run as a `preAction` hook; the self-built `ValueValidator` is retired. The exit-code table (0/1/2) and the `CDD_BLOCKED` stderr channel are unchanged.
  - **Review gate keyed on doc revision** — `cdd review` no longer latches on a pending-fix state: a revised doc (post-fix, post-backfill, or post-ruling) is directly re-reviewable and the accumulated findings auto-expire; an unrevised doc is still refused (anti-spin). Pending-fix is derived state — no new state field.
  - **Deferred P1 — overall-contract review, help-display rebuild, and docKey vocabulary** — the doc-key derivation behind the review/fix doc-contract gate accepts `*-overall.md` as `overall`, so `cdd review/fix --type spec --spec <overall>` judges a whole program contract without phase-spec false positives; the engine type vocabulary lives as the single `phase-spec` (kebab) spelling.
  - **Deferred P2 — schema-gen templates + CLAUDE.md flow-block retirement** — `cdd schema gen <phase-spec|overall|plan>` derives skeleton documents (heading tree, table headers, version scaffolding) from the declaration surface for write-then-fill authoring; `cdd schema get` remains the reference face. Alongside, the repo `CLAUDE.md` drops its retired engine-invocation, CLI-surface, engine-test, and review-convergence flow blocks.
  - **Semantic contract preserved** — the six commands, their flags, and their value domains are unchanged (the retired negative spellings below are the exceptions); domain-run semantics, doc-contract judgment, and `next:` dispatch literals are untouched.
  
  Consumers scripting the old bytes must migrate (breaking):
  
  - **Retired negative spellings** — `--no-dry-run` and `--no-force` no longer parse; a typo now surfaces commander's native `Did you mean --dry-run?` suggestion.
  - **Help/usage/error bytes reflowed to commander form** — anything matching the former self-rendered help, usage lines, or validation errors must re-anchor on commander's output.
  - **Help exit-code changes (deliberate)** — verb-less `cdd --help`/`-h` exits 0 (was 2); the built-in `help [command]` subcommand is reused, so `cdd help` / `cdd help <cmd>` / parent-command help exit 0 (was 2 for bare `cdd help`); a leaf `help` argument (`cdd implement help`) is a usage error (2) and `cdd help <bogus>` exits 2.
  - **New runtime dependency** — commander ^15 joins the runtime dependencies (the only change to the dependency surface).

- [#335](https://github.com/Oscaner/skills/pull/335) [`ed259d6`](https://github.com/Oscaner/skills/commit/ed259d69c2528cd54000b8127a180ac7e461d0b0) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: doc-architecture-v2 — the document tree's structural grammar converges on one canonical data form and one rule interpreter, and the schema/lexicon configs become derived products (breaking):
  
  - **Doc-type domain (P1+P2)** — a new `abstract DocType` (shape / words / bodyView domains, the `instructions`/`refKind` seams, route metadata + detect/validate/parse/lifecycle/parentChain) plus a `DocTypeRegistry` singleton is the single resolution point: doc-kind detection, the CLI review/fix `--type`, `resolveTargetDoc`, and the next-step suggestion rows all route through it (the implicit spec fallback and `docKindOf` are retired — zero detect hits fail fast). `SchemaFactory` renders `config/schema/{phase-spec,plan,overall}.json` from the shape domain and `config/contract-lexicon.json` from the shared `DocWords` — both are derived products, never hand-edited. The `DocBody` contract re-derives each type's schema shape and parse slice patterns from one source, and legacy six-segment / Form B and new-form documents stay double-readable.
  - **Single-form grammar (P3, breaking)** — the plan/spec grammar collapses to one canonical data form. `TaskGraph` derives the dispatch groups from each task record's `- **DependsOn**:` edge declaration (atomic-closure components in component-DAG topological order, ties by smallest task number). The legacy runtime read faces are deleted — `## Task Groups`, `- **Do**:` task blocks, Form B prose anchors, the spec `## Section 1` read, and the `taskGroups` schema node plus its four tokens — and a document still carrying them fails doc validation with a BLOCK. A rank-forward edge (a task depending on a higher-numbered task) is a contradiction BLOCK; a broken edge model (missing-id / malformed-value / self-loop / cycle / duplicate) throws a `GraphViolationError` rather than yielding a silent order.
  - **Rule interpreter (P3.1)** — the tree's structural grammar becomes one registered rule plane: a unilateral rank-gated `- **DependsOn**:` edge model, machine-registered outline ranks for the spec / overall bodies, and per-type body rule sets (`structureRules()`) interpreted at the dispatch doc-contract gate — the parent overall's rule set is judged on a chained doc a plan/spec entry reaches. The handwritten kernel / change-history / dependency-graph walkers are removed in favor of the one interpreter; a plan/spec/overall entry whose structural face violates its body rules now BLOCKs the gate. A reference-lint observation pass surfaces suspected missing edges as WARN, never a gate. The wave-derived dispatch (`batches()`) is the engine's single group derivation.
  - **Translation recognition seam** — `Translator.canonicalize` maps registered Chinese alias spans to English canonical tokens at the structure-plane row source (longest-match, non-overlapping; a matching view — documents stay byte-identical). The charter word table gains the group-leaf / upstream-endorsement rows, and the superseded osuperpowers program's 13-document spec/plan family is deleted.
  - **P3.2 terminal closure** — the composed validate chain is green over the new form, the three derived doc schemas' `description` fields are reconciliation-pinned to the declared element registries (39/32 · 24/17 · 21/13 declared/required), and the wave-closure word system carries zero live-surface residue. The engine's declared runtime dependency surface is pruned to `simple-git` (the eight old-tree packages replaced by `node:` builtins and typed constant data), the `cdd`-on-PATH / `npm i -g` install precondition is gone (every skill invokes `npx -y @oscaner-skills/cdd-engine@latest` on demand), and the production plane is measured at a −58.8% net reduction against the pre-cutover tree.

- [#335](https://github.com/Oscaner/skills/pull/335) [`ed259d6`](https://github.com/Oscaner/skills/commit/ed259d69c2528cd54000b8127a180ac7e461d0b0) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: the engine doc-tooling program (P6–P8) — the `single-spec` doc type lands, the commit-sha evaluation face retires engine-wide, the `board` command completes the seven-command surface, and the P8 unification waves converge the closure/next face (breaking):
  
  - **`single-spec` doc type + doc-key vocabulary unification (P6)** — the engine gains its fourth doc type (`DocKey`/`DocType` = `single-spec | phase-spec | overall-spec | plan`), with `cdd schema get single-spec --output skeleton <target>` writing the lightweight scaffold straight into the target. The doc-key vocabulary value domain renames `overall` → `overall-spec` as a deliberate byte sync (physical file names `*-overall.md` untouched, the `plan-graph` display type + `phaseSpec` alias retained); the kairos suite migrates to vitest; and the outdated docs are pruned (the root `CLAUDE.md` stale references cleaned, the maintainers family collapsed and slimmed).
  - **The commit-sha evaluation face retires (P7, breaking)** — the engine no longer carries a commit identity anywhere in its review/fix flow: `GitClient` collapses to `topLevel`/`isClean`, the `BranchRef` class and its module are deleted, `Route.review` drops its `{base,head}` range, the `--head` flag retires, and the branch review judges the live tree scoped by the engine-injected `BASE_BRANCH`. The prompt data-plane tokens retire (`INPUT_RANGE`/`INPUT_PLAN`/`FIX_BASE`/`OUTPUT_BRIEF` leave; `INPUT_DOC`/`INPUT_WAVE_BRIEF`/`BASE_BRANCH` join — the wave-brief mirror re-extracts unconditionally), the handoff carrier's `commits`/`changes[]` fields are deleted (the return block is exactly `status` + `artifacts`; a non-declared field is DROPPED, semantic errors still BLOCK), the judgment face is perpendicular to the input face (the `engineOnly` concept retires; the round conclusion is DERIVED via `HandoffSchema.conclusionOf`), the round's identity is its cycle not a count (`ProgressRow.rounds` records cycle numbers; a skipped cycle lands at its own number), the wave gate binds the rendered brief not the whole plan, and the skill ⇄ engine boundary turns black-box (D29 — the six SKILL.md carry only the behavior contract, zero internal-implementation mirror).
  - **The `board` command + P8 engine doc-tooling waves** — `cdd board <slug>` lands as the seventh CLI command (phase board + program board + the `next:` line, a pure read with zero tree/ledger writes), `plan-graph` retires as a display route, and slug → node-tree infrastructure lands (`ENGINE_RUNTIME.docRoots`, `Workspace.docsOfSlug`, `BoardView` scan + header read — the file system is the only truth). The doc type becomes the declared `- **Doc type**:` header fact (`Contract.deriveDocType` retired — a present doc carrying no declaration BLOCKs), and the `cdd-design` hub ablates (its family reclassifies `loop` → `onepass`).
  - **Closure / next face unification (P8)** — the closure arithmetic judges the last recorded round (fix-K iff a fix is recorded at the latest review's cycle K), so a re-review closure is read correctly. The next/closure judgment collapses into a single source: one `Route` union (in-face C5 frontier + face-to-face handoff), one `NextStepRouter.resolve` whose input is the line's ACTIVE frontier, and one `RouteRenderer` (the board's `next:` and the engine's `next:` are byte-identical by construction); `Ledger` becomes the single closure judgment point. The board wave line gains its task scope (`W{n} {<ids>}`).
  - **Targeted fixes** — the host channel switches `execFileSync` → `execaSync` (unbounded `maxBuffer`, so a >1 MiB child output is fully collected and the trailing block survives), the handoff-draft read face goes lenient via `jsonc-parser` (a trailing comma/comment tolerated; a real break stays malformed with its precise error code — strict `readJson` unchanged for engine bytes), the fix-route readback suffix rewords to behavior language, the author-entry skeleton bootstrap literal is restored (and pinned against silent strip), and `REVIEW_CYCLE_CAP` rises 3 → 10.

- [#310](https://github.com/Oscaner/skills/pull/310) [`5f48d4b`](https://github.com/Oscaner/skills/commit/5f48d4b8ca64fd6502c1aca718e583e8dc6b920a) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: harness identity set pinned to `{claude, cursor, pi}` + single-capsule command contract.
  
  - **Harness ids** — the harness-registry row keys are exactly `claude` / `cursor` / `pi`. The cursor row was renamed from the external binary name to the harness id `cursor`; the binary name survives only as that row's `cli` data value. `pi` joins the ambient-detection set: it reuses the existing `AI_AGENT` host-marker channel (zero new env keys) and spawns as `pi -p --mode text`.
  - **Single command capsule (breaking)** — every op (implement / review / fix) now prints one status capsule (`status · blocker · handoff`) plus the engine-derived `next:` suggestion line; the former multi-line return block on stdout is retired (the counters stay on in the handoff / progress.json). BLOCKED reasons remain exclusive to the stderr `CDD_BLOCKED:` channel + the handoff `failure_category`.
  - **Contract Lexicon (new data plane)** — `contract-lexicon.json` ships to `dist/resources/`: the single vocabulary source for the harness identity set, the status vocab + dual-axis (judgment/work) mapping, the stdout capsule / route tokens / banned old-shape names, and the G2 residue allowance set.
  
  Consumers scripting the old stdout shape or reading the old `cursor-agent` registry row key must migrate to the status capsule and the `cursor` row key (breaking).

- [#335](https://github.com/Oscaner/skills/pull/335) [`ed259d6`](https://github.com/Oscaner/skills/commit/ed259d69c2528cd54000b8127a180ac7e461d0b0) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: the engine runtime contracts converge — the schema surface merges `gen` into `get`, the dispatch / artifact / branch-line semantics land one decision point each, and the wave era's consumer surface follows (breaking):
  
  - **`schema gen` folds into `schema get`** (breaking) — `cdd schema get <type>` now carries both render faces: `--output json` (the default) prints the doc-structure schema declaration to stdout with no target, and `--output skeleton <target>` renders the scaffold directly into the target document (filled in place, zero intermediate files, target required and precisely validated). The unconstrained shell-redirect face (`schema gen <type> > <path>`) is structurally gone, and the `schema gen` leaf leaves the command tree.
  - **Composition root + validation governance** — the engine entry converges on `Cli.create().runArgv(...)` (NodeEnvGuard + zero bare module-level functions). smoke-cdd moves into the engine test plane (`pnpm -C packages/cdd-engine run smoke`), the release gates re-point at it, and `--expect-version` is removed. The root `scripts/` surface loses its validation logic — channel / handoff / word-surface checks land in their colocated package test planes (engine vitest for channel/handoff, kairos suite for anatomy/word faces).
  - **Dispatch / review-output / artifact contract convergence** — the live two-channel dispatch table lands (the dead fix `pushRef` retired), the return block is the fixed `status`/`commits`/`artifacts`/`counters` contract (BLOCKED reasons route exclusively to stderr `CDD_BLOCKED:` + the handoff `failure_category`), handoff carriers carry only schema-declared writable fields (the canonical file name is the sole identity), closed waves route to the next wave until terminal, artifact names become one prescribed `{family}-{key}-{artifact}` scheme (round-keyed so a re-review never overwrites its predecessor), and the round-context drops its dead `INPUT_RULES` pointer.
  - **Branch line unified** — the branch fix channel becomes structurally invokable: the branch ref lives in one place (`BranchRef`) and rides one carrier (`cdd review --type branch --base --head` declares it; every other face derives it, the fix reads the source review handoff's `commits`). Handoff file names are line-keyed (the range token drops out), the branch progress key is the stable `"branch"` so rounds accumulate across a re-review loop, commit refs are 8-char short shas engine-wide (40-char retired), and a branch re-review literal carries the FULL reviewed range. The doc-contract gate accepts the titled task heading and runs on the branch path.
  - **Wave-era convergence** — `WaveGate.vet(requested, verb)` is the one task-face dispatch pre-flight for implement AND review AND fix (`open = frontier(closedTasks())`); every closure point renders `close(state)` (`next-wave` / `done` — the retired `none` route word is gone, and a completed non-failed round producing no `next:` is a hard error). The `next:` line renders the dispatch-ready literal (verb + target-type + id + payload), and the four orchestrator skills consume it as the dispatch itself. Every skill `cdd <subcommand>` call becomes `npx -y @oscaner-skills/cdd-engine@latest <subcommand>` (the detect-engine node + `cdd-engine-not-installed` face retired), the `cdd base set|get` face lands with `base.json`, and the overalls constitutionalize to single files (version-line lineage dissolves into structured Change-history records, zero `-archive.md`).

### Minor Changes

- [#335](https://github.com/Oscaner/skills/pull/335) [`ed259d6`](https://github.com/Oscaner/skills/commit/ed259d69c2528cd54000b8127a180ac7e461d0b0) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: engine robustness, handoff-plane hygiene, and workspace infrastructure — crash-only recovery, facet-typed carriers, and the zero-build workspace data plane (non-breaking):
  
  - **Crash recovery + unified termination model** — a child that exits non-zero without writing its handoff preserves the stdout/stderr tails, commits a crash-only snapshot, writes a crash record (`Workspace.crashPath(lane, round)`), and emits the BLOCKED capsule with the same-command resume `next:`. Every pre-exit-gate termination runs the same teardown whatever the death (engine over-budget / timeout-stall and child non-zero exit / signal share one path, classified by `crashCauseFor` into `child-exit` / `child-signal` / `engine-over-budget` / `engine-timeout` / `unknown`). A repeated abort on the resumed round re-fires the teardown instead of being suppressed, startup `reapStale` reaps stale crash records, and a per-task recovery count routes the resume suggestion to user adjudication at `CRASH_RECOVERY_CAP_ROUNDS`. The stash plane and the `recovery` carrier are deleted — recovery normalizes onto the commit ledger and the crash record (zero program branch memory).
  - **Op-keyed dispatch budgets** — `engine-config.json#contextContract.timeouts.defaults` moves from `{task, review}` to per-op `{implement, review, fix}`, and every dispatch island resolves its termination budget by its ACTUAL op (`DispatchOp` + `DEFAULT_TIMEOUTS` make a non-op budget key fail at compile time; seven wiring-layer tests pin `budgetMs` at the `invokeCli` seam).
  - **Clean-tree workspace exclusion** — the clean-tree dispatch gate keeps pure git semantics (uncommitted user work still refuses it), while the engine workspace self-publishes a keep-out `.kairos/` `.gitignore` (content `*`) at ensure time, before the gate reads the tree — consumer repos no longer self-BLOCK once a dispatch lands its own artifacts, and those artifacts stay out of commits and branch diffs with zero consumer setup.
  - **Handoff-plane hygiene** — handoff carriers are shaped per face (`CarrierOf<F>` derives the field set from the declared schema — a `work` carrier is built without a `findings` key, compile-time refusal), the guard suite lints every claimed `path:line` pin and audits the handoff writable subset against the declarations (both run inside `pnpm run validate` and precommit), the work/findings draft shells defer to the injected `## Handoff schema`, and value-domain parsing is unified behind one declaration-driven `parseArg` executor. The `Cli` composition root splits into lifecycle / gate / artifacts facets without changing any CLI surface. A wave review records the reviewed plan revision so a plan drift re-opens a pending-fix wave at review (anti-spin preserved for an unchanged revision).
  - **Zero-build workspace infrastructure** — the publish face is compiled JS only (`tsc -p tsconfig.build.json`, with `config/` copied to `dist/`), and the dev/CI face runs the source directly under Node's native type stripping (dead build machinery deleted). The host-marker domain gains per-harness `detect` data with a three-way consistency guard pinning the contract against the harness predicates and the env whitelist. One `WorkspaceRoot`/`Workspace` domain owns every on-disk workspace concern — the root `.kairos/.gitignore` self-guard, per-doc slug derivation, the atomic JSON read/write pair, child-path facts, and the per-workspace `lifecycle.json` registry the startup sweep enumerates.

## 1.0.0

### Major Changes

- [#272](https://github.com/Oscaner/skills/pull/272) [`6bf48a3`](https://github.com/Oscaner/skills/commit/6bf48a35c5a2f1b5f87993757a352ed0162cc1b3) Thanks [@Oscaner](https://github.com/Oscaner)! - P2 consumer-parity breaking 面：harness 契约单源 + 全量 charter 审计 + closeout 统一规则 + `cdd help` + doc-structure schema 单源（breaking = cdd-engine major，随 0.1.0 基线并入 **1.0.0 首次稳定开版**、不起跳 2.0.0；版本化发布动作归 P4.2，本 changeset 定版本面与变更面清单）。
  
  **handoff schema 契约统一（BREAKING）**：
  
  - **docs-handoff 逆转**：`templates/schema/docs-handoff-schema.json` 删除「Docs rounds carry no commits field」显式声明段，增 `commits{base,head}`（与 task-family 同形状：base 全 40 位 SHA `^[0-9a-f]{40}$`、required `[base]`）——docs-family fix 出口门 commit 记账判据由此成立（overall v1.4 known-gap 关闭，同契约束轮次行为确定性：commit → APPROVED；未 commit → BLOCKED + stdout 可见诊断）。
  - **status enum 增 TIMEOUT**：docs-handoff status 由 `[APPROVED, CHANGES_REQUESTED, BLOCKED]` 升级为与 task-family 同枚举 `[APPROVED, BLOCKED, CHANGES_REQUESTED, TIMEOUT]`——lifecycle 核心块统一（breaking：docs 面 status 枚举扩面）。
  - **recovery 核心块统一**：docs-handoff `recovery` 增 `stash_message` + `scope_base`（与 task-family 同载体——`src/artifacts/residue.ts` 单源写入面；docs 缺省语义不变，resume pre-flight 契约同面）。
  - **blocker 单数统一**：两族均只声明单数 `blocker`，无复数 `blockers` 键。
  
  **round-context docs base token**：docs round 增 base 作用点 token（与 task-family `TASK_FIXED_POINT` 同位语义：= dispatch 入口 base）；token 名 / 渲染经 `template-contract.json` round-context zone 单源（canonical）定义并随 schema 消费。
  
  **lifecycle 契约结构升级（BREAKING）**：task / docs / branch 三通道共享**一个 lifecycle 契约**——`docContractValidate`（全量 charter 审计 pre-flight 门：plan/spec/overall 契约 + parent overall 四表 + closeout 结构性面 + 终态欠账硬门）与 `statusValidate`（六态收敛 + plan verdict + 终态欠账 post-flight 高亮）提升为 **base 生命周期默认钩子全通道生效**（lane 仅声明审计对象 / plan 路径）；docs-family 消费面由此获得同一条执法链（整体 breaking 面随本 phase 声明）。
  
  **`cdd help` 子命令**（Non-goal#1 唯一例外）：新增发现型 help——打印 CLI 绝对目录 + 必要文档目录（schemas / templates），零执法逻辑、git 仓库外可用、无生命周期副作用；skills 经此发现通道直取 doc-structure schema 成文（零硬编码路径）。
  
  **doc-structure schema 单源**：canonical doc-structure（overall / plan / phase-spec / add-phase-protocol，draft 2020-12 JSON Schema + descriptions）随包发布（`dist/documents/schema/` 可寻址，`cdd help` 指向）；存量 md 模板（overall-spec-template / phase-spec-template / add-phase-protocol）退役；engine 校验 / 抽取 token 自 canonical 派生（`documents/tokens.ts` 单一派生点——零第二手工 token、repo/skill 侧 md 模板副本全禁）；本仓程序文档链（plan → design → overall）过 engine 新审计路径零误伤（canary dogfood）。
  
  **全量 charter 审计 + closeout 统一规则**（lifecycle 行为面，随上述钩子全通道生效）：lineage 驱动的四表审计（①–⑥ 面）、closeout 声明源 ↔ 列双向全列（forward + reverse，plan + design）+ engine 派生终态并入 + mismatch 单一推断模块（pre-flight 与 post-flight 同源消费）、终态欠账硬门（回填 = branch-review 前置义务）、dry-run CDD_WARN 降级与 exit 语义不变。
  
  > **semver 说明**：handoff schema 结构升级（docs-family `commits{base,head}` 逆转旧「无 commits」声明 + status 增 TIMEOUT + recovery 核心统一）+ round-context 新 base token + lifecycle 契约结构升级（三通道共享默认钩子）+ 新增 `cdd help` 子命令 = **breaking**，按 major 发布。消费者迁移面：docs-family handoff 消费者需接受新核心块字段（同 task-family 契约）；engine 侧行为面（审计 / closeout 门）对既有合法程序文档链零新增失败（四表合法 → 全绿，dogfood 实证）。仓库内部件（`scripts/run.ts validate` 侧 charter 守卫）随 P3 退役、P4.2 发布闭环承载版本化（cdd-engine 1.0.0 首次稳定开版），本 changeset 仅定版本面。

- [#277](https://github.com/Oscaner/skills/pull/277) [`f8b0f41`](https://github.com/Oscaner/skills/commit/f8b0f418cf02672598894a2e2739b5e8f0451d0b) Thanks [@Oscaner](https://github.com/Oscaner)! - P4.3 consumer-parity 宣讲面收口：`--task` → `--tasks` 别名零替换全量完成 + 守卫 fixture 与 consumer-sim 链同步。
  
  **cdd-engine（breaking → major，1.0.0 → 2.0.0）**：
  
  - **`--task` → `--tasks` 全替换零别名（BREAKING）**：dispatch-group 语义下任务派发单位是组（`--tasks <n|n,n,…>`，singleton 组等于原每任务派发）；单数 `--task` 已从 CLI 解析面整删（unknown-option exit 2）。本 changeset 收口最后文档表层：cdd-engine 包 README 族（README.md / README.zh-CN.md 的 implement 表行 + review 选项列举共 4 行）示例迁 `--tasks`，zh-CN mirror 同步。
  - **守卫 fixture 同步**：residue 守卫测试合成 fixture 字面量迁 `--tasks`——retired-`brief` 守卫 argv（`cdd brief --tasks 1 …`，与 cli-shape 退役命令全形断言同构）+ skills 面 `cdd fix` 命令形 fixture，anti-reintroduce 行为断言保留；smoke-cdd consumer-sim fix 链 `--findings` 路径字面量随 Task 2 组命名迁 canonical 形 `tasks-1-review-1.json`（`tasksKey([1])` = `"1"` 派生的 singleton-group handoff 名）。
  
  **osuperpowers（minor，0.1.1 → 0.2.0）**：skills 文本更新——cli-driven-development SKILL.md 面向 dispatch-group 的 `--tasks` 文案面由本 phase 收敛（评审循环 fix 节点命令形 `cdd fix --type task --tasks <n> …`）；consumer-surface purity 归位（CLAUDE.md 铁律）——cli-driven-development SKILL.md 的 `## Full Flow Refactor Rationale` 章节移除、消费面零残留（设计 rationale 迁仓内 maintainer skill-authoring 文档 §9.1 注册表，SKILL.md 不留任何 note/锚），机器断言面同步（digraph-consistency.test.mjs Assertion 3：越界 skill 的 rationale 必须注册在 maintainer 侧 + SKILL.md 零 growth/refactor narrative heading）。
  
  > **semver 说明**：CLI 选项整删/更名（`--task` → `--tasks`）为 breaking，cdd-engine 按 major 发布；消费者迁移面：一切派发命令以 `--tasks <n|n,n,…>` 取代 `--task <n>`，产物名随组键（`tasks-{a}-{b}-*`）不再出现 `task-N-*` 形。

- [#280](https://github.com/Oscaner/skills/pull/280) [`be4432c`](https://github.com/Oscaner/skills/commit/be4432c1900b94540801d5e3293bc8875e8e2e0e) Thanks [@Oscaner](https://github.com/Oscaner)! - P4.4 全树 deps 升最新（cdd-engine major）——4 major 破坏面逐项消化登记：
  
  - **execa 9 → 10（BREAKING 用例面）**：`execaCommand` / `execaCommandSync` 删除（v10 全量改数组式/template literal 调用）；本仓 consumer-sim（`scripts/validate/smoke-cdd.ts`）的 `git rev-parse HEAD` 调用迁 `execaSync("git", ["rev-parse", "HEAD"])`。其余运行时面（`execa`/`execaSync`/`extendEnv`/result `stdout`·`stderr`·`exitCode`·`timedOut`）在 v10 保留，engine 派发链（`spawnManaged` 进程组 + dry-run 五命令链）实证未破坏。
  - **typescript 5 → 7（BREAKING 工具链面）**：TS7 原生（Go）移植不随包发布 JS compiler API——依赖该 API 的工具（unbuild 的 rollup-plugin-dts dts 生成）装载即抛错；修复 = 补装官方兼容包 `@typescript/typescript6`（rollup-plugin-dts 的 fallback 通道），`pnpm build`（真 dts 产物）与 `dev:stub` 恢复。编译/类型行为：native `tsc` 对本仓编译面产出与 5.9 **零新增错误锚点**（684 处 pre-existing 测试文件类型债，升级前后位置集逐位一致）。
  - **vitest 3 → 5（迁移面零变更）**：使用面（`pool: 'forks'` / `globalSetup` / `maxWorkers` / `minWorkers` / `maxConcurrency` / `testTimeout` / `coverage.provider` / `include` 共置 glob）在 v5 全部保留有效；engine 套件（1010）与 scripts 套件（228）原配置全绿，无需迁移。
  - **@types/node 22 → 26（类型面零新增）**：升级前后 `tsc` 错误锚点集合逐位一致，无新增 node 类型面破坏。
  - **全树 caret floor 刷新**：`^0.2`→`^0.2.2`（citty）· `^7`→`^7.8.5`（semver）· `^3`→`^3.4.2`（consola）· `^4`→`^4.7.9`（handlebars）· `^6`→`^6.1.2`（hookable）· `^3.36.0`（simple-git）· `^0.2.17`（tinyglobby）· `^8.20.0`（ajv）；`pnpm outdated` 零落后、`pnpm install --frozen-lockfile` 零 diff。
  
  > **Semver 说明**：4 major deps 升级为消费面破坏（engine 行为面随 execa 用例面/构建工具链迁移），cdd-engine 按 major 发布；`@typescript/typescript6` 仅为工具链兼容包（不禁用 TS7 native tsc）。

- [#280](https://github.com/Oscaner/skills/pull/280) [`ad973c4`](https://github.com/Oscaner/skills/commit/ad973c42d5fcf48ab594aa641222dcd014262e19) Thanks [@Oscaner](https://github.com/Oscaner)! - P4.4 Task 6/7/8 cdd-engine breaking 面（P4.4 破口窗口收口登记）：全面 OOP restructure（engine 导出函数面重排）+ `REVIEW_FIX` 状态词汇新值（三段结案，[#278](https://github.com/Oscaner/skills/issues/278)）。
  
  - **engine 导出函数面重排（BREAKING）**：`runTask` → 类公共面 `TaskLifecycle.run`（静态组合根）；`runDocsTask` → `DocsLifecycle.run`；`generateBrief` → `BriefRenderer#render`；`buildCtx`/`parseTaskList` → `TaskLifecycle`/`cli-shared` 类公共方法。零薄壳转发（转发壳 = 缺陷即删, 判定标准⑤）——消费者以 `TaskLifecycle.run(harness, tasks, opts)` / `DocsLifecycle.run(opts)` 取代裸函数调用。
  - **standalone harness CLIs 合入组合根（BREAKING CLI 面）**：`cli/branch-review.ts` / `cli/branch-fix.ts` 整删——branch 审阅/修复经 `cdd review --type branch [--base --head]` / `cdd fix --type branch` 单一入口（组合根 type 路由），无独立 bin 转发。
  - **域规则模块 → 无状态域服务类（重构面，构造注入）**：`ConvergenceChecker` / `FailureResolver` / `StatusJudge` / `CloseoutChecker` / `DocumentsValidator` / `CommitChecker` / `HandoffSchemaValidator` / `ChangedSurfaceAuditor` / `TaskListParser` / `BriefRenderer` / `GitClient` / `Registry` / `ConfigLoader` / `EngineInvoker` / `ReturnBlockParser` / `TemplateLoader` 收类，方法即规则；`rules/` 全目录零裸纯函数导出。`ResidueManager` / `ProgressLedger` / `Handoff` / `RoundContext` 载体类落地（six-key 账本 `rowFor/entryFor` 单源、handoff 构建/命名/落盘/终态化经类面）。
  - **`REVIEW_FIX` 状态词汇新值（BREAKING — status enum 新增第三结案值, [#278](https://github.com/Oscaner/skills/issues/278) 三段结案）**：warn/nit-only 审阅轮 → `REVIEW_FIX`（收口态）而非旧 `APPROVED` 归并——fix 轮复用现有 `cdd fix --findings` 路由任务到 complete，**无 re-review**（与 S1 blocker 的 needs-fix → needs-re-review 区分）；零 blocker 且零 findings 仍 `APPROVED` fast path 不变；历史终态不回滚（旧 `APPROVED`+findings 终态保留）。handoff schema（task/docs）`status` enum + 回读定稿（`finalizeHandoff` 派生）与 `deriveTaskState` 路由同步三值。
  
  > **Semver 说明**：导出面破坏 + 新状态词汇值 = 消费面 breaking，cdd-engine 按 major 发布。消费者迁移面：(1) 直接消费 engine 库面处改调类静态组合根；(2) 解析审阅轮 handoff / return-block 时必须识别 `status: REVIEW_FIX`（warn/nit-only 结案）——非 approval，亦非 blocker 循环。

- [#280](https://github.com/Oscaner/skills/pull/280) [`9e76f6d`](https://github.com/Oscaner/skills/commit/9e76f6dab6477350b9ad3ff40f952e10230ee2ce) Thanks [@Oscaner](https://github.com/Oscaner)! - P4.4 Task 10/11 cdd-engine breaking 面（P4.4 破口窗口收口登记）：Pending Acceptance Patch 移除面（[#279](https://github.com/Oscaner/skills/issues/279)）。
  
  - **plan.json `pendingAcceptancePatch` 节点整删（BREAKING — schema 面）**：pending-acceptance-patch zone 的文档结构描述（heading const `## Pending Acceptance Patch` · entry pattern `- **Task N (patch)**:` · carry-through mechanism `accepts pending-acceptance-patch`）全部移除；`taskGroups` 声明的描述同步改指 plan-author 非交互裁定 + effectiveGroups 全量派生（声明合并组 ∪ 未覆盖任务隐式单组，并集恒 == 全 task 号集）；plan doc 不再承载 zone。
  - **skill-anatomy.json 注册表收缩（BREAKING — machine-check 面）**：条件节注册表删 `pendingAcceptancePatch` 条目（conditional enum 仅剩 `skeletonDeltas` · sections 描述/headingKinds `### Task N:` 样例 heading 全删）；**growth 注册表清零**——cli-driven-development 越界条目移除（loop 收缩至 13 节点/17 边落回边界内，crossings 转为 per-skill map、现零注册）；digraph-consistency 机器断言随 schema 单源收缩；schema.test 断言随删。
  - **`targets later task` / `accepts pending-acceptance-patch` 标签约定出技能文本（BREAKING — prompt 面）**：跨 task 裁决改由 orchestrator 以 Plan Sole Writer 直写目标 task 的 **Do** 与 **验收**（fix/implement agents 零 plan 修改权）；skills 文本零 pending-acceptance 字样。
  
  > **Semver 说明**：doc-structure schema 节点/注册表移除 + 标签约定退役 = 消费面 breaking，cdd-engine 按 major 发布；消费者迁移面：计划文档不再写 `## Pending Acceptance Patch` zone，跨 task 裁决由编排者直写目标 task 的 Do/验收行；growth 注册表已空（越界即须回边界或新注册）。

- [#280](https://github.com/Oscaner/skills/pull/280) [`91bd5e9`](https://github.com/Oscaner/skills/commit/91bd5e9e3f79a274b47dbe8974a2a40fe4bacd18) Thanks [@Oscaner](https://github.com/Oscaner)! - P4.4 Task 3/4/5 cdd-engine breaking 面（P4.4 破口窗口收口登记）：`TaskGroup` 组身份统一 + 契约 token 面收敛 + `CddRuntime` 模块态收编 + 域载体 typed 化：
  
  - **组键形 `tasks-{a}-{b}-*` → `tasks-{a},{b}-*`（BREAKING 产物名面）**：dispatch 组身份收敛为 `TaskGroup` 值对象（`key()` 规范序列化 = CLI `--tasks` 参数串，comma-joined 无空格——单例 `"1"`、合并组 `"1,2"`）；六命名面（brief / implement·review·fix handoff / report / test-evidence）全部 `tasks-{key}-*` 化；`tasksKey()` 函数整删。消费者迁移面：一切组产物文件名为 `tasks-1,2-*`（旧 `tasks-1-2-*` 消亡）。
  - **`--tasks 1-2` 连字符形非法（BREAKING 解析面）**：`parseTaskList` 迁移至 `TaskGroup.fromTokens`（逐 token 严格整数校验 · 去重 · 递增排序）；连字符/空 token/非整数 → exit 2（旧版 `parseInt` 会静默吞 `1-2` 为 `[1]`）。
  - **契约 token 面收敛（BREAKING prompt 面）**：九个 `TASK_*`/`DOCS_*` token 塌缩为 `DISPATCH_UNIT`（本轮 dispatch 单位，task=组键 · branch=base..head）/ `BRIEF` / `FINDINGS` / `FIXED_POINT` / `CONSTRAINTS` / `WORKSPACE` / `DOC`；保留 `MODE` / `REVIEW_*` / `HANDOFF_TARGET` / `HANDOFF_WRITE_GATE` / `WORKSPACE_SLUG` / `RETURN_FORMAT`。模板契约 `$version` 2 → 3。
  - **effectiveGroups 隐式单组派生补全（BREAKING 行为面——声明组未全覆盖时）**：有效组 = 声明合并组 ∪ 未覆盖任务隐式单组（按 task 号序），有效组并集恒 == 全 plan task 号集（P4.3 实现会丢弃未声明 task）。
  - **`CddRuntime` 模块态收编（重构面，公共 API 不变）**：全部模块级可变态（dryRun / 根单例 / proc registry·diskPath·idleTimer / signalExitCode / cache-profile memo / 模板渲染 CACHE）收进 `src/infra/runtime.ts` 单例；`infra/proc.ts` 变薄 re-export；派发面新增 `runtime` 构造注入替身缝（engine 测试经替身实证 dryRun/root/proc 均经类面）。
  - **域载体 typed 化（重构面）**：`TaskDispatchContext` / `DispatchContext` / `ProgressData` 等域接口去掉索引签名、精确声明成员（handoff schema 16-prop 校验仍留 schema 面，无双实现）；`ReviewOpts` / `FixOpts` 组字段收 `TaskGroup`。
  
  > **Semver 说明**：产物名 / CLI 解析 / prompt 契约 token / 声明组未全覆盖分区 = 消费面破坏，cdd-engine 按 major 发布；消费者迁移面 = 组产物文件名 `tasks-1,2-*`、`--tasks` 仅接受逗号整数串、prompt round-context 槽读新 token 名。

### Minor Changes

- [#281](https://github.com/Oscaner/skills/pull/281) [`7177ae5`](https://github.com/Oscaner/skills/commit/7177ae5e84a9279410bcf075ea33a8325306f637) Thanks [@Oscaner](https://github.com/Oscaner)! - P4.2 consumer-parity 数据面单源收口：新纯渲染子命令 `cdd issue render` + finding-meta 权威迁移（非 breaking，minor）。
  
  - **`cdd issue render` 纯渲染子命令（Non-goal [#1](https://github.com/Oscaner/skills/issues/1) 例外扩入——schema get 发现型 + issue render 纯渲染型双豁免）**：stdin findings JSON → stdout aggregate issue body，确定性渲染、零执法逻辑、无生命周期副作用；实现面 = P4.4 OOP 形态 `IssueReportRenderer` domain service + cli 条目路由（stdin JSON 结构校验失败 exit 1 + 违规字段路径）。report-issues 技能 I5 改「body 由 `cdd issue render` 直出」，pluginRoot-ascending 文件寻址机制删除——消费者不再就近找 `.claude-plugin/plugin.json` → scripts/。
  - **finding-meta 权威迁 engine**：issue body 模板权威（原 `packages/osuperpowers/skills/report-issues/templates/finding-meta.json`）迁 cdd-engine `templates/` 面（`DOC_SCHEMA_NAMES` 不新增 doc-type——模板唯一消费者 = 渲染器，emit 经 repo → engine 方向 import，无发现型消费者）；emit issue-templates 生成改从 engine import，`emit:check` 零 drift。
  
  > **Semver 说明**：新增子命令面 + 模板权威迁移为**新能力面**（非 breaking——既有面零变化）；cdd-engine 按 minor 发布，随 pending majors 一次集成发版至 **1.0.0**（0.1.0 基线 + 原生 major 集合 = 原生 changesets 自然产出）。

- [#281](https://github.com/Oscaner/skills/pull/281) [`75669f7`](https://github.com/Oscaner/skills/commit/75669f7bf3881938722ea0487a88e3c0cacc31e9) Thanks [@Oscaner](https://github.com/Oscaner)! - P4.2 consumer-parity 派生产物再生语义：`plan-constraints.md` 改为每次 implement dispatch（每 TG 起点）无条件再生（非 breaking，minor）。
  
  - **去 generate-once**：`materializePlanConstraints` 删除既有文件早退——每次从 plan 声明的 Constraints source 重新提取并覆写 `plan-constraints.md`（同 plan 重写同字节 = 确定性保持；plan hash 锚保留在确定性 header 作 provenance，不再作 stale 判定）。implement pre-flight 同步删除 `existsSync` 存在性跳过，每 TG 起点必调 ⇒ mid-backfill 对 plan Constraints 的更新随下一次 dispatch 自动落到派生产物。
  - **死代码即删**：`isPlanConstraintsStale`（含 `PLAN_HASH_RE`）随「无条件再生」成恒真而删除，src + tests 零残留。
  
  > **Semver 说明**：CLI/字段面零变化，仅派生产物（`plan-constraints.md`，Do not edit 声明）的再生语义变更——非 breaking；cdd-engine 按 minor 发布，随 pending majors 一次集成发版至 **1.0.0**。

- [#256](https://github.com/Oscaner/skills/pull/256) [`6814592`](https://github.com/Oscaner/skills/commit/68145921e033e0e26388e24e69ddd3f0ca64709a) Thanks [@Oscaner](https://github.com/Oscaner)! - P1 runtime 布局: workspace 根 .superpowers/cdd → .osuperpowers/cdd（handoff/progress/lifecycle/base-branch/report-target 全随迁）; standalone scope 整体移除（cdd base-branch 单调 --plan）; 旧根 dead-workspace 清理。

- [#258](https://github.com/Oscaner/skills/pull/258) [`9c6148d`](https://github.com/Oscaner/skills/commit/9c6148dd807b4f64e27fbc8c7c1da818b1e00132) Thanks [@Oscaner](https://github.com/Oscaner)! - P2 docs 根落点迁移: rootFromDocPath 识别 docs/osuperpowers/{specs,plans} 布局（drop docs/superpowers 旧 marker）; overall-consistency 单根收敛; docs/superpowers stale-lexicon 守卫。

- [#261](https://github.com/Oscaner/skills/pull/261) [`6233932`](https://github.com/Oscaner/skills/commit/62339329cc7d14e1d91c5e8fe81f5e9ca11e8bc1) Thanks [@Oscaner](https://github.com/Oscaner)! - P3 cdd 命令面收敛：`cdd` 子命令由 6 收敛为 4（implement / review / fix / base-branch）。
  
  - **`cdd brief` 删除**：零消费者——engine 已在 implement 的 plan 定稿处自给 brief（`run-task.mjs` F11：`generateBrief` + `CDD_TASK_BRIEF` override 写/读同源 + dir bootstrap）；`lib/brief.mjs#generateBrief` 保留供 run-task。
  - **`cdd research` 删除**：唯一消费者 `cli-research` skill 一并删除（删除命令必须同步其唯一调用方）；`lib/cli/research.mjs`（`RESEARCH_METHODOLOGY` / `buildResearchPrompt` / `writeFindings` / `runResearch`）与 `lib/cli/brief.mjs`（`runBriefCli`）整文件移除。
  - **级联死配置连根**：`DEFAULT_TIMEOUTS.research` / `modeEnv.research`（`CDD_RESEARCH_TIMEOUT`）/ `LEGACY_MODE_ENV` 整表及 `resolveTimeoutMs` 的 legacy 分支 / 零生产者的 `lib/brief.mjs#validateBrief`。
  - **防回渗守卫**：新增 stale-lexicon 两条（命令形 `/\bcdd (brief|research)\b/` + `/RESEARCH_TIMEOUT/`）——命令形刻意非裸词，保留 `/mattpocock-skills:research` 会话调用的合法空间。
  
  > **semver 说明**：`cdd brief` / `cdd research` 的删除实为 **breaking**（如实应为 `cdd-engine` major），本次按 minor 发布。

- [#262](https://github.com/Oscaner/skills/pull/262) [`1d33809`](https://github.com/Oscaner/skills/commit/1d3380989e281130a8fbaafa4479125d512e98f0) Thanks [@Oscaner](https://github.com/Oscaner)! - P4 engine 契约面重构 + skills 面全面重写（含行为兼容性变更）。
  
  **cdd-engine — 契约面重构：**
  
  - **单一坐标系**：CLI 内容路径入参（plan / doc / path 等）统一为**仓根相对**解析，绝对路径直用；不再保留 cwd 相对回落。路径未命中时退出码固定为 1，诊断恒为三行（含实际尝试路径）。
  - **单根收敛**：cwd → 仓根转换在 bin + lib 内收口为唯一一处，子进程与生命周期路径全部自根派生。
  - 失败分支契约回正：BLOCKED 载荷由引擎字面量填充、恢复载荷不依赖对象展开语义、progress 透传与派发输出格式保持一致。
  
  > **semver 说明**：CLI 路径语义由 cwd 相对改为仓根相对**实为 breaking**，本次按 minor 发布。
  
  **osuperpowers — skills 面全面重写（8 个）：**
  
  - 新增三个 spec-writer：writing-single-spec / writing-overall-spec / writing-phase-spec；
  - 委托型重写：brainstorming / writing-plans / finishing；
  - 原生型重写：cli-driven-development + report-issue 精简。
  - **`init` 删除**：技能集收敛为编排型 8 个。

- [#263](https://github.com/Oscaner/skills/pull/263) [`09dee9f`](https://github.com/Oscaner/skills/commit/09dee9faf79f7cb72433588c089edcd9ae4edf51) Thanks [@Oscaner](https://github.com/Oscaner)! - P5 engine 全面重建：全量 TS + unbuild、生命周期域重建、第三方收敛、CLI 换 citty（黑盒契约零变化）。
  
  **TS 化 + 构建：**
  
  - 全量 TypeScript + unbuild 构建（抽象基类虚方法成为编译期约束）；`main`/`exports`/`bin` → `dist/cli.mjs`，dev 与发布同走 dist 入口（`unbuild --stub` 即时加载）；`bin/cdd.mjs` 并入 `src/bin.ts`。
  
  **CLI 换 citty（commander 移除）：**
  
  - 顶层命令面 = implement / review / fix / base-branch（base-branch 保留嵌套 set/get），guardArgs 未知 option 拒绝；--help/usage 经 citty 声明；退出码经 bin 包装归一。
  
  **生命周期域重建：**
  
  - `DispatchLifecycle` 抽象基类（模板方法 run()：pre-flight → dispatch → post-flight）+ `TaskLifecycle`/`DocsLifecycle` 功能聚簇继承覆写 + hookable 注册面（dispatch:before/after 固定 hook 点）+ `PHASES` 数据化阶段表。
  - **commit 边界双门**：入口门（review/fix dispatch 起点干净树校验，dirty → BLOCKED）+ 出口门（validateCommitContract）；docs 面同消费双门；`fix/docs.md` 补提交指令。
  
  **第三方依赖收敛（spec §2.13，只维护功能逻辑）：**
  
  - simple-git 替换手写 git（`execFileSync("git")` 零残留）、tinyglobby 收 glob、handlebars 替换占位替换循环、consola 统一日志；yaml/husky 等按边界见文档；不引清单（XState/tapable/emittery/oclif/js-yaml 等）登记于运维文档。
  
  > **semver 说明**：全量重建为**内部形态**——engine 黑盒契约（4 子命令面 / handoff 输出 / failure 类目）零变化，skills 与消费者面零感知，400+ tests 为迁移护栏；按 minor 发布（无 breaking，亦非纯 patch 级机械改动）。

- [#264](https://github.com/Oscaner/skills/pull/264) [`8281ef4`](https://github.com/Oscaner/skills/commit/8281ef4f7c3304c4e516218580161ab0a2904752) Thanks [@Oscaner](https://github.com/Oscaner)! - P6 引擎统一收敛（convergence family, cdd-engine minor）——五个 feature 合并发布：
  
  - **模板平面系统化 + 命名收敛（T5）**：prompt templates 重组织（docs/task/schema），engine config 并 `engine-config.json`、render 数据并 `template-contract.json`；template tokens 改限域全名（`H1_BLOCK`→`RETURN_STDOUT_BLOCK`、`HARD_GATE`→`HANDOFF_WRITE_GATE`、`HANDOFF_TYPE`→`HANDOFF_TARGET`、`LENS_GUIDE`→`REVIEW_LENS_GUIDE`）；return-format 判别符 `returnFormat`（legacy `h1`/`json` 退役）。
  - **派发期 liveness monitor（E3）**：`spawnManaged` 采样进程组 CPU + 工作树 mtime，静止超窗（15min）→ kill + TIMEOUT（`timedOut` + `stalled` blocker + 清偿契约 + fail-open）；CPU 按样本差判定防陈旧基线误杀。
  - **派发岛收敛 + 错误收编（T24）**：branch review/fix 收编 `BranchLifecycle`（round/prompt/schema/finalize/exit-gate 全上链——branch-fix 继承 commit 契约：脏树/head-mismatch BLOCK）；status 推导族归 finalize、计数器归 failure、Convergence 归 convergence、return-block 单点；编排错误统一 `CddExitError`（exitCode+kind）、库内断言走 `invariant()`、`hashFile` 归 artifacts。
  - **派发终止契约 + 续传（T26）**：dispatch 死亡 = 终止→保全→续传单生命周期——`spawnManaged` 统一 monitor（stall 活性 primary + budget last-resort cap）经单一纯判据 → 三 cause（stalled/over-budget/signal）；预算/停滞 implement 轮将 WIP `git stash push -u` 保全（标准化 `cdd-<op>-<type>-<task>-r<round>-<cause>` + `recovery.residue_ref`），re-dispatch 预检读载体重放 + brief 附数据驱动 residue 附言（legacy stash-list 检索兜底 pre-schema）。
  - **任务级 scope 账本（T27）**：任务可审 git 范围 = 引擎自有跨轮稳定锚——`progress.json#tasks[].scope_base` earliest-wins；恢复轮 materialized `base==HEAD` 时可采纳 return-block 声明的 true base（祖先校验、fresh 永不采纳）；review/fix 固定点改读账本（legacy 回落）。
  
  > **Semver note**: token/`returnFormat` 判别符 rename 为契约面破坏（`h1`/`json` 退役）但限 round-context 面；其余（island 收敛 / liveness / termination+resume / scope ledger）为内部重构 + 新增能力——整体按 minor 发布（P3/P4 先例）。

### Patch Changes

- [#264](https://github.com/Oscaner/skills/pull/264) [`8281ef4`](https://github.com/Oscaner/skills/commit/8281ef4f7c3304c4e516218580161ab0a2904752) Thanks [@Oscaner](https://github.com/Oscaner)! - P6 修复族（fixes family, cdd-engine patch）——三个 fix 合并发布：
  
  - **writeBoundary 接线 + 残留注解修正（T25 fix）**：task face 同步 canonical `ctx.handoffPath` → implement 载体真正落 changed-surface ledger-origin notes（此前读空路径记录永不落盘）；docs no-handoff BLOCKED carrier 在 agent exit 0 时省略 `recovery.exit_code`（exit_code 保持严格死亡码：1/143）；残留 stash 附言补 round marker（`cdd residue: <cause> <basename> r1`）。
  - **residue save 单 owner 收敛（T28）**：残留保全 save 侧全族归 `artifacts/residue.ts`——eligibility（`recoveryEligible`/`RESIDUE_PRESERVED_CAUSES`）、carrier 锚定 adapter `settleFromCarrier`、`preserved` 幂等守卫、announce 包装；一切 save 路径单一标准化 stash message（同 task lane 契约；T28 前双 owner 双写 stash 缺陷消除——lane pre-write `preserved=true`、共用钩子幂等空转）；`rules/residue.ts` + `gitStashPreserve` 删除；`recovery.wip_stat` 归档并存 `residue_scope`。
  - **doc-contract + status lifecycle 钩子（T29）**：每次真实派发 pre-flight 跑 `docContractValidate`（plan `### Task N:` 连续提取 · `**Spec:**` 解析至现有 spec · Constraints 源可提取 · 无占位；phase spec 版本行 + Parent program 指向 + phase 注册；overall canonical 头 + 行形守卫 + 版本升序）——失败 blocked exit 1 + 逐字段指导（dry-run 降 WARN）；post-flight `statusValidate` 报六态收敛（in-flight/needs-review/needs-fix/needs-re-review/resume-pending/complete）+ 计划完成度 CDD_INFO；`rules/documents.ts` + `rules/status.ts` 只读，引擎新增面 = 两个 DispatchLifecycle 模板方法钩子（零 CLI 面/零 schema 变更/零 doc 写）。
  
  - **src 注释锚首清零执法（T31）**：§35 第二半（src 注释语义主体 + 锚仅 trailing 溯源后缀）纸面规则落执法位——residue 守卫新增「src 注释禁锚首」检查（`packages/cdd-engine/src/**/*.ts` 注释首 token ∈ 阶段锚族 → FAIL；块粒度计数、文件头豁免仅当头注 path/模块开头、尾缀/纯语义放行），全引擎 135 个锚首注释块语义前置排修（含中文注释 English 化，测试位同扫，纯注释零行为面）。
  
  > **Semver note**: 四个 fix（writeBoundary 接线 / regenerate single-owner / doc-contract+status 钩子 / src 注释锚首执法）均为缺陷修复/内部收敛，按 patch 发布（保持 0/1/2/3 退出码表与 CLI 面不变）。，按 patch 发布（保持 0/1/2/3 退出码表与 CLI 面不变）。
