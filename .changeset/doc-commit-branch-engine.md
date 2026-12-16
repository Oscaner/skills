---
"@oscaner-skills/cdd-engine": minor
---

The `cl:atomic-commit` clause is now conditional on the document root's index membership: a tracked root commits this round's changed paths including new files together as one commit; an untracked root keeps document edits on disk as the fact while code, tests and metadata still commit. `$version` moves to 39 and the band contract seal is re-anchored.
