---
"@oscaner-skills/kairos": minor
---

The document review procedure branches by target type: each type's questions, node order and lens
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
