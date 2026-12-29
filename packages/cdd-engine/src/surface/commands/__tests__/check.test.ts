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
//     a closed document prints; and the EQUALITY — the command's exit code and `PreFlight#vet`'s
//     verdict read one fixture twice (the plan face reads both the `graph` and the
//     `doc-contract` rows), so a severity split or a skipped layer on one side has to disagree
//     with the other;
//   · A8 — a dirty tree with a still-held in-flight record: the command judges and answers
//     0/1, and the refusal record, the ledger and the in-flight record are byte-identical
//     afterwards.

import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { Boot } from "../../../bin.ts";
import type {
  DocType,
  DocumentJudgment,
  DocumentWorld,
  Finding,
  IndexedDocument,
  TaskGraph,
} from "../../../docs/index.ts";
import {
  Documents,
  TaskGraph as Graph,
  JudgingLine,
  judgeInputOf,
  LAYER_RULE,
  RULE_REGISTRY,
  skipReasonOf,
} from "../../../docs/index.ts";
import type { RuleDeclaration } from "../../../docs/judging/rules.ts";
import type { RepoPath } from "../../../env/paths/root.ts";
import { RepoRoot } from "../../../env/paths/root.ts";
import { Clock } from "../../../env/process/clock.ts";
import { WorkspaceRoot } from "../../../env/workspace/workspace.ts";
import { NEXT_HOP_REASON, type NextHop } from "../../../run/advance/next.ts";
import type { DocJudgment, PreFlightContext } from "../../../run/gate/preflight.ts";
import { PreFlight } from "../../../run/gate/preflight.ts";
import { Refusal } from "../../../run/gate/refusal.ts";
import { Cli } from "../../index.ts";
import { Messages } from "../../words/messages.ts";
import { WORDS } from "../../words/words.ts";
import { CLI_COMMANDS } from "../declare.ts";

/** The pinned `en` translator the fixtures construct their readers with. */
const translate = Messages.english().translate;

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

