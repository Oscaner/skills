---
"@oscaner-skills/kairos": minor
---

The plan review's `write-surface sweep` now follows a shape change to its callers: a request
or response shape, a function signature or a field set that changes carries the production call
sites and the existing tests it will red, counted both ways. A plan that asserts "the tests still
pass" without naming them has not looked — the callers are what makes the change costly.
