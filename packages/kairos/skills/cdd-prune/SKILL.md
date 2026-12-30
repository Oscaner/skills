---
name: cdd-prune
description: Retires expired kairos documents and cleans up expired harness sessions through one preview-confirm-apply gate. Reads the engine's read-only prune scan for the docs face (orphan documents, phase workspaces) or the sessions face (harness dispatch transcripts), asks for one explicit human confirmation of the whole list or a per-id exclusion, then applies the confirmed deletions and writes a run report under `.kairos/prune/<run>.md`. One-pass procedure, no self-loop, no bypass channel.
user-invocable: false
---

# Kairos CDD-Prune

## Flow Digraph

```mermaid
flowchart TD
  A[face-select] --> B[preview]
  B --> C[confirm]
  C --> D[apply]
  D --> E[report]
  A -->|no face chosen| Z((BLOCKED: missing face reason))
  B -->|unreadable input| Z
  C -->|not confirmed| Z
  D -->|write failure| Z
```

## Node Definitions

### `face-select`

- **Do**: Choose the prune face from the user's request: `--face=docs` for documents and workspaces (orphan documents · phase workspaces) or `--face=sessions` for harness dispatch transcripts. The sessions face retires existing or externally created host sessions; a dispatch started by the current engine suppresses session persistence and leaves no transcript in the host session store. Both faces share the same five-node shape and the same authorization gate; they run and are confirmed separately. When the request names neither face, ask which one before scanning.
- **Read**: the user's request
- **Exit**: one face selected → `preview`
- **Fail**: the request names no face and the user does not choose one, or names both with no order → BLOCKED (name the missing face)

### `preview`

- **Do**: Call the engine's read-only scan for the selected face — `npx -y @oscaner-skills/cdd-engine@latest inspect prune --face=<docs|sessions>` — and lay out every entry with its id, basis and blocked word. On the docs face the entries are `doc:<path>` orphan documents and `workspace:<slug>` directories, each candidate or blocked by the id the scan prints; a phase workspace is never a document entry and appears as its own `workspace:<slug>` entry. On the sessions face, results are only candidates (`workspace-closed` or `workspace-absent`) or named blocked words (including `blocked:in-flight`), with no reading-face fallback; session cleanup never depends on an archive existing. The harness session in which `cdd inspect prune` itself is running is the current session and is never a prune candidate. List the blocked entries beside the candidates; never drop them from the preview.
- **Read**: the engine scan output
- **Exit**: the full candidate and blocked list laid out → `confirm`
- **Fail**: the scan output cannot be obtained or a requested input cannot be read → BLOCKED (name the unreadable input and face)

### `confirm`

- **Do**: Present the confirmable candidates and take the one human decision: confirm the whole list or exclude entries by their id. An entry the scan marked blocked is never offered for confirmation. Anything not explicitly confirmed stays undeleted and is recorded as `unapproved` in the report. There is no `--force`, no exemption list and no confirmation-free path.
- **Read**: the preview's candidate list and blocked list; the human's answer
- **Exit**: an explicit confirmation of the whole list or of a selected subset (the excluded ids stay undeleted) → `apply`
- **Fail**: the human does not confirm, or tries to confirm a blocked entry → BLOCKED (record the refusal as `unapproved` and delete nothing)

### `apply`

- **Do**: Delete only the confirmed entries, following the tracking state of each entry: on the docs face each member document that git tracks is removed with `git rm` in its own commit (git history is the archive), while an untracked or gitignored document is deleted directly and never passed to `git rm`; a confirmed workspace directory is deleted whole. On the sessions face a confirmed transcript is a host file and is deleted directly, and session cleanup never depends on an archive existing. Write the run report to `.kairos/prune/<run>.md` listing the deleted ids, each entry's basis, the `unapproved` entries and the blocked list.
- **Read**: the confirmed list and exclusions; each entry's git tracking state; the engine preview entries
- **Exit**: every confirmed entry applied and the report landed at `.kairos/prune/<run>.md` → `report`
- **Fail**: a report or process-level write or removal fails after confirmation → BLOCKED (name the failed path and stop touching the remaining confirmed entries)

