// scripts/__tests__/next-loop-twin.test.ts — the repo-level twin pin for the
// graded convergence loop (P22 · design spec §5, acceptance "分级判收敛").
//
// The method's spine — "a blocker sends the line back to fix and re-review, warn-only
// converges as REVIEW_FIX" — is drawn in all four sources. This pin asserts both
// convergence statements across the next-loop and architecture pairs, pins the
// closure declaration the runtime source still carries, and keeps the retired soft-cap
// vocabulary at zero across the diagrams and the shipped sites that named it — so
// either side drifting turns the pin red.
//
// Zero module-level bare functions — the reader is a class (the repo's zero-`function`
// discipline applies to `scripts/`).

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/** The repo root — the diagram sources and the runtime source both resolve under it. */
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIAGRAM_SRC = path.join(ROOT, "docs", "diagrams", "src");
const NEXT_SOURCE = path.join(ROOT, "packages", "cdd-engine", "src", "run", "advance", "next.ts");

/** The two convergence statements the twin pin covers — the phrases each one may be written
 *  in (the diagrams are bilingual, so a statement matches either locale's wording). */
const STATEMENTS = {
  blockerReReview: [/blocker[^"]*re-review/i, /blocker[^"]*重新评审/],
  // The two-tier wording: ONE string names `warn` and closes as `REVIEW_FIX`. The
  // negative lookahead keeps the RETIRED `warn/nit` spelling out of the match, so the
  // arm has two halves — the retired string reads zero, the warn-only sentence reads one.
  warnNitReviewFix: [/warn(?!\s*\/\s*nit)[\s\S]*REVIEW_FIX/i],
} as const;

/** The `REVIEW_FIX` closing word a warn-only closure must name. */
const REVIEW_FIX_WORD = "REVIEW_FIX";

/** The retired soft-cap vocabulary — no diagram source and no site A4 names may carry a word
 *  from this list, matched case-insensitively so a label or node id cannot slip through by
 *  casing. The unhyphenated `softcap` stem catches the removed node and `fix-softcap` edge. */
const RETIRED_VOCABULARY = [
  "soft cap",
  "软上限",
  "soft-cap",
  "softcap",
  "softCap",
  "REVIEW_CYCLE_CAP",
  "SOFT_CAP_SUGGESTION",
  "consecutiveBlockers",
  "blockerRunOf",
  "blockerRun",
] as const;

/** Every file under one repo-relative directory, in sorted order — one scan root so a new
 *  engine module cannot escape the retirement arm. */
const filesUnder = (dir: string): readonly string[] => {
  const found: string[] = [];
  for (const entry of readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...filesUnder(rel));
    else found.push(rel);
  }
  return found.sort();
};

/** The shipped and engine sites the retirement arm scans beside the four diagram sources. */
const RETIRED_SITES = [
  ...filesUnder("packages/cdd-engine/src"),
  "packages/kairos/skills/cdd-dev/SKILL.md",
  "packages/cdd-engine/README.md",
  "packages/cdd-engine/README.zh-CN.md",
] as const;

/**
 * One diagram source — its file name plus every string value it carries (the
 * statement text lives in states / transitions / cards, so the walk collects them
 * all rather than guessing a section).
 */
class DiagramSource {
  readonly name: string;
  readonly strings: readonly string[];

  private constructor(name: string, strings: readonly string[]) {
    this.name = name;
    this.strings = strings;
  }

  /** Read one source under `docs/diagrams/src` and flatten its string values. */
  static of(name: string): DiagramSource {
    const text = readFileSync(path.join(DIAGRAM_SRC, `${name}.json`), "utf8");
    return new DiagramSource(name, DiagramSource.#stringsOf(JSON.parse(text)));
  }

  /** Every string value a statement may live in, whichever wording it was written in. */
  static #stringsOf(node: unknown): string[] {
    if (typeof node === "string") return [node];
    if (Array.isArray(node)) return node.flatMap((item) => DiagramSource.#stringsOf(item));
    if (node !== null && typeof node === "object") {
      return Object.values(node).flatMap((value) => DiagramSource.#stringsOf(value));
    }
    return [];
  }

  /** The strings that carry a statement (all patterns are alternatives). */
  carrying(patterns: readonly RegExp[]): readonly string[] {
    return this.strings.filter((text) => patterns.some((pattern) => pattern.test(text)));
  }
}

/** The four sources of the twin — two next-loop + two architecture, one pair per locale. */
const NEXT_LOOP = [DiagramSource.of("next-loop.en"), DiagramSource.of("next-loop.zh-CN")];
const ARCHITECTURE = [DiagramSource.of("architecture.en"), DiagramSource.of("architecture.zh-CN")];
const SOURCES = [...NEXT_LOOP, ...ARCHITECTURE];

describe("the graded convergence loop — the diagrams and the runtime agree (the twin pin)", () => {
  it("the four sources together cover both convergence statements", () => {
    expect(SOURCES.length).toBe(4);
    for (const [statement, patterns] of Object.entries(STATEMENTS)) {
      const carriers = SOURCES.filter((source) => source.carrying(patterns).length > 0);
      expect(carriers.length, `no source carries the ${statement} statement`).toBeGreaterThan(0);
    }
  });

  it("the two next-loop sources carry both convergence statements", () => {
    for (const source of NEXT_LOOP) {
      expect(
        source.carrying(STATEMENTS.blockerReReview).length,
        `${source.name} misses the blocker → re-review statement`,
      ).toBeGreaterThan(0);
      expect(
        source.carrying(STATEMENTS.warnNitReviewFix).some((text) => text.includes(REVIEW_FIX_WORD)),
        `${source.name} misses the warn-only → ${REVIEW_FIX_WORD} statement`,
      ).toBe(true);
    }
  });

  it("the two architecture sources carry both convergence statements", () => {
    for (const source of ARCHITECTURE) {
      expect(
        source.carrying(STATEMENTS.blockerReReview).length,
        `${source.name} misses the blocker → re-review statement`,
      ).toBeGreaterThan(0);
      expect(
        source.carrying(STATEMENTS.warnNitReviewFix).some((text) => text.includes(REVIEW_FIX_WORD)),
        `${source.name} misses the warn-only → ${REVIEW_FIX_WORD} statement`,
      ).toBe(true);
    }
  });

  it("retires the soft cap vocabulary across the diagrams and shipped sites", () => {
    const hits: string[] = [];
    for (const source of SOURCES) {
      for (const text of source.strings) {
        const lowered = text.toLowerCase();
        for (const word of RETIRED_VOCABULARY) {
          if (lowered.includes(word.toLowerCase())) hits.push(`${source.name}: ${word}`);
        }
      }
    }
    for (const rel of RETIRED_SITES) {
      const lowered = readFileSync(path.join(ROOT, rel), "utf8").toLowerCase();
      for (const word of RETIRED_VOCABULARY) {
        if (lowered.includes(word.toLowerCase())) hits.push(`${rel}: ${word}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("the runtime source the diagrams point at still carries the closure declaration", () => {
    const source = readFileSync(NEXT_SOURCE, "utf8");
    expect(source).toContain('| { readonly kind: "done" }');
  });
});
