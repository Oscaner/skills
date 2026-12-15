// packages/kairos/tests/cdd-plan-spec.test.ts — content contract for the cdd-plan
// skill's node-level duties.
//
// ① The plan-header `slug:` convention (P15 identity flip): the `author-plan` node
// must mandate the plan-document header to carry a `slug:` front-matter key
// inherited from the approved spec it plans — the identity key the engine indexes
// documents by (the bullet-header convention and the later `spec:` path key both
// retired). That key is real machinery, not prose:
//   - spec and plan resolve as one run (the engine keys the workspace
//     `.kairos/cdd/<slug>/` and the board entry on the declared `slug:`);
//   - the plan declares no attribution key of its own — a program attribution
//     resolves through `progress.json#plan` → the plan's `slug:` → the spec of
//     that slug → the spec's `program:` → the charter, with `progress.json#plan`
//     as the chain's first hop. The SKILL states the first hop as "the workspace
//     plan record" (orchestrating skills speak the record, never the ledger file
//     name).
//
// ② The frozen-block discipline (P30 §2.7, re-anchored on the two dispositions, and again on
// the family discipline that now owns them): a finding on an already-frozen task block is
// answered by one of exactly two dispositions (a difference section appended to the phase
// record, or the work carried as a new task), never by editing the block. The duty used to ride
// the `NEXT-LOOP` node's own prose and is now stated once, in `### Frozen block`; the pin follows
// the duty onto that block, and reads its SCOPE — `Applies to` naming `NEXT-LOOP`, the skill's
// only fix-dispatch node — so a discipline that described the block but narrowed itself away
// from the fix hop cannot pass. The pointer half is pinned too: the node names the discipline it
// answers to, which is what keeps one rule from drifting back into two statements.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.resolve(HERE, "../skills/cdd-plan/SKILL.md");

const authorPlanNode = (text: string) => {
  // The `author-plan` node block — from its H3 heading to the next H3 heading.
  const start = text.indexOf("### `author-plan`");
  const end = text.indexOf("\n### ", start === -1 ? 0 : start + 1);
  return { start, end, body: text.slice(start, end) };
};

/** One node's segment — from its own H3 heading to the next H3 heading, or to the
 *  next H2 section when the node is the section's last (the whole file would let a
 *  sibling node's or a table's wording satisfy a pin this node must carry itself). */
const nodeText = (text: string, name: string): string => {
  const start = text.indexOf(`### \`${name}\``);
  if (start === -1) return "";
  const bounds = ["\n### ", "\n## "]
    .map((marker) => text.indexOf(marker, start + 1))
    .filter((index) => index !== -1);
  const end = bounds.length === 0 ? text.length : Math.min(...bounds);
  return text.slice(start, end);
};

/** One `### ` block of `## Disciplines` — from its own heading to the next `### ` or `## `
 *  heading, or to the end of the file. The frozen-block duty lives in a discipline now, so the
 *  pin slices THAT block: a whole-file substring would let any node's prose satisfy it. */
const disciplineBlock = (text: string, title: string): string => {
  const start = text.indexOf(`### ${title}`);
  if (start === -1) return "";
  const bounds = ["\n### ", "\n## "]
    .map((marker) => text.indexOf(marker, start + 1))
    .filter((index) => index !== -1);
  const end = bounds.length === 0 ? text.length : Math.min(...bounds);
  return text.slice(start, end);
};

/** The frozen-block discipline's two dispositions (spec §5.2) — a difference section in the
 *  phase record, or the work carried as a new task. The third disposition, rewriting the
 *  block to match what was built, is the one the spec excludes. */
const FROZEN_BLOCK_DISPOSITIONS = [
  "append a difference section to the phase record",
  "carry the work as a new task",
] as const;

