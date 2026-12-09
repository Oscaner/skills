// packages/kairos/tests/review-loop-clean-tree.test.ts — the clean-tree obligation, one arm per
// loop chain: every loop-family SKILL.md review-fix loop wording carries the obligation — ensure
// the working tree is clean before entering review. The obligation rides the intro's Round-rhythm
// sentence exactly once per skill (the node-template duplication is retired), so the assertion
// counts the phrase across the whole skill file — present AND single-sourced. The mechanism is
// enforced by the engine's entry gate (dirty → BLOCKED); the skills only state the obligation and
// must not re-implement it.
//
// The carrier set is DERIVED from the skill-anatomy roster's `family` field — the one home of
// "who is loop family" — never a hand-written member list: a typed table here would have to be
// edited on the next family change, and until that edit it would silently disagree with the
// roster. The source-shape arm at the bottom pins the derivation itself, because a runtime value
// cannot tell a derived set from a hand-written one that happens to agree with it today.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { SKILL_ANATOMY } from "../../cdd-engine/src/docs/identity/skill-anatomy.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_ROOT = path.resolve(HERE, "..", "skills");

// The loop-family carriers — derived from the roster's own `family` field, so adding or retiring a
// loop-family skill needs no edit on this side.
const CARRIERS = Object.entries(SKILL_ANATOMY.skills.registry)
  .filter(([, row]) => row.family === "loop")
  .map(([name]) => name);

const CLEAN_TREE_PHRASE = /ensure the working tree is clean before entering review/i;

for (const name of CARRIERS) {
  test(`${name}/SKILL.md review-fix loop wording: clean tree before entering review`, () => {
    const skill = readFileSync(path.join(SKILLS_ROOT, name, "SKILL.md"), "utf8");
    const occurrences = skill.split(CLEAN_TREE_PHRASE).length - 1;
    expect(
      occurrences,
      `${name}/SKILL.md must carry the clean-tree obligation exactly once (the intro Round-rhythm single source — present AND single-sourced, node-template duplication retired)`,
    ).toBe(1);
  });
}

/** The suites that read the loop family — this file's per-file value arm and the wording arm
 *  beside it. Both must derive the set, so both are pinned to their own source shape. */
const CARRIER_BINDINGS = ["review-loop-clean-tree.test.ts", "status-routing-convergence.test.ts"];

/** One suite's `CARRIERS` initializer — from the statement's first character to its terminating
 *  semicolon. The window is the statement, not a line: the formatter wraps the binding at the
 *  line width, and a line-based window would read half a derivation as a whole one. */
const carrierBindingOf = (file: string): string => {
  const src = readFileSync(path.join(HERE, file), "utf8");
  const start = src.indexOf("const CARRIERS =");
  expect(start, `${file} declares no CARRIERS binding`).toBeGreaterThanOrEqual(0);
  const end = src.indexOf(";", start);
  return src.slice(start, end === -1 ? src.length : end + 1);
};

test("the loop-family carrier set is derived from the roster, never a typed member list", () => {
  for (const file of CARRIER_BINDINGS) {
    const binding = carrierBindingOf(file);
    expect(binding, `${file}'s CARRIERS must read the skill-anatomy roster`).toMatch(
      /SKILL_ANATOMY/,
    );
    expect(
      binding,
      `${file}'s CARRIERS must select the family with a \`family === "loop"\` predicate`,
    ).toMatch(/family === "loop"/);
    expect(
      binding,
      `${file}'s CARRIERS spells a member name as a string literal — the set is derived, and a name typed here is the hand-written table coming back`,
    ).not.toMatch(/["'`]cdd-/);
  }
});
