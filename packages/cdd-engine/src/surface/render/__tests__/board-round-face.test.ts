// packages/cdd-engine/src/surface/render/__tests__/board-round-face.test.ts
// The round-state row's byte pins — `round: committed without a report`, one row the capsule
// prints and nothing else does.
//
// Four facts, one group each:
//
//   · the LITERAL — the row's bytes come from one exported declaration, so a pin can name the
//     value the renderer prints instead of typing a second copy of the sentence;
//   · the POSITION — the last row before the route rows: the summary row and the document's
//     growth row both stand above it, and they stand above it even when neither is printed
//     (the row then follows the status line);
//   · the ABSENCE — a round that did not answer the fact omits the row whole. It is a missing
//     row, never an empty one: no `round:` prefix with no value behind it;
//   · the FACE IT IS NOT — the row is no capsule emit-key (the status line keeps its
//     `status · handoff` pair) and no `checked:` row (the declaration face stays what it was:
//     the gates that ran and the rules declared, printed before the dispatch).
//
// Every fixture value is built here from the declared shapes the renderer reads, so this file
// measures the renderer and never a repository document.

import { describe, expect, it } from "vitest";
import type { RepoPath } from "../../../env/paths/root.ts";
import { Clock } from "../../../env/process/clock.ts";
import type { NextHop } from "../../../run/advance/next.ts";
import type { CheckedRow } from "../../../run/gate/preflight.ts";
import { Words } from "../../words/words.ts";
import { Capsule } from "../capsule.ts";
import { RouteRenderer } from "../route.ts";

/** The pinned clock — every rendered instant is the injected clock's. */
const CLOCK = new Clock(() => 1_700_000_000_000);

/** The one word table under test. */
const words = new Words({ clock: CLOCK });

/** The round-state row's bytes, resolved through the injected catalog port. */
const COMMITTED_WITHOUT_REPORT = words.translate("surface.render.capsule.committedWithoutReport");

/** The one route face under test. */
const route = new RouteRenderer(words);

/** One round's capsule. */
const capsule = new Capsule(words, route);

/** A path on the repo-relative basis (the brand is real: a bare string never reaches a face). */
const rel = (value: string): RepoPath => value as unknown as RepoPath;

/** One fix hop over a document — the route rows the round's own line renders. */
const FIX_HOP: NextHop = {
  face: "phase-spec",
  target: { type: "phase-spec", id: "docs/spec.md" },
  hop: "fix",
  to: null,
  reason: "pending-fix",
  route: { kind: "fix", reviews: rel(".kairos/cdd/p9/spec-review-1.c1.json") },
};

/** The round's own cells, as the report face moves them in. */
const HANDOFF = ".kairos/cdd/p9/spec-fix-1.json";

describe("the round-state row", () => {
  it("prints one literal, declared once", () => {
    const rows = capsule.emit({
      status: "APPROVED",
      handoff: HANDOFF,
      committedWithoutReport: true,
      hop: FIX_HOP,
    });
    expect(rows).toContain(COMMITTED_WITHOUT_REPORT);
    // The literal is the whole row — no count, no coordinate, no second composed value.
    expect(rows.filter((row) => row.startsWith("round: "))).toEqual([COMMITTED_WITHOUT_REPORT]);
  });

  it("stands last before the route rows — under the summary and the growth row", () => {
    const rows = capsule.emit({
      status: "APPROVED",
      handoff: HANDOFF,
      summary: words.dispositionsSummary(3, 0),
      doc: { added: 0, removed: 0 },
      committedWithoutReport: true,
      hop: FIX_HOP,
    });
    expect(rows[0]).toBe(`status: APPROVED · handoff: ${HANDOFF}`);
    expect(rows[1]).toBe("fixed 3 · rejected 0");
    expect(rows[2]).toBe("doc: +0/−0");
    expect(rows[3]).toBe(COMMITTED_WITHOUT_REPORT);
    expect(rows[4]).toMatch(/^next: /);
    expect(rows[5]).toMatch(/^reason: /);
  });

  it("follows the status line when neither row above it is printed", () => {
    // The position is declared, not inherited from a neighbour's presence: a wave face prints
    // no growth row, and the route rows still come after the round row.
    const rows = capsule.emit({
      status: "APPROVED",
      handoff: HANDOFF,
      committedWithoutReport: true,
      hop: FIX_HOP,
    });
    expect(rows[1]).toBe(COMMITTED_WITHOUT_REPORT);
    expect(rows[2]).toMatch(/^next: /);
  });

  it("omits the row whole on a round that did not answer the fact", () => {
    const rows = capsule.emit({
      status: "APPROVED",
      handoff: HANDOFF,
      summary: words.dispositionsSummary(3, 0),
      doc: { added: 4, removed: 1 },
      hop: FIX_HOP,
    });
    expect(rows.some((row) => row.includes("round:"))).toBe(false);
    expect(rows).toHaveLength(5);
  });

  it("keeps it out of the capsule key pair and out of the `checked:` face", () => {
    // The row is a round's fact, not a contract row: the status line still carries exactly the
    // two declared keys, and the checked block — the gates that ran and the rules declared —
    // prints no part of it.
    const rows = capsule.emit({
      status: "APPROVED",
      handoff: HANDOFF,
      committedWithoutReport: true,
      hop: FIX_HOP,
    });
    expect(words.capsuleKeys("APPROVED", false)).toEqual(["status", "handoff"]);
    expect(rows[0]?.split(words.capsuleSeparator())).toHaveLength(2);
    const checked: readonly CheckedRow[] = [{ row: "tree-clean", reading: { kind: "ran" } }];
    const block = route.checkedBlock(checked).join("\n");
    expect(block).not.toContain("round:");
    expect(block).not.toContain(COMMITTED_WITHOUT_REPORT);
  });

  it("prints the row beside the failure face's own cells without absorbing them", () => {
    // The two are different facts: a round can carry both, and neither replaces the other —
    // the failure pair stays on the `reason:` row the route renderer owns.
    const rows = capsule.emit({
      status: "BLOCKED",
      handoff: HANDOFF,
      stop: { cause: "child-exit", note: "the child exited 1" },
      committedWithoutReport: true,
      hop: null,
    });
    expect(rows[0]).toBe("status: BLOCKED");
    expect(rows[1]).toBe(COMMITTED_WITHOUT_REPORT);
    expect(rows[2]).toMatch(/^reason: /);
  });

  it("reads the word table's own separator, so a second spelling of the pair stays visible", () => {
    // The declared literal is a row of its own, never a cell of the status line: it carries no
    // part of the status/handoff pair, and the pair carries no part of it.
    expect(COMMITTED_WITHOUT_REPORT.startsWith("round: ")).toBe(true);
    expect(COMMITTED_WITHOUT_REPORT).not.toContain(words.capsuleSeparator());
    expect(words.capsuleAbsentCarrier()).not.toBe(COMMITTED_WITHOUT_REPORT);
  });
});
