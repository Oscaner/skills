// scripts/lib/retired-words.ts — the retired-word probe. Six assertions, one per naming
// surface a renamed word can still survive on, plus a comment-stripping code-token scan.
//
// The record (`RENAMED_TYPES`) is the ONLY hand-written home of a retired word, so every
// assertion is stated relative to it: for each row, the named source below must not carry the
// retired word. Nothing here enumerates a word — a second spelling would age the moment the
// record grows a row.
//
//   · ① the document-type tuple, ② the target-type tuple — one closed set each;
//   · ③ the doc-root keys AND the doc-root segments — the plural form has two homes in one
//     file, so one assertion reads both;
//   · ④ the dispatch's input-cell roster — the upper-case wire token the frame carries;
//   · ⑤ the tracked file names — the `*-<word>.md` suffix;
//   · ⑥ the code-token layer of the two scopes — identifiers, member names, comparison
//     operands and literals (a message rendered to a consumer is a literal), after comments
//     are stripped. A comment is prose and belongs to the reading procedure, never here.
//
// ⑥'s ONE exemption is the record's own declaration — the file and the symbol, stated once
// below, not an allow-list of lines. The probe is green on the collected tree and red the
// moment the retired word is written back anywhere else, so both readings are one predicate.
//
// The three injection surfaces (`record` · `trackedFiles` · `scopes`) exist so a red arm can
// seed a violation without touching the real index or the real tree.
//
// The two declared scope roots are anchored on this module's own location, never on
// `process.cwd()`: a relative walk would open zero files from any other cwd and print the same
// green. A declared root that does not exist, or that yields no `.ts` file, is an error rather
// than an empty scan — the probe must never pass by having looked at nothing.
//
// Module-level exports are pure helpers and the class — zero bare functions.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  DOC_TYPE_VALUES,
  TARGET_TYPE_VALUES,
} from "../../packages/cdd-engine/src/docs/identity/types.ts";
import {
  DOC_ROOT_KEYS,
  DOC_ROOT_SEGMENTS,
} from "../../packages/cdd-engine/src/env/paths/doc-roots.ts";
import { PATH_CELLS } from "../../packages/cdd-engine/src/run/dispatch/values.ts";

/** The six assertion ids, in reading order — a violation always names the one it broke. */
export type RetiredAssertion = "①" | "②" | "③" | "④" | "⑤" | "⑥";

/** One broken assertion: which row, which word, and the coordinate a reader repairs. */
export interface RetiredViolation {
  readonly assertion: RetiredAssertion;
  readonly word: string;
  readonly detail: string;
}

/** One code token that carries a retired word, and where it starts in the stripped source. */
export interface CodeToken {
  readonly start: number;
  readonly token: string;
  readonly word: string;
}