### `report`

- **Do**: Print the finished run summary: every deleted id with its basis, every unconfirmed entry marked `unapproved`, and the blocked list from the preview. Point at the report path `.kairos/prune/<run>.md` for the durable record.
- **Read**: the apply outcome and the report path
- **Exit**: the summary printed and the run finished
- **Fail**: the report path cannot be read back → BLOCKED (report the path and the write failure)

## Invariants

| # | Invariant |
|---|---|
| I1 | **No confirmation, no deletion** — every deleted byte was listed in the preview and explicitly confirmed at the single human-gate stop; unconfirmed entries stay on disk and are recorded `unapproved` |
| I2 | **No bypass channel** — the gate has no `--force`, no exemption list and no confirmation-free path; a blocked entry cannot be confirmed |
| I3 | **Scan and execution share one criteria set** — the preview's candidates and blocked words are the same facts execution acts on; the engine scan only states structural facts and never judges prose |
| I4 | **Both faces are independent and share one shape** — `--face=docs` and `--face=sessions` run and are confirmed separately through the same five nodes and the same authorization gate |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| the engine preview cannot be obtained or an input document cannot be read | BLOCKED (unreadable input) | a preview invented from a missing input could delete what nobody saw (I1) | name the unreadable input and rerun preview |
| the human does not confirm or tries to confirm a blocked entry | BLOCKED (unapproved) | the human gate is the only authorization for deletion (I2) | leave the entries undeleted and record them `unapproved` |
| a report or process-level removal fails during apply | BLOCKED (write failure) | a partial delete without its report loses the record of what happened | name the failed path and stop touching the rest |
| the report path cannot be read back | BLOCKED (report unreadable) | a run without a readable report has no durable record | report the path and the write failure |

## Disciplines

### Prune authorization

- **Applies to**: `face-select` · `preview` · `confirm` · `apply` · `report`
- **Rule**: The preview comes before any deletion, and nothing is deleted until the human explicitly confirms the whole candidate list or a per-id subset at the single confirmation stop. Unconfirmed entries are never deleted and are recorded `unapproved`. The gate has no `--force`, no exemption list and no confirmation-free path, and an entry the scan marked blocked is not accepted at the confirmation gate.
- **Reason**: A destructive cleanup needs one visible list and one explicit human decision; any second channel around that stop turns deletion into something a caller can do silently.
- **Authority**: human-gate

### Invocation discipline

- **Applies to**: `face-select` · `preview` · `confirm` · `apply` · `report`
- **Rule**: Launch every invocation in the background, await its completion notification without polling, then read the whole output once before anything else touches that file — a later query rereads what the flow already holds and is never the first read. A round that takes the tree is dispatched like any other: left in the foreground it is killed, not slow, and the in-flight record it leaves behind blocks the next dispatch. That refusal names who blocks, so the reader judges liveness at that line and never by re-running the command: a live holder is identified there, a holder that is gone prints no identity instead, and an unreadable record names its own damage. Every shape that is not a live holder carries the `--cutover` step that takes it over, and a live holder is refused whatever the flag says. The read commands (`inspect board` · `base` · `schema` · `inspect check`) and the previews take no lock and write no record, so the only thing they cost in the foreground is their own running time.
- **Reason**: A filtered first read is what a step that never ran looks like when it wants to look decided — whatever lines survived will still answer something.
- **Authority**: words:CDD_BLOCKED:

### Failure face

- **Applies to**: `face-select` · `preview` · `confirm` · `apply` · `report`
- **Rule**: Keep this skill's own cross-node failure handling in the Failure Modes table as its single source, and let a node's `Fail` element state only that node's local behaviour; cross-skill shared failure rules live in their discipline family.
- **Reason**: Two homes for one failure give the same round two answers, and the one the reader finds is not the one that was maintained.
- **Authority**: failure-modes:self
