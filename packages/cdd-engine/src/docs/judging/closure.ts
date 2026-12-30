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
// Module-level exports are the types and the index class — zero behaviour-carrying bare
// functions.

import type { RepoPath } from "../../env/paths/root.ts";
import { frontmatterOf } from "../grammar/frontmatter.ts";
import type { DocType } from "../identity/types.ts";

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

/** The doc type that carries a plan's design identity — a plan is chained to the spec sharing
 *  its slug; a decision or another plan never satisfies that chain. */
const IDENTITY_DOC_TYPES: ReadonlySet<string> = new Set<DocType>(["spec"]);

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

/** The freeze comparison one document's caller reads against the decisions ledger. */
export type DecisionComparison =
  | { readonly kind: "absent" }
  | { readonly kind: "match"; readonly digest: string }
  | { readonly kind: "mismatch"; readonly recorded: string; readonly current: string }
  | { readonly kind: "unreadable" };

/** The decisions-ledger read port the document slice compares a decision against and reads
 *  the landed slug set from. */
export interface DecisionLedgerPort {
  compare(slug: string, content: string): DecisionComparison;
  /** The slugs the ledger carries a row for — the landed decisions. */
  landedSlugs(): ReadonlySet<string>;
}

/** One decision document's relation edges, as the current document declares them. */
export interface DecisionEdges {
  readonly slug: string;
  readonly supersedes: readonly string[];
  readonly related: readonly string[];
}

/** DecisionRelations — the decision relation graph over one indexed document world.
 *  Invariant: every answer reads the same edge map built once from the indexed decision
 *  documents (with the judged document's own head overriding its stored copy) and the same
 *  landed slug set, so the dangling, cycle, currency and supersession answers cannot
 *  disagree about one edge — and currency counts only a landed owner's `supersedes` edge. */
export class DecisionRelations {
  readonly #edges: ReadonlyMap<string, DecisionEdges>;
  readonly #landed: ReadonlySet<string>;

  private constructor(edges: ReadonlyMap<string, DecisionEdges>, landed: ReadonlySet<string>) {
    this.#edges = edges;
    this.#landed = landed;
  }

  /** Build the graph from the indexed decision documents; `current` replaces the stored
   *  edges of the document under judgment, and `landed` names the owners whose `supersedes`
   *  edge counts toward currency. */
  static of(
    world: DocumentWorld,
    index: DocumentIndex,
    landed: ReadonlySet<string>,
    current?: DecisionEdges,
  ): DecisionRelations {
    const edges = new Map<string, DecisionEdges>();
    for (const document of index.documents()) {
      if (document.docType !== "decision") continue;
      const text = world.read(document.rel);
      if (text === null) {
        edges.set(document.slug, {
          slug: document.slug,
          supersedes: [],
          related: [],
        });
        continue;
      }
      try {
        const head = frontmatterOf(text).head;
        edges.set(document.slug, {
          slug: document.slug,
          supersedes: head.values("supersedes"),
          related: head.values("related"),
        });
      } catch {
        edges.set(document.slug, {
          slug: document.slug,
          supersedes: [],
          related: [],
        });
      }
    }
    if (current !== undefined) edges.set(current.slug, current);
    return new DecisionRelations(edges, landed);
  }

  /** Whether a decision document declares the slug. */
  has(slug: string): boolean {
    return this.#edges.has(slug);
  }

  /** The decision slugs the graph knows. */
  slugs(): readonly string[] {
    return [...this.#edges.keys()].sort();
  }

  /** One decision's declared `supersedes` targets. */
  supersedesOf(slug: string): readonly string[] {
    return this.#edges.get(slug)?.supersedes ?? [];
  }

  /** One decision's declared `related` targets. */
  relatedOf(slug: string): readonly string[] {
    return this.#edges.get(slug)?.related ?? [];
  }

  /** Every landed decision slug whose `supersedes` points at the target. */
  supersededBy(slug: string): readonly string[] {
    const out: string[] = [];
    for (const [owner, edges] of this.#edges) {
      if (!this.#landed.has(owner)) continue;
      if (edges.supersedes.includes(slug)) out.push(owner);
    }
    return out.sort();
  }

  /** Whether no landed decision's `supersedes` points at the slug. */
  isCurrent(slug: string): boolean {
    return this.supersededBy(slug).length === 0;
  }

  /** The first supersedes cycle reachable from the slug, as its closed path, or null. */
  cycleOf(slug: string): readonly string[] | null {
    const trail: string[] = [];
    const onTrail = new Set<string>();
    const walk = (node: string): readonly string[] | null => {
      if (onTrail.has(node)) {
        return [...trail.slice(trail.indexOf(node)), node];
      }
      trail.push(node);
      onTrail.add(node);
      for (const next of this.supersedesOf(node)) {
        if (!this.#edges.has(next)) continue;
        const found = walk(next);
        if (found !== null) return found;
      }
      trail.pop();
      onTrail.delete(node);
      return null;
    };
    return walk(slug);
  }
}
