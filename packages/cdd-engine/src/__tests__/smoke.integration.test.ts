// packages/cdd-engine/src/__tests__/smoke.integration.test.ts
// The new tree's black-box smoke: a REAL child process of `src/bin.ts` over a materialized
// repository, read only through its streams.
//
// INVARIANT — the composed process answers the two faces a consumer boots for: the `--help`
// surface (the command tree's own bytes) and the `--dry-run` forecast (its five declared
// rows), and a forecast writes NOTHING. The second half is the reason this case spawns a
// process instead of calling `main`: a write the composed graph forgot to guard shows up as a
// changed tree, not as a passing unit.
//
// The fixture is THIS FILE's own — a temp repository it writes, commits and removes — the way
// the script this case replaced built its own. That is deliberate: nothing outside this file
// supplies it, so no scaffolding elsewhere on the tree can take it away and take the release
// gate (`pnpm -C packages/cdd-engine run smoke`) along.
//
// This is the target `packages/cdd-engine/package.json#scripts.smoke` points at after the
// cutover; the script row itself is the cutover's, so nothing here reads it.

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Messages } from "../surface/words/messages.ts";

/** The pinned `en` translator the black-box expectations are read through. */
const translate = Messages.english().translate;

/** The engine package's `src` root and its entry. */
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENTRY = path.join(SRC, "bin.ts");

/** The fixture's phase slug — the workspace the forecast names. */
const SLUG = "smoke";

/** The fixture plan's repo-relative path — the `--plan` the preview reads. */
const PLAN = `docs/kairos/plans/${SLUG}.md`;

/** The fixture design specification's repo-relative path — the `--spec` the preview reads.
 *  A fresh tree's route head names the FIRST document's review, so the only request in turn
 *  on this fixture is that spec's review: the dispatch boundary refuses any other round. */
const SPEC = `docs/kairos/specs/${SLUG}-design.md`;

/** The fixture's plan: one task block with every declared field, so the wave face derives one
 *  batch and the preview has a step to forecast. */
const PLAN_TEXT = [
  "---",
  "title: Smoke Plan",
  "doc-type: plan",
  `slug: ${SLUG}`,
  "version: v1.0",
  "date: 2026-01-01",
  "---",
  "",
  "## Constraints",
  "",
  "- smoke fixture constraints",
  "",
  "### Task 1: smoke task",
  "",
  "#### Objective",
  "",
  "exercise the preview",
  "",
  "#### Files",
  "",
  "- Create: `a.ts`",
  "",
  "#### Consumes",
  "",
  "- the fixture",
  "",
  "#### Produces",
  "",
  "- the fixture",
  "",
  "#### Steps",
  "",
  "- write it — checkable: green",
  "",
  "#### Acceptance",
  "",
  "ok",
  "",
  "#### DependsOn",
  "",
  "none",
  "",
].join("\n");

/** The fixture's design spec — the plan's same-slug identity document, doc-contract clean. */
const SPEC_TEXT = [
  "---",
  "title: Smoke Spec",
  "doc-type: phase-spec",
  "version: v1.0",
  "date: 2026-01-01",
  `slug: ${SLUG}`,
  `program: ${SLUG}-charter`,
  "status: Draft",
  "author: '[human]'",
  "---",
  "",
  "## Design",
  "",
  "### 1. Data plane",
  "",
  "#### 1.1 Registry",
  "",
  "- text",
  "",
  "### Acceptance criteria",
  "",
  "- `c`",
  "",
  "## Constraints",
  "",
  "- delta",
  "",
  "## Change history",
  "",
  "| Version | date | summary | author |",
  "|---|---|---|---|",
  "| v1.0 | 2026-01-01 | initial | [human] |",
  "",
].join("\n");

/** The fixture's program charter — the `program:` target the spec names, with its inventory
 *  linking the spec and the plan it groups. */
const CHARTER_TEXT = [
  "---",
  "title: Smoke Charter",
  "doc-type: charter",
  "version: v1.0",
  "date: 2026-01-01",
  `slug: ${SLUG}-charter`,
  "status: Approved",
  "author: '[human]'",
  "---",
  "",
  "## Document scope",
  "scope prose",
  "",
  "## File paths",
  "",
  "| Artifact | Path |",
  "| --- | --- |",
  `| charter | docs/kairos/specs/${SLUG}-charter.md |`,
  "",
  "## Program charter",
  "",
  "### Goal",
  "",
  "- goal text",
  "",
  "### Non-goals",
  "",
  "- non-goal text",
  "",
  "### Cross-cutting",
  "",
  "- cross text",
  "",
  "## Issue inventory",
  "",
  "| Phase | Issue (ref) | Title summary |",
  "| --- | --- | --- |",
  `| ${SLUG} | #1 | the smoke phase |`,
  "",
  "## Phase inventory",
  "",
  "| # | Phase | Scope | Design spec | Implementation plan | Acceptance criteria | Dependency |",
  "| --- | --- | --- | --- | --- | --- | --- |",
  `| ${SLUG} | the phase | scope a | [spec](docs/kairos/specs/${SLUG}-design.md) | [plan](${PLAN}) | criteria a |  |`,
  "",
].join("\n");

