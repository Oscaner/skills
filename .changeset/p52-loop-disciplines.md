---
"@oscaner-skills/kairos": minor
---

Every skill that dispatches states the cost and the read order of that dispatch; the flows that
dispatch an engine round also state when their loop closes, which ledger line carries it, and why
write authority is split.

- **The cost, in the paragraph that states the obligation.** `cdd-dev`, `cdd-plan`,
  `cdd-spec-writer`, `cdd-design`, `cdd-close` and `cdd-docs-review` each name it: among the
  engine's commands only the ones whose `CommandScope` is `dispatch` — `implement`, `review`,
  `fix` — occupy the in-flight record, so running one of them in the foreground is killed rather
  than slow, and the abort leaves an in-flight record that blocks the next dispatch; the read
  commands and the previews take no lock and write no record.
- **Read order.** Each of them states that the whole output is read once, before any other
  command touches that file, and that a query on the same file afterwards reads what is already
  there but may never be the first read — a filtered first read is how a round nobody ran passes
  for finished. The list of banned shell shapes leaves with it, since prose that enumerates
  proxies always misses one.
- **The ledger line, where a round is dispatched.** `cdd-dev` names the wave line and the branch
  line its own routing writes, `cdd-plan` and `cdd-spec-writer` name the document line; each
  says the row is read by its `end.cause` rather than by an exit code, and that the killed
  attempt books no row, so an absent row is a kill and not an argument against booking. The
  flows that dispatch no engine round take no ledger sentence, because they would be claiming a
  line they never write.
- **The close condition.** `cdd-dev`, `cdd-plan` and `cdd-spec-writer` each state the one
  instruction that carries it — the engine's `next:` line is the only instruction, read it,
  follow it literally, never derive the next state — and each states when its loop closes by
  naming the outcome every judgement earns: a review carrying a blocker gets one confirming
  review once its fix has landed; a warn-only round closes after its fix, that fix landing then
  passing the document on; a round that raised no finding closes as it stands, with no fix round;
  and a document edited in place during the loop makes the engine answer `doc-drift`, so that
  document is re-reviewed first. Two departures are out of bounds: stepping past the step
  `next:` named on the expectation that the loop is over, and running an extra round on the
  expectation that another review is owed. Each writes the condition under its own flow's
  subject.
- **Why write authority is split.** `cdd-dev` I2, `cdd-plan` I3 and `cdd-spec-writer`'s
  `**Write authority**` half each carry the mechanism in one sentence: an in-place edit moves
  the document's digest off the version the review recorded, so the engine answers `doc-drift`
  and hands the same face back. The consequence sentence keeps its single home in `cdd-design`
  I2 rather than being copied into the flows that point at it.

- **Where appended work attaches.** `cdd-plan` states the boundary as well: work that surfaces
  after the plan has been reviewed enters as new tasks, and every appended task's layer lands
  strictly later than the last recorded wave's layer. The object is the layer, not the identity of
  an edge's target — the wave rows a `cdd board` run renders are the layers of the dependency
  graph as it stands today, while the plan record keeps the wave keys of the day, so an appended
  task hung off an earlier layer re-wraps an already-closed wave into a fresh layer and the board
  shows work already built as current. A set appended in one pass may chain inside the appended
  group, and `DependsOn: none` belongs to the first wave alone. No mechanical rule rereads a
  closed wave's layer — a closed wave lies outside what such a rule reads at all, not merely
  beyond what it judges — so the discipline is a writing one, and it is the whole of what closes
  the case.

**Migration** — nothing to run: these are instruction bytes for the flow that reads them. The
recovery sentences that describe how to settle a half-finished working tree are untouched, and
the discipline holds no sweep of the record and the lock carrier: a dispatch is refused while
the in-flight holder is alive, and a record whose holder is gone is taken over by `--cutover`.