/** The repository root, read off this module's own location — `scripts/lib/` is two levels
 *  below it. `process.cwd()` is the caller's business, not the walk's anchor. */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** One declared scope entry as the absolute root the walk opens: a relative entry is anchored
 *  on {@link REPO_ROOT}, an absolute one (a test's injected fixture tree) is used as given. */
export const scopeRootOf = (scope: string): string =>
  path.isAbsolute(scope) ? scope : path.resolve(REPO_ROOT, scope);

/** The record's declared home: its file, its symbol. ⑥'s one exemption. */
export const RECORD_FILE = "packages/cdd-engine/src/docs/identity/types.ts";
export const RECORD_SYMBOL = "RENAMED_TYPES";

/** Directories a scope walk never descends into — build output and dependencies are not
 *  first-party code. */
const SKIPPED_DIRS: readonly string[] = ["node_modules", "dist", ".git", "coverage"];

/** The word runs a source is split into — identifiers, member names and the text of a
 *  literal alike. `_` and `$` are word characters, so the upper-case wire token is ONE run
 *  and a plain word-boundary read would step over it. */
const WORD_RUN = /[A-Za-z0-9_$]+/g;

/** Strip `//` and block comments, keeping every offset: a comment becomes blanks of the same
 *  length, a stripped block keeps its newlines. Quote state is tracked so a `//` inside a
 *  string literal is left alone. */
export const stripComments = (source: string): string => {
  const out: string[] = [];
  let index = 0;
  let quote: string | null = null;
  while (index < source.length) {
    const char = source[index] ?? "";
    const next = source[index + 1] ?? "";
    if (quote !== null) {
      out.push(char);
      if (char === "\\") {
        out.push(next);
        index += 2;
        continue;
      }
      if (char === quote) quote = null;
      index += 1;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      out.push(char);
      index += 1;
      continue;
    }
    if (char === "/" && next === "/") {
      while (index < source.length && source[index] !== "\n") {
        out.push(" ");
        index += 1;
      }
      continue;
    }
    if (char === "/" && next === "*") {
      while (index < source.length && !(source[index] === "*" && source[index + 1] === "/")) {
        out.push(source[index] === "\n" ? "\n" : " ");
        index += 1;
      }
      out.push("  ");
      index += 2;
      continue;
    }
    out.push(char);
    index += 1;
  }
  return out.join("");
};

/** The character span of the record's declaration inside its stripped file — the one exemption
 *  the token scan honours. `[-1, -1]` when the file carries no such declaration, so a scope
 *  that is not the record's own file exempts nothing. */
export const recordDeclarationRange = (code: string): readonly [number, number] => {
  const start = code.indexOf(RECORD_SYMBOL);
  if (start < 0) return [-1, -1];
  const open = code.indexOf("{", start);
  if (open < 0) return [-1, -1];
  let depth = 0;
  for (let index = open; index < code.length; index += 1) {
    if (code[index] === "{") depth += 1;
    if (code[index] !== "}") continue;
    depth -= 1;
    if (depth === 0) return [start, index];
  }
  return [-1, -1];
};

/** The token runs of one stripped source that carry one of the retired words. */
export const carriedTokensOf = (code: string, words: readonly string[]): readonly CodeToken[] => {
  const carried: CodeToken[] = [];
  for (const match of code.matchAll(WORD_RUN)) {
    const token = match[0];
    const lower = token.toLowerCase();
    const word = words.find((candidate) => lower.includes(candidate));
    if (word !== undefined) carried.push({ start: match.index ?? 0, token, word });
  }
  return carried;
};

/** The `.ts` files one directory holds, depth-first, as paths relative to the scope root. */
const walkTs = (root: string, sub: string): readonly string[] => {
  const dir = sub === "" ? root : path.join(root, sub);
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = sub === "" ? entry.name : path.join(sub, entry.name);
    if (entry.isDirectory()) {
      if (SKIPPED_DIRS.includes(entry.name)) continue;
      files.push(...walkTs(root, rel));
      continue;
    }
    if (entry.isFile() && entry.name.endsWith(".ts")) files.push(rel);
  }
  return files;
};

/** Every `.ts` file under one declared scope root, as a path relative to that root. A root that
 *  does not exist, or that holds no `.ts` file, throws: an empty scan would read green over a
 *  scope the probe never opened. */
const tsFilesUnder = (root: string): readonly string[] => {
  if (!existsSync(root)) {
    throw new Error(`the scope root \`${root}\` does not exist`);
  }
  const files = walkTs(root, "");
  if (files.length === 0) {
    throw new Error(`the scope root \`${root}\` holds no .ts file`);
  }
  return files;
};

/** A path with forward slashes — the shape a repo-relative coordinate takes on every platform. */
const posixOf = (value: string): string => value.split(path.sep).join("/");

/**
 * RetiredWords — the probe's one entry. `check` answers the violations (the test's read face);
 * `run` throws on any and prints the pass (the CLI's face).
 */
// biome-ignore lint/complexity/noStaticOnlyClass: the probe's two faces — the checks are static members (zero-bare-function discipline).
export class RetiredWords {
  /** The code-token scan's two scopes — ⑥ reads first-party code, never a document. */
  static readonly SCOPES: readonly string[] = ["packages/cdd-engine/src", "scripts"];

