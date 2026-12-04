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
//   ⑤ ZERO RESTATEMENT — no shipped consumer file re-words the severity rubric (the
//      engine's single source), so the surface carries no second copy to drift. The scan
//      reads each skill's `SKILL.md` AND the branch files its review procedure ships;
//   ⑥ THE ID RESOLUTION (one direction) — every discipline id a writing flow cites at its
//      declared citation site must resolve in the review procedure's own id block, which is the
//      id's one definition home. The site is a POSITION, not a token: a kebab word anywhere else
//      in the flow is never read, so an ordinary name (a route station, a mode) needs no entry
//      anywhere. The block may carry ids no flow cites: a discipline is cited where a step binds
//      to it, so equality between the two sides is never the fact;
//   ⑦ THE TWO MODES (×1, `cdd-docs-review`) — the procedure's body splits at its two bolded
//      mode headings, and the split is asserted as a pair: the dispatch mode names the carrier
//      (`OUTPUT_HANDOFF`) and hands the status to the engine, the author-side mode names
//      neither, the shared preamble names no carrier at all, and neither mode prints;
//   ⑧ THE SEVERITY / LENS SPLIT (×1, `cdd-docs-review`) — severity is cross-type and stays on
//      the prompt's shared calibration, the label set is per-type and lives in the branch. Both
//      severity sources name the calibration and no branch path, and each branch file declares
//      that type's lens words while the entry declares none;
//   ⑨ THE BRANCH SELECTOR (×1, `cdd-docs-review`) — the criteria leave the prompt, so the branch
//      file is the only place a document round reads its criteria from. Three structural facts
//      keep that reachable: one file per document type, the reading node naming
//      `branches/<TARGET_TYPE>.md` with no mapping table beside it, and each file opening by
//      naming the type it serves. A deleted pointer or a renamed file reddens here instead of
//      reaching a published pair whose every document round starts with no criteria.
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
import { DOC_TYPE_VALUES } from "../../cdd-engine/src/docs/identity/types.ts";

/** The shipped skills root — every pinned file resolves under it. */
const SKILLS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../skills");

/** The closed six-skill roster on disk (the files this pin reads). */
const ROSTER = [
  "cdd-close",
  "cdd-design",
  "cdd-dev",
  "cdd-docs-review",
  "cdd-plan",
  "cdd-spec-writer",
] as const;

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

/** The pinned surface tokens — one spelling per obligation (the shipped word face). */
const TOKENS = {
  approvalGate: "**Approval gate**",
  writeAuthority: "**Write authority**",
  submission: "this document was written by the orchestrator in this session",
  roundLog: ".kairos/cdd/<slug>/logs/",
  blockedChannel: "`CDD_BLOCKED`",
} as const;

/** The severity rubric's anchor phrases — the engine's ONE source; a consumer file that
 *  repeats any of them has shipped a second copy of the rubric (§2's zero-restatement
 *  rule). */
const RUBRIC_RESTATEMENTS = ["declared acceptance gate", "a legal input escapes", "set aside"];

/** The heading the self-check obligations block opens with — the ids it lists are the
 *  definition home, and this block is where the procedure states them. */
const OBLIGATION_HEAD = "**The self-check obligations**";

/** The two bolded mode headings the procedure's body splits at — the boundary this pin reads.
 *  `dispatch` is the mode a review round runs in, `authorSide` the checklist a writing flow
 *  holds itself to before submitting. */
const MODE_HEADS = {
  dispatch: "**Dispatch round**",
  authorSide: "**Author-side self-check**",
} as const;

/** The mode segment of one shipped text: from its bolded heading to the next bolded paragraph
 *  start, so a clause reads as belonging to the mode it sits in rather than to the whole file. */
