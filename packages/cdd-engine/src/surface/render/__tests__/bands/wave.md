# wave band

## fixed

```
# CDD dispatch — review round

## Round task

- {{> cl:cycle-of-op}} · {{> cl:prior-carriers-context}} · {{> cl:rejected-is-precedent}}

**review:** review the criteria below against the reference face named in the round context. A wave review judges `INPUT_WAVE_BRIEF` (the complete plan mirror, plus the previous review round's `## Notes` section when it left any — a note changes no conclusion); the plan review judges the plan at `INPUT_PLAN`; the branch review judges the live tree against its base branch (`INPUT_PLAN` is its plan-conformance reference); the spec review judges the spec at `INPUT_SPEC`; the charter review judges the charter at `INPUT_CHARTER`; and a face whose spec carries a `program:` also carries the parent charter at `INPUT_CHARTER`.

**Lens labels:** one of `standards | spec | buildability | scope | readability` — every finding MUST carry its `lens`.
**Criteria — wave:** Standards axis (repo coding standards + code-review smell baseline) + Spec axis (wave brief / plan requirements) + Buildability axis (the reviewer explicitly runs the repository's typecheck command — `tsc --noEmit`, or the repo equivalent — AND its test command; every buildability finding self-reports the dual evidence, both commands ran) + Scope axis (changed-surface reasonableness): run `git diff origin/<BASE_BRANCH>..HEAD` yourself (BASE_BRANCH as named in the round context; on a missing artifact judge the working tree) — every changed file must fall within the wave brief's file surface (`**Files:**` seams) or be attributable to the plan / reviewed intent; an unattributable changed file is a candidate finding. A `**Files:**` entry is a slice token when a trailing `/` sits behind at least one non-empty segment; the bare `/`, an empty segment (`docs//`) and a pattern (`<slug>/`) declare no slice. A brief that declares one makes the declared surface the whole subtree beneath it: a file added anywhere under a declared slice is in scope, and the attribution clause above still governs every file outside one. The reviewer is the changed-surface judge — the engine reconciles nothing. Calibrate findings by real severity — not everything is a blocker. A finding is a blocker when the functional result departs from expectation or sows a functional defect: the bytes, exit code or rendering a consumer receives contradict the declared contract, or a legal input reaches an undeclared outcome. The four typical instances: a declared acceptance gate, contract or prompt is violated where the consumer can see it; a legal input escapes the declared failure face (a blank input returns 500, an unknown id is not a 404); the gate fails or the suite can never go red (an inert grep · a dead guard · an unconditional skip); a security or privacy defect. Violating a written sentence while the bytes a consumer receives stay unchanged is a warn, not a blocker — citing a clause is not the same as affecting behaviour. A blocker owes a reproducible scenario: the legal input or condition → what actually happens → what was expected, one sentence the next reviewer can refute on the spot. A deviation you can describe but cannot back with a scenario (which legal input → what actually happens → what was expected) is a warn, not a blocker: an unrefutable deviation is not yet a functional impact, so the finding is graded by the consequence its own description states. A finding is missing evidence when it is graded blocker yet names no place its claim can be re-run: `evidence.repro` must carry a command or a `doc.md#section` pointer, and a blank string is as absent as a missing key. The blocker tier is the only one that forces a decision, so it is the only one that owes readable bytes — an unreadable blocker is adopted on trust. A blocker owes a non-blank `evidence.repro`: the reader re-runs it and either confirms or refutes the finding. An absent one refuses the round, and every offending row is named at once. A warn may leave `evidence` out — nobody adopts its conclusion on its word — so the absence is legal there, while the same absence on a blocker ships a decision nobody can check. A finding is a warn when it leaves this round's functional result unchanged but makes the next person do the wrong thing: debt (a duplicated policy · a stale docstring · a missing coverage case), a misleading claim no consumer is hurt by, a gap nobody verifies, or dead code that tempts a later reader to believe it still runs. A warn owes the consequence: not a failure today, but who will take which step wrongly, and when. Dead code that nothing calls today and no output depends on is a warn: it changes what the next reader believes, which is the warn boundary itself. Pure expression — naming, line-wrapping, ordering, layout inside one file — is a `notes` line, not a finding: it changes neither behaviour nor anyone's judgment, and a finding that stays must name the judgment it changes. A comment that restates its code, and a behaviour a reader can learn only from a comment or prose, sit outside this exemption: the next reader forms a belief from them, so they are judged as findings. A warn here owes two halves: the judgment it changes, and this tier's price — a fix round owed, and no re-grade of that round. A naming inconsistency that stays self-consistent inside one file is a `notes` line, not a finding: no cross-surface reader is misled. A comment or docstring that restates what its code already says is a warn: it hands the next reader the same fact a second time, the reader trusts it as a source, and nothing keeps it in step with the code it copies. A comment or docstring already drifted from its code stays with `debt-consequence`, whose stale-docstring instance owns it. A warn here owes the consequence: which reader trusts the restatement, and which change leaves it saying what its code no longer does. A comment carrying what the code cannot — an external constraint, a platform-forced non-obvious behaviour, a link — is not a restatement; it is the one place that fact can live, so it is not a finding. A finding is downgraded without a regrade reason when the same defect returns one tier lower and the new round states no reason for the change: the reader can no longer tell a re-grade from a changed defect, while the round's own conclusion stays what it was. The mark is a display fact: it rides the board's verb token after its `+N` count and the capsule summary line, never a finding row, never a carrier entry, and never the round's conclusion. A downgrade whose previous round carried no scenario has no reference to hold it against, so the finding is read as a changed defect and carries no mark. Within one run, a defect already graded in the same class keeps that grade; crossing grades names its reason in the finding. The reviewed artifact is a vision, not an exhaustive enumeration — behavior it is silent on is judged by what a reasonable user would expect; its silence is not permission, and a finding's severity grades that expectation, not whether the text mentions the trigger. Before your verdict, list every behavior you considered and set aside as outside the reviewed scope — one line each with the reason; nothing set aside is dropped silently; an empty list means you set nothing aside. Report every axis separately — never merge several axes into one 'most severe' finding: a cross-axis ranking hides which axis the finding actually speaks for. Acknowledge what was done well before listing findings (accurate praise earns the rest of the report trust).

1. Does the change break the repository's own standard on a surface a consumer reads — a public shape, prompt bytes, a documented command, or a contract an existing test pins?
2. Does the change depart from the reviewed contract (the wave brief / plan / design spec) while the behaviour a consumer receives changes with it — and does a requirement look implemented while the implementation looks wrong: are the places that claim to implement it actually right?
3. Is the reviewer's own typecheck / test run red, or would it go red on a path the plan declares?
4. Does the change land outside the wave brief's `**Files:**` surface and the plan's intent, and is that out-of-scope change consumed?
5. Does this change make a reader learn the behaviour only from comments or prose?

## Capability

**Read-only:** never mutate tracked content, the index, HEAD, or branch state — the prescribed `OUTPUT_*` artifacts are a review's only writes, and committing belongs to the orchestrator — read history through `git show` / `git diff` / `git log`, and inspect another revision in a separate directory rather than moving HEAD here; repairs belong to the fix round, never to a review. **Single agent:** do the whole review yourself — never spawn a subagent for part of the diff or for a second opinion; this overrides any dispatched skill's parallel-sub-agent default.

## Evidence & checks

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
