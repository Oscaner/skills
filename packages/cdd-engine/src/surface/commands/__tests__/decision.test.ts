// packages/cdd-engine/src/surface/commands/__tests__/decision.test.ts
// `cdd decision land`'s refusal arms — one case per refusal branch, each pinned to its exit
// code and its named message. The landing, unchanged and conflict arms live beside the check
// face's freeze pins; this file owns the four refusals the composition root's real ledger
// cannot be made to produce on demand (a missing target, a non-decision document, a malformed
// ledger, a failed write) plus the doc-contract gate.

import { describe, expect, it } from "vitest";
import { Documents, type DocumentWorld, type IndexedDocument } from "../../../docs/index.ts";
import type { RepoPath } from "../../../env/paths/root.ts";
import { DecisionLedger } from "../../../run/ledger/decisions.ts";
import { Cli } from "../../index.ts";
import { Messages } from "../../words/messages.ts";

const translate = Messages.english().translate;

const TARGET = "docs/kairos/decisions/d2-landing.md";

const DECISION = [
  "---",
  "title: Fixture decision",
  "doc-type: decision",
  "date: 2026-01-15",
  "slug: d2-landing",
  "author: author",
  "---",
  "",
  "## Decision",
  "",
  "Prose.",
  "",
  "## Context",
  "",
  "Prose.",
  "",
  "## Rejected approaches",
  "",
  "Prose.",
  "",
  "## Consequences",
  "",
  "Prose.",
].join("\n");

const SPEC_PATH = "docs/kairos/specs/2026-01-15-fixture-design.md";
const SPEC = [
  "---",
  "title: Fixture spec",
  "doc-type: spec",
  "date: 2026-01-15",
  "slug: 2026-01-15-fixture-design",
  "author: author",
  "driven-by: [d1]",
  "---",
  "",
  "## Background & root cause",
  "",
  "Prose.",
  "",
  "## Design decisions",
  "",
  "Prose.",
  "",
  "## Acceptance",
  "",
  "Prose.",
  "",
  "## Constraints",
  "",
  "- one rule",
  "",
  "## Rejected approaches",
  "",
  "Prose.",
].join("\n");

const ROOTS = {
  decisions: "docs/kairos/decisions" as RepoPath,
  specs: "docs/kairos/specs" as RepoPath,
  plans: "docs/kairos/plans" as RepoPath,
};

const worldOf = (
  files: Readonly<Record<string, string>>,
  documents: readonly IndexedDocument[],
): DocumentWorld => ({
  documents: () => documents,
  read: (rel) => files[String(rel)] ?? null,
  exists: (rel) => String(rel) in files,
  list: (directory) => {
    const prefix = `${String(directory)}/`;
    return Object.keys(files)
      .filter((rel) => rel.startsWith(prefix))
      .map((rel) => rel.slice(prefix.length));
  },
  roots: () => ROOTS,
  complete: () => true,
});

/** One `decision land` invocation over a fabricated tree — the ledger write answers the
 *  caller's own fact, so a failed write is a fixture, never a chmod. */
const land = async (
  files: Readonly<Record<string, string>>,
  target: string,
  landing: { readonly writeOk?: boolean; readonly documents?: readonly IndexedDocument[] } = {},
) => {
  const out: string[] = [];
  const err: string[] = [];
  const writes: string[] = [];
  const documents = landing.documents ?? [];
  const ledger = new DecisionLedger({
    read: (rel) => files[String(rel)] ?? null,
    write: (rel, text) => {
      writes.push(`${String(rel)}\n${text}`);
      return landing.writeOk ?? true;
    },
  });
  const cli = new Cli({
    translate,
    documents: new Documents({
      readText: (path) => {
        const text = files[String(path)];
        return text === undefined
          ? { kind: "read-failure", target: path }
          : { kind: "text", target: path, value: text };
      },
      today: "2026-01-15",
      textWriter: (path) => ({ kind: "written", target: path }),
      world: worldOf(files, documents),
      decisionLedger: ledger,
      translate,
    }),
    decisionLedger: ledger,
    relative: (raw) => raw as RepoPath,
    io: { stdout: (text) => out.push(text), stderr: (text) => err.push(text) },
  });
  const code = await cli.run(["decision", "land", "--spec", target]);
  return { code, stdout: out.join(""), stderr: err.join(""), writes };
};

describe("cdd decision land refusals", () => {
  it("refuses a missing decision document by name and writes nothing", async () => {
    const reading = await land({}, TARGET);
    expect(reading.code).toBe(1);
    expect(reading.stderr).toContain(translate("surface.decision.unreadable", { target: TARGET }));
    expect(reading.writes).toEqual([]);
  });

  it("refuses a document that is not a decision", async () => {
    const reading = await land({ [SPEC_PATH]: SPEC }, SPEC_PATH, {
      documents: [
        { rel: SPEC_PATH as RepoPath, slug: "2026-01-15-fixture-design", docType: "spec" },
      ],
    });
    expect(reading.code).toBe(1);
    expect(reading.stderr).toContain(
      translate("surface.decision.notDecision", { target: SPEC_PATH }),
    );
    expect(reading.writes).toEqual([]);
  });

  it("refuses a decision that fails its doc-contract and records nothing", async () => {
    const broken = DECISION.replace("## Consequences\n\nProse.", "");
    const reading = await land({ [TARGET]: broken }, TARGET, {
      documents: [{ rel: TARGET as RepoPath, slug: "d2-landing", docType: "decision" }],
    });
    expect(reading.code).toBe(1);
    expect(reading.stderr).toContain(translate("surface.decision.docContract", { target: TARGET }));
    expect(reading.stderr).toContain("presence@");
    expect(reading.writes).toEqual([]);
  });

  it("refuses to land over a malformed ledger", async () => {
    const reading = await land(
      { [TARGET]: DECISION, ".kairos/decisions.json": "{not json" },
      TARGET,
      { documents: [{ rel: TARGET as RepoPath, slug: "d2-landing", docType: "decision" }] },
    );
    expect(reading.code).toBe(1);
    expect(reading.stderr).toContain(translate("surface.decision.ledgerUnreadable"));
    expect(reading.writes).toEqual([]);
  });

  it("refuses when the ledger write fails and names the write, not the document", async () => {
    const reading = await land({ [TARGET]: DECISION }, TARGET, {
      writeOk: false,
      documents: [{ rel: TARGET as RepoPath, slug: "d2-landing", docType: "decision" }],
    });
    expect(reading.code).toBe(1);
    expect(reading.stderr).toContain(translate("surface.decision.writeFailure"));
    expect(reading.writes.length).toBe(1);
  });

  it("lands a clean decision and records its slug row", async () => {
    const reading = await land({ [TARGET]: DECISION }, TARGET, {
      documents: [{ rel: TARGET as RepoPath, slug: "d2-landing", docType: "decision" }],
    });
    expect(reading.code).toBe(0);
    expect(reading.stderr).toBe("");
    expect(reading.stdout).toContain("decision d2-landing landed");
    expect(reading.writes.length).toBe(1);
    const written = JSON.parse(
      reading.writes[0]?.split("\n").slice(1).join("\n") ?? "{}",
    ) as Record<string, string>;
    expect(Object.keys(written)).toEqual(["d2-landing"]);
  });
});
