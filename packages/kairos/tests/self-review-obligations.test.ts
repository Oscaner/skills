// packages/kairos/tests/self-review-obligations.test.ts — the consumer-surface pins for the
// discipline clauses. The obligations are instruction prose, so they live on the shipped face
// and nowhere else in the engine:
//
//   ① THE APPROVAL GATE (×3) — every flow that dispatches the first NEXT-loop round
//      (`cdd-spec-writer` / `cdd-plan` / `cdd-dev`) submits the artifact and stops;
//   ② THE WRITE AUTHORITY (×3) — the same three state the three-way split (creation to
//      the orchestrator, content-face amendment to the dispatched round, structure face
//      to the orchestrator alone);
//   ③ THE SUBMISSION declaration (×3) — the approval-gate sentence itself names the
//      authorship (`this document was written by the orchestrator in this session`);
//   ④ THE ROUND-LOG pointer (×1, `cdd-dev`) — where the dispatch child's output lands
//      and which line names that path on failure;
//   ⑤ ZERO RESTATEMENT — no shipped consumer file re-words the severity rubric's code-face
//      tier prose (the engine's single source), so the surface carries no second copy to drift.
//      The scan reads each skill's `SKILL.md` AND the branch files its review procedure ships.
//      The calibration TAIL is not on that list: it moved into the review procedure's own block
//      (⑩), so its phrases have a shipped home and are no longer the engine's alone;
//   ⑥ THE ID RESOLUTION (one direction) — every discipline id a writing flow cites at its
//      declared citation site must resolve in the review procedure's own id block, which is the
//      id's one definition home. The site is a POSITION, not a token: a kebab word anywhere else
//      in the flow is never read, so an ordinary name (a route station, a mode) needs no entry
//      anywhere. The block may carry ids no flow cites: a discipline is cited where a step binds
//      to it, so equality between the two sides is never the fact;
//   ⑦ THE TWO MODES (×1, `cdd-docs-review`) — the procedure states its two modes as two
//      `### ` disciplines, and the split is asserted as a pair: the dispatch mode names the
//      carrier (`OUTPUT_HANDOFF`) and hands the status to the engine, the author-side mode names
//      neither, the clauses both modes share name no carrier at all, and neither mode prints;
//   ⑧ THE SEVERITY / LENS SPLIT (×1, `cdd-docs-review`) — the label set is per-type and lives
//      in the branch; severity has one home per face family and neither home is a branch: a
//      document finding is graded by the procedure's own calibration block, a code finding by
//      the rubric in `docs/judging/criteria.ts`. Both severity sources name the procedure's
//      block and no branch path, and each branch file declares that type's lens words while
//      the entry declares none;
//   ⑨ THE BRANCH SELECTOR (×1, `cdd-docs-review`) — the criteria leave the prompt, so the branch
//      file is the only place a document round reads its criteria from. Three structural facts
//      keep that reachable: one file per document type, the reading node naming
//      `branches/<TARGET_TYPE>.md` with no mapping table beside it, and each file opening by
//      naming the type it serves. A deleted pointer or a renamed file reddens here instead of
//      reaching a published pair whose every document round starts with no criteria.
//
//   ⑩ THE CALIBRATION CLAUSE (×1, `cdd-docs-review`) — the document face's calibration lives
//      in the `The document face's calibration` discipline, once: its `Rule` states the stance
//      and names where the rest of the clause sits, and that rest is the `## Invariants` rows
//      `I7`–`I14` read by id. The shipped directory carries no sentence sending the scale back
//      to the prompt or to the engine. The scan's domain is the whole shipped directory, not
//      the entry file: a type file that kept the old pointer would tell its round to grade with
//      a scale nobody reads.
//
//   ⑪ THE REPAIR-PROGRAM POINTER (×1, `cdd-dev`) — the `NEXT-LOOP` hub is where a
//      `needs-document-edit` row leaves the round for the orchestrator's own hand, so that
//      node — and no whole-file read a sibling node could satisfy — names the document face's
//      repair program in the family's two spellings. One pointer: the program's own entry is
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
import { SKILL_ANATOMY } from "../../cdd-engine/src/docs/identity/skill-anatomy.ts";
import { DOC_TYPE_VALUES, type DocType } from "../../cdd-engine/src/docs/identity/types.ts";
import { SEVERITY_RUBRIC } from "../../cdd-engine/src/docs/judging/criteria.ts";
import { sectionBodyOf, subsectionBodyOf } from "./helpers.ts";