/** The no-charter reader's landing point. The discipline names two routes by program shape,
 *  and only one of them has a checked relation behind it: a charter program's `Record` cell
 *  names a file that must exist, while a program with no charter has nothing but these bytes.
 *  So the route is pinned with the place it arrives at — a path, and the header obligation that
 *  makes the record the reader's pointer target — because a route with no address is a rule its
 *  reader cannot execute. */
const FROZEN_NO_CHARTER_ROUTE = [
  "docs/kairos/records/<slug>.md",
  "the only sources it is read against",
] as const;

/** The retired framing — amending the document to the delivered split, and the fix-dispatch
 *  ban that belonged to it. Pinned at zero over the whole file: a fix hop that kept either
 *  would state a second, contradictory disposition beside these two. */
const RETIRED_FRAMING = [
  "align with the delivered split",
  "never dispatch a fix for a finding",
] as const;

test("author-plan node mandates the plan-header `slug:` identity key convention", () => {
  const { start, body } = authorPlanNode(readFileSync(SKILL, "utf8"));
  expect(start !== -1, `author-plan node missing: ${SKILL}`).toBeTruthy();
  expect(body, "author-plan Do must require the `slug:` front-matter key").toMatch(/`slug:`/);
  expect(body, "the slug must be inherited from the approved spec").toMatch(
    /inherited from the approved spec/,
  );
  expect(body, "the plan must not declare an attribution key of its own").toMatch(
    /no attribution key of its own/,
  );
  expect(body, "the attribution chain must resolve through the same-slug spec `program:`").toMatch(
    /`program:`/,
  );
  expect(body, "convention must state the plan record as its program chain's first hop").toMatch(
    /plan record.*first hop/,
  );
  expect(body, "retired `spec:` header key must not survive in author-plan").not.toMatch(/`spec:`/);
  expect(body, "retired attribution keys must not survive in author-plan").not.toMatch(
    /`parent-program:`|`parent-version:`/,
  );
  expect(body, "retired bullet-header convention must not survive in author-plan").not.toMatch(
    /\*\*Spec:\*\*/,
  );
  expect(body, "deleted resolve-destination node name must not survive in author-plan").not.toMatch(
    /resolve-destination/,
  );
});

test("the frozen-block discipline owns the two dispositions and applies to the fix hop", () => {
  const skill = readFileSync(SKILL, "utf8");
  const block = disciplineBlock(skill, "Frozen block");
  expect(block.length, "the `### Frozen block` discipline is missing").toBeGreaterThan(0);
  // The SCOPE is the half the node slice used to carry: the duty belongs to the fix-dispatch
  // hop, so a discipline that mentioned the block but left `NEXT-LOOP` out of `Applies to`
  // would leave that hop unowned, and the plan's authoring node names it too.
  expect(block, "the discipline does not apply to the fix hop").toContain("`NEXT-LOOP`");
  expect(block, "the discipline does not apply to the plan's authoring node").toContain(
    "`author-plan`",
  );
  for (const disposition of FROZEN_BLOCK_DISPOSITIONS) expect(block).toContain(disposition);
  // The duty names the finding it disposes of, which is what keeps the enumeration anchored:
  // a block that listed two dispositions without saying which finding they answer describes a
  // rule nobody can apply.
  expect(block, "the discipline does not name the finding its dispositions answer").toContain(
    "A finding that lands on a frozen block",
  );
  expect(block, "the discipline still disposes of a finding as an edit to the block").not.toContain(
    "amend the document",
  );
  for (const route of FROZEN_NO_CHARTER_ROUTE) {
    expect(block, `the no-charter route names no landing point: ${route}`).toContain(route);
  }
  // One home: the node that used to restate the duty points at it instead.
  const node = nodeText(skill, "NEXT-LOOP");
  expect(node, "the fix hop lost its pointer to the frozen-block discipline").toContain(
    "`Frozen block`",
  );
  for (const retired of RETIRED_FRAMING) {
    expect(skill, `the retired framing survived: ${retired}`).not.toContain(retired);
  }
});
