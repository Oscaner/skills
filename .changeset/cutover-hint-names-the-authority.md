---
"@oscaner-skills/cdd-engine": minor
---

The in-flight recovery hint prescribes the flag, not the command that died. A dead holder's record is taken over by whatever dispatch comes next — the authority rests on liveness alone, and identity decides only whether the takeover counts as an abort — so "re-run the same command with `--cutover`" read as a condition the engine does not impose. The hint now reads `re-run with --cutover to take the in-flight record over`, in both the gone-process and the gone-target forms.
