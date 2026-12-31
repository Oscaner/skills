// packages/kairos/tests/self-review-obligations.test.ts — the consumer-surface pins for the
// discipline clauses. The obligations are instruction prose, so they live on the shipped face
// and nowhere else in the engine:
//
//   ① THE INTENT WINDOW (×1, `cdd-writing-docs`) — the family's one approval stop is the
//      `intent-window` node, and the discipline lives in the document writer alone: the author is
//      the only party who answers, an empty answer is not a continue and still waits, the
//      author's continue authorizes the engine's `next:` face along the whole phase line to
//      closure, and the window is no approval of the content;
//   ② THE WRITE AUTHORITY (×3) — the three flows that dispatch the first NEXT-loop round
//      (`cdd-writing-docs` / `cdd-plan` / `cdd-dev`) state the three-way split (creation to
//      the orchestrator, content-face amendment to the dispatched round, structure face
//      to the orchestrator alone);
//   ③ THE ROUND-LOG pointer (×1, `cdd-dev`) — where the dispatch child's output lands
//      and which line names that path on failure;
//   ④ ZERO RESTATEMENT — no shipped consumer file outside the code face's own procedure
//      re-words the severity rubric's code-face tier prose (whose one home is `cdd-code-review`:
//      its entry's calibration block and its type files' tier rows), so the surface carries no
//      second copy to drift. The scan reads every other skill's `SKILL.md` AND the type files
//      its review procedure ships. The calibration TAIL is not on that list: it moved into the
//      document review procedure's own block (⑨), so its phrases have a shipped home and are no
//      longer the engine's alone;
//   ⑤ THE ID RESOLUTION (one direction) — every discipline id a writing flow cites at its
//      declared citation site must resolve in the review procedure's own id block, which is the
//      id's one definition home. The site is a POSITION, not a token: a kebab word anywhere else
//      in the flow is never read, so an ordinary name (a route station, a mode) needs no entry
//      anywhere. The block may carry ids no flow cites: a discipline is cited where a step binds
//      to it, so equality between the two sides is never the fact;
//   ⑥ THE TWO MODES (×2, `cdd-docs-review` · `cdd-code-review`) — each procedure states its two
//      modes as two `### ` disciplines, and the split is asserted as a pair: the dispatch mode
//      names the carrier (`OUTPUT_HANDOFF`) and hands the status to the engine, the author-side
//      mode names neither, the clauses both modes share name no carrier at all, and neither mode
//      prints;
//   ⑦ THE SEVERITY / LENS SPLIT (×2, `cdd-docs-review` · `cdd-code-review`) — the label set is
//      per-type and lives in the type file; severity has one home per face family and neither
//      home is a type file: a document finding is graded by the document procedure's own
//      calibration block, a code finding by the code procedure's calibration block in its entry.
//      Both procedures' severity sources name their own procedure's block and no type file path,
//      and each type file of both procedures declares that type's lens words while neither entry
//      declares any;
//   ⑧ THE TYPE FILE SELECTOR (×2, `cdd-docs-review` · `cdd-code-review`) — the criteria leave the
//      prompt, so the type file is the only place a round reads its criteria from. Three
//      structural facts keep that reachable for both procedures: the type directory holds
//      exactly the declared set (the document procedure's type files and the code procedure's),
//      each procedure's reading node — `read-target` on the document face, `read-scope` on the
//      code face — names `types/<TARGET_TYPE>.md` with no mapping table beside it, and each file
//      opens by naming the type it serves. A deleted pointer or a renamed file reddens here
//      instead of reaching a published pair whose every round starts with no criteria.
//
//   ⑨ THE CALIBRATION CLAUSE (×1, `cdd-docs-review`) — the document face's calibration lives
//      in the `The document face's calibration` discipline, once: its `Rule` states the stance
//      and names where the rest of the clause sits, and that rest is the `## Invariants` rows
//      `I7`–`I14` read by id. The shipped directory carries no sentence sending the scale back
//      to the prompt or to the engine. The scan's domain is the whole shipped directory, not
//      the entry file: a type file that kept the old pointer would tell its round to grade with
//      a scale nobody reads.
//
//   ⑩ THE REPAIR-PROGRAM POINTER (×1, `cdd-dev`) — the `NEXT-LOOP` hub is where a
//      `needs-document-edit` row leaves the round for the orchestrator's own hand, so that
//      node — and no whole-file read a sibling node could satisfy — names the document face's
//      repair skill once, in backticks. One pointer: the program's own entry is
//      its content's home, and the hub says only where the row is landed.
//
// Zero module-level bare functions — the reader is a class (the repo's zero-`function`
// discipline applies to the kairos test plane too).

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { DOC_TYPE_VALUES, type DocType } from "../../cdd-engine/src/docs/identity/types.ts";
import { KAIROS_PROFILE } from "./anatomy-profile.ts";
import { sectionBodyOf, subsectionBodyOf } from "./helpers.ts";

/** The shipped skills root — every pinned file resolves under it. */
const SKILLS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../skills");

/** The skill roster this pin reads — derived from the kairos anatomy profile, never a
 *  second member table. Sorted, because the arms compare `carrying`'s result against
 *  `.sort()`-ed owner lists; the order is that comparison's declaration, not an accident. */
const ROSTER = Object.keys(KAIROS_PROFILE.roster).sort();

/** The flows that author + dispatch the first NEXT-loop round (§7.2's three landing
 *  points) — the write authority's three carriers. */
const DISPATCH_OWNERS = ["cdd-writing-docs", "cdd-plan", "cdd-dev"] as const;

/** The authoring flows whose `run-cdd-docs-review-session` node imports the review procedure
 *  instead of restating its obligations. */
const SELF_REVIEW_IMPORTERS = ["cdd-writing-docs", "cdd-plan"] as const;

/** The flows that CITE a discipline id — the reference side of the one-directional check.
 *  `cdd-design` is here because its grilling node names `alternatives-before-design`; a pair
 *  of writer flows alone would leave that citation unwatched. */
const CITING_SKILLS = ["cdd-design", "cdd-plan", "cdd-writing-docs"] as const;

/** The document review skill, in the backticked name form the shipped prose writes: the
 *  authoring flows import it by bare skill name, never by a harness slash spelling. */
const DOCS_REVIEW_SKILL = "`cdd-docs-review`";

/** The document face's repair skill, in the same name form: the executor's hub hands the
 *  document a round and a row, so the program a document round or the orchestrator's own hand
 *  reads has to be nameable from `cdd-dev`. */
const DOCS_FIX_SKILL = "`cdd-docs-fix`";

/** The pinned surface tokens — one spelling per obligation (the shipped word face). The two
 *  discipline tokens are the `### ` titles themselves: a discipline is one block with one
 *  title, so the title is what a pin reads and a bolded lead-in inside a paragraph is not. */
const TOKENS = {
  intentWindow: "### Intent window",
  writeAuthority: "### Write authority",
  roundLog: ".kairos/cdd/<slug>/logs/",
  blockedChannel: "`CDD_BLOCKED`",
} as const;

/** The Intent window discipline's one title — the check that it lives in the document writer alone
 *  reads it as a `### ` discipline block, never as a bolded lead-in inside a paragraph. */
const INTENT_WINDOW_OWNER = "cdd-writing-docs";

/** The clauses the discipline states, each read inside its own block: the sole answering party,
 *  the empty answer that still waits, the continue that authorizes the engine's `next:` face to
 *  closure, and the window that is no approval of the content. */
const INTENT_WINDOW_CLAUSES = [
  "the author is the only party in this flow who answers",
  "An empty answer is not a continue and still waits",
  "authorizes the engine's `next:` face",
  "to closure",
  "is not an approval of the content",
] as const;

