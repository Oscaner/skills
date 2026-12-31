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
import { ARGV_CHANNEL, CLI_COMMANDS } from "../declare.ts";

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
const SINGLE_PATH = "docs/kairos/specs/2026-01-15-fixture-single.md";
const DECISION_PATH = "docs/kairos/decisions/d1-fixture-decision.md";

const SPEC = [
  "---",
  "title: Fixture spec",
  "doc-type: spec",
  "version: v0.1",
  `date: ${RELEASE}`,
  "slug: 2026-01-15-fixture-design",
  "author: author",
  "driven-by: [d1-fixture-decision]",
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

/** A clean decision — the head and the four required sections, in order. */
const DECISION = [
  "---",
  "title: Fixture decision",
  "doc-type: decision",
  `date: ${RELEASE}`,
  "slug: d1-fixture-decision",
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

/** A second clean spec — the second identity document the fixtures judge. */
const SINGLE = SPEC.replace("title: Fixture spec", "title: Fixture single").replace(
  "slug: 2026-01-15-fixture-design",
  "slug: 2026-01-15-fixture-single",
);

/** A dedicated decision fixture for the landing arms — its own slug, outside the clean set. */
const LANDING_PATH = "docs/kairos/decisions/d2-landing.md";
const LANDING_DECISION = DECISION.replace(
  "title: Fixture decision",
  "title: Fixture landing",
).replace("slug: d1-fixture-decision", "slug: d2-landing");

/** A second decision — the superseder for the supersession readings. */
const SECOND_DECISION_PATH = "docs/kairos/decisions/d0-previous.md";
const decisionOf = (slug: string, extra = ""): string =>
  DECISION.replace("slug: d1-fixture-decision", `slug: ${slug}${extra === "" ? "" : `\n${extra}`}`);

/** The clean world — the three documents the specs and decisions live in. */
const CLEAN_FILES: Readonly<Record<string, string>> = {
  [PLAN_PATH]: PLAN,
  [SPEC_PATH]: SPEC,
  [SINGLE_PATH]: SINGLE,
  [DECISION_PATH]: DECISION,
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

/** The conclusion row's prefix for one judged document type — the command's own face, never
 *  the `CDD_BLOCKED` anchor. */
const conclusionPrefix = (type: "spec" | "plan" | "decision"): string =>
  WORDS.check.conclusion.replace("{group}", type).split("{verdict}")[0] ?? "";

// ---------------------------------------------------------------------------
// A1 + A2 — the declaration and the declared type
// ---------------------------------------------------------------------------

describe("the check command's declaration", () => {
  it("is a pure command whose one address is the positional document path", () => {
    const row = CLI_COMMANDS.find((command) => command.name === "spec")?.members?.find(
      (command) => command.name === "check",
    );
    expect(row?.scope).toBe("pure");
    expect(row?.keys.map((key) => key.key)).toEqual([]);
    expect(row?.positionals?.map((arg) => arg.key)).toEqual(["path"]);
    // No type flag anywhere in the channel: the invoking group names the type.
    expect(ARGV_CHANNEL.type).toBeUndefined();
  });

  it("takes the judged type from the document's own doc-type, so the rule set changes with it", async () => {
    // One document, two declared faces: as a decision its head is judged against the decision
    // registry, as a spec it is clean. Same bytes, same tree — only the `doc-type:` line moves.
    const files = withFile(
      CLEAN_FILES,
      SINGLE_PATH,
      SINGLE.replace("doc-type: spec", "doc-type: decision"),
    );
    const asDecision = await check(fixtureRepo(files), ["spec", "check", SINGLE_PATH]);
    const asSpec = await check(fixtureRepo(CLEAN_FILES), ["spec", "check", SINGLE_PATH]);
    expect(linesOf(asDecision)).not.toEqual(linesOf(asSpec));
    expect(asDecision.code).toBe(1);
    expect(asSpec.code).toBe(0);
  });

  it("refuses a retired spelling with a successor, naming its replacement", async () => {
    for (const raw of ["standalone-spec", "single-spec"] as const) {
      const legacy = SINGLE.replace("doc-type: spec", `doc-type: ${raw}`);
      const reading = await check(fixtureRepo(withFile(CLEAN_FILES, SINGLE_PATH, legacy)), [
        "spec",
        "check",
        SINGLE_PATH,
      ]);
      expect(reading.code, raw).toBe(2);
      expect(reading.stderr, raw).toBe(
        `${translate("surface.check.usage.retiredDocType", { raw, type: "spec" })}\n`,
      );
    }
  });

  it("refuses a retired spelling with no successor, naming the retirement", async () => {
    // `charter` and `phase-spec` are retired with no successor word: the refusal is the
    // no-successor line, carrying no replacement type.
    for (const raw of ["charter", "phase-spec"] as const) {
      const retired = SINGLE.replace("doc-type: spec", `doc-type: ${raw}`);
      const reading = await check(fixtureRepo(withFile(CLEAN_FILES, SINGLE_PATH, retired)), [
        "spec",
        "check",
        SINGLE_PATH,
      ]);
      expect(reading.code, raw).toBe(2);
      expect(reading.stderr, raw).toBe(
        `${translate("surface.check.usage.retiredDocTypeNoSuccessor", { raw })}\n`,
      );
    }
  });

  it("keeps the generic unknown line for a value naming an Object.prototype member", async () => {
    // An unknown doc-type value that collides with an inherited Object.prototype member
    // (`constructor`, `toString`) is still just unknown: it must never resolve through the
    // retired-spelling table and render the inherited function as the replacement word.
    for (const raw of ["constructor", "toString"]) {
      const fixture = SINGLE.replace("doc-type: spec", `doc-type: ${raw}`);
      const reading = await check(fixtureRepo(withFile(CLEAN_FILES, SINGLE_PATH, fixture)), [
        "spec",
        "check",
        SINGLE_PATH,
      ]);
      expect(reading.code).toBe(2);
      expect(reading.stderr).toBe(`${translate("surface.check.usage.unknownDocType", { raw })}\n`);
      expect(reading.stderr).not.toContain("native code");
    }
  });

  it("refuses a --type flag as an unknown option", async () => {
    const reading = await check(fixtureRepo(CLEAN_FILES), [
      "spec",
      "check",
      "--type",
      "plan",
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
    const reading = await check(fixtureRepo(CLEAN_FILES), ["spec", "check", SPEC_PATH]);
    expect(reading.code).toBe(0);
    expect(reading.stderr).toBe("");
    expect(reading.stdout.trim()).toBe(`${conclusionPrefix("spec")}passed`);
  });

  it("answers 1 for a document with blocking findings", async () => {
    const broken = [
      "---",
      "title: Broken spec",
      "doc-type: spec",
      "slug: 2026-01-15-broken-design",
      "---",
      "",
      "## Something else",
      "",
      "Prose.",
    ].join("\n");
    const reading = await check(fixtureRepo(withFile(CLEAN_FILES, SPEC_PATH, broken)), [
      "spec",
      "check",
      SPEC_PATH,
    ]);
    expect(reading.code).toBe(1);
    expect(reading.stderr).toBe("");
    expect(reading.stdout).not.toContain("CDD_BLOCKED");
  });

  it("answers 2 when no document path is given, naming the missing argument", async () => {
    const reading = await check(fixtureRepo(CLEAN_FILES), ["spec", "check"]);
    expect(reading.code).toBe(2);
    expect(reading.stderr).toContain("missing required argument 'path'");
    expect(reading.stdout).toBe("");
  });

  it("answers 2 when a second positional is given as an excess argument", async () => {
    const reading = await check(fixtureRepo(CLEAN_FILES), ["spec", "check", PLAN_PATH, SPEC_PATH]);
    expect(reading.code).toBe(2);
    expect(reading.stdout).toBe("");
  });

  it("answers 2 when the target cannot be read, naming the path", async () => {
    const missing = "docs/kairos/specs/absent.md";
    const reading = await check(fixtureRepo(CLEAN_FILES), ["spec", "check", missing]);
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(
      `${translate("surface.check.usage.unreadableTarget", { target: missing })}\n`,
    );
  });

  it("answers 2 on a doc-type outside the closed set, naming the raw value", async () => {
    const unknown = "docs/kairos/specs/2026-01-15-unknown-design.md";
    const reading = await check(
      fixtureRepo(
        withFile(CLEAN_FILES, unknown, SPEC.replace("doc-type: spec", "doc-type: specs")),
      ),
      ["spec", "check", unknown],
    );
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(
      `${translate("surface.check.usage.unknownDocType", { raw: "specs" })}\n`,
    );
  });

  it("answers 2 when the head carries no front matter fence, naming the doc-type key", async () => {
    const bare = "docs/kairos/specs/2026-01-15-bare-design.md";
    const reading = await check(fixtureRepo(withFile(CLEAN_FILES, bare, "## Design\n\nProse.\n")), [
      "spec",
      "check",
      bare,
    ]);
    expect(reading.code).toBe(2);
    expect(reading.stderr).toContain("doc-type:");
  });

  it("answers 2 when doc-type is present but empty, naming the doc-type key", async () => {
    const empty = "docs/kairos/specs/2026-01-15-empty-design.md";
    const reading = await check(
      fixtureRepo(withFile(CLEAN_FILES, empty, `---\ndoc-type:\nslug: s\n---\n\n## Design\n`)),
      ["spec", "check", empty],
    );
    expect(reading.code).toBe(2);
    expect(reading.stderr).toContain("doc-type:");
  });

  it("answers 2 when the front matter's YAML is broken", async () => {
    const broken = "docs/kairos/specs/2026-01-15-broken-yaml.md";
    const reading = await check(
      fixtureRepo(withFile(CLEAN_FILES, broken, "---\n- [unclosed\n---\n\n## Design\n")),
      ["spec", "check", broken],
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
      "spec",
      "check",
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
      ["spec", "review", SLUGLESS],
      ["plan", "base", "set", SLUGLESS, "--base", "main", "--source", "plan-field"],
    ] as const) {
      const reading = await check(sluglessRepo(), argv);
      expect(reading.code, argv.join(" ")).toBe(1);
      expect(reading.stdout, argv.join(" ")).toBe("");
      expect(reading.stderr, argv.join(" ")).toBe(`${refusal}\n`);
    }
  });

  it("lets a read face's unresolvable target reach its own answer, with no slug refusal", async () => {
    const board = await check(sluglessRepo(), ["spec", "board", SLUGLESS]);
    expect(board.stderr).not.toContain(WORDS.route.slugMissing);
    expect(board.stderr).not.toContain(WORDS.capsule.stations.blocked);
    expect(board.stderr).toBe(
      `${translate("surface.usage.boardUnreadable", {
        commandPath: "spec board",
        target: SLUGLESS,
      })}\n`,
    );
    expect(board.code).toBe(2);

    const prune = await check(sluglessRepo(), ["prune", "--spec", SLUGLESS]);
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
  layersAvailable: true,
  graphIssues: [],
  readings: [],
  ...overrides,
});

/** One declared rule row, shaped as the table declares them — the yield arm's only input. */
const rowOf = (id: string): RuleDeclaration => ({
  scope: "doc",
  id,
  docTypes: "all",
  severity: "block",
  seat: ["dispatch", "close"],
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
      "plan check",
    );
    expect(code).toBe(0);
    const printed = out.join("");
    expect(printed).toContain(WARN_TITLE);
    expect(printed).not.toContain(BLOCK_TITLE);
    // A warning row never refuses: the verdict is the exit code, and a warn is not a block.
    expect(printed).toContain(`${conclusionPrefix("plan")}passed`);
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
      "plan check",
    );
    expect(code).toBe(1);
    const printed = out.join("");
    expect(printed).toContain(BLOCK_TITLE);
    expect(printed).not.toContain(WARN_TITLE);
    // The finding row is the ONE author's bytes, and the anchor is the command's own face.
    expect(printed).toContain(JudgingLine.of(finding));
    expect(printed).not.toContain("CDD_BLOCKED");
    expect(printed).toContain(`${conclusionPrefix("plan")}failed`);
  });

  it("states every exempted row as a yield, and never as a pass", () => {
    // The one document fact that yields today is a plan without topological layers, and the
    // row it exempts is the layer rule.
    const rows = [rowOf(LAYER_RULE)];
    const { cli, out } = surfaceOf(rows);
    const code = cli.report(
      { kind: "check", value: judged({ docKey: "plan", layersAvailable: false }) },
      "plan check",
    );
    expect(code).toBe(0);
    expect(out.join("")).toContain(
      `${LAYER_RULE}: ${translate("surface.checked.skipped.no-plan-layers")}`,
    );
    // The same judgment the gate reads, over the same document fact.
    expect(skipReasonOf(rows[0] as RuleDeclaration, { layersAvailable: false })).toBe(
      "no-plan-layers",
    );
    // The neighbour: with layers available the row judges, so it leaves no yield line at all.
    const open = surfaceOf(rows);
    expect(
      open.cli.report(
        { kind: "check", value: judged({ docKey: "plan", layersAvailable: true }) },
        "plan check",
      ),
    ).toBe(0);
    expect(open.out.join("")).not.toContain(translate("surface.checked.skipped.no-plan-layers"));
    expect(skipReasonOf(rows[0] as RuleDeclaration, { layersAvailable: true })).toBeNull();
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
      "plan check",
    );
    expect(code).toBe(1);
    expect(out.join("")).toContain(issue);
    expect(out.join("")).toContain(`${conclusionPrefix("plan")}failed`);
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
  decisions: "docs/kairos/decisions" as RepoPath,
  specs: "docs/kairos/specs" as RepoPath,
  plans: "docs/kairos/plans" as RepoPath,
};

/** The fixture's identity index — one row per document these fixtures declare. The chain and
 *  closure reads answer from this set, so the fixtures carry the identity pair their slugs name
 *  (`cross-doc-chain`) without a repository scan. */
const CLEAN_INDEX: readonly IndexedDocument[] = [
  { rel: SPEC_PATH as RepoPath, slug: "2026-01-15-fixture-design", docType: "spec" },
  { rel: PLAN_PATH as RepoPath, slug: "2026-01-15-fixture-design", docType: "plan" },
  { rel: SINGLE_PATH as RepoPath, slug: "2026-01-15-fixture-single", docType: "spec" },
  { rel: DECISION_PATH as RepoPath, slug: "d1-fixture-decision", docType: "decision" },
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
  readonly type: "spec" | "plan";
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
  const reading = await check(root, [fixture.type, "check", fixture.path]);
  const verdict = await gateAt(root, documentsOver(fixture.files)).vet(contextOf(fixture));
  return { reading, lines: linesOf(reading), verdict };
};

/** The fixture whose findings are blocking: the spec with none of its declared sections. */
const BLOCK_FIXTURE: JudgedFixture = {
  type: "spec",
  path: SPEC_PATH,
  files: withFile(CLEAN_FILES, SPEC_PATH, "---\ntitle: Broken\ndoc-type: spec\n---\n\n## Else\n"),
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

/** The gate's document face over one dictated finding set — the arm the shipped table cannot
 *  express: no declared row is tiered `warn` today, so a warn-only fixture is an INJECTED tier
 *  (the same injection `judging.test.ts` uses for its tier arm). */
const gateDocsOf = (findings: readonly Finding[]): DocJudgment => ({
  judge: () => findings,
  judgeLedger: () => [],
  ruleRows: () => [],
});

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
    const code = cli.report({ kind: "check", value: judged({ findings: [warn] }) }, "plan check");
    const verdict = await gateAt(fixtureRepo(CLEAN_FILES), gateDocsOf([warn])).vet(
      contextOf({ type: "spec", path: SPEC_PATH, files: CLEAN_FILES }),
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
});

// ---------------------------------------------------------------------------
// the decision freeze face and the relation readings
// ---------------------------------------------------------------------------

describe("the decision freeze face", () => {
  const ledgerPath = (root: string): string => path.join(root, ".kairos/decisions.json");

  it("reads an unlanded decision, lands it, and names a changed digest", async () => {
    const root = fixtureRepo(withFile(CLEAN_FILES, LANDING_PATH, LANDING_DECISION));
    const unlanded = await check(root, ["spec", "check", LANDING_PATH]);
    expect(unlanded.code).toBe(0);
    expect(unlanded.stdout).toContain(
      translate("surface.check.reading.decisionNotLanded", { slug: "d2-landing" }),
    );
    expect(unlanded.stdout).toContain(
      translate("surface.check.reading.decisionCurrent", { slug: "d2-landing" }),
    );
    expect(fs.existsSync(ledgerPath(root))).toBe(false);

    const landed = await check(root, ["decision", "land", LANDING_PATH]);
    expect(landed.code).toBe(0);
    const rows = JSON.parse(fs.readFileSync(ledgerPath(root), "utf8")) as Record<string, string>;
    expect(Object.keys(rows)).toContain("d2-landing");
    const rawLedger = fs.readFileSync(ledgerPath(root), "utf8");

    const landedCheck = await check(root, ["spec", "check", LANDING_PATH]);
    expect(landedCheck.code).toBe(0);
    expect(landedCheck.stdout).not.toContain(
      translate("surface.check.reading.decisionNotLanded", { slug: "d2-landing" }),
    );

    const repeat = await check(root, ["decision", "land", LANDING_PATH]);
    expect(repeat.code).toBe(0);
    expect(fs.readFileSync(ledgerPath(root), "utf8")).toBe(rawLedger);

    fs.writeFileSync(
      path.join(root, LANDING_PATH),
      LANDING_DECISION.replace("Prose.", "Changed after landing."),
      "utf8",
    );
    const changed = await check(root, ["spec", "check", LANDING_PATH]);
    expect(changed.code).toBe(1);
    expect(changed.stdout).toContain("decision-freeze@slug");
    const conflict = await check(root, ["decision", "land", LANDING_PATH]);
    expect(conflict.code).toBe(1);
    expect(conflict.stderr).toContain(
      translate("surface.decision.conflict", {
        slug: "d2-landing",
        recorded: rows["d2-landing"],
        current: "",
      }).split(", current")[0],
    );
    expect(fs.readFileSync(ledgerPath(root), "utf8")).toBe(rawLedger);
  });

  it("refuses to land a decision that fails its contract and records nothing", async () => {
    const broken = LANDING_DECISION.replace("## Consequences\n\nProse.", "");
    const root = fixtureRepo(withFile(CLEAN_FILES, LANDING_PATH, broken));
    const reading = await check(root, ["decision", "land", LANDING_PATH]);
    expect(reading.code).toBe(1);
    expect(reading.stderr).toContain(
      translate("surface.decision.docContract", { target: LANDING_PATH }),
    );
    expect(fs.existsSync(ledgerPath(root))).toBe(false);
  });

  describe("the decision board face — the five freeze states", () => {
    const boardOf = async (root: string, target = LANDING_PATH): Promise<Reading> =>
      check(root, ["decision", "board", target]);
    const notLanded = (slug: string): string =>
      translate("surface.check.reading.decisionNotLanded", { slug });
    const current = (slug: string): string =>
      translate("surface.check.reading.decisionCurrent", { slug });
    const superseded = (slug: string, by: string): string =>
      translate("surface.check.reading.decisionSupersededBy", { slug, by });

    it("prints the slug and both readings for a decision with no ledger row, and no round rows", async () => {
      const root = fixtureRepo(withFile(CLEAN_FILES, LANDING_PATH, LANDING_DECISION));
      const reading = await boardOf(root);
      expect(reading.code).toBe(0);
      expect(reading.stderr).toBe("");
      expect(reading.stdout.split("\n").filter((line) => line !== "")).toEqual([
        "slug: d2-landing",
        notLanded("d2-landing"),
        current("d2-landing"),
      ]);
    });

    it("prints the declared supersedes and related relations beside the readings", async () => {
      const root = fixtureRepo({
        ...CLEAN_FILES,
        [DECISION_PATH]: decisionOf(
          "d1-fixture-decision",
          "supersedes: [d0-previous]\nrelated: [d9]",
        ),
      });
      const reading = await boardOf(root, DECISION_PATH);
      expect(reading.code).toBe(0);
      expect(reading.stdout.split("\n").filter((line) => line !== "")).toEqual([
        "slug: d1-fixture-decision",
        notLanded("d1-fixture-decision"),
        current("d1-fixture-decision"),
        translate("surface.check.reading.relatedDangling", {
          slug: "d1-fixture-decision",
          target: "d9",
        }),
        "supersedes: d0-previous",
        "related: d9",
      ]);
    });

    it("prints only the currency reading for a landed, unchanged decision with no landed superseder", async () => {
      const root = fixtureRepo(withFile(CLEAN_FILES, LANDING_PATH, LANDING_DECISION));
      expect((await check(root, ["decision", "land", LANDING_PATH])).code).toBe(0);
      const reading = await boardOf(root);
      expect(reading.code).toBe(0);
      expect(reading.stdout).toContain(current("d2-landing"));
      expect(reading.stdout).not.toContain(notLanded("d2-landing"));
      expect(reading.stdout).not.toContain("decision-freeze@");
    });

    it("prints the superseded currency reading once a landed superseder names the decision", async () => {
      const root = fixtureRepo({
        ...CLEAN_FILES,
        [SECOND_DECISION_PATH]: decisionOf("d0-previous", "supersedes: [d1-fixture-decision]"),
      });
      expect((await check(root, ["decision", "land", SECOND_DECISION_PATH])).code).toBe(0);
      expect((await check(root, ["decision", "land", DECISION_PATH])).code).toBe(0);
      const reading = await boardOf(root, DECISION_PATH);
      expect(reading.code).toBe(0);
      expect(reading.stdout).toContain(superseded("d1-fixture-decision", "d0-previous"));
      expect(reading.stdout).not.toContain(current("d1-fixture-decision"));
    });

    it("keeps the current reading while the superseder is declared but not landed", async () => {
      const root = fixtureRepo({
        ...CLEAN_FILES,
        [SECOND_DECISION_PATH]: decisionOf("d0-previous", "supersedes: [d1-fixture-decision]"),
      });
      const reading = await boardOf(root, DECISION_PATH);
      expect(reading.code).toBe(0);
      expect(reading.stdout).toContain(current("d1-fixture-decision"));
      expect(reading.stdout).not.toContain(superseded("d1-fixture-decision", "d0-previous"));
    });

    it("prints the freeze finding beside the currency reading when the landed bytes changed", async () => {
      const root = fixtureRepo(withFile(CLEAN_FILES, LANDING_PATH, LANDING_DECISION));
      expect((await check(root, ["decision", "land", LANDING_PATH])).code).toBe(0);
      fs.writeFileSync(
        path.join(root, LANDING_PATH),
        LANDING_DECISION.replace("Prose.", "Changed after landing."),
        "utf8",
      );
      const reading = await boardOf(root);
      expect(reading.code).toBe(0);
      expect(reading.stdout).toContain("decision-freeze@slug");
      expect(reading.stdout).toContain(current("d2-landing"));
    });

    it("prints the unreadable-ledger finding beside the currency reading, and judges no contract", async () => {
      const root = fixtureRepo(withFile(CLEAN_FILES, LANDING_PATH, LANDING_DECISION));
      expect((await check(root, ["decision", "land", LANDING_PATH])).code).toBe(0);
      fs.writeFileSync(ledgerPath(root), "{not json", "utf8");
      const broken = boardOf(root);
      const unreadable = await broken;
      expect(unreadable.stdout).toContain("decision-freeze@slug");
      expect(unreadable.stdout).toContain(current("d2-landing"));

      // A decision whose own contract fails still answers its freeze face: the board walks no
      // rule row, and a missing section is not a board refusal.
      const contractless = LANDING_DECISION.replace("## Consequences\n\nProse.", "");
      const contract = await boardOf(
        fixtureRepo(withFile(CLEAN_FILES, LANDING_PATH, contractless)),
      );
      expect(contract.code).toBe(0);
      expect(contract.stdout).toContain("slug: d2-landing");
      expect(contract.stdout).not.toContain("presence@");
    });

    it("refuses a target that does not declare doc-type: decision", async () => {
      const root = fixtureRepo(CLEAN_FILES);
      for (const target of [SPEC_PATH, PLAN_PATH]) {
        const reading = await boardOf(root, target);
        expect(reading.code, target).toBe(2);
        expect(reading.stdout, target).toBe("");
        expect(reading.stderr, target).toContain(
          translate("surface.decision.boardNotDecision", { target }),
        );
      }
    });
  });
});

describe("the decision relation and driven-by judgments", () => {
  const withoutDrivenBy = SPEC.replace("driven-by: [d1-fixture-decision]\n", "");
  const withDrivenBy = (value: string): string =>
    SPEC.replace("driven-by: [d1-fixture-decision]", `driven-by: ${value}`);

  it("reports a dangling supersedes and a supersedes cycle", async () => {
    const dangling = decisionOf("d1-fixture-decision", "supersedes: [d9]");
    const danglingReading = await check(
      fixtureRepo(withFile(CLEAN_FILES, DECISION_PATH, dangling)),
      ["spec", "check", DECISION_PATH],
    );
    expect(danglingReading.code).toBe(1);
    expect(danglingReading.stdout).toContain("decision-relations@supersedes");

    const first = decisionOf("d1-fixture-decision", "supersedes: [d0-previous]");
    const second = decisionOf("d0-previous", "supersedes: [d1-fixture-decision]");
    const cyclicFiles = {
      ...withFile(CLEAN_FILES, DECISION_PATH, first),
      [SECOND_DECISION_PATH]: second,
    };
    const cyclic = await check(fixtureRepo(cyclicFiles), ["spec", "check", DECISION_PATH]);
    expect(cyclic.code).toBe(1);
    expect(cyclic.stdout).toContain("decision-relations@supersedes");
    expect(cyclic.stdout).toContain("cycle");
  });

  it("refuses a third relation word and admits declared keys with a related reading", async () => {
    const third = decisionOf("d1-fixture-decision", "extends: d2");
    const thirdReading = await check(fixtureRepo(withFile(CLEAN_FILES, DECISION_PATH, third)), [
      "spec",
      "check",
      DECISION_PATH,
    ]);
    expect(thirdReading.code).toBe(1);
    expect(thirdReading.stdout).toContain("decision-head-keys@extends");

    const declared = decisionOf("d1-fixture-decision", "supersedes: []\nrelated: [d9]");
    const declaredReading = await check(
      fixtureRepo(withFile(CLEAN_FILES, DECISION_PATH, declared)),
      ["spec", "check", DECISION_PATH],
    );
    expect(declaredReading.code).toBe(0);
    expect(declaredReading.stdout).toContain(
      translate("surface.check.reading.relatedDangling", {
        slug: "d1-fixture-decision",
        target: "d9",
      }),
    );
  });

  it("counts only a landed superseder in the currency readings", async () => {
    const root = fixtureRepo({
      ...CLEAN_FILES,
      [SECOND_DECISION_PATH]: decisionOf("d0-previous", "supersedes: [d1-fixture-decision]"),
    });
    const unlandedDecision = await check(root, ["spec", "check", DECISION_PATH]);
    expect(unlandedDecision.code).toBe(0);
    expect(unlandedDecision.stdout).toContain(
      translate("surface.check.reading.decisionCurrent", { slug: "d1-fixture-decision" }),
    );
    const unlandedSpec = await check(root, ["spec", "check", SPEC_PATH]);
    expect(unlandedSpec.code).toBe(0);
    expect(unlandedSpec.stdout).not.toContain(
      translate("surface.check.reading.drivenByNotCurrent", {
        slug: "d1-fixture-decision",
        by: "d0-previous",
      }),
    );

    const landed = await check(root, ["decision", "land", SECOND_DECISION_PATH]);
    expect(landed.code).toBe(0);
    const landedDecision = await check(root, ["spec", "check", DECISION_PATH]);
    expect(landedDecision.stdout).toContain(
      translate("surface.check.reading.decisionSupersededBy", {
        slug: "d1-fixture-decision",
        by: "d0-previous",
      }),
    );
    const landedSpec = await check(root, ["spec", "check", SPEC_PATH]);
    expect(landedSpec.stdout).toContain(
      translate("surface.check.reading.drivenByNotCurrent", {
        slug: "d1-fixture-decision",
        by: "d0-previous",
      }),
    );
  });

  it("reports missing and dangling driven-by, and reads a superseded driven-by as not current", async () => {
    const missing = await check(fixtureRepo(withFile(CLEAN_FILES, SPEC_PATH, withoutDrivenBy)), [
      "spec",
      "check",
      SPEC_PATH,
    ]);
    expect(missing.code).toBe(1);
    expect(missing.stdout).toContain("presence@driven-by");

    const dangling = await check(
      fixtureRepo(withFile(CLEAN_FILES, SPEC_PATH, withDrivenBy("[d9]"))),
      ["spec", "check", SPEC_PATH],
    );
    expect(dangling.code).toBe(1);
    expect(dangling.stdout).toContain("driven-by-refs@driven-by");

    const supersedingRoot = fixtureRepo({
      ...CLEAN_FILES,
      [SECOND_DECISION_PATH]: decisionOf("d0-previous", "supersedes: [d1-fixture-decision]"),
    });
    const landed = await check(supersedingRoot, ["decision", "land", SECOND_DECISION_PATH]);
    expect(landed.code).toBe(0);
    const superseded = await check(supersedingRoot, ["spec", "check", SPEC_PATH]);
    expect(superseded.code).toBe(0);
    expect(superseded.stdout).toContain(
      translate("surface.check.reading.drivenByNotCurrent", {
        slug: "d1-fixture-decision",
        by: "d0-previous",
      }),
    );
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
    const reading = await check(root, ["plan", "check", PLAN_PATH]);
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
    const reading = await check(fixtureRepo(CLEAN_FILES), ["spec", "check", "--help"], {
      ...process.env,
      CDD_LOCALE: "zh-CN",
    });
    expect(reading.code).toBe(0);
    const flat = `${reading.stdout}${reading.stderr}`.replace(/\s+/g, " ").trim();
    expect(flat).toContain(zh("cli.command.check.description"));
    expect(flat).toContain(zh("cli.help.pathArgument"));
    expect(flat).toContain(zh("cli.help.examplesHeading"));
    expect(flat).toContain(zh("cli.command.spec.check.example"));
    expect(zh("cli.command.check.description")).not.toBe(
      translate("cli.command.check.description"),
    );
  });

  it("renders a check usage refusal from the zh-CN surface catalog", async () => {
    const missing = "docs/kairos/specs/absent.md";
    const reading = await check(fixtureRepo(CLEAN_FILES), ["spec", "check", missing], {
      ...process.env,
      CDD_LOCALE: "zh-CN",
    });
    expect(reading.code).toBe(2);
    expect(reading.stderr).toBe(
      `${zh("surface.check.usage.unreadableTarget", { target: missing })}\n`,
    );
    expect(reading.stderr).not.toBe(
      `${translate("surface.check.usage.unreadableTarget", { target: missing })}\n`,
    );
  });
});
