# fix band

## fixed

```
# CDD dispatch — fix round

## Round task

- {{> cl:cycle-of-op}} · {{> cl:prior-carriers-context}} · {{> cl:rejected-is-precedent}}

**Verify-then-apply:** verify each finding against the codebase's actual state before changing anything — apply a finding only when it is technically sound; a finding that does not hold up stays open with a note (never blind adoption). Apply findings one at a time and test each one before moving on.
**Conditional TDD:** when a finding requires a behavior change and the change has no test coverage, write or adjust the tests first and drive the change red→green — the discipline applies conditionally, never as a blanket demand on every finding.
**fix:** read `INPUT_REVIEWS` (open findings) + the plan context (`INPUT_WAVE_BRIEF` on a wave line — the complete plan mirror plus the previous review round's notes, when it left any; `INPUT_PLAN` on the branch line — the plan document; `INPUT_SPEC` on the wave and branch lines — the design spec, a conformance reference, never the judged document; `INPUT_CHARTER` on those two lines — that spec's parent charter, a conformance reference too). Fix ALL findings (blocker/warn), verifying against `INPUT_REVIEWS` none remain open. Fix + write the draft at `OUTPUT_HANDOFF` per `### Handoff schema` in one process; draft write failure → `status: BLOCKED`; retry = full re-run (idempotent).

## Capability

**Capability — `capability: may.amend = code`:** this round may amend the code face — the code its findings touch and the tests it writes in place beside it. The document face is read-only, without exception: a finding that needs a document edit does not land here — it leaves the round as `needs-document-edit`, and the orchestrator batches it onto that document's own line.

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
| WAVE | drop | wave |  |  |
| INPUT_WAVE_BRIEF | drop | wave | yes | engine |
| INPUT_PLAN | drop | branch | yes |  |
| INPUT_SPEC | drop | branch,wave when identity | yes |  |
| INPUT_CHARTER | drop | branch,wave when program | yes |  |
| INPUT_REVIEWS | drop | always | yes |  |
| INPUT_RULINGS | none | never | yes |  |
| OUTPUT_REPORT | drop | always |  |  |
| OUTPUT_EVIDENCE | drop | always |  |  |
| OUTPUT_HANDOFF | drop | always |  |  |
| WORKSPACE_DIR | drop | always |  |  |
| WORKSPACE_ID | drop | always |  |  |
