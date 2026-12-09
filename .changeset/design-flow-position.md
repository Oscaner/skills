---
"@oscaner-skills/kairos": minor
---

`cdd-design` now judges the kind of request it was handed, and refuses a request that is not a design request instead of treating it as an unowned change. `explore-context` reports four named facts — request kind · ledger source · ownership candidate · next node — and when the kind is not `design` the ownership judgment does not run at all. `mode?` gains a third labelled out-edge into a blocking terminal, `BLOCKED: not-a-design-request`, and that one name is used at every site the flow names it: the kind the exploration reports, the out-edge label, the terminal, the branch word of `mode?`'s exit, and the new `Failure Modes` row that carries the refusal's reason and recovery action. `I1` is rewritten as a product-form invariant — before the writer takes over, this flow's only artefact is a verdict — and a `Position discipline` line defines the flow's position as the last node whose verdict was reported, so a node passed without reporting its verdict is re-entered.

Migration — two moves, both landed in this release:

- **A request whose product is a tree change now ends the flow.** `cdd-design` names the request kind, hands the request back to the implementation lanes or the user, and stops. A session that would previously have received a charter or a spec for such a request now receives a refusal; route the request to the lanes that own tree changes instead of re-running the design flow on it.
- **The review-rhythm sentences left the preamble** — `one review pass per dispatch`, `a fix round re-enters the review while the route is not done`, `ensure the working tree is clean before entering review`, and `the orchestrator writes no tree during dispatch`. They described a window this flow's own session never enters, and the tree-write ban is now `I1`'s own words. A project that copied those sentences into its own instructions can keep them where the review loop actually lives; nothing reads them from this flow any more.
