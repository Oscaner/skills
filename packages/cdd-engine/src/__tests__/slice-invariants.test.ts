// packages/cdd-engine/src/__tests__/slice-invariants.test.ts
// The phase's three checkable faces, each read off a registration surface the tree already
// holds — never off a second roster written here:
//
//   ① the eight entry-class invariants, judged by CONTENT: the comment block immediately
//      above each entry class, folded into paragraphs, must still carry the one sentence
//      that slice declares. Rewriting that sentence goes red; rewording the same block's other
//      paragraphs does not — and that neighbour arm locates those paragraphs by structure (a
//      run the sentence is not in), never by a phrase a legal reword may drop. An "the first
//      paragraph exists" assertion could not demonstrate that arm at all, because every one
//      of these blocks has a continuation below it;
//   ② the depth criterion — one forwarding row of the entry class per implementation module
//      of its slice. The counted set is the PROTOTYPE's function-valued members: the
//      constructor is not a row, an accessor is not a row (a getter has no `value`), and an
//      injected collaborator is an instance field, so it is not a row either;
//   ③ the three deletability registrations — the command shells, the board's tree-fact word
//      rows and the rule registry — where deleting one unit costs exactly its own row. Each is
//      read against a SECOND source (the shell files on disk, the word table, the strategy
//      roster the judging module declares), never against a second copy of its own rows: a
//      registration compared with itself stays green through the deletion it exists to catch;
//   ④ the declared-type narrowing's ONE home — the membership read over `DOC_TYPE_VALUES`
//      appears inside the docs slice and nowhere else, with one named exception whose subject
//      is a word a caller handed in rather than a document's text;
//   ⑤ the plan-block extraction's ONE home — a nullable `try`/`catch` around the block
//      grammar's parse appears inside the docs slice's judging segment and nowhere else, and
//      the callers outside it that still read the throwing parse are a named roster whose
//      rejection each one owns.
//
// Zero module-level bare functions — every helper below is a `const` arrow.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Documents } from "../docs/index.ts";
import * as invariants from "../docs/judging/invariants.ts";
import { RULE_REGISTRY } from "../docs/judging/rules.ts";
import { Env } from "../env/index.ts";
import { Clock } from "../env/process/clock.ts";
import type { BoardFacts, CrashedRound } from "../run/index.ts";
import { Run } from "../run/index.ts";
import { CLI_COMMANDS } from "../surface/commands/declare.ts";
import { Cli } from "../surface/index.ts";
import { type BoardValue, BoardView } from "../surface/render/board.ts";
import { RouteRenderer } from "../surface/render/route.ts";
import { WORDS, Words } from "../surface/words/words.ts";

/** The engine's `src` root — every read below is relative to it. */
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** One `src`-relative module's text. */
const textOf = (rel: string): string => readFileSync(path.join(SRC, rel), "utf8");

/** Whether a line is comment prose — the three spellings this tree's headers use: a `//`
 *  block, a jsdoc line (` *`), and the `/` form that OPENS a jsdoc block (`/**`). */
const isCommentLine = (line: string): boolean => /^\s*(?:\/\/|\*|\/\*)/.test(line);

/** One comment line's prose: the block marker stripped, the rest trimmed. */
const proseOf = (line: string): string =>
  line
    .replace(/^\s*\/\*\*/, "")
    .replace(/\*\/\s*$/, "")
    .replace(/^\s*(?:\/\/|\*)/, "")
    .trim();

/** The comment block immediately above one `export class <entry>` — nothing else. */
const blockAbove = (rel: string, entry: string): readonly string[] => {
  const lines = textOf(rel).split("\n");
  const at = lines.findIndex((line) => line.startsWith(`export class ${entry} `));
  expect(at, `${rel} declares no \`export class ${entry}\``).toBeGreaterThan(0);
  const block: string[] = [];
  for (let index = at - 1; index >= 0; index -= 1) {
    const line = lines[index] as string;
    if (!isCommentLine(line)) break;
    block.unshift(line);
  }
  return block;
};

/** A comment block folded into paragraphs: soft wraps joined, markers stripped, runs of
 *  spaces collapsed. A blank comment line separates two paragraphs. */
const paragraphsOf = (block: readonly string[]): readonly string[] => {
  const paragraphs: string[] = [];
  let current: string[] = [];
  for (const line of block) {
    const prose = proseOf(line);
    if (prose === "") {
      if (current.length > 0) paragraphs.push(current.join(" ").replace(/\s+/g, " "));
      current = [];
      continue;
    }
    current.push(prose);
  }
  if (current.length > 0) paragraphs.push(current.join(" ").replace(/\s+/g, " "));
  return paragraphs;
};

/** One comment block's paragraphs as line-index runs — the fold's own grouping, so a reword
 *  can be driven by "a paragraph other than the invariant's" instead of by a literal phrase a
 *  legal reword is free to drop. */
const paragraphRunsOf = (block: readonly string[]): readonly (readonly number[])[] => {
  const runs: number[][] = [];
  let current: number[] = [];
  block.forEach((line, index) => {
    if (proseOf(line) === "") {
      if (current.length > 0) runs.push(current);
      current = [];
      return;
    }
    current.push(index);
  });
  if (current.length > 0) runs.push(current);
  return runs;
};

