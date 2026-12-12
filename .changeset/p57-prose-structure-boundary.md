---
"@oscaner-skills/kairos": minor
"@oscaner-skills/cdd-engine": minor
---

The engine no longer judges a document's prose shape. The two mechanical rules that read a sentence — a prose `path:line` coordinate and an arithmetic over live counts — are retired from the rule registry, together with the face map and the walkers that existed only for them. A coordinate is now a sight line the review procedure reads per document type, never an assertion a gate grades.

What replaces them is structure. An undeclared heading, and body prose before the first section, are refused by the new `declared-section` rule; the dependency chain reads every `DependsOn` value line through the plan grammar's own reader; the dependency cell's head and class words, the `Files` label vocabulary and the placeholder exemption move into the declaration surface, so no judging rule carries a literal vocabulary word of its own; and a `Files` label outside that vocabulary is now a `single-create` finding on `Files` instead of a line that silently claims nothing.

The consumer face of the engine loses four exports and one option: `Translator`, `LocalizedWord`, `RowSource` and `CanonicalDocument` retire with the whole-document translation path, and `DocumentsOptions#localeRows` retires with them. The skeleton has one language — headings, front-matter keys, table columns, cell vocabularies, placeholder shapes and `Files` labels are English — and the engine provides no locale detection or rendering path: a non-English spelling is a finding by design, not a gap in the tool.

The shipped skills state the same change where an author and a reviewer read it. The review procedure's four branch files carry the coordinate tier for their own document type — a plan allows a coordinate as a sight line, a spec avoids one and a docs-fix round repairs an occurrence, a charter and a record write none — while a missing symbol stays a blocker whatever the type, and a coordinate that has drifted carries one of two dispositions, split by whether the round is already changing that document. The two authoring skills keep their three claim-shape lines byte-identical and no longer name a retired rule id, and the plan's `Citations` clause states the tier instead of a gate that no longer exists.