/** Every path inside one directory's WORKTREE face, sorted — how "nothing was written" is
 *  read. `.git/**` is excluded because git's own bookkeeping is not the engine's write: the
 *  fixture's `git commit` lets git's auto-maintenance take `objects/maintenance.lock`
 *  between two snapshots, which would make this assertion race git instead of judging the
 *  preview. The tree is also pinned (`-c maintenance.auto=false -c gc.auto=0`), so no
 *  detached process outlives the fixture and neither side of the read is timing-dependent. */
const treeOf = (root: string): readonly string[] => {
  const out: string[] = [];
  const walk = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === ".git") continue;
      const absolute = path.join(directory, entry.name);
      out.push(path.relative(root, absolute));
      if (entry.isDirectory()) walk(absolute);
    }
  };
  walk(root);
  return out.sort();
};

/** One invocation of the composed process over a repository. */
interface SmokeReading {
  readonly stdout: string;
  readonly stderr: string;
  readonly code: number | null;
}

/** Run one argv through the real entry, in `repo`. The host marker is injected because the
 *  preview's `no-host` station would otherwise refuse the forecast it is asked for. */
const smoke = (repo: string, argv: readonly string[]): SmokeReading => {
  const result = spawnSync(process.execPath, ["--experimental-strip-types", ENTRY, ...argv], {
    cwd: repo,
    encoding: "utf8",
    env: { ...process.env, CLAUDE_CODE_SESSION_ID: "smoke", CDD_LOCALE: "en" },
  });
  return { stdout: result.stdout ?? "", stderr: result.stderr ?? "", code: result.status };
};

/** The fixture repository: a committed tree of the three documents the graph resolves. */
const materialize = (): string => {
  const repo = mkdtempSync(path.join(tmpdir(), "cdd-smoke-"));
  const write = (rel: string, text: string): void => {
    const absolute = path.join(repo, rel);
    mkdirSync(path.dirname(absolute), { recursive: true });
    writeFileSync(absolute, text, "utf8");
  };
  write(".gitignore", ".kairos\n");
  write(PLAN, PLAN_TEXT);
  write(`docs/kairos/specs/${SLUG}-design.md`, SPEC_TEXT);
  write(`docs/kairos/specs/${SLUG}-charter.md`, CHARTER_TEXT);
  const git = (...args: string[]): void => {
    execFileSync("git", ["-C", repo, "-c", "maintenance.auto=false", "-c", "gc.auto=0", ...args], {
      encoding: "utf8",
      stdio: "ignore",
    });
  };
  git("init", "-q");
  const identity = ["-c", "user.name=cdd-smoke", "-c", "user.email=cdd-smoke@oscaner.dev"];
  git(...identity, "add", "-A");
  git(...identity, "commit", "-qm", "fixture");
  return repo;
};