/** The prose one paragraph run folds to, by the same fold `paragraphsOf` makes. */
const paragraphTextOf = (block: readonly string[], run: readonly number[]): string =>
  run
    .map((index) => proseOf(block[index] as string))
    .join(" ")
    .replace(/\s+/g, " ");

/** Whether one block still carries the slice's invariant sentence. The criterion is
 *  CONTAINMENT — the label's spelling and which paragraph the sentence lands in are free. */
const carriesInvariant = (block: readonly string[], sentence: string): boolean =>
  paragraphsOf(block).some((paragraph) => paragraph.includes(sentence));

// ---------------------------------------------------------------------------
// ① the eight entry-class invariants
// ---------------------------------------------------------------------------

/** One slice entry's declared invariant: the module, the class, and the one sentence that
 *  slice states — the table is the ONE declaration, indexed by module path, never by
 *  "which entry comes first". */
interface SliceInvariant {
  readonly module: string;
  readonly entry: string;
  /** The invariant sentence, verbatim. `Env`'s block states it as the whole sentence with no
   *  label; the other seven follow `<Class> — <what this is>. Invariant: <the sentence>`. */
  readonly sentence: string;
}

const SLICE_INVARIANTS: readonly SliceInvariant[] = [
  {
    module: "env/index.ts",
    entry: "Env",
    sentence:
      "Every write goes through one declared, atomic, previewable path — the workspace is the engine's only landing place, and `Env` is the one adapter that holds it.",
  },
  {
    module: "docs/index.ts",
    entry: "Documents",
    sentence: "a document's shape is judged by the registry, and every judgment reads text only",
  },
  {
    module: "run/index.ts",
    entry: "Run",
    sentence: "facts first, and every advance is derived from them",
  },
  {
    module: "surface/index.ts",
    entry: "Cli",
    sentence:
      "every byte a consumer reads comes from the ONE word table this door holds, so a second table is unreachable by construction",
  },
  {
    module: "run/ledger/ledger.ts",
    entry: "Ledger",
    sentence: "one fact, one home, one writer",
  },
  {
    module: "run/gate/preflight.ts",
    entry: "PreFlight",
    sentence:
      "one `vet` call walks the face's row set in judgment order, the first refusing row owns the verdict, and the tree's ONE record is settled from that verdict by `settle` alone — never by the judgment",
  },
  {
    module: "run/dispatch/child.ts",
    entry: "Child",
    sentence: "the engine authorises and attributes, it never signals",
  },
  {
    module: "run/advance/pipeline.ts",
    entry: "Pipeline",
    sentence: "every face cell is a reading of the line facts and the four rules only order them",
  },
];

