// packages/kairos/tests/self-review-obligations.test.ts — the consumer-surface pins for
// P22 §7 (design spec "消费面义务"). The obligations live on the shipped SKILL.md face
// and nowhere else in the engine, so they are pinned by grep over the six products:
//
//   ① the self-review POINTER (×1, `cdd-docs-review`) — the review procedure names the
//      skill-anatomy contract's `SELF_REVIEW_OBLIGATIONS` registry instead of restating
//      the registered questions (the registration itself is pinned in skill-anatomy.test.ts);
//      the authoring flows import that procedure for their own
//      `run-cdd-docs-review-session` node, so the registry's name resolves to one shipped file;
//   ② the APPROVAL GATE (×3) — every flow that dispatches the first NEXT-loop round
//      (`cdd-spec-writer` / `cdd-plan` / `cdd-dev`) submits the artifact and stops;
//   ③ the WRITE AUTHORITY (×3) — the same three state the three-way split (creation to
//      the orchestrator, content-face amendment to the dispatched round, structure face
//      to the orchestrator alone);
//   ④ the SUBMISSION declaration (×3) — the approval-gate sentence itself names the
//      authorship (`this document was written by the orchestrator in this session`);
//   ⑤ the ROUND-LOG pointer (×1, `cdd-dev`) — where the dispatch child's output lands
//      and which line names that path on failure;
//   ⑥ ZERO RESTATEMENT — no shipped SKILL.md re-words the severity rubric (the engine's
//      single source), so the consumer surface carries no second copy to drift;
//   ⑦ THE DOCUMENT-FACE QUESTIONS (×1, `cdd-docs-review`) — the eleven questions the review
//      prompt routes on by id live in the procedure's own numbered block: eleven entries,
//      each keyed by a registered document-side id, the two id sets equal both ways, and a
//      question body in every entry;
//   ⑧ THE TWO MODES (×1, `cdd-docs-review`) — the procedure's body splits at its two bolded
//      mode headings, and the split is asserted as a pair: the dispatch mode names the carrier
//      (`OUTPUT_HANDOFF`) and hands the status to the engine, the author-side mode names
//      neither, the shared preamble names no carrier at all, and neither mode prints.
//
// Zero module-level bare functions — the reader is a class (the repo's zero-`function`
// discipline applies to the kairos test plane too).

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { SELF_REVIEW_OBLIGATIONS } from "../../cdd-engine/src/docs/identity/skill-anatomy.ts";
import { LENS_QUESTION_ROWS } from "../../cdd-engine/src/docs/judging/criteria.ts";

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

/** The flows that carry the contract's registry pointer (§7.1): the document-review
 *  procedure, and no other shipped file. */
const SELF_REVIEW_POINTERS = ["cdd-docs-review"] as const;

/** The authoring flows whose `run-cdd-docs-review-session` node imports the review procedure
 *  instead of naming the registry — one import, in both harness spellings. */
const SELF_REVIEW_IMPORTERS = ["cdd-spec-writer", "cdd-plan"] as const;

/** The one import's two spellings: the Claude Code plugin form and pi's flat namespace. */
const DOCS_REVIEW_REF = "/kairos:cdd-docs-review";
const DOCS_REVIEW_PI_REF = "/skill:cdd-docs-review";

/** The pinned surface tokens — one spelling per obligation (the shipped word face). */
const TOKENS = {
  registry: "SELF_REVIEW_OBLIGATIONS",
  approvalGate: "**Approval gate**",
  writeAuthority: "**Write authority**",
  submission: "this document was written by the orchestrator in this session",
  roundLog: ".kairos/cdd/<slug>/logs/",
  blockedChannel: "`CDD_BLOCKED`",
} as const;

/** The severity rubric's anchor phrases — the engine's ONE source; a SKILL.md that
 *  repeats any of them has shipped a second copy of the rubric (§2's zero-restatement
 *  rule). */
const RUBRIC_RESTATEMENTS = ["declared acceptance gate", "a legal input escapes", "set aside"];