/** The section the discipline pins read — the one home of a discipline title. A token read on
 *  the whole file would let another section answer a pin the discipline itself must carry. */
const DISCIPLINE_SECTION = "## Disciplines";

/** The severity rubric's anchor phrases — the CODE-FACE tier prose, whose one home is the code
 *  face's own procedure (`cdd-code-review`); a consumer file outside that procedure repeating
 *  any of them has shipped a second copy. The calibration tail is deliberately not here: it
 *  moved into the document review procedure's own block, so its phrases have a shipped home of
 *  their own. */
const RUBRIC_RESTATEMENTS = ["declared acceptance gate", "a legal input escapes"];

/** The two review procedures that ship type files — the document face's and the code face's.
 *  One reader covers both, so the type-file views have no second owner. */
const DOC_TYPE_PROCEDURE = "cdd-docs-review";
const CODE_FACE_PROCEDURE = "cdd-code-review";
const TYPE_PROCEDURES = [DOC_TYPE_PROCEDURE, CODE_FACE_PROCEDURE] as const;

type ReviewProcedure = (typeof TYPE_PROCEDURES)[number];

/** The two `### ` discipline titles each procedure states its two modes under — the boundary this
 *  pin reads. `dispatch` is the mode a review round runs in, `authorSide` the checklist a
 *  writing flow holds itself to before submitting. */
const MODE_HEADS: Readonly<
  Record<ReviewProcedure, { readonly dispatch: string; readonly authorSide: string }>
> = {
  [DOC_TYPE_PROCEDURE]: {
    dispatch: "### Dispatch round",
    authorSide: "### Author-side self-check",
  },
  [CODE_FACE_PROCEDURE]: {
    dispatch: "### Dispatch review round",
    authorSide: "### Code author-side self-check",
  },
};

/** The round's findings carrier — a path only the dispatch mode may name. */
const CARRIER_TOKEN = "OUTPUT_HANDOFF";

/** The status vocabulary — the engine's to speak, never a mode's own claim. */
const STATUS_TOKENS = ["APPROVED", "BLOCKED"] as const;

/** The no-print clause each mode states in its own words. */
const NO_PRINT = /\bprints nothing\b|\bno printing\b/;

/** The imperative a mode that printed its findings would carry. */
const PRINT_IMPERATIVE = /\bprint (?:the|a|an|its|your)\b/;

/** The id shape a discipline citation is written in: lowercase words joined by hyphens. Only a
 *  token inside a declared citation site is read — see `CITATION_SITES` for why. */
const ID_SHAPE = /`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`/g;

/** Each citing flow's declared citation site: the words the site opens with. A flow cites a
 *  discipline where one of its steps binds to it, so a citation is a position in the prose and
 *  not a token that may sit anywhere — a kebab word elsewhere in the paragraph (a route station,
 *  a mode name) is not a citation and is not looked at. This is a position list, not an
 *  exemption list: a flow that gains a second citation site adds it here, which is one place to
 *  edit rather than a name to silence, because a site that quietly stopped being read would be
 *  a citation nobody resolves. */
const CITATION_SITES: readonly (readonly [skill: string, opens: string])[] = [
  ["cdd-design", "State the alternatives before the frontier"],
  ["cdd-plan", "Registered disciplines bind while filling:"],
  ["cdd-writing-docs", "Registered disciplines bind while filling:"],
];

/** The one sentence a declared site opens: from its opening words to the full stop that ends it
 *  (or to the end of the text when it never closes). A site whose wording moved reads as empty
 *  rather than as green, and a token written beside the site stays out of it. */
const siteSentenceOf = (text: string, opens: string): string => {
  const start = text.indexOf(opens);
  if (start === -1) return "";
  const rest = text.slice(start);
  const end = rest.search(/\.(?:\s|$)/);
  return end === -1 ? rest : rest.slice(0, end);
};

/** One node's segment — from its own H3 heading to the next H3 heading, or to the next H2
 *  section when the node is the section's last (a whole-file substring would let a sibling
 *  node or a table satisfy a pin this node must carry itself). */
const nodeOf = (text: string, name: string): string => {
  const start = text.indexOf(`### \`${name}\``);
  if (start === -1) return "";
  const bounds = ["\n### ", "\n## "]
    .map((marker) => text.indexOf(marker, start + 1))
    .filter((index) => index !== -1);
  return text.slice(start, bounds.length === 0 ? text.length : Math.min(...bounds));
};

/** The heading a type file's closed lens set opens with — the set's one home. */
const LENS_SECTION = "## Lens vocabulary";

/** The token each severity source has to carry — the procedure's own calibration block. */
const CALIBRATION_TOKEN = "calibration block";

/** The token no severity source may carry — the type file side, which owns the lens words and
 *  never the severity scale. */
const TYPE_PATH_TOKEN = "types/";

/** The types directory one review procedure ships its per-type files in. */
const typesDirOf = (procedure: string): string => path.join(SKILLS_DIR, procedure, "types");

/** The type file selector the reading node states — the round context's cell, expanded into the
 *  path shape, so the file's name IS the type rather than a lookup's answer. */
const TYPE_SELECTOR = "types/<TARGET_TYPE>.md";

/** How much of a type file its opening declaration lives in: the heading plus the paragraphs
 *  under it, before the type's own prose begins. */
const TYPE_OPENING_BLOCKS = 3;

/** One sentence around a token, within one segment: back to the previous clause boundary and
 *  forward to the next, so a clause wrapped across lines stays whole and a sibling sentence
 *  cannot satisfy a pin the clause must carry itself. */
const clauseAround = (segment: string, token: string): string => {
  const at = segment.indexOf(token);
  if (at === -1) return "";
  const isBoundary = (char: string): boolean => char === "." || char === ";" || char === "\n";
  let start = 0;
  for (let index = at - 1; index >= 0; index -= 1) {
    if (isBoundary(segment.charAt(index))) {
      start = index + 1;
      break;
    }
  }
  let end = segment.length;
  for (let index = at + token.length; index < segment.length; index += 1) {
    if (isBoundary(segment.charAt(index))) {
      end = index;
      break;
    }
  }
  return segment.slice(start, end);
};

/** One review procedure's type files, read off the tree — a type added later enters these pins
 *  without an edit here, which is what keeps a new target type from shipping an unread set. */
const typeTextsOf = (procedure: string): ReadonlyMap<string, string> => {
  const texts = new Map<string, string>();
  const dir = typesDirOf(procedure);
  if (!existsSync(dir)) return texts;
  for (const file of readdirSync(dir).sort()) {
    if (!file.endsWith(".md")) continue;
    texts.set(file, readFileSync(path.join(dir, file), "utf8"));
  }
  return texts;
};

/** Every review procedure's type files, keyed `<procedure>/<file>` — one reader for both faces,
 *  so a type file's lens set and its opening declaration are read by the same pins. */
const allTypeTextsOf = (): ReadonlyMap<string, string> => {
  const texts = new Map<string, string>();
  for (const procedure of TYPE_PROCEDURES) {
    for (const [file, text] of typeTextsOf(procedure)) texts.set(`${procedure}/${file}`, text);
  }
  return texts;
};

/** The file stems each review procedure ships — the declared set the directory comparison runs
 *  against, so a missing file and a file no type names are each reported by name. */
const TYPE_STEMS_BY_PROCEDURE: Readonly<Record<ReviewProcedure, readonly string[]>> = {
  [DOC_TYPE_PROCEDURE]: DOC_TYPE_VALUES,
  [CODE_FACE_PROCEDURE]: ["wave", "branch"],
};

/** The lens words one type file declares — the first column of the rows under
 *  `LENS_SECTION`, and nothing from the prose around them. Empty when the file carries no such
 *  section, which is the shape a type that declares no closed set would have. */
