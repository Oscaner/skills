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
//
// The retired spelling table carries three states per word: a successor type, `null` for a
// retired word with no successor, and absence for a word that is no retired spelling at all.
// During the expand window the read normalizes `standalone-spec` to `spec` and answers
// `declared`; a word mapped to `null` falls to `unknown-value` carrying the raw word, and the
// refusal renderer names the retirement from this one table.

import { frontmatterOf } from "../grammar/frontmatter.ts";
import { DOC_TYPE_VALUES, type DocType } from "./types.ts";

/** The retired doc-type spellings — the old word maps to the word the engine writes, `null`
 *  to a word retired with no successor. This table is the ONE home of the retired doc-type
 *  spelling on the document-type side: every refusal renderer that has to name the
 *  replacement (or the retirement) reads this table instead of keeping a second copy. A word
 *  outside the table is no retired spelling at all: `retiredDocTypeSpellingOf` answers
 *  `undefined` and the declared-type read refuses the word as `unknown-value`. */
export const RETIRED_DOC_TYPE_SPELLINGS: Readonly<Record<string, DocType | null>> = {
  "single-spec": "spec",
  "standalone-spec": "spec",
  charter: null,
  "phase-spec": null,
};

/** Read the retired-spelling table for one raw word — the ONE lookup every refusal renderer
 *  goes through. It is an OWN-property read: a raw value that names an inherited
 *  `Object.prototype` member (`constructor`, `toString`) answers `undefined` like any other
 *  unknown word, instead of resolving to the inherited function and rendering its source as
 *  the replacement type. `null` answers a retired word with no successor; a word outside the
 *  table answers `undefined` and stays an unknown value for the caller to refuse. */
export const retiredDocTypeSpellingOf = (declared: string): DocType | null | undefined =>
  Object.hasOwn(RETIRED_DOC_TYPE_SPELLINGS, declared)
    ? RETIRED_DOC_TYPE_SPELLINGS[declared]
    : undefined;

/** The retired doc-type spellings, read back as the line words a pre-rename artifact name
 *  carries — READ-SIDE ONLY, never a write path (every rendered name spells the current word).
 *  The retired spellings have this ONE home, and the artifact name grammar's reverse parse reads
 *  this table for the old word rather than keeping a second copy of it, so a consumer workspace
 *  written before the rename keeps attributing its own closed-round artifacts. */
export const RETIRED_DOC_TYPE_LINE_WORDS: readonly string[] = Object.keys(
  RETIRED_DOC_TYPE_SPELLINGS,
);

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

/** The normalized reading of one declared `doc-type:` value: a current member answers itself,
 *  a retired spelling with a successor answers the successor, and every other word answers
 *  null (the caller refuses it, naming the raw word). */
const normalizedTypeOf = (declared: string): DocType | null => {
  if ((DOC_TYPE_VALUES as readonly string[]).includes(declared)) return declared as DocType;
  const successor = retiredDocTypeSpellingOf(declared);
  return successor ?? null;
};

/** Whether a raw `doc-type:` value is a conforming spelling of `type` at the declared-type
 *  read: the current word itself, or a retired spelling the expand window normalizes to it.
 *  A word retired with no successor never conforms. */
export const docTypeValueConformsTo = (declared: string, type: DocType): boolean =>
  normalizedTypeOf(declared) === type;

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
  const normalized = normalizedTypeOf(declared);
  return normalized === null
    ? { kind: "miss", reason: "unknown-value", raw: declared }
    : { kind: "declared", type: normalized };
};