/** The registered self-review questions' titles — the shipped-face baseline the
 *  no-restatement pin below carries (§7.1). The register in `skill-anatomy.ts` is the
 *  single home; this list may not roam from it, and the equality pin does the tying:
 *  a registry row added, reworded or dropped without the matching edit here reddens
 *  that pin by naming the title, so the no-restatement arm can never go quiet for an
 *  obligation the list has not heard of. */
const QUESTION_TITLES: readonly string[] = [
  "Evidence before assertion",
  "Two-axis self-check",
  "Fix what the self-check finds, in this round",
  "A self-check never replaces the review",
  "An assertion lives where it can be refuted",
  "A tree fact is checked in the round that writes it",
  "A derived rule answers four questions first",
  "A field is checked by its provenance",
  "Alternatives before design",
  "Facets before filling",
  "A count is not an identity",
  "One todo per sentence",
];

/** The heading the document-face question block opens with — the only anchor this pin reads. */
const DOC_FACE_HEAD = "**The document-face questions**";

/** The heading the self-check obligations block opens with — the ids it lists are the
 *  registry's, and this block is where a shipped file states them. */
const OBLIGATION_HEAD = "**The self-check obligations**";

/** The block's expected length — the eleven document-side rows of the lens table. */
const DOC_FACE_COUNT = 11;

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

/** One numbered entry of the document-face question block. */
interface QuestionEntry {
  readonly number: string;
  readonly id: string;
  readonly body: string;
}

/** The document-face question block, read off a shipped procedure's text: the numbered items
 *  under `DOC_FACE_HEAD`, each carrying its ordinal, the id the engine routes on and the
 *  sentence the question asks. The block ends at the first line that is not one of its own
 *  entries once it has started — the next bolded paragraph. */