describe("the entry classes state their slice's invariant, judged by content", () => {
  it("declares one row per entry — the four slices and `run/`'s four segments", () => {
    expect(SLICE_INVARIANTS).toHaveLength(8);
    expect(new Set(SLICE_INVARIANTS.map((row) => row.module)).size).toBe(8);
  });

  for (const row of SLICE_INVARIANTS) {
    it(`${row.module}#${row.entry} still carries its declared sentence`, () => {
      expect(carriesInvariant(blockAbove(row.module, row.entry), row.sentence)).toBe(true);
    });
  }

  it("stays green when a paragraph other than the invariant's is reworded", () => {
    const block = blockAbove("surface/index.ts", "Cli");
    const sentence = SLICE_INVARIANTS[3]?.sentence ?? "";
    // The paragraphs to reword are found SYNTACTICALLY — every run the invariant sentence does
    // not sit in — never by a literal phrase. A reword driven by a phrase stops demonstrating
    // its own point the moment that phrase is legally reworded, and the Rule-zero paragraph is
    // exactly the prose a later wave is free to rewrite.
    const outside = new Set(
      paragraphRunsOf(block)
        .filter((run) => !paragraphTextOf(block, run).includes(sentence))
        .flat(),
    );
    expect(outside.size, "the block carries a paragraph besides the invariant's").toBeGreaterThan(
      0,
    );
    const reworded = block.map((line, index) =>
      outside.has(index) && proseOf(line) !== ""
        ? " * A size rule stated in words this test cannot know in advance."
        : line,
    );
    expect(reworded).not.toEqual(block);
    expect(carriesInvariant(reworded, sentence)).toBe(true);
  });

  it("goes red when the invariant sentence itself is rewritten or dropped", () => {
    const block = blockAbove("run/dispatch/child.ts", "Child");
    // The sentence spans a soft wrap in the source, so the arm rewords a fragment of it and
    // lets the fold do the joining: the rewritten block no longer carries the sentence.
    const rewritten = block.map((line) => line.replace("it never", "it always"));
    expect(rewritten).not.toEqual(block);
    expect(carriesInvariant(rewritten, SLICE_INVARIANTS[6]?.sentence ?? "")).toBe(false);
    expect(carriesInvariant([], SLICE_INVARIANTS[6]?.sentence ?? "")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// ② the depth criterion
// ---------------------------------------------------------------------------

/** The one-field value type the return-type arm hands back — a method whose signature ends in an
 *  object type rather than in a bare name. */
interface Stamp {
  readonly count: number;
}

/** The prototype's function-valued members — one candidate row. The constructor is not a row,
 *  an accessor carries no `value` and so is not a row, and an injected collaborator is an
 *  instance field and so never reaches the prototype. */
const rowsOf = (entry: { readonly prototype: object }): readonly string[] =>
  Object.getOwnPropertyNames(entry.prototype).filter((name) => {
    if (name === "constructor") return false;
    return typeof Object.getOwnPropertyDescriptor(entry.prototype, name)?.value === "function";
  });

/** The three quote characters a source's literals open with — a brace or a paren inside one is
 *  text, never structure. */
const QUOTES = new Set(['"', "'", "`"]);

/** The index just past the comment opening at `start` — a line comment or a block one. */
const pastComment = (source: string, start: number): number => {
  if (source[start + 1] === "/") {
    const end = source.indexOf("\n", start);
    return end === -1 ? source.length : end + 1;
  }
  const end = source.indexOf("*/", start + 2);
  return end === -1 ? source.length : end + 2;
};

/** The index just past the quoted literal opening at `start`. */
const pastLiteral = (source: string, start: number): number => {
  const quote = source[start] ?? "";
  let index = start + 1;
  while (index < source.length) {
    if (source[index] === "\\") {
      index += 2;
      continue;
    }
    if (source[index] === quote) return index + 1;
    index += 1;
  }
  return source.length;
};

/** The index of the `)` closing the source's PARAMETER list — the first one where the depth the
 *  opening `(` began returns to zero. Scanning rather than `indexOf(")")` keeps a parameter's own
 *  braces inside the signature they belong to: `acquire(record, options = {})` is one signature,
 *  not a body that starts inside the argument list. */
const signatureEndOf = (source: string): number => {
  let index = source.indexOf("(");
  let depth = 0;
  while (index !== -1 && index < source.length) {
    const char = source[index] ?? "";
    if (char === "/" && (source[index + 1] === "/" || source[index + 1] === "*")) {
      index = pastComment(source, index);
    } else if (QUOTES.has(char)) {
      index = pastLiteral(source, index);
    } else {
      if (char === "(") depth += 1;
      if (char === ")") {
        depth -= 1;
        if (depth === 0) return index;
      }
      index += 1;
    }
  }
  return -1;
};

/** The index of the `}` matching the `{` at `open`, counting structure only. */
const closingBraceOf = (source: string, open: number): number => {
  let index = open;
  let depth = 0;
  while (index < source.length) {
    const char = source[index] ?? "";
    if (char === "/" && (source[index + 1] === "/" || source[index + 1] === "*")) {
      index = pastComment(source, index);
    } else if (QUOTES.has(char)) {
      index = pastLiteral(source, index);
    } else {
      if (char === "{") depth += 1;
      if (char === "}") {
        depth -= 1;
        if (depth === 0) return index;
      }
      index += 1;
    }
  }
  return -1;
};

/** One row's body as the entry file writes it: `Function.prototype.toString` answers a class
 *  method's source, so the body is what sits between the two braces that bound it — the last
 *  character of the source is the body's own `}`, and the `{` whose matching `}` is that one
 *  opens it. The search begins after the signature's closing paren, so a parameter carrying an
 *  object type (`options: { readonly recover?: boolean } = {}`) no longer lends its brace to the
 *  cut, and a candidate `{` that closes before the last character — an object return type — is
 *  passed over. Residual limit, stated rather than implied: a regex literal holding an unbalanced
 *  brace or paren would still mislead the scan, and no entry class in this tree writes one. */
const bodyOf = (entry: { readonly prototype: object }, row: string): string => {
  const method = (entry.prototype as Record<string, unknown>)[row];
  if (typeof method !== "function") return "";
  const source = method.toString();
  const end = source.replace(/\s+$/, "").length - 1;
  if (source[end] !== "}") return "";
  const from = signatureEndOf(source) + 1;
  for (let open = source.indexOf("{", from); open !== -1 && open < end; ) {
    if (closingBraceOf(source, open) === end) {
      return source
        .slice(open + 1, end)
        .replace(/\s+/g, " ")
        .trim();
    }
    open = source.indexOf("{", open + 1);
  }
  return "";
};

/** A hand-off row's body: one `return`, one statement — the method hands a single value back and
 *  the entry contributes nothing but the call. A body that also loops, switches or catches
 *  carries a second `;`, so it implements its row in place and is not a hand-off. */
const HAND_OFF = /^return [^;]*;$/;

/** Whether one row hands its work to another owner. The judgment is DERIVED from the entry
 *  class's own bodies: a name list of own rows is a second copy of the entry, and it stops
 *  seeing a hand-off the moment that hand-off borrows an excluded name (`report` inside `run/`,
 *  say), which is a row the depth bound would then never count. */
const isHandOff = (entry: { readonly prototype: object }, row: string): boolean =>
  HAND_OFF.test(bodyOf(entry, row));

/** The rows that forward to a module — the hand-offs. */
const forwardedRowsOf = (entry: { readonly prototype: object }): readonly string[] =>
  rowsOf(entry).filter((row) => isHandOff(entry, row));

/** The entry's OWN rows — the behaviours the entry implements itself rather than handing over.
 *  On the surface door that is `run` · `report` · `progress`: rows, but not forwarders, which
 *  is why the criterion keeps them out of the numerator. */
const ownRowsOf = (entry: { readonly prototype: object }): readonly string[] =>
  rowsOf(entry).filter((row) => !isHandOff(entry, row));

/** One slice's non-test modules, the entry's own file excluded: the entry is where the rows
 *  live, not a module that backs them. */
const implementationFilesOf = (slice: string): readonly string[] => {
  const root = path.join(SRC, slice);
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)))
    .filter((rel) => !rel.includes("__tests__"))
    .filter((rel) => rel.split(path.sep).join("/") !== "index.ts");
};

/** One slice's entry face and its folder. */
interface SliceDepth {
  readonly slice: string;
  readonly entry: { readonly prototype: object };
  readonly name: string;
}

const SLICE_DEPTHS: readonly SliceDepth[] = [
  { slice: "env", entry: Env, name: "Env" },
  { slice: "docs", entry: Documents, name: "Documents" },
  { slice: "run", entry: Run, name: "Run" },
  { slice: "surface", entry: Cli, name: "Cli" },
];

/** The criterion: a slice's HAND-OFF rows never outnumber the modules that back them. The rows
 *  the entry implements itself are out of the numerator by derivation, so an entry's own surface
 *  cannot stand in for a forwarder that has no module behind it.
 *
 *  The bound is a count of hand-offs against a count of modules, not a per-row backing map, so a
 *  slice with spare modules keeps a margin: `surface/` is the tight one at 17 hand-offs against
 *  19 modules, which is what leaves the last arm something to overflow. A wider margin is a
 *  wider blind spot and belongs stated here rather than implied by a constant. */
const exceedsDepth = (forwarded: readonly string[], files: readonly string[]): boolean =>
  forwarded.length > files.length;

describe("a slice's entry forwards one row per module, never more", () => {
  for (const row of SLICE_DEPTHS) {
    it(`${row.slice}/#${row.name} stays within its own implementation count`, () => {
      const forwarded = forwardedRowsOf(row.entry);
      const files = implementationFilesOf(row.slice);
      expect(files.length, `${row.slice}/ backs nothing — the read is not empty`).toBeGreaterThan(
        0,
      );
      expect(
        forwarded.length,
        `${row.slice}/#${row.name} forwards ${forwarded.join(", ")}`,
      ).toBeLessThanOrEqual(files.length);
    });
  }

  it("counts prototype functions only — not the constructor, an accessor, an injected field", () => {
    const rows = rowsOf(Cli);
    expect(rows).not.toContain("constructor");
    // An accessor is on the prototype and is NOT a row: `get program` is the builder
    // implementation's read-only handle, not a line of its own.
    expect(Object.getOwnPropertyDescriptor(Cli.prototype, "program")?.get).toBeTypeOf("function");
    expect(rows).not.toContain("program");
    // An injected collaborator is an instance field, so it never reaches the prototype.
    const injected = Object.keys(new Cli());
    expect(injected.length).toBeGreaterThan(0);
    for (const field of injected) expect(rows).not.toContain(field);
  });

  it("finds the entry's own rows by their bodies, and its hand-offs beside them", () => {
    // The facade's command / output / progress rows ARE rows — they are simply not forwarders,
    // and the derived set is what says so: each one's body implements the row in place, while a
    // one-line delegation sits in the forwarded set instead.
    const own = ownRowsOf(Cli);
    for (const row of ["run", "report", "progress"]) expect(own).toContain(row);
    expect(forwardedRowsOf(Cli)).not.toContain("run");
    expect(forwardedRowsOf(Cli)).toContain("capsuleRows");
    expect(own).not.toContain("capsuleRows");
  });

  it("counts a hand-off that borrows an own row's name — the name is not the judgment", () => {
    // The shape the typed-over exclusion missed: a slice whose hand-off is spelled `report`, a
    // name that used to be dropped from the numerator in EVERY slice. The derivation reads the
    // body, so the borrowed name changes nothing.
    const inner = { report: (): number => 0, progress: (): number => 0 };
    class Borrowing {
      readonly #inner = inner;
      report(): number {
        return this.#inner.report();
      }
      progress(): number {
        return this.#inner.progress();
      }
    }
    expect(forwardedRowsOf(Borrowing)).toEqual(["report", "progress"]);
    expect(ownRowsOf(Borrowing)).toEqual([]);
  });

  it("reads a body past the braces its signature and its return type bring", () => {
    // Two shapes the tree already writes. The first is `run/dispatch/inflight.ts#InFlight#acquire`'s
    // own signature: `options: { readonly recover?: boolean } = {}` puts a brace inside the
    // parameter list, so a cut at the source's first brace lands in the signature and the
    // delegation stops matching. The second is an object return type — a `{` before the body's
    // own, whose matching `}` is not the source's last character.
    const inner = { report: (): Stamp => ({ count: 1 }), progress: (): number => 0 };
    class Shaped {
      readonly #inner = inner;
      report(_options: { readonly loud?: boolean } = {}): Stamp {
        return this.#inner.report();
      }
      progress(): number {
        return this.#inner.progress();
      }
    }
    expect(forwardedRowsOf(Shaped)).toEqual(["report", "progress"]);
    expect(ownRowsOf(Shaped)).toEqual([]);
    expect(bodyOf(Shaped, "report")).toBe("return this.#inner.report();");
  });

  it("goes red one row past the count, and green when that row's module lands with it", () => {
    const forwarded = forwardedRowsOf(Cli);
    const files = implementationFilesOf("surface");
    // `surface/` sits closest to its own count of the four slices, which is where the boundary
    // arm can still bite. The overflow is derived from the gap rather than typed, so the arm
    // keeps measuring the criterion instead of a remembered slack.
    const slack = files.length - forwarded.length;
    const overflow = Array.from({ length: slack + 1 }, (_, index) => `unbackedRow${index}`);
    expect(exceedsDepth(forwarded, files)).toBe(false);
    expect(exceedsDepth([...forwarded, ...overflow], files)).toBe(true);
    expect(exceedsDepth([...forwarded, ...overflow], [...files, "render/extra.ts"])).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// ③ the three deletability registrations
// ---------------------------------------------------------------------------

/** One unit family's two spellings: the rows its registration face holds, and the units
 *  those rows register. Deleting one unit must cost exactly its own row. */
interface Registration {
  readonly family: string;
  readonly rows: () => readonly string[];
  readonly units: () => readonly string[];
}

/** The rows a face holds with no unit behind them, and the units no row registers. */
const unbalanced = (registration: Registration): readonly string[] => {
  const rows = new Set(registration.rows());
  const units = new Set(registration.units());
  return [
    ...[...rows]
      .filter((row) => !units.has(row))
      .map((row) => `${registration.family}: row ${row}`),
    ...[...units]
      .filter((unit) => !rows.has(unit))
      .map((unit) => `${registration.family}: unit ${unit}`),
  ];
};

/** The command folder's modules that are NOT shells: the declaration table every shell reads,
 *  the projection that joins it, and the two readers the version face owns — the manifest read
 *  and the update check behind the version bytes. Every name here is a module a shell reads,
 *  never a verb; the roster is stated once, and a further non-shell module is a row this list
 *  gains rather than a rule the arm relaxes. */
const NON_SHELL_MODULES: readonly string[] = [
  "declare.ts",
  "projection.ts",
  "version-check.ts",
  "version-source.ts",
];

/** The shells on disk — one file per command verb. */
const shellFiles = (): readonly string[] =>
  readdirSync(path.join(SRC, "surface", "commands"))
    .filter((name) => name.endsWith(".ts"))
    .filter((name) => !NON_SHELL_MODULES.includes(name))
    .map((name) => name.slice(0, -".ts".length))
    .sort();

/** The shell roster the declaration declares — every group flattened to its members, plus
 *  the leaf-command top-level nodes (`leaves` are no shell files). */
/** The shell file that serves one declared member: the decision group's `land` member rides
 *  the group's own shell module (`surface/commands/decision.ts`), so this is the ONE alias
 *  between a declared command name and the file that implements it. */
const SHELL_FILE_OF: Readonly<Record<string, string>> = { land: "decision" };

const shellRoster = (): readonly string[] =>
  CLI_COMMANDS.flatMap((command) => command.members ?? [command])
    .map((command) => SHELL_FILE_OF[command.name] ?? command.name)
    .sort();

/** The command shells: the flattened declaration's row set and the shell files are the
 *  same set. */
const SHELL_REGISTRATION: Registration = {
  family: "command shells",
  rows: shellRoster,
  units: shellFiles,
};

/** The two scope bases a strategy class sits under — `Invariant` for the doc rows,
 *  `LedgerRuleBase` for the ledger rows. Neither is itself a strategy. */
const STRATEGY_BASES: readonly (abstract new () => object)[] = [
  invariants.Invariant,
  invariants.LedgerRuleBase,
];

/** Whether one export of the judging module is a strategy class — a function whose prototype
 *  sits under a scope base. The bases themselves, the abstract helper types and the value
 *  classes the family happens to export all fail this test for their own reason. */
const isStrategyClass = (declared: unknown): boolean => {
  if (typeof declared !== "function") return false;
  if (STRATEGY_BASES.some((base) => (declared as unknown) === base)) return false;
  const prototype = (declared as unknown as { readonly prototype: object }).prototype;
  return STRATEGY_BASES.some((base) => prototype instanceof base);
};

/** The strategy roster the judging module DECLARES, read off that module's own export table.
 *  A strategy's `name` is verbatim its rule id, so this roster compares to the registry's ids
 *  name for name — and because it is a DIFFERENT source, a deleted row leaves its class
 *  standing here and the orphan is named. */
const strategyRoster = (): readonly string[] => {
  const roster: string[] = [];
  for (const declared of Object.values(invariants) as readonly unknown[]) {
    if (!isStrategyClass(declared)) continue;
    const strategy = new (declared as new () => { readonly name: string })();
    roster.push(strategy.name);
  }
  return roster.sort();
};

/** The judging family: the registry's row set and the strategies the judging module declares,
 *  the same set spelled twice by two different sources. */
const RULE_REGISTRATION: Registration = {
  family: "judging rules",
  rows: () => RULE_REGISTRY.map((row) => row.id).sort(),
  units: strategyRoster,
};

/** One board tree-fact ROW and the word that labels it. The cells are the `BoardFacts` keys,
 *  so the roster is type-checked against them, never a free list — and one cell may print MORE
 *  than one row: `crashed` prints `died:` and `blocked:`, so it answers two entries, one per
 *  printed line. A single entry answering a joined string stands for neither row: emptying one
 *  family's label would leave that string non-empty and the gate green. */
interface BoardFactRow {
  readonly cell: keyof BoardFacts;
  readonly word: () => string;
}

const BOARD_FACT_ROWS: readonly BoardFactRow[] = [
  { cell: "orphans", word: () => WORDS.board.facts.orphan.label },
  { cell: "crashed", word: () => WORDS.board.facts.died.label },
  { cell: "crashed", word: () => WORDS.board.facts.blocked.label },
  { cell: "refusal", word: () => WORDS.refusal.token },
];

/** The cells whose word row is absent or empty — the row the deletion would cost. */
const unworded = (rows: readonly BoardFactRow[]): readonly string[] =>
  rows.filter((row) => row.word().trim() === "").map((row) => row.cell);

describe("deleting one unit costs exactly its own registration row", () => {
  it("keeps the command shells and `CLI_COMMANDS` the same set, both ways", () => {
    expect(unbalanced(SHELL_REGISTRATION)).toEqual([]);
    // The red arm: a shell file gone while its row still registers it names that one row.
    const missing = {
      ...SHELL_REGISTRATION,
      units: () => shellFiles().filter((verb) => verb !== "board"),
    };
    expect(unbalanced(missing)).toEqual(["command shells: row board"]);
  });

  it("keeps the rule registry's row set and its strategy classes the same set", () => {
    expect(unbalanced(RULE_REGISTRATION)).toEqual([]);
    // The arm the plan names: the ROW is gone while its strategy class still stands. The units
    // side reads the declaring module, so the class outlives the deletion and is named here —
    // one orphan, no more, and the *other* direction is silent. Had both sides been mapped from
    // `RULE_REGISTRY`, this arm would read [] and confirm nothing.
    const missing = {
      ...RULE_REGISTRATION,
      rows: () =>
        RULE_REGISTRY.filter((row) => row.id !== "presence")
          .map((row) => row.id)
          .sort(),
    };
    expect(unbalanced(missing)).toEqual(["judging rules: unit presence"]);
    // The mirror arm: the class is gone while its row still registers it.
    const orphanless = {
      ...RULE_REGISTRATION,
      units: () => strategyRoster().filter((name) => name !== "presence"),
    };
    expect(unbalanced(orphanless)).toEqual(["judging rules: row presence"]);
    // The neighbour arm: one added row plus its class keeps the two sides level.
    const extended = {
      ...RULE_REGISTRATION,
      rows: () => [...RULE_REGISTRY.map((row) => row.id), "an-added-rule"].sort(),
      units: () => [...strategyRoster(), "an-added-rule"].sort(),
    };
    expect(unbalanced(extended)).toEqual([]);
  });

  it("gives each board tree-fact cell its own word row", () => {
    // Every `BoardFacts` cell is answered by at least one entry — the roster's cells, read as a
    // set, are the declared key set.
    expect([...new Set(BOARD_FACT_ROWS.map((row) => row.cell))].sort()).toEqual([
      "crashed",
      "orphans",
      "refusal",
    ]);
    expect(unworded(BOARD_FACT_ROWS)).toEqual([]);
    // The red arm: ONE family's word emptied while its fact cell still stands names that cell.
    // The split roster is what makes this arm red — the joined string it replaced stayed
    // non-empty whenever the OTHER family's label survived.
    const died = WORDS.board.facts.died.label;
    const missing = BOARD_FACT_ROWS.map((row) =>
      row.word() === died ? { ...row, word: (): string => "" } : row,
    );
    expect(unworded(missing)).toEqual(["crashed"]);
  });

  it("answers one roster entry per stop-word row the board prints", () => {
    // The `crashed` cell prints two rows, so the roster names two — and that count is read off a
    // RENDERED board, never typed beside the roster: the fixture carries one cell in each family,
    // so each entry's word must label exactly one printed row. A single entry answering a joined
    // string labels no printed row at all.
    const words = new Words({ clock: new Clock(() => 0) });
    const crashed: readonly CrashedRound[] = [
      { line: "branch", op: "implement", cycle: 1, attempt: 1, cause: "signal", family: "died" },
      {
        line: "branch",
        op: "fix",
        cycle: 1,
        attempt: 1,
        cause: "round-blocked",
        family: "blocked",
      },
    ];
    const value: BoardValue = {
      slug: "p54",
      rows: [],
      facts: { orphans: [], crashed, refusal: { kind: "absent" } },
      observed: [],
      current: null,
    };
    const printed = new BoardView(words, new RouteRenderer(words)).render(value);
    const rosterWords = BOARD_FACT_ROWS.filter((row) => row.cell === "crashed").map((row) =>
      row.word(),
    );
    // The roster's crash entries ARE the board's two family rows, in the block's printed order.
    expect(rosterWords).toEqual([WORDS.board.facts.died.label, WORDS.board.facts.blocked.label]);
    for (const word of rosterWords) {
      expect(printed.filter((line) => line.startsWith(`  ${word} `))).toHaveLength(1);
    }
  });
});

// ---------------------------------------------------------------------------
// ④ the declared-type narrowing's one home
// ---------------------------------------------------------------------------

/** The narrowing IDIOM, in the spelling the tree writes it — a `DOC_TYPE_VALUES` membership
 *  read. The scan names the idiom rather than the files that carry it today, so a reader added
 *  under `surface/` or `run/` enters the set without this test being edited. */
const NARROWING_IDIOM = "DOC_TYPE_VALUES as readonly string[]).includes";

/** The one module the scan allows to keep the idiom outside the docs slice: the dispatch face
 *  narrows the `TargetType` word a CALLER handed it, not a document's declared text, so its
 *  subject is a different question and it carries its own sentence. */
const NARROWING_OUTSIDE_DOCS: readonly string[] = ["run/dispatch/values.ts"];

/** One module under the scan's own coordinate: its `src`-relative path and its text. The pair
 *  is what lets the red arm place a second reader without a file existing on disk. */
interface ModuleText {
  readonly rel: string;
  readonly text: string;
}

/** Every non-test `src`-relative `.ts` module, minus the one tree the caller's own question
 *  treats as home — the scan basis both one-home arms read. */
const srcModulesOutside = (home: string): readonly ModuleText[] =>
  readdirSync(SRC, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) =>
      path.relative(SRC, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"),
    )
    .filter((rel) => !rel.includes("__tests__"))
    .filter((rel) => !rel.startsWith(home))
    .map((rel) => ({ rel, text: textOf(rel) }));

/** Every non-test `src`-relative `.ts` module OUTSIDE the docs slice. */
const modulesOutsideDocs = (): readonly ModuleText[] => srcModulesOutside("docs/");

/** The modules that narrow with the idiom, in path order. */
const narrowingModules = (modules: readonly ModuleText[]): readonly string[] =>
  modules
    .filter((module) => module.text.includes(NARROWING_IDIOM))
    .map((module) => module.rel)
    .sort();

describe("the declared-type narrowing lives in the docs slice alone", () => {
  it("narrows a document's declared text in one home, with the named exception elsewhere", () => {
    expect(narrowingModules(modulesOutsideDocs())).toEqual([...NARROWING_OUTSIDE_DOCS]);
    // The home itself narrows: a reader that stopped reading the membership would answer every
    // string as a type, and its own module would leave this set.
    const home = {
      rel: "docs/identity/declared-type.ts",
      text: textOf("docs/identity/declared-type.ts"),
    };
    expect(narrowingModules([home])).toEqual(["docs/identity/declared-type.ts"]);
  });

  it("takes a second reader placed anywhere else, under a name this test never mentions", () => {
    // The red arm: the idiom in a module the scan has no allowlist entry for. The text is the
    // home's own bytes, so the arm measures the SCAN rather than a fixture's prose.
    const added: ModuleText = {
      rel: "surface/render/declared-type.ts",
      text: textOf("docs/identity/declared-type.ts"),
    };
    expect(narrowingModules([...modulesOutsideDocs(), added])).toEqual(
      [...NARROWING_OUTSIDE_DOCS, added.rel].sort(),
    );
  });
});

// ---------------------------------------------------------------------------
// ⑤ the plan-block extraction's one home
// ---------------------------------------------------------------------------

/** The throwing read, in the spelling the tree writes it. The scan names the idiom rather than
 *  the files that carry it today, so a fourth copy enters the reading without this test being
 *  edited to look for it. */
const PARSE_CALL = "TaskBlocks.parse(";

/** The nullable extraction IDIOM: a `try` whose block answers the parse and whose `catch`
 *  answers `null` — the shape the docs slice owns. Bounded to one statement each side, because
 *  the idiom is one call answered two ways, never a `try` that happens to sit near a parse. */
const NULLABLE_PARSE = /try\s*\{[^{}]*TaskBlocks\.parse\([^{}]*\}\s*catch\s*\{[^{}]*return null/;

/** The modules that deliberately keep a THROWING read outside the docs slice's judging segment:
 *  each one owns the rejection its caller answers — the frozen comparison, the frozen read's
 *  first half, and the brief's render read. They are reported, never accused: reaching for the
 *  nullable entry instead would move a refusal out of the layer that can name it. */
const THROWING_READERS: readonly string[] = [
  "run/advance/lifecycle.ts",
  "run/advance/reads.ts",
  "surface/render/brief.ts",
];

/** The modules that call the block grammar's parse, in path order. */
const parseCallModules = (modules: readonly ModuleText[]): readonly string[] =>
  modules
    .filter((module) => module.text.includes(PARSE_CALL))
    .map((module) => module.rel)
    .sort();

/** The modules that write the nullable extraction themselves, in path order. */
const nullableExtractionModules = (modules: readonly ModuleText[]): readonly string[] =>
  modules
    .filter((module) => NULLABLE_PARSE.test(module.text))
    .map((module) => module.rel)
    .sort();

describe("the plan-block extraction lives in the docs slice alone", () => {
  it("leaves the throwing read to the readers that own its rejection, and to no fourth site", () => {
    expect(parseCallModules(srcModulesOutside("docs/judging/"))).toEqual(
      [...THROWING_READERS].sort(),
    );
  });

  it("answers null in one home and nowhere outside the docs slice", () => {
    expect(nullableExtractionModules(srcModulesOutside("docs/"))).toEqual([]);
    // The home itself writes the idiom: a home that threw instead of answering `null` would
    // leave this set empty, so the zero above measures an idiom the tree still carries.
    const home: ModuleText = {
      rel: "docs/judging/task-graph.ts",
      text: textOf("docs/judging/task-graph.ts"),
    };
    expect(nullableExtractionModules([home])).toEqual([home.rel]);
  });

  it("names a rebuilt extraction wherever the scan reads it", () => {
    // The red arm: a call site writes its own `try`/`catch` again. The text is the home's own
    // bytes, so the arm measures the SCAN rather than a fixture's prose.
    const rebuilt: ModuleText = {
      rel: "run/advance/frame.ts",
      text: textOf("docs/judging/task-graph.ts"),
    };
    expect(nullableExtractionModules([...srcModulesOutside("docs/"), rebuilt])).toEqual([
      rebuilt.rel,
    ]);
  });

  it("stays quiet on a module that only reads the entry", () => {
    // The neighbour arm: calling the entry is not a second home, and the entry's own name says
    // nothing about the grammar — the reading is the SHAPE, never the call.
    const reader: ModuleText = {
      rel: "run/advance/frame.ts",
      text: "const blocks = TaskGraph.blocksOrNull(text);",
    };
    expect(parseCallModules([reader])).toEqual([]);
    expect(nullableExtractionModules([reader])).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// ⑥ the judgment input's one wiring
// ---------------------------------------------------------------------------

/** The wiring IDIOM — the object cell that carries the plan's topological layers onto the
 *  judgment input, in the spelling the tree writes it. The scan names the CELL rather than
 *  the files that carry it today, so a shell or a read that wires the layers itself enters
 *  the reading without this test being edited to look for it. */
const LAYER_WIRING = "taskLayers:";

/** The one module the wiring lives in — the document slice's assembly entry, beside the
 *  `JudgeInput` shape it fills. */
const WIRING_HOME = "docs/judging/judge.ts";

/** The modules that wire the layers, in path order. */
const wiringModules = (modules: readonly ModuleText[]): readonly string[] =>
  modules
    .filter((module) => module.text.includes(LAYER_WIRING))
    .map((module) => module.rel)
    .sort();

describe("the judgment input's layer wiring lives in the docs slice alone", () => {
  it("wires the plan's layers in one home, and in no module outside the judging segment", () => {
    // `run/advance/reads.ts` and the composition root both assemble a judgment input; neither
    // may spell the layer cell, or a caller that missed one of them would hand the
    // layer-reading rule an empty set and read it as a pass.
    expect(wiringModules(srcModulesOutside("docs/judging/"))).toEqual([]);
    // The home itself wires: an entry that stopped filling the cell would leave this set
    // empty, so the zero above measures a wiring the tree still carries.
    const home: ModuleText = { rel: WIRING_HOME, text: textOf(WIRING_HOME) };
    expect(wiringModules([home])).toEqual([WIRING_HOME]);
  });

  it("names a rebuilt wiring wherever the scan reads it", () => {
    // The red arm: the layer cell written back into the advance reads. The text is the home's
    // own bytes, so the arm measures the SCAN rather than a fixture's prose.
    const rebuilt: ModuleText = { rel: "run/advance/reads.ts", text: textOf(WIRING_HOME) };
    expect(wiringModules([...srcModulesOutside("docs/judging/"), rebuilt])).toEqual([rebuilt.rel]);
  });

  it("stays quiet on a module that only calls the entry", () => {
    // The neighbour arm: handing the graph over is not a second wiring — the reading is the
    // CELL, never the call.
    const reader: ModuleText = {
      rel: "run/advance/reads.ts",
      text: "const input = judgeInputOf(docKey, path, content, graph);",
    };
    expect(wiringModules([reader])).toEqual([]);
  });
});
