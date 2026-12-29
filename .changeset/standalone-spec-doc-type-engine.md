---
"@oscaner-skills/cdd-engine": minor
---

The document type `single-spec` is renamed to `standalone-spec`. The new spelling is the only one the value domain accepts: `--type` and `cdd schema get` take `standalone-spec`, generated skeletons and the `doc-type:` schema pattern emit `standalone-spec`, and the `doc-type: single-spec` frontmatter value is rejected by name with a message pointing to `standalone-spec`. The CLI's other document type tokens, the `--spec` flag and the command spellings are unchanged.