const questionBlockOf = (text: string): readonly QuestionEntry[] => {
  const head = text.indexOf(DOC_FACE_HEAD);
  if (head === -1) return [];
  const entries: QuestionEntry[] = [];
  for (const line of text.slice(head).split("\n").slice(1)) {
    const match = /^(\d+)\. `([a-z][a-z-]*)` — ?(.*)$/.exec(line);
    if (match === null) {
      if (entries.length > 0) break;
      continue;
    }
    entries.push({
      number: match[1] ?? "",
      id: match[2] ?? "",
      body: (match[3] ?? "").trim(),
    });
  }
  return entries;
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

/** How many times a segment states a token — the import pin counts ONE import, and its two
 *  harness spellings are the two tokens it is counted in. */
const countOf = (segment: string, token: string): number => segment.split(token).length - 1;

/** The ids the procedure lists in its self-check obligations block: the bullet ids under
 *  `OBLIGATION_HEAD`, up to the first non-bullet paragraph after them. */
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

/** The document-side ids the lens table registers — the node faces excluded, because their
 *  questions stay in the engine and never move to a procedure. */
const documentQuestionIds = (): readonly string[] =>
  LENS_QUESTION_ROWS.filter(
    (row) => !row.reviewKinds.includes("wave") && !row.reviewKinds.includes("branch"),
  ).map((row) => row.id);

/**
 * The shipped SKILL.md face — read once, queried per skill. `carrying` / `sentenceOf`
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

describe("P22 §7.1 — the self-review questions are pointed at, never restated", () => {
  it("the pointer lands in the review procedure and the two authoring flows, and in no other skill", () => {
    expect(SURFACE.carrying(TOKENS.registry)).toEqual([...SELF_REVIEW_POINTERS].sort());
  });
});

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

describe("P22 §7.1 — the pinned title list is the register's, not a copy of it", () => {
  it("every registered question is pinned, and the list pins nothing unregistered", () => {
    const registered = SELF_REVIEW_OBLIGATIONS.map((row) => row.question);
    const unlisted = registered.filter((question) => !QUESTION_TITLES.includes(question));
    const unregistered = QUESTION_TITLES.filter((title) => !registered.includes(title));
    expect(
      { unlisted, unregistered },
      `QUESTION_TITLES has roamed from SELF_REVIEW_OBLIGATIONS — unlisted: ${JSON.stringify(unlisted)}, unregistered: ${JSON.stringify(unregistered)}`,
    ).toEqual({ unlisted: [], unregistered: [] });
  });
});

describe("P22 §7.1 — the pointers carry no second copy of the questions", () => {
  it("no shipped SKILL.md restates a self-review question", () => {
    for (const skill of ROSTER) {
      for (const title of QUESTION_TITLES) {
        expect(
          SURFACE.text(skill).includes(title),
          `${skill} restates the question "${title}" instead of pointing at the registry`,
        ).toBe(false);
      }
    }
  });
});

describe("P22 §2 — the severity rubric is stated once, in the engine", () => {
  it("no shipped SKILL.md restates a rubric anchor phrase", () => {
    for (const skill of ROSTER) {
      for (const phrase of RUBRIC_RESTATEMENTS) {
        expect(
          SURFACE.text(skill).includes(phrase),
          `${skill} restates the severity rubric ("${phrase}")`,
        ).toBe(false);
      }
    }
  });
});

describe("P48 — the two authoring flows import the procedure, they no longer name the registry", () => {
  it("each `run-cdd-docs-review-session` node carries one import and zero registry mentions", () => {
    for (const skill of SELF_REVIEW_IMPORTERS) {
      const node = nodeOf(SURFACE.text(skill), "run-cdd-docs-review-session");
      expect(
        node.length,
        `${skill} carries no \`run-cdd-docs-review-session\` node`,
      ).toBeGreaterThan(0);
      expect(
        countOf(node, TOKENS.registry),
        `${skill}'s \`run-cdd-docs-review-session\` still names ${TOKENS.registry} instead of importing the procedure`,
      ).toBe(0);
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

describe("P48 — the registered ids the procedure lists are the registry's, both ways", () => {
  const listed = obligationIdsOf(SURFACE.text("cdd-docs-review"));

  it("lists the registered ids, and no id the registry does not know", () => {
    const registered = SELF_REVIEW_OBLIGATIONS.map((row) => row.id);
    const missing = registered.filter((id) => !listed.includes(id));
    const extra = listed.filter((id) => !registered.includes(id));
    expect(
      { missing, extra },
      `the obligation block has roamed from SELF_REVIEW_OBLIGATIONS — missing: ${JSON.stringify(missing)}, extra: ${JSON.stringify(extra)}`,
    ).toEqual({ missing: [], extra: [] });
  });

  it("lists every registered id, so a dropped row is named rather than absorbed", () => {
    expect(listed, "the obligation block must list every registered id").toHaveLength(
      SELF_REVIEW_OBLIGATIONS.length,
    );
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

describe("P48 — the document-face questions are the procedure's, one block of eleven", () => {
  const entries = questionBlockOf(SURFACE.text("cdd-docs-review"));

  it("lists eleven entries, numbered 1 to 11 in order", () => {
    expect(entries.map((entry) => entry.number)).toEqual(
      Array.from({ length: DOC_FACE_COUNT }, (_, index) => String(index + 1)),
    );
  });

  it("keys every entry by a registered document id, and registers none the block omits", () => {
    // Both directions, each naming its own offenders: a row the block forgets and an id the
    // table does not know are different defects with different repairs.
    const registered = documentQuestionIds();
    const shipped = entries.map((entry) => entry.id);
    const missing = registered.filter((id) => !shipped.includes(id));
    const extra = shipped.filter((id) => !registered.includes(id));
    expect(
      { missing, extra },
      `the question block has roamed from LENS_QUESTION_ROWS — missing: ${JSON.stringify(missing)}, extra: ${JSON.stringify(extra)}`,
    ).toEqual({ missing: [], extra: [] });
  });

  it("carries a question body in every entry", () => {
    // Presence, never content: an id set alone stays green while every sentence is dropped
    // or rewritten, and after the projection change the prompt prints the id and the lens.
    for (const entry of entries) {
      expect(entry.body.length, `the entry "${entry.id}" carries no question`).toBeGreaterThan(0);
    }
  });
});