const taskOf = (id: number, dependsOn: string, files = "- Create `a.ts`") => [
  `### Task ${id}: task ${id}`,
  "",
  "#### Objective",
  "",
  `the objective of task ${id}`,
  "",
  "#### Files",
  "",
  files,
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

/** A plan over the given task blocks — the head, the constraint bullet and the history table
 *  every plan fixture carries, so the only thing a fixture varies is its task set. */
const planOf = (...tasks: readonly (readonly string[])[]): string =>
  [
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
    ...tasks.flat(),
    "",
    ...HISTORY,
  ].join("\n");

const PLAN = planOf(taskOf(1, "none"));

const PHASE_HEADER = "| # | Phase | Conclusion | phase-spec | plan | Record | Dependency |";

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
  "doc-type: standalone-spec",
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
const check = async (
  root: string,
  argv: readonly string[],
  hostEnv: Readonly<Record<string, string>> = { ...process.env, CDD_LOCALE: "en" },
): Promise<Reading> => {
  const out: string[] = [];
  const err: string[] = [];
  const cwd = process.cwd();
  process.chdir(root);
  try {
    const code = await Boot.main(argv, {
      io: { stdout: (text) => out.push(text), stderr: (text) => err.push(text) },
      hostEnv,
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
    const inspect = CLI_COMMANDS.find((command) => command.name === "inspect");
    const row = inspect?.members?.find((command) => command.name === "check");
    expect(row?.scope).toBe("pure");
    expect(row?.keys.map((key) => key.key)).toEqual(["spec", "plan"]);
    // A `--type` key on the row would be the second hand-written home of the type word; the
    // document's own head declares it.
    expect(row?.keys.map((key) => key.key)).not.toContain("type");
  });

  it("takes the judged type from the document's own doc-type, so the rule set changes with it", async () => {
    // One document, two declared faces: as a charter the Decision-index table is judged, as a
    // phase-spec it is not. Same bytes, same tree — only the `doc-type:` line moves.
    const files = withFile(CLEAN_FILES, SINGLE_PATH, SINGLE.replace("standalone-spec", "charter"));
    const asCharter = await check(fixtureRepo(files), ["inspect", "check", "--spec", SINGLE_PATH]);
    const asSingle = await check(fixtureRepo(CLEAN_FILES), [
      "inspect",
      "check",
      "--spec",
      SINGLE_PATH,
    ]);
    expect(linesOf(asCharter)).not.toEqual(linesOf(asSingle));
    expect(asCharter.code).toBe(1);
    expect(asSingle.code).toBe(0);
  });

  it("refuses a retired doc-type spelling by name and points at standalone-spec", async () => {
    // The retired spelling is outside the closed set: the read answers `unknown-value`, and
    // the refusal names the replacement word rather than the generic unknown doc-type line.
    const retired = SINGLE.replace("doc-type: standalone-spec", "doc-type: single-spec");
    const reading = await check(fixtureRepo(withFile(CLEAN_FILES, SINGLE_PATH, retired)), [
      "inspect",
      "check",
      "--spec",
      SINGLE_PATH,
    ]);
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(
      `${translate("surface.check.usage.retiredDocType", {
        raw: "single-spec",
        type: "standalone-spec",
      })}\n`,
    );
    expect(reading.stderr).toContain("standalone-spec");
    expect(reading.stderr).not.toContain(
      translate("surface.check.usage.unknownDocType", { raw: "single-spec" }),
    );
  });

  it("keeps the generic unknown line for a value naming an Object.prototype member", async () => {
    // An unknown doc-type value that collides with an inherited Object.prototype member
    // (`constructor`, `toString`) is still just unknown: it must never resolve through the
    // retired-spelling table and render the inherited function as the replacement word.
    for (const raw of ["constructor", "toString"]) {
      const fixture = SINGLE.replace("doc-type: standalone-spec", `doc-type: ${raw}`);
      const reading = await check(fixtureRepo(withFile(CLEAN_FILES, SINGLE_PATH, fixture)), [
        "inspect",
        "check",
        "--spec",
        SINGLE_PATH,
      ]);
      expect(reading.code).toBe(2);
      expect(reading.stderr).toBe(`${translate("surface.check.usage.unknownDocType", { raw })}\n`);
      expect(reading.stderr).not.toContain("native code");
    }
  });

  it("refuses a --type flag as an unknown option", async () => {
    const reading = await check(fixtureRepo(CLEAN_FILES), [
      "inspect",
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
    const reading = await check(fixtureRepo(CLEAN_FILES), [
      "inspect",
      "check",
      "--spec",
      SPEC_PATH,
    ]);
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
      "inspect",
      "check",
      "--spec",
      SPEC_PATH,
    ]);
    expect(reading.code).toBe(1);
    expect(reading.stderr).toBe("");
    expect(reading.stdout).not.toContain("CDD_BLOCKED");
  });

  it("answers 2 when no target flag is given, naming both flags", async () => {
    const reading = await check(fixtureRepo(CLEAN_FILES), ["inspect", "check"]);
    expect(reading.code).toBe(2);
    expect(reading.stderr).toContain("--plan");
    expect(reading.stderr).toContain("--spec");
    expect(reading.stdout).toBe("");
  });

  it("answers 2 when both target flags are given, naming the ambiguity", async () => {
    const reading = await check(fixtureRepo(CLEAN_FILES), [
      "inspect",
      "check",
      "--plan",
      PLAN_PATH,
      "--spec",
      SPEC_PATH,
    ]);
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(`${translate("surface.check.usage.bothTargets")}\n`);
  });

  it("answers 2 when the target cannot be read, naming the path", async () => {
    const missing = "docs/kairos/specs/absent.md";
    const reading = await check(fixtureRepo(CLEAN_FILES), ["inspect", "check", "--spec", missing]);
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(
      `${translate("surface.check.usage.unreadableTarget", { target: missing })}\n`,
    );
  });

  it("answers 2 on a doc-type outside the closed set, naming the raw value", async () => {
    const unknown = "docs/kairos/specs/2026-01-15-unknown-design.md";
    const reading = await check(
      fixtureRepo(withFile(CLEAN_FILES, unknown, SPEC.replace("phase-spec", "phase-specs"))),
      ["inspect", "check", "--spec", unknown],
    );
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(
      `${translate("surface.check.usage.unknownDocType", { raw: "phase-specs" })}\n`,
    );
  });

  it("answers 2 when the head carries no front matter fence, naming the doc-type key", async () => {
    const bare = "docs/kairos/specs/2026-01-15-bare-design.md";
    const reading = await check(fixtureRepo(withFile(CLEAN_FILES, bare, "## Design\n\nProse.\n")), [
      "inspect",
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
      ["inspect", "check", "--spec", empty],
    );
    expect(reading.code).toBe(2);
    expect(reading.stderr).toContain("doc-type:");
  });

  it("answers 2 when the front matter's YAML is broken", async () => {
    const broken = "docs/kairos/specs/2026-01-15-broken-yaml.md";
    const reading = await check(
      fixtureRepo(withFile(CLEAN_FILES, broken, "---\n- [unclosed\n---\n\n## Design\n")),
      ["inspect", "check", "--spec", broken],
    );
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(`${translate("surface.check.usage.unparsableFrontMatter")}\n`);
  });

  it("answers 1 and prints a presence finding when the slug line is absent", async () => {
    // The identity gate does not run for a read command, so a document the index cannot name
    // still reaches its judgment: a missing `slug:` is a block FINDING, not a usage exit.
    const slugless = "docs/kairos/specs/2026-01-15-slugless-design.md";
    const text = SPEC.replace("slug: 2026-01-15-fixture-design\n", "");
    const reading = await check(fixtureRepo(withFile(CLEAN_FILES, slugless, text)), [
      "inspect",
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
// the boot identity gate — the read-face exclusion by node path
// ---------------------------------------------------------------------------

describe("the boot identity gate's read-face exclusion", () => {
  const SLUGLESS = "docs/kairos/specs/2026-01-15-slugless-design.md";
  const refusal = `${WORDS.capsule.stations.blocked} ${WORDS.route.slugMissing}`;

  /** One fixture with an unresolvable target — a document declaring no `slug:`. */
  const sluglessRepo = (): string =>
    fixtureRepo(
      withFile(CLEAN_FILES, SLUGLESS, SPEC.replace("slug: 2026-01-15-fixture-design\n", "")),
    );

  it("refuses a document face's unresolvable target before the command runs", async () => {
    for (const argv of [
      ["round", "review", "--type", "phase-spec", "--spec", SLUGLESS],
      ["base", "set", "--plan", SLUGLESS, "--base", "main", "--source", "plan-field"],
    ] as const) {
      const reading = await check(sluglessRepo(), argv);
      expect(reading.code, argv.join(" ")).toBe(1);
      expect(reading.stdout, argv.join(" ")).toBe("");
      expect(reading.stderr, argv.join(" ")).toBe(`${refusal}\n`);
    }
  });

  it("lets a read face's unresolvable target reach its own answer, with no slug refusal", async () => {
    const board = await check(sluglessRepo(), ["inspect", "board", "--spec", SLUGLESS]);
    expect(board.stderr).not.toContain(WORDS.route.slugMissing);
    expect(board.stderr).not.toContain(WORDS.capsule.stations.blocked);
    expect(board.stderr).toBe(
      `${translate("surface.usage.boardUnreadable", { flag: "--spec", target: SLUGLESS })}\n`,
    );
    expect(board.code).toBe(2);

    const prune = await check(sluglessRepo(), ["inspect", "prune", "--spec", SLUGLESS]);
    expect(prune.stderr).not.toContain(WORDS.route.slugMissing);
    expect(prune.stderr).not.toContain(WORDS.capsule.stations.blocked);
    expect(prune.stderr).toContain("unknown option");
    expect(prune.code).toBe(2);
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
    translate,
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
      "inspect check",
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
    const code = cli.report(
      { kind: "check", value: judged({ findings: [finding] }) },
      "inspect check",
    );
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
    const rows = [rowOf("change-history-date-shape")];
    const { cli, out } = surfaceOf(rows);
    const code = cli.report({ kind: "check", value: judged({ closed: true }) }, "inspect check");
    expect(code).toBe(0);
    expect(out.join("")).toContain(
      `change-history-date-shape: ${translate("surface.checked.skipped.closed-document")}`,
    );
    // The same judgment the gate reads, over the same two document facts.
    expect(skipReasonOf(rows[0] as RuleDeclaration, { closed: true, layersAvailable: true })).toBe(
      "closed-document",
    );
    // The neighbour: a row on an OPEN document yields nothing — it is judged, so it leaves no
    // yield line at all. This pair is the whole of what a synthetic row can prove.
    const open = surfaceOf(rows);
    expect(
      open.cli.report({ kind: "check", value: judged({ closed: false }) }, "inspect check"),
    ).toBe(0);
    expect(open.out.join("")).not.toContain(translate("surface.checked.skipped.closed-document"));
    expect(
      skipReasonOf(rows[0] as RuleDeclaration, { closed: false, layersAvailable: true }),
    ).toBeNull();
  });

  it("keeps no declared row for either retired shape rule", () => {
    // The read is over the SHIPPED table, never over the injected rows above: `surfaceOf`
    // replaces the rule set, so a synthetic row can say nothing about the registry. The ids
    // are assembled from their parts, so this file is not itself a carrier of either one.
    const ids = new Set(RULE_REGISTRY.map((row) => row.id));
    for (const retired of [
      ["line", "coordinate"],
      ["live", "arithmetic"],
    ]) {
      const id = retired.join("-");
      expect(ids.has(id), `the rule table still declares ${id}`).toBe(false);
    }
  });

  it("prints the plan face's graph issues, and refuses on them", () => {
    const { cli, out } = surfaceOf();
    const issue = "cycle@T1: a directed dependency cycle closes over task 1";
    const code = cli.report(
      { kind: "check", value: judged({ graphIssues: [issue] }) },
      "inspect check",
    );
    expect(code).toBe(1);
    expect(out.join("")).toContain(issue);
    expect(out.join("")).toContain(`${CONCLUSION_PREFIX}failed`);
  });
});

// ---------------------------------------------------------------------------
// A4's equality — one fixture, two readings
// ---------------------------------------------------------------------------
//
// The command answers the SAME judgment the pre-dispatch gate does, so every fixture below is
// read twice: `cdd check`'s exit code over a temporary tree, and `PreFlight#vet`'s verdict over
// the same bytes. The gate's side runs a REAL document slice over the fixture's own world and
// index — never a dictated finding list — so a divergence between the two faces is a fact about
// the engine and not a difference between two hand-written expectations.
//
// The plan face is where the two rows differ: `graph` runs ahead of `doc-contract`, so a plan
// with an edge issue refuses at the graph and its document is never judged. That is why the
// plan arms read the REFUSING gate as well as the verdict, and why a cyclic plan's output
// carries the layer YIELD row: the plan's decomposition is withheld precisely so the layer
// rule cannot judge a plan the graph row has already refused.

/** The three document roots the fixtures live under — the world's own path fact. */
const DOC_ROOTS = {
  charters: "docs/kairos/charters" as RepoPath,
  specs: "docs/kairos/specs" as RepoPath,
  plans: "docs/kairos/plans" as RepoPath,
};

/** The fixture's identity index — one row per document these fixtures declare. The chain and
 *  closure reads answer from this set, so the fixtures carry the identity pair their slugs name
 *  (`cross-doc-chain`) without a repository scan. */
const CLEAN_INDEX: readonly IndexedDocument[] = [
  { rel: CHARTER_PATH as RepoPath, slug: "2026-01-15-fixture-program", docType: "charter" },
  { rel: SPEC_PATH as RepoPath, slug: "2026-01-15-fixture-design", docType: "phase-spec" },
  { rel: PLAN_PATH as RepoPath, slug: "2026-01-15-fixture-design", docType: "plan" },
  { rel: SINGLE_PATH as RepoPath, slug: "2026-01-15-fixture-single", docType: "standalone-spec" },
];

/** The document world over one fixture file set — the read, existence, listing, index and
 *  scan-completeness faces a judgment asks, all answered from the fixture's own record. */
const worldOf = (files: Readonly<Record<string, string>>): DocumentWorld => ({
  documents: () => CLEAN_INDEX,
  read: (rel) => files[String(rel)] ?? null,
  exists: (rel) => String(rel) in files,
  list: (directory) => {
    const prefix = `${String(directory)}/`;
    return Object.keys(files)
      .filter((rel) => rel.startsWith(prefix))
      .map((rel) => rel.slice(prefix.length));
  },
  roots: () => DOC_ROOTS,
  complete: () => true,
});

/** The document slice over one fixture's own bytes — the gate's side of the equality, the same
 *  slice the command reaches through the composition root. */
const documentsOver = (files: Readonly<Record<string, string>>): Documents =>
  new Documents({
    readText: (target) => {
      const text = files[String(target)];
      return text === undefined
        ? { kind: "read-failure", target }
        : { kind: "text", target, value: text };
    },
    today: RELEASE,
    textWriter: (target) => ({ kind: "written", target }),
    world: worldOf(files),
    translate,
  });

/** The instant the refusal collaborator timestamps through. `vet` writes nothing, so the value
 *  only has to be a number — the gate's side needs the collaborator to construct, not to act. */
const FIXED_NOW = 1_768_435_200_000;

/** The gate over one fixture tree — the other side of the equality. `isClean` answers `true`
 *  because every fixture is committed: these arms judge `doc-contract` (and, on the plan face,
 *  `graph`), never the tree row. */
const gateAt = (root: string, docs: DocJudgment): PreFlight =>
  new PreFlight({
    repoRoot: root,
    tree: { isClean: async () => true },
    docs,
    refusal: new Refusal({
      root: new WorkspaceRoot({
        basis: RepoRoot.of(root),
        now: () => FIXED_NOW,
        baseName: "base.json",
      }),
      clock: new Clock(() => FIXED_NOW),
    }),
  });

/** The plan's task graph, or `null` where the block grammar breaks — the ONE nullable extraction
 *  the advance face's frame reads, so a broken plan reaches the gate with no graph at all. */
const graphOf = (text: string): TaskGraph | null => {
  const blocks = Graph.blocksOrNull(text);
  return blocks === null ? null : new Graph(blocks, translate);
};

/** One fixture the equality arm reads twice: the face it judges, its coordinate, and the file
 *  set it lives in. */
interface JudgedFixture {
  readonly type: DocType;
  readonly path: string;
  readonly files: Readonly<Record<string, string>>;
}

/** The hop a read-command fixture hands the gate: ONE token of the reason table and every
 *  cell a render reads left empty. A placeholder for a required cell — a read command judges
 *  no dispatch, so it names no step. */
const NO_HOP: NextHop = {
  face: null,
  target: null,
  hop: null,
  to: null,
  reason: NEXT_HOP_REASON.faceClosed,
  route: null,
};

/** One dispatch's gate inputs over a fixture — the cells a read command can answer, plus the
 *  face the fixture's own type judges. The plan's graph and layers ride the advance face's own
 *  assembly (`judgeInputOf` over the plan text and its graph). */
const contextOf = (fixture: JudgedFixture): PreFlightContext => {
  const text = fixture.files[fixture.path] ?? "";
  const graph = fixture.type === "plan" ? graphOf(text) : null;
  return {
    type: fixture.type,
    slug: "2026-01-15-fixture-design",
    op: "implement",
    cycle: 1,
    attempt: 1,
    inflight: { kind: "absent", locked: false },
    graph,
    planLedger: null,
    doc: judgeInputOf(fixture.type, fixture.path as RepoPath, text, graph),
    frozen: [],
    route: null,
    nextHop: NO_HOP,
    rows: [],
  };
};

/** Both readings of one fixture: the command's over a temporary tree, the gate's over the same
 *  bytes. */
const judgeBoth = async (fixture: JudgedFixture) => {
  const root = fixtureRepo(fixture.files);
  const reading = await check(root, [
    "inspect",
    "check",
    fixture.type === "plan" ? "--plan" : "--spec",
    fixture.path,
  ]);
  const verdict = await gateAt(root, documentsOver(fixture.files)).vet(contextOf(fixture));
  return { reading, lines: linesOf(reading), verdict };
};

/** The fixture whose findings are blocking: the spec with none of its declared sections. */
const BLOCK_FIXTURE: JudgedFixture = {
  type: "phase-spec",
  path: SPEC_PATH,
  files: withFile(
    CLEAN_FILES,
    SPEC_PATH,
    "---\ntitle: Broken\ndoc-type: phase-spec\n---\n\n## Else\n",
  ),
};

/** A plan whose single layer carries four tasks — one above the width ceiling. Every task owns
 *  its own file, so the layer rule is the only row that refuses. */
const WIDE_PLAN_FIXTURE: JudgedFixture = {
  type: "plan",
  path: PLAN_PATH,
  files: withFile(
    CLEAN_FILES,
    PLAN_PATH,
    planOf(
      taskOf(1, "none", "- Create `a1.ts`"),
      taskOf(2, "none", "- Create `a2.ts`"),
      taskOf(3, "none", "- Create `a3.ts`"),
      taskOf(4, "none", "- Create `a4.ts`"),
    ),
  ),
};

/** A plan whose two tasks depend on each other — the graph row's own refusal. */
const CYCLIC_PLAN_FIXTURE: JudgedFixture = {
  type: "plan",
  path: PLAN_PATH,
  files: withFile(
    CLEAN_FILES,
    PLAN_PATH,
    planOf(taskOf(1, "2", "- Create `a1.ts`"), taskOf(2, "1", "- Create `a2.ts`")),
  ),
};

/** A plan whose first task depends on itself — the graph row's refusal, and one `batches()`
 *  can never wave: task 1 waits on a dependency that never completes, so the decomposition
 *  stops after the wave the other four tasks form. The layers are therefore PARTIAL here for
 *  exactly the reason they are partial on a cycle.
 *
 *  With five tasks on the plan, wave 1 ({2,3,4,5}) is four wide: feeding that partial
 *  decomposition to the layer rule would print a `wave-width-at-most-three@` row the gate
 *  never makes (its `graph` row refuses first). The arm therefore asserts the layer YIELD,
 *  never a layer reading. */
const SELF_LOOP_PLAN_FIXTURE: JudgedFixture = {
  type: "plan",
  path: PLAN_PATH,
  files: withFile(
    CLEAN_FILES,
    PLAN_PATH,
    planOf(
      taskOf(1, "2, 1", "- Create `a1.ts`"),
      taskOf(2, "none", "- Create `a2.ts`"),
      taskOf(3, "none", "- Create `a3.ts`"),
      taskOf(4, "none", "- Create `a4.ts`"),
      taskOf(5, "none", "- Create `a5.ts`"),
    ),
  ),
};

/** A plan that writes one reserved section twice — the block grammar breaks, so the extraction
 *  answers `null` and the slice's own `doc-syntax` finding is the refusal. */
const BAD_BLOCK_PLAN_FIXTURE: JudgedFixture = {
  type: "plan",
  path: PLAN_PATH,
  files: withFile(
    CLEAN_FILES,
    PLAN_PATH,
    planOf(taskOf(1, "none", "- Create `a.ts`\n\n#### Files\n\n- Create `b.ts`")),
  ),
};

/** The clean plan — the plan face's neighbour arm: one task in one layer passes both sides. */
const CLEAN_PLAN_FIXTURE: JudgedFixture = {
  type: "plan",
  path: PLAN_PATH,
  files: withFile(CLEAN_FILES, PLAN_PATH, PLAN),
};

/** The clean charter with its first phase registered Done on the standalone-spec — the ONE fact
 *  that proves the standalone-spec closed (`ClosedDocument` reads the phase inventory's cells). */
const CLOSED_CHARTER = CHARTER.replace(
  "| [spec](docs/kairos/specs/2026-01-15-fixture-design.md) |",
  "| ✔ Done（`2026-01-15-fixture-single.md` · 2026-01-15） |",
);

/** The proven-closed document — the exemption arm's fixture. */
const CLOSED_FIXTURE: JudgedFixture = {
  type: "standalone-spec",
  path: SINGLE_PATH,
  files: withFile(CLEAN_FILES, CHARTER_PATH, CLOSED_CHARTER),
};

/** The gate's document face over one dictated finding set — the arm the shipped table cannot
 *  express: no declared row is tiered `warn` today, so a warn-only fixture is an INJECTED tier
 *  (the same injection `judging.test.ts` uses for its tier arm). */
const gateDocsOf = (findings: readonly Finding[]): DocJudgment => ({
  judge: () => findings,
  judgeLedger: () => [],
  ruleRows: () => [],
  closedAt: () => false,
});

/** The rule rows a proven closure exempts — read off the real table, never typed. */
const CLOSED_ROWS: readonly string[] = RULE_REGISTRY.filter(
  (row) => row.scope === "doc" && row.skipWhenClosed,
).map((row) => row.id);

/** The yield line one exempted row prints — the word table's own reading. */
const CLOSED_YIELD = (id: string): string =>
  `${id}: ${translate("surface.checked.skipped.closed-document")}`;

describe("the check command's verdict is the gate's verdict", () => {
  it("agrees on a block-finding document, byte for byte", async () => {
    const { reading, lines, verdict } = await judgeBoth(BLOCK_FIXTURE);
    expect(reading.code).toBe(1);
    expect(verdict.ok).toBe(false);
    // A non-plan face has no graph row: `doc-contract` is the only one that can refuse.
    expect(verdict.gate).toBe("doc-contract");
    const details = verdict.details ?? [];
    expect(details.length).toBeGreaterThan(0);
    // The finding rows are ONE author's bytes: the command's block group and the refusal's
    // `details` are the same strings, not two spellings of one judgment.
    const start = lines.indexOf(BLOCK_TITLE);
    expect(start).toBeGreaterThan(-1);
    expect(lines.slice(start + 1, start + 1 + details.length)).toEqual(details);
    // The command's own face, never the gate's anchor.
    expect(reading.stdout).not.toContain("CDD_BLOCKED");
  });

  it("agrees on a warn-only document — a warning refuses on neither side", async () => {
    // One finding value, two severity filters, and each is a red arm of its own: widening
    // `#reportCheck`'s `failed` predicate past the blocking set reds the command half, and
    // dropping the `severity === "block"` filter from `#docContract` reds the gate half. No
    // declared row is tiered `warn` today, so the find set has to be injected — the filter,
    // which is the fact this arm is about, is the real one on both sides.
    const warn: Finding = {
      path: SPEC_PATH as RepoPath,
      field: "f",
      message: "a warning, not a refusal",
      fix: "x",
      kind: "presence",
      severity: "warn",
    };
    const { cli, out } = surfaceOf();
    const code = cli.report(
      { kind: "check", value: judged({ findings: [warn] }) },
      "inspect check",
    );
    const verdict = await gateAt(fixtureRepo(CLEAN_FILES), gateDocsOf([warn])).vet(
      contextOf({ type: "phase-spec", path: SPEC_PATH, files: CLEAN_FILES }),
    );
    expect(code).toBe(0);
    expect(verdict.ok).toBe(true);
    // The row is still PRINTED — a warning is stated, never swallowed into the verdict.
    expect(out.join("")).toContain(JudgingLine.of(warn));
  });

  it("agrees on a plan whose layer is wider than three — both refuse at the document row", async () => {
    const wide = await judgeBoth(WIDE_PLAN_FIXTURE);
    expect(wide.reading.code).toBe(1);
    expect(wide.verdict.ok).toBe(false);
    // The graph passes on this plan; the document row is the one that refuses.
    expect(wide.verdict.gate).toBe("doc-contract");
    const details = wide.verdict.details ?? [];
    expect(details.length).toBeGreaterThan(0);
    for (const line of details) expect(line.startsWith(`${LAYER_RULE}@`)).toBe(true);
    // The neighbour arm: one task in one layer passes on both sides.
    const clean = await judgeBoth(CLEAN_PLAN_FIXTURE);
    expect(clean.reading.code).toBe(0);
    expect(clean.verdict.ok).toBe(true);
  });

  it("agrees on a cyclic plan — the graph row refuses and the layers yield", async () => {
    const { reading, lines, verdict } = await judgeBoth(CYCLIC_PLAN_FIXTURE);
    expect(reading.code).toBe(1);
    expect(verdict.ok).toBe(false);
    // The graph row runs ahead of `doc-contract`, so the document is never judged.
    expect(verdict.gate).toBe("graph");
    const detail = verdict.details?.[0] ?? "";
    expect(detail.startsWith("cycle@")).toBe(true);
    // The command prints the SAME edge line, plus the layer yield.
    expect(lines).toContain(detail);
    expect(lines).toContain(
      `${LAYER_RULE}: ${translate("surface.checked.skipped.no-plan-layers")}`,
    );
    // No layer READING: the rule judged nothing, so it printed no finding row of its own.
    expect(lines.some((line) => line.startsWith(`${LAYER_RULE}@`))).toBe(false);
  });

  it("agrees on a self-looping plan — the graph row refuses and the layers yield", async () => {
    const { reading, lines, verdict } = await judgeBoth(SELF_LOOP_PLAN_FIXTURE);
    expect(reading.code).toBe(1);
    expect(verdict.ok).toBe(false);
    // The graph row refuses on the self-loop, so the document is never judged.
    expect(verdict.gate).toBe("graph");
    const detail = verdict.details?.[0] ?? "";
    expect(detail.startsWith("self-loop@")).toBe(true);
    // Both faces print the SAME edge line, plus the layer yield.
    expect(lines).toContain(detail);
    expect(lines).toContain(
      `${LAYER_RULE}: ${translate("surface.checked.skipped.no-plan-layers")}`,
    );
    // No layer READING on a partial decomposition: the rule judges nothing and prints no row.
    expect(lines.some((line) => line.startsWith(`${LAYER_RULE}@`))).toBe(false);
  });

  it("agrees on a plan whose block grammar breaks — the doc-syntax row is the reason", async () => {
    const { reading, lines, verdict } = await judgeBoth(BAD_BLOCK_PLAN_FIXTURE);
    // The break is the document's own finding, never a usage exit: the slice answers 1.
    expect(reading.code).toBe(1);
    expect(verdict.ok).toBe(false);
    expect(verdict.gate).toBe("doc-contract");
    const details = verdict.details ?? [];
    const syntax = details.find((line) => line.startsWith("doc-syntax@")) ?? "";
    expect(syntax).toContain("#### Files");
    expect(lines).toContain(syntax);
    // With no extraction there are no layers, so the layer rule yields and says so.
    expect(lines).toContain(
      `${LAYER_RULE}: ${translate("surface.checked.skipped.no-plan-layers")}`,
    );
  });

  it("agrees on a proven-closed document — exemption rows, never a pass", async () => {
    const { reading, lines, verdict } = await judgeBoth(CLOSED_FIXTURE);
    expect(reading.code).toBe(0);
    expect(verdict.ok).toBe(true);
    // Every `skipWhenClosed` row of the real table is STATED, in table order, and nothing else
    // is: a closed document's silence is a list of exemptions, not a green verdict.
    expect(CLOSED_ROWS.length).toBeGreaterThan(0);
    const yieldLines = lines.filter((line) =>
      line.includes(translate("surface.checked.skipped.closed-document")),
    );
    expect(yieldLines).toEqual(CLOSED_ROWS.map(CLOSED_YIELD));
    expect(lines.at(-1)).toBe(`${CONCLUSION_PREFIX}passed`);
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
    const reading = await check(root, ["inspect", "check", "--plan", PLAN_PATH]);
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

describe("the zh-CN check arm", () => {
  const zh = Messages.of("zh-CN").translate;

  it("renders the command's help face from the zh-CN cli catalog", async () => {
    const reading = await check(fixtureRepo(CLEAN_FILES), ["inspect", "check", "--help"], {
      ...process.env,
      CDD_LOCALE: "zh-CN",
    });
    expect(reading.code).toBe(0);
    const flat = `${reading.stdout}${reading.stderr}`.replace(/\s+/g, " ").trim();
    expect(flat).toContain(zh("cli.command.check.description"));
    expect(flat).toContain(zh("cli.arg.spec.help"));
    expect(flat).toContain(zh("cli.help.examplesHeading"));
    expect(flat).toContain(zh("cli.command.check.example"));
    expect(zh("cli.command.check.description")).not.toBe(
      translate("cli.command.check.description"),
    );
  });

  it("renders a check usage refusal from the zh-CN surface catalog", async () => {
    const reading = await check(
      fixtureRepo(CLEAN_FILES),
      ["inspect", "check", "--plan", PLAN_PATH, "--spec", SPEC_PATH],
      { ...process.env, CDD_LOCALE: "zh-CN" },
    );
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(`${zh("surface.check.usage.bothTargets")}\n`);
    expect(reading.stderr).not.toBe(`${translate("surface.check.usage.bothTargets")}\n`);
  });
});
