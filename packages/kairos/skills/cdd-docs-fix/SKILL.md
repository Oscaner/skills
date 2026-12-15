---
name: cdd-docs-fix
description: Repairs one CDD document from the findings a dispatched round carried and the rulings that came with them. Verifies each finding before editing, applies it to the judged document as the class it names rather than the instance it cites, sweeps every place that pointed at what changed, and records one disposition per finding. One-pass procedure, no self-loop — the document face's repair program, and the one home both a round with a document write surface and the orchestrator's hand read, the latter pasting the `needs-document-edit` lines itself once the round's capability leaves that face read-only.
user-invocable: false
---

# Kairos CDD-Docs-Fix

## Flow Digraph

```mermaid
flowchart TD
  A[read-findings] --> B[apply]
  B --> C[sweep]
  C --> D[dispositions]
  D --> E((findings disposed))
  A -->|carrier or ruling unreadable| X((BLOCKED: named blocking reason))
  B -->|finding does not reproduce| X
  C -->|referrer left behind| X
  D -->|finding without a disposition| X
  X -->|return to read-findings| A
```

## Node Definitions

### `read-findings`

- **Do**: Read the round's findings carrier and the rulings beside it, then verify each finding against the tree before touching the judged document — a finding whose subject no longer exists, or whose cited instance does not reproduce, is reported and not applied.
- **Read**: the findings carrier the round context names; the rulings that came with it; the judged document
- **Exit**: findings verified → `apply`
- **Fail**: a finding's subject does not reproduce → BLOCKED (the unverified finding named)

### `apply`

- **Do**: Land each finding in the judged document, changing the class it names and never only the instance it cites. **Close the class, not the instance.** A finding that is one instance of a kind is repaired only when the command that found it returns empty across the whole document — the cited instance is the sample, never the extent. That command is `npx -y @oscaner-skills/cdd-engine@latest check` on the judged document, and exit 0 is the only pass.
- **Read**: the verified findings; the judged document
- **Exit**: every finding's class closed → `sweep`
- **Fail**: a finding's class cannot be closed inside this document → BLOCKED (the class boundary named)

### `sweep`

- **Do**: Re-read the referrers of everything this round changed. **Sweep the referrers.** After an edit, re-read every place that pointed at what you changed — a section number, a section title, a record section's name, a test title, a release note. A deletion removes its subject, never the sentences that named it.
- **Read**: the edited document; every file that named what the round changed
- **Exit**: no referrer still points at a name the round moved → `dispositions`
- **Fail**: a referrer outside this round's write surface still points at what changed → BLOCKED (the referrer named, its owner named)

### `dispositions`

- **Do**: Record one disposition per finding, keyed the way the findings carrier keys them and valued `fixed` or `rejected` — the round's `**Dispositions:**` line declares that set — then write the record to the round's own artifact rather than printing it.
- **Read**: the round's findings; the edits this pass landed
- **Exit**: one disposition per finding → the `findings disposed` terminal
- **Fail**: a finding leaves the round with no disposition → BLOCKED (the finding named)

## Disciplines

### The division with the dispatch band

- **Applies to**: `read-findings` · `apply` · `sweep` · `dispositions`
- **Rule**: Let the dispatch band own its round's instruction and the written shape its lines must keep, and the check clause it carries own the verdict on those bytes — what this procedure carries is what the round thinks with while it edits, closing a finding's whole class, sweeping every referrer of what changed, and leaving one disposition per finding. The two faces never restate each other.
- **Reason**: A procedure that restates the band makes the round answer two instructions, and once one of them is edited the other is the one the reader still follows.
- **Authority**: procedure:self

## Invariants

| # | Invariant |
|---|---|
| I1 | **One home for the repair program** — the clauses this procedure carries have no second copy; the dispatch launches this procedure and never restates them |
| I2 | **Class before instance** — a finding is closed when the command that found it returns empty across the document, never when its one cited instance is edited |
| I3 | **A sweep follows every edit** — no round ends with a referrer still pointing at a name the round moved |
| I4 | **One disposition per finding** — every finding the carrier listed leaves the round with a disposition, and a finding without one blocks |
| I5 | **Verify before you edit** — a finding whose subject does not reproduce in this round is reported, never applied |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| the findings carrier or a ruling cannot be read | BLOCKED (unreadable input) | a repair invented from a missing finding is worse than none (I5) | report the carrier or ruling that failed; the round re-dispatches once it is readable |
| a finding's subject does not reproduce in this round | BLOCKED (unverified finding) | the judged document and the tree are the only inputs (I5) | report the finding and the command that found nothing |
| a class cannot be closed inside the judged document | BLOCKED (class boundary) | carrying the remainder silently leaves the class open one round longer (I2) | name the class, the part closed and the part outside this document |
| a referrer outside this round's write surface still points at what changed | BLOCKED (referrer outside the surface) | an edit that leaves a stale referrer ships a second answer (I3) | name the referrer and the document that owns it |
| a finding leaves the round without a disposition | BLOCKED (missing disposition) | the carrier's findings are the round's whole input, and an unrecorded one is unread (I4) | record the disposition before the round ends |
