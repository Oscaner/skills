// packages/cdd-engine/src/surface/commands/__tests__/check.test.ts
// `cdd check`'s pins — the command's declaration arm, its definition domain, its output
// face, and the two facts that make it a READ rather than a gate.
//
// Every fixture here is a document this file writes into a temporary repository it also
// creates: the judgment is measured against the ENGINE and a tree the test owns, never
// against this repository's own `docs/kairos/**` (D101).
//
// The arms, one per acceptance row:
//   · A1 — the declaration row is `pure`, takes no `--type` key, and `--dry-run` is a usage
//     rejection (the explicit arm lives beside the derived set in `commands.test.ts`);
//   · A2 — the judged type is the document's OWN `doc-type:`, so changing that line changes
//     the rule set the command judges;
//   · A3 — the definition domain's every state, each with its own exit code;
//   · A4 — the output face: severity groups with a title only where a group carries a row,
//     the finding rows `JudgingLine.of` renders, no `CDD_BLOCKED` anchor, and the yield rows
//     a closed document prints;
//   · A8 — a dirty tree with a still-held in-flight record: the command judges and answers
//     0/1, and the refusal record, the ledger and the in-flight record are byte-identical
//     afterwards.

import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { Boot } from "../../../bin.ts";
import type { DocumentJudgment, Documents } from "../../../docs/index.ts";
import { JudgingLine, skipReasonOf } from "../../../docs/index.ts";
import type { RuleDeclaration } from "../../../docs/judging/rules.ts";
import type { RepoPath } from "../../../env/paths/root.ts";
import { Cli } from "../../index.ts";
import { WORDS } from "../../words/words.ts";
import { CLI_COMMANDS } from "../declare.ts";

// ---------------------------------------------------------------------------
// fixtures — one temporary git tree, one place it is made
// ---------------------------------------------------------------------------

/** The temporary repositories this file creates, removed after each case. */
const created: string[] = [];

/** One git invocation in a fixture root — quiet, and with the maintenance side effects off so
 *  a fixture never mutates the host's git state. */
const git = (root: string, ...args: readonly string[]): void => {
  execFileSync("git", ["-C", root, "-c", "maintenance.auto=false", "-c", "gc.auto=0", ...args], {
    stdio: "ignore",
  });
};

/** The fixture repository: one temp git tree, the files it is handed, one commit. The tree
 *  must be a git repository because the engine derives its path basis from the working
 *  directory's git top level. */
const fixtureRepo = (files: Readonly<Record<string, string>>): string => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(tmpdir(), "cdd-check-")));
  created.push(root);
  fs.writeFileSync(path.join(root, ".gitignore"), ".kairos\n", "utf8");
  for (const [rel, text] of Object.entries(files)) {
    const absolute = path.join(root, rel);
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    fs.writeFileSync(absolute, text, "utf8");
  }
  git(root, "init", "-q");
  git(root, "add", "-A");
  git(
    root,
    "-c",
    "user.name=cdd-check",
    "-c",
    "user.email=cdd-check@oscaner.dev",
    "commit",
    "-qm",
    "fixture",
  );
  return root;
};