const lensWordsOf = (text: string): readonly string[] => {
  const start = text.indexOf(LENS_SECTION);
  if (start === -1) return [];
  const words: string[] = [];
  for (const line of text.slice(start).split("\n").slice(1)) {
    const row = /^\| `([a-z][a-z-]*)` \|/.exec(line);
    if (row !== null) {
      words.push(row[1] ?? "");
      continue;
    }
    if (line.startsWith("|") || line.trim().length === 0) continue;
    if (words.length > 0) break;
  }
  return words;
};

/** The heading a type file's coordinate-tier table opens with — the tier's own home, one per
 *  type, and the same heading in every type file so a reader finds it where it expects to. */
const TIER_SECTION = "## Coordinate tier";

/** One document type's tier row keys, in declaration order — one key is one criterion row. The
 *  arm reads the key column and the table's presence, never a sentence: a reworded row stays
 *  green and a deleted one is red. Every document type owns a type file and its own table. */
const TIER_ROW_KEYS: Readonly<Record<DocType, readonly string[]>> = {
  plan: [
    "coordinate-tier",
    "existence-by-verb",
    "create-row-range",
    "symbol-absent",
    "range-drift",
  ],
  spec: ["coordinate-tier", "symbol-absent", "range-drift"],
  decision: ["coordinate-tier", "symbol-absent", "range-drift"],
};

/** The first-column keys of the table under `TIER_SECTION`, in declaration order, and nothing
 *  from the prose around it — a table that left the section, or lost a row, reads as a shorter
 *  set rather than as a pass. */
const tierRowKeysOf = (text: string): readonly string[] => {
  const start = text.indexOf(TIER_SECTION);
  if (start === -1) return [];
  const keys: string[] = [];
  for (const line of text.slice(start).split("\n").slice(1)) {
    const row = /^\| `([a-z][a-z-]*)` \|/.exec(line);
    if (row !== null) {
      keys.push(row[1] ?? "");
      continue;
    }
    if (line.startsWith("|") || line.trim().length === 0) continue;
    if (keys.length > 0) break;
  }
  return keys;
};

/** The type-file-owned lens words an entry text takes up in its own words — a backticked token is
 *  the declaration form; the same spelling as an ordinary noun stays prose, and position rather
 *  than this pin resolves it. */
const entryLensWordsOf = (text: string, words: readonly string[]): readonly string[] =>
  words.filter((word) => text.includes(`\`${word}\``));

/** How many times a segment states one token — the import pin counts one import, the
 *  `NEXT-LOOP` hub one skill name. */
const countOf = (segment: string, token: string): number => segment.split(token).length - 1;

/** The section the `## Invariants` pins read — the heading's own bytes, spelled once so every
 *  reader of the run reads one window (`invariantRowOf`, `obligationIdsOf` and the
 *  calibration's tier-and-tail rows through it). */
const INVARIANTS_SECTION = "## Invariants";

/** One `## Invariants` row's judgement column, by row id — `""` when the row is absent. */
const invariantRowOf = (text: string, id: string): string => {
  const row = new RegExp(`^\\|\\s*${id}\\s*\\|(.+)\\|\\s*$`, "m").exec(
    sectionBodyOf(text, INVARIANTS_SECTION),
  );
  return row === null ? "" : (row[1] ?? "").trim();
};

/** The row id the self-check obligations start and end at — `I7`–`I14` are the calibration's
 *  tiers and tail, `I15`–`I26` the twelve obligations, so this run is the definition home. */
const OBLIGATION_ROWS = { first: 15, last: 26 } as const;

/** The ids the procedure defines: the backticked kebab words in the judgement column of the
 *  `## Invariants` rows the obligations occupy. This IS the definition home — an id resolves here
 *  or it resolves nowhere. The run is read by row id, so I2's `cross-doc-chain` sits outside it
 *  and is never read as a discipline id. */
const obligationIdsOf = (text: string): readonly string[] => {
  const ids: string[] = [];
  for (const line of sectionBodyOf(text, INVARIANTS_SECTION).split("\n")) {
    const row = /^\|\s*I(\d+)\s*\|(.+)\|\s*$/.exec(line);
    if (row === null) continue;
    const at = Number(row[1]);
    if (at < OBLIGATION_ROWS.first || at > OBLIGATION_ROWS.last) continue;
    for (const match of (row[2] ?? "").matchAll(ID_SHAPE)) ids.push(match[1] ?? "");
  }
  return ids;
};

/**
 * CitationSites — the reference side's one-directional check: an id a shipped skill cites must
 * resolve in the `## Invariants` rows the obligations occupy (`I15`–`I26`). Each side is one fact
 * of its own: those rows state what each discipline asks (its definition), and a flow names the
 * disciplines the step at its declared site binds to (its citation). A flow binds to a subset by
 * nature, so requiring equality would redden on that subset while staying silent about a citation
 * that resolves nowhere. The scanned surface is the declared site alone — see `CITATION_SITES`
 * for the boundary it draws.
 */
class CitationSites {
  readonly #defined: ReadonlySet<string>;

  constructor(defined: readonly string[]) {
    this.#defined = new Set(defined);
  }

  /** One shipped text's declared site sentences, in registry order — empty for a flow the
   *  registry does not name, which is the state of a flow that cites no discipline. */
  sites(text: string, skill: string): readonly string[] {
    return CITATION_SITES.filter(([owner]) => owner === skill).map(([, opens]) =>
      siteSentenceOf(text, opens),
    );
  }

  /** The ids cited at those sites — the id-shaped backticked tokens inside them and nowhere
   *  else, so a kebab word written beside a site is prose rather than a citation. */
  cited(sites: readonly string[]): readonly string[] {
    const cited = new Set<string>();
    for (const site of sites) {
      for (const match of site.matchAll(ID_SHAPE)) cited.add(match[1] ?? "");
    }
    return [...cited].sort();
  }

  /** The cited ids that resolve nowhere — an empty list is the pass, and every unresolved id is
   *  named, so one dead citation does not stand in for the rest. */
  unresolved(cited: readonly string[]): readonly string[] {
    return cited.filter((id) => !this.#defined.has(id));
  }
}

/**
 * RubricScan — the severity rubric's single-home scan over one skills root. Two facts it
 * reads: a skill ships a `SKILL.md`, and a review procedure ships its per-type type files
 * beside it. A type file carries the criteria prose for one target type, so it is a consumer
 * surface exactly like the SKILL.md that names it — and the scan root is the ship, not a list,
 * so a type file cannot enter the package unread. The code face's own procedure is the tier
 * prose's home and is the one directory the scan skips.
 */
class RubricScan {
  readonly #root: string;

  constructor(root: string) {
    this.#root = root;
  }

