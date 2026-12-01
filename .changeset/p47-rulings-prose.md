---
"@oscaner-skills/cdd-engine": minor
---

The orchestrator's ruling sidecar is prose, a finding carries no `id`, and `cross-doc-chain` no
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
