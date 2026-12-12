---
"@oscaner-skills/cdd-engine": minor
---

`cdd --version` now tells a reader when a newer version of the engine has been published. After the version line, one line on stderr names the published version beside the installed one: the hint is a reader's line, never a machine's, so the bytes on stdout, the exit code and every other invocation stay exactly as they were.

The check is bounded and silent. It runs only when stderr is a terminal, it never delays the printed version and never changes the exit code whatever it finds — a hung or refused connection, a response that is not a success, a body that carries no usable version, and a version that is not a plain three-segment number all print nothing. Set `CDD_NO_UPDATE_CHECK=1` to switch the check off entirely.
