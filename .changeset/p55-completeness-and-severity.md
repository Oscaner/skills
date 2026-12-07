---
"@oscaner-skills/cdd-engine": minor
"@oscaner-skills/kairos": minor
---

**The round's context states its own round, and every band's fixed text states three disciplines.** A `CYCLE` cell joins the round's context — its value is the ledger's `cycle` for this op, printed by all four round-context layouts (implement, fix, docs-fix, review) — so a round can name itself instead of counting its predecessors' carriers. Every band's fixed text now carries three sentences: this is round N of this op on this line; the prior rounds' findings and decision sidecars sit under `WORKSPACE_DIR` and may be read there as context, never as this round's input contract; and a prior `rejected` is a precedent rather than a command — it may be raised again, but the attempt must write how it differs from that disposition, while bytes a prior round already judged, unchanged in this version and untouched by the change, need not be judged again. The prompt version is bumped together with the text.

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