/** The shipped skills root — every pinned file resolves under it. */
const SKILLS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../skills");

/** The skill roster this pin reads — derived from the typed skill-anatomy roster, never a
 *  second member table. Sorted, because the arms compare `carrying`'s result against
 *  `.sort()`-ed owner lists; the order is that comparison's declaration, not an accident. */
const ROSTER = Object.keys(SKILL_ANATOMY.skills.registry).sort();

/** The flows that author + dispatch the first NEXT-loop round (§7.2's three landing
 *  points) — the approval gate, the write authority and the submission line. */
const DISPATCH_OWNERS = ["cdd-spec-writer", "cdd-plan", "cdd-dev"] as const;

/** The authoring flows whose `run-cdd-docs-review-session` node imports the review procedure
 *  instead of restating its obligations. */
const SELF_REVIEW_IMPORTERS = ["cdd-spec-writer", "cdd-plan"] as const;

/** The flows that CITE a discipline id — the reference side of the one-directional check.
 *  `cdd-design` is here because its grilling node names `alternatives-before-design`; a pair
 *  of writer flows alone would leave that citation unwatched. */
const CITING_SKILLS = ["cdd-design", "cdd-plan", "cdd-spec-writer"] as const;

/** The one import's two spellings: the Claude Code plugin form and pi's flat namespace. */
const DOCS_REVIEW_REF = "/kairos:cdd-docs-review";
const DOCS_REVIEW_PI_REF = "/skill:cdd-docs-review";

/** The document face's repair program, in the same two spellings: the executor's hub hands the
 *  document a round and a row, so the program a document round or the orchestrator's own hand
 *  reads has to be nameable from `cdd-dev` — and named in the family's existing invocation
 *  form, so the engine's ref table resolves it rather than reading it as prose. */
const DOCS_FIX_REF = "/kairos:cdd-docs-fix";
const DOCS_FIX_PI_REF = "/skill:cdd-docs-fix";

/** The pinned surface tokens — one spelling per obligation (the shipped word face). The two
 *  discipline tokens are the `### ` titles themselves: a discipline is one block with one
 *  title, so the title is what a pin reads and a bolded lead-in inside a paragraph is not. */
const TOKENS = {
  approvalGate: "### Approval gate",
  writeAuthority: "### Write authority",
  submission: "this document was written by the orchestrator in this session",
  roundLog: ".kairos/cdd/<slug>/logs/",
  blockedChannel: "`CDD_BLOCKED`",
} as const;

/** The two read-only forms the approval gate names as its nomination — the invocation the
 *  reader runs to obtain the value it points the author at. A gate that names only "the value
 *  the board prints" leaves the step before a waiting author to be re-derived from nothing, so
 *  the invocation is what the pin reads. Both forms sit in the one canonical byte-string, so
 *  each flow carries both whatever its own document type is. */
const NOMINATION_FORMS = ["`cdd board --plan <path>`", "`cdd board --spec <path>`"] as const;

/** The section the discipline pins read — the one home of a discipline title. A token read on
 *  the whole file would let another section answer a pin the discipline itself must carry. */
const DISCIPLINE_SECTION = "## Disciplines";

/** The severity rubric's anchor phrases — the CODE-FACE tier prose, whose one home is the
 *  engine; a consumer file that repeats any of them has shipped a second copy. The calibration
 *  tail is deliberately not here: it moved into the review procedure's own block, so its
 *  phrases have a shipped home of their own. */
const RUBRIC_RESTATEMENTS = ["declared acceptance gate", "a legal input escapes"];

/** The two `### ` discipline titles the procedure states its two modes under — the boundary this
 *  pin reads. `dispatch` is the mode a review round runs in, `authorSide` the checklist a
 *  writing flow holds itself to before submitting. */
const MODE_HEADS = {
  dispatch: "### Dispatch round",
  authorSide: "### Author-side self-check",
} as const;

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
  ["cdd-spec-writer", "Registered disciplines bind while filling:"],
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

/** The heading a branch file's closed lens set opens with — the set's one home. */
const LENS_SECTION = "## Lens vocabulary";

