// packages/kairos/tests/anatomy-profile.ts
// The kairos skill-anatomy profile: the plugin-specific data the shared
// `SkillAnatomyCheck` consumes beside the plugin-independent contract.
//
// Roster, discipline family records, authority members, author bootstrap
// entries and edge-condition words live here as data. The rendered-label provider
// derives the `words:` member class from cdd-engine's declaration faces (the render
// slice, the word table, the dispatch command table, the pre-flight gate names and
// the locale catalog) so the shared package stays free of any engine reference.
//
// Zero module-level bare functions — every helper is an arrow const.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { leafStrings, type SkillProfile } from "@oscaner-skills/skill-anatomy";
import { CatalogLoader } from "../../cdd-engine/src/locale/index.ts";
import { PRE_FLIGHT_GATE_NAMES } from "../../cdd-engine/src/run/gate/preflight.ts";
import { CLI_COMMANDS } from "../../cdd-engine/src/surface/commands/declare.ts";
import { WORDS } from "../../cdd-engine/src/surface/words/words.ts";

/** The engine's render face — the whole slice, read file-agnostically: every label a render
 *  file prints is derived from what it hands a row-construction call, never from a list of the
 *  files that happen to print one today. */
const RENDER_FACE_DIR = path.join(
  fileURLToPath(new URL("..", import.meta.url)),
  "..",
  "cdd-engine",
  "src",
  "surface",
  "render",
);

/** One leaf's leading label (`block:` · `log: ` → `block:` · `log:`) — the shape of a word the
 *  engine prints at the head of a cell. A word-table leaf is prose, so only a ONE-token head is
 *  a label here; the render face's row heads are read by `ROW_LABEL_HEAD` instead. */
const LEADING_LABEL = /^([A-Za-z][\w-]*):(?: |$)/;

/** A printed row's head — the bytes before the row literal's first colon, when they read as a
 *  label (letters, digits, `-`, single spaces) and not as a sentence. Unlike `LEADING_LABEL`
 *  this one admits a multi-word head (`would write:`) because a literal at a print site IS a
 *  row head by construction, whereas a word-table leaf is prose that may spell a sentence. */
const ROW_LABEL_HEAD = /^([A-Za-z][\w-]*(?: [A-Za-z][\w-]*)*):/;

/** A row/cell construction call — the shapes a render file hands printed bytes to: a row list's
 *  `push`, a cell list's `push`, and the static `#line`. */