  /** The scanned consumer files, root-relative, in roster order — each skill's `SKILL.md` then
   *  its `types/*.md`, minus the code face's own procedure. A directory with neither
   *  contributes nothing. */
  files(): readonly string[] {
    if (!existsSync(this.#root)) return [];
    const found: string[] = [];
    for (const entry of readdirSync(this.#root, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === CODE_FACE_PROCEDURE) continue;
      const skill = path.join(this.#root, entry.name);
      if (existsSync(path.join(skill, "SKILL.md"))) {
        found.push(path.join(entry.name, "SKILL.md"));
      }
      const types = path.join(skill, "types");
      if (!existsSync(types)) continue;
      for (const file of readdirSync(types).sort()) {
        if (file.endsWith(".md")) found.push(path.join(entry.name, "types", file));
      }
    }
    return found;
  }

  /** The scanned files restating an anchor phrase — empty is the pass. */
  violations(phrases: readonly string[] = RUBRIC_RESTATEMENTS): readonly string[] {
    const offending: string[] = [];
    for (const rel of this.files()) {
      const text = readFileSync(path.join(this.#root, rel), "utf8");
      if (phrases.some((phrase) => text.includes(phrase))) offending.push(rel);
    }
    return offending;
  }
}

/**
 * SeveritySplit — the division of labour, read on the two clauses that state where a finding's
 * severity comes from: the mode a review round runs in and the node that writes the findings.
 * The split is severity → one home per face family (a document finding's is the document
 * procedure's own calibration block; a code finding's is the code procedure's calibration block
 * in its entry, `cdd-code-review`) and lens word → this type's type file (per-type). This pin
 * reads WHICH SIDE each clause points at, never how the sentence carrying it is worded —
 * judging wording is the class of gate this phase refuses.
 */
class SeveritySplit {
  readonly #clauses: ReadonlyMap<string, string>;
  readonly #lens: readonly string[];

  /** Build the reader from site name → the segment carrying its clause, plus the lens words the
   *  type files declare — the second side, so a clause naming one is caught by name. */
  constructor(segments: ReadonlyMap<string, string>, lens: readonly string[]) {
    const clauses = new Map<string, string>();
    for (const [site, segment] of segments) clauses.set(site, clauseAround(segment, "severity"));
    this.#clauses = clauses;
    this.#lens = lens;
  }

  /** Each site's severity clause, by site name — empty when the site states no severity source
   *  at all, which is a source that has silently gone missing. */
  clauses(): ReadonlyMap<string, string> {
    return this.#clauses;
  }

  /** The sites whose clause names the type file side — a `types/` path or a lens word. Empty is
   *  the pass: a clause naming either has made the per-type file the severity's home. */
  typeFilePointers(): readonly string[] {
    const offending: string[] = [];
    for (const [site, clause] of this.#clauses) {
      const namesPath = clause.includes(TYPE_PATH_TOKEN);
      const namesLens = this.#lens.some((word) => clause.includes(`\`${word}\``));
      if (namesPath || namesLens) offending.push(site);
    }
    return offending;
  }
}

/**
 * The shipped SKILL.md face — read once, queried per skill. `carrying` / `clauseOf`
 * are the two grep shapes the pins need (a file hit vs the ONE discipline that carries a
 * clause, so "the answering party sits inside the Intent window block" is checkable).
 * Both read the `## Disciplines` section: a discipline title lives there and nowhere else.
 */
class SkillSurface {
  readonly #texts: ReadonlyMap<string, string>;

  private constructor(texts: ReadonlyMap<string, string>) {
    this.#texts = texts;
  }

  /** Read every roster member's SKILL.md. */
  static of(): SkillSurface {
    const texts = new Map<string, string>();
    for (const skill of ROSTER) {
      texts.set(skill, readFileSync(path.join(SKILLS_DIR, skill, "SKILL.md"), "utf8"));
    }
    return new SkillSurface(texts);
  }

  /** One skill's shipped text (a missing roster member is a hard failure). */
  text(skill: string): string {
    const text = this.#texts.get(skill);
    if (text === undefined) throw new Error(`the roster carries no ${skill} SKILL.md`);
    return text;
  }

  /** One skill's `## Disciplines` section, its heading line excluded — the window every
   *  discipline pin reads, and the section-level rule `helpers.ts#sectionBodyOf` owns. Empty
   *  when the skill carries no such section, which is the state of an un-migrated skill. */
  disciplineSectionOf(skill: string): string {
    return sectionBodyOf(this.text(skill), DISCIPLINE_SECTION);
  }

  /** The roster members whose discipline section carries a token, in roster order. */
  carrying(token: string): readonly string[] {
    return ROSTER.filter((skill) => this.disciplineSectionOf(skill).includes(token));
  }

  /** The ONE discipline carrying a token — from the token to the next `### ` title, so a
   *  discipline written as four fields stays whole while its neighbour stays out. */
  clauseOf(skill: string, token: string): string {
    const section = this.disciplineSectionOf(skill);
    const start = section.indexOf(token);
    if (start === -1) return "";
    const rest = section.slice(start + token.length);
    const next = rest.search(/\n### /);
    return next === -1 ? rest : rest.slice(0, next);
  }
}

const SURFACE = SkillSurface.of();

describe("the Intent window discipline lives in the document writer alone", () => {
  it("the discipline lands in one flow and in no other", () => {
    expect(SURFACE.carrying(TOKENS.intentWindow)).toEqual([INTENT_WINDOW_OWNER]);
  });

  it("the discipline states the window's sole answering party, its empty answer and its continue", () => {
    const clause = SURFACE.clauseOf(INTENT_WINDOW_OWNER, TOKENS.intentWindow);
    expect(clause, `${INTENT_WINDOW_OWNER} carries no Intent window clause`).not.toBe("");
    for (const expected of INTENT_WINDOW_CLAUSES) {
      expect(clause, `${INTENT_WINDOW_OWNER}'s Intent window clause lacks ${expected}`).toContain(
        expected,
      );
    }
  });

  it("no other flow copies the discipline's body", () => {
    for (const skill of ROSTER.filter((name) => name !== INTENT_WINDOW_OWNER)) {
      expect(
        SURFACE.disciplineSectionOf(skill),
        `${skill} restates the Intent window discipline's body`,
      ).not.toContain(INTENT_WINDOW_CLAUSES[0]);
    }
  });
});

describe("P22 §7.3 — the write authority is stated three ways in the same three flows", () => {
  it("the write-authority clause lands in the authoring flows and the executor", () => {
    expect(SURFACE.carrying(TOKENS.writeAuthority)).toEqual([...DISPATCH_OWNERS].sort());
  });

  it("each clause separates the content face from the structure face", () => {
    for (const skill of DISPATCH_OWNERS) {
      const sentence = SURFACE.clauseOf(skill, TOKENS.writeAuthority);
      expect(sentence, `${skill} carries no write-authority clause`).not.toBe("");
      expect(sentence, `${skill} grants no content-face amendment`).toContain("content face");
      expect(sentence, `${skill} does not reserve the structure face`).toContain("structure face");
      expect(sentence, `${skill} does not reserve creation to the orchestrator`).toContain(
        "written in this session",
      );
    }
  });
});

describe("P22 §4 — the dispatch child's output has one named home (`cdd-dev`)", () => {
  it("the executor names the log path and the failing round's CDD_BLOCKED pointer", () => {
    expect(SURFACE.carrying(TOKENS.roundLog)).toEqual(["cdd-dev"]);
    const sentence = SURFACE.clauseOf("cdd-dev", TOKENS.roundLog);
    expect(sentence).toContain(TOKENS.blockedChannel);
    expect(sentence).toContain("stderr");
  });

  // The `NEXT-LOOP` hub is where a `needs-document-edit` row leaves the round for the
  // orchestrator's own hand, so it is where the document face's repair program has to be
  // nameable — one pointer, in the node that hands the row on, rather than a second copy of
  // what the program does. The whole-file read would let a sibling node satisfy the pin; the
  // node segment is what owns the handoff.
  it("the NEXT-LOOP hub names the document face's repair program", () => {
    const hub = nodeOf(SURFACE.text("cdd-dev"), "NEXT-LOOP");
    expect(hub.length, "cdd-dev carries no `NEXT-LOOP` node").toBeGreaterThan(0);
    expect(
      countOf(hub, DOCS_FIX_SKILL),
      "the `NEXT-LOOP` hub hands the document rows on without naming the skill that repairs the document",
    ).toBe(1);
  });
});

describe("P22 §2 — the code-face tier prose is stated once, in its own procedure", () => {
  it("no shipped consumer file outside the home restates a rubric anchor phrase", () => {
    // The scan root is the ship: each skill's SKILL.md plus the type files its procedure
    // carries, minus the code face's own procedure, whose entry and type files are the tier
    // prose's home. A restatement anywhere else — a type file included — goes red.
    expect(new RubricScan(SKILLS_DIR).violations()).toEqual([]);
  });

  it("reads the type files — a planted restatement under `types/` goes red", () => {
    // The arm the shipped-green one cannot give: with no type file in the tree yet, the
    // scan could be reading nothing at all. The planted fixture names the file it reads and
    // then names the phrase it caught.
    const root = mkdtempSync(path.join(tmpdir(), "rubric-scan-"));
    try {
      const types = path.join(root, "cdd-plan", "types");
      mkdirSync(types, { recursive: true });
      writeFileSync(path.join(root, "cdd-plan", "SKILL.md"), "# cdd-plan\n");
      const typeFile = path.join("cdd-plan", "types", "plan.md");
      writeFileSync(path.join(root, typeFile), "- the declared acceptance gate holds\n");
      const scan = new RubricScan(root);
      expect(scan.files()).toContain(typeFile);
      expect(scan.violations()).toEqual([typeFile]);
      writeFileSync(path.join(root, typeFile), "- every mapped task answers the spec\n");
      expect(scan.violations()).toEqual([]);
      // The code face's own procedure is the tier prose's home: the same phrase planted there
      // is not a violation, and the file is not on the scan's list.
      const home = path.join(root, CODE_FACE_PROCEDURE);
      mkdirSync(home, { recursive: true });
      writeFileSync(path.join(home, "SKILL.md"), "- the declared acceptance gate holds\n");
      expect(scan.violations()).toEqual([]);
      expect(scan.files()).not.toContain(path.join(CODE_FACE_PROCEDURE, "SKILL.md"));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("P48 — the two authoring flows import the procedure instead of restating it", () => {
  it("each `run-cdd-docs-review-session` node names the procedure skill once", () => {
    for (const skill of SELF_REVIEW_IMPORTERS) {
      const node = nodeOf(SURFACE.text(skill), "run-cdd-docs-review-session");
      expect(
        node.length,
        `${skill} carries no \`run-cdd-docs-review-session\` node`,
      ).toBeGreaterThan(0);
      // One import, named by the skill's bare name in backticks.
      expect(
        countOf(node, DOCS_REVIEW_SKILL),
        `${skill}'s \`run-cdd-docs-review-session\` imports no procedure`,
      ).toBe(1);
    }
  });
});

describe("P53 — a cited discipline id resolves in the `## Invariants` obligation rows", () => {
  const defined = obligationIdsOf(SURFACE.text("cdd-docs-review"));
  const refs = new CitationSites(defined);

  it("states those `## Invariants` rows, so the check has a side to resolve against", () => {
    expect(defined.length).toBeGreaterThan(0);
    expect(new Set(defined).size, "the obligation rows repeat an id").toBe(defined.length);
  });

  it("resolves every id cited at a flow's declared site — cited ⊆ defined", () => {
    for (const skill of CITING_SKILLS) {
      const sites = refs.sites(SURFACE.text(skill), skill);
      expect(sites.length, `${skill} declares no citation site`).toBeGreaterThan(0);
      expect(
        sites.every((site) => site.length > 0),
        `${skill}'s declared citation site no longer reads`,
      ).toBe(true);
      const cited = refs.cited(sites);
      expect(cited.length, `${skill} cites no discipline id at its declared site`).toBeGreaterThan(
        0,
      );
      expect(refs.unresolved(cited), `${skill} cites an id no obligation row carries`).toEqual([]);
    }
  });

  it("bites on a planted citation — an undefined id is named, not absorbed", () => {
    // The arm the shipped-green check cannot give: an id nothing defines must be reported by
    // name. Without it, a scan that reads no site at all would still answer "empty".
    const planted =
      "Registered disciplines bind while filling: `facets-before-filling` · `domain-before-rules`.";
    const cited = refs.cited(refs.sites(planted, "cdd-plan"));
    expect(cited).toEqual(["domain-before-rules", "facets-before-filling"]);
    expect(refs.unresolved(cited)).toEqual(["domain-before-rules"]);
  });

  it("reads only the declared site — a kebab word beside it is prose, not a citation", () => {
    // The neighbour arm: the allow-list this replaced made every kebab word in the flow a
    // citation and then silenced the ordinary ones by name. Here a route station and a mode
    // word written outside the site never reach the scan, so neither reddens nor needs a
    // registration — while the id inside the site still resolves.
    const planted =
      "Route `doc-drift` or `phase-within-program` at this station. Registered disciplines bind while filling: `facets-before-filling`. A later `unregistered-name` stays prose.";
    const sites = refs.sites(planted, "cdd-plan");
    expect(sites).toEqual(["Registered disciplines bind while filling: `facets-before-filling`"]);
    expect(refs.unresolved(refs.cited(sites))).toEqual([]);
  });
});

describe("P48 — the document procedure's two modes are separated by name, one clause each", () => {
  const text = SURFACE.text(DOC_TYPE_PROCEDURE);
  const heads = MODE_HEADS[DOC_TYPE_PROCEDURE];
  const dispatch = subsectionBodyOf(text, heads.dispatch);
  const authorSide = subsectionBodyOf(text, heads.authorSide);
  // The clauses the two modes share: from the `## Disciplines` heading line to whichever mode
  // discipline comes first. BOTH endpoints are declared here — the start is that section's
  // heading, never the top of the file. The section sits last in this entry, so a slice from the
  // file's start would cross `## Flow Digraph`, `## Node Definitions`, `## Invariants` and
  // `## Failure Modes`, and the `carry` node's `Do` names the round's carrier: the arm would then
  // redden somewhere that has nothing to do with the clauses both modes share.
  const modeStarts = [heads.dispatch, heads.authorSide]
    .map((head) => text.indexOf(head))
    .filter((at) => at !== -1);
  const sharedClauses = text.slice(
    text.indexOf(DISCIPLINE_SECTION),
    modeStarts.length === 0 ? text.length : Math.min(...modeStarts),
  );

  it("carries both modes, each as its own discipline", () => {
    expect(dispatch.length, "the procedure carries no dispatch mode").toBeGreaterThan(0);
    expect(authorSide.length, "the procedure carries no author-side mode").toBeGreaterThan(0);
  });

  it("the dispatch mode names the carrier and hands the status to the engine", () => {
    expect(dispatch, "the dispatch mode names no carrier").toContain(CARRIER_TOKEN);
    expect(dispatch, "the dispatch mode does not hand the status to the engine").toMatch(
      /\bthe engine's to derive\b/,
    );
  });

  it("the author-side mode names no carrier and no status of its own", () => {
    // Both directions of the same clause: the carrier is absent, and so is any status a
    // self-check could report — the mode says so itself rather than staying silent.
    expect(authorSide, "the author-side mode names the round's carrier").not.toContain("OUTPUT_");
    for (const token of STATUS_TOKENS) {
      expect(authorSide, `the author-side mode speaks the status word ${token}`).not.toContain(
        token,
      );
    }
    expect(authorSide, "the author-side mode does not deny itself a carrier").toMatch(
      /\bno carrier\b/,
    );
    expect(authorSide, "the author-side mode does not deny itself a status").toMatch(
      /\bno status\b/,
    );
  });

  it("the clauses shared by both modes carry no carrier, which is one mode's alone", () => {
    // The promotion this arm forbids: lift the carrier sentence into the shared run and every
    // per-mode assertion above stays green while both consumers are told to write a carrier the
    // authoring flows never define.
    expect(
      sharedClauses.length,
      "the `## Disciplines` section opens before the mode disciplines",
    ).toBeGreaterThan(0);
    expect(sharedClauses, "the shared clauses carry the round's carrier").not.toContain(
      CARRIER_TOKEN,
    );
  });

  it("neither mode prints, and neither carries a print imperative", () => {
    for (const [mode, segment] of [
      ["dispatch", dispatch],
      ["author-side", authorSide],
    ] as const) {
      expect(segment, `the ${mode} mode does not state that it prints nothing`).toMatch(NO_PRINT);
      expect(segment, `the ${mode} mode carries a print imperative`).not.toMatch(PRINT_IMPERATIVE);
    }
  });
});

describe("P53 — severity stays with the procedure, the lens set with the type file", () => {
  const typeFiles = allTypeTextsOf();
  const declared = new Map(
    [...typeFiles].map(([file, body]) => [file, lensWordsOf(body)] as const),
  );
  const lens = [...new Set([...declared.values()].flat())].sort();

  /** The two segments that state where a finding's severity comes from — the mode a review round
   *  runs in, and the node that writes the findings. */
  const severitySegments = (
    source: string,
    procedure: ReviewProcedure,
  ): ReadonlyMap<string, string> =>
    new Map([
      ["dispatch", subsectionBodyOf(source, MODE_HEADS[procedure].dispatch)],
      ["carry", nodeOf(source, "carry")],
    ]);

  it("every type file of both procedures declares the lens set its type's findings carry", () => {
    expect(declared.size, "the procedures ship no type file").toBeGreaterThan(0);
    for (const [file, words] of declared) {
      expect(words.length, `${file} declares no lens word`).toBeGreaterThan(0);
    }
  });

  it("neither entry declares a lens word of its own", () => {
    // Which side owns the set is the fact — not how an entry phrases its pointer at it. Each
    // entry names `types/<TARGET_TYPE>.md` and the `lens` field; a word list here would be a
    // second home, and the type files would stop being the set's one owner.
    expect(lens.length, "no type file declares a lens word").toBeGreaterThan(0);
    for (const procedure of TYPE_PROCEDURES) {
      const entry = SURFACE.text(procedure);
      expect(
        entryLensWordsOf(entry, lens),
        `${procedure}'s entry restates a type file's lens word`,
      ).toEqual([]);
      // A heading line, not a backticked pointer at the type file's own section heading.
      expect(
        entry.split("\n"),
        `${procedure}'s entry carries a lens vocabulary section`,
      ).not.toContain(LENS_SECTION);
    }
  });

  it("bites on a word list moved back into the entry", () => {
    // The arm the shipped-green check cannot give: with the entry clean today, a reader that
    // matched nothing would still answer "empty". The planted list names the word it declares.
    const first = lens[0] ?? "";
    const planted = `${LENS_SECTION}\n\n| lens | the question it asks |\n| --- | --- |\n| \`${first}\` | the question |\n`;
    expect(entryLensWordsOf(planted, lens)).toEqual([first]);
  });

  it("both severity sources of each procedure name its own calibration block", () => {
    for (const procedure of TYPE_PROCEDURES) {
      const split = new SeveritySplit(severitySegments(SURFACE.text(procedure), procedure), lens);
      for (const [site, clause] of split.clauses()) {
        expect(clause.length, `${procedure} ${site} states no severity source`).toBeGreaterThan(0);
        expect(clause, `${procedure} ${site} does not name the shared calibration`).toContain(
          CALIBRATION_TOKEN,
        );
      }
    }
  });

  it("neither severity source of either procedure points at a type file", () => {
    // The type file already owns the lens words; pointing severity there too makes the per-type
    // file the second home, which is the drift P53 retired.
    for (const procedure of TYPE_PROCEDURES) {
      const split = new SeveritySplit(severitySegments(SURFACE.text(procedure), procedure), lens);
      expect(
        split.typeFilePointers(),
        `${procedure} points a severity source at a type file`,
      ).toEqual([]);
    }
  });

  it("bites on a severity source moved onto the type file", () => {
    const first = lens[0] ?? "";
    for (const planted of [
      `A finding carries the severity its \`${TYPE_PATH_TOKEN}<TARGET_TYPE>.md\` assigns`,
      `A finding carries the severity this type's type file declares with \`${first}\``,
    ]) {
      const segments = new Map([["dispatch", planted]]);
      expect(new SeveritySplit(segments, lens).typeFilePointers()).toEqual(["dispatch"]);
    }
  });

  it("each procedure's `carry` node states that a finding names its class, not one instance", () => {
    // A landing pin, not a word anywhere in the file: `carry` is the node a dispatched round
    // writes its findings from, and the same sentence moved to a neighbouring node would leave
    // that node free to cite one instance it never swept. The severity arm above reads the
    // node's calibration clause, so a move does not turn it red — this arm does.
    for (const procedure of TYPE_PROCEDURES) {
      expect(nodeOf(SURFACE.text(procedure), "carry"), `${procedure}'s \`carry\` node`).toContain(
        "A finding names its class",
      );
    }
  });
});

describe("P53 — every target type ships its type file, and the reading node names it", () => {
  const docFiles = typeTextsOf(DOC_TYPE_PROCEDURE);

  it("ships one type file per declared type, and no file a type does not name", () => {
    // Both directions of one fact: a type whose file is missing has no criteria to read, and a
    // file no type names is criteria nothing selects. The file name is the type, so the
    // comparison is between the directory and the declared type set, not against a list here,
    // and either side is named rather than folded into a count.
    for (const procedure of TYPE_PROCEDURES) {
      const onDisk = [...typeTextsOf(procedure).keys()].sort();
      const expected = TYPE_STEMS_BY_PROCEDURE[procedure].map((type) => `${type}.md`).sort();
      const missing = expected.filter((file) => !onDisk.includes(file));
      const extra = onDisk.filter((file) => !expected.includes(file));
      expect(
        { procedure, missing, extra },
        "the type directory and the declared types disagree",
      ).toEqual({ procedure, missing: [], extra: [] });
    }
  });

  it("each procedure's reading node names the selector, with no mapping table", () => {
    // Structural only: the pointer exists. Which type a type reads is its own name —
    // there is nothing here to keep in step, and nothing to consult between the two cells.
    const readingNodes = [
      [DOC_TYPE_PROCEDURE, "read-target"],
      [CODE_FACE_PROCEDURE, "read-scope"],
    ] as const;
    for (const [procedure, nodeName] of readingNodes) {
      const node = nodeOf(SURFACE.text(procedure), nodeName);
      expect(node.length, `the procedure carries no \`${nodeName}\` node`).toBeGreaterThan(0);
      expect(node, `\`${nodeName}\` names no type file selector for the type`).toContain(
        TYPE_SELECTOR,
      );
    }
  });

  it("each document type file carries this type's coordinate tier as a table of named rows", () => {
    // The tier is this type's criteria for coordinates, and its shape is one table with one row
    // per criterion: the arm reads the table's presence and its key column, never the wording.
    for (const type of DOC_TYPE_VALUES) {
      const text = docFiles.get(`${type}.md`) ?? "";
      expect(text, `types/${type}.md carries no coordinate-tier table`).toContain(TIER_SECTION);
      expect(tierRowKeysOf(text), `types/${type}.md coordinate-tier row keys`).toEqual([
        ...TIER_ROW_KEYS[type],
      ]);
    }
  });
});

describe("P53 — each type file of either procedure opens by naming the type it serves", () => {
  it("names its type on the head, in its own file name", () => {
    // The stale-pair handling the pairing release relies on: a type file that says which type
    // it serves makes an old skill under a new engine read as a missing type file rather than
    // as a document that passed. Judged on the head, where the declaration lives; both
    // procedures' type files are read by this one arm.
    const types = allTypeTextsOf();
    expect(types.size, "the procedures ship no type file").toBeGreaterThan(0);
    for (const [file, text] of types) {
      const type = file.slice(file.indexOf("/") + 1).replace(/\.md$/, "");
      const opening = text.split("\n\n").slice(0, TYPE_OPENING_BLOCKS).join("\n\n");
      expect(text.split("\n")[0], `${file} does not open on its own type`).toBe(`# ${type} type`);
      expect(opening, `${file} does not declare the type it serves`).toContain(
        `serves the target type \`${type}\``,
      );
    }
  });
});

/** The `### ` title the procedure's calibration clause is declared under — the clause's one
 *  discipline, and the token a pin reads it by. Its body runs to the next `### ` title. */
const CALIBRATION_HEAD = "### The document face's calibration";

/** The `## Invariants` rows the clause's remaining parts live in — the two tiers and the tail's
 *  six obligations, `I7`–`I14`. Read BY ROW ID, never by paragraph adjacency: the discipline sits
 *  last in the entry and the table before it, so adjacency would have found nothing. */
const CALIBRATION_ROWS = ["I7", "I8", "I9", "I10", "I11", "I12", "I13", "I14"] as const;

/** The sentence a type file uses to send the reader to that discipline — one spelling, four
 *  files, so a type file cannot grow a second home for the scale. */
const CALIBRATION_POINTER =
  "outside the type criteria this file owns, the calibration lives in the procedure's `The document face's calibration` discipline";

/** The fragment set that must not survive in the shipped directory: each one sends the scale
 *  back to the prompt or to the engine, which is the second home the block retired. Only these
 *  three — a paraphrase elsewhere is prose to rewrite, not a fact this pin can judge. */
const PROMPT_POINTERS = [
  "lives where the prompt sends it",
  "Severity is the engine's",
  "the prompt's shared calibration carries it",
];

/** The six kind-specific slot nouns the block may not carry: it declares ONE pair of general
 *  nouns for every type, so a kind's own pair here would make one block print two meanings. */
const KIND_NOUNS = ["spec", "plan", "decision", "downstream author", "implementer", "phase author"];

/** The clause's required parts — the Rule's pointer to where the rest of the clause sits, the
 *  stance, the criterion, the two tiers and the tail's six obligations (the `## Invariants` rows
 *  `I9`–`I14`). Each is a fact of the clause, so a clause that kept only its tiers reddens on
 *  every missing part rather than on a length. Both tiers owe their own sentence, not just their
 *  token: a tier rewritten into a line that says nothing keeps the token, so pinning the token
 *  alone would leave that tier's criterion unread while every arm here stayed green. The
 *  pointer is pinned as bytes too: it is the one sentence that says WHERE the tiers and the tail
 *  live, so a rewrite of it sends a reader to a place the entry no longer has. */
const CALIBRATION_PARTS = [
  "the stance it states, the two tiers in ## Invariants and the tail's obligations there",
  "calibrate findings by real severity, not everything is a blocker",
  "changes what the person acting on this document has to do",
  "would have to build something different",
  "`warn`",
  "only what a reader believes is wrong",
  "a defect already graded in the same class keeps that grade",
  "crossing grades names its reason in the finding",
  "its silence is not permission",
  "before the verdict, list every behavior considered and set aside",
  "report every axis separately",
  "acknowledge what was done well",
];

/** The one sentence that separates the two tiers — the bytes the entry states, pinned so the
 *  retirement arm and the single-occurrence arm read the same sentence. */
const CALIBRATION_CRITERION =
  "The criterion is therefore whether the finding changes what the person acting on this document has to do:";

/** The four sentences this block replaced, each owed its own zero-occurrence arm: the retired
 *  framework sentence, the two retired tier bullets, and the retired indicator that named the
 *  block's parts (`its opening line, its two tiers and its tail`). That last one is the phrasing
 *  a rewrite copies first — it reads as the block's own shape rather than as one naming of it —
 *  and the presence arm above cannot see it: `calibration block` is shared by both spellings. */
const RETIRED_CALIBRATION_PARTS = [
  "changes what the next person decides",
  "the person acting on this document would build the wrong thing",
  "that person can resolve it correctly on their own",
  "its opening line, its two tiers and its tail",
];

/** The shipped review procedure's files — its `SKILL.md` and every type file beside it. The
 *  domain is the DIRECTORY, not the entry file: a type file that kept the old pointer would
 *  send its round to a scale nobody reads, and the entry-side pin would stay green. */
const procedureFiles = (): ReadonlyMap<string, string> => {
  const files = new Map<string, string>();
  const root = path.join(SKILLS_DIR, DOC_TYPE_PROCEDURE);
  const entry = path.join(root, "SKILL.md");
  if (existsSync(entry)) files.set("SKILL.md", readFileSync(entry, "utf8"));
  for (const [file, text] of typeTextsOf(DOC_TYPE_PROCEDURE)) {
    files.set(`types/${file}`, text);
  }
  return files;
};

/** The calibration clause as one text: the discipline's own body plus the eight `## Invariants`
 *  rows its tiers and tail live in. One clause with two homes in one entry, so a reader of it
 *  reads both — and the rows are fetched by id, never by adjacency. */
const calibrationClauseOf = (text: string): string =>
  [
    subsectionBodyOf(text, CALIBRATION_HEAD),
    ...CALIBRATION_ROWS.map((id) => invariantRowOf(text, id)),
  ].join("\n");

describe("P54 — the document face's calibration clause lives in the procedure's entry", () => {
  const entry = SURFACE.text("cdd-docs-review");
  const block = calibrationClauseOf(entry);

  it("carries the clause once, with its stance, its two tiers and its tail's obligations", () => {
    expect(countOf(entry, CALIBRATION_HEAD), "the clause has more than one home").toBe(1);
    expect(block.length, "the procedure carries no calibration clause").toBeGreaterThan(0);
    for (const part of CALIBRATION_PARTS) {
      expect(block, `the block lost its part: ${part}`).toContain(part);
    }
  });

  it("fills the block's two slots with one pair of general nouns and no kind's own", () => {
    // One block serves four types, so the pair is fixed here: a kind-specific pair would make
    // `--type plan` print a sentence about a spec, and neither the pointer scan nor the
    // blocker-tier arm below could see it.
    expect(block).toContain("this document");
    expect(block).toContain("a reasonable reader");
    const offending = KIND_NOUNS.filter((noun) => new RegExp(`\\b${noun}\\b`).test(block));
    expect(offending, "the block carries a kind-specific noun").toEqual([]);
  });

  it("does not restate the code face's blocker tier", () => {
    // Two grading tables, two homes: the document block grades a document's finding, and the
    // code faces' tiers live in `cdd-code-review`'s entry and type files. A copy of the code
    // face's tier prose here would be the second home the split retired.
    expect(block, "the block restates the code face's blocker tier").not.toContain(
      "the functional result departs from expectation",
    );
  });

  it("retires the old calibration sentences and keeps the new criterion to one occurrence", () => {
    // Retirement is an arm, not a prose edit: the four sentences the entry replaced keep their
    // own zero-occurrence check, so a later rewrite cannot quietly bring one back while the
    // parts list above still finds its successor. The indicator is the half that keeps the
    // presence arm honest — `calibration block` reads in both spellings, so pairing "the new
    // indicator is here" with "the old one is gone" is what makes the rewrite a move.
    for (const retired of RETIRED_CALIBRATION_PARTS) {
      expect(entry, `the entry still carries the retired sentence: ${retired}`).not.toContain(
        retired,
      );
    }
    // The criterion is ONE sentence with ONE home: a second copy in the same file would let the
    // two drift, and the block's parts list would pass on either of them.
    expect(countOf(entry, CALIBRATION_CRITERION), "the criterion is not stated exactly once").toBe(
      1,
    );
  });

  it("sends no shipped file back to the prompt or to the engine for the scale", () => {
    const files = procedureFiles();
    expect(files.size, "the procedure ships no readable file").toBeGreaterThan(1);
    const hits: string[] = [];
    for (const [file, text] of files) {
      for (const pointer of PROMPT_POINTERS) {
        if (text.includes(pointer)) hits.push(`${file}: ${pointer}`);
      }
    }
    expect(hits, "a shipped file still sends the scale to the prompt").toEqual([]);
  });

  it("names the block in the entry and in every type file", () => {
    // The two sides of one pointer: the entry says the block is HERE, and each type file says
    // it is NOT ITS OWN. `plan.md` is written by the same wave's other task and is read here,
    // not written here.
    expect(entry).toContain("this procedure carries the document face's calibration block");
    const files = procedureFiles();
    const missing = DOC_TYPE_VALUES.filter(
      (type) => !(files.get(`types/${type}.md`) ?? "").includes(CALIBRATION_POINTER),
    );
    expect(missing, "a type file carries no pointer to the block").toEqual([]);
  });

  it("bites on a pointer moved back into a type file", () => {
    // The arm the shipped-green scan cannot give: with the directory clean today, a reader that
    // matched nothing would still answer "empty". The planted text names the file and the
    // fragment it caught.
    const planted =
      "# plan type\n\nSeverity is the engine's: the prompt's shared calibration carries it.\n";
    const hits = PROMPT_POINTERS.filter((pointer) => planted.includes(pointer)).map(
      (pointer) => `types/plan.md: ${pointer}`,
    );
    expect(hits).toEqual([
      "types/plan.md: Severity is the engine's",
      "types/plan.md: the prompt's shared calibration carries it",
    ]);
  });
});

/** The concept the code face judges by — its one home, beside the code-face procedure. */
const CONCEPT_DOC = path.join(SKILLS_DIR, CODE_FACE_PROCEDURE, "docs", "clean-code-as-document.md");

/** The four points the concept states, in the order it states them. */
const CONCEPT_POINTS = [
  "Write-surface boundary",
  "Same-file mirror ban",
  "Self-explanatory code",
  "Round-end self-check",
] as const;

/** The three carriers the review face judges a point by — each point is mapped to one of them,
 *  and none of the three restates the concept. */
const CONCEPT_CARRIERS = ["tier row", "lens question", "write-surface clause"] as const;

/** The write-surface clause the mapping's point-4 row points at — the engine prompt's clause
 *  that binds an implement or fix round, not a type file's. */
const SELF_CHECK_CLAUSE = "cl:clean-code-as-document";

/** The two modes the mapping names, one paragraph each. */
const CONCEPT_MODES = ["dispatch review round", "author-side self-check"] as const;

describe("the clean-code-as-document concept is the code face's standard, mapped onto its review face", () => {
  const concept = readFileSync(CONCEPT_DOC, "utf8");
  const points = sectionBodyOf(concept, "## The four points");
  const mapping = sectionBodyOf(concept, "## The review-face mapping");

  it("states the four points both modes judge by", () => {
    expect(points.length, "the concept carries no four-points section").toBeGreaterThan(0);
    for (const point of CONCEPT_POINTS) {
      expect(points, `the concept dropped the point: ${point}`).toContain(point);
    }
  });

  it("maps each point to one of the three carriers, point 4 to the write-surface clause, and names both modes", () => {
    expect(mapping.length, "the concept carries no review-face mapping").toBeGreaterThan(0);
    for (const carrier of CONCEPT_CARRIERS) {
      expect(mapping, `the mapping names no ${carrier}`).toContain(carrier);
    }
    for (const point of CONCEPT_POINTS) {
      expect(mapping.toLowerCase(), `the mapping judges no ${point}`).toContain(
        point.toLowerCase(),
      );
    }
    const pointFour = mapping.split("\n").find((row) => row.includes("round-end self-check")) ?? "";
    expect(pointFour, "the mapping's point-4 row names no write-surface clause").toContain(
      SELF_CHECK_CLAUSE,
    );
    for (const mode of CONCEPT_MODES) {
      expect(mapping.toLowerCase(), `the mapping names no ${mode}`).toContain(mode);
    }
  });
});

describe("the code face's procedure separates its two modes and names the inputs each takes", () => {
  const text = SURFACE.text(CODE_FACE_PROCEDURE);
  const heads = MODE_HEADS[CODE_FACE_PROCEDURE];
  const dispatch = subsectionBodyOf(text, heads.dispatch);
  const authorSide = subsectionBodyOf(text, heads.authorSide);
  const modeStarts = [heads.dispatch, heads.authorSide]
    .map((head) => text.indexOf(head))
    .filter((at) => at !== -1);
  const sharedClauses = text.slice(
    text.indexOf(DISCIPLINE_SECTION),
    modeStarts.length === 0 ? text.length : Math.min(...modeStarts),
  );

  it("carries both modes, each as its own discipline", () => {
    expect(dispatch.length, "the procedure carries no dispatch mode").toBeGreaterThan(0);
    expect(authorSide.length, "the procedure carries no author-side mode").toBeGreaterThan(0);
  });

  it("the dispatch mode names the carrier and hands the status to the engine", () => {
    expect(dispatch, "the dispatch mode names no carrier").toContain(CARRIER_TOKEN);
    expect(dispatch, "the dispatch mode does not hand the status to the engine").toMatch(
      /\bthe engine's to derive\b/,
    );
  });

  it("the author-side mode names no carrier and no status of its own", () => {
    expect(authorSide, "the author-side mode names the round's carrier").not.toContain("OUTPUT_");
    for (const token of STATUS_TOKENS) {
      expect(authorSide, `the author-side mode speaks the status word ${token}`).not.toContain(
        token,
      );
    }
    expect(authorSide, "the author-side mode does not deny itself a carrier").toMatch(
      /\bno carrier\b/,
    );
    expect(authorSide, "the author-side mode does not deny itself a status").toMatch(
      /\bno status\b/,
    );
  });

  it("the clauses shared by both modes carry no carrier, which is one mode's alone", () => {
    expect(
      sharedClauses.length,
      "the `## Disciplines` section opens before the mode disciplines",
    ).toBeGreaterThan(0);
    expect(sharedClauses, "the shared clauses carry the round's carrier").not.toContain(
      CARRIER_TOKEN,
    );
  });

  it("neither mode prints, and neither carries a print imperative", () => {
    for (const [mode, segment] of [
      ["dispatch", dispatch],
      ["author-side", authorSide],
    ] as const) {
      expect(segment, `the ${mode} mode does not state that it prints nothing`).toMatch(NO_PRINT);
      expect(segment, `the ${mode} mode carries a print imperative`).not.toMatch(PRINT_IMPERATIVE);
    }
  });

  it("names the fixed point each mode runs against", () => {
    // The node that hands the upstream its inputs is where both sources sit: a mode that stopped
    // naming its fixed point would leave its round to guess one.
    const session = nodeOf(text, "run-mattpocock-code-review-session");
    expect(session.length, "the procedure carries no upstream session node").toBeGreaterThan(0);
    expect(session, "the session node names no fixed point for a dispatch review round").toContain(
      "a dispatch review round takes the fixed point the round context names",
    );
    expect(
      session,
      "the session node names no fixed point for the author-side self-check",
    ).toContain("the author-side self-check takes `HEAD~1`");
  });

  it("names all four spec source cells a round can hand", () => {
    // The spec source is a named input per round: the reading node names every cell a round's
    // context can carry, so a cell the engine hands is never read as prose.
    const scope = nodeOf(text, "read-scope");
    expect(scope.length, "the procedure carries no `read-scope` node").toBeGreaterThan(0);
    for (const cell of ["INPUT_WAVE_BRIEF", "INPUT_PLAN", "INPUT_SPEC", "INPUT_REVIEWS"] as const) {
      expect(scope, `\`read-scope\` names no ${cell} cell`).toContain(`\`${cell}\``);
    }
  });
});
