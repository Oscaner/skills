// packages/cdd-engine/src/surface/__tests__/blocked-gates.test.ts
// The `CDD_BLOCKED` channel's row set — judged as an EQUATION, not against a hand-typed list.
//
// The channel used to be one more typed copy of rows the gate already declares: the phase's
// new station was appended to it by hand, and no arm read it. The equality below recomputes
// the expected set from the gate's own closed row set (`PRE_FLIGHT_GATE_NAMES`) minus the two
// rows that keep their own `cdd <verb>:` face and minus the DECLARE-ONLY row that prints no
// anchor at all (`plan-freeze` refuses at the round's output check, never at the door), so it
// goes red in both directions — a station the gate gains without the channel following (left
// side longer than the constant), and a row moved out of the exception list (the constant
// carrying a row the equation does not).

import { describe, expect, it } from "vitest";
import { PLAN_FREEZE_ROW, PRE_FLIGHT_GATE_NAMES } from "../../run/gate/preflight.ts";
import { CDD_BLOCKED_GATES } from "../index.ts";

describe("the CDD_BLOCKED channel's row set is derived from the gate's closed set", () => {
  it("equals the gate's row set minus the two own-face rows and the declare-only row", () => {
    const expected = PRE_FLIGHT_GATE_NAMES.filter(
      (row) => row !== "graph" && row !== "plan-ledger" && row !== PLAN_FREEZE_ROW,
    );
    expect(CDD_BLOCKED_GATES).toEqual(expected);
  });

  it("names plan-freeze nowhere — the declare-only row prints no pre-dispatch anchor", () => {
    // The shipped roster lists the rows that CARRY the anchor. `plan-freeze` declares only
    // (its refusal is the round's output check, under `contract-violation`), so it joins
    // neither the channel nor the shipped sentence that spells it out.
    expect(CDD_BLOCKED_GATES).not.toContain(PLAN_FREEZE_ROW);
  });
});