  /** The six assertions over one injected record, file list and scope set. */
  static check(
    record: Readonly<Record<string, string>>,
    trackedFiles: readonly string[],
    scopes: readonly string[],
  ): readonly RetiredViolation[] {
    const words = Object.keys(record);
    const violations: RetiredViolation[] = [];
    for (const word of words) {
      violations.push(...RetiredWords.#closedSetViolations(word));
      violations.push(...RetiredWords.#rootViolations(word));
      violations.push(...RetiredWords.#cellViolations(word));
      violations.push(...RetiredWords.#fileViolations(word, trackedFiles));
    }
    violations.push(...RetiredWords.#tokenViolations(words, scopes));
    return violations;
  }

  /** Run the probe — throws with every violation it found, prints the pass otherwise. */
  static run(
    record: Readonly<Record<string, string>>,
    trackedFiles: readonly string[],
    scopes: readonly string[],
  ): void {
    const violations = RetiredWords.check(record, trackedFiles, scopes);
    if (violations.length > 0) {
      const lines = violations.map((violation) =>
        [violation.assertion, violation.word, violation.detail].join(" · "),
      );
      throw new Error(`a retired word is still declared in the tree:\n${lines.join("\n")}`);
    }
    console.log(`OK — ${Object.keys(record).length} retired word(s) absent from six faces`);
  }

  /** ① the document types, ② the target types — the two closed sets. */
  static #closedSetViolations(word: string): readonly RetiredViolation[] {
    const violations: RetiredViolation[] = [];
    if ((DOC_TYPE_VALUES as readonly string[]).includes(word)) {
      violations.push({ assertion: "①", word, detail: "a document-type tuple member" });
    }
    if ((TARGET_TYPE_VALUES as readonly string[]).includes(word)) {
      violations.push({ assertion: "②", word, detail: "a target-type tuple member" });
    }
    return violations;
  }

  /** ③ the doc-root keys and the doc-root segments — the plural form's two homes. */
  static #rootViolations(word: string): readonly RetiredViolation[] {
    const plural = `${word}s`;
    const violations: RetiredViolation[] = [];
    for (const key of DOC_ROOT_KEYS) {
      if (key.includes(plural)) {
        violations.push({ assertion: "③", word: plural, detail: `the doc-root key \`${key}\`` });
      }
    }
    for (const segment of Object.values(DOC_ROOT_SEGMENTS)) {
      if (segment.includes(plural)) {
        violations.push({ assertion: "③", word: plural, detail: `the doc root \`${segment}\`` });
      }
    }
    return violations;
  }

  /** ④ the dispatch's input-cell roster — the upper-case wire token. */
  static #cellViolations(word: string): readonly RetiredViolation[] {
    const cell = `INPUT_${word.toUpperCase()}`;
    if (!Object.hasOwn(PATH_CELLS, cell)) return [];
    return [{ assertion: "④", word, detail: `the input cell \`${cell}\`` }];
  }

  /** ⑤ the tracked file names — the retired suffix. */
  static #fileViolations(
    word: string,
    trackedFiles: readonly string[],
  ): readonly RetiredViolation[] {
    const suffix = `-${word}.md`;
    return trackedFiles
      .filter((file) => path.basename(file).endsWith(suffix))
      .map((file) => ({ assertion: "⑤", word, detail: `the tracked file \`${file}\`` }));
  }

  /** ⑥ the code-token layer of both scopes, comments stripped, the record's declaration the
   *  one exemption. */
  static #tokenViolations(
    words: readonly string[],
    scopes: readonly string[],
  ): readonly RetiredViolation[] {
    const violations: RetiredViolation[] = [];
    for (const scope of scopes) {
      const root = scopeRootOf(scope);
      for (const rel of tsFilesUnder(root)) {
        const absolute = path.join(root, rel);
        const coordinate = posixOf(path.relative(REPO_ROOT, absolute));
        const code = stripComments(readFileSync(absolute, "utf8"));
        const [exemptStart, exemptEnd] =
          coordinate === RECORD_FILE ? recordDeclarationRange(code) : [-1, -1];
        for (const carried of carriedTokensOf(code, words)) {
          if (carried.start >= exemptStart && carried.start <= exemptEnd) continue;
          violations.push({
            assertion: "⑥",
            word: carried.word,
            detail: `${coordinate}: the token \`${carried.token}\``,
          });
        }
      }
    }
    return violations;
  }
}
