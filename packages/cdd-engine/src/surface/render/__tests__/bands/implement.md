# implement band

## fixed

```
# CDD dispatch — implement round

## Round task

- {{> cl:cycle-of-op}} · {{> cl:prior-carriers-context}} · {{> cl:rejected-is-precedent}}

**implement:** read `INPUT_WAVE_BRIEF` (the complete plan mirror — every `### Task N:` of the wave + the plan's `## Constraints` section, plus the previous review round's `## Notes` section when it left any, fresh-extracted at dispatch). `WAVE` = this round's wave (the task list); implement ALL tasks of the wave, never a subset. `CONFIRMED_SEAMS` in the brief → apply as-is; else propose test boundaries in the report, then invoke **`mattpocock-skills:implement`**.

## Capability

**Capability — `capability: may.amend = code`:** this round may amend the code face — the code it writes and the tests it writes in place beside it. The document face is read-only, without exception: a finding that needs a document edit does not land here — it leaves the round as `needs-document-edit`, and the orchestrator batches it onto that document's own line.

## Evidence & checks

**Evidence gate:** write the test-evidence file at the prescribed `OUTPUT_EVIDENCE` path per the `test-evidence` schema in `### Handoff schema` — `command`/`exit_code`/`passed`/`warnings_count` + `typecheck` (`command`/`exit_code`/`passed`); `behavior_change` when applicable. Update the round's report after verification. Missing or schema-violating evidence → the engine rewrites the draft to `status: BLOCKED`. Reports, test output, diffs: files only, never the return.

Anything that is not a round artifact — analysis scripts, one-off scans, intermediate JSON/TSV — goes under the round context's `WORKSPACE_DIR` in `scratch/<round-id>/` (create it with `mkdir -p` before writing), never at the workspace root, where `<round-id>` is the stem your `OUTPUT_HANDOFF` path in that same round context carries with its `-a<n>` attempt segment stripped, nothing there is evidence, nothing there is read back, and this round's artifacts are exactly the `OUTPUT_*` paths that round context lists.

## Discipline

### Write surface
- {{> cl:scope-lock}}
- {{> cl:code-carries-behaviour}}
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

### Safety
- {{> cl:no-secret-access}}

## Handoff

Write the handoff draft at `OUTPUT_HANDOFF` per `### Handoff schema` BEFORE the return block: `status` (APPROVED once applied, else BLOCKED + the reason in `notes`) and `artifacts` (the prescribed `OUTPUT_REPORT`/`OUTPUT_EVIDENCE` paths from the round context — the `{family}-{key}-` canonical names, zero free naming).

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
| WAVE | drop | always |  |  |
| INPUT_WAVE_BRIEF | drop | always | yes | engine |
| OUTPUT_REPORT | drop | always |  |  |
| OUTPUT_EVIDENCE | drop | always |  |  |
| OUTPUT_HANDOFF | drop | always |  |  |
| WORKSPACE_DIR | drop | always |  |  |
| WORKSPACE_ID | drop | always |  |  |
