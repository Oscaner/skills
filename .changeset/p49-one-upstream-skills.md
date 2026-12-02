---
"@oscaner-skills/kairos": minor
---

kairos references one upstream instead of two, and each flow owns the writing it used to import.

- **Three upstream writing-style imports leave the flows.** `cdd-design`'s
  `run-cdd-design-session`, `cdd-spec-writer`'s `run-writing-spec-session` and `cdd-plan`'s
  `run-cdd-plan-session` are deleted, each flow now single-rooted at the node that produces what
  its next node reads (`explore-context` · `author-spec` · `backfill-design`); the three
  `BLOCKED: upstream plugin missing` terminals and their Failure Modes rows go with them.
- **The two writers' `self-review` node is renamed `run-cdd-docs-review-session`** and imports
  the `cdd-docs-review` procedure: one shape with a new owner, the five variant checks and the
  mechanical tail kept as that variant's supplement.
- **`cdd-close` owns its Git finish menu.** The import of the upstream finish flow leaves; the
  skill carries its own four options — merge · PR · keep · discard — behind the unchanged strict
  typed-discard gate, I2 shrinks to the commit convention and no attribution, and a PR whose body
  reference is missing has one home for what it reports.
- **The four `description:` lines no longer name an upstream.** Each states what the skill itself
  does, so no session starts from a pointer to a plugin that is no longer installed.
- **The install contract is one upstream.** `packages/kairos/README.md` and its Chinese mirror
  state one upstream package, drop the superpowers install row, point at the first two rows as
  the install contract and call the flag's base the core two. Nothing to uninstall on a tree that
  already carries superpowers.
- **`cdd-docs-review` points at the obligation ids `SELF_REVIEW_OBLIGATIONS` holds** — its old
  "eight" readouts move in the same pass (`description:` · **Dispatch round** ·
  **Author-side self-check** · the obligation block's head · invariant I1), and the pointer
  list grows with `alternatives-before-design` · `facets-before-filling` ·
  `count-is-not-identity` · `one-todo-per-sentence`;
  the three-face judgment, the failure catalogue, the eleven questions and the three negative
  rules are byte-unchanged.
- **`cdd-dev` names the whole refusal channel.** The `CDD_BLOCKED_GATES` roster that
  instruction spells out one row at a time gains `skill-ref`, so the pre-dispatch refusal
  face a dispatcher reads about is the set the engine actually carries.
- **`cdd-dev` gains an invariant: a user-raised requirement lands in the documents before the
  tree.** A change the user asks for mid-phase — or after the phase has closed — goes into the
  spec's design face and into the plan first, and the tree moves only through the wave a
  `next:`-derived dispatch produces. A commit that changes shipped surface ahead of those two
  documents breaks the discipline: that change has no wave to judge it, and a change no round
  judged is indistinguishable from one nobody wrote.
