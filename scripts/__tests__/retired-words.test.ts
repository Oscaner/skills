// scripts/__tests__/retired-words.test.ts
// The retired-word probe's own arms. Every expected set is read off the record — this file
// spells no retired word, which matters twice: it lives inside assertion ⑥'s `scripts` scope,
// so a hand-typed literal here would keep the probe red on its own test forever.
//
// What the arms pin:
//   · the baseline reads green on the record, a neutral file list and no scope;
//   · ① ② ③ ④ red from ONE seed — a closed-set member written into the record hits the two
//     type tuples, the doc-root keys and segments, and the input-cell roster together;
//   · ⑤ reds on an injected file list, never by `git add`-ing a fixture into the real index;
//   · ⑥ reds from an injected scope root holding a file whose code token is built from the
//     record, and stays green when the same word rides a comment — the two faces of the
//     comment stripper, which is the whole reason the probe does not grep source text;
//   · a declared scope entry resolves off this module's own location, so the same walk happens
//     from any process cwd, and a scope root that does not exist or holds no `.ts` file is
//     refused instead of scanned empty — a zero-file scan would read green over nothing;
//   · the record's own declaration is the scan's one exemption, and the file carries no
//     carried token outside it.
//
// Zero module-level bare functions — every helper is a `const` arrow.

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { RENAMED_TYPES } from "../../packages/cdd-engine/src/docs/identity/types.ts";
import {
  carriedTokensOf,
  RECORD_FILE,
  RetiredWords,
  recordDeclarationRange,
  scopeRootOf,
  stripComments,
} from "../lib/retired-words.ts";

/** The repository root, read off this test's own location — `scripts/__tests__/` is two levels
 *  down. Never `process.cwd()`: the arm below moves the cwd on purpose. */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The retired words the probe judges — read off the record, never spelled. */
const WORDS: readonly string[] = Object.keys(RENAMED_TYPES);

/** The first retired word, for an arm that needs one. */
const retiredWord = (): string => {
  const [first] = WORDS;
  if (first === undefined) throw new Error("the record declares no retired word");
  return first;
};

/** A neutral tracked-file list: ⑤'s red arm injects the one name it needs. */
const FILES: readonly string[] = ["README.md", "docs/demo/2026-01-01-demo-notes.md"];

/** No scope at all: the code-token arm injects its own root. */
const NO_SCOPES: readonly string[] = [];

/** The fixture tree every injected scope root lives under. */
const TMP = mkdtempSync(path.join(tmpdir(), "cdd-retired-words-"));

afterAll(() => rmSync(TMP, { recursive: true, force: true }));

/** One injected scope root, holding the given files by relative path → bytes. */
const scopeOf = (name: string, files: Readonly<Record<string, string>>): string => {
  const root = path.join(TMP, name);
  for (const [rel, content] of Object.entries(files)) {
    const target = path.join(root, rel);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content, "utf8");
  }
  return root;
};

/** The assertion ids `check` answers for one injection — the expected set an arm names. */
const brokenOf = (
  record: Readonly<Record<string, string>>,
  trackedFiles: readonly string[],
  scopes: readonly string[],
): readonly string[] =>
  [...new Set(RetiredWords.check(record, trackedFiles, scopes).map((row) => row.assertion))].sort();

describe("the six assertions", () => {
  it("reads green on an unseeded record, file list and scope set", () => {
    expect(WORDS.length).toBeGreaterThan(0);
    expect(RetiredWords.check(RENAMED_TYPES, FILES, NO_SCOPES)).toEqual([]);
  });

  it("reds ① ② ③ ④ from one seed in the record", () => {
    const seeded: Readonly<Record<string, string>> = { ...RENAMED_TYPES, plan: "phase-spec" };
    expect(brokenOf(seeded, FILES, NO_SCOPES)).toEqual(["①", "②", "③", "④"]);
  });

  it("reds ⑤ from an injected file list, leaving the real index alone", () => {
    const file = `docs/demo/2026-01-01-demo-${retiredWord()}.md`;
    expect(brokenOf(RENAMED_TYPES, [...FILES, file], NO_SCOPES)).toEqual(["⑤"]);
  });

  it("reds ⑥ on a code token built from the record", () => {
    const word = retiredWord();
    const root = scopeOf("token", { "probe.ts": `// a note about ${word}\nconst ${word} = 1;\n` });
    expect(brokenOf(RENAMED_TYPES, FILES, [root])).toEqual(["⑥"]);
  });

  it("leaves the same word alone when it rides a comment", () => {
    const root = scopeOf("comment", {
      "probe.ts": `// a note about ${retiredWord()}\nconst v = 1;\n`,
    });
    expect(RetiredWords.check(RENAMED_TYPES, FILES, [root])).toEqual([]);
  });

  it("exempts the record's own declaration and finds no carried token outside it", () => {
    const code = stripComments(readFileSync(RECORD_FILE, "utf8"));
    const [start, end] = recordDeclarationRange(code);
    const carried = carriedTokensOf(code, WORDS);
    expect(carried.length).toBeGreaterThan(0);
    for (const token of carried) {
      expect(
        token.start,
        `\`${token.token}\` sits outside the record's declaration`,
      ).toBeGreaterThanOrEqual(start);
      expect(token.start).toBeLessThanOrEqual(end);
    }
  });

  it("anchors a declared scope on the module, not on the process cwd", () => {
    const before = process.cwd();
    process.chdir(TMP);
    try {
      expect(scopeRootOf("scripts")).toBe(path.join(REPO_ROOT, "scripts"));
      for (const scope of RetiredWords.SCOPES) {
        expect(existsSync(scopeRootOf(scope)), `the scope \`${scope}\` resolves nowhere`).toBe(
          true,
        );
      }
    } finally {
      process.chdir(before);
    }
  });

  it("refuses a declared scope root that does not exist", () => {
    expect(() => RetiredWords.check(RENAMED_TYPES, FILES, [path.join(TMP, "absent")])).toThrow(
      /does not exist/,
    );
  });

  it("refuses a declared scope root that holds no .ts file", () => {
    const root = scopeOf("no-ts", { "notes.md": "# no code here\n" });
    expect(() => RetiredWords.check(RENAMED_TYPES, FILES, [root])).toThrow(/holds no .ts file/);
  });
});
