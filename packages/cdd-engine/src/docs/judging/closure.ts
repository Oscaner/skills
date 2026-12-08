// packages/cdd-engine/src/docs/judging/closure.ts
// The document index and the PROVEN-closure reading over it.
//
//   `DocumentWorld`  — the text-only seam the judging engine reads the repository through:
//                      the documents an identity scan indexed, one read face, an existence
//                      probe, one directory listing and the three doc roots. It carries no
//                      filesystem: `docs/` owns no descriptor, so a judgment reproduces over
//                      a fabricated repository exactly as over the one on disk.
//   `DocumentIndex`  — the slug → document relation read off that seam, plus the two reads
//                      the chain rules ask it (an overall by program slug, whether ANY
//                      identity document carries a slug). It answers a SET and never picks.
//   `ClosedDocument` — the one POSITIVE closure reading: a charter's `## Phase inventory`
//                      rows name a file in two cells (`Design spec` · `Implementation
//                      plan`), and a phase spec and its plan are two faces of ONE
//                      registration. A cell's file name is resolved against the indexed
//                      documents' basenames, and only a UNIQUE hit on the judged document
//                      proves closure: zero hits and several hits prove nothing, because a
//                      registration that no longer identifies one document cannot establish
//                      that anything is closed. An index whose scan discarded a candidate
//                      proves nothing either — a unique survivor over a truncated set is not
//                      a unique identification, so an incomplete index answers `false` and
//                      the closure-gated rows keep running.
//
// The polarity is deliberate and is the opposite of the retired pin face's `#closedBy`
// (which read zero / several hits as CLOSED so a dead `✔ Done` row could not buy a silent
// skip). The shape gate never inherits that tolerance: it closes only on positive
// identification.
//
// Module-level exports are the types, the two path-fact readers and the two classes — zero
// behaviour-carrying bare functions.

import path from "node:path";
import type { RepoPath } from "../../env/paths/root.ts";
import { frontmatterOf } from "../grammar/frontmatter.ts";
import { MarkdownTree } from "../grammar/markdown-tree.ts";
import { type ChainPhase, type CharterParsed, docTypeParsers } from "../identity/doc-parse.ts";
import { DOC_TYPE_VALUES } from "../identity/types.ts";
import { PathShape } from "./shape-rules.ts";

/** One document an identity scan indexed: the coordinate, its declared `slug:` and its
 *  declared `doc-type:` ("" when it declares none). A document with no declared slug is
 *  not indexed — identity is the declared value, never the file name. */
export interface IndexedDocument {
  /** The repo-relative coordinate. */
  readonly rel: RepoPath;
  /** The declared slug. */
  readonly slug: string;
  /** The declared `doc-type:` value, "" when the document declares none. */
  readonly docType: string;
}

/** The three program-document directories, repo-relative — the document world's own path
 *  fact, so a judgment's message names the same roots the index scanned. */
export interface DocRootPaths {
  readonly overalls: RepoPath;
  readonly specs: RepoPath;
  readonly plans: RepoPath;
}

/**
 * DocumentWorld — the repository as the judging engine reads it. Invariant: every answer is
 * a text read of an already-resolved coordinate, so a judgment can never reach the
 * filesystem on its own.
 */
export interface DocumentWorld {
  /** Every indexed document, in path order. */
  documents(): readonly IndexedDocument[];
  /** One document's text, or null when it is unreadable. */
  read(rel: RepoPath): string | null;
  /** Whether a repo-relative target names a readable file. */
  exists(rel: RepoPath): boolean;
  /** The entry names of one repo-relative directory; [] when it holds none. */
  list(directory: RepoPath): readonly string[];
  /** The three doc roots the index scans, by key. */
  roots(): DocRootPaths;
  /** Whether the scan that produced `documents()` discarded NOTHING — no candidate it could
   *  not read, and none it indexed without a recognized doc type. An incomplete scan cannot
   *  answer an absence: what is missing from `documents()` may be sitting on disk, so the
   *  chain's "no identity document" arm stays silent over it. The composition root fills
   *  this from its scan's own discard counts; a world that indexes nothing is not complete. */
  complete(): boolean;
}