const ROW_BUILD_CALL = /(?:\b(?:rows|lines|cells)\.push|#line)\(/g;

/** A labelled row tuple — `["<label>:", value]` — the pair form a renderer hands its row heads to
 *  the line it composes (the preview face's five heads). Its first element is a label by
 *  construction: the tuple pairs a head with the value printed beside it. */
const ROW_PAIR_LITERAL = /\[\s*"([A-Za-z][\w -]*:)"/g;

/** A row builder's string literal — the row's own bytes, a template's `${…}` holes included. */
const ROW_LITERAL = /["`]([^"`\n]*)["`]/g;

/** A module-level row-text const — `const NAME = "row text"`. A push argument naming one prints
 *  the same bytes a literal at the call site would, so the derived class follows that ONE
 *  identifier step (`BOARD_NEXT` in `route.ts` is one such module-level row-text const). */
const ROW_TEXT_CONST = /const ([A-Za-z_$][\w$]*) = ["`]([^"`\n]*)["`];/g;

/** One call's argument text — from just after its open paren to its balanced close, so a nested
 *  call (`rows.push(this.#crashRows(value, "died"))`) keeps its own arguments whole. */
const callArguments = (src: string, from: number): string => {
  let depth = 0;
  for (let at = from; at < src.length; at += 1) {
    const ch = src[at];
    if (ch === "(") depth += 1;
    else if (ch === ")") {
      if (depth === 0) return src.slice(from, at);
      depth -= 1;
    }
  }
  return "";
};

/** The row texts the render slice prints — for EVERY `.ts` file in the slice: the string literals
 *  of its row-construction arguments (plus an identifier argument resolved to its module-level
 *  row-text const) and its labelled row pairs. The read is ANCHORED at those print shapes, never
 *  over a file's bytes: an error message's `templates: ` prefix is written in a `throw` and a
 *  class name's `RouteRenderer: ` prefix in a message, so neither reaches here. A comment
 *  spelling a label is no label the face prints, so every comment form is dropped first —
 *  whole-line, block and trailing `//`. Deriving over the DIRECTORY, not over a file list, keeps
 *  a render file that starts printing a label inside the class with no edit here. */
const renderRowTexts = (): string[] => {
  const texts: string[] = [];
  for (const file of readdirSync(RENDER_FACE_DIR)
    .filter((name) => name.endsWith(".ts"))
    .sort()) {
    const src = readFileSync(path.join(RENDER_FACE_DIR, file), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|\s)\/\/[^\n]*$/gm, "$1");
    const consts = new Map([...src.matchAll(ROW_TEXT_CONST)].map((m) => [m[1]!, m[2]!] as const));
    for (const pair of src.matchAll(ROW_PAIR_LITERAL)) texts.push(pair[1]!);
    for (const call of src.matchAll(ROW_BUILD_CALL)) {
      const args = callArguments(src, (call.index ?? 0) + call[0].length);
      for (const literal of args.matchAll(ROW_LITERAL)) texts.push(literal[1]!);
      for (const name of args.matchAll(/[A-Za-z_$][\w$]*/g)) {
        const text = consts.get(name[0]!);
        if (text !== undefined) texts.push(text);
      }
    }
  }
  return texts;
};

/** The labels the engine prints at the head of a row — the render face's half of the member
 *  class. A row text that OPENS with `<label>: ` names one, and the row's own indentation is not
 *  part of the label (`  lock: <holder>` prints `lock:`); a value cell, an error message and a
 *  class name name none, so the class stays a subset of the words a reader resolves. */
const rowPrintedLabels = (): Set<string> => {
  const labels = new Set<string>();
  for (const text of renderRowTexts()) {
    const head = text.trim().match(ROW_LABEL_HEAD);
    if (head !== null) labels.add(`${head[1]}:`);
  }
  return labels;
};

/** One declaration row as the rendered-label derivation reads it — a top-level command or a
 *  group member, with the members it carries. */
interface PrintedCommandSpec {
  readonly scope: string;
  readonly keys: readonly { readonly key: string }[];
  readonly members?: readonly PrintedCommandSpec[];
}

/** The printed labels the catalog carries — the translation face's leading-label words, the
 *  fourth declaration face after the catalog migration moved the render row heads there. */
const catalogPrintedLabels = (): Set<string> => {
  const labels = new Set<string>();
  const read = new CatalogLoader().read("en");
  if (read.kind !== "ok") return labels;
  for (const leaf of Object.values(read.entries)) {
    const leading = leaf.match(LEADING_LABEL);
    if (leading !== null) labels.add(`${leading[1]}:`);
  }
  return labels;
};

/** The labels the engine prints to the reader — the `Authority` `words:` member class, DERIVED
 *  from its declaration faces and never listed: the word table's own label leaves plus the
 *  capsule keys its renderer suffixes with `: `, the labels the render slice writes at the head
 *  of a row (`rowPrintedLabels`), the catalog's leading-label words, the pre-flight gate row
 *  names and the dispatch face's declared flags. A label the engine starts printing joins the
 *  class without an edit here; `summary` is outside it by derivation (the capsule prints it as
 *  a bare content cell — no label, no colon). */
const printedWordLabels = (
  words: typeof WORDS,
  commands: readonly PrintedCommandSpec[],
): Set<string> => {
  const labels = new Set<string>();
  for (const leaf of leafStrings(words)) {
    const leading = leaf.match(LEADING_LABEL);
    if (leading !== null) labels.add(`${leading[1]}:`);
  }
  for (const label of catalogPrintedLabels()) labels.add(label);
  for (const key of words.capsule.keys.success) labels.add(`${key}:`);
  for (const key of words.capsule.keys.failure) labels.add(`${key}:`);
  for (const label of rowPrintedLabels()) labels.add(label);
  // The gate's own row names. A `checked:` row prints its name from the VALUE it carries, so
  // the render slice holds no literal for `plan-freeze:` and a derivation over that slice alone
  // would call a name the engine prints "never printed". The declaration face is the gate's row
  // table, and reading it here keeps the class DERIVED — one home, no list beside it.
  for (const row of PRE_FLIGHT_GATE_NAMES) labels.add(`${row}:`);
  const collectDispatchKeys = (specs: readonly PrintedCommandSpec[]): void => {
    for (const spec of specs) {
      if (spec.scope === "dispatch") {
        for (const { key } of spec.keys) labels.add(`--${key}`);
      }
      if (spec.members !== undefined) collectDispatchKeys(spec.members);
    }
  };
  collectDispatchKeys(commands);
  return labels;
};

/** The kairos skill-anatomy profile — the plugin-specific data every kairos anatomy judgment
 *  reads beside the shared contract. */
export const KAIROS_PROFILE: SkillProfile = {
  roster: {
    "cdd-design": { role: "orchestrator", family: "onepass" },
    "cdd-writing-docs": { role: "writer", family: "loop" },
    "cdd-plan": { role: "orchestrator", family: "loop" },
    "cdd-dev": { role: "executor", family: "loop" },
    "cdd-close": { role: "orchestrator", family: "close" },
    "cdd-docs-review": { role: "utility", family: "onepass" },
    "cdd-docs-fix": { role: "utility", family: "onepass" },
    "cdd-code-review": { role: "utility", family: "onepass" },
    "cdd-prune": { role: "utility", family: "onepass" },
  },
  disciplineFamilies: {
    "invocation-discipline": {
      title: "Invocation discipline",
      carriers: [
        "cdd-close",
        "cdd-code-review",
        "cdd-design",
        "cdd-dev",
        "cdd-docs-review",
        "cdd-plan",
        "cdd-prune",
        "cdd-writing-docs",
      ],
    },
    "dispatch-boundary": {
      title: "Dispatch boundary",
      carriers: [
        "cdd-close",
        "cdd-code-review",
        "cdd-design",
        "cdd-dev",
        "cdd-docs-review",
        "cdd-plan",
        "cdd-writing-docs",
      ],
    },
    "failure-face": {
      title: "Failure face",
      carriers: [
        "cdd-close",
        "cdd-code-review",
        "cdd-design",
        "cdd-dev",
        "cdd-docs-review",
        "cdd-plan",
        "cdd-prune",
        "cdd-writing-docs",
      ],
    },
    "finish-gate": { title: "Finish is the terminal gate", carriers: ["cdd-close"] },
    "band-division": {
      title: "The division with the dispatch band",
      carriers: ["cdd-docs-fix"],
    },
    "round-rhythm": {
      title: "Round rhythm",
      carriers: ["cdd-dev", "cdd-plan", "cdd-writing-docs"],
    },
    "intent-window": { title: "Intent window", carriers: ["cdd-writing-docs"] },
    "write-authority": {
      title: "Write authority",
      carriers: ["cdd-dev", "cdd-plan", "cdd-writing-docs"],
    },
    "round-logs": { title: "Round logs", carriers: ["cdd-dev"] },
    "output-contract": { title: "Output contract", carriers: ["cdd-dev"] },
    "position-discipline": { title: "Position discipline", carriers: ["cdd-design"] },
    "write-boundary": { title: "Write boundary", carriers: ["cdd-design"] },
    "dispatch-round": { title: "Dispatch round", carriers: ["cdd-docs-review"] },
    "author-side-self-check": {
      title: "Author-side self-check",
      carriers: ["cdd-docs-review"],
    },
    "named-by-type": {
      title: "Named by type, branched by type",
      carriers: ["cdd-code-review", "cdd-docs-review"],
    },
    calibration: {
      title: "The document face's calibration",
      carriers: ["cdd-docs-review"],
    },
    "code-dispatch-round": { title: "Dispatch review round", carriers: ["cdd-code-review"] },
    "code-author-side-self-check": {
      title: "Code author-side self-check",
      carriers: ["cdd-code-review"],
    },
    "code-calibration": {
      title: "The code face's calibration",
      carriers: ["cdd-code-review"],
    },
    "frozen-block": { title: "Frozen block", carriers: ["cdd-plan", "cdd-dev"] },
    "review-convergence": {
      title: "Review convergence",
      carriers: ["cdd-design", "cdd-dev", "cdd-plan", "cdd-writing-docs"],
    },
    "mid-flight-backfill": {
      title: "Mid-flight backfill",
      carriers: ["cdd-design", "cdd-dev", "cdd-plan", "cdd-writing-docs"],
    },
    "ruling-landing": {
      title: "Ruling landing",
      carriers: ["cdd-dev", "cdd-plan", "cdd-writing-docs"],
    },
    "document-commit-discipline": {
      title: "Document commit discipline",
      carriers: ["cdd-design", "cdd-plan", "cdd-writing-docs"],
    },
    "round-failure-handling": {
      title: "Round failure handling",
      carriers: ["cdd-design", "cdd-dev", "cdd-plan", "cdd-writing-docs"],
    },
    "prune-authorization": { title: "Prune authorization", carriers: ["cdd-prune"] },
  },
  authorityMembers: {
    words: { kind: "rendered-label" },
    typed: ["failure-modes:self", "human-gate", "procedure:self"],
  },
  authorBootstrap: {
    entries: [
      { skill: "cdd-writing-docs", node: "author-document" },
      { skill: "cdd-plan", node: "author-plan" },
    ],
    skeletonCommandPattern: "\\S+ schema --output skeleton \\S+",
  },
  edgeConditionWords: [
    "until next is terminal",
    "no next",
    "APPROVED",
    "CHANGES_REQUESTED",
    "REVIEW_FIX",
    "done",
    "next-wave",
    "review",
    "fix",
    "backfill?",
    "continue",
    "change",
    "untracked",
  ],
  labelProvider: {
    renderedLabels: () => [...printedWordLabels(WORDS, CLI_COMMANDS)],
  },
  growthBoundary: { nodeLimit: 15, edgeLimit: 17, crossings: {} },
};
