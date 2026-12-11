---
"@oscaner-skills/cdd-engine": minor
---

The engine can now state its own version, and a program flag stops carrying a hand-written member list.

`cdd --version` (alias `-V`) prints the installed package's version — one line, no decoration — and exits 0. The value is read at run time from the package's own manifest, so no version literal lives in the source and no second copy can trail a release; a manifest that cannot be read fails with an error naming the path.

The help face's closing program-flags line now derives its members from the one declaration that holds them, so a program flag the CLI gains is named there without a second edit. `cdd --help` lists the version flag under Options beside the help flag, and the afterAll line reads `--dry-run, --help, --version`.