/** The document types that identify a program — every declared type except a plan, whose
 *  chain is the identity document sharing its slug. */
const IDENTITY_DOC_TYPES: ReadonlySet<string> = new Set(
  DOC_TYPE_VALUES.filter((type) => type !== "plan"),
);

/** The namespace a repo-root form is written under (`docs/kairos`) — the common parent of
 *  the spec root, derived from the injected doc roots rather than a second literal. */
export const docNamespaceOf = (roots: DocRootPaths): string =>
  path.posix.dirname(PathShape.normalize(roots.specs));

/** The `<segments>` form a sibling-scan message names (`overalls/specs/plans`) — the doc
 *  roots' own base names, never a hand-written copy of them. */
export const docRootNamesOf = (roots: DocRootPaths): string =>
  [roots.overalls, roots.specs, roots.plans]
    .map((root) => path.posix.basename(PathShape.normalize(root)))
    .join("/");

/**
 * DocumentIndex — the slug → document relation over one identity scan. Invariant: a slug
 * answers a SET, and a caller that needs one document asks for the class it wants; nothing
 * here picks a first match on the caller's behalf.
 */
export class DocumentIndex {
  readonly #documents: readonly IndexedDocument[];
  /** The scan's completeness fact, carried WITH the document set it qualifies: one scan, one
   *  index, one answer to "can this index answer an absence?". */
  readonly #complete: boolean;

  constructor(documents: readonly IndexedDocument[], complete: boolean) {
    this.#documents = [...documents];
    this.#complete = complete;
  }

  /** Every indexed document, in the scan's order. */
  documents(): readonly IndexedDocument[] {
    return this.#documents;
  }

  /** Whether the scan producing `documents()` discarded nothing — the fact a negative
   *  identity answer depends on. A caller may assert "carries no identity document" only
   *  when this is true; over an incomplete index the same fact is undecided, not false. */
  complete(): boolean {
    return this.#complete;
  }

  /** Every document declaring one slug — 0, 1 or n. */
  withSlug(slug: string): readonly IndexedDocument[] {
    return this.#documents.filter((entry) => entry.slug === slug);
  }

  /** Whether ANY identity document declares the slug — an identity question, never a first
   *  pick: two of them are the duplicate-identity judgment's, so the chain never claims
   *  "no identity document" over an ambiguous set. */
  hasIdentity(slug: string): boolean {
    return this.withSlug(slug).some((entry) => IDENTITY_DOC_TYPES.has(entry.docType));
  }

  /** The overall document declaring one program slug, or null. */
  charterOf(slug: string): IndexedDocument | null {
    return this.withSlug(slug).find((entry) => entry.docType === "charter") ?? null;
  }
}

/** One charter's parsed Phase-inventory rows — the document plus the cells its rows name,
 *  read once per closure scan. */
interface CharterRows {
  readonly rel: RepoPath;
  readonly phases: readonly ChainPhase[];
}

/** The registration cell's grammar, in its two halves — the form a Phase-inventory row's two
 *  named cells write, defined HERE ONCE so a change to it moves one reader rather than three:
 *  the Done marker (the glyph and the word, the whitespace between them typography rather than
 *  content) and the backticked `.md` tokens that are the documents a cell names. The closure
 *  reading and the board's status column are its two readers, and both read every name a cell
 *  writes — a one-to-many cell never loses its second item. */
