---
"@oscaner-skills/cdd-engine": minor
---

`cdd --version` answers the installed engine's version: one line on the standard stream, exit 0. `cdd --help` answers the whole help block, and so does a bare `cdd help`. Both questions are about the CLI itself rather than about the tree it is run in, so both answer before any command runs and answer anywhere, including a directory that is not a repository; previously either one failed there. A version flag behind a command (`cdd review --version`) answers the version without running that command, and a version flag after the `--` operand separator stays an operand, handed to the command that owns it.

The one route whose exit code did change is the bare one: an argument list naming no command answers that same help block, on the diagnostic stream, with exit 2 — unchanged inside a repository, and now 2 rather than 1 outside one, where the missing working tree used to fail first. A bare invocation says nothing about what to do, wherever it runs.

The help block also names the flags accepted at any position from the command declaration rather than from a hand-written list, so `--version` and `--help` appear in it as the declaration spells them.
