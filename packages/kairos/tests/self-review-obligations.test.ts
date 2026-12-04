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
//   ⑥ THE ID RESOLUTION (one direction) — every discipline id a writing flow cites must
//      resolve in the review procedure's own id block, which is the id's one definition
//      home. The block may carry ids no flow cites: a discipline is cited where a step
//      binds to it, so equality between the two sides is never the fact;
//   ⑦ THE TWO MODES (×1, `cdd-docs-review`) — the procedure's body splits at its two bolded
//      mode headings, and the split is asserted as a pair: the dispatch mode names the carrier
//      (`OUTPUT_HANDOFF`) and hands the status to the engine, the author-side mode names
//      neither, the shared preamble names no carrier at all, and neither mode prints.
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
import { DOC_TYPE_VALUES, TARGET_TYPE_VALUES } from "../../cdd-engine/src/docs/identity/types.ts";
import { RULE_REGISTRY } from "../../cdd-engine/src/docs/judging/rules.ts";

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

/** The id shape a discipline citation is written in: lowercase words joined by hyphens. One
 *  backticked token of that shape is a citation unless another declaration owns the name. */
const ID_SHAPE = /`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`/g;

/** The kebab-case names a citing file may carry that are NOT discipline citations, because
 *  another declaration already owns each: the engine's rule ids, its document and target
 *  words, its skill roster, plus the two names declared outside every table this file can
 *  read — the `doc-drift` route station (`run/advance/next.ts`) and `cdd-design`'s two
 *  routing modes. A token of the id shape outside this set is a citation. */
const DECLARED_NON_CITATIONS: readonly string[] = [
  ...RULE_REGISTRY.map((row) => row.id),
  ...DOC_TYPE_VALUES,
  ...TARGET_TYPE_VALUES,
  ...Object.keys(SKILL_ANATOMY.skills.registry),
  "doc-drift",
  "new-program",
  "phase-within-program",
];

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

/** The node names one shipped text declares — the names its own anatomy headings own. */
const nodeNamesOf = (text: string): readonly string[] =>
  [...text.matchAll(/^### `([^`]+)`/gm)].map((match) => match[1] ?? "");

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
 * ObligationRefs — the reference side's one-directional check: an id a shipped skill cites
 * must resolve in the definition block. The direction is the fact the two sides are: the block
 * states what each discipline asks (its definition), a flow cites the disciplines one of its
 * steps binds to (its reference), and a flow binds to a subset by nature. Requiring equality
 * would redden on that subset and stay silent about a citation that resolves nowhere.
 */
class ObligationRefs {
  readonly #defined: ReadonlySet<string>;
  readonly #declared: ReadonlySet<string>;

  constructor(defined: readonly string[], declared: readonly string[]) {
    this.#defined = new Set(defined);
    this.#declared = new Set(declared);
  }

  /** Every id-shaped backticked token in one shipped text, minus the names another
   *  declaration owns — the caller passes the names the text's own anatomy headings declare. */
  cited(text: string, owned: readonly string[] = []): readonly string[] {
    const owners = new Set([...owned, ...this.#declared]);
    const cited = new Set<string>();
    for (const match of text.matchAll(ID_SHAPE)) {
      const id = match[1] ?? "";
      if (!owners.has(id)) cited.add(id);
    }
    return [...cited].sort();
  }

  /** The cited ids that resolve nowhere — an empty list is the pass, and every unresolved id
   *  is named, so one dead citation does not stand in for the rest. */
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
  const refs = new ObligationRefs(defined, DECLARED_NON_CITATIONS);

  it("states the definition block, so the check has a side to resolve against", () => {
    expect(defined.length).toBeGreaterThan(0);
    expect(new Set(defined).size, "the definition block repeats an id").toBe(defined.length);
  });

  it("resolves every id the three citing flows name — cited ⊆ defined", () => {
    for (const skill of CITING_SKILLS) {
      const text = SURFACE.text(skill);
      const cited = refs.cited(text, nodeNamesOf(text));
      expect(cited.length, `${skill} cites no discipline id`).toBeGreaterThan(0);
      expect(refs.unresolved(cited), `${skill} cites an id no definition block carries`).toEqual(
        [],
      );
    }
  });

  it("bites on a planted citation — an undefined id is named, not absorbed", () => {
    // The arm the shipped-green check cannot give: an id nothing defines must be reported by
    // name. Without it, a scan that reads no token at all would still answer "empty".
    const planted = "Bind `facets-before-filling` here, and `domain-before-rules` beside it.";
    const cited = refs.cited(planted);
    expect(cited).toEqual(["domain-before-rules", "facets-before-filling"]);
    expect(refs.unresolved(cited)).toEqual(["domain-before-rules"]);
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
