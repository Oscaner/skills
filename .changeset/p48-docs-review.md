---
"@oscaner-skills/cdd-engine": minor
"@oscaner-skills/kairos": minor
---

The document reviews move from the engine's renderer to a shipped review procedure, and the CLI
loses its issue face.

- **`cdd-docs-review` takes the retired `cdd-report` seat.** The roster stays six — five
  orchestrators plus one document-review procedure, the count unmoved by the swap; `cdd-report` and
  its reference key are off the tree, and the reference set and the two repository issue forms carry
  the new name. The engine now ROUTES all four document target types (`plan` · `phase-spec` ·
  `single-spec` · `overall`) at `kairos:cdd-docs-review`, so a document review's child receives the
  procedure's prefix instead of carrying the criteria in the prompt alone; the `wave` and `branch`
  rows keep resolving the code-review skill, because a wave is judged by the code it changed. What the
  procedure JUDGES is the procedure's: the eleven lens questions (plan's three, spec's three, the
  charter's five) are stated in that skill and nowhere else, so the prompt never prints a second
  copy of a sentence the procedure owns.
- **`cdd issue` is gone.** The CLI is seven subcommands — `implement` · `review` · `fix` · `base`
  · `schema` · `board` · `init` — and `--help` answers so. The renderer, its stdin contract, the
  issue-type word table and the `issue-report` outcome are off the tree together; a script that
  still calls the retired verb gets the ordinary unknown-command refusal. Nothing else about the
  dispatch, schema, board or init faces changes.
- **The published engine package ships one template fewer.** `templates/report/issue-body.json`
  no longer travels with `@oscaner-skills/cdd-engine` — the package's shipped files are its build
  output alone — because rendering an issue body was the engine's job only while the engine owned
  that skill. The template itself still exists in this repository's root and still generates the
  two issue forms; a consumer who imported the engine's copy loses it with no replacement, since
  the file is repository automation, not part of the CLI's contract.
- **A document review's criteria list is a reference table, not a question list.** Where the
  numbered list under `**Criteria — <type>:**` used to print each lens row's question sentence for
  every target type, it now prints `1. <id> (<lens>)` on the four document faces and leaves the
  sentence to the procedure. The `wave` and `branch` prompts are unchanged — they still print the
  question beside its number — and the row ids, the lens labels and the `lens` word a finding
  carries are the same enum either way, so a finding graded before this release keeps its lens.
- **The architecture diagram counts seven commands.** Both language sources of
  `docs/diagrams/src/architecture.*.json` tag the engine card `7 commands` / `7 条命令` and name
  the enumeration in the same order the CLI prints it, so the diagram no longer shows an `issue`
  face the binary does not have.
