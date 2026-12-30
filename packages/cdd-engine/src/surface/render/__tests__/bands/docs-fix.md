# docs-fix band

## fixed

```
# CDD dispatch — docs-fix round

## Round task

- {{> cl:cycle-of-op}} · {{> cl:prior-carriers-context}} · {{> cl:rejected-is-precedent}}

**docs-fix:** apply `INPUT_REVIEWS` (all severities) directly to the judged doc — `INPUT_PLAN` on a plan-doc line (where `INPUT_SPEC` is the design reference, never edited here), `INPUT_SPEC` on a spec-doc line, `INPUT_CHARTER` on the charter line — removing fixed findings; record the path in `artifacts.doc` and report the round in `status` (APPROVED once every finding is applied, else BLOCKED + the reason in `notes`). Fix + write the draft at `OUTPUT_HANDOFF` per `### Handoff schema` in one process; retry = full re-run (idempotent).
**Change-history rows:** the newly added `## Change history` row IS this version — the register's newest row is the document's version, so no header key has to move for the edit to count. Only a document that still carries the front-matter `version:` key gets it bumped alongside, to that same newest row; a document without the key is left alone (an existing key stays legal).
**Table cells:** never hard-wrap a table cell — a wrapped continuation parses as a row whose cell count disagrees with the header, and the lineage row it was meant to be stops registering.
**Escaped pipes:** a `## Change history` summary cell that needs a literal vertical bar carries `\|` — a bare `|` splits the cell in two and the row stops matching the declared header.

## Capability

**Capability — `capability: may.amend = content{{FROZEN_BLOCKS}}`:** this round may amend the content face of the ONE document it judges — the document its line reads at `INPUT_PLAN`, `INPUT_SPEC` or `INPUT_CHARTER` (facts, file lists, steps, acceptance detail, cited line numbers). No other document is its write surface, and no code is. The structure face — the plan's Task id set and any task's `DependsOn` set — belongs to the orchestrator: the engine snapshots it at dispatch and compares it at the close, so changing it inside this round judges the round hard.

## Evidence & checks

**Check line = defect:** every line the check prints names a defect this round repairs in the judged document, and a non-zero exit is a round that is not finished.

Anything that is not a round artifact — analysis scripts, one-off scans, intermediate JSON/TSV — goes under the round context's `WORKSPACE_DIR` in `scratch/<round-id>/` (create it with `mkdir -p` before writing), never at the workspace root, where `<round-id>` is the stem your `OUTPUT_HANDOFF` path in that same round context carries with its `-a<n>` attempt segment stripped, nothing there is evidence, nothing there is read back, and this round's artifacts are exactly the `OUTPUT_*` paths that round context lists.

## Discipline

### Write surface
- {{> cl:scope-lock}}
- {{> cl:plan-freeze}}
- {{> cl:own-document}}
- {{> cl:atomic-commit}}
- {{> cl:english-comments}}
- {{> cl:eof-newline}}

### Tool use
- {{> cl:no-full-tree-find}}
- {{> cl:bash-stall-limit}}
- {{> cl:no-infinite-loop}}

### Report & evidence
- {{> cl:self-validate}}
- {{> cl:sync-completion}}
- {{> cl:check-document}}

### Safety
- {{> cl:no-secret-access}}

## Handoff

**Dispositions:** every requested finding needs one disposition, keyed by the finding's ordinal in the requesting carrier (`"1"`, `"2"`, …) or by its summary text, valued `{ "status": "fixed" | "rejected", "reason"?: "…" }` — a missing or mis-keyed disposition fails the round, and one row answers one finding: two findings that resolve to the same key cover neither and fail the round.

**Rulings:** read the orchestrator's ruling file named by `INPUT_RULINGS` before touching a finding. Every ruling overrides the suggestion of the finding it answers (`REJECTED` = do not adopt that finding's fix), and each ruling names that finding by the same key a disposition uses — the finding's one-based ordinal in the requesting carrier or its summary text verbatim; `section` only disambiguates, it never names. The carrier itself is read-only, never rewritten. `INPUT_RULINGS` is a path, or the literal `none` when this round has no ruling sidecar.

**Draft fields:** every top-level field of the draft comes from the `### Handoff schema` declared `properties` — the declaration is the field source, zero extra keys.

### Handoff schema

{{HANDOFF_SCHEMA}}
```

## returning

```
## Return

Report in a few plain sentences what this round did, whether it succeeded, and — if it
did not — what blocked it. Nothing downstream parses this text; the handoff draft at
`OUTPUT_HANDOFF` is the round's machine-readable result. Do not emit key-value lines,
JSON, or any fixed block.

(fail: an uncaught failure → exit non-zero with a one-line reason)
```

## layout

| line | absent | requiredOn | path | written |
| --- | --- | --- | --- | --- |
| ## Round context | drop | never |  |  |
|  | drop | never |  |  |
| ROLE | drop | always |  |  |
| CYCLE | drop | always |  |  |
| TARGET_TYPE | drop | always |  |  |
| WAVE | drop | never |  |  |
| INPUT_PLAN | drop | plan | yes |  |
| INPUT_SPEC | drop | phase-spec,standalone-spec; plan when identity | yes |  |
| INPUT_CHARTER | drop | charter; phase-spec,plan when program | yes |  |
| INPUT_REVIEWS | drop | always | yes |  |
| INPUT_RULINGS | none | never | yes |  |
| OUTPUT_REPORT | drop | always |  |  |
| OUTPUT_HANDOFF | drop | always |  |  |
| WORKSPACE_DIR | drop | always |  |  |
| WORKSPACE_ID | drop | always |  |  |
