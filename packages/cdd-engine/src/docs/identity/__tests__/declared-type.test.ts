// packages/cdd-engine/src/docs/identity/__tests__/declared-type.test.ts
// The declared-type read's pins:
//   · the three declared values answer the type they name, and the door re-exports the SAME
//     reader — one home, so a second narrowing cannot be reached through this import;
//   · `absent-line` covers the two absences the reader defines it by — no head at all (no
//     fence, no key) and a key whose value the reader cannot use (empty, or a list);
//   · during the expand window a retired spelling with a successor (`standalone-spec` ·
//     `single-spec`) normalizes to `spec` and answers `declared`;
//   · a retired word with no successor (`charter` · `phase-spec`) falls to `unknown-value`
//     carrying the raw word, which the refusal renderer names from the retired table;
//   · `unknown-value` carries the offending string as `raw`, so a caller renders the word
//     without re-reading the head;
//   · `unparsable-front-matter` is the broken block, the one case the split throws on;
//   · the retired-spelling table has one row per retired word, in three states.

import { describe, expect, it } from "vitest";
import { type DeclaredTypeRead, DOC_TYPE_VALUES, declaredTypeOf } from "../../index.ts";
import { RETIRED_DOC_TYPE_SPELLINGS, retiredDocTypeSpellingOf } from "../declared-type.ts";

/** One fixture document: a fence around the given head lines, then a body. */
const documentOf = (head: readonly string[]): string =>
  ["---", ...head, "---", "", "## Decision", "", "A paragraph."].join("\n");

/** One read's miss reason, or null when the read answered a type. */
const missOf = (read: DeclaredTypeRead): string | null =>
  read.kind === "miss" ? read.reason : null;

describe("the declared-type read", () => {
  it("answers each declared value as the type it names", () => {
    for (const type of DOC_TYPE_VALUES) {
      expect(declaredTypeOf(documentOf([`doc-type: ${type}`]))).toEqual({
        kind: "declared",
        type,
      });
    }
  });

  it("reads through the docs door — the same reader, not a second narrowing", () => {
    expect(declaredTypeOf).toBeTypeOf("function");
    expect(declaredTypeOf(documentOf(["doc-type: decision"]))).toEqual({
      kind: "declared",
      type: "decision",
    });
  });

  it("answers `absent-line` when the head carries no usable `doc-type:`", () => {
    // No fence at all.
    expect(missOf(declaredTypeOf("## Decision\n\nNo head here.\n"))).toBe("absent-line");
    // A head without the key.
    expect(missOf(declaredTypeOf(documentOf(["title: Fixture", "slug: fixture"])))).toBe(
      "absent-line",
    );
    // The key with an empty value.
    expect(missOf(declaredTypeOf(documentOf(["doc-type:"])))).toBe("absent-line");
    // The key with a value that is not a scalar string.
    expect(missOf(declaredTypeOf(documentOf(["doc-type: [plan, spec]"])))).toBe("absent-line");
  });

  it("normalizes a retired spelling with a successor to that successor", () => {
    for (const old of ["standalone-spec", "single-spec"]) {
      expect(declaredTypeOf(documentOf([`doc-type: ${old}`]))).toEqual({
        kind: "declared",
        type: "spec",
      });
    }
  });

  it("answers `unknown-value` carrying the raw word for a retired spelling with no successor", () => {
    for (const old of ["charter", "phase-spec"]) {
      expect(declaredTypeOf(documentOf([`doc-type: ${old}`]))).toEqual({
        kind: "miss",
        reason: "unknown-value",
        raw: old,
      });
    }
  });

  it("declares the retired table's four rows in three states", () => {
    expect(RETIRED_DOC_TYPE_SPELLINGS).toEqual({
      "single-spec": "spec",
      "standalone-spec": "spec",
      charter: null,
      "phase-spec": null,
    });
  });

  it("answers the retired spelling only for an own key of the table", () => {
    expect(retiredDocTypeSpellingOf("single-spec")).toBe("spec");
    expect(retiredDocTypeSpellingOf("standalone-spec")).toBe("spec");
    expect(retiredDocTypeSpellingOf("charter")).toBeNull();
    expect(retiredDocTypeSpellingOf("phase-spec")).toBeNull();
    // An inherited `Object.prototype` member is not a retired spelling: the lookup is an own
    // read, so an unknown value naming one answers undefined like any other unknown word.
    for (const raw of ["constructor", "toString", "hasOwnProperty", "__proto__"]) {
      expect(retiredDocTypeSpellingOf(raw)).toBeUndefined();
    }
    expect(retiredDocTypeSpellingOf("epilogue")).toBeUndefined();
  });

  it("answers `unknown-value` with the original string", () => {
    expect(declaredTypeOf(documentOf(["doc-type: epilogue"]))).toEqual({
      kind: "miss",
      reason: "unknown-value",
      raw: "epilogue",
    });
  });

  it("answers `unparsable-front-matter` for a broken block, never a null head", () => {
    const broken = documentOf(["doc-type: plan", "title: [unclosed"]);
    expect(missOf(declaredTypeOf(broken))).toBe("unparsable-front-matter");
  });
});