describe("the composed process answers the consumer's two faces", () => {
  it("prints the command tree's own help and exits 0", () => {
    const repo = materialize();
    try {
      const reading = smoke(repo, ["inspect", "board", "--help"]);
      expect(reading.code).toBe(0);
      expect(reading.stdout).toContain("Usage: cdd inspect board");
      expect(reading.stdout).toContain("Options:");
      expect(reading.stderr).toBe("");
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  }, 120_000);

  it("reads a --dry-run before or between the command words at both boot judgments", () => {
    const repo = materialize();
    try {
      const boardArgvs: readonly (readonly string[])[] = [
        ["--dry-run", "inspect", "board", "--spec", "missing.md"],
        ["inspect", "--dry-run", "board", "--spec", "missing.md"],
      ];
      for (const argv of boardArgvs) {
        // `inspect board` is a read face, so the identity gate must not block a slugless
        // target; the pure command's declared `dry-run-scope` usage rejection is the answer.
        const board = smoke(repo, argv);
        expect(board.code).toBe(2);
        expect(board.stderr).toContain("Usage: cdd inspect board [options]");
        expect(board.stderr).toContain(translate("surface.usage.dryRunScope"));
        expect(board.stderr).not.toContain("CDD_BLOCKED");
      }
      const implementArgvs: readonly (readonly string[])[] = [
        [
          "--dry-run",
          "round",
          "implement",
          "--tasks",
          "1",
          "--plan",
          "docs/kairos/plans/missing.md",
        ],
        [
          "round",
          "--dry-run",
          "implement",
          "--tasks",
          "1",
          "--plan",
          "docs/kairos/plans/missing.md",
        ],
      ];
      for (const argv of implementArgvs) {
        // A work round composes its graph, so the frame's own read failure answers instead
        // of the surface reporting its run entry as unwired.
        const implement = smoke(repo, argv);
        expect(implement.code).toBe(2);
        expect(implement.stderr).toContain("Usage: cdd round implement [options]");
        expect(implement.stderr).toContain("cannot read file");
        expect(implement.stderr).not.toContain("not wired");
      }
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  }, 120_000);

  it("redirects a retired spelling with exit 2 and writes nothing", () => {
    const repo = materialize();
    try {
      const before = treeOf(repo);
      const reading = smoke(repo, ["implement", "--help"]);
      expect(reading.code).toBe(2);
      expect(reading.stdout).toBe("");
      expect(reading.stderr).toBe("cdd implement has moved to cdd round implement\n");
      expect(treeOf(repo)).toEqual(before);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  }, 120_000);

  it("forecasts the next dispatch through its five rows and writes nothing", () => {
    const repo = materialize();
    try {
      const before = treeOf(repo);
      // The request IS the step this tree's route head names: a fixture carrying documents but
      // no round yet owes its identity document's first review, so any other round would be
      // refused at the dispatch boundary before the forecast was reached.
      const reading = smoke(repo, [
        "round",
        "review",
        "--type",
        "phase-spec",
        "--spec",
        SPEC,
        "--dry-run",
      ]);
      expect(reading.code).toBe(0);
      for (const label of ["step:", "reads:", "would write:", "would record:", "child:"]) {
        expect(reading.stdout).toContain(`  ${label}`);
      }
      // The forecast is a READ: the composed graph creates no workspace, no ledger and no
      // brief for a dispatch it never runs.
      expect(treeOf(repo)).toEqual(before);
      expect(existsSync(path.join(repo, `.kairos/cdd/${SLUG}/tasks-1-brief.md`))).toBe(false);
      expect(existsSync(path.join(repo, ".kairos"))).toBe(false);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  }, 120_000);
});

describe("the carrier-only forecast prescribes the takeover only where it is missing", () => {
  it("prints the step without the flag and never with it", () => {
    // ONE tree, two requests. The row this tree prints is the same on both (`carrier-only`),
    // and the step that row ends with is advice — so the request that ALREADY carried the
    // flag must not read it back. The bytes are judged, not the absence of a word: the
    // unflagged run must carry the step sentence verbatim, the flagged one must not carry it
    // at all, and the flagged one claims the record it would make. Both requests are the round
    // the route head names (the fixture tree's identity document owes its first review).
    const repo = materialize();
    try {
      // The tree's residue: a lock carrier whose record never landed.
      mkdirSync(path.join(repo, ".kairos/cdd/in-flight.json.lock"), { recursive: true });
      const inFlight = {
        carrierOnly: translate("surface.checked.inFlight.carrierOnly"),
        free: translate("surface.checked.inFlight.free"),
      };
      const carrierOnlyStep = translate("surface.checked.carrierOnlyStep");
      const unflagged = smoke(repo, [
        "round",
        "review",
        "--type",
        "phase-spec",
        "--spec",
        SPEC,
        "--dry-run",
      ]);
      const held = `${unflagged.stdout}${unflagged.stderr}`;
      expect(unflagged.code).toBe(1);
      expect(held).toContain(`${inFlight.carrierOnly} ${carrierOnlyStep}`);
      // The held face claims no record: the tree is not free, so nothing would be booked.
      expect(held).not.toContain("would record:");
      const flagged = smoke(repo, [
        "round",
        "review",
        "--type",
        "phase-spec",
        "--spec",
        SPEC,
        "--dry-run",
        "--cutover",
      ]);
      const swept = `${flagged.stdout}${flagged.stderr}`;
      expect(flagged.code).toBe(0);
      expect(swept).toContain(inFlight.carrierOnly);
      expect(swept).not.toContain(carrierOnlyStep);
      expect(swept).toContain("would record:");
      // A forecast is still a READ, with or without the flag: the carrier still stands.
      expect(existsSync(path.join(repo, ".kairos/cdd/in-flight.json.lock"))).toBe(true);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  }, 120_000);
});

describe("the write read judges the engine's writes, never git's bookkeeping", () => {
  it("keeps a workspace write in the snapshot and drops a `.git` internal", () => {
    // The neighbour arm of the forecast case above: a snapshot that could only go green by
    // ignoring everything would not judge the preview at all. A `.kairos` entry IS an engine
    // write and stays in the read; a `.git` entry is git's own maintenance and does not.
    const dir = mkdtempSync(path.join(tmpdir(), "cdd-snapshot-"));
    try {
      mkdirSync(path.join(dir, ".git", "objects"), { recursive: true });
      mkdirSync(path.join(dir, ".kairos", "cdd"), { recursive: true });
      writeFileSync(path.join(dir, ".git", "objects", "maintenance.lock"), "", "utf8");
      writeFileSync(path.join(dir, ".kairos", "cdd", "progress.json"), "{}", "utf8");
      expect(treeOf(dir)).toEqual([".kairos", ".kairos/cdd", ".kairos/cdd/progress.json"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
