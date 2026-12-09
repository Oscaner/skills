---
"@oscaner-skills/kairos": minor
---

ship `cdd-docs-fix`, the document face's repair procedure — the seventh member of the `cdd-*` family and the one home both a round with a document to repair and the orchestrator's hand read when a round's capability leaves the document face read-only. The procedure verifies each carried finding before editing, applies it to the judged document as the class it names rather than the instance it cites, sweeps every place that pointed at what changed, and records one disposition per finding. It is a one-pass procedure with no self-loop. With it the plugin's prose stops counting its own members: the family is described by what it does and enumerated by name, and no sentence carries a skill count. Four other prose faces moved in the same batch, and each takes effect on upgrade with nothing for a consumer to do: `cdd-dev`'s `NEXT-LOOP` pointer hands a document row to this procedure instead of landing it at the hub, `cdd-plan` and `cdd-spec-writer` carry the same `One fact, one statement` sentence, and `cdd-docs-review` now requires a finding to name its class rather than one instance.

Migration — two moves, both landed in this release:

- **The roster gained a member.** `cdd-docs-fix` registers as a utility of the one-pass family, beside its review-side sibling `cdd-docs-review`, and the plugin README's skill table gains its row. Reinstall the plugin to pick the new skill directory up; an installed copy that predates it resolves `kairos:cdd-docs-fix` to nothing.
- **Upgrade `@oscaner-skills/cdd-engine` in the same batch.** The engine's `docs-fix` band names `kairos:cdd-docs-fix` as the round's repair procedure, so the new skill and the band that points at it ship together — an older engine points nowhere, and a newer engine beside an older plugin hands its rounds a pointer they cannot follow without failing loudly.
