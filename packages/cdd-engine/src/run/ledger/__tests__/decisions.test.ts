// packages/cdd-engine/src/run/ledger/__tests__/decisions.test.ts
// The decisions ledger's pins: the whole-file digest, the one write of a new slug, the
// compare-never-overwrite rule for a landed slug, and the missing / malformed states.

import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { RepoRoot } from "../../../env/paths/root.ts";
import { WorkspaceRoot } from "../../../env/workspace/workspace.ts";
import { DecisionLedger } from "../decisions.ts";

const created: string[] = [];

const tempRepo = (): string => {
  const directory = realpathSync(mkdtempSync(path.join(tmpdir(), "decisions-ledger-")));
  created.push(directory);
  spawnSync("git", ["init", "-q"], { cwd: directory });
  writeFileSync(path.join(directory, ".gitignore"), ".kairos\n", "utf8");
  return directory;
};

const ledgerOver = (repo: string): DecisionLedger => {
  const workspace = new WorkspaceRoot({
    basis: RepoRoot.of(repo),
    now: () => 1_700_000_000_000,
    baseName: "base.json",
  }).at("");
  return new DecisionLedger({
    read: (rel) => {
      const read = workspace.readText(rel);
      return read.kind === "text" ? read.value : null;
    },
    write: (rel, text) => workspace.writeTextAt(rel, text).kind === "written",
  });
};

const DECISION = (slug: string, body = "Prose."): string =>
  [
    "---",
    "title: Test decision",
    "doc-type: decision",
    "date: 2026-01-15",
    `slug: ${slug}`,
    "author: author",
    "---",
    "",
    "## Decision",
    "",
    body,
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

const writeDoc = (repo: string, rel: string, text: string): void => {
  const absolute = path.join(repo, rel);
  mkdirSync(path.dirname(absolute), { recursive: true });
  writeFileSync(absolute, text, "utf8");
};

afterEach(() => {
  for (const directory of created.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe("DecisionLedger", () => {
  it("hashes the whole file and reads an absent ledger as not landed", () => {
    const repo = tempRepo();
    const ledger = ledgerOver(repo);
    expect(DecisionLedger.digestOf("a")).not.toBe(DecisionLedger.digestOf("b"));
    expect(DecisionLedger.digestOf("a")).toMatch(/^[0-9a-f]{64}$/);
    expect(ledger.compare("d1", DECISION("d1"))).toEqual({ kind: "absent" });
    expect(ledger.rows()).toEqual({});
  });

  it("lands a new slug once and compares a landed slug instead of overwriting it", () => {
    const repo = tempRepo();
    const rel = "docs/kairos/decisions/d1.md" as Parameters<DecisionLedger["land"]>[0];
    const absolute = path.join(repo, rel);
    const ledger = ledgerOver(repo);
    writeDoc(repo, rel, DECISION("d1"));
    expect(ledger.landedSlugs().size).toBe(0);
    const first = ledger.land(rel);
    const digest = DecisionLedger.digestOf(DECISION("d1"));
    expect(first).toEqual({ kind: "landed", slug: "d1", digest });
    expect([...ledger.landedSlugs()]).toEqual(["d1"]);
    const raw = readFileSync(path.join(repo, DecisionLedger.FILE), "utf8");
    expect(JSON.parse(raw)).toEqual({ d1: digest });

    const repeat = ledger.land(rel);
    expect(repeat).toEqual({ kind: "unchanged", slug: "d1", digest });
    expect(readFileSync(path.join(repo, DecisionLedger.FILE), "utf8")).toBe(raw);

    writeFileSync(absolute, DECISION("d1", "Edited after landing."), "utf8");
    const editedDigest = DecisionLedger.digestOf(DECISION("d1", "Edited after landing."));
    expect(ledger.land(rel)).toEqual({
      kind: "conflict",
      slug: "d1",
      recorded: digest,
      current: editedDigest,
    });
    expect(ledger.compare("d1", DECISION("d1", "Edited after landing."))).toEqual({
      kind: "mismatch",
      recorded: digest,
      current: editedDigest,
    });
    expect(readFileSync(path.join(repo, DecisionLedger.FILE), "utf8")).toBe(raw);
  });

  it("keeps one row per slug and names unreadable documents and a malformed ledger", () => {
    const repo = tempRepo();
    const ledger = ledgerOver(repo);
    const first = "docs/kairos/decisions/d1.md" as Parameters<DecisionLedger["land"]>[0];
    const second = "docs/kairos/decisions/d2.md" as Parameters<DecisionLedger["land"]>[0];
    writeDoc(repo, first, DECISION("d1"));
    writeDoc(repo, second, DECISION("d2"));
    expect(ledger.land(first).kind).toBe("landed");
    expect(ledger.land(second).kind).toBe("landed");
    expect(Object.keys(ledger.rows())).toEqual(["d1", "d2"]);
    expect(ledger.recordedOf("d2")).toBe(DecisionLedger.digestOf(DECISION("d2")));

    const missing = "docs/kairos/decisions/absent.md" as Parameters<DecisionLedger["land"]>[0];
    expect(ledger.land(missing)).toEqual({ kind: "unreadable", target: missing });

    writeFileSync(path.join(repo, DecisionLedger.FILE), "{not json", "utf8");
    expect(ledger.compare("d1", DECISION("d1"))).toEqual({ kind: "unreadable" });
    expect(ledger.land(first)).toEqual({ kind: "ledger-unreadable" });
    expect(existsSync(path.join(repo, DecisionLedger.FILE))).toBe(true);
  });
});
