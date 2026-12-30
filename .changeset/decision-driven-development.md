---
"@oscaner-skills/cdd-engine": major
"@oscaner-skills/kairos": major
---

Retire charter and phase-spec, make the decision record a frozen first-class document type, freeze a landed decision by its whole-file digest in `.kairos/decisions.json`, and require `driven-by` on every spec.

Methodology: the document vocabulary collapses into decision → spec → plan, a landed decision is immutable, and every spec names the decisions that drive it — a change to the CDD methodology contract itself.
