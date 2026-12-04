---
"@oscaner-skills/cdd-engine": minor
---

`--recover` reaches the lock carrier, a killed attempt is counted rather than booked, and the
dispatch refusal and the preview read one answer.

- **The takeover is wired, not rebuilt.** The gate's authorization threads through `occupy` to
  `InFlight`'s existing stale takeover, so a dispatch carrying `--recover` over a dead record
  with a lock carrier clears the carrier through `Lock.discardCarrier()` and proceeds; without
  the flag the same record is still refused. What is threaded is the authorization's
  own leg ① — the gate's answer that this record is stale and reopen was requested — never the
  bare flag, so a stale record naming another round is not swept by a dispatch that has no
  claim on it.
- **The killed attempt is counted, not booked.** `Ledger#recordAbort` becomes the one writer of
  `harnessAbortCount`, called from the takeover path before the child starts; the killed attempt
  books no `waves` row, exactly like a refusal does — a round is booked when `occupy` returns
  `ran`, and a round killed by the harness returns nothing. A takeover that sweeps a residue and
  finds no record counts nothing, because nothing was taken over.
- **One answer per state.** The occupancy hold's refusal (`Cli#reportHeld`) prints the stale
  word instead of the identity sentence for a dead pid, and the preview's held block
  (`Preview#heldBlock`) stops printing a `lock:` row and a takeover hint for that state: the
  status rides the `in-flight:` row of `checked:` alone, once per preview output. Those are the
  two faces a dispatch and a preview reach, and both read the same `InFlight.inspect` answer;
  the structure leg prints through the same dead-holder sentence (`Cli#heldReportOf`), the
  stale word has one filler (`Words#inFlightStale`), and the lock layer gains no liveness read.
  A live holder keeps its identity sentence on every face.
- **The retired promise leaves the source.** No comment in `run/gate/authority.ts` or
  `run/dispatch/` says a killed round is folded into the ledger any more, each deleted half is
  replaced by the shape that holds, and the `COUNTER_ZERO` note states the truth again now that
  one of the counters it names has a writer.