/** The token each severity source has to carry — the procedure's own calibration block. */
const CALIBRATION_TOKEN = "calibration block";

/** The token no severity source may carry — the branch side, which owns the lens words and
 *  never the severity scale. */
const BRANCH_PATH_TOKEN = "branches/";

/** The branches directory the review procedure ships its per-type files in. */
const BRANCHES_DIR = path.join(SKILLS_DIR, "cdd-docs-review", "branches");

/** The branch selector the reading node states — the round context's cell, expanded into the
 *  path shape, so the file's name IS the type rather than a lookup's answer. */
const BRANCH_SELECTOR = "branches/<TARGET_TYPE>.md";

/** How much of a branch file its opening declaration lives in: the heading plus the paragraphs
 *  under it, before the type's own prose begins. */
const BRANCH_OPENING_BLOCKS = 3;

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

/** The procedure's branch files, read off the tree — a branch added later enters these pins
 *  without an edit here, which is what keeps a fifth target type from shipping an unread set. */
const branchTextsOf = (): ReadonlyMap<string, string> => {
  const texts = new Map<string, string>();
  if (!existsSync(BRANCHES_DIR)) return texts;
  for (const file of readdirSync(BRANCHES_DIR).sort()) {
    if (!file.endsWith(".md")) continue;
    texts.set(file, readFileSync(path.join(BRANCHES_DIR, file), "utf8"));
  }
  return texts;
};

/** The lens words one branch file declares — the first column of the rows under
 *  `LENS_SECTION`, and nothing from the prose around them. Empty when the file carries no such
 *  section, which is the shape a branch that declares no closed set would have. */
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

/** The heading a branch file's coordinate-tier table opens with — the tier's own home, one per
 *  type, and the same heading in every branch file so a reader finds it where it expects to. */
const TIER_SECTION = "## Coordinate tier";

/** One target type's tier row keys, in declaration order — one key is one criterion row. The arm
 *  reads the key column and the table's presence, never a sentence: a reworded row stays green
 *  and a deleted one is red. `single-spec` has no entry of its own — both spec types are one
 *  review kind, so its table carries the `phase-spec` keys and points at that file's wording. */
