---
"@oscaner-skills/cdd-engine": minor
---

Disable the background-run tool family on dispatched children from the host row itself: the pi row declares `--exclude-tools` with the `bg_*` pattern (covering all observed `bg_*` tools, including `bg_delegate`), the claude row reuses the existing `env` column with `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1`, and the preview `child:` line derives from the same host row and invoke assembly so child `bash` / `read` stay enabled.
