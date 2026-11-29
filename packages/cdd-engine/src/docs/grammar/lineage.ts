// packages/cdd-engine/src/docs/grammar/lineage.ts
// The lineage read: a document's own bytes answer which versions its history table
// declares, and which one is the newest.
//
// Same precedent as `doc-body.ts`: the `## Change history` section is located through the
// tree's rank-2 section read, by the section's normalized name, never through the
// recognition vocabulary and never through a bare regex over the whole text — a fenced
// sample of that heading inside the body stays prose.
//
// Two reads are deliberate, and each is the arm a "tidier" version would break:
//   · the version token is read ANYWHERE in the row's first cell. `| v1.2 (seeded) |` reads
//     `v1.2`, which is the search the cross-document chain read has always performed; an
//     anchored whole-cell read (`^v\d+\.\d+$`) would drop that token and change a verdict.
//   · a row whose cell count disagrees with the table header is STILL a lineage row. Its
//     shape is `change-history-row-shape`'s finding, never a reason to fall back to an older
//     row — filtering by header width would silently derive a stale version for exactly the
//     documents whose newest row hard-wraps.
//
// `rankOf` is the ONE numeric ordering implementation of a version token: the judgment plane
// delegates to it instead of carrying a second `major · minor` expression.

import { MarkdownTree } from "./markdown-tree.ts";
import type { TableRecord } from "./types.ts";

/** The normalized rank-2 heading of the registration section — the one section this read
 *  locates. */
const CHANGE_HISTORY = "change history";

/** The version token shape — unanchored on purpose (see the module comment). */
const VERSION_TOKEN = /v\d+\.\d+/;

/**
 * Lineage — one document's declared version history. Immutable after construction; every read
 * is pure. Invariant: `versions` is every history body row's first-cell token, in row order,
 * and `latest` is the numerically greatest of them — never the last row and never the
 * lexically greatest token.
 */
export class Lineage {
  readonly #versions: readonly string[];

  private constructor(versions: readonly string[]) {
    this.#versions = versions;
  }

  /** Read one document's lineage — the single construction entry. */
  static of(content: string): Lineage {
    const versions: string[] = [];
    for (const table of Lineage.#historyTables(content)) {
      for (const row of table.body) {
        const token = row.cells[0]?.match(VERSION_TOKEN);
        if (token === null || token === undefined) continue;
        versions.push(token[0]);
      }
    }
    return new Lineage(versions);
  }

  /** Every version the history table declares, in row order — one entry per row that
   *  carries a token in its first cell, whatever the row's width. */
  get versions(): readonly string[] {
    return this.#versions;
  }

  /** The newest declared version by NUMERIC order (`v0.10` outranks `v0.9`), or null when
   *  the history table declares none. */
  get latest(): string | null {
    let newest: string | null = null;
    for (const version of this.#versions) {
      if (newest === null || Lineage.rankOf(version) > Lineage.rankOf(newest)) newest = version;
    }
    return newest;
  }

  /** The version a document reports: the register's newest row, falling back to the head
   *  declaration only when the register declares no version at all. */
  versionOf(declared: string | null): string | null {
    return this.latest ?? declared;
  }

  /** The numeric rank of a version token — the ONE ordering implementation. */
  static rankOf(version: string): number {
    const [major, minor] = version.replace(/^v/, "").split(".");
    return Number(major) * 1_000_000 + Number(minor);
  }

  /** The tables of every `## Change history` section — read off the tree's own table
   *  records, so a fenced sample is no table and a blank-line-detached row run is still
   *  part of its section. */
  static #historyTables(content: string): readonly TableRecord[] {
    const tree = MarkdownTree.parse(content);
    const spans = tree
      .sections()
      .filter((section) => Lineage.#namesChangeHistory(section.text))
      .map((section) => ({
        from: section.line,
        to: section.line + section.lines.length,
      }));
    if (spans.length === 0) return [];
    return tree.document
      .tables()
      .filter((table) => spans.some((span) => table.from >= span.from && table.from <= span.to));
  }

  /** Whether a heading line names the registration section — markers and whitespace
   *  dropped, case folded (the same literal comparison `doc-body.ts` makes). */
  static #namesChangeHistory(heading: string): boolean {
    return (
      heading
        .trim()
        .replace(/^#+\s*/, "")
        .trim()
        .toLowerCase() === CHANGE_HISTORY
    );
  }
}
