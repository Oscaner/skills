---
"@oscaner-skills/kairos": minor
"@oscaner-skills/cdd-engine": minor
---

Record each dispatched round's prompt bytes under `.kairos/cdd/<slug>/prompts/<stem>.md` (same-stem collisions land at `<stem>.<n>.md`), and append each host's session-suppression flag to dispatch commands (`--no-session-persistence` on claude, `--no-session` on pi).