const modeSegmentOf = (text: string, head: string): string => {
  const start = text.indexOf(head);
  if (start === -1) return "";
  const rest = text.slice(start + head.length);
  const next = rest.search(/\n\*\*[A-Z]/);
  return next === -1 ? rest : rest.slice(0, next);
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

/** The token each severity source has to carry — the prompt side of P53's split. */
const CALIBRATION_TOKEN = "shared calibration";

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

/** The branch-owned lens words an entry text takes up in its own words — a backticked token is
 *  the declaration form; the same spelling as an ordinary noun stays prose, and position rather
 *  than this pin resolves it. */
const entryLensWordsOf = (text: string, words: readonly string[]): readonly string[] =>
  words.filter((word) => text.includes(`\`${word}\``));

/** How many times a segment states a token — the import pin counts ONE import, and its two
 *  harness spellings are the two tokens it is counted in. */
const countOf = (segment: string, token: string): number => segment.split(token).length - 1;

/** The ids the procedure lists in its self-check obligations block: the bullet ids under
 *  `OBLIGATION_HEAD`, up to the first non-bullet paragraph after them. This IS the definition
 *  home — an id resolves here or it resolves nowhere. */
const obligationIdsOf = (text: string): readonly string[] => {
  const head = text.indexOf(OBLIGATION_HEAD);
  if (head === -1) return [];
  const ids: string[] = [];
  for (const line of text.slice(head).split("\n").slice(1)) {
    const match = /^- `([a-z][a-z-]*)` — /.exec(line);
    if (match !== null) {
      ids.push(match[1] ?? "");
      continue;
    }
    if (ids.length > 0 && line.trim().length > 0) break;
  }
  return ids;
};

/**
 * CitationSites — the reference side's one-directional check: an id a shipped skill cites must
 * resolve in the definition block. Each side is one fact of its own: the block states what each
 * discipline asks (its definition), and a flow names the disciplines the step at its declared
 * site binds to (its citation). A flow binds to a subset by nature, so requiring equality would
 * redden on that subset while staying silent about a citation that resolves nowhere. The scanned
 * surface is the declared site alone — see `CITATION_SITES` for the boundary it draws.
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
 * SeveritySplit — P53's division of labour, read on the two clauses that state where a finding's
 * severity comes from: the mode a review round runs in and the node that writes the findings.
 * The split is severity → the prompt's shared calibration (cross-type, one home, engine-side)
 * and lens word → this type's branch (per-type). This pin reads WHICH SIDE each clause points
 * at, never how the sentence carrying it is worded — judging wording is the class of gate this
 * phase refuses.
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
 * are the two grep shapes the pins need (a file hit vs the ONE sentence that carries a
 * clause, so "the submission line sits inside the approval-gate sentence" is checkable).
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

  /** The roster members whose text carries a token, in roster order. */
  carrying(token: string): readonly string[] {
    return ROSTER.filter((skill) => this.text(skill).includes(token));
  }

  /** The ONE clause carrying a token — from the token to the next bolded clause start
   *  (or the end of the line), so a clause written as several sentences stays whole. */
  clauseOf(skill: string, token: string): string {
    const text = this.text(skill);
    const start = text.indexOf(token);
    if (start === -1) return "";
    const rest = text.slice(start + token.length);
    const next = rest.search(/\s\*\*[A-Z]/);
    return next === -1 ? (rest.split("\n")[0] ?? "") : rest.slice(0, next);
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

describe("P53 — a cited discipline id resolves in the procedure's own definition block", () => {
  const defined = obligationIdsOf(SURFACE.text("cdd-docs-review"));
  const refs = new CitationSites(defined);

  it("states the definition block, so the check has a side to resolve against", () => {
    expect(defined.length).toBeGreaterThan(0);
    expect(new Set(defined).size, "the definition block repeats an id").toBe(defined.length);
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
      expect(refs.unresolved(cited), `${skill} cites an id no definition block carries`).toEqual(
        [],
      );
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
  const dispatch = modeSegmentOf(text, MODE_HEADS.dispatch);
  const authorSide = modeSegmentOf(text, MODE_HEADS.authorSide);
  const preamble = text.slice(0, text.indexOf(MODE_HEADS.dispatch));

  it("carries both modes, each as its own paragraph", () => {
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
    // The promotion this arm forbids: lift the carrier sentence into the shared preamble and
    // every per-mode assertion above stays green while both consumers are told to write a
    // carrier the authoring flows never define.
    expect(preamble.length, "the dispatch heading opens the body").toBeGreaterThan(0);
    expect(preamble, "the shared preamble carries the round's carrier").not.toContain(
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

describe("P53 — severity stays with the prompt, the lens set with the branch", () => {
  const text = SURFACE.text("cdd-docs-review");
  const branches = branchTextsOf();
  const declared = new Map([...branches].map(([file, body]) => [file, lensWordsOf(body)] as const));
  const lens = [...new Set([...declared.values()].flat())].sort();

  /** The two segments that state where a finding's severity comes from — the mode a review round
   *  runs in, and the node that writes the findings. */
  const severitySegments = (source: string): ReadonlyMap<string, string> =>
    new Map([
      ["dispatch", modeSegmentOf(source, MODE_HEADS.dispatch)],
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

  it("both severity sources name the prompt's shared calibration", () => {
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
});
