// packages/cdd-engine/src/docs/judging/closure.ts
// The document index over the injected document world.
//
//   `DocumentWorld`  — the text-only seam the judging engine reads the repository through:
//                      the documents an identity scan indexed, one read face, an existence
//                      probe, one directory listing and the three doc roots. It carries no
//                      filesystem: `docs/` owns no descriptor, so a judgment reproduces over
//                      a fabricated repository exactly as over the one on disk.
//   `DocumentIndex`  — the slug → document relation read off that seam, plus the two reads
//                      the chain rules ask it (whether ANY identity document carries a
//                      slug). It answers a SET and never picks.
//
// Module-level exports are the types, the two path-fact readers and the index class — zero
// behaviour-carrying bare functions.

import path from "node:path";
import type { RepoPath } from "../../env/paths/root.ts";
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

/** The three document directories, repo-relative — the document world's own path fact, so
 *  a judgment's message names the same roots the index scanned. */
export interface DocRootPaths {
  readonly decisions: RepoPath;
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

/** The document types that identify a design — every declared type except a plan, whose
 *  chain is the identity document sharing its slug. */
const IDENTITY_DOC_TYPES: ReadonlySet<string> = new Set(
  DOC_TYPE_VALUES.filter((type) => type !== "plan"),
);

/** The namespace a repo-root form is written under (`docs/kairos`) — the common parent of
 *  the spec root, derived from the injected doc roots rather than a second literal. */
export const docNamespaceOf = (roots: DocRootPaths): string =>
  path.posix.dirname(PathShape.normalize(roots.specs));

/** The `<segments>` form a sibling-scan message names (`decisions/specs/plans`) — the doc
 *  roots' own base names, never a hand-written copy of them. */
export const docRootNamesOf = (roots: DocRootPaths): string =>
  [roots.decisions, roots.specs, roots.plans]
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
}
