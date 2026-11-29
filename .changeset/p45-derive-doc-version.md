---
"@oscaner-skills/cdd-engine": minor
---

A document's version becomes a **derived read**: the newest row of its `## Change history`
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
