// packages/cdd-engine/src/docs/identity/declared-type.ts
// The declared-type read: one document's text, and the type its head DECLARES.
//
// INVARIANT — one narrowing, one home: the head is split by `frontmatterOf` and its
// `doc-type:` value is judged against `DOC_TYPE_VALUES` here, so a caller of the vocabulary
// never spells "is this string a document type" a second time.
//
// The answer is a CLOSED value — the declared type, or the reason the read fell short, each
// reason defined by what THIS reader found rather than by how the document looks:
//   · `absent-line` — the head carries no `doc-type:` line the reader can use: no fence, no
//     such key, an empty value, or a value that is not a scalar string;
//   · `unknown-value` — the key carries a string outside the closed set. That string rides
//     the answer as `raw`, so a caller rendering a refusal never re-reads the head;
//   · `unparsable-front-matter` — the head itself breaks. The split THROWS there rather than
//     answering an empty head, and a null would read as "declares no doc-type" — the wrong
//     finding for a broken block.
//
// An arrow const, not a `function`: this is a stateless pure read, the same form its sibling
// `grammar/frontmatter.ts#frontmatterOf` takes.

import { frontmatterOf } from "../grammar/frontmatter.ts";
import { DOC_TYPE_VALUES, type DocType } from "./types.ts";

/** The retired doc-type spellings, read-side only — the old word maps to the word the engine
 *  writes. This table lives here because this reader is the one home of the `doc-type:`
 *  value-domain judgment; no other surface keeps a second copy of it. A value outside both
 *  sets passes through unchanged so the caller answers `unknown-value`. */
const RETIRED_DOC_TYPE_SPELLINGS: Readonly<Record<string, DocType>> = {
  "single-spec": "standalone-spec",
};

/** Normalize a declared `doc-type:` value to the current vocabulary. */
const currentDocTypeSpelling = (declared: string): string =>
  RETIRED_DOC_TYPE_SPELLINGS[declared] ?? declared;

/** Why a declared-type read fell short — two absences and the broken head. */
export type DeclaredTypeMiss = "absent-line" | "unknown-value" | "unparsable-front-matter";

/** The read's closed answer: the declared type, or the reason there is none. */
export type DeclaredTypeRead =
  | { readonly kind: "declared"; readonly type: DocType }
  | {
      readonly kind: "miss";
      readonly reason: DeclaredTypeMiss;
      /** The declared value, on `unknown-value` alone — the word a refusal renders. */
      readonly raw?: string;
    };

/** Read one document's declared `doc-type:`, narrowed to the closed set. */
export const declaredTypeOf = (content: string): DeclaredTypeRead => {
  let declared: string | null;
  try {
    declared = frontmatterOf(content).head.docType;
  } catch {
    return { kind: "miss", reason: "unparsable-front-matter" };
  }
  if (declared === null || declared.length === 0) {
    return { kind: "miss", reason: "absent-line" };
  }
  const current = currentDocTypeSpelling(declared);
  return (DOC_TYPE_VALUES as readonly string[]).includes(current)
    ? { kind: "declared", type: current as DocType }
    : { kind: "miss", reason: "unknown-value", raw: declared };
};
