// packages/cdd-engine/src/run/ledger/decisions.ts
// The decisions ledger: the freeze certificate for landed decision records.
//
// INVARIANT — one ledger row per slug, written once and never overwritten: a new slug
// records its whole-file digest, an existing slug is only compared, and the compare and
// write faces read the same document, so a landed decision's bytes cannot move silently.
//
// `.kairos/decisions.json` maps each decision `slug` to its whole-file sha256 digest.
// The filesystem is injected (`read` / `write`), so this class touches no path itself and
// a test drives it over a fabricated tree; the composition root wires the workspace read
// and atomic write faces.
//
// Module-level exports are the types and the class — zero behaviour-carrying bare functions.

import { createHash } from "node:crypto";
import { frontmatterOf } from "../../docs/grammar/frontmatter.ts";
import type { DecisionComparison } from "../../docs/judging/closure.ts";
import type { RepoPath } from "../../env/paths/root.ts";

/** One JSON read of the ledger document. */
type LedgerRead =
  | { readonly kind: "ok"; readonly rows: Readonly<Record<string, string>> }
  | { readonly kind: "absent" }
  | { readonly kind: "malformed" };

/** The injected file faces the ledger reads and writes through. */
export interface DecisionLedgerIo {
  /** One repo-basis text read; null when the file is missing or unreadable. */
  readonly read: (rel: RepoPath) => string | null;
  /** One repo-basis atomic text write; true when the bytes landed. */
  readonly write: (rel: RepoPath, text: string) => boolean;
}

/** The landing answer — a new row, an unchanged landed decision, or a named conflict. */
export type DecisionLanding =
  | { readonly kind: "landed"; readonly slug: string; readonly digest: string }
  | { readonly kind: "unchanged"; readonly slug: string; readonly digest: string }
  | {
      readonly kind: "conflict";
      readonly slug: string;
      readonly recorded: string;
      readonly current: string;
    }
  | { readonly kind: "unreadable"; readonly target: RepoPath }
  | { readonly kind: "ledger-unreadable" }
  | { readonly kind: "write-failure"; readonly slug: string };

/**
 * DecisionLedger — the decisions freeze ledger. Invariant: a slug's row is written once;
 * every later landing compares the whole-file digest and never overwrites the recorded one.
 */
export class DecisionLedger {
  /** The ledger's repo-relative coordinate. */
  static readonly FILE = ".kairos/decisions.json" as RepoPath;

  readonly #io: DecisionLedgerIo;

  constructor(io: DecisionLedgerIo) {
    this.#io = io;
  }

  /** The whole-file digest — one sha256 hex over the exact bytes. */
  static digestOf(content: string): string {
    return createHash("sha256").update(content, "utf8").digest("hex");
  }

  /** Compare one decision's current bytes against its recorded digest. */
  compare(slug: string, content: string): DecisionComparison {
    const read = this.#read();
    if (read.kind === "malformed") return { kind: "unreadable" };
    if (read.kind === "absent") return { kind: "absent" };
    const recorded = read.rows[slug];
    if (recorded === undefined) return { kind: "absent" };
    const current = DecisionLedger.digestOf(content);
    return recorded === current
      ? { kind: "match", digest: current }
      : { kind: "mismatch", recorded, current };
  }

  /** The recorded digest of one slug, or null when the ledger carries no row for it. */
  recordedOf(slug: string): string | null {
    const read = this.#read();
    if (read.kind !== "ok") return null;
    return Object.hasOwn(read.rows, slug) ? (read.rows[slug] ?? null) : null;
  }

  /** The landed decision slugs — every slug the ledger carries a row for. */
  landedSlugs(): ReadonlySet<string> {
    return new Set(Object.keys(this.rows()));
  }

  /** Every recorded slug → digest pair, in slug order. */
  rows(): Readonly<Record<string, string>> {
    const read = this.#read();
    if (read.kind !== "ok") return {};
    const ordered: Record<string, string> = {};
    for (const slug of Object.keys(read.rows).sort()) ordered[slug] = read.rows[slug] as string;
    return ordered;
  }

  /** Land one decision document at the given repo-relative coordinate: extract its declared
   *  slug, compare or record its whole-file digest. */
  land(rel: RepoPath): DecisionLanding {
    const content = this.#io.read(rel);
    if (content === null) return { kind: "unreadable", target: rel };
    let slug: string | null;
    try {
      slug = frontmatterOf(content).head.slug;
    } catch {
      return { kind: "unreadable", target: rel };
    }
    if (slug === null || slug.length === 0) return { kind: "unreadable", target: rel };
    const comparison = this.compare(slug, content);
    if (comparison.kind === "unreadable") return { kind: "ledger-unreadable" };
    if (comparison.kind === "match") {
      return { kind: "unchanged", slug, digest: comparison.digest };
    }
    if (comparison.kind === "mismatch") {
      return {
        kind: "conflict",
        slug,
        recorded: comparison.recorded,
        current: comparison.current,
      };
    }
    const digest = DecisionLedger.digestOf(content);
    const read = this.#read();
    const rows: Record<string, string> = read.kind === "ok" ? { ...read.rows } : {};
    rows[slug] = digest;
    const ordered: Record<string, string> = {};
    for (const key of Object.keys(rows).sort()) ordered[key] = rows[key] as string;
    const written = this.#io.write(DecisionLedger.FILE, `${JSON.stringify(ordered, null, 2)}\n`);
    return written ? { kind: "landed", slug, digest } : { kind: "write-failure", slug };
  }

  /** One ledger document read — a malformed shape is its own named state. */
  #read(): LedgerRead {
    const text = this.#io.read(DecisionLedger.FILE);
    if (text === null) return { kind: "absent" };
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { kind: "malformed" };
    }
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { kind: "malformed" };
    }
    const rows: Record<string, string> = {};
    for (const [slug, digest] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof digest !== "string") return { kind: "malformed" };
      rows[slug] = digest;
    }
    return { kind: "ok", rows };
  }
}