const DONE_MARK = /^✔\s*Done/;
const NAMED_TOKEN = /`([^`]+\.md)`/g;

/**
 * ClosedDocument — the closure reading over one index. Invariant: the answer is PROVEN
 * closure only — a unique identification of the judged document by a phase registration's
 * named cell over a scan that discarded nothing — so no absent, ambiguous or incompletely
 * indexed cell ever exempts a document from a shape rule.
 */
export class ClosedDocument {
  readonly #index: DocumentIndex;
  readonly #read: (rel: RepoPath) => string | null;
  #charters: readonly CharterRows[] | null = null;

  /** `read` is the world's text face, not a filesystem: the charter parse reads the same
   *  seam every other judgment reads. */
  constructor(opts: { index: DocumentIndex; read: (rel: RepoPath) => string | null }) {
    this.#index = opts.index;
    this.#read = opts.read;
  }

  /** Whether the judged document is PROVEN closed by a phase inventory's named cells.
   *  `rel` is the judged document's repo-relative path; a cell's file name is compared
   *  against the indexed documents' basenames, and a cell that resolves to zero or several
   *  documents proves nothing. A cell naming several documents is read one name at a time —
   *  the second item is a registration in its own right and never loses to the first. Neither
   *  does any cell over an INCOMPLETE index: a unique survivor of a scan that discarded a
   *  same-named candidate is not a unique identification, and closure is what exempts the
   *  closure-gated rows from running. */
  closed(rel: RepoPath): boolean {
    if (!this.#index.complete()) return false;
    // The one path normalization of the rule plane, not a second spelling of it: the judged
    // path and every indexed entry meet on the same form, so two writings of one location
    // never read as two locations.
    const judged = PathShape.normalize(rel);
    for (const charter of this.#chartersOf()) {
      for (const phase of charter.phases) {
        const cells = [phase.designCell, phase.planCell];
        const named = cells.flatMap((cell) => ClosedDocument.filesOf(cell));
        if (named.some((name) => this.#namesDoc(name, judged))) return true;
      }
    }
    return false;
  }

  /** Whether one cell carries the Done marker at all — the axis every reader of the form turns
   *  on: a `[Pending]` step, an empty cell and a bare scope note carry it not. */
  static isDone(cell: string): boolean {
    return DONE_MARK.test(cell);
  }

  /** Every document name one cell writes, in the cell's own order. The ONE spelling of the
   *  registration grammar: the closure reading above and the board's status column are its two
   *  readers, so a change to the form moves one definition. A hotfix delivery's file slot is a
   *  delivery identifier rather than a document, so such a cell names nothing and `missing` can
   *  never be read off it. */
  static filesOf(cell: string): readonly string[] {
    if (!ClosedDocument.isDone(cell)) return [];
    return [...cell.matchAll(NAMED_TOKEN)].map((match) => match[1] ?? "");
  }

  /** Whether one cell's named file identifies the judged document — a UNIQUE hit whose
   *  `rel` IS the judged document. Zero hits and several hits prove nothing, which is the
   *  whole polarity: the shape gate closes only on positive identification. */
  #namesDoc(named: string, judged: string): boolean {
    const hits = this.#index
      .documents()
      .filter((entry) => path.posix.basename(PathShape.normalize(entry.rel)) === named);
    const [only] = hits;
    return hits.length === 1 && only !== undefined && PathShape.normalize(only.rel) === judged;
  }

  /** Every charter's Phase-inventory rows, read once. A document that declares another
   *  type, or carries no such section, registers nothing; an unreadable one cannot prove
   *  anything and is skipped — this reader is a positive reading, never a qualification. */
  #chartersOf(): readonly CharterRows[] {
    if (this.#charters !== null) return this.#charters;
    const charters: CharterRows[] = [];
    for (const entry of this.#index.documents()) {
      if (entry.docType !== "charter") continue;
      const text = this.#read(entry.rel);
      if (text === null) continue;
      const phases = ClosedDocument.#phaseRowsOf(text);
      if (phases.length > 0) charters.push({ rel: entry.rel, phases });
    }
    this.#charters = charters;
    return this.#charters;
  }

  /** One charter's Phase-inventory rows, parsed through the registry's own overall parser —
   *  the tree holds no second table grammar. */
  static #phaseRowsOf(text: string): readonly ChainPhase[] {
    let body: string;
    let head: ReturnType<typeof frontmatterOf>["head"];
    try {
      const split = frontmatterOf(text);
      body = split.body;
      head = split.head;
    } catch {
      return [];
    }
    const parsed = docTypeParsers.charter.parse(MarkdownTree.parse(body), head) as CharterParsed;
    if (parsed.tables["Phase inventory"].headerRow === null) return [];
    return parsed.chain.phases;
  }
}
