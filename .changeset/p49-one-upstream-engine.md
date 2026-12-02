---
"@oscaner-skills/cdd-engine": minor
---

`cdd init` installs one upstream instead of two, and every reference key the engine dispatches
is now resolved before the round starts.

- **The install roster loses its superpowers row.** `env/provision/plugins.ts#PLUGINS` no longer
  carries the `superpowers` entry, so `cdd init` installs `kairos` and `mattpocock-skills` and
  prints one step fewer; the step count is derived from the roster, never declared. **Migration:**
  an already-installed superpowers needs no action — the row's absence removes it from future
  installs and updates, and nothing reads the package at runtime.
- **`REF_KEYS` loses the superpowers family.** `superpowers:brainstorming` ·
  `superpowers:writing-plans` · `superpowers:finishing-a-development-branch` leave, and
  `mattpocock-skills:pr` joins the remaining mattpocock keys; every `kairos:` key is
  unchanged.
- **A new pre-dispatch station, `skill-ref`.** `run/gate/preflight.ts#PreFlightGateName` gains the
  value beside `no-host` · `carrier` · `dispatch-input` · `artifact`. Every dispatched key is
  resolved against the install roster through `PluginRoster`, which owns the one reading of
  "which row owns this reference": a key that resolves to no row prints `refused: skill-ref` and
  the dispatch does not happen. Prose that counted the stations now enumerates them instead.
- **`Presence` gains a fourth value, `recommended`.** A `recommended` section is projected into
  the skeleton of the phase-spec, single-spec and overall families as a heading plus one `:::fill`
  line — `## Rejected approaches` is the first such section — and the presence invariant does not
  judge it filled. The plan family does not carry it.
- **`SELF_REVIEW_OBLIGATIONS` grows from eight rows to twelve.** `alternatives-before-design` ·
  `facets-before-filling` · `count-is-not-identity` · `one-todo-per-sentence` join the shared
  registry, each an imperative sentence plus at most one consequence and no checker.
