# standalone-spec band

## fixed

```
# CDD dispatch — review round

## Round task

- {{> cl:cycle-of-op}} · {{> cl:prior-carriers-context}} · {{> cl:rejected-is-precedent}}

**review:** this type's criteria and its calibration live in the `kairos:cdd-docs-review` procedure — in its entry and in its branch for this type; the reference face is the one the round context names (a face whose spec carries a `program:` also carries the parent charter at `INPUT_CHARTER`).

**Criteria — standalone-spec:** this type's criteria and its calibration live in the `kairos:cdd-docs-review` procedure — in its entry and in its branch for this type

## Capability

**Read-only:** never mutate tracked content, the index, HEAD, or branch state — the prescribed `OUTPUT_*` artifacts are a review's only writes, and committing belongs to the orchestrator — read history through `git show` / `git diff` / `git log`, and inspect another revision in a separate directory rather than moving HEAD here; repairs belong to the fix round, never to a review. **Single agent:** do the whole review yourself — never spawn a subagent for part of the diff or for a second opinion; this overrides any dispatched skill's parallel-sub-agent default.

## Evidence & checks

**Check line = finding:** every line the check prints is one finding of this round, at the severity that line carries (`warn` → `warn`, `block` → `blocker`), under `lens: consistency` on the `judge` node.

Anything that is not a round artifact — analysis scripts, one-off scans, intermediate JSON/TSV — goes under the round context's `WORKSPACE_DIR` in `scratch/<round-id>/` (create it with `mkdir -p` before writing), never at the workspace root, where `<round-id>` is the stem your `OUTPUT_HANDOFF` path in that same round context carries with its `-a<n>` attempt segment stripped, nothing there is evidence, nothing there is read back, and this round's artifacts are exactly the `OUTPUT_*` paths that round context lists.

## Discipline

### Write surface
- {{> cl:scope-lock}}
- {{> cl:plan-freeze}}
- {{> cl:own-document}}
- {{> cl:read-only-round}}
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

Write findings into the draft at `OUTPUT_HANDOFF` per `### Handoff schema` (never print them); empty `findings` = approved. The engine derives the conclusion from the draft's findings (blocker → CHANGES_REQUESTED · warn → REVIEW_FIX · none → APPROVED) — a review never declares its own status.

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
| WAVE | drop | wave |  |  |
| INPUT_WAVE_BRIEF | drop | wave | yes | engine |
| INPUT_PLAN | drop | plan,branch | yes |  |
| INPUT_SPEC | drop | phase-spec,standalone-spec; plan,branch,wave when identity | yes |  |
| INPUT_CHARTER | drop | charter; phase-spec,plan,branch,wave when program | yes |  |
| BASE_BRANCH | drop | branch,wave |  |  |
| OUTPUT_REPORT | drop | always |  |  |
| OUTPUT_HANDOFF | drop | always |  |  |
| WORKSPACE_DIR | drop | always |  |  |
| WORKSPACE_ID | drop | always |  |  |
