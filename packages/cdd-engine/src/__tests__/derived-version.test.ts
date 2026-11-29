// packages/cdd-engine/src/__tests__/derived-version.test.ts
// The derived version cell's wiring pin.
//
// `Boot.docFactsOf` fills `DocFacts.version` from the ONE lineage read: the register's newest
// row by numeric order, falling back to the head declaration only when the register declares
// no version at all. Put `head.version` back into that cell and this file reds — which is why
// every fixture's head is deliberately STALE against a register that reaches a newer row, or
// absent while the register still declares one.
//
// The fixtures are documents this file owns. The repository's own specs and plans are the
// material the engine consumes in a real run, never a test input.

import { describe, expect, it } from "vitest";
import { Boot } from "../bin.ts";
import type { RepoPath } from "../env/paths/root.ts";

/** The coordinate the fixture documents are read at. */
const TARGET = "docs/kairos/specs/derived.md" as RepoPath;

/** One document: the given head lines plus one register over the given body rows. */
const documentOf = (head: readonly string[], rows: readonly string[]): string =>
  [
    "---",
    "title: Derived version fixture",
    "doc-type: phase-spec",
    ...head,
    "date: 2026-01-15",
    "slug: 2026-01-15-fixture-derived",
    "program: 2026-01-15-fixture-program",
    "author: author",
    "---",
    "",
    "## Change history",
    "",
    "| Version | date | summary | author |",
    "| --- | --- | --- | --- |",
    ...rows,
  ].join("\n");

/** One register body row carrying the given version token in its first cell. */
const rowOf = (version: string): string => `| ${version} | 2026-01-15 | a change | author |`;

/** The version cell `Boot.docFactsOf` answers for one document — the read is asserted to have
 *  produced facts at all, so a null answer never masquerades as a null version. */
const versionOf = (content: string): string | null => {
  const facts = Boot.docFactsOf((read) => (read === TARGET ? content : null), TARGET);
  if (facts === null) throw new Error("the fixture document did not read");
  return facts.version;
};

describe("the derived version cell", () => {
  it("answers the register's newest row over a stale head — the wiring pin", () => {
    // The pair the pin exists for: `head.version` is v0.52 and the pin still reads v0.53, so
    // reading the head key back into this cell reds here.
    const document = documentOf(["version: v0.52"], [rowOf("v0.52"), rowOf("v0.53")]);
    expect(versionOf(document)).toBe("v0.53");
  });

  it("answers a version for a document whose head declares none", () => {
    // The register is the version's home: a new document owes the row, not the key.
    expect(versionOf(documentOf([], [rowOf("v0.2")]))).toBe("v0.2");
  });

  it("falls back to the head declaration only when the register declares no version", () => {
    expect(versionOf(documentOf(["version: v0.7"], []))).toBe("v0.7");
  });

  it("answers null when neither face declares a version", () => {
    expect(versionOf(documentOf([], []))).toBeNull();
  });

  it("orders the register numerically — v0.10 outranks v0.9, and row order is no evidence", () => {
    const document = documentOf(["version: v0.1"], [rowOf("v0.9"), rowOf("v0.10")]);
    expect(versionOf(document)).toBe("v0.10");
  });

  it("answers null for an unreadable target — a missing document declares no identity", () => {
    expect(Boot.docFactsOf(() => null, TARGET)).toBeNull();
  });
});