afterEach(() => {
  for (const root of created.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

// ---------------------------------------------------------------------------
// the clean document family — the four faces and the world they resolve against
// ---------------------------------------------------------------------------

const RELEASE = "2026-01-15";

const HISTORY = [
  "## Change history",
  "",
  "| Version | date | summary | author |",
  "| --- | --- | --- | --- |",
  "| v0.1 | 2026-01-15 | first | author |",
];

const taskOf = (id: number, dependsOn: string) => [
  `### Task ${id}: task ${id}`,
  "",
  "#### Objective",
  "",
  `the objective of task ${id}`,
  "",
  "#### Files",
  "",
  "- Create `a.ts`",
  "",
  "#### Consumes",
  "",
  "none",
  "",
  "#### Produces",
  "",
  "none",
  "",
  "#### Steps",
  "",
  "- act — checkable: it passes",
  "",
  "#### Acceptance",
  "",
  "it passes",
  "",
  "#### DependsOn",
  "",
  dependsOn,
];

const SPEC_PATH = "docs/kairos/specs/2026-01-15-fixture-design.md";
const PLAN_PATH = "docs/kairos/plans/2026-01-15-fixture-design.md";
const CHARTER_PATH = "docs/kairos/charters/2026-01-15-fixture-program.md";
const SINGLE_PATH = "docs/kairos/specs/2026-01-15-fixture-single.md";

const SPEC = [
  "---",
  "title: Fixture spec",
  "doc-type: phase-spec",
  "version: v0.1",
  `date: ${RELEASE}`,
  "slug: 2026-01-15-fixture-design",
  "program: 2026-01-15-fixture-program",
  "author: author",
  "---",
  "",
  "## Design",
  "",
  "### 1. First layer",
  "",
  "#### 1.1 First item",
  "",
  "Prose body.",
  "",
  "### Acceptance criteria",
  "",
  "- `it passes`",
  "",
  "## Constraints",
  "",
  "- one rule",
  "",
  ...HISTORY,
].join("\n");

const PLAN = [
  "---",
  "title: Fixture plan",
  "doc-type: plan",
  "version: v0.1",
  `date: ${RELEASE}`,
  "slug: 2026-01-15-fixture-design",
  "---",
  "",
  "## Constraints",
  "",
  "- one rule",
  "",
  ...taskOf(1, "none"),
  "",
  ...HISTORY,
].join("\n");

const PHASE_HEADER =
  "| # | Phase | Conclusion | Design spec | Implementation plan | Record | Dependency |";

const PHASE_ROW_1 =
  "| P1 | First phase | first outcome | [spec](docs/kairos/specs/2026-01-15-fixture-design.md) | [plan](docs/kairos/plans/2026-01-15-fixture-design.md) | [P1](docs/kairos/records/p1.md) | ‖（no hard dependency） |";
const PHASE_ROW_2 =
  "| P2 | Second phase | second outcome | [spec](docs/kairos/specs/2026-01-15-fixture-design.md) | [plan](docs/kairos/plans/2026-01-15-fixture-design.md) | [P2](docs/kairos/records/p2.md) | depends-on P1（hard：the second phase extends the first） |";

const RECORD = "## 意图\n\nthe phase's intent.\n";

const DECISION_ROW =
  "| [D1](docs/kairos/records/d1.md) | One assertion | The ruling holds | accepted |";

const CHARTER = [
  "---",
  "title: Fixture program",
  "doc-type: charter",
  "version: v0.1",
  `date: ${RELEASE}`,
  "slug: 2026-01-15-fixture-program",
  "author: author",
  "---",
  "",
  "## Document scope",
  "",
  "Prose scope.",
  "",
  "## File paths",
  "",
  "| File | Purpose |",
  "| --- | --- |",
  "| `a.ts` | the file |",
  "",
  "## Program charter",
  "",
  "### Goal",
  "",
  "the goal",
  "",
  "### Non-goals",
  "",
  "none",
  "",
  "### Cross-cutting",
  "",
  "the axis",
  "",
  "## Decision index",
  "",
  "| # | Decision | Ruling | Status |",
  "| --- | --- | --- | --- |",
  DECISION_ROW,
  "",
  "## Issue inventory",
  "",
  "| Phase | Issue (ref) | Title summary |",
  "| --- | --- | --- |",
  "| P1 | none | first |",
  "",
  "## Phase inventory",
  "",
  PHASE_HEADER,
  "| --- | --- | --- | --- | --- | --- | --- |",
  PHASE_ROW_1,
  PHASE_ROW_2,
  "",
  "## Boundary rules",
  "",
  "Prose boundary.",
  "",
  "## Constraints",
  "",
  "- one rule",
  "",
  "## Maintenance",
  "",
  "Prose maintenance.",
  "",
  ...HISTORY,
].join("\n");

const SINGLE = [
  "---",
  "title: Fixture single",
  "doc-type: single-spec",
  "version: v0.1",
  `date: ${RELEASE}`,
  "slug: 2026-01-15-fixture-single",
  "author: author",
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
  ...HISTORY,
].join("\n");

/** The clean world — the four documents plus every record their addresses name. */
const CLEAN_FILES: Readonly<Record<string, string>> = {
  [CHARTER_PATH]: CHARTER,
  [PLAN_PATH]: PLAN,
  [SPEC_PATH]: SPEC,
  [SINGLE_PATH]: SINGLE,
  "docs/kairos/records/p1.md": RECORD,
  "docs/kairos/records/p2.md": RECORD,
  "docs/kairos/records/d1.md": RECORD,
};

/** The fixture set, with one file's bytes replaced and one added — the doctored arm. */
const withFile = (
  files: Readonly<Record<string, string>>,
  rel: string,
  text: string,
): Readonly<Record<string, string>> => ({ ...files, [rel]: text });

// ---------------------------------------------------------------------------
// the runner — one invocation through the real composition root
// ---------------------------------------------------------------------------

/** One invocation's two streams and exit code. */
interface Reading {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

/** Run one argv through the composed process in `root`. The identity gate lives in
 *  `Boot#main` (a `Cli.run` never reaches it), so every case here — including the
 *  slug-absent arm — goes through the real entry with the fixture root as the working
 *  directory. */
const check = async (root: string, argv: readonly string[]): Promise<Reading> => {
  const out: string[] = [];
  const err: string[] = [];
  const cwd = process.cwd();
  process.chdir(root);
  try {
    const code = await Boot.main(argv, {
      io: { stdout: (text) => out.push(text), stderr: (text) => err.push(text) },
    });
    return { code, stdout: out.join(""), stderr: err.join("") };
  } finally {
    process.chdir(cwd);
  }
};

/** Every line of both streams, in write order after the split — the output face's reading. */
const linesOf = (reading: Reading): readonly string[] =>
  `${reading.stdout}${reading.stderr}`.split("\n").filter((line) => line !== "");

/** The block group's title — read off the word table, never typed. */
const BLOCK_TITLE = WORDS.check.groups.block;

/** The warn group's title. */
const WARN_TITLE = WORDS.check.groups.warn;

/** The conclusion row's prefix — the command's own face, never the `CDD_BLOCKED` anchor. */
const CONCLUSION_PREFIX = WORDS.check.conclusion.split("{verdict}")[0] ?? "";

// ---------------------------------------------------------------------------
// A1 + A2 — the declaration and the declared type
// ---------------------------------------------------------------------------

describe("the check command's declaration", () => {
  it("is a pure command that takes no --type key", () => {
    const row = CLI_COMMANDS.find((command) => command.name === "check");
    expect(row?.scope).toBe("pure");
    expect(row?.keys.map((key) => key.key)).toEqual(["spec", "plan"]);
    // A `--type` key on the row would be the second hand-written home of the type word; the
    // document's own head declares it.
    expect(row?.keys.map((key) => key.key)).not.toContain("type");
  });

  it("takes the judged type from the document's own doc-type, so the rule set changes with it", async () => {
    // One document, two declared faces: as a charter the Decision-index table is judged, as a
    // phase-spec it is not. Same bytes, same tree — only the `doc-type:` line moves.
    const files = withFile(CLEAN_FILES, SINGLE_PATH, SINGLE.replace("single-spec", "charter"));
    const asCharter = await check(fixtureRepo(files), ["check", "--spec", SINGLE_PATH]);
    const asSingle = await check(fixtureRepo(CLEAN_FILES), ["check", "--spec", SINGLE_PATH]);
    expect(linesOf(asCharter)).not.toEqual(linesOf(asSingle));
    expect(asCharter.code).toBe(1);
    expect(asSingle.code).toBe(0);
  });

  it("refuses a --type flag as an unknown option", async () => {
    const reading = await check(fixtureRepo(CLEAN_FILES), [
      "check",
      "--type",
      "plan",
      "--spec",
      SPEC_PATH,
    ]);
    expect(reading.code).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// A3 — the definition domain
// ---------------------------------------------------------------------------

describe("the check command's definition domain", () => {
  it("answers 0 for a clean document", async () => {
    const reading = await check(fixtureRepo(CLEAN_FILES), ["check", "--spec", SPEC_PATH]);
    expect(reading.code).toBe(0);
    expect(reading.stderr).toBe("");
    expect(reading.stdout.trim()).toBe(`${CONCLUSION_PREFIX}passed`);
  });

  it("answers 1 for a document with blocking findings", async () => {
    const broken = [
      "---",
      "title: Broken spec",
      "doc-type: phase-spec",
      "slug: 2026-01-15-broken-design",
      "---",
      "",
      "## Something else",
      "",
      "Prose.",
    ].join("\n");
    const reading = await check(fixtureRepo(withFile(CLEAN_FILES, SPEC_PATH, broken)), [
      "check",
      "--spec",
      SPEC_PATH,
    ]);
    expect(reading.code).toBe(1);
    expect(reading.stderr).toBe("");
    expect(reading.stdout).not.toContain("CDD_BLOCKED");
  });

  it("answers 2 when no target flag is given, naming both flags", async () => {
    const reading = await check(fixtureRepo(CLEAN_FILES), ["check"]);
    expect(reading.code).toBe(2);
    expect(reading.stderr).toContain("--plan");
    expect(reading.stderr).toContain("--spec");
    expect(reading.stdout).toBe("");
  });

  it("answers 2 when both target flags are given, naming the ambiguity", async () => {
    const reading = await check(fixtureRepo(CLEAN_FILES), [
      "check",
      "--plan",
      PLAN_PATH,
      "--spec",
      SPEC_PATH,
    ]);
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(`${WORDS.check.usage.bothTargets}\n`);
  });

  it("answers 2 when the target cannot be read, naming the path", async () => {
    const missing = "docs/kairos/specs/absent.md";
    const reading = await check(fixtureRepo(CLEAN_FILES), ["check", "--spec", missing]);
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(
      `${WORDS.check.usage.unreadableTarget.replace("{target}", missing)}\n`,
    );
  });

  it("answers 2 on a doc-type outside the closed set, naming the raw value", async () => {
    const unknown = "docs/kairos/specs/2026-01-15-unknown-design.md";
    const reading = await check(
      fixtureRepo(withFile(CLEAN_FILES, unknown, SPEC.replace("phase-spec", "phase-specs"))),
      ["check", "--spec", unknown],
    );
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(
      `${WORDS.check.usage.unknownDocType.replace("{raw}", "phase-specs")}\n`,
    );
  });

  it("answers 2 when the head carries no front matter fence, naming the doc-type key", async () => {
    const bare = "docs/kairos/specs/2026-01-15-bare-design.md";
    const reading = await check(fixtureRepo(withFile(CLEAN_FILES, bare, "## Design\n\nProse.\n")), [
      "check",
      "--spec",
      bare,
    ]);
    expect(reading.code).toBe(2);
    expect(reading.stderr).toContain("doc-type:");
  });

  it("answers 2 when doc-type is present but empty, naming the doc-type key", async () => {
    const empty = "docs/kairos/specs/2026-01-15-empty-design.md";
    const reading = await check(
      fixtureRepo(withFile(CLEAN_FILES, empty, `---\ndoc-type:\nslug: s\n---\n\n## Design\n`)),
      ["check", "--spec", empty],
    );
    expect(reading.code).toBe(2);
    expect(reading.stderr).toContain("doc-type:");
  });

  it("answers 2 when the front matter's YAML is broken", async () => {
    const broken = "docs/kairos/specs/2026-01-15-broken-yaml.md";
    const reading = await check(
      fixtureRepo(withFile(CLEAN_FILES, broken, "---\n- [unclosed\n---\n\n## Design\n")),
      ["check", "--spec", broken],
    );
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(`${WORDS.check.usage.unparsableFrontMatter}\n`);
  });

  it("answers 1 and prints a presence finding when the slug line is absent", async () => {
    // The identity gate does not run for a read command, so a document the index cannot name
    // still reaches its judgment: a missing `slug:` is a block FINDING, not a usage exit.
    const slugless = "docs/kairos/specs/2026-01-15-slugless-design.md";
    const text = SPEC.replace("slug: 2026-01-15-fixture-design\n", "");
    const reading = await check(fixtureRepo(withFile(CLEAN_FILES, slugless, text)), [
      "check",
      "--spec",
      slugless,
    ]);
    expect(reading.code).toBe(1);
    expect(reading.stdout).toContain("presence@slug");
    expect(reading.stderr).toBe("");
  });
});

// ---------------------------------------------------------------------------
// A4 — the output face
// ---------------------------------------------------------------------------

/** The one coordinate this file's synthetic values are judged under. */
const PATH = "docs/kairos/plans/2026-01-15-fixture-design.md" as RepoPath;

/** One synthetic judged value — the output face is measured without a document read, so a
 *  tier the tree's whole rule table currently reports as `block` can be exercised as `warn`
 *  (the grouping is the face's, never a fact of the table). */
const judged = (
  overrides: Partial<Extract<DocumentJudgment, { kind: "judged" }>> = {},
): DocumentJudgment => ({
  kind: "judged",
  docKey: "plan",
  path: PATH,
  findings: [],
  closed: false,
  layersAvailable: true,
  graphIssues: [],
  ...overrides,
});

/** One declared rule row, shaped as the table declares them — the yield arm's only input. */
const rowOf = (id: string): RuleDeclaration => ({
  scope: "doc",
  id,
  docTypes: "all",
  severity: "block",
  seat: ["dispatch", "close"],
  skipWhenClosed: true,
  create: () => {
    throw new Error("the yield arm instantiates no strategy");
  },
});

/** The surface door over a document slice whose rule rows are the ones the arm names. */
const surfaceOf = (rows: readonly RuleDeclaration[] = []): { cli: Cli; out: string[] } => {
  const out: string[] = [];
  const cli = new Cli({
    documents: { ruleRows: () => rows } as unknown as Documents,
    io: { stdout: (text) => out.push(text), stderr: () => undefined },
  });
  return { cli, out };
};

describe("the check command's output face", () => {
  it("prints a group title only where the group carries a row", () => {
    const { cli, out } = surfaceOf();
    const code = cli.report(
      {
        kind: "check",
        value: judged({
          findings: [
            {
              path: PATH,
              field: "f",
              message: "m",
              fix: "x",
              kind: "presence",
              severity: "warn",
            },
          ],
        }),
      },
      "check",
    );
    expect(code).toBe(0);
    const printed = out.join("");
    expect(printed).toContain(WARN_TITLE);
    expect(printed).not.toContain(BLOCK_TITLE);
    // A warning row never refuses: the verdict is the exit code, and a warn is not a block.
    expect(printed).toContain(`${CONCLUSION_PREFIX}passed`);
  });

  it("prints the block group first and no warn title when only blocks stand", () => {
    const { cli, out } = surfaceOf();
    const finding = {
      path: PATH,
      field: "slug",
      message: "the document declares no slug",
      fix: "declare one",
      kind: "presence",
      severity: "block" as const,
    };
    const code = cli.report({ kind: "check", value: judged({ findings: [finding] }) }, "check");
    expect(code).toBe(1);
    const printed = out.join("");
    expect(printed).toContain(BLOCK_TITLE);
    expect(printed).not.toContain(WARN_TITLE);
    // The finding row is the ONE author's bytes, and the anchor is the command's own face.
    expect(printed).toContain(JudgingLine.of(finding));
    expect(printed).not.toContain("CDD_BLOCKED");
    expect(printed).toContain(`${CONCLUSION_PREFIX}failed`);
  });

  it("states every exempted row as a yield, and never as a pass", () => {
    const rows = [rowOf("line-coordinate")];
    const { cli, out } = surfaceOf(rows);
    const code = cli.report({ kind: "check", value: judged({ closed: true }) }, "check");
    expect(code).toBe(0);
    expect(out.join("")).toContain(`line-coordinate: ${WORDS.checked.skipped["closed-document"]}`);
    // The same judgment the gate reads, over the same two document facts.
    expect(skipReasonOf(rows[0] as RuleDeclaration, { closed: true, layersAvailable: true })).toBe(
      "closed-document",
    );
  });

  it("prints the plan face's graph issues, and refuses on them", () => {
    const { cli, out } = surfaceOf();
    const issue = "cycle@T1: a directed dependency cycle closes over task 1";
    const code = cli.report({ kind: "check", value: judged({ graphIssues: [issue] }) }, "check");
    expect(code).toBe(1);
    expect(out.join("")).toContain(issue);
    expect(out.join("")).toContain(`${CONCLUSION_PREFIX}failed`);
  });
});

// ---------------------------------------------------------------------------
// A8 — the read neither takes the lock nor books a round
// ---------------------------------------------------------------------------

/** The three tree-level records a gate would write, at their declared coordinates. */
const TREE_RECORDS: readonly string[] = [
  ".kairos/cdd/refusal.json",
  ".kairos/cdd/progress.json",
  ".kairos/cdd/in-flight.json",
];

/** One standing refusal — the fact a refused dispatch publishes. */
const REFUSAL = {
  at: "2026-01-15T00:00:00.000Z",
  slug: "2026-01-15-fixture-design",
  op: "implement",
  type: "plan",
  cycle: 1,
  attempt: 1,
  station: "tree-clean",
  detail: "dirty-tree",
};

/** One still-held in-flight record — a dispatch that has not been collected. */
const IN_FLIGHT = {
  pid: 4242,
  command: "cdd review --type plan --plan docs/kairos/plans/2026-01-15-fixture-design.md",
  startedAt: 1_768_435_200_000,
  wave: null,
  slug: "2026-01-15-fixture-design",
  cycle: 1,
  attempt: 1,
  plan: PLAN_PATH,
  layout: "contained",
};

/** The ledger's one booked round — a document the read must not move. */
const LEDGER = {
  lines: [],
  rounds: [],
};

describe("the check command touches neither the tree nor a round", () => {
  it("judges a dirty tree with a held in-flight record and leaves every record byte-identical", async () => {
    const root = fixtureRepo(CLEAN_FILES);
    // A dirty tree: one tracked file edited after the commit.
    fs.writeFileSync(path.join(root, SPEC_PATH), `${SPEC}\nuncommitted\n`, "utf8");
    fs.mkdirSync(path.join(root, ".kairos/cdd"), { recursive: true });
    fs.writeFileSync(
      path.join(root, ".kairos/cdd/refusal.json"),
      `${JSON.stringify(REFUSAL, null, 2)}\n`,
      "utf8",
    );
    fs.writeFileSync(
      path.join(root, ".kairos/cdd/in-flight.json"),
      `${JSON.stringify(IN_FLIGHT, null, 2)}\n`,
      "utf8",
    );
    fs.writeFileSync(
      path.join(root, ".kairos/cdd/progress.json"),
      `${JSON.stringify(LEDGER, null, 2)}\n`,
      "utf8",
    );
    const before = Object.fromEntries(
      TREE_RECORDS.map((rel) => [rel, fs.readFileSync(path.join(root, rel), "utf8")]),
    );
    const reading = await check(root, ["check", "--plan", PLAN_PATH]);
    // The exit code is the document's verdict, not a gate's: a dirty tree and a live holder
    // are facts about a DISPATCH, and this command dispatches nothing.
    expect([0, 1]).toContain(reading.code);
    expect(reading.stdout).not.toContain("CDD_BLOCKED");
    expect(reading.stdout).not.toContain("tree-clean");
    for (const rel of TREE_RECORDS) {
      expect(fs.readFileSync(path.join(root, rel), "utf8"), rel).toBe(before[rel]);
    }
  });
});
