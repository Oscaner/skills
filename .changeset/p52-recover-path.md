---
"@oscaner-skills/cdd-engine": minor
---

`--cutover` takes over any dead holder, a killed attempt is counted rather than booked, and the
dispatch refusal and the preview read one answer.

- **The takeover is wired, not rebuilt.** The gate's authorization threads through `occupy` to
  `InFlight`'s existing stale takeover, so a dispatch carrying `--cutover` over a record whose
  holder is gone clears the carrier through `Lock.discardCarrier()` and proceeds; without the
  flag the same record is still refused. The record whose holder is gone is one of the shapes
  the takeover already closed on — a dead pid, an unreadable record with its carrier still on
  disk, a carrier left with no record behind it — and every one of them is taken over now. What
  is threaded is the authorization, never the bare flag: `occupy` receives two named answers,
  `authorized` and `booksAbort`. `authorized` is liveness alone — this record is not a live
  holder — so a dead record naming another round is taken over as well; `booksAbort` is
  identity, so only a takeover of this round's own killed attempt increments
  `harnessAbortCount`.
- **The killed attempt is counted, not booked.** `Ledger#recordAbort` becomes the one writer of
  `harnessAbortCount`, called from the takeover path before the child starts; the killed attempt
  books no `waves` row, exactly like a refusal does — a round is booked when `occupy` returns
  `ran`, and a round killed by the harness returns nothing. The three shapes above are all
  taken over; only the one whose record names this round is counted, which is why a carrier
  swept with no record behind it counts nothing — no attempt was killed for the counter to book.
- **One answer per state.** The occupancy hold's refusal (`Cli#reportHeld`) prints the stale
  word instead of the identity sentence for a dead pid, and the preview's held block
  (`Preview#heldBlock`) stops printing a `lock:` row and a takeover hint for that state: the
  status rides the `in-flight:` row of `checked:` alone, once per preview output. Those are the
  two faces a dispatch and a preview reach, and both read the same `InFlight.inspect` answer;
  the structure leg prints through the same dead-holder sentence (`Cli#heldReportOf`), the
  stale word has one filler (`Words#inFlightStale`), and the lock layer gains no liveness read.
  A live holder keeps its identity sentence on every face. A record that is absent while its
  carrier still stands is a state of its own: the `checked:` row prints `carrier-only` instead
  of `free` — `free` is left for a tree no dispatch claims — so a preview over that tree without
  `--cutover` takes the held face and prints no `would record:` row, while the same preview
  carrying `--cutover` forecasts the sweep and the row the real dispatch does land; the real
  dispatch's refusal says the same thing with the flag it takes to clear the residue. That row
  states the fact alone; the step out of it — re-run with `--cutover` — is appended by the face
  that prints it, only while the request carried no flag, so a forecast or dispatch that already
  passed `--cutover` names the residue without reading the flag back to itself while a flagless
  run still names the way out. Where the line leg refuses that same request, the preview answers
  the line refusal first, the order the dispatch itself takes: the occupancy is never reached, so
  the carrier word's `--cutover` step would sweep nothing.
- **The retired promise leaves the source.** No comment in `run/gate/authority.ts` or
  `run/dispatch/` says a killed round is folded into the ledger any more, each deleted half is
  replaced by the shape that holds, and the `COUNTER_ZERO` note states the truth again now that
  one of the counters it names has a writer.
