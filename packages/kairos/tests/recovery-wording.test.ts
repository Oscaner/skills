// packages/kairos/tests/recovery-wording.test.ts — the recovery-discipline wording gate
//
// The consumer face's interruption-recovery discipline is THREE canonical sentences,
// one byte string shared by the engine catalog (`surface.inFlight.recovery.0..2`)
// and the shipped kairos skills. This gate asserts the consumer surface:
//
//   ① the ABSENCE side — no SKILL.md carries a banned recovery shortcut. The table
//      below is the whole of the ban, and its rows do not carry one invariant: a
//      shortcut that is not a recovery step, one that manufactures a second truth of
//      the working tree, and one that destroys the working tree outright each state
//      their own reason, and the table is where all three live. `stash` manufactures
//      a second truth and `checkout --` has already destroyed a vertical slice of
//      implementation; the negative pin is the invariant, so it is green before the
//      wording lands.
//   ② the PRESENCE side — at least one SKILL.md quotes the three canonical
//      sentences verbatim — pinned against the ENGINE word face, never re-typed
//      here, so a reword on either plane breaks this gate instead of drifting.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { Messages } from "../../cdd-engine/src/surface/words/messages.ts";

const SKILLS_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../skills");

/** Every shipped SKILL.md path, sorted — the roster's consumer surface. */
const skillFiles = (): string[] =>
  readdirSync(SKILLS_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(SKILLS_ROOT, entry.name, "SKILL.md"))
    .filter((file) => {
      try {
        return readFileSync(file).length > 0;
      } catch {
        return false;
      }
    })
    .sort();

/** One banned recovery shortcut — the pattern that matches it and why it stays out. */
interface RecoveryHookBan {
  readonly pattern: RegExp;
  readonly reason: string;
}

/** The recovery shortcuts and destructive actions banned from the shipped prose. Each row states
 *  the invariant it breaks — it is not a recovery step, it manufactures a second truth of the
 *  working tree, or it destroys the working tree — so the ban is read as behaviour and never as a
 *  count over its own wording. */
const RECOVERY_HOOK_BANS: readonly RecoveryHookBan[] = [
  { pattern: /\bpgrep\b/, reason: "pgrep — process hunting is not a recovery step" },
  {
    pattern: /\bgit stash\b/,
    reason: "git stash — a stash is a second truth of the working tree",
  },
  {
    pattern: /checkout --/,
    reason: "checkout -- — discards changes wholesale and has destroyed real work",
  },
  {
    pattern: /\brm -rf\b/,
    reason: "rm -rf — deletes the working tree wholesale, and nothing it removes comes back",
  },
  {
    pattern: /\bgit reset --hard\b/,
    reason:
      "git reset --hard — discards every uncommitted change, and a dirty tree is exactly what it destroys",
  },
  {
    // Anchored on `\b`, never on `(?:^|\s)`: the consumer face writes inline commands
    // backtick-quoted, so a start-or-whitespace anchor lets `` `git push --force` `` through — a
    // gate that only sees the bare command is the bypass for the very family it judges.
    pattern: /\bgit push\s+(?:--force|-f)\b/,
    reason:
      "git push --force — overwrites the shared branch and destroys commits that are not yours to drop",
  },
  {
    // Same anchor, same reason — `git clean` is written backtick-quoted just as often.
    pattern: /\bgit clean\s+-f/,
    reason: "git clean -f — deletes untracked files, the work no commit ever captured",
  },
];

/** One fixture per banned family — the destructive-action shapes the table exists to catch. The
 *  `-f`/`--force` spelling is covered by a single row's pattern, and only a behavioural reading
 *  proves it: counting the literal in that pattern would push an author to spell the literal. */
const DESTRUCTIVE_FIXTURES = [
  "git push -f",
  "git push --force",
  "git reset --hard",
  "rm -rf .",
  "git clean -fd",
  "`git push --force`",
  "`git clean -fd`",
];

test("① no SKILL.md carries a banned recovery shortcut", () => {
  for (const file of skillFiles()) {
    const text = readFileSync(file, "utf8");
    for (const { pattern, reason } of RECOVERY_HOOK_BANS) {
      expect(pattern.test(text), `${path.relative(SKILLS_ROOT, file)} carries ${reason}`).toBe(
        false,
      );
    }
  }
});

test("① every destructive-action fixture is caught by a banned pattern", () => {
  for (const fixture of DESTRUCTIVE_FIXTURES) {
    expect(
      RECOVERY_HOOK_BANS.some(({ pattern }) => pattern.test(fixture)),
      `no RECOVERY_HOOK_BANS row matches "${fixture}" — the ban table does not cover the destructive-action family`,
    ).toBe(true);
  }
});

test("② a SKILL.md quotes the three canonical recovery sentences verbatim", () => {
  const translate = Messages.english().translate;
  const sentences = [
    translate("surface.inFlight.recovery.0"),
    translate("surface.inFlight.recovery.1"),
    translate("surface.inFlight.recovery.2"),
  ];
  const carriers = skillFiles().filter((file) => {
    const text = readFileSync(file, "utf8");
    return sentences.every((sentence) => text.includes(sentence));
  });
  expect(
    carriers.map((file) => path.relative(SKILLS_ROOT, file)),
    "no shipped SKILL.md quotes the three canonical recovery sentences from the engine word face",
  ).not.toHaveLength(0);
});
