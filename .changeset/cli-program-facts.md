---
"@oscaner-skills/cdd-engine": minor
---

`cdd --version` answers the installed engine's version on the standard stream, one line, exit 0 — and so does `cdd --help`, alongside a bare `cdd help`. Both questions are about the CLI itself rather than about the tree it is run in, so both answer before any command runs and answer anywhere, including a directory that is not a repository; previously either one failed there. A version flag behind a command (`cdd review --version`) answers the version without running that command, and a version flag after the `--` operand separator stays an operand, handed to the command that owns it. Nothing else about an invocation changes: an argument list naming no command still prints the help block, still on the diagnostic stream and still exit 2.

The help block also names the flags accepted at any position from the command declaration rather than from a hand-written list, so `--version` and `--help` appear in it as the declaration spells them.
