---
"@oscaner-skills/cdd-engine": minor
---

The charter's decision ledger becomes an index of single-assertion rows whose reasoning lives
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
