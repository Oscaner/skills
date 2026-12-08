---
"@oscaner-skills/kairos": minor
---

rename the `cdd-docs-review` charter branch to `charter.md` — the branch file set follows the engine's document types, and the branch serves the target type `charter`. The plugin's own references are renamed with it: the three branch files that read the parent charter now name the round-context cell `INPUT_CHARTER`, and the plugin README's installation table states the upgrade rule.

Migration — the same two moves the engine's changeset names, from the plugin's side:

- **The branch file** is `branches/charter.md`; an installed copy still carrying `branches/overall.md` is a stale file the procedure no longer selects, so reinstall or delete it.
- **The round-context cell** the branch files read is `INPUT_CHARTER`. Upgrade `@oscaner-skills/cdd-engine` in the same batch — an older engine writes the retired token, and a round handed a cell its procedure does not name guesses from context instead of failing.
