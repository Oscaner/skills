// packages/cdd-engine/src/docs/grammar/__tests__/lineage.test.ts
// The lineage read's pins.
//
// Every arm is a paired one: the register's absence against its presence, numeric order
// against lexical order, a width-ragged row against a width-conforming one, an unanchored
// first-cell token against an anchored whole-cell read. The fixtures are documents this file
// owns — never the repository's own specs and plans.

import { describe, expect, it } from "vitest";
import { Lineage as FacadeLineage } from "../../index.ts";
import { docBodyOf, namesChangeHistory } from "../doc-body.ts";
import { Lineage } from "../lineage.ts";

/** One document over one change-history row set — the register and nothing else. */
const documentOf = (rows: readonly string[]): string =>
  [
    "## Change history",
    "",
    "| Version | date | summary | author |",
    "| --- | --- | --- | --- |",
    ...rows,
  ].join("\n");

describe("the lineage's three read faces", () => {
  it("answers an empty register with no version and the head declaration untouched", () => {
    const lineage = Lineage.of(documentOf([]));
    expect(lineage.versions).toEqual([]);
    expect(lineage.latest).toBeNull();
    expect(lineage.versionOf("v0.7")).toBe("v0.7");
    expect(lineage.versionOf(null)).toBeNull();
  });

  it("ignores the head declaration as soon as the register declares a version", () => {
    // The pair: the same head value, one register empty and one carrying a row.
    expect(Lineage.of(documentOf([])).versionOf("v0.3")).toBe("v0.3");
    expect(
      Lineage.of(documentOf(["| v0.2 | 2026-01-15 | second | author |"])).versionOf("v0.3"),
    ).toBe("v0.2");
  });

  it("orders versions numerically, never lexically or by row position", () => {
    const lineage = Lineage.of(
      documentOf([
        "| v0.10 | 2026-01-16 | second | author |",
        "| v0.9 | 2026-01-15 | first | author |",
      ]),
    );
    expect(lineage.latest).toBe("v0.10");
    expect(Lineage.rankOf("v0.10")).toBeGreaterThan(Lineage.rankOf("v0.9"));
    // The last row is NOT the answer when the register is out of order.
    expect(lineage.latest).not.toBe(lineage.versions[lineage.versions.length - 1]);
  });

  it("keeps a width-ragged row in the member set — the row set is not filtered by width", () => {
    const lineage = Lineage.of(
      documentOf([
        "| v0.2 | 2026-01-15 | second | author | a fifth cell |",
        "| v0.1 | 2026-01-15 | first | author |",
      ]),
    );
    expect(lineage.versions).toEqual(["v0.2", "v0.1"]);
    expect(lineage.latest).toBe("v0.2");
  });

  it("reads the token anywhere in the first cell, and nothing from a row without one", () => {
    const lineage = Lineage.of(
      documentOf([
        "| v1.2 (seeded) | 2026-01-15 | seeded | author |",
        "| spec v0.4 | 2026-01-15 | prose carrying a token | author |",
        "| not a version | 2026-01-15 | prose | author |",
      ]),
    );
    // Exactly the token set today's unanchored `row[0]` search answers: no anchored read.
    expect(lineage.versions).toEqual(["v1.2", "v0.4"]);
    expect(lineage.latest).toBe("v1.2");
  });
});

describe("the lineage's section boundary", () => {
  it("reads only the Change-history section — a same-shaped row elsewhere is not lineage", () => {
    const content = [
      "## Phase inventory",
      "",
      "| Phase | Design spec | Implementation plan | Dependency |",
      "| --- | --- | --- | --- |",
      "| P1 | v9.9 | pending | none |",
      "",
      documentOf(["| v0.1 | 2026-01-15 | first | author |"]),
    ].join("\n");
    expect(Lineage.of(content).versions).toEqual(["v0.1"]);
  });

  it("leaves a fenced sample of the section as prose", () => {
    const content = [
      documentOf(["| v0.1 | 2026-01-15 | first | author |"]),
      "",
      "```markdown",
      "| v9.9 | 2026-01-15 | a shown row | author |",
      "```",
    ].join("\n");
    expect(Lineage.of(content).versions).toEqual(["v0.1"]);
  });

  it("answers no lineage over a document with no such section", () => {
    const lineage = Lineage.of("# A document\n\nno register here\n");
    expect(lineage.versions).toEqual([]);
    expect(lineage.latest).toBeNull();
  });

  it("is reachable through the slice's one entrance", () => {
    expect(FacadeLineage).toBe(Lineage);
  });
});

describe("the register's name — one predicate, two readers", () => {
  /** The heading form is not the literal: markers, surrounding whitespace and case are folded
   *  by the predicate both readers call. */
  const RENAMED = "##   CHANGE HISTORY  ";

  it("reads the same heading as the register in the projection and in the lineage read", () => {
    const content = [
      RENAMED,
      "",
      "| Version | date | summary | author |",
      "| --- | --- | --- | --- |",
      "| v0.4 | 2026-01-15 | first | author |",
      "",
      "## Design",
      "",
      "body",
    ].join("\n");
    expect(namesChangeHistory(RENAMED)).toBe(true);
    expect(Lineage.of(content).versions).toEqual(["v0.4"]);
    expect(docBodyOf(content)).not.toContain("CHANGE HISTORY");
  });

  it("keeps a fenced sample of the heading out of the register for both readers", () => {
    const content = [
      "## Design",
      "",
      "prose",
      "",
      "```markdown",
      "## Change history",
      "",
      "| v9.9 | 2026-01-15 | a shown row | author |",
      "```",
    ].join("\n");
    expect(Lineage.of(content).versions).toEqual([]);
    expect(docBodyOf(content)).toContain("## Change history");
  });
});
