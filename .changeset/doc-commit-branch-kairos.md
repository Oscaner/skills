---
"@oscaner-skills/kairos": minor
---

The document-commit flow now branches on whether the document root is tracked in git: `cdd-spec-writer`, `cdd-plan` and `cdd-close` carry a `doc-tracked?` decision node, the commit nodes (`commit-spec` · `commit-plan` · `commit-closeout`) are reachable only on the tracked arm, and an untracked document root lands document edits on disk as the fact. Invariants, discipline rules and failure rows state both arms.
