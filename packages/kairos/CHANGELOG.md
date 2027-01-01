# @oscaner-skills/kairos

## 2.2.0

### Minor Changes

- [#823](https://github.com/Oscaner/skills/pull/823) [`39d072d`](https://github.com/Oscaner/skills/commit/39d072d4d6a0d491e377438248db14afaa8e4eca) Thanks [@Oscaner](https://github.com/Oscaner)! - Carry code review on its own kairos procedure: `cdd-code-review` judges the wave and branch faces against the clean-code-as-document concept, and the engine dispatch points at it instead of folding the code-face criteria into the prompt.

- [#822](https://github.com/Oscaner/skills/pull/822) [`5429e59`](https://github.com/Oscaner/skills/commit/5429e59c533f2fc4cd8cb87b620a800cfb22d05f) Thanks [@Oscaner](https://github.com/Oscaner)! - Realign the CLI command surface on the document type: the `spec` / `plan` / `decision` groups carry the `check` / `review` / `fix` / `board` / `schema` leaves, `wave` and `branch` carry the round verbs, `prune` is the single docs scan, and the retired `round` / `inspect` / `schema get` spellings are gone.

- [#826](https://github.com/Oscaner/skills/pull/826) [`faf3af7`](https://github.com/Oscaner/skills/commit/faf3af7ee4bea6f946437c1f6aaf074e96aa0b8f) Thanks [@Oscaner](https://github.com/Oscaner)! - Rename the per-type files to `types/<TARGET_TYPE>.md` under a `# <type> type` heading, and name cross-skill references in the kairos skill prose by bare skill name instead of harness slash spellings.

## 2.1.0

### Minor Changes

- [#816](https://github.com/Oscaner/skills/pull/816) [`732bcc2`](https://github.com/Oscaner/skills/commit/732bcc29f0f55ce698d90a381ce443d87002e302) Thanks [@Oscaner](https://github.com/Oscaner)! - Rename the writing skill to `cdd-writing-docs`, its skill and node names, and the `role` union word across the engine, kairos skills and skill-anatomy contract.

## 2.0.0

### Major Changes

- [#810](https://github.com/Oscaner/skills/pull/810) [`06d012d`](https://github.com/Oscaner/skills/commit/06d012dad64419fba0a2be6e09feb730e0a2414a) Thanks [@Oscaner](https://github.com/Oscaner)! - Retire charter and phase-spec, make the decision record a frozen first-class document type, freeze a landed decision by its whole-file digest in `.kairos/decisions.json`, and require `driven-by` on every spec.
  
  Methodology: the document vocabulary collapses into decision → spec → plan, a landed decision is immutable, and every spec names the decisions that drive it — a change to the CDD methodology contract itself.

## 1.41.0

### Minor Changes

- [#801](https://github.com/Oscaner/skills/pull/801) [`299747b`](https://github.com/Oscaner/skills/commit/299747b9ddad4df050f61e1f390dbf03c4356a8d) Thanks [@Oscaner](https://github.com/Oscaner)! - Restructure the dispatch prompt bands: every mode and review target's fixed region now renders named sections — `## Round task`, `## Capability`, `## Evidence & checks`, `## Discipline`, `## Handoff` and the `### Handoff schema` subheading — instead of one flat `## Instructions` block; the fixed-region self-description sentence is retired, the scope lock becomes a discipline clause, and the discipline clause list is grouped under Write surface, Tool use, Report & evidence and Safety headings, each heading set off by a blank line. The band contract version moves to 46; the rendered bytes of every dispatch prompt change. The implement band's `## Handoff` section now carries the handoff-draft sentence that used to close its `## Round task` line, so every `##` section of every band renders at least one content line. The `cdd-docs-review` skill names that `### Handoff schema` subheading.

## 1.40.0

### Minor Changes

- [#792](https://github.com/Oscaner/skills/pull/792) [`f4dffc8`](https://github.com/Oscaner/skills/commit/f4dffc8cb39f4ceb41053997c4eaba7fa7441bf5) Thanks [@Oscaner](https://github.com/Oscaner)! - The shipped skills and READMEs name the independent document type `standalone-spec` instead of `single-spec`, and the docs-review branch file is renamed to match. The `cdd-docs-review` branch for that document type and every `--type standalone-spec` reference in the consumer prose follow the renamed token; the other document types (`charter`, `phase-spec`, `plan`), the `cdd-design` skill, the `## Design` section and the `cdd-spec-writer` skill keep their names.

## 1.39.0

### Minor Changes

- [#775](https://github.com/Oscaner/skills/pull/775) [`223c412`](https://github.com/Oscaner/skills/commit/223c412990d062101f20258cba31d7ccd798e517) Thanks [@Oscaner](https://github.com/Oscaner)! - Replace the per-flow approval gate with the intent window: `cdd-spec-writer` is the one approval stop and the author's continue authorizes the engine's `next:` face along the phase line to closure. The plan and dispatch approval stops are gone, and the kairos READMEs now describe the window and its reopening.

## 1.38.0

### Minor Changes

- [#748](https://github.com/Oscaner/skills/pull/748) [`d80be20`](https://github.com/Oscaner/skills/commit/d80be204cdda6b7ebb86c7545fd17d9ab5816115) Thanks [@Oscaner](https://github.com/Oscaner)! - Group the cdd CLI under the first-level commands `round` · `inspect` · `base` · `schema` · `init` — `round` carries `implement` / `review` / `fix`, `inspect` carries `check` / `board` / `prune` — with the help face rendered as sections, usage lines printing the new paths, and the named commands (the round faces and `check`) prefixed by their new command path.
  
  The retired flat spellings are hard-cut: they are now refused with a retirement directive that names the regrouped command in place of the old one, and the old spelling never parses, dispatches, takes a lock or writes a record. The kairos consumer surface, the README pairs, `AGENTS.md`, the diagram sources and the `cl:check-document` prompt band are resynchronised to the grouped command tree.

## 1.37.0

### Minor Changes

- [#734](https://github.com/Oscaner/skills/pull/734) [`5a158ae`](https://github.com/Oscaner/skills/commit/5a158ae82a8785837a3353e2fe44884dc6f47289) Thanks [@Oscaner](https://github.com/Oscaner)! - Adopt the shared skill-anatomy check with the kairos profile and engine-derived label provider.

## 1.36.0

### Minor Changes

- [#728](https://github.com/Oscaner/skills/pull/728) [`6b5733a`](https://github.com/Oscaner/skills/commit/6b5733aaeeebf6e25833061f5485f9417d689b62) Thanks [@Oscaner](https://github.com/Oscaner)! - Record each dispatched round's prompt bytes under `.kairos/cdd/<slug>/prompts/<stem>.md` (same-stem collisions land at `<stem>.<n>.md`), and append each host's session-suppression flag to dispatch commands (`--no-session-persistence` on claude, `--no-session` on pi).

## 1.35.0

### Minor Changes

- [#719](https://github.com/Oscaner/skills/pull/719) [`767ddaf`](https://github.com/Oscaner/skills/commit/767ddaf8caa2a7b7402ca8b5747a8d1be5a6bce1) Thanks [@Oscaner](https://github.com/Oscaner)! - Exclude the harness session running `cdd prune` itself from prune candidates via each host's current-session identity environment keys.

## 1.34.0

### Minor Changes

- [#715](https://github.com/Oscaner/skills/pull/715) [`312b58a`](https://github.com/Oscaner/skills/commit/312b58a87947689a2fa4379d25e1b972fa23d716) Thanks [@Oscaner](https://github.com/Oscaner)! - Add the `cdd-prune` skill: the retirement procedure that reads the engine's read-only prune scan for the docs face (closed-program batches, orphan documents, phase workspaces) or the sessions face (harness dispatch transcripts), adds the per-phase delivery verdict for each closed-program batch on the reading face, and applies only the deletions a human explicitly confirms, recording the run report under `.kairos/prune/<run>.md`.

## 1.33.0

### Minor Changes

- [#710](https://github.com/Oscaner/skills/pull/710) [`12f3a8a`](https://github.com/Oscaner/skills/commit/12f3a8a3ad72fce5ff00db6462452fb04a225ad9) Thanks [@Oscaner](https://github.com/Oscaner)! - Node the approval gate and turn `NEXT-LOOP` into a composite subgraph (skeleton v3). `waiting-approval` becomes the sole approval stop: an approval binds the orchestrator's authoring pass, authorizes the engine's `next:` face to run the document's review/fix rounds through closure, and lapses only when the orchestrator itself rewrites the document through `backfill-document`. The `NEXT-LOOP` hub keeps its two pinned exits while `review-round`, `fix-round` and `backfill-document` move inside the subgraph, and `backfill-document` covers both mid-loop states: a backfill between `review-round` and `fix-round` aborts any in-flight review child before the rewrite lands, and a backfill after `fix-round` lands directly, each returning through `waiting-approval` before a fresh review round. The engine's document line now lets drift outrank a pending fix so a backfill reopens to review instead of stalling on the superseded fix hop.

## 1.32.0

### Minor Changes

- [#704](https://github.com/Oscaner/skills/pull/704) [`7aa6016`](https://github.com/Oscaner/skills/commit/7aa6016eee9c3d4f9615523197be61ed2372d03f) Thanks [@Oscaner](https://github.com/Oscaner)! - Confirm each flow's approval gate once per document version: stop only while this session carries no approval of the document's exact current bytes, fold the base question into a pending gate, merge coverage into grilling, and align the READMEs and tests.

## 1.31.0

### Minor Changes

- [#700](https://github.com/Oscaner/skills/pull/700) [`8166e10`](https://github.com/Oscaner/skills/commit/8166e10962da320cf4ec9f512bfc58dad6564e3d) Thanks [@Oscaner](https://github.com/Oscaner)! - Trim the Invariants and Failure Modes tables to each skill's own criteria and move the shared cross-skill rules into five Disciplines families.

## 1.30.0

### Minor Changes

- [#696](https://github.com/Oscaner/skills/pull/696) [`69e7b7e`](https://github.com/Oscaner/skills/commit/69e7b7ec6e5af4952d873728f5b0034075b67f13) Thanks [@Oscaner](https://github.com/Oscaner)! - The document-commit flow now branches on whether the document root is tracked in git: `cdd-spec-writer`, `cdd-plan` and `cdd-close` carry a `doc-tracked?` decision node, the commit nodes (`commit-spec` · `commit-plan` · `commit-closeout`) are reachable only on the tracked arm, and an untracked document root lands document edits on disk as the fact. Invariants, discipline rules and failure rows state both arms.

## 1.29.0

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

## 1.28.0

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

## 1.27.0

### Minor Changes

- [#663](https://github.com/Oscaner/skills/pull/663) [`596ab47`](https://github.com/Oscaner/skills/commit/596ab4759d9bdae1a91410db51687118c3d523ee) Thanks [@Oscaner](https://github.com/Oscaner)! - The engine no longer judges a document's prose shape. The two mechanical rules that read a sentence — a prose `path:line` coordinate and an arithmetic over live counts — are retired from the rule registry, together with the face map and the walkers that existed only for them. A coordinate is now a sight line the review procedure reads per document type, never an assertion a gate grades.
  
  What replaces them is structure. An undeclared heading, and body prose before the first section, are refused by the new `declared-section` rule; the dependency chain reads every `DependsOn` value line through the plan grammar's own reader; the dependency cell's head and class words, the `Files` label vocabulary and the placeholder exemption move into the declaration surface, so no judging rule carries a literal vocabulary word of its own; and a `Files` label outside that vocabulary is now a `single-create` finding on `Files` instead of a line that silently claims nothing.
  
  The consumer face of the engine loses four exports and one option: `Translator`, `LocalizedWord`, `RowSource` and `CanonicalDocument` retire with the whole-document translation path, and `DocumentsOptions#localeRows` retires with them. The skeleton has one language — headings, front-matter keys, table columns, cell vocabularies, placeholder shapes and `Files` labels are English — and the engine provides no locale detection or rendering path: a non-English spelling is a finding by design, not a gap in the tool.
  
  The shipped skills state the same change where an author and a reviewer read it. The review procedure's four branch files carry the coordinate tier for their own document type — a plan allows a coordinate as a sight line, a spec avoids one and a docs-fix round repairs an occurrence, a charter and a record write none — while a missing symbol stays a blocker whatever the type, and a coordinate that has drifted carries one of two dispositions, split by whether the round is already changing that document. The two authoring skills keep their three claim-shape lines byte-identical and no longer name a retired rule id, and the plan's `Citations` clause states the tier instead of a gate that no longer exists.

## 1.26.0

### Minor Changes

- [#655](https://github.com/Oscaner/skills/pull/655) [`cbd2b86`](https://github.com/Oscaner/skills/commit/cbd2b8656f0bed76a62ec09043a300217933a5f0) Thanks [@Oscaner](https://github.com/Oscaner)! - The document repair lane names the command it passes with, and `cdd check` joins the read-command bracket the skills already list. The bracket reads `board` · `base` · `schema` · `check` in the six skills that carry it, so a reader of the invocation discipline sees the new read beside the three it knew: it takes no in-flight record, no lock and no refusal entry.
  
  `cdd-docs-fix` stops attributing the verdict on a document to a close gate or to a close re-read. The band renders the round's instruction and the written shape its lines keep, while the judgment on those bytes belongs to the check clause the band carries; the head's division paragraph now points at that clause instead of claiming a re-read, and the `apply` node states the command and its only passing answer — exit 0 on the judged document — where the rule for closing a finding's whole class previously named no tool. The program itself is unchanged: one pass from findings to dispositions, no node added, no invariant added.
  
  Migration: a project that copied the old division sentence — that the band renders what the close gate judges — can drop it. Nothing in the flow re-reads a document at close; the command carried by the clause is the verdict, and only a non-zero exit from it means work remains.

## 1.25.0

### Minor Changes

- [#650](https://github.com/Oscaner/skills/pull/650) [`0df1650`](https://github.com/Oscaner/skills/commit/0df165034d9d8ba195be4f75f67b42e0aad60211) Thanks [@Oscaner](https://github.com/Oscaner)! - `cdd-design` takes every request as a requirement to analyse: the request-kind axis is gone. `explore-context` reports three named facts — ledger source · ownership candidate · next node — and `mode?` judges ownership alone, opening exactly two labelled routes into `phase-registered?` and `run-grilling-session`. The `BLOCKED: not-a-design-request` terminal, its out-edge, its `Exit` branch and its `Failure Modes` row left with the axis; so did the "not-a-design-request" clauses in `explore-context`. The write boundary is now stated once, in the preamble before the digraph: the agent itself writes no file outside the writer flows and runs no command that changes the tree, the history or a remote, a destructive item in a request lands in the spec or charter as a risk and a precondition, and an answer decides what is built rather than who runs it. `I1` points at that sentence instead of restating it, the preamble gains the `[node] verdict:` report format beside the position rule, `run-grilling-session` states that an imported grilling is never stood in for by a one-shot questionnaire, and the description hands the request to the spec-writer rather than dispatching it.
  
  Migration — three moves, all landed in this release:
  
  - **A request that asks for a tree change is analysed, not refused.** It enters grilling, where the destructive verb is asked scope, dependencies, acceptance and rollback of, and lands in the spec or charter as a risk and a precondition. Execution reaches the tree through the plan and dev lanes only; a session that used to receive `BLOCKED: not-a-design-request` now receives a document that names what must happen before the change does.
  - **A request with nothing to design costs one grilling round.** It reaches the grilling frontier instead of a refusal at the ownership gate, and the frontier is where the user sees that there is no design in it.
  - **The write boundary moved to the preamble.** A project that copied the old `I1` wording can drop it: the row points at the preamble sentence now, and the retired half-sentence — that a request needing the tree changed is not this flow's — is not a licence to act outside the flow.

## 1.24.0

### Minor Changes

- [#644](https://github.com/Oscaner/skills/pull/644) [`89ee061`](https://github.com/Oscaner/skills/commit/89ee061b73585042792ac5afe148b009feddff96) Thanks [@Oscaner](https://github.com/Oscaner)! - `cdd-design` now judges the kind of request it was handed, and refuses a request that is not a design request instead of treating it as an unowned change. `explore-context` reports four named facts — request kind · ledger source · ownership candidate · next node — and when the kind is not `design` the ownership judgment does not run at all. `mode?` gains a third labelled out-edge into a blocking terminal, `BLOCKED: not-a-design-request`, and that one name is used at every site the flow names it: the kind the exploration reports, the out-edge label, the terminal, the branch word of `mode?`'s exit, and the new `Failure Modes` row that carries the refusal's reason and recovery action. The request kind is read off the request itself, never off the program ledger, so an unreadable ledger can no longer leave the kind unreported: a ledger that exists but cannot be read while an ownership verdict is needed is its own blocking stop — `BLOCKED (charter-ledger-unreadable)`, reported as that and never as `ownership candidate: none`. `I1` is rewritten as a product-form invariant — before the writer takes over, this flow's only artefact is a verdict — and a `Position discipline` line defines the flow's position as the last node whose verdict was reported, so a node passed without reporting its verdict is re-entered.
  
  Migration — three moves, all landed in this release:
  
  - **A request whose product is a tree change now ends the flow.** `cdd-design` names the request kind, hands the request back to the implementation lanes or the user, and stops. A session that would previously have received a charter or a spec for such a request now receives a refusal; route the request to the lanes that own tree changes instead of re-running the design flow on it.
  - **A dispatch that cannot read the program ledger now stops instead of continuing.** `explore-context` reports the path it could not read and stops with `BLOCKED (charter-ledger-unreadable)` when a registered charter's scope / registration rows exist but cannot be read and an ownership verdict is needed, instead of failing open into an ownership candidate that reads `none`. A charter directory that is absent or empty is a different state, and it is not a failure: that ledger is readable and covers no request, so the ownership candidate is `none` and `mode?` routes to `new-program` — a repository taking its first design request still starts its first program. Restore or register the ledger and re-run the design flow when a read does fail.
  - **The review-rhythm sentences left the preamble** — `one review pass per dispatch`, `a fix round re-enters the review while the route is not done`, `ensure the working tree is clean before entering review`, and `the orchestrator writes no tree during dispatch`. They described a window this flow's own session never enters, and the tree-write ban is now `I1`'s own words. A project that copied those sentences into its own instructions can keep them where the review loop actually lives; nothing reads them from this flow any more.

- [#645](https://github.com/Oscaner/skills/pull/645) [`1179321`](https://github.com/Oscaner/skills/commit/117932129c04eac223788b9d53ce27f89cdb6fc6) Thanks [@Oscaner](https://github.com/Oscaner)! - A document fix round now launches its repair procedure through the dispatch instead of being left with no reference at all. The engine's `fix` row for a document target — `--type phase-spec` · `--type single-spec` · `--type plan` · `--type charter` — resolves to `kairos:cdd-docs-fix`, so a document fix child receives the repair procedure's slash form at the head of its one positional, and the code targets keep `mattpocock-skills:diagnosing-bugs`. The two faces' row types are one type now: a dispatch slot is `{ ref }`, and the explicit empty answer the document group used to carry is gone, so no reader has an absence to branch on.
  
  Migration — two moves, both landed in this release:
  
  - **A document fix round's prompt gains a leading reference.** Everything after the leading reference is the prompt the round received before, except the one line the next bullet retires and the `$version` line every band leads with; the positional a harness receives now begins with `/kairos:cdd-docs-fix` (claude) or `/skill:cdd-docs-fix` (pi). A consumer that matches, splits or snapshots that positional needs to account for the prefix. Nothing else in a document fix round changes: the round still applies findings to the one judged document.
  - **`$version` 35 replaces 34.** The `docs-fix` shell dropped its *Repair program* line — the sentence that said the round's repair procedure lives in that procedure. With the ref at the head of the positional the band would otherwise deliver the same procedure twice, so the sentence is retired and the band contract moves. A consumer holding the band bytes should re-read them against `$version 35`; the dispatch-time pins are unchanged, and apart from that shared `$version` line every band leads with, the other bands' bytes are untouched.
  
  The repair procedure itself states the same fact in its own words now: its *one home for the repair program* invariant reads that the dispatch launches the procedure and never restates its clauses, and the README family plus the architecture diagram describe a document fix round as dispatched rather than reached by pointer.

## 1.23.0

### Minor Changes

- [#634](https://github.com/Oscaner/skills/pull/634) [`252c4d2`](https://github.com/Oscaner/skills/commit/252c4d20b785d384267204e156d0aa562cb75c01) Thanks [@Oscaner](https://github.com/Oscaner)! - ship `cdd-docs-fix`, the document face's repair procedure — the seventh member of the `cdd-*` family and the one home both a round with a document to repair and the orchestrator's hand read when a round's capability leaves the document face read-only. The procedure verifies each carried finding before editing, applies it to the judged document as the class it names rather than the instance it cites, sweeps every place that pointed at what changed, and records one disposition per finding. It is a one-pass procedure with no self-loop. With it the plugin's prose stops counting its own members: the family is described by what it does and enumerated by name, and no sentence carries a skill count. Four other prose faces moved in the same batch, and each takes effect on upgrade with nothing for a consumer to do: `cdd-dev`'s `NEXT-LOOP` pointer hands a document row to this procedure instead of landing it at the hub, `cdd-plan` and `cdd-spec-writer` carry the same `One fact, one statement` sentence, and `cdd-docs-review` now requires a finding to name its class rather than one instance.
  
  Migration — two moves, both landed in this release:
  
  - **The roster gained a member.** `cdd-docs-fix` registers as a utility of the one-pass family, beside its review-side sibling `cdd-docs-review`, and the plugin README's skill table gains its row. Reinstall the plugin to pick the new skill directory up; an installed copy that predates it resolves `kairos:cdd-docs-fix` to nothing.
  - **Upgrade `@oscaner-skills/cdd-engine` in the same batch.** The engine's `docs-fix` band names `kairos:cdd-docs-fix` as the round's repair procedure, so the new skill and the band that points at it ship together — an older engine points nowhere, and a newer engine beside an older plugin hands its rounds a pointer they cannot follow without failing loudly.

## 1.22.0

### Minor Changes

- [#630](https://github.com/Oscaner/skills/pull/630) [`0945d26`](https://github.com/Oscaner/skills/commit/0945d2640295dac0ec8638213b85394e1bf111d9) Thanks [@Oscaner](https://github.com/Oscaner)! - rename the `cdd-docs-review` charter branch to `charter.md` — the branch file set follows the engine's document types, and the branch serves the target type `charter`. The plugin's own references are renamed with it: the three branch files that read the parent charter now name the round-context cell `INPUT_CHARTER`, and the plugin README's installation table states the upgrade rule.
  
  Migration — the plugin's own two moves, both landed in this release:
  
  - **The branch file** is `branches/charter.md`; an installed copy still carrying `branches/overall.md` is a stale file the procedure no longer selects, so reinstall or delete it.
  - **The round-context cell** the branch files read is `INPUT_CHARTER`. Upgrade `@oscaner-skills/cdd-engine` in the same batch — an older engine writes the retired token, and a round handed a cell its procedure does not name guesses from context instead of failing.

## 1.21.0

### Minor Changes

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

## 1.20.0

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

## 1.19.0

### Minor Changes

- [#607](https://github.com/Oscaner/skills/pull/607) [`6d84e11`](https://github.com/Oscaner/skills/commit/6d84e119464319a2701171f98480fe4ff64af797) Thanks [@Oscaner](https://github.com/Oscaner)! - The plan review's `write-surface sweep` now follows a shape change to its callers: a request
  or response shape, a function signature or a field set that changes carries the production call
  sites and the existing tests it will red, counted both ways. A plan that asserts "the tests still
  pass" without naming them has not looked — the callers are what makes the change costly.

## 1.18.0

### Minor Changes

- [#603](https://github.com/Oscaner/skills/pull/603) [`62f3e7e`](https://github.com/Oscaner/skills/commit/62f3e7e9f0ebddfa691f411da632a3b0667a597c) Thanks [@Oscaner](https://github.com/Oscaner)! - The document review procedure branches by target type: each type's questions, node order and lens
  words live in that type's own branch file, and the procedure keeps only the vocabulary every type
  shares.
  
  - **A branch file per document type.** `cdd-docs-review` gains `branches/plan.md`,
    `branches/phase-spec.md`, `branches/single-spec.md` and `branches/overall.md`. Each one names the
    type it serves in its opening lines — the file's name, the round context's type cell and the
    procedure's selector are the same string, with no mapping table — declares the closed set of lens
    words its findings may carry, states its node chain in its own order, and carries the criteria
    prose that is that type's alone. `spec` serves two targets: the criteria live in
    `phase-spec.md`, and `single-spec.md` points at them and states its one difference (it has no
    resolution check node, because its downstream is the implementation face).
  - **The entry keeps the shared vocabulary.** The flat question table leaves `SKILL.md`: what stays
    is the two modes, the three faces, the failure catalogue, the self-check obligation ids with a
    question beside each, the node definitions for reading the target, judging, gating and carrying,
    the invariants and the digraph. The procedure names `branches/<TARGET_TYPE>.md` in the reading
    node's Do and Read and nowhere else — no node is added for choosing or reading a branch, so the
    graph keeps its node and edge counts. Nothing in the procedure cites the engine's internal
    identifiers any more, and nothing points at the prompt's criteria line: each reference resolves
    to the branch for that type.
  - **The promise reverses.** "Named, never listed" and the no-second-vocabulary invariant now say
    the same thing from two sides that do not repeat each other: the round context names the target
    type and the procedure branches on that name, so adding a face changes the branch it belongs to
    and adding a type adds a branch; and the procedure carries no per-criterion label set and no
    severity scale, because the label set is the branch's and the scale arrives with the prompt. The
    front-matter description no longer states how many questions a document face asks, nor that the
    types share one set of criteria.
  - **Coverage is enumerated, conclusions are stateable.** Each branch states the enumeration
    obligation — number every sentence the document states about a tree fact or a parameter, conclude
    each one as checked with its evidence, red with its reason, or not checked with why, and leave
    the list in the round's report — and each branch's last node concludes in a conclusion form that
    reports both member counts wherever a comparison is a set comparison. Those are conclusions a
    later round can contradict, not gates the engine enforces.
  - **Pin surfaces re-anchored.** The procedure's purity sweep and the severity single-home guard now
    read the branch files as well, so a branch that restates the shared calibration or carries an
    engine-internal identifier fails the shipped-surface pins. The criteria table's document-face
    projections retire with the bodies they read; the code faces' arms, the obligation id resolution
    and the anatomy assertions on the procedure's headings and growth boundary keep their subjects.
  
  **Upgrade both packages in the same batch.** These branch files are where a document round's
  criteria now live; the engine no longer sends them in the dispatch prompt. An installed skill older
  than the engine dispatches without them.

## 1.17.0

### Minor Changes

- [#599](https://github.com/Oscaner/skills/pull/599) [`303f1ba`](https://github.com/Oscaner/skills/commit/303f1ba2dbeea6c11a0f21a53e1d882b90f82f73) Thanks [@Oscaner](https://github.com/Oscaner)! - Every skill that dispatches states the cost and the read order of that dispatch; the flows that
  dispatch an engine round also state when their loop closes, which ledger line carries it, and why
  write authority is split.
  
  - **The cost, in the paragraph that states the obligation.** `cdd-dev`, `cdd-plan`,
    `cdd-spec-writer`, `cdd-design`, `cdd-close` and `cdd-docs-review` each name it: among the
    engine's commands only the ones whose `CommandScope` is `dispatch` — `implement`, `review`,
    `fix` — occupy the in-flight record, so running one of them in the foreground is killed rather
    than slow, and the abort leaves an in-flight record that blocks the next dispatch; the read
    commands and the previews take no lock and write no record.
  - **Read order.** Each of them states that the whole output is read once, before any other
    command touches that file, and that a query on the same file afterwards reads what is already
    there but may never be the first read — a filtered first read is how a round nobody ran passes
    for finished. The list of banned shell shapes leaves with it, since prose that enumerates
    proxies always misses one.
  - **The ledger line, where a round is dispatched.** `cdd-dev` names the wave line and the branch
    line its own routing writes, `cdd-plan` and `cdd-spec-writer` name the document line; each
    says the row is read by its `end.cause` rather than by an exit code, and that the killed
    attempt books no row, so an absent row is a kill and not an argument against booking. The
    flows that dispatch no engine round take no ledger sentence, because they would be claiming a
    line they never write.
  - **The close condition.** `cdd-dev`, `cdd-plan` and `cdd-spec-writer` each state the one
    instruction that carries it — the engine's `next:` line is the only instruction, read it,
    follow it literally, never derive the next state — and each states when its loop closes by
    naming the outcome every judgement earns: a review carrying a blocker gets one confirming
    review once its fix has landed; a warn-only round closes after its fix, that fix landing then
    passing the document on; a round that raised no finding closes as it stands, with no fix round;
    and a document edited in place during the loop makes the engine answer `doc-drift`, so that
    document is re-reviewed first. Two departures are out of bounds: stepping past the step
    `next:` named on the expectation that the loop is over, and running an extra round on the
    expectation that another review is owed. Each writes the condition under its own flow's
    subject.
  - **Why write authority is split.** `cdd-dev` I2, `cdd-plan` I3 and `cdd-spec-writer`'s
    `**Write authority**` half each carry the mechanism in one sentence: an in-place edit moves
    the document's digest off the version the review recorded, so the engine answers `doc-drift`
    and hands the same face back. The consequence sentence keeps its single home in `cdd-design`
    I2 rather than being copied into the flows that point at it.
  
  - **Where appended work attaches.** `cdd-plan` states the boundary as well: work that surfaces
    after the plan has been reviewed enters as new tasks, and every appended task's layer lands
    strictly later than the last recorded wave's layer. The object is the layer, not the identity of
    an edge's target — the wave rows a `cdd board` run renders are the layers of the dependency
    graph as it stands today, while the plan record keeps the wave keys of the day, so an appended
    task hung off an earlier layer re-wraps an already-closed wave into a fresh layer and the board
    shows work already built as current. A set appended in one pass may chain inside the appended
    group, and `DependsOn: none` belongs to the first wave alone. No mechanical rule rereads a
    closed wave's layer — a closed wave lies outside what such a rule reads at all, not merely
    beyond what it judges — so the discipline is a writing one, and it is the whole of what closes
    the case.
  
  **Migration** — nothing to run: these are instruction bytes for the flow that reads them. The
  recovery sentences that describe how to settle a half-finished working tree are untouched, and
  the discipline holds no sweep of the record and the lock carrier: a dispatch is refused while
  the in-flight holder is alive, and a record whose holder is gone is taken over by `--cutover`.

## 1.16.0

### Minor Changes

- [#595](https://github.com/Oscaner/skills/pull/595) [`370c322`](https://github.com/Oscaner/skills/commit/370c322a06a7217ada44d4d5906e14720cd55fe9) Thanks [@Oscaner](https://github.com/Oscaner)! - The skills stop enumerating the retired dependency graph, teach the charter's row discipline
  where its rows are written, and state the lanes a decision and a finding each travel on.
  
  - **`cdd-design`** — `run-cdd-charter · sync` names its sync as the issue-inventory,
    phase-inventory, version-bump and change-history tables, so the dependency graph leaves the
    enumeration it used to be counted in; the Failure Modes row follows as `Overall sync
    inconsistent`.
  - **`cdd-design`** — `I2` gains the positive rule the lanes need: a decision the human states
    lands on the page because it exists nowhere else, a finding a review names lands in the
    sidecar and is applied by the fix round because an in-place edit moves the document's digest
    away from the review that recorded it — the engine answers `doc-drift` and hands the same face
    back, so the shortcut costs a round and changes nothing.
  - **`cdd-design`, `cdd-spec-writer`, `cdd-plan`** — every node that lands rows states the one
    discipline: one line asserts, the record explains — the row carries the identity, the
    single-sentence conclusion, the status and the relation, and the record it names carries the
    reasoning. No structural section is added; the discipline rides the node bodies that already
    write.
  - **`cdd-spec-writer`** — the phase-spec registration bullet spells the parent sync as an
    enumeration of tables rather than a counted list, and the authoring node states the row
    discipline beside the writing obligations it already binds.
  - **`cdd-plan`** — `**Write authority**` splits into its halves and names each: the author
    writes the document, the fix round writes the dispositions, and neither borrows the other's
    half. A dispatched implement or fix round still amends the content face and never the
    structure face — the plan's Task id set and every task's `DependsOn` set.
  
  **Migration** — nothing to run: these are instruction bytes for the flow that reads them. The
  retired enumeration misleads nobody, because the charter's sync no longer has a graph to count;
  the row discipline binds writing from this release onward, and a record a row names is the
  author's to place.

## 1.15.0

### Minor Changes

- [#584](https://github.com/Oscaner/skills/pull/584) [`f536e69`](https://github.com/Oscaner/skills/commit/f536e698046ab895fac062b5648a865f679b1057) Thanks [@Oscaner](https://github.com/Oscaner)! - `cdd-spec-writer` and `cdd-plan` name the form that was actually happening, `cdd-design` stops offering a delegated writer, and the authoring nodes borrow three writing ideas.
  
  - `**Write authority**` in `cdd-spec-writer` and `cdd-plan` tightens to the shape that was happening: handing the document to a subagent that holds only a brief counts as handing it over, because the ruling's reasons live in the session while the brief is not part of the document — a paraphrase that drifts has no reader who could see it. Approval's authorship assertion stays as its own compliance claim.
  - `cdd-design` — `run-cdd-spec` and `run-cdd-charter` name the program they import and the session it runs in, while `I1` and `I3` stop calling that program "delegated"; the flows end where they ended before, design first with no implementation dispatch, and a spec approved means committed.
  - `cdd-spec-writer#author-spec` — the acceptance is written after naming where this phase is tested: an existing seam first, the highest seam able to reach the behaviour, the seam set as small as it goes, confirmation through the existing approval gate, and an acceptance line pointing at its seam.
  - `cdd-plan#author-plan` — `**Task sizing**` holds a task to what one context window holds, splitting it when it does not fit and keeping each half verifiable on its own; `**Wide refactors**` routes a tree-wide mechanical change through expand → migrate → contract, with the edges expressed by the existing `#### DependsOn` sections and no new field or slot.
  
  No new structural section, node or judgment: the borrowed ideas are writing obligations that ride the existing node bodies.

## 1.14.0

### Minor Changes

- [#577](https://github.com/Oscaner/skills/pull/577) [`10a6033`](https://github.com/Oscaner/skills/commit/10a6033fc8842a30542beeba42f551015358c969) Thanks [@Oscaner](https://github.com/Oscaner)! - kairos references one upstream instead of two, and each flow owns the writing it used to import.
  
  - **Three upstream writing-style imports leave the flows.** `cdd-design`'s
    `run-cdd-design-session`, `cdd-spec-writer`'s `run-writing-spec-session` and `cdd-plan`'s
    `run-cdd-plan-session` are deleted, each flow now single-rooted at the node that produces what
    its next node reads (`explore-context` · `author-spec` · `backfill-design`); the three
    `BLOCKED: upstream plugin missing` terminals and their Failure Modes rows go with them.
  - **The two writers' `self-review` node is renamed `run-cdd-docs-review-session`** and imports
    the `cdd-docs-review` procedure: one shape with a new owner, the five variant checks and the
    mechanical tail kept as that variant's supplement.
  - **`cdd-close` owns its Git finish menu.** The import of the upstream finish flow leaves; the
    skill carries its own four options — merge · PR · keep · discard — behind the unchanged strict
    typed-discard gate, I2 shrinks to the commit convention and no attribution, and a PR whose body
    reference is missing has one home for what it reports.
  - **The four `description:` lines no longer name an upstream.** Each states what the skill itself
    does, so no session starts from a pointer to a plugin that is no longer installed.
  - **The install contract is one upstream.** `packages/kairos/README.md` and its Chinese mirror
    state one upstream package, drop the superpowers install row, point at the first two rows as
    the install contract and call the flag's base the core two. Nothing to uninstall on a tree that
    already carries superpowers.
  - **`cdd-docs-review` points at the obligation ids `SELF_REVIEW_OBLIGATIONS` holds** — its old
    "eight" readouts move in the same pass (`description:` · **Dispatch round** ·
    **Author-side self-check** · the obligation block's head · invariant I1), and the pointer
    list grows with `alternatives-before-design` · `facets-before-filling` ·
    `count-is-not-identity` · `one-todo-per-sentence`;
    the three-face judgment, the failure catalogue, the eleven questions and the three negative
    rules are byte-unchanged.
  - **`cdd-dev` names the whole refusal channel.** The `CDD_BLOCKED_GATES` roster that
    instruction spells out one row at a time gains `skill-ref`, so the pre-dispatch refusal
    face a dispatcher reads about is the set the engine actually carries.
  - **`cdd-dev` gains an invariant: a user-raised requirement lands in the documents before the
    tree.** A change the user asks for mid-phase — or after the phase has closed — goes into the
    spec's design face and into the plan first, and the tree moves only through the wave a
    `next:`-derived dispatch produces. A commit that changes shipped surface ahead of those two
    documents breaks the discipline: that change has no wave to judge it, and a change no round
    judged is indistinguishable from one nobody wrote.

## 1.13.0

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

## 1.12.0

### Minor Changes

- [#562](https://github.com/Oscaner/skills/pull/562) [`78f8f47`](https://github.com/Oscaner/skills/commit/78f8f47d3e6f5b88b79195780296bb8537bd3d00) Thanks [@Oscaner](https://github.com/Oscaner)! - `cdd-dev` states what announces that a dispatched round has ended, and the shared self-review
  registry learns two writing questions.
  
  - **The `**Output contract**` clause.** `cdd-dev`'s `**Invocation discipline**` gains one clause
    naming the announcement set a dispatcher may wait on or continue from after a dispatch, and it
    draws the boundary first: the set is defined on dispatched rounds alone, so the pre-dispatch
    refusal face sits outside it. `CDD_BLOCKED` stays that face's anchor and is not a member —
    `reportCapsule` prints no byte of it; a dispatched round whose carrier declares `BLOCKED`
    reaches the dispatcher as `status: BLOCKED` plus a `reason:` row. The excluded face is named row
    by row — the seven `CDD_BLOCKED_GATES` rows, the two bare `cdd <verb>:` rows (`graph` ·
    `plan-ledger`), the double-gap sentence under that same bare anchor, and the row-leg refusal's
    single stderr line — and the clause states the line-versus-token difference: the capsule's
    `next:` is a line flush left on stdout, the refusal face's `next:` is a suffix inside one stderr
    line. The `**Round logs**` clause and the `implement-wave` node now say the same thing: a
    dispatched round's ending reaches the dispatcher through the stdout capsule, whose `reason:` row
    carries the log coordinate the record's `end.logPath` holds.
  - **Two registered writing questions.** `SELF_REVIEW_OBLIGATIONS` grows from six rows to eight:
    `domain-before-rule` ("A derived rule answers four questions first" — empty · unchanged ·
    one-to-many · old record missing the field) and `field-provenance` ("A field is checked by its
    provenance" — who writes it, who reads it, at which step it is folded away, plus the
    shape's-second-copy corollary). Both live in the shared registry the skills point at: no new
    heading, no new flow node, and no restatement inside a writer skill. The `skill-anatomy` id pin
    and the `self-review-obligations` question-title set move in the same batch, so the registry and
    its pins cannot drift apart.

## 1.11.0

### Minor Changes

- [#550](https://github.com/Oscaner/skills/pull/550) [`e04fa80`](https://github.com/Oscaner/skills/commit/e04fa806f09d4a118dd0203e2cc18a95bbf23425) Thanks [@Oscaner](https://github.com/Oscaner)! - The plan-writing skills state what a plan may assert, and the writer self-review stops promising
  a check that does not exist.
  
  `cdd-plan`'s `author-plan` node gains three lines and keeps its shape: a plan asserts only what
  is judgeable while the code does not yet exist — task boundaries, wave edges, acceptance
  conditions, frozen consumer-surface bytes — while per-module delivery attribution arrives in the
  implement round and is judged by the wave review against the real diff. A `**Files:**` entry is
  a slice token or an exact path: a slice token is a trailing `/` behind at least one non-empty
  segment (the bare `/`, an empty segment and a `<slug>/` pattern declare no slice), a slice is the
  segment that guards one invariant rather than an arbitrary directory, and the exact form is
  reserved for an entry that must not be guessed — the composition root, a rewired config, the
  file a pin lives in, a file whose name is itself the contract. `Consumes` / `Produces` stay
  entry-level: the slice's public door and its data-face constants, never every module, so one
  `Produces` claim answers to one entry a review can spot-check.
  
  Both writer flows' `### self-review` now point at the registered questions as a set — "apply
  every registered item" — instead of counting them, so adding an obligation changes no shipped
  byte. The mechanical tail keeps both its obligations (zero leftover `:::fill` markers, zero
  angle-bracket literals outside link-anchor slots) and drops the parenthetical that said the
  `doc-contract` gate would flag the leftovers: the gate's boundary is shape, not fill, and a
  freshly generated skeleton carries the markers, so a leftover marker is never read back by any
  gate. A leftover costs the author a wrong document, not a refusal — the obligation is the
  author's, and the skills now say exactly that much.
  
  The contract register those two pointers resolve to (`SELF_REVIEW_OBLIGATIONS` in the
  skill-anatomy plane) gains the two questions this phase's disciplines needed — an assertion
  lives where it can be refuted, and a tree fact is checked in the round that writes it — while its
  own comment stops counting its rows, so the registry's size lives in the registry alone. The
  kairos suite carries the arms: the registration pin lists the ids, the pointer suite's title list
  is pinned by equality against the register so a row added or reworded without the matching edit
  reddens by name, and the skill-byte probe gains a per-file arm for the retired flagging claim
  (one arm per writer skill, so restoring the sentence in one file reddens that side alone — never
  on the token `doc-contract`, which `author-spec` names legitimately).

## 1.10.0

### Minor Changes

- [#519](https://github.com/Oscaner/skills/pull/519) [`70d4203`](https://github.com/Oscaner/skills/commit/70d4203c1dd1a41b5b50c1a5f3bd166c9b9d01da) Thanks [@Oscaner](https://github.com/Oscaner)! - `cdd board` now prints each round's `notes` as a count. Every round's note bodies used to be inlined into its progress cell, so a phase board's bytes were mostly prose; the token now stops at `notes +M`, keeps that count exactly where it sat, and appends the same folded rows under a new bool flag, `--notes` (no counted variant). A board rendered with `--notes` is byte-identical to the previous output, a board rendered without it carries the count and no body, and neither form changes the token order (`verb · body · mark · +N · downgrade note · notes +M`) or the one-line-per-token shape.
  
  The closure reading that `doc-contract` receives is now a reader of its own (`ClosedDocument`), enumerated through the same identity index the command preamble already builds; the fence-aware markdown reader and the path grammar moved onto the rule plane — those three legs keep judging.
  
  The pin gate itself retires whole. A document's backticked path, symbol and test title are no longer judged: the criterion row that named the gate leaves `CRITERIA_ROWS` (the rubric renders one row shorter, and the row `face` vocabulary loses its `test` value), a round no longer injects warn rows into a review's `findings`, and the review criteria table carries no engine-authored lens. No flag is removed — `cdd review`, `cdd plan` and the handoff schema are unchanged.
  
  The census face retires whole, grammar included: `contract/census.ts` leaves the tree with its one reader — the `measure-literal` shape row, whose span read of a `census:<id> = <n>` form was the module's only caller — so no judgment reads a `census:` form any more, and a document's counts are writing convention rather than a machine-checked form. The rule declaration surface's seat vocabulary loses its `corpus` value in the same batch: a doc row now declares `dispatch` · `close`, a ledger row `ledger`. The count sentence the spec review rubric and the two authoring skills teach retires its census half with the row — a count carries no mechanical face, a bare integer beside a count unit is the writing convention rather than a refusal, while an arithmetic over live counts is still refused — and the shape gate's single zero-candidate reading passes to `line-coordinate`, so a document whose face map places nothing is still reported instead of read as clean. The retired corpus arms leave their rules with the fixtures they had (a violation reports, a neighbour stays silent, an empty candidate set is measured). Both packages are named in this note: the engine carries every judgment above, and `@oscaner-skills/kairos` ships the changed skill text — the two authoring nodes' `count` line now states the writing convention instead of a form no gate reads — so a consumer installing the released skills stops reading an instruction whose mechanism is gone.
  
  The generated-product comparison keeps one execution face. A diagram source is no longer judged against the artifact committed beside it by a test: `pnpm run emit:check` compares each source with a fresh render of itself, one assertion per leg — the citation multiset and its count, the source's revision pin against the artifact's evidence block, the copy cells, a source's node `tag`, and the retired command spellings (absent from the render). The engine's `DiagramTwin` product readers retire with their only callers, and both architecture artifacts are re-rendered so their embedded engine citation follows the `init` block into `face/cli.ts`. No published file moves — `dist/` and `templates/` are untouched — and no artifact is edited by hand; what changes is where the products are compared, and the artifacts remain the same products, now judged beside their sources.

## 1.9.0

### Minor Changes

- [#512](https://github.com/Oscaner/skills/pull/512) [`aa2f72f`](https://github.com/Oscaner/skills/commit/aa2f72fba631bff5c0ef8d73e04c90f5d1c0fbb5) Thanks [@Oscaner](https://github.com/Oscaner)! - The review face closes on **two severity tiers**. `nit` retires from the write vocabulary: `FindingSeverity`, `CriteriaTier` and the carrier's `findings.severity` enum accept `blocker` | `warn` only, and the third tier survives on the READ face alone (a stored `nit` row keeps its cell and still rolls up to `REVIEW_FIX`). The two criteria rows that carried `nit` stay as rows and are re-graded `warn` — `census:criteria.rows` does not move — so the rubric still teaches where a light observation goes: it is a `notes` line, not a finding.
  
  `notes` becomes a real carrying face: the wave brief lists the previous review round's notes verbatim, and the board's line token appends `notes +M` after the regrade mark. Engine-written prose (dropped draft fields, artifact deviations) moves to the existing soft-violation channel and never rides a carrier's `notes`.
  
  Four new `doc-contract` rows land at `block`, closing the phase's own gate on itself: `single-create` (one `Create:` per path, never later than another claim on it), `dangling-task-ref` (`(Task N)` naming an undeclared task in `Consumes` / `Produces`), `depends-on-cycle` (`DependsOn` edges that close a cycle) and `change-history-newest-last` (the lineage's version sequence must be monotonic — either direction; the id is historical). `RuleDeclarationBase` gains a `seat` column declaring every place a row executes.
  
  Two retractions, which is why this is a minor and not merely an addition: a decision-face document that `line-coordinate` used to refuse for a decimal ratio (`4.5:1`, `2.25:1`, `1.5:1`) now passes, because a coordinate needs a letter before the colon; and `temporal-indicator` retires whole — its row, its class, its vocabulary, its fixtures and its `checked:` line — so a decision-face document carrying `今天` / `仍` beside a symbol passes instead of being refused. The claim-shape vocabulary the authoring skills carry names `line-coordinate` for its narrative shape again, and its `count` shape keeps `measure-literal` · `live-arithmetic`.
  
  One more consumer-visible strictness, and it is a refusal rather than a new shape: a member pin is judged in the file its carrier resolves to — a path carrier by resolution, a bare class name by its single declaration site, zero or several declarers reading as one finding rather than a guess — so a `path#member` or `Class.member` pin whose member lives in another file is refused. Two known edges sit inside that refusal and are registered as such: under a `semi: false` layout, a member body whose members carry no semicolons leaves every member but the first — and the modifiers-led next one — out of the recogniser's member column, so those member pins read as missing members although the file declares them; and a carrier that appears only as a destructuring default value (`const { a = Carrier } = opts`) is read as a binding at that `=`, so it resolves to more than one declaration file and reads as ambiguous rather than as a missing member. The finding's shape and tier do not move, and a data-file carrier (`package.json`) judges nothing.
  
  The re-review gate moves inside the round: a `docs-fix` round re-runs `doc-contract` at its close-out, refuses to advance on any finding the round itself added (a multiset difference over `kind@field@message`), and reuses the existing `contract-violation` cause and `CDD_BLOCKED` channel — no new message shape, no new exit code. `next:` lines and existing refusal messages are byte-identical.

## 1.8.0

### Minor Changes

- [#507](https://github.com/Oscaner/skills/pull/507) [`638f4f9`](https://github.com/Oscaner/skills/commit/638f4f92413f0485784e0f44dca1b9f20adae06c) Thanks [@Oscaner](https://github.com/Oscaner)! - The `doc-contract` gate now refuses the claims a document cannot verify. Six rule rows land in `contract/rules.ts#RULE_REGISTRY` — `measure-literal` · `line-coordinate` · `live-arithmetic` · `temporal-indicator` (the four variable classes) · `single-home` (one criterion, one home) · `change-history-date-shape` — and they ship at `block`, so a hit refuses the round instead of annotating it. The `checked:` face gains the tiered words (`warned — <n> warning(s)`) and the two skips (`skipped (closed document)` · `skipped (no doc target)`), the refusal gains one `details` row naming a missing closure registration, findings gain the `evidence` key (`CDD_BLOCKED: evidence-missing:` is the one new refusal message), and the rulings sidecar gains `verdict` / `probe`. The claim-shape vocabulary the spec review rubric and the two authoring skills share now states a count only as `census:<id> = <n>`, the id taken from the census registry — naming the guard that maintains the value is the reason for the reference, not the form — and `cdd-plan`'s `author-plan` node carries the same three lines `cdd-spec-writer`'s `author-spec` node does. Closed documents are exempt from the six shape rows; every other rule keeps judging them. A `第 N 行` coordinate is refused by `line-coordinate` alone — `行` is also a measurement unit, so the count grammar steps off that shape rather than refusing one sentence twice.

## 1.7.0

### Minor Changes

- [#487](https://github.com/Oscaner/skills/pull/487) [`81ab59b`](https://github.com/Oscaner/skills/commit/81ab59befff4c18ab6c2a9d1bf956d9a6c6871e0) Thanks [@Oscaner](https://github.com/Oscaner)! - The three orchestrators that dispatch a fix round (`cdd-dev` · `cdd-plan` · `cdd-spec-writer`) each carry one **Ruling Landing** invariant at their `## Invariants` table tail, in one byte-identical sentence: when a fix dispatch needs a ruling on a finding, the ruling lands at the sidecar path the engine prints in `next:` — the orchestrator never derives that path itself. The instruction names the printed path and never a file name, so the shipped skill prose carries zero spelling of the sidecar artifact; a structural gate in the kairos suite fails any drift between the three sentences or any reappearance of the literal.
  
  The cdd-engine README pair gains the migration note that pairs with the instruction (EN source + zh mirror, same batch): a sidecar written before this release sits off the rendered path, the first dispatch after upgrading stops with `CDD_BLOCKED: artifact-identity`, and the one-time rename plus the re-judgment that must follow it are spelled out. That is documentation of the engine's existing behavior — the engine's consumer-visible changes ride the four minor entries already in this release.

## 1.6.0

### Minor Changes

- [#448](https://github.com/Oscaner/skills/pull/448) [`a2fba0a`](https://github.com/Oscaner/skills/commit/a2fba0a091019fe18eab2d578845750ee16f975a) Thanks [@Oscaner](https://github.com/Oscaner)! - `--steal-stale` retires into one `--recover` flag that books the killed round's abort and
  reopens a drifted pending-fix line, the completion gate accepts a verification wave's green
  evidence in place of commits, a review carrier's findings carry engine-written `F1`-style ids
  that fix dispositions key by, and the change-history lineage legs pin row shape and
  front-matter version matching across the whole in-repo doc corpus. `cdd-plan`'s `NEXT-LOOP` hop
  now states the closed-wave discipline: a finding on an already-closed task block's content face is
  answered by amending the document to the shipped split, never by carrying work across that
  boundary.

## 1.5.0

### Minor Changes

- [#432](https://github.com/Oscaner/skills/pull/432) [`4516f94`](https://github.com/Oscaner/skills/commit/4516f94a415a4f4446489927a10c0bdb9428c555) Thanks [@Oscaner](https://github.com/Oscaner)! - The spec review prompt and the two authoring skills now ask for a claim's **shape**, not a snapshot of today's tree. `render/templates.ts#docNarrativeAxes` carries the three-shape `Claimed→pin` clause — a pin cites the module path + symbol name (a line number is not a pin), a count is stated as pinned by the named guard or test, and a present-tense description of today's shape belongs to the plan while a design spec states the condition that must hold; the plan variant is byte-unchanged, because a plan's `path:line` is a delivery target. `cdd-spec-writer`'s `author-spec` node states the same three shapes in three lines and `cdd-plan`'s `author-plan` node keeps citations in the plan, so the citation line never migrates into a spec. No new gate: the writing moment is ungated, the review is where a violation surfaces.

## 1.4.0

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

## 1.3.3

### Patch Changes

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

## 1.3.2

### Patch Changes

- [#399](https://github.com/Oscaner/skills/pull/399) [`d42cd05`](https://github.com/Oscaner/skills/commit/d42cd0583559c3e25e668cfb713d1a00721b16e0) Thanks [@Oscaner](https://github.com/Oscaner)! - **One read/write path for the working tree — the in-flight record, the strict lock, and the plan-ledger gate (P21).** A dispatch now records its intent before it spawns: an `InFlight` record (pid, command, start time, wave, slug) written under the exclusive lock the engine keeps for the working tree, updated by the sampling loop and released on every graceful exit. A second dispatch in the same tree is refused — any slug, not only its own — and the refusal names the holder (pid, command, started time, elapsed time, wave, slug). The judgment is the record's existence plus its holder pid's liveness; whether the lock is still held never decides anything, because a clean exit removes its own lock. A record whose holder is gone is refused too, and the only takeover path is the explicit `--steal-stale` flag (`implement` / `review` / `fix`, never `--dry-run`, which keeps its zero-write preview and exits 1 while the tree is held). An unreadable record is a three-state fact, not a fail-open: unreadable and locked stays held, unreadable and unlocked stays held, and the sole exit is `--steal-stale` — never a silent clean. `board` and the preview report the takeover as a hint and write nothing. Process facts move behind one OS read face: `ps-list` answers liveness, the PPID chain and the start-time tolerance that guards pid reuse (`|startTime − startedAt| <= 60s`; an unreadable start time is treated as a live holder), while the process-GROUP cumulative CPU reading stays `ps -g` as the declared exception to "prefer a mature package" — `pidusage` is never adopted, and a PPID descent would miscount a leader that exits and a `setsid` grandchild. Three runtime dependencies join (`proper-lockfile`, `write-file-atomic`, `ps-list`), and the standalone `liveness.json` diagnostic product is gone — one writer, three readers, one record.
  
  The pre-flight runs in a fixed gate order — `tree-clean → in-flight → graph → plan-ledger → wave → doc-contract` — and renders that order with the checked list. The new `plan-ledger` gate evaluates the two ledger-scope rules (`closed-wave-fits-depends-on-layers` · `planned-tasks-vs-recorded-tasks`) on plan, wave and branch dispatches, and both rules now derive from the contract's rule-declaration plane instead of fifteen hard-coded constructions. "The plan leads the ledger" is an informational row (`plan-ledger: info (plan leads ledger by N tasks)`), never a refusal: a wave's planned tasks legitimately run ahead of the recorded ones. Appending mid-plan is a supported path and it is decided on fact, not on a new declaration field — every closing wave row stamps the plan's task set at that moment, so a mixed batch's unstarted member is an append when it is absent from the snapshot (it dispatches as a new wave) and a stale entry when it is present (it stays `mixed-batch`). A wave row without a snapshot reads as unknown and stays conservative. The plan document's own shape moves with it: task blocks are `### Task N:` sections whose fields are `####` headings, and `cdd schema get plan --output skeleton` emits only that form — while the former `- **Field**:` bullet shape stays readable as input, so an existing plan parses unchanged.
  
  Round counters read as CYCLE numbers, not ordinals: `rounds.fix = [2,3]` means the fixes of review 2 and 3, and `board` renders it that way (`review×1,2,3 · fix×2,3`). Crash artefacts now derive their name and their attempted-handoff pointer from the round's single identity, so a crash record names its real wave, the stale artifact name is gone, and `CrashRecord` gains the two post-hoc facts `dispatchBase` (HEAD before the dispatch) and `commitsSince` (the commits landed after it) — diagnostics only, outside every reviewed identity and every gate.
  
  The kairos skills carry the consumer face of the same contract: `cdd-plan` declares how appended work enters (real `DependsOn` edges onto closed tasks, a fresh wave, no rewrite of a closed task's content, `Acceptance` as usual), and `cdd-dev` states that a ledger behind the plan is a hint rather than an error and quotes the three canonical recovery sentences — look at the working tree first · commit the changes that work · discard the ones that are broken. The same three sentences are the engine's word face, and a regression gate keeps `pgrep`, `git stash` and `checkout --` out of every shipped skill.

- [#405](https://github.com/Oscaner/skills/pull/405) [`1898d44`](https://github.com/Oscaner/skills/commit/1898d440886a7389e749c8313213fcddba1ab282) Thanks [@Oscaner](https://github.com/Oscaner)! - **The consumer-side obligations of the same contract: self-review, the approval gate, and who may write a document.** The four self-review questions are registered once in the engine's skill-anatomy contract — evidence before assertion, the two-axis check (repo standards and the declared spec), fixing in the same round what the self-check finds, and a self-check that never substitutes for the downstream review — and `cdd-spec-writer` and `cdd-plan` now carry a pointer to them on their `self-review` node instead of restating the text. `cdd-design` gains no node: its document path runs through `cdd-spec-writer`, so the registered obligation reaches it.
  
  The approval gate is stated where the dispatch actually happens: any flow that dispatches the first NEXT-loop round after a self-review — `cdd-spec-writer` (spec review), `cdd-plan` (plan review) and `cdd-dev` (the first implement / review / fix round) — presents the artifact together with the self-check conclusion and stops for the author's explicit approval before dispatching. Backfilling the charter's tables does not skip it: the result is presented again and approval is awaited again. One obligation, three entries, no second stop point and no approval-state file.
  
  Document writing authority is split in three: shaping an overall, spec or plan (new writing, restructuring, section moves, the parent-charter backfill) belongs to the orchestrator's own session and is never delegated wholesale to a child agent; a dispatched round may amend the content face of a spec or plan (facts, file lists, steps, acceptance detail, cited line numbers) and that right now reaches the docs-fix shell too; the structure face — the set of task ids or any task's `DependsOn` set — belongs to the orchestrator and is judged as a hard violation when a round changes it. The submission line states that the document was written in the orchestrator's own session.
  
  No skill's digraph changes with any of this: the obligation sentences and pointers join existing nodes, and the contract's section registry gains only the registered obligation entries.

- [#405](https://github.com/Oscaner/skills/pull/405) [`daca220`](https://github.com/Oscaner/skills/commit/daca220ef6f9d11041ee0071172d7266c54cc854) Thanks [@Oscaner](https://github.com/Oscaner)! - **One target vocabulary — from the CLI to the pipeline (P22 D73).** The engine's target types are now the six words the documents themselves declare: `phase-spec`, `overall`, `plan`, `single-spec` (the document shapes) and `wave`, `branch` (the node shapes). `--type spec` is retired and the `spec ⇄ phase-spec` translation class is gone, so a dispatch names its target once and every downstream face reads that same word: the faces table (`targetFaces`), the pipeline table (`PIPELINE_NEXT`, now keyed by `TargetType`), the ledger line keys, the handoff carrier names, the round report/log names, the crash records and the rendered `next:` literals.
  
  Consumer-visible effects. `cdd review` / `cdd fix` accept `--type phase-spec` (the previous `--type spec` spelling is rejected by the enum); `--type overall` and `--type single-spec` are dispatchable targets of their own, each with its own round line (`overall-review-N`, `single-spec-review-N`) instead of folding the charter's rounds into the phase-spec line — the board's `overall` row reads the `overall` line and its `spec` row reads the line the document itself declares (`phase-spec` for a phase spec, `single-spec` for a standalone spec), including that line's own pipeline station (a closed `single-spec` renders `done`, never the phase-spec line's `cdd-plan` handoff). The `--spec` flag is retained unchanged; only its help text now reads "the document under review — a phase-spec, an overall charter or a single-spec". The doc-contract gate judges all four document shapes by the document's declared `doc-type:` key rather than by the command's `--type`.
  
  Renamed engine artefacts (the byte face of a run in progress). A phase-spec round's carrier is `phase-spec-review-{round}.json` / `phase-spec-fix-{round}.json` (previously `spec-*`), and the overall / single-spec lines carry `overall-*` / `single-spec-*` families; round reports, logs and crash records follow the same `{type}-…` stem. Rounds already on disk under the retired spelling are never rewritten; they are still READ. A one-release read alias resolves a `spec`-keyed ledger row and a `spec-review-{N}.json` / `spec-fix-{N}.json` carrier as the line the workspace's identity document DECLARES — a phase that was mid-flight across the rename keeps its recorded reviews and fixes, and so does a charter (whose pre-rename rounds sat under the retired spelling because `spec` was the only document word the enum carried). Before this release a legacy row rendered no round counts and its `next:` re-opened the line at `review`; after, the line renders its counts again and a closed line stays closed, handing off to the next pipeline face (or, for a standalone single-spec, to the terminal `done`). The alias is scoped to one ledger file, and that scope is what makes it unambiguous: a ledger lives at `.kairos/cdd/<slug>/progress.json` keyed by the reviewed document's own declared `slug:`, so a charter's rounds sit in the program-slug workspace and a phase's in the phase workspace — within one file a retired `spec` key can only be that workspace document's own line, so the declaration names which line word reads it. New rounds book on the same row (a stored row key is never rewritten) while their carriers are written under the new spelling — the alias is read-only, and it retires with the release after this one. The alias also reports the name it resolved: a hop that points the next round at a migrated carrier (the rendered `--reviews`, `INPUT_REVIEWS`, the fix criterion's input set) names the file that exists, so a fix round mid-flight across the rename reads the review it must dispose of instead of an empty canonical path. `PipelineKey` is now derived (`Exclude<TargetType, "single-spec">`), and the `overall` / `single-spec` pipeline rows are the program-level terminals (`{ kind: "done" }`).
  
  The kairos skills carry the consumer face of the same rename: `cdd-spec-writer`, which authors all three document shapes, dispatches its review round with the session target's own word — `review --type <single-spec|phase-spec|overall> --spec <path>`.

- [#401](https://github.com/Oscaner/skills/pull/401) [`c18cfd1`](https://github.com/Oscaner/skills/commit/c18cfd1baa65089bd144a17cc2f47bbf91841a44) Thanks [@Oscaner](https://github.com/Oscaner)! - **Dispatch discipline — the boundary runs both ways (issue [#400](https://github.com/Oscaner/skills/issues/400)).** The `**Invocation discipline**` paragraph of all six kairos skills carried only the orchestrator's side of the rule (launch in the background, await the notification, never poll) and nothing in the opposite direction. One `**Dispatch boundary**` item joins it, in the same paragraph, across `cdd-close` / `cdd-design` / `cdd-dev` / `cdd-plan` / `cdd-report` / `cdd-spec-writer`: a dispatched child carries every verification / build command to completion inside its own turn and never ends that turn to await a background task it launched itself — ending the turn terminates the child, so the awaited notification never arrives and the round dies half-finished while still looking successful. The same item binds the launching side: success is certified by the terminal contract (a clean working tree and the target action actually completed), never by exit code 0.
  
  The wording stays at the obligation layer — no command form, no task-manager name — and no section, node, or digraph change ships with it: the skill-anatomy contract's section registry, node/edge counts, and family shapes are untouched.

## 1.3.1

### Patch Changes

- [#389](https://github.com/Oscaner/skills/pull/389) [`e5da36e`](https://github.com/Oscaner/skills/commit/e5da36e301d370e245784b92cb7ff29038e03a54) Thanks [@Oscaner](https://github.com/Oscaner)! - cdd-report 的 `create-issue` 节点改用真实存在的 `gh issue create --label`（复数 `--labels` 不存在，会以 `unknown flag` 非零退出），并以 `gh label list` 预检目标仓库的标签面：默认标签集收窄为实际存在的 `cdd-engine`，缺失标签只降级标签集、不再让已过确认门的建单失败（issue [#387](https://github.com/Oscaner/skills/issues/387)）。

- [#392](https://github.com/Oscaner/skills/pull/392) [`c8af116`](https://github.com/Oscaner/skills/commit/c8af1163220b1802b0440e9b73d00d6bf14d27fe) Thanks [@Oscaner](https://github.com/Oscaner)! - **`cdd-engine` — new eighth verb `cdd init` (minor).** `cdd init --harness=<claude|pi> [--update]` bootstraps `kairos` and its two upstream packages through the harness's own command channel: a serial per-step sequence, first failure stops the run, exit code 1 on failure with the failing step's argv and exit code on stderr, `127` when the harness binary is missing. The command bytes live only in the `PLUGINS` table (`face/plugins.ts`), so the install sequence and the README install table share one source; the verb is repo-independent (no `.kairos/` workspace, no ledger, no doc reads), and `--dry-run` renders the step plan it would run (`would run:` per step plus a summary line, exit 0, zero spawn). This release also retires the dead `INSTALL_ROWS` / `HostRow.install` / `infra/process.ts` (`ProcessRunner`) declarations and re-anchors the command-surface pins on the eight-verb enum: the kairos-side `CDD_SUBCOMMANDS` gate now derives from the engine's `CLI_COMMANDS`, and `CliVerb` / the help tables / the per-command help legend carry `init`.
  
  **`kairos` — README install surface (patch).** The install section collapses to one command plus one table (`Package | Claude Code | Pi`, three rows in `PLUGINS` order), the retired `### From pi` / `### Upstream dependency install` sections are gone, and the nine install pointers in the four shipped `SKILL.md` files (`cdd-design` six, `cdd-plan` one, `cdd-close` one, `cdd-spec-writer` one) now target the kairos README's installation table.
  
  **Post-publish verification (deliberately outside this release's acceptance surface).** The published `@latest` form of `cdd init` is verified after release: until this changeset is published, `npx -y @oscaner-skills/cdd-engine@latest init` exits 2 with `unknown command 'init'`, which is expected rather than a gap in this change. The pre-release manual check is the local-source form (`node packages/cdd-engine/src-next/bin.ts init --harness=<claude|pi>` plus `--update`) run in an empty non-git directory with no global `cdd` — it really installs packages, so it is a pre-release human step, not CI.

## 1.3.0

### Minor Changes

- [#381](https://github.com/Oscaner/skills/pull/381) [`8d09b73`](https://github.com/Oscaner/skills/commit/8d09b7399c69c7e2ba63b92083a5f25ea4a1d99b) Thanks [@Oscaner](https://github.com/Oscaner)! - **cdd-engine** — child dispatch pins the prompt cache to five minutes: a claude child is spawned with `FORCE_PROMPT_CACHING_5M=1` and a pi child with `PI_CACHE_RETENTION=short`, both merged over the inherited environment so an inherited opposite value is overridden. The cursor host retires: `HostId` is `claude | pi`, detection no longer reads `CURSOR_TRACE_ID`, and no cursor-specific manifest is emitted.
  
  **kairos** — the `.cursor-plugin` manifest retires from the emitted marketplace, and the README family names Claude Code and Pi only.

## 1.2.1

### Patch Changes

- [#376](https://github.com/Oscaner/skills/pull/376) [`85429c1`](https://github.com/Oscaner/skills/commit/85429c1800efa7afdb8044d43be7494d63805bfb) Thanks [@Oscaner](https://github.com/Oscaner)! - Docs surface: the root README is rewritten to a shorter overview; the maintainer-only `docs/maintainers/` family is removed and its operational knowledge now lives in the checked, bilingual diagrams under `docs/diagrams/` (architecture, developer/engine journey, and the NEXT-loop/findings-judgment lifecycle; EN + zh-CN, with editable sources and a language-switching index).

## 1.2.0

### Minor Changes

- [#370](https://github.com/Oscaner/skills/pull/370) [`bd125f0`](https://github.com/Oscaner/skills/commit/bd125f0e23b93ccde273978606fa3d936dcf1fa2) Thanks [@Oscaner](https://github.com/Oscaner)! - P15: document identity moves to the declared front-matter `slug:` key, and the file-name-derived identity retires — a **major breaking** change with **zero dual-read**. The board command takes document paths (`cdd board --plan <path>` / `cdd board --spec <path>`) instead of a positional slug, per-run workspaces are keyed by `slug:` (`.kairos/cdd/<slug>/`, the same key the board renders from), and the retired path keys (`spec:` / `parent-program:`) are no longer read. The kairos skills follow the same key: the authoring nodes land `slug:` on every document (a phase-spec also lands `program:`), the plan header inherits its `slug:` from the approved spec it plans, and cdd-report resolves program attribution through `progress.json#plan` → the plan's `slug:` → the spec of that slug → the spec's `program:` → the overall.
  
  The redundant `depends-on:` front-matter key retires in the same major. It was declared on three doc types (optional on a plan, required on a phase-spec / single-spec) but read by nothing: the phase-level dependency edge is the overall spec's **Dependency graph** plus its **Phase inventory**, and the task-level edge is the plan body's `DependsOn` field — the only dependency fact the engine enforces. `schema get <doc-type> --output skeleton` no longer emits the key, the `ChainRoot` parse no longer carries it, and the doc-contract gate accepts documents with or without it — deleting the line from an existing document is the migration, and leaving it in place changes nothing.

- [#372](https://github.com/Oscaner/skills/pull/372) [`6926baa`](https://github.com/Oscaner/skills/commit/6926baab3690850cbe39dffa0bc49a458af1a3c6) Thanks [@Oscaner](https://github.com/Oscaner)! - P17: the `overall-spec` doc type retires and the charter's class name becomes `overall` — a **major breaking** change with **zero dual-read**. The new value lands once in `DOC_TYPE_VALUES` and every derived surface follows it: the `doc-type:` front-matter value, the declaration registry key, the `cdd schema get overall` key, and the pipeline's doc-key branches. Overalls also move to a third doc root, `docs/kairos/overalls/` (alongside `docs/kairos/specs/` and `docs/kairos/plans/`). Migrating a consumer is two edits: change the document's `doc-type: overall-spec` to `doc-type: overall`, and move the file from `docs/kairos/specs/` to `docs/kairos/overalls/` — the engine reads no legacy spelling; the `docs/kairos/overalls/` location is the new convention that the kairos tooling and docs assume. The kairos skills and the README family follow the same spelling and doc-root move.
  
  The review read face gains `INPUT_OVERALL`: a face whose spec carries a `program:` now carries the parent charter, and the spec axis judges **program conformance** — the phase must sit inside the scope the overall's Phase inventory registered for it, and a phase that reaches beyond it is a completeness finding. Template contract `$version` 15.
  
  A document declaring the retired `doc-type: overall-spec` now reports the accurate failure — the value sits outside the declared domain and the wording names the allowed domain — instead of the previous false "missing `doc-type:` key" finding.
  
  The handoff carrier is one op-derived plane instead of the face-bisected pair: `implement` / `fix` write the `work` plane (`status` · `artifacts` · `notes`) and `review` writes the `judge` plane (`findings` · `artifacts` · `notes`), so the `delivery` / `findings` carrier split and `HandoffFamily.schema` are gone. A docs-fix round now reports `status` like every other work round — the residual-findings encoding and the dead `failure_category` field are removed — and the template contract moves to `$version` 16. The wave gate also gains a static-batch guard: dispatching a `--tasks` set that hits a derived `DependsOn` batch mixing closed and open tasks returns a `mixed-batch` BLOCK (a batch closes as a unit) instead of letting the leftover tasks ride out as their own wave.

## 1.1.2

### Patch Changes

- [#359](https://github.com/Oscaner/skills/pull/359) [`79e5b92`](https://github.com/Oscaner/skills/commit/79e5b927b39fe73550cb1a245b793c173416180e) Thanks [@Oscaner](https://github.com/Oscaner)! - chore: drop the `@oscaner-skills/cdd-engine` workspace dependency; consumers invoke the engine through `npx`, so the plugin no longer declares it.

## 1.1.1

### Patch Changes

- Updated dependencies [[`f8c93ab`](https://github.com/Oscaner/skills/commit/f8c93abe818ca5b64207e50681bc4694e222138d)]:
  - @oscaner-skills/cdd-engine@3.0.1

## 1.1.0

### Minor Changes

- [#344](https://github.com/Oscaner/skills/pull/344) [`4148e01`](https://github.com/Oscaner/skills/commit/4148e017e175af474b5eae3d089a092e492f6994) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: plan 头约定同步 front-matter `spec:` 键（cdd-plan / cdd-report）:
  
  - **cdd-plan author-plan 节点** — plan 头约定由「`**Spec:**` 第 2 行」改写为 front-matter `spec:` 键（目标路径，repo-root 形态），与 review 的 `--spec` 指针同源。
  - **cdd-report 第一跳表述** — program-attribution 的「plan 头 `**Spec:**` 链」同步为 `spec:` 键。
  - **pin 测试重锚** — `cdd-plan-spec.test.ts` 重锚（非删除）到 front-matter 措辞。

- [#340](https://github.com/Oscaner/skills/pull/340) [`11cc93e`](https://github.com/Oscaner/skills/commit/11cc93e4917775dbfc0a16e7b93c59bf7464ae19) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: author 后加 `self-review` 节点（cdd-spec-writer / cdd-plan · D44）:
  
  - **self-review 节点** — cdd-spec-writer 与 cdd-plan 的 digraph 在 `author-spec` / `author-plan` 与 commit 节点之间插入一个离散 `self-review` 操作节点（author.Exit → self-review → commit）：提交前自审 spec/plan（覆盖度 · 类型一致性 · 零 `:::fill` 残留 · 零链接锚外尖括号字面），发现的问题就地修复。原先嵌在 author 节点 Do 内的「pre-commit self-review」散文升格为一等流程节点（不再只是 inline 一句话），与引擎的 review 轮区分——它是 flow 内的提交前自检，不派发 `next:`、不产 findings carrier。

### Patch Changes

- [#351](https://github.com/Oscaner/skills/pull/351) [`8673202`](https://github.com/Oscaner/skills/commit/867320278924f09f595eadeb11ba1cd4712aa0ef) Thanks [@Oscaner](https://github.com/Oscaner)! - fix: P9 单源化通审——repoRoot 路径基准 / 值对象 / 缺门补齐（合并 P9 全部施工与 review 收口）:
  
  - **`--root` 退役（breaking）** — `implement`/`review`/`fix`/`board` 四命令的 `--root <path>` 旗标删除；残留 `cdd <cmd> --root X` 现落入 `error: unknown option '--root'`（退 2）。
  - **repoRoot 唯一转换点** — 生产面 `process.cwd()` → repoRoot 转换恰 1 处（`Cli#rootOf`）；三注入缝退役，child spawn cwd 归一为 repoRoot。cwd 不在任何 git 仓内时 `CDD_BLOCKED` 退 1。
  - **路径值对象** — 新增 `RepoRoot` + 品牌 `RepoPath`（`infra/root.ts`）：相对形态升为类型，唯一构造 `relativize` / 唯一擦除 `resolve`。输入漏斗（`Cli#funnel`）对 `--plan`/`--spec`/`--findings` 恰归一一次，仓库外路径接并经 `CDD_WARN:` 提示。
  - **全面 repoRoot 相对** — child round-context 全部 8 个路径 token（含 link-space 回归的 `INPUT_SPEC`）、`next:` 字面、capsule `handoff:`、board 文档 cells、`base` 回显、graph title 内嵌路径一律 repoRoot 相对；落盘 `progress.json`/`base.json` 路径字段归一并带一次性迁移，写出字节规范（EOF `\n`）。
  - **单源与缺门** — issue-body label 表、node floor（`engines` ↔ README）、`DocKey`、`base.md` ↔ `BaseArtifact`、`PHASE_SUFFIX_CORE`、`chore` 契约、`edgeConditionWords`、`INSTALL_ROWS` ↔ README、`PIPELINE_NEXT` ↔ `REFS` 各收归单源并补一致性门；skeleton 补 `**Doc type**` 头行；SKILL.md `description` 的裸 `: ` 改写并加 frontmatter 契约门；README node install floor 由 `>= 22.12.0` 校正为 `>= 24`。
  - **死声明清理** — `HOSTS[*].cache`、`HandoffFamily` 死字段、`CRASH_TAIL_LINES` 幽灵注释等移除。

- [#344](https://github.com/Oscaner/skills/pull/344) [`8f9314a`](https://github.com/Oscaner/skills/commit/8f9314a99be775e0d59ae6c0e91ce65c088d718d) Thanks [@Oscaner](https://github.com/Oscaner)! - fix(kairos): I3「Plan Sole Writer」→「Plan write authority」——触发判别写权，findings 记裁决通道保留（用户裁定 2026-10-17）:
  
  - **I3 更名 + claim 重写** — `cdd-plan`/`cdd-spec-writer`/`cdd-design`/`cdd-dev` 四份 SKILL 的 I3/I4/I5 引用去名化：「Plan Sole Writer」（plan 是 orchestrator 的 sole-writer surface）不成立——plan 的真实写权者有二，靠**触发判别**（review findings 只经 fix round 分发写；用户裁定/持久回填经 orchestrator 单独提交写），不靠身份；`fix/implement agents hold zero plan-modification authority` 保留。
  - **findings 记裁决通道保留** — `FIX_READBACK_SUFFIX`（engine `next.ts`）语义澄清为真实通道：orchestrator 判定 findings 准确性、需要裁决时记录进 findings 文件，fix child 读取裁决；引擎零改动，仅 SKILL 措辞对齐。
  - **消费心智负担** — fix hop 上 orchestrator 动作收敛为「照抄 `next:` 分发 +（如需）findings 记裁决」，不再有「findings 在手时编辑 plan 是否正当」的歧义。

- [#344](https://github.com/Oscaner/skills/pull/344) [`9c8d543`](https://github.com/Oscaner/skills/commit/9c8d5436ce427f10ec64979973eb548172d6d5e0) Thanks [@Oscaner](https://github.com/Oscaner)! - docs(kairos): self-review 措辞强化——语义充分性五查先行、结构卫生降为尾部（用户裁定 2026-10-17）:
  
  - **`self-review` 的 Do 改写为五查 + 机械尾** — `cdd-plan` / `cdd-spec-writer` 两份 SKILL 的 `self-review` 节点从「覆盖度 + 类型一致性 + 零 `:::fill` + 零链接锚外尖括号」四项机械检查，改为**语义充分性先行**的五查：(1) 覆盖度——每条已批准 spec 需求都有对应任务；(2) **步骤可判定性**——每步都能让实施者写出唯一合理的东西（不决定任何事的句子、或签名与测试已定的转写，都是缺陷）；(3) 一致性——task id / `DependsOn` 边 / 命名一致；(4) **失败模式覆盖**——spec 隐含的每个失败模式都有任务、其 checkable 实际演练它；(5) **比例**——计划篇幅不与所实现的 spec 成倍失衡。机械卫生（零 `:::fill` 残留、链接锚外零尖括号字面）降为收尾两项。
  - **语义零变化** — 节点位置（author → self-review → commit）、`next:` 不派发、不产 findings carrier 全部不变，只有 Do 的检查清单内容与先后。
- Updated dependencies [[`5ca0510`](https://github.com/Oscaner/skills/commit/5ca05102f76e8a75ad0e755d5d9c53b4b156ab8e), [`4148e01`](https://github.com/Oscaner/skills/commit/4148e017e175af474b5eae3d089a092e492f6994), [`ef0276e`](https://github.com/Oscaner/skills/commit/ef0276e3eec397cd38c3628040f84df4b8c71234), [`481edb9`](https://github.com/Oscaner/skills/commit/481edb97552c5a0a30d2bd7438af75037914830d), [`8673202`](https://github.com/Oscaner/skills/commit/867320278924f09f595eadeb11ba1cd4712aa0ef), [`8d4f89b`](https://github.com/Oscaner/skills/commit/8d4f89b2c3377c0172dd0179e5e16779ca61004d), [`cf9bc16`](https://github.com/Oscaner/skills/commit/cf9bc169fc533556d794b81a814e7fa5c5a87020), [`b83b4ec`](https://github.com/Oscaner/skills/commit/b83b4ec55eb2491af379574f85089bc0a6e8e2e3)]:
  - @oscaner-skills/cdd-engine@3.0.0

## 1.0.0

### Major Changes

- [#335](https://github.com/Oscaner/skills/pull/335) [`ed259d6`](https://github.com/Oscaner/skills/commit/ed259d69c2528cd54000b8127a180ac7e461d0b0) Thanks [@Oscaner](https://github.com/Oscaner)! - feat: kairos — the plugin's first stable line: the `cdd-*` skill family, the `osuperpowers` → `kairos` rename, and the pi-harness distribution (breaking):
  
  - **Skill rename to the `cdd-*` family** (breaking, on all three harnesses) — every skill's directory, front-matter `name:`, and invocation token now share the `cdd-*` identity (`cdd-design` / `cdd-spec-writer` / `cdd-plan` / `cdd-dev` / `cdd-close` / `cdd-report`). In-plugin references and harness invocations use the new names throughout — claude/cursor invoke the slash form `/kairos:cdd-<name>`, pi invokes `/skill:cdd-<name>`.
  - **Naming retirement `osuperpowers` → `kairos`** — the plugin's npm package name, invocation namespace (`/kairos:`), marketplace manifests, and install commands all read `kairos`; the retired `osuperpowers` token no longer resolves for install or invocation. The `cdd` CLI and the standalone `@oscaner-skills/cdd-engine` package are unchanged.
  - **Manifest key rename `oscaner-plugin` → `oscaner`** — the `package.json` SOT key for emit and validation renames; `oscaner.harnesses` now declares the full delivery surface (claude / cursor / pi), and `oscaner.contentRoot` / `oscaner.keywords` / `oscaner.claude` carry the metadata previously spread across the old key.
  - **pi-harness distribution** — the plugin declares the pi fields (`pi: { skills: ["./skills"] }` + the `pi-package` keyword), and the manifest contract is pinned in behavior tests. Each `cdd-*` name is a unique bare token, so a pi harness mounting kairos alongside any other plugin gets zero skill-name collisions.
  - **Consumers** — reinstall kairos with its current install command, rename any `oscaner-plugin` key to `oscaner`, and replace any `/osuperpowers:*` references with `/kairos:cdd-*` (bare `/skill:cdd-*` on pi). This major also moves the plugin onto its first stable line (`0.x` → `1.0.0`).

### Patch Changes

- [#335](https://github.com/Oscaner/skills/pull/335) [`ed259d6`](https://github.com/Oscaner/skills/commit/ed259d69c2528cd54000b8127a180ac7e461d0b0) Thanks [@Oscaner](https://github.com/Oscaner)! - docs: kairos orchestrator-surface convergence — the engine-boundary discipline, the review-convergence contract, and the authoring-surface sync (non-breaking):
  
  - **Facts-only node discipline** — every orchestrator SKILL.md node definition keeps only the facts it owns; the upstream-import mechanics, target-role re-descriptions, and node copies of Invariant / Failure-Modes / Invocation-discipline facts are deleted — each fact lives in exactly one of the four skill surfaces (digraph · node definitions · invariants · failure modes). The four handoff nodes collapse to "hand off to `<target>`" plus only the transfer's own routing facts.
  - **Review-convergence contract** — the S1/S2/S3 convergence is anchored to the engine's `status` values (`CHANGES_REQUESTED` / `REVIEW_FIX` / `APPROVED`) instead of a `blocker` count; the orchestrator skills read the `next:` line for the default next-hop dispatch instead of re-deriving their own fix/review routing prose; cdd-spec-writer and cdd-plan move the conventional commit between authoring and review (the order the clean-tree hard gate forces); and cdd-close lands its closeout backfill (version rows · Phase inventory → Done · acceptance record) as its own commit BEFORE the finish decision, so a merge ships the closeout with the branch.
  - **Consumer-surface sync** — the author-node dispatch literals adopt the merged `schema get <type> --output skeleton <target>` surface; the NEXT-LOOP text slims (the four NEXT-LOOP-bearing skills follow the engine's `next:` literal as written); cdd-plan's authoring surface declares plan dependencies as the single `- **DependsOn**:` edge per task record and the engine derives the wave dispatch groups; the cdd-phase skeleton matches the doc-type schema (the three-truth skeleton + conditional sections); cdd-design's `run-cdd-spec-writer` → `run-cdd-spec` rename and the `handoff-next` / `handoff-phase-design` terminal split land.
  - **Engine-boundary + packaging** — the consumer skills carry zero engine internals (the wave-derivation mechanism, scope-anchor injection, carrier structure, host-detection mechanism, and soft-cap value mirror are dropped — the `next:` line is the sole route source); the review-cycle soft cap consumer mirror is removed; the `single-spec`/`overall-spec` variant literals sync; the package adopts ESM (`"type": "module"`) as the front of the three-project typecheck gate; and the P3.2 consumer-surface sync re-anchors the README family to the retired-engine reality (zero `cdd`-on-PATH install precondition) alongside the dependency-shell strip.
- Updated dependencies [[`c804ecd`](https://github.com/Oscaner/skills/commit/c804ecda94321d6cd453721958fb515ae53ba087), [`ed259d6`](https://github.com/Oscaner/skills/commit/ed259d69c2528cd54000b8127a180ac7e461d0b0), [`ed259d6`](https://github.com/Oscaner/skills/commit/ed259d69c2528cd54000b8127a180ac7e461d0b0), [`5f48d4b`](https://github.com/Oscaner/skills/commit/5f48d4b8ca64fd6502c1aca718e583e8dc6b920a), [`ed259d6`](https://github.com/Oscaner/skills/commit/ed259d69c2528cd54000b8127a180ac7e461d0b0), [`ed259d6`](https://github.com/Oscaner/skills/commit/ed259d69c2528cd54000b8127a180ac7e461d0b0)]:
  - @oscaner-skills/cdd-engine@2.0.0

## 0.2.0

### Minor Changes

- [#281](https://github.com/Oscaner/skills/pull/281) [`7177ae5`](https://github.com/Oscaner/skills/commit/7177ae5e84a9279410bcf075ea33a8325306f637) Thanks [@Oscaner](https://github.com/Oscaner)! - P4.2 consumer-parity 宣讲定位面收尾 + pack 内容面清理（osuperpowers minor）。
  
  - **宣讲定位面（repo 定位改述 cdd 方法论）**：README **三段式骨架（定位 → 理念 → 行为）**——定位句 `A cdd-first methodology: continuously-discovered development as the core discipline, AI coding skills as the distribution vehicle.`（**无 harness 字样**，harness 宣称面维持 P6 B1 中性「多 harness 可消费」，未来加 harness 零约束）+ cdd 理念导览章节（cdd 是什么 · 为什么这样设计 · 三种模式链 implement → review → fix · Review Convergence 等收敛纪律）+ osuperpowers 理念导览；行为面 = P4.1 重写成果原样承接；CLAUDE.md 定位句 + Non-goal [#1](https://github.com/Oscaner/skills/issues/1) 例外（schema get + issue render 双豁免零执法子命令）；zh mirror **三件全量同步**（根 + 两包 `README.zh-CN.md`，语言切换行 `[中文]` 维持不变）。
  - **pack 内容面清理（数据面单源）**：包内 `scripts/` + `bin/` **整删**（`scripts/report-templates.mjs` 迁 engine、`scripts/render-yaml.mjs` 迁 repo 治理面、`bin/utils/exit.mjs` 死代码删除）+ `files` 白名单收敛 **7 项**（`skills/` · `.claude-plugin/` · `.cursor-plugin/` · `README.md` · `README.zh-CN.md` · `CHANGELOG.md` · `package.json`）——零 `tests/`、`bin/`、`scripts/`、`.superpowers/`、`.version-bump.json` 进包；report-issues I5 改「body 由 `cdd issue render` 直出」+ pluginRoot 寻址删除；emit repoint（issue-templates finding-meta 消费改从 engine import）、emit:check 零 drift。
  
  > **Semver 说明**：宣讲面与包内容面为**消费者可见行为变更**（README/CLAUDE.md 宣称面改写 + 发布包 contents 收缩），按 minor 发布（P6 osuperpowers-surface 同尺度先例）；随 pending minors 折叠至 **0.2.0**（0.1.1 基线 + 原生 changesets minor 集合）。

- [#277](https://github.com/Oscaner/skills/pull/277) [`f8b0f41`](https://github.com/Oscaner/skills/commit/f8b0f418cf02672598894a2e2739b5e8f0451d0b) Thanks [@Oscaner](https://github.com/Oscaner)! - P4.3 consumer-parity 宣讲面收口：`--task` → `--tasks` 别名零替换全量完成 + 守卫 fixture 与 consumer-sim 链同步。
  
  **cdd-engine（breaking → major，1.0.0 → 2.0.0）**：
  
  - **`--task` → `--tasks` 全替换零别名（BREAKING）**：dispatch-group 语义下任务派发单位是组（`--tasks <n|n,n,…>`，singleton 组等于原每任务派发）；单数 `--task` 已从 CLI 解析面整删（unknown-option exit 2）。本 changeset 收口最后文档表层：cdd-engine 包 README 族（README.md / README.zh-CN.md 的 implement 表行 + review 选项列举共 4 行）示例迁 `--tasks`，zh-CN mirror 同步。
  - **守卫 fixture 同步**：residue 守卫测试合成 fixture 字面量迁 `--tasks`——retired-`brief` 守卫 argv（`cdd brief --tasks 1 …`，与 cli-shape 退役命令全形断言同构）+ skills 面 `cdd fix` 命令形 fixture，anti-reintroduce 行为断言保留；smoke-cdd consumer-sim fix 链 `--findings` 路径字面量随 Task 2 组命名迁 canonical 形 `tasks-1-review-1.json`（`tasksKey([1])` = `"1"` 派生的 singleton-group handoff 名）。
  
  **osuperpowers（minor，0.1.1 → 0.2.0）**：skills 文本更新——cli-driven-development SKILL.md 面向 dispatch-group 的 `--tasks` 文案面由本 phase 收敛（评审循环 fix 节点命令形 `cdd fix --type task --tasks <n> …`）；consumer-surface purity 归位（CLAUDE.md 铁律）——cli-driven-development SKILL.md 的 `## Full Flow Refactor Rationale` 章节移除、消费面零残留（设计 rationale 迁仓内 maintainer skill-authoring 文档 §9.1 注册表，SKILL.md 不留任何 note/锚），机器断言面同步（digraph-consistency.test.mjs Assertion 3：越界 skill 的 rationale 必须注册在 maintainer 侧 + SKILL.md 零 growth/refactor narrative heading）。
  
  > **semver 说明**：CLI 选项整删/更名（`--task` → `--tasks`）为 breaking，cdd-engine 按 major 发布；消费者迁移面：一切派发命令以 `--tasks <n|n,n,…>` 取代 `--task <n>`，产物名随组键（`tasks-{a}-{b}-*`）不再出现 `task-N-*` 形。

- [#280](https://github.com/Oscaner/skills/pull/280) [`9e76f6d`](https://github.com/Oscaner/skills/commit/9e76f6dab6477350b9ad3ff40f952e10230ee2ce) Thanks [@Oscaner](https://github.com/Oscaner)! - P4.4 consumer-parity 收口——skills 文本语义迁移（三件套：Review Convergence 三段表述 · Pending Acceptance Patch 移除 · task groups 裁定迁移 + loop 更名）。
  
  - **五面 Review Convergence 三段表述（writing-single-spec / writing-overall-spec / writing-phase-spec / writing-plans I1 + cli-driven-development I3）**：`REVIEW_FIX` 状态词汇同名入文本（1.0.0 收口面）——S1 blocker>0 → `cdd fix` 后 re-review（循环至收敛）· S2 blocker=0∧warn/nit>0 → `cdd fix` 收口轮（REVIEW_FIX — 无 re-review）· S3 零 finding → 批准收敛；review/fix 节点路径同步承载三段语义。
  - **Pending Acceptance Patch 移除（[#279](https://github.com/Oscaner/skills/issues/279)）**：writing-plans `## Pending Acceptance Patch` 条件节（finding-tag 约定 · zone shape · Task 14 样例）整删；I3 改为 **Plan Sole Writer**（跨 task 裁决由 orchestrator 直写目标 task 的 **Do** 与 **验收**，fix/implement agents 零 plan 修改权）；cli-driven-development **I6 整条删**；两件 fix 节点「LATER task / targets later task tag」句删；I7 → I6 改指 Plan Sole Writer；五面 Mid-Flight Backfill 尾部路由句改「routes through the orchestrator as Plan Sole Writer」。
  - **task groups 裁定迁移 + loop 更名**：writing-plans author-plan 内 tasks 写毕即**非交互**裁定分组落盘（`## Task Groups` 节 + plan `taskGroups` 声明 · 无 AskUserQuestion · 零分组无节、默认全单组）；cli-driven-development 移除 `adjudicate-task-groups` 节点/定义与 `task-groups-undecided` 拒答终端（`C → D` 直连），**loop 更名 `group-implement-review-fix`**（`implement-group` / `run-group-review` / `fix-group` 节点名 · `more-groups?` 保留 · 组列表 = 声明合并组 ∪ 未覆盖任务单组（经 engine `effectiveGroups` 派生结果），每组分一个 `--tasks`）。
  
  > **Semver 说明**：skill 编排语义迁移为行为变化，osuperpowers 按 minor 发布；消费者迁移面 = orchestration 流程文本按新节点名与三段结案语义执行。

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

- [#263](https://github.com/Oscaner/skills/pull/263) [`09dee9f`](https://github.com/Oscaner/skills/commit/09dee9faf79f7cb72433588c089edcd9ae4edf51) Thanks [@Oscaner](https://github.com/Oscaner)! - P5 report-issues 聚合形态 + renderer/表单/label 收敛（report-issue → report-issues）。
  
  **改名与聚合流程精炼：**
  
  - `report-issue` → `report-issues`：skill 目录 / SKILL.md frontmatter / context 引用 / finding-meta components / README / emit 产物全面更名，新复数名含防回渗守卫（词边界 `\breport-issue\b`）。
  - findings 聚合流程重构为单趟主动聚合（explore-current-session → collect → reform → confirm → dedup → create-issue? 分支）：中性 topic 直出标题（取消 `[Session report] <slug> <date>` 壳前缀），单新 issue 聚合全部 findings + dedup links；全部 open-dedup 命中 → 不建空 issue、仅报链接清单（report-links-only）。
  - dedup 单趟拉取 + 90 天窗口（运行期物化 ISO 绝对日期查询句）。
  - report-meta 精简至终态 2+1：per-finding `Skill`/`Step` 两字段 + issue 级 `Harness` 一行；`kind`/`date`/`standalone` 语汇删除。
  
  **renderer 单模式重构：**
  
  - 裸调用单入口直出聚合 body（删 `--mode` / renderComment / renderTitle / 模式分派；renderMasterBody 收敛为聚合渲染）；CLI 入参结构校验失败 exit 1 + 违规字段路径。
  
  **ISSUE_TEMPLATE 瘦身 + label 收敛：**
  
  - 表单 3 → 2（删 `session_report.yml` + session-type 下拉 + `sessionTypes` 枚举）；`resolveDropdownOptions` 函数删除，唯一 dropdown 直引 `enums.components`。
  - labels 单点 SOT 迁 `reportDef.labels` = `["osuperpowers","cdd-engine"]`；GitHub label rename `cdd` → `cdd-engine`（历史 issue 随迁）。
  
  **renderYml/yaml 隔离为 emit-only 模块（非依赖新增）：**
  
  - 手写 YAML builder（emitScalar / isPlainUnsafe）替换为 `yaml.stringify`，但其载体 `render-yaml.mjs` 隔离为 **emit-only 模块**（仅 `scripts/emit/*.mjs` 消费）——`yaml` 只入仓库根 devDependencies（emit 工具链），osuperpowers `package.json#dependencies` **零新增**，消费者运行时入口零 `yaml` import、**零新增依赖**。

- [#264](https://github.com/Oscaner/skills/pull/264) [`8281ef4`](https://github.com/Oscaner/skills/commit/8281ef4f7c3304c4e516218580161ab0a2904752) Thanks [@Oscaner](https://github.com/Oscaner)! - P6 插件面收缩（osuperpowers minor）——两个 surface 变更合并发布：
  
  - **能力宣称收缩（T1）**：README / README.zh-CN / CLAUDE.md 移除 8-harness 宣称，收敛为 claude / cursor-agent 两证实 harness + 中性「多 harness 可消费」；README.zh-CN 清理陈旧面（`docs/gate-install.md` 死引用 · 已删 harness 表 · 未证实 harness 行）；`oscaner-plugin.claude.keywords` 去 `droid`/`pi` + 死 `pi` manifest 字段删；`.agents/` emit 面移除（emit 产物集收敛 `.claude-plugin`/`.cursor-plugin`/marketplace/ISSUE_TEMPLATE）。
  - **vendors 自维护面全撤（T2）**：submodule workflows（submodule-sync/bump）+ release `publish-vendor` 步 + `.gitmodules` 三条目 + `vendors/` 目录移除；`scripts/release/{publish-vendor,bump-submodule,submodule-tags,vendor-assembly,vendor-registry}` 整删；marketplace 产物收敛为 osuperpowers 单一 first-party 条目（`resolveVendorVersion` 连带删除，validate 13→12 块）；README/zh 插件表改指上游（保留三个官方安装命令引用）+ stale-lexicon 防回渗守卫。
  
  > **Semver note**: 能力收缩 + vendors 撤除为散发的**消费者可见行为变更**（发现面 keywords / manifest 产物集 / README 宣称 / 安装维护指引），无新增破坏面——按 minor 发布。

### Patch Changes

- Updated dependencies [[`6bf48a3`](https://github.com/Oscaner/skills/commit/6bf48a35c5a2f1b5f87993757a352ed0162cc1b3), [`7177ae5`](https://github.com/Oscaner/skills/commit/7177ae5e84a9279410bcf075ea33a8325306f637), [`75669f7`](https://github.com/Oscaner/skills/commit/75669f7bf3881938722ea0487a88e3c0cacc31e9), [`f8b0f41`](https://github.com/Oscaner/skills/commit/f8b0f418cf02672598894a2e2739b5e8f0451d0b), [`be4432c`](https://github.com/Oscaner/skills/commit/be4432c1900b94540801d5e3293bc8875e8e2e0e), [`ad973c4`](https://github.com/Oscaner/skills/commit/ad973c42d5fcf48ab594aa641222dcd014262e19), [`9e76f6d`](https://github.com/Oscaner/skills/commit/9e76f6dab6477350b9ad3ff40f952e10230ee2ce), [`91bd5e9`](https://github.com/Oscaner/skills/commit/91bd5e9e3f79a274b47dbe8974a2a40fe4bacd18), [`6814592`](https://github.com/Oscaner/skills/commit/68145921e033e0e26388e24e69ddd3f0ca64709a), [`9c6148d`](https://github.com/Oscaner/skills/commit/9c6148dd807b4f64e27fbc8c7c1da818b1e00132), [`6233932`](https://github.com/Oscaner/skills/commit/62339329cc7d14e1d91c5e8fe81f5e9ca11e8bc1), [`1d33809`](https://github.com/Oscaner/skills/commit/1d3380989e281130a8fbaafa4479125d512e98f0), [`09dee9f`](https://github.com/Oscaner/skills/commit/09dee9faf79f7cb72433588c089edcd9ae4edf51), [`8281ef4`](https://github.com/Oscaner/skills/commit/8281ef4f7c3304c4e516218580161ab0a2904752), [`8281ef4`](https://github.com/Oscaner/skills/commit/8281ef4f7c3304c4e516218580161ab0a2904752)]:
  - @oscaner-skills/cdd-engine@1.0.0

## 0.1.1

### Patch Changes

- osuperpowers P1 — plugin skeleton + `cli-*` family + droid/pi harnesses + CLI mode rework.
  
  - Created the os-engineering plugin: marketplace/source.json registration, plugin.json, CI validate integration.
  - Reorganized the SDD harness mechanism: declarative harness registry (JSON: harness → cli_bin / invocation flags / output format / review_prefix / ship level) + a single generic runner `cdd-run.sh` (`--harness <name> --task N --mode …` / `--plan`); deleted per-harness wrapper and stub scripts.
  - Added droid and pi as full harnesses (stream-json parsing / `--auto` level / completion sentinel).
  - Full sdd → cdd rename: `SDD_*` → `CDD_*` env vars, `cdd-common.sh`, `cdd-run.sh`, workspace `.superpowers/sdd/` → `.superpowers/cdd/`, `docs/cdd-reference.md`, `templates/cdd/`.
  - New `cli-*` skills: `cli-select` (installed-harness listing + recommendation), `cli-task` (generic one-shot dispatch), `cli-driven-development` (three-mode chain), `cli-code-review`.

- osuperpowers P2 — `os-*` orchestrator family extraction (core-set audit, 8 skills).
  
  - 8 standalone flow-orchestration skills: `os-brainstorming` / `os-writing-plans` / `os-executing-plans` (three-mode master orchestrator: in-session → upstream executing-plans / subagent → subagent-driven-development / cli → `cli-driven-development`) / `os-finishing` (with worktree refusal) / `os-verification` / `os-debugging` / `os-code-review` / `os-report-issue`.
  - Deliberately non-1:1 mappings: tdd maps directly to mattpocock (seam gate folded into cdd implement), executing-plans maps to os-executing-plans, p0-fallback deleted.
  - Cross-cutting docs (`spor-subagent-lifecycle`, `spor-token-efficient-review-dispatch`) demoted to plugin docs; overall + phase templates moved in.
  - Gate mode-awareness: `pending.mode` (in-session / subagent / cli — cli strictly gated, others allow repo edits).

- osuperpowers P3 — thin router + superpowers-style emission.
  
  - osuperpowers-router reduced to a **trigger router** (plugin-root, claude + cursor): manifest triggers → target table (`spor-*` → `os-*`/`cli-*`/mattpocock tdd), hooks/expansion/self-check point at `os-*`/`cli-*`; all `spor-*` skills deleted; numbered rule-reference mode retired.
  - os-engineering = skills + engine + gate: gate fully migrated (PreToolUse hooks), `os-init` landed (parameterized), independent versioning.
  - Unified emit tool (`pnpm run emit`): generates all first-party products from source.json — thin claude/cursor/codex/kimi/gemini/pi manifests pointing at `skills/` + GEMINI.md + shared `.agents/skills/` + router hooks/self-check + version sync.
  - Dropped rovo/vibe/kiro native emission (no native installer; the gate surface was later restored in P4b).

- osuperpowers P4 — publishing architecture v2 (package-as-source) + gate surface ported to Node.
  
  - Directory rework: `packages/` (first-party) + `vendors/` (upstream submodule sources: superpowers / mattpocock-skills / impeccable — never edited); `package.json#oscaner-plugin` is the single metadata source of truth (marketplace/source.json derived).
  - pnpm workspace + changesets version and publish all `@oscaner-skills/*` packages together (vendored plugins republished via build-time assembly, upstream attribution preserved).
  - Marketplace + harness manifests generated from packages; a future plugin = add a package directory, automatically wired into emit + publishing.
  - Gate surface ported to Node: `cdd-gate-core` + thin CLI (single `gateDecide` implementation); 7 native-hook gate adapters (grok/qoder/trae/codex/gemini/vibe/kiro) + opencode/pi TypeScript adapters (shipped with the package); per-harness gate manifest wiring; ~800 lines of bash eliminated.
  - The `os-init gates` concept landed (later superseded by the P6b `init harness` installer).

- osuperpowers P5 — CDD engine + CI + test scripts ported to Node (single-language closure).
  
  - All bash engine scripts (`cdd-common.sh` / `cdd-run.sh` / `cdd-exec.sh` / `cdd-select.sh` / `cdd-session-activate.sh`, ~3000 lines) migrated to Node (.mjs); core modules (harness registry, exit utils, templates, ledger, runner/contract H6 chain) ported.
  - `ci-validate.mjs` unifies the 12-block validate orchestration.
  - All shell tests and `rule-reference.test.py` migrated to `node:test` (engine + gate + init + utils module trees).
  - End state: single-language Node executable surface (bash/node dual-stack retired).

- osuperpowers P6 — engine/flow hardening + delivery completion (install-and-use honesty).
  
  - **Harness pre-checks (P6a)**: before entering a nested CLI in every mode (implement/review/fix), probe per-harness availability of the required skills plugins (superpowers / mattpocock-skills / `@oscaner-skills/*` — no submodule assumption) plus plan/brief/templates presence; missing → exit 3 (install-and-use channel) / stderr hint (init channel) + per-harness install guidance; spec/plan review now runs through the CLI review mode (cdd-exec dispatch, D1/D2/D3 mapping).
  - **Delivery completion (P6b)**: pi key completed (skills + gate TS extension); gemini mattpocock-extension assembly with error guard; qoder/codex plugin manifests completed → genuine install-and-use; `init harness` per-harness installer (harness-detect → multi-select → native config writes + skills copy + manifest full-sync `{ osuperpowersVersion, files: { path → { hash, source } } }`); grok moved to install-and-use (Claude marketplace).
  - **Research integration (P6c)**: mattpocock-skills:research woven into the brainstorming flow (explore-context delegates to a research agent + findings markdown).

- osuperpowers P7 — brand unification + legacy-naming cleanup (zero tech debt).
  
  **P7a — package dir rename + emit adaptation**: `packages/engineering` → `packages/osuperpowers`, `packages/superpowers-overrides` → `packages/osuperpowers-router`; package.json (name/repository.directory/description), `scripts/emit.mjs`, `scripts/ci-validate.mjs` and emit tests synced; `pnpm run emit` regenerates every derived manifest.
  
  **P7b — skill dir rename + namespace**: 9 `skills/os-*` directories lose the `os-` prefix (`os-brainstorming` → `brainstorming`, etc.); namespace unified to `osuperpowers:*` (router target table, SKILL.md references, `skills/init/` self-check table, `.agents/skills` copies); emit namespace name updated.
  
  **P7c — version management + release pipeline**: `version-packages.mjs` package name → `@oscaner-skills/osuperpowers`; `release.yml` tag prefixes → `osuperpowers-router@`/`osuperpowers@`; opencode config, issue-template labels, GitHub labels, `.changeset/README.md` residual references cleaned; consumed changesets removed.
  
  **P7d — legacy-naming zero-tech-debt purge**: emit function names (`engineeringClaudeHooks`/`engineeringCursorHooks`/`engineeringHooksFor`/`emitOsEngineering` → `osuperpowers*`) + metadata (category/keywords/description); runtime pending root `${TMPDIR}/osuperpowers/pending-cdd` (hard cut — fail-open safe); harness channel `os-init` → `init` (hints unified to `osuperpowers:init harness <name>`); install surface `bin/os-init` → `bin/init`, manifest `~/.osuperpowers/state/`, artifact names `osuperpowers.json`/`osuperpowers.ts`, `osuperpowersVersion`/`OSUPERPOWERS_VERSION`, vibe hook `osuperpowers-cdd-gate`; plugin docs / skill bodies / router docs fully cleaned (incl. deleting the SUPERSEDED `sdd-h6-reference.md`); acceptance lanes redesigned (`-i` token patterns + filename scan + whitelists, replacing the easy-to-miss per-line `-v` grep); historical P7 docs + overall spec closed out (rename-record mapping tables exempt). `version-packages.mjs` gains a real `--dry-run` and rejects unknown arguments.