const TIER_ROW_KEYS: Readonly<Record<Exclude<DocType, "single-spec">, readonly string[]>> = {
  plan: [
    "coordinate-tier",
    "existence-by-verb",
    "create-row-range",
    "symbol-absent",
    "range-drift",
  ],
  "phase-spec": ["coordinate-tier", "symbol-absent", "range-drift"],
  charter: ["coordinate-tier", "symbol-absent", "range-drift"],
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

/** The branch-owned lens words an entry text takes up in its own words — a backticked token is
 *  the declaration form; the same spelling as an ordinary noun stays prose, and position rather
 *  than this pin resolves it. */
const entryLensWordsOf = (text: string, words: readonly string[]): readonly string[] =>
  words.filter((word) => text.includes(`\`${word}\``));

/** How many times a segment states a token — the import pin counts ONE import, and its two
 *  harness spellings are the two tokens it is counted in. */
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
 * reads: a skill ships a `SKILL.md`, and a review procedure ships its per-type branch files
 * beside it. A branch file carries the criteria prose for one target type, so it is a consumer
 * surface exactly like the SKILL.md that names it — and the scan root is the ship, not a list,
 * so a branch file cannot enter the package unread.
 */
class RubricScan {
  readonly #root: string;

  constructor(root: string) {
    this.#root = root;
  }

  /** The scanned consumer files, root-relative, in roster order — each vendor's `SKILL.md`
   *  then its `branches/*.md`. A directory with neither contributes nothing. */
  files(): readonly string[] {
    if (!existsSync(this.#root)) return [];
    const found: string[] = [];
    for (const entry of readdirSync(this.#root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const skill = path.join(this.#root, entry.name);
      if (existsSync(path.join(skill, "SKILL.md"))) {
        found.push(path.join(entry.name, "SKILL.md"));
      }
      const branches = path.join(skill, "branches");
      if (!existsSync(branches)) continue;
      for (const file of readdirSync(branches).sort()) {
        if (file.endsWith(".md")) found.push(path.join(entry.name, "branches", file));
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
 * The split is severity → one home per face family (a document finding's is the procedure's own
 * calibration block, declared in its entry; a code finding's is the rubric in
 * `packages/cdd-engine/src/docs/judging/criteria.ts`, which the prompt folds in) and lens word →
 * this type's branch (per-type). This pin reads WHICH SIDE each clause points at, never how the sentence carrying
 * it is worded — judging wording is the class of gate this phase refuses.
 */
class SeveritySplit {
  readonly #clauses: ReadonlyMap<string, string>;
  readonly #lens: readonly string[];

  /** Build the reader from site name → the segment carrying its clause, plus the lens words the
   *  branch files declare — the second side, so a clause naming one is caught by name. */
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

  /** The sites whose clause names the branch side — a `branches/` path or a lens word. Empty is
   *  the pass: a clause naming either has made the per-type file the severity's home. */
  branchPointers(): readonly string[] {
    const offending: string[] = [];
    for (const [site, clause] of this.#clauses) {
      const namesPath = clause.includes(BRANCH_PATH_TOKEN);
      const namesLens = this.#lens.some((word) => clause.includes(`\`${word}\``));
      if (namesPath || namesLens) offending.push(site);
    }
    return offending;
  }
}

/**
 * The shipped SKILL.md face — read once, queried per skill. `carrying` / `clauseOf`
 * are the two grep shapes the pins need (a file hit vs the ONE discipline that carries a
 * clause, so "the submission line sits inside the approval-gate sentence" is checkable).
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

describe("P22 §7.2 — the approval gate lives with the dispatcher, in exactly three flows", () => {
  it("the gate sentence lands in the authoring flows and the executor, and nowhere else", () => {
    expect(SURFACE.carrying(TOKENS.approvalGate)).toEqual([...DISPATCH_OWNERS].sort());
  });

  it("each gate stops the dispatch until the author explicitly approves", () => {
    for (const skill of DISPATCH_OWNERS) {
      const sentence = SURFACE.clauseOf(skill, TOKENS.approvalGate);
      expect(sentence, `${skill} carries no approval-gate clause`).not.toBe("");
      expect(sentence, `${skill}'s gate does not stop before the dispatch`).toMatch(
        /submit .* to the author and stop/,
      );
      expect(sentence, `${skill}'s gate does not require an explicit approval`).toContain(
        "dispatch only after an explicit approval",
      );
    }
  });

  it("each gate anchors the approval stop on waiting-approval and authorizes the next face to closure", () => {
    for (const skill of DISPATCH_OWNERS) {
      const clause = SURFACE.clauseOf(skill, TOKENS.approvalGate);
      expect(clause, `${skill}'s gate is not anchored on the waiting-approval node`).toContain(
        "`waiting-approval`",
      );
      expect(
        clause,
        `${skill}'s gate does not name the content and direction the orchestrator authored`,
      ).toContain("content and direction");
      expect(
        clause,
        `${skill}'s gate does not authorize the engine's next face through the review and fix rounds to closure`,
      ).toContain("one approval authorizes the engine's `next:` face");
      expect(
        clause,
        `${skill}'s gate does not keep the boundary: approval authorizes neither the finished state nor rounds outside the document line`,
      ).toContain("does not authorize the document's finished state itself");
      expect(
        clause,
        `${skill}'s gate does not invalidate the approval when the orchestrator rewrites the document through backfill-document`,
      ).toContain("`backfill-document`");
    }
  });

  // The nomination is a reader obligation, not an engine restatement: the gate hands the
  // author a value, so the read-only invocation that produces it is named where the gate is.
  it("each gate names the read-only invocation that prints the value it points the author at", () => {
    for (const skill of DISPATCH_OWNERS) {
      const clause = SURFACE.clauseOf(skill, TOKENS.approvalGate);
      for (const form of NOMINATION_FORMS) {
        expect(clause, `${skill}'s gate points at the board without naming ${form}`).toContain(
          form,
        );
      }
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

describe("P22 §7.3 — the submission line names the authorship, inside the gate sentence", () => {
  it("each approval-gate sentence carries the submission declaration", () => {
    expect(SURFACE.carrying(TOKENS.submission)).toEqual([...DISPATCH_OWNERS].sort());
    for (const skill of DISPATCH_OWNERS) {
      expect(
        SURFACE.clauseOf(skill, TOKENS.approvalGate),
        `${skill}'s submission line is not inside the approval-gate sentence`,
      ).toContain(TOKENS.submission);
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
      countOf(hub, DOCS_FIX_REF),
      "the `NEXT-LOOP` hub hands the document rows on without naming the program that repairs the document",
    ).toBe(1);
    expect(
      countOf(hub, DOCS_FIX_PI_REF),
      "the `NEXT-LOOP` hub's repair pointer pairs no pi form",
    ).toBe(1);
  });
});

describe("P22 §2 — the severity rubric is stated once, in the engine", () => {
  it("no shipped consumer file restates a rubric anchor phrase", () => {
    // The scan root is the ship: each skill's SKILL.md plus the branch files its procedure
    // carries. A restatement in a branch file is the same defect as one in the SKILL.md — the
    // criteria prose is where a branch file speaks, so it is where a copy would land.
    expect(new RubricScan(SKILLS_DIR).violations()).toEqual([]);
  });

  it("reads the branch files — a planted restatement under `branches/` goes red", () => {
    // The arm the shipped-green one cannot give: with no branch file in the tree yet, the
    // scan could be reading nothing at all. The planted fixture names the file it reads and
    // then names the phrase it caught.
    const root = mkdtempSync(path.join(tmpdir(), "rubric-scan-"));
    try {
      const branches = path.join(root, "cdd-plan", "branches");
      mkdirSync(branches, { recursive: true });
      writeFileSync(path.join(root, "cdd-plan", "SKILL.md"), "# cdd-plan\n");
      const branchFile = path.join("cdd-plan", "branches", "plan.md");
      writeFileSync(path.join(root, branchFile), "- the declared acceptance gate holds\n");
      const scan = new RubricScan(root);
      expect(scan.files()).toContain(branchFile);
      expect(scan.violations()).toEqual([branchFile]);
      writeFileSync(path.join(root, branchFile), "- every mapped task answers the spec\n");
      expect(scan.violations()).toEqual([]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("P48 — the two authoring flows import the procedure instead of restating it", () => {
  it("each `run-cdd-docs-review-session` node carries one import, in both spellings", () => {
    for (const skill of SELF_REVIEW_IMPORTERS) {
      const node = nodeOf(SURFACE.text(skill), "run-cdd-docs-review-session");
      expect(
        node.length,
        `${skill} carries no \`run-cdd-docs-review-session\` node`,
      ).toBeGreaterThan(0);
      // One import, counted in both spellings: the Claude Code plugin form and pi's flat form.
      expect(
        countOf(node, DOCS_REVIEW_REF),
        `${skill}'s \`run-cdd-docs-review-session\` imports no procedure`,
      ).toBe(1);
      expect(
        countOf(node, DOCS_REVIEW_PI_REF),
        `${skill}'s \`run-cdd-docs-review-session\` pairs no pi form`,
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

describe("P48 — the procedure's two modes are separated by name, one clause each", () => {
  const text = SURFACE.text("cdd-docs-review");
  const dispatch = subsectionBodyOf(text, MODE_HEADS.dispatch);
  const authorSide = subsectionBodyOf(text, MODE_HEADS.authorSide);
  // The clauses the two modes share: from the `## Disciplines` heading line to whichever mode
  // discipline comes first. BOTH endpoints are declared here — the start is that section's
  // heading, never the top of the file. The section sits last in this entry, so a slice from the
  // file's start would cross `## Flow Digraph`, `## Node Definitions`, `## Invariants` and
  // `## Failure Modes`, and the `carry` node's `Do` names the round's carrier: the arm would then
  // redden somewhere that has nothing to do with the clauses both modes share.
  const modeStarts = [MODE_HEADS.dispatch, MODE_HEADS.authorSide]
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

describe("P53 — severity stays with the procedure, the lens set with the branch", () => {
  const text = SURFACE.text("cdd-docs-review");
  const branches = branchTextsOf();
  const declared = new Map([...branches].map(([file, body]) => [file, lensWordsOf(body)] as const));
  const lens = [...new Set([...declared.values()].flat())].sort();

  /** The two segments that state where a finding's severity comes from — the mode a review round
   *  runs in, and the node that writes the findings. */
  const severitySegments = (source: string): ReadonlyMap<string, string> =>
    new Map([
      ["dispatch", subsectionBodyOf(source, MODE_HEADS.dispatch)],
      ["carry", nodeOf(source, "carry")],
    ]);

  it("every branch file declares the lens set its type's findings carry", () => {
    expect(declared.size, "the procedure ships no branch file").toBeGreaterThan(0);
    for (const [file, words] of declared) {
      expect(words.length, `branches/${file} declares no lens word`).toBeGreaterThan(0);
    }
  });

  it("the entry declares no lens word of its own", () => {
    // Which side owns the set is the fact — not how the entry phrases its pointer at it. The
    // entry names `branches/<TARGET_TYPE>.md` and the `lens` field; a word list here would be a
    // second home, and the branch files would stop being the set's one owner.
    expect(lens.length, "no branch file declares a lens word").toBeGreaterThan(0);
    expect(entryLensWordsOf(text, lens), "the entry restates a branch's lens word").toEqual([]);
    expect(text, "the entry carries a lens vocabulary section").not.toContain(LENS_SECTION);
  });

  it("bites on a word list moved back into the entry", () => {
    // The arm the shipped-green check cannot give: with the entry clean today, a reader that
    // matched nothing would still answer "empty". The planted list names the word it declares.
    const first = lens[0] ?? "";
    const planted = `${LENS_SECTION}\n\n| lens | the question it asks |\n| --- | --- |\n| \`${first}\` | the question |\n`;
    expect(entryLensWordsOf(planted, lens)).toEqual([first]);
  });

  it("both severity sources name this procedure's calibration block", () => {
    const split = new SeveritySplit(severitySegments(text), lens);
    for (const [site, clause] of split.clauses()) {
      expect(clause.length, `${site} states no severity source`).toBeGreaterThan(0);
      expect(clause, `${site} does not name the shared calibration`).toContain(CALIBRATION_TOKEN);
    }
  });

  it("neither severity source points at a branch", () => {
    // The branch already owns the lens words; pointing severity there too makes the per-type
    // file the second home, which is the drift P53 retired.
    expect(new SeveritySplit(severitySegments(text), lens).branchPointers()).toEqual([]);
  });

  it("bites on a severity source moved onto the branch", () => {
    const first = lens[0] ?? "";
    for (const planted of [
      `A finding carries the severity its \`${BRANCH_PATH_TOKEN}<TARGET_TYPE>.md\` assigns`,
      `A finding carries the severity this type's branch declares with \`${first}\``,
    ]) {
      const segments = new Map([["dispatch", planted]]);
      expect(new SeveritySplit(segments, lens).branchPointers()).toEqual(["dispatch"]);
    }
  });

  it("the `carry` node states that a finding names its class, not one instance", () => {
    // A landing pin, not a word anywhere in the file: `carry` is the node a dispatched round
    // writes its findings from, and the same sentence moved to a neighbouring node would leave
    // that node free to cite one instance it never swept. The severity arm above reads the
    // node's calibration clause, so a move does not turn it red — this arm does.
    expect(nodeOf(text, "carry")).toContain("A finding names its class");
  });
});

describe("P53 — every document type ships its branch file, and the reading node names it", () => {
  const files = branchTextsOf();
  const entry = SURFACE.text("cdd-docs-review");

  it("ships one branch file per document type, and no file a type does not name", () => {
    // Both directions of one fact: a type whose file is missing has no criteria to read, and a
    // file no type names is criteria nothing selects. The file name is the type, so the
    // comparison is between the directory and the target vocabulary, not against a list here,
    // and either side is named rather than folded into a count.
    const onDisk = [...files.keys()].sort();
    const expected = DOC_TYPE_VALUES.map((type) => `${type}.md`).sort();
    const missing = expected.filter((file) => !onDisk.includes(file));
    const extra = onDisk.filter((file) => !expected.includes(file));
    expect({ missing, extra }, "the branch directory and the document types disagree").toEqual({
      missing: [],
      extra: [],
    });
  });

  it("the reading node names the branch the type selects, with no mapping table", () => {
    // Structural only: the pointer exists. Which branch a type reads is the type's own name —
    // there is nothing here to keep in step, and nothing to consult between the two cells.
    const node = nodeOf(entry, "read-target");
    expect(node.length, "the procedure carries no `read-target` node").toBeGreaterThan(0);
    expect(node, "`read-target` names no branch file for the type").toContain(BRANCH_SELECTOR);
  });

  it("each branch file opens by naming the type it serves", () => {
    // The stale-pair handling the pairing release relies on: a branch that says which type it
    // serves makes an old skill under a new engine read as a missing branch rather than as a
    // document that passed. Judged on the head, where the declaration lives.
    for (const type of DOC_TYPE_VALUES) {
      const text = files.get(`${type}.md`) ?? "";
      const opening = text.split("\n\n").slice(0, BRANCH_OPENING_BLOCKS).join("\n\n");
      expect(text.split("\n")[0], `branches/${type}.md does not open on its own type`).toBe(
        `# ${type} branch`,
      );
      expect(opening, `branches/${type}.md does not declare the type it serves`).toContain(
        `serves the target type \`${type}\``,
      );
    }
  });

  it("each branch file carries this type's coordinate tier as a table of named rows", () => {
    // The tier is this type's criteria for coordinates, and its shape is one table with one row
    // per criterion: the arm reads the table's presence and its key column, never the wording.
    // `single-spec` borrows the `phase-spec` keys — both types are one review kind, and that
    // file keeps the wording, so a copy here would be the second home it forbids.
    for (const type of DOC_TYPE_VALUES) {
      const text = files.get(`${type}.md`) ?? "";
      expect(text, `branches/${type}.md carries no coordinate-tier table`).toContain(TIER_SECTION);
      const expected = type === "single-spec" ? TIER_ROW_KEYS["phase-spec"] : TIER_ROW_KEYS[type];
      expect(tierRowKeysOf(text), `branches/${type}.md coordinate-tier row keys`).toEqual([
        ...expected,
      ]);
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
const KIND_NOUNS = ["spec", "plan", "charter", "downstream author", "implementer", "phase author"];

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

/** The shipped review procedure's files — its `SKILL.md` and every branch file beside it. The
 *  domain is the DIRECTORY, not the entry file: a type file that kept the old pointer would
 *  send its round to a scale nobody reads, and the entry-side pin would stay green. */
const procedureFiles = (): ReadonlyMap<string, string> => {
  const files = new Map<string, string>();
  const root = path.join(SKILLS_DIR, "cdd-docs-review");
  const entry = path.join(root, "SKILL.md");
  if (existsSync(entry)) files.set("SKILL.md", readFileSync(entry, "utf8"));
  for (const [file, text] of branchTextsOf()) files.set(`branches/${file}`, text);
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
    // different-set arm below could see it.
    expect(block).toContain("this document");
    expect(block).toContain("a reasonable reader");
    const offending = KIND_NOUNS.filter((noun) => new RegExp(`\\b${noun}\\b`).test(block));
    expect(offending, "the block carries a kind-specific noun").toEqual([]);
  });

  it("is a different set from the engine's rubric — the code face's tiers are not these", () => {
    // Two grading tables, two homes: the document block grades a document's finding, and the
    // code faces' rubric is folded into their prompt from the engine. A copy of the rubric's
    // tier prose here would be the second home the split retired.
    expect(block).not.toContain(SEVERITY_RUBRIC);
    expect(block, "the block restates the code face's blocker tier").not.toContain(
      "the functional result departs from expectation",
    );
    expect(SEVERITY_RUBRIC, "the engine's rubric took the document face's criterion").not.toContain(
      "changes what the person acting on this document has to do",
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
      (type) => !(files.get(`branches/${type}.md`) ?? "").includes(CALIBRATION_POINTER),
    );
    expect(missing, "a type file carries no pointer to the block").toEqual([]);
  });

  it("bites on a pointer moved back into a type file", () => {
    // The arm the shipped-green scan cannot give: with the directory clean today, a reader that
    // matched nothing would still answer "empty". The planted text names the file and the
    // fragment it caught.
    const planted =
      "# plan branch\n\nSeverity is the engine's: the prompt's shared calibration carries it.\n";
    const hits = PROMPT_POINTERS.filter((pointer) => planted.includes(pointer)).map(
      (pointer) => `branches/plan.md: ${pointer}`,
    );
    expect(hits).toEqual([
      "branches/plan.md: Severity is the engine's",
      "branches/plan.md: the prompt's shared calibration carries it",
    ]);
  });
});
