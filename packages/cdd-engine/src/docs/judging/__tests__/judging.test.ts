// packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts
// The judging engine's pins: the rule table resolves one-to-one onto its strategy family, every
// rule answers a paired fixture (one violation reported, one compliant neighbour silent), the
// coordinator composes and stamps in order, the locator engine covers its walks, the reference
// lint never enters a verdict, the path grammar answers its arms, the plan-block extraction
// answers `null` where the block grammar breaks, the list-shape domain reads the declared list
// keys, and the downgrade note composes in exactly one place.
//
// Everything here is measured against the ENGINE and a fixture this file owns — never against
// this repository's own documents (they are the material the engine consumes in a real run).

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { RepoPath } from "../../../env/paths/root.ts";
import { strictTranslateOf } from "../../__tests__/strict-translator.ts";
import { FrontMatterError } from "../../grammar/frontmatter.ts";
import { Lineage } from "../../grammar/lineage.ts";
import { MarkdownTree } from "../../grammar/markdown-tree.ts";
import { TaskBlocks } from "../../grammar/task-blocks.ts";
import { DocParser, docTypeParsers } from "../../identity/doc-parse.ts";
import {
  declaredRegistries,
  PLACEHOLDER_FORMS,
  type PlaceholderFormRow,
} from "../../identity/registry.ts";
import type { DocType, ElementRegistry } from "../../identity/types.ts";
import { Documents, type Translate } from "../../index.ts";
import type { DocumentWorld, IndexedDocument } from "../closure.ts";
import { displayReason, REGRADE_MARK, REGRADE_NOTE_SEPARATOR, regradeNote } from "../criteria.ts";
import type { FindingDraft, InjectedGraphIssue, JudgeContext, LedgerFacts } from "../invariants.ts";
import {
  CrossDocChainInvariant,
  DomainInvariant,
  type FileDeclaration,
  FileDeclarations,
  Invariant,
  PresenceInvariant,
  SingleCreateInvariant,
} from "../invariants.ts";
import { Judge, type JudgeInput } from "../judge.ts";
import { skipReasonOf } from "../reading.ts";
import {
  type DocRuleDeclaration,
  RULE_REGISTRY,
  type RuleDeclaration,
  type RuleSeat,
} from "../rules.ts";
import { SelectorEngine } from "../selectors.ts";
import { PathShape } from "../shape-rules.ts";
import { TaskGraph } from "../task-graph.ts";

// ---------------------------------------------------------------------------
// fixtures — the three clean documents and the world they live in
// ---------------------------------------------------------------------------

/** The repo-relative coordinate a fixture is judged under. */
const rel = (written: string): RepoPath => written as RepoPath;

/** The strict translator fixtures — a catalog lookup whose missing key throws instead of
 *  falling back to the key name. `en` pins today's bytes; `zh-CN` proves every judgment face
 *  resolves through the injected port. */
const enTranslate = strictTranslateOf("en");
const zhTranslate = strictTranslateOf("zh-CN");

const SPEC_PATH = rel("docs/kairos/specs/spec.md");
const PLAN_PATH = rel("docs/kairos/plans/plan.md");
const DECISION_PATH = rel("docs/kairos/decisions/d1-fixture-decision.md");

/** The change-history table every clean fixture that carries one shares — one row, the
 *  declared column set. */
const HISTORY = [
  "## Change history",
  "",
  "| Version | date | summary | author |",
  "| --- | --- | --- | --- |",
  "| v0.1 | 2026-01-15 | first | author |",
];

/** A clean spec: the prose sections, the constraint bullet and the change register. */
const SPEC = [
  "---",
  "title: Fixture spec",
  "doc-type: spec",
  "version: v0.1",
  "date: 2026-01-15",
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

/** One task block with all seven reserved fields. */
const taskOf = (id: number, dependsOn: string, produces = "none", files = "- Create `a.ts`") => [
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
  produces,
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

/** A clean plan: the constraint bullet, one task block and the change history. */
const PLAN = [
  "---",
  "title: Fixture plan",
  "doc-type: plan",
  "version: v0.1",
  "date: 2026-01-15",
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

/** A clean decision: the head and the four required sections, in order. */
const DECISION = [
  "---",
  "title: Fixture decision",
  "doc-type: decision",
  "date: 2026-01-15",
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

/** The three clean documents, by doc type. */
const CLEAN: Readonly<Record<DocType, string>> = {
  spec: SPEC,
  plan: PLAN,
  decision: DECISION,
};

/** The three clean documents' coordinates, by doc type. */
const CLEAN_PATH: Readonly<Record<DocType, RepoPath>> = {
  spec: SPEC_PATH,
  plan: PLAN_PATH,
  decision: DECISION_PATH,
};

/** The world the clean fixtures live in: the three clean documents alone. */
const CLEAN_FILES: ReadonlyMap<string, string> = new Map([
  [SPEC_PATH, SPEC],
  [PLAN_PATH, PLAN],
  [DECISION_PATH, DECISION],
]);

/** The three doc roots the fixtures live under. */
const ROOTS = {
  decisions: rel("docs/kairos/decisions"),
  specs: rel("docs/kairos/specs"),
  plans: rel("docs/kairos/plans"),
};

/** The clean identity index: the spec and the plan sharing one slug, and the decision. */
const CLEAN_INDEX: readonly IndexedDocument[] = [
  { rel: SPEC_PATH, slug: "2026-01-15-fixture-design", docType: "spec" },
  { rel: PLAN_PATH, slug: "2026-01-15-fixture-design", docType: "plan" },
  { rel: DECISION_PATH, slug: "d1-fixture-decision", docType: "decision" },
];

/** One world over a file map — the read, existence, listing, index and scan-completeness faces
 *  a judgment asks. `complete` is the scan's own fact: false means the scan discarded a
 *  candidate, so its silence about an identity is not the disk's. */
const worldOf = (
  files: ReadonlyMap<string, string> = CLEAN_FILES,
  documents: readonly IndexedDocument[] = CLEAN_INDEX,
  complete = true,
): DocumentWorld => ({
  documents: () => documents,
  read: (target) => files.get(target) ?? null,
  exists: (target) => files.has(target),
  list: (directory) =>
    [...files.keys()]
      .filter((file) => file.startsWith(`${directory}/`))
      .map((file) => file.slice(directory.length + 1)),
  roots: () => ROOTS,
  complete: () => complete,
});

/** A judgment over a doctored world and an injected rule table — the coordinator's own seam. */
const judgeOver = (opts: {
  registry?: readonly RuleDeclaration[];
  files?: ReadonlyMap<string, string>;
  documents?: readonly IndexedDocument[];
  complete?: boolean;
  translate?: Translate;
}): Judge =>
  new Judge({
    ...(opts.registry === undefined ? {} : { registry: opts.registry }),
    world: worldOf(opts.files, opts.documents, opts.complete ?? true),
    translate: opts.translate ?? enTranslate,
  });

/** The slice entry over a reader that reads nothing and the fixture world — the face pair
 *  (`judge` then `lintOf`) a dispatch-door gate calls on one document. */
const documentsOver = (): Documents =>
  new Documents({
    readText: (target) => ({ kind: "read-failure", target }),
    today: "2026-01-15",
    textWriter: (target) => ({ kind: "written", target }),
    world: worldOf(),
    translate: enTranslate,
  });

/** The ONE row of a rule id — the single-rule registry a paired fixture judges through. */
const rowOf = (id: string): DocRuleDeclaration => {
  const row = RULE_REGISTRY.find((candidate) => candidate.id === id);
  if (row === undefined || row.scope !== "doc") {
    throw new Error(`the fixture names an unknown doc rule: ${id}`);
  }
  return row;
};

/** A judgment input over a clean or doctored document. */
const inputOf = (
  docKey: DocType,
  content: string,
  extra: {
    taskLayers?: readonly (readonly number[])[];
    graphIssues?: readonly InjectedGraphIssue[];
  } = {},
): JudgeInput => ({ docKey, path: CLEAN_PATH[docKey], content, ...extra });

/** The kinds an injected rule table reports over one input — the coordinator's plan face. */
const kindsOf = (judge: Judge, input: JudgeInput): readonly string[] =>
  judge.judge(input).map((finding) => finding.kind);

/** A clean document with a compliant construct swapped for a violating one — the paired fixture
 *  shape: the SAME position, one arm green and one arm red. */
const doctored = (base: string, swaps: readonly (readonly [string, string])[]): string =>
  swaps.reduce((text, [from, to]) => {
    if (!text.includes(from))
      throw new Error(`the fixture cannot swap a missing fragment: ${from}`);
    return text.replace(from, to);
  }, base);

// ---------------------------------------------------------------------------
// the rule table ↔ the strategy family
// ---------------------------------------------------------------------------

describe("the rule table and the strategy family it points at", () => {
  /** The ids whose factory does not yield a strategy of the same name — the ONE alignment
   *  test, so a renamed class fails here and NAMES the rule id it broke. */
  const misaligned = (registry: readonly RuleDeclaration[]): readonly string[] =>
    registry
      .filter((row) => row.create().name !== row.id)
      .map((row) => `${row.id} → ${row.create().name}`);

  it("resolves every row to a strategy whose name IS the row id", () => {
    expect(misaligned(RULE_REGISTRY)).toEqual([]);
  });

  it("is red when a row's class is renamed — the pin names the rule id", () => {
    const rows = RULE_REGISTRY.map((row) =>
      row.id === "presence" ? { ...row, id: "presence-renamed" } : row,
    );
    expect(misaligned(rows)).toEqual(["presence-renamed → presence"]);
  });

  it("keeps the family's size a function of the table, never a second roster", () => {
    const ids = new Set(RULE_REGISTRY.map((row) => row.id));
    const names = new Set(RULE_REGISTRY.map((row) => row.create().name));
    expect([...names].sort()).toEqual([...ids].sort());
  });

  it("declares a seat on every row, and only the closed seat vocabulary", () => {
    const seats: ReadonlySet<string> = new Set<RuleSeat>(["dispatch", "close", "ledger"]);
    for (const row of RULE_REGISTRY) {
      expect(row.seat.length).toBeGreaterThan(0);
      for (const seat of row.seat) expect(seats.has(seat)).toBe(true);
    }
  });

  it("fills every doc type's policy set from the table's own filter", () => {
    const policy = Judge.policy(RULE_REGISTRY);
    for (const docType of Object.keys(policy) as DocType[]) {
      expect(policy[docType].length).toBeGreaterThan(0);
      for (const binding of policy[docType]) {
        expect(binding.strategy.name).toBe(binding.declaration.id);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// the paired fixtures — one violation reported, one neighbour silent
// ---------------------------------------------------------------------------

/** One rule's paired fixture: a document that violates it, and the clean neighbour the same
 *  position carries when it conforms. */
interface RuleCase {
  /** The doc type the fixture is judged as. */
  readonly docKey: DocType;
  /** The violating document. */
  readonly violation: string;
  /** The compliant document (absent → the clean fixture for the doc type). */
  readonly silence?: string;
  /** The graph facts a rule needs injected. */
  readonly taskLayers?: readonly (readonly number[])[];
  /** The edge-validation issues a rule needs injected. */
  readonly graphIssues?: readonly InjectedGraphIssue[];
  /** The ledger facts a ledger-scope rule judges. */
  readonly ledger?: LedgerFacts;
  /** The world the fixture reads (absent → the clean world). */
  readonly files?: ReadonlyMap<string, string>;
}

/** The one injected cycle issue — the graph's rendered line travels WITH the fact. */
const CYCLE_ISSUE: InjectedGraphIssue = {
  kind: "cycle",
  task: 1,
  message: "a directed dependency cycle closes over task 1",
  fix: "break the cycle",
  detail: "cycle@T1: a directed dependency cycle closes over task 1",
};

/** The default ledger bundle — no open wave, no recorded task. */
const NO_LEDGER: LedgerFacts = {
  planTasks: [1],
  recordedTasks: [],
  closedWaves: [],
  openWaves: [],
  snapshots: [],
  layers: [[1]],
};

/** Four independent tasks — the wide-wave fixture (no task depends on another). */
const FOUR_TASKS = [
  "---",
  "title: Wide plan",
  "doc-type: plan",
  "version: v0.1",
  "date: 2026-01-15",
  "slug: 2026-01-15-fixture-design",
  "---",
  "",
  "## Constraints",
  "",
  "- one rule",
  "",
  ...[1, 2, 3, 4].flatMap((id) => [...taskOf(id, "none", "none", `- Create \`f${id}.ts\``), ""]),
  ...HISTORY,
].join("\n");

/** A plan whose single task block carries no keyed section — the hollow shell. */
const HOLLOW_TASK_PLAN = [
  "---",
  "title: Hollow plan",
  "doc-type: plan",
  "version: v0.1",
  "date: 2026-01-15",
  "slug: 2026-01-15-fixture-design",
  "---",
  "",
  "## Constraints",
  "",
  "- one rule",
  "",
  "### Task 1: empty shell",
  "",
  ...HISTORY,
].join("\n");

/** A plan with a version-shaped table parked outside `## Change history`. */
const STRAY_TABLE_PLAN = doctored(PLAN, [
  [
    "## Constraints\n\n- one rule",
    [
      "## Constraints",
      "",
      "- one rule",
      "",
      "| v0.9 | parked |",
      "| --- | --- |",
      "| v1.0 | row |",
    ].join("\n"),
  ],
]);

/** A plan whose single task depends on an undeclared task id. */
const UNKNOWN_EDGE_PLAN = doctored(PLAN, [["#### DependsOn\n\nnone", "#### DependsOn\n\n9"]]);

/** The cases — one per declared rule row, keyed by the row id. */
const RULE_CASES: Readonly<Record<string, RuleCase>> = {
  presence: {
    docKey: "plan",
    violation: doctored(PLAN, [
      ["#### Consumes\n\nnone\n\n", ""],
      ["#### Steps", "#### Steps"],
    ]),
  },
  "change-history-version-unique": {
    docKey: "spec",
    violation: doctored(SPEC, [
      [
        "| v0.1 | 2026-01-15 | first | author |",
        "| v0.1 | 2026-01-15 | first | author |\n| v0.1 | 2026-01-16 | second | author |",
      ],
    ]),
  },
  "change-history-row-shape": {
    docKey: "spec",
    violation: doctored(SPEC, [
      ["| v0.1 | 2026-01-15 | first | author |", "| v0.1 | 2026-01-15 | first |"],
    ]),
  },
  "change-history-header-columns": {
    docKey: "spec",
    violation: doctored(SPEC, [
      ["| Version | date | summary | author |", "| Version | date | detail | author |"],
    ]),
  },
  "change-history-newest-last": {
    docKey: "spec",
    violation: doctored(SPEC, [
      [
        "| v0.1 | 2026-01-15 | first | author |",
        "| v0.1 | 2026-01-15 | first | author |\n| v0.3 | 2026-01-16 | second | author |\n| v0.2 | 2026-01-17 | third | author |",
      ],
    ]),
  },
  "task-id-unique": {
    docKey: "plan",
    violation: doctored(PLAN, [
      ["### Task 1: task 1", "### Task 1: task 1\n\n### Task 1: duplicate task"],
    ]),
  },
  domain: {
    docKey: "plan",
    violation: doctored(PLAN, [["version: v0.1", "version: v1"]]),
  },
  "declared-section": {
    docKey: "spec",
    violation: doctored(SPEC, [["## Design decisions", "## Foo\n\nProse.\n\n## Design decisions"]]),
  },
  crosslink: {
    docKey: "plan",
    violation: UNKNOWN_EDGE_PLAN,
  },
  "section-order": {
    docKey: "spec",
    violation: doctored(SPEC, [
      [
        "## Background & root cause\n\nProse.\n\n## Design decisions",
        "## Design decisions\n\nProse.\n\n## Background & root cause",
      ],
    ]),
  },
  continuity: {
    docKey: "plan",
    violation: doctored(PLAN, [["### Task 1: task 1", "### Task 3: task 3"]]),
  },
  hollow: {
    docKey: "plan",
    violation: HOLLOW_TASK_PLAN,
  },
  "cross-doc-chain": {
    docKey: "plan",
    violation: doctored(PLAN, [
      ["slug: 2026-01-15-fixture-design", "slug: 2026-01-15-orphan-plan"],
    ]),
  },
  "change-history-row-not-in-other-table": {
    docKey: "plan",
    violation: STRAY_TABLE_PLAN,
  },
  "list-marker-not-doubled": {
    docKey: "spec",
    violation: doctored(SPEC, [["- one rule", "- - one rule"]]),
  },
  "wave-width-at-most-three": {
    docKey: "plan",
    violation: FOUR_TASKS,
    taskLayers: [[1, 2, 3, 4]],
  },
  "single-create": {
    docKey: "plan",
    violation: [
      "---",
      "title: Double create",
      "doc-type: plan",
      "version: v0.1",
      "date: 2026-01-15",
      "slug: 2026-01-15-fixture-design",
      "---",
      "",
      "## Constraints",
      "",
      "- one rule",
      "",
      ...taskOf(1, "none"),
      "",
      ...taskOf(2, "1"),
      "",
      ...HISTORY,
    ].join("\n"),
  },
  "dangling-task-ref": {
    docKey: "plan",
    violation: doctored(PLAN, [["#### Consumes\n\nnone", "#### Consumes\n\n- `b.ts`（Task 9）"]]),
  },
  "depends-on-cycle": {
    docKey: "plan",
    violation: PLAN,
    graphIssues: [CYCLE_ISSUE],
  },
  "decision-head-keys": {
    docKey: "decision",
    violation: doctored(DECISION, [
      ["slug: d1-fixture-decision", "slug: d1-fixture-decision\nextends: d2"],
    ]),
  },
  "decision-relations": {
    docKey: "decision",
    violation: doctored(DECISION, [
      ["slug: d1-fixture-decision", "slug: d1-fixture-decision\nsupersedes: [d9]"],
    ]),
  },
  "driven-by-refs": {
    docKey: "spec",
    violation: doctored(SPEC, [["driven-by: [d1-fixture-decision]", "driven-by: [d9]"]]),
  },
  "change-history-date-shape": {
    docKey: "spec",
    violation: doctored(SPEC, [
      ["| v0.1 | 2026-01-15 | first | author |", "| v0.1 | 15/01/2026 | first | author |"],
    ]),
  },
  "closed-wave-fits-depends-on-layers": {
    docKey: "plan",
    violation: PLAN,
    ledger: {
      ...NO_LEDGER,
      openWaves: [[1, 2]],
      layers: [[1], [2]],
      planTasks: [1, 2],
    },
  },
  "planned-tasks-vs-recorded-tasks": {
    docKey: "plan",
    violation: PLAN,
    ledger: { ...NO_LEDGER, planTasks: [1], recordedTasks: [9] },
  },
};

describe("every declared rule's paired fixture", () => {
  it("names a case for every declared row, and no case for an undeclared one", () => {
    expect(Object.keys(RULE_CASES).sort()).toEqual(RULE_REGISTRY.map((row) => row.id).sort());
  });

  for (const row of RULE_REGISTRY) {
    const id = row.id;
    const fixture = RULE_CASES[id] as RuleCase;

    const files = fixture.files;

    it(`${id}: reports its violation`, () => {
      const judge = judgeOver({
        registry: [row],
        ...(files === undefined ? {} : { files }),
      });
      const input = inputOf(fixture.docKey, fixture.violation, {
        ...(fixture.taskLayers === undefined ? {} : { taskLayers: fixture.taskLayers }),
        ...(fixture.graphIssues === undefined ? {} : { graphIssues: fixture.graphIssues }),
      });
      const findings =
        row.scope === "ledger"
          ? judge.judgeLedger(input, fixture.ledger ?? NO_LEDGER)
          : judge.judge(input);
      expect(findings.length).toBeGreaterThan(0);
      for (const finding of findings) expect(finding.kind).toBe(id);
      expect(findings[0]?.severity).toBe(row.severity);
    });

    it(`${id}: is silent on the compliant neighbour`, () => {
      const judge = judgeOver({
        registry: [row],
        ...(files === undefined ? {} : { files }),
      });
      // The silence arm is the clean neighbour: the injected graph facts of the violation arm
      // do not travel with it (they are what made the violation over-wide).
      const input = inputOf(fixture.docKey, fixture.silence ?? CLEAN[fixture.docKey]);
      const findings =
        row.scope === "ledger" ? judge.judgeLedger(input, NO_LEDGER) : judge.judge(input);
      expect(findings).toEqual([]);
    });
  }
});

// ---------------------------------------------------------------------------
// the placeholder exemption — the declared forms, and the faces that read them
// ---------------------------------------------------------------------------

/** The declared placeholder rows minus one named form — the doctored declaration an arm hands a
 *  strategy, so the exemption is judged by TAKING A ROW AWAY rather than by a pattern that
 *  happens to still match. */
const formsWithout = (form: string): readonly PlaceholderFormRow[] =>
  PLACEHOLDER_FORMS.filter((row) => row.form !== form);

/** The findings ONE strategy instance reports over one document — the direct seam a doctored
 *  declaration needs: the coordinator composes its strategies from the rule table's factories,
 *  which hand every strategy the declared row set. */
const findingsOf = (
  strategy: Invariant,
  docKey: DocType,
  content: string,
): readonly FindingDraft[] => strategy.evaluate(judgeOver({}).contextOf(inputOf(docKey, content)));

describe("the placeholder exemption reads the declared forms", () => {
  it("reads the fill-slot row on a list key's items", () => {
    const fill = doctored(SPEC, [
      ["driven-by: [d1-fixture-decision]", 'driven-by: ":::fill driven-by"'],
    ]);
    expect(findingsOf(new DomainInvariant(), "spec", fill)).toEqual([]);
    expect(
      findingsOf(new DomainInvariant(formsWithout("fill-slot")), "spec", fill).map(
        (finding) => finding.kind,
      ),
    ).toEqual(["domain"]);
  });

  it("exempts a content slot and reports a scaffold slot for the same form", () => {
    const contentSlot = doctored(SPEC, [["slug: 2026-01-15-fixture-design", "slug: Pending"]]);
    expect(findingsOf(new DomainInvariant(), "spec", contentSlot)).toEqual([]);
    const scaffoldSlot = doctored(SPEC, [["date: 2026-01-15", "date: Pending"]]);
    expect(
      findingsOf(new DomainInvariant(), "spec", scaffoldSlot).map((finding) => finding.field),
    ).toEqual(["date"]);
  });

  it("stays exempt on an empty front-matter slot and on the empty slug value", () => {
    const empty = doctored(SPEC, [["title: Fixture spec", 'title: ""']]);
    expect(findingsOf(new DomainInvariant(), "spec", empty)).toEqual([]);
    // Absence is not a word: the exemption answers with NO declared row at all.
    expect(findingsOf(new DomainInvariant([]), "spec", empty)).toEqual([]);
    const emptySlug = doctored(PLAN, [["slug: 2026-01-15-fixture-design", 'slug: ""']]);
    expect(findingsOf(new DomainInvariant(), "plan", emptySlug)).toEqual([]);
    expect(findingsOf(new CrossDocChainInvariant(), "plan", emptySlug)).toEqual([]);
  });
});

describe("the list shape a declared list key carries", () => {
  const fieldsFor = (docKey: DocType, content: string): readonly string[] =>
    findingsOf(new DomainInvariant(), docKey, content).map((finding) => finding.field);

  it("judges each list item against the declared slug domain", () => {
    expect(
      fieldsFor(
        "spec",
        doctored(SPEC, [["driven-by: [d1-fixture-decision]", "driven-by: [d1, 'not a slug']"]]),
      ),
    ).toEqual(["driven-by"]);
    expect(
      fieldsFor("spec", doctored(SPEC, [["driven-by: [d1-fixture-decision]", "driven-by: d1"]])),
    ).toEqual([]);
    // An empty list is a conforming list shape; its absence is presence's finding.
    expect(
      fieldsFor("spec", doctored(SPEC, [["driven-by: [d1-fixture-decision]", "driven-by: []"]])),
    ).toEqual([]);
  });

  it("names a head value that is neither a string nor a string sequence", () => {
    for (const replacement of ["driven-by:\n  owner: d1", "driven-by: 7", "driven-by: [d1, 4]"]) {
      const broken = doctored(SPEC, [["driven-by: [d1-fixture-decision]", replacement]]);
      expect(fieldsFor("spec", broken), replacement).toEqual(["driven-by"]);
    }
  });

  it("reads a decision's relation lists against the same declared shape", () => {
    const withRelations = doctored(DECISION, [
      ["slug: d1-fixture-decision", "slug: d1-fixture-decision\nsupersedes: [d0]\nrelated: d2"],
    ]);
    expect(findingsOf(new DomainInvariant(), "decision", withRelations)).toEqual([]);
    const badRelation = doctored(DECISION, [
      ["slug: d1-fixture-decision", "slug: d1-fixture-decision\nsupersedes: [d0, 'bad slug']"],
    ]);
    expect(
      findingsOf(new DomainInvariant(), "decision", badRelation).map((finding) => finding.field),
    ).toEqual(["supersedes"]);
  });
});

describe("a required list key reads its absence as missing", () => {
  const fieldsFor = (content: string): readonly string[] =>
    judgeOver({ registry: [rowOf("presence")] })
      .judge(inputOf("spec", content))
      .map((finding) => finding.field);

  it("reports a required list key that is absent or empty", () => {
    expect(fieldsFor(doctored(SPEC, [["driven-by: [d1-fixture-decision]\n", ""]]))).toContain(
      "driven-by",
    );
    expect(
      fieldsFor(doctored(SPEC, [["driven-by: [d1-fixture-decision]", "driven-by: []"]])),
    ).toContain("driven-by");
    // A single string answers a one-element list and is present; an invalid shape is the
    // domain face's finding, so presence does not repeat it.
    expect(
      fieldsFor(doctored(SPEC, [["driven-by: [d1-fixture-decision]", "driven-by: d1"]])),
    ).not.toContain("driven-by");
    expect(
      fieldsFor(doctored(SPEC, [["driven-by: [d1-fixture-decision]", "driven-by: 7"]])),
    ).not.toContain("driven-by");
  });
});

// ---------------------------------------------------------------------------
// the DependsOn surface — one reader, and the graph legs that inherit its edges
// ---------------------------------------------------------------------------

describe("the DependsOn surface has one reader — the grammar's", () => {
  /** A plan of three blocks; block 2's `DependsOn` section holds `dependsOn` verbatim (one
   *  value line per blank-line-separated run) and its Objective cites Task 1. Block 1's own
   *  dependency is `firstDependsOn`, so the same builder can close a mutual pair. */
  const planWith = (dependsOn: string, firstDependsOn = "none"): string =>
    [
      "---",
      "title: One reader plan",
      "doc-type: plan",
      "version: v0.1",
      "date: 2026-01-15",
      "slug: 2026-01-15-fixture-design",
      "---",
      "",
      "## Constraints",
      "",
      "- one rule",
      "",
      ...taskOf(1, firstDependsOn),
      "",
      ...taskOf(2, dependsOn, "none", "- Modify `a.ts`").map((line) =>
        line === "the objective of task 2" ? "see Task 1 for the shape" : line,
      ),
      "",
      ...taskOf(3, "none"),
      "",
      ...HISTORY,
    ].join("\n");

  /** The one fixture the four graph outputs are read off: block 2 declares TWO value lines
   *  (`99`, then `1`), `99` is undeclared, and block 1 depends back on block 2. */
  const MULTI_LINE = planWith("99\n\n1", "2");
  /** The same plan with block 2's second value line dropped — the pairing that shows the line
   *  is what declares the edge. */
  const FIRST_LINE_ONLY = planWith("99", "2");

  /** The crosslink findings one plan fixture reports — the one rule, so no other face joins. */
  const crosslinkOf = (content: string): readonly FindingDraft[] =>
    judgeOver({ registry: [rowOf("crosslink")] }).judge(inputOf("plan", content));

  /** The missing-edge observations a plan fixture draws — the lint family this fixture is
   *  read for, never the whole warn set (a numbering advisory is a different reading). */
  const missingEdgeWarns = (content: string): readonly string[] =>
    documentsOver()
      .lintOf(inputOf("plan", content))
      .map((warn) => warn.message)
      .filter((message) => message.includes("suspected missing edge"));

  it("reads both value lines' ids — `TaskBlocks#dependsOnOf`", () => {
    const blocks = TaskBlocks.parse(MULTI_LINE);
    expect(blocks.dependsOn(2)).toEqual([1, 99]);
  });

  it("takes the same two edges — `TaskGraph#depsOf`", () => {
    expect(TaskGraph.parse(MULTI_LINE, enTranslate).depsOf(2)).toEqual([1, 99]);
  });

  it("reads the mutual pair as a cycle — `TaskBlocks#cycles`", () => {
    expect(TaskBlocks.parse(MULTI_LINE).cycles()).toEqual([[1, 2]]);
  });

  it("silences the missing-edge observation the second value line declares", () => {
    // Task 1 is cited by block 2's Objective and declared only by the SECOND value line, so
    // the lint reading the full declared set is the only reason no suspect is left.
    expect(missingEdgeWarns(MULTI_LINE)).toEqual([]);
    const narrowed = missingEdgeWarns(FIRST_LINE_ONLY);
    expect(narrowed.length).toBe(1);
    expect(narrowed[0]).toContain("Task 1");
  });

  it("reports the undeclared id the value line carries — crosslink", () => {
    const findings = crosslinkOf(MULTI_LINE);
    expect(findings.map((finding) => finding.kind)).toEqual(["crosslink"]);
    expect(findings[0]?.field).toBe("Task 2");
    expect(findings[0]?.message).toContain("unregistered task 99");
  });

  it("reads a prose tail as prose and accepts the line", () => {
    // `42` sits inside the parenthetical reason, so it is never a dependency assertion — and
    // `3` IS declared, so the line reports nothing.
    expect(crosslinkOf(planWith("3（理由见 #42）"))).toEqual([]);
  });

  it("reports an undeclared id inside a comma set", () => {
    const findings = crosslinkOf(planWith("3, 42"));
    expect(findings.length).toBe(1);
    expect(findings[0]?.message).toContain("unregistered task 42");
  });

  it("reports an undeclared id on a second value line", () => {
    // The second id line is inside the declared value domain, so no `domain` finding joins:
    // the surface answers it as an edge and crosslink judges that edge.
    const findings = crosslinkOf(planWith("1\n\n99"));
    expect(findings.map((finding) => finding.kind)).toEqual(["crosslink"]);
    expect(findings[0]?.message).toContain("unregistered task 99");
  });

  it("reads an id list spelled with `Task ` heads — the head names the same id", () => {
    // A plan may spell its dependency ids the way the repository's earlier plans do. The head is
    // stripped before the line is split, so a headed list is a value line like any other and the
    // graph legs take the same two edges; an undeclared id behind a head is still undeclared.
    const headed = planWith("Task 1, Task 3");
    expect(TaskBlocks.parse(headed).dependsOn(2)).toEqual([1, 3]);
    expect(TaskGraph.parse(headed, enTranslate).depsOf(2)).toEqual([1, 3]);
    expect(crosslinkOf(headed)).toEqual([]);
    const undeclared = crosslinkOf(planWith("Task 1, Task 42"));
    expect(undeclared.map((finding) => finding.kind)).toEqual(["crosslink"]);
    expect(undeclared[0]?.message).toContain("unregistered task 42");
  });

  it("never turns a wrapped reason's PROSE continuation into an edge — no self-loop on a legal plan", () => {
    // The same declaration, with its reason folded onto a second line that continues as prose.
    // The continuation names the block's own id, so a reader that treats every non-empty line as
    // a value line answers `[1, 2]`, the graph reports `self-loop@T2`, and the gate withholds the
    // whole plan. The wrapped spelling is a layout choice, so the reader answers the declared ids
    // alone — the class is a continuation whose value is not an id list; a continuation line that
    // is nothing but ids is a value line by the declared domain, pinned in the grammar suite.
    const wrapped = planWith("1（理由：等 3 落地，\n再动 2 的接口）");
    expect(TaskBlocks.parse(wrapped).dependsOn(2)).toEqual([1]);
    expect(TaskBlocks.parse(wrapped).cycles()).toEqual([]);
    expect(TaskGraph.parse(wrapped, enTranslate).validate()).toEqual([]);
    expect(crosslinkOf(wrapped)).toEqual([]);
  });

  it("keeps that plan legal when the reason's tail line OPENS with a number", () => {
    // The same declaration, with the reason's tail line beginning with the number it mentions.
    // Judging a value line by its OPENING token rather than by its whole value reads
    // `2 的接口先改）` as a second value line, answers `[1, 2]`, and the graph refuses the plan
    // for the self-loop — the same defect one notch narrower, on the same legal document.
    const folded = planWith("1（理由：等 3 落地，\n2 的接口先改）");
    expect(TaskBlocks.parse(folded).dependsOn(2)).toEqual([1]);
    expect(TaskGraph.parse(folded, enTranslate).validate()).toEqual([]);
    expect(crosslinkOf(folded)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// single-create — the declared domain accepts the slice form
// ---------------------------------------------------------------------------

/** A plan with one task block per `Files` value, in document order — the synthetic fixture
 *  the domain arms read. Each value may span several `Files` lines. */
const planWithFiles = (...files: readonly string[]): string => {
  const blocks = files.map((value, index) =>
    taskOf(index + 1, index === 0 ? "none" : String(index), "none", value),
  );
  return [
    "---",
    "title: Fixture plan",
    "doc-type: plan",
    "version: v0.1",
    "date: 2026-01-15",
    "slug: 2026-01-15-fixture-design",
    "---",
    "",
    "## Constraints",
    "",
    "- one rule",
    "",
    ...blocks.flatMap((block) => [...block, ""]),
    ...HISTORY,
  ].join("\n");
};

/** The declarations the engine's own `Files` reader hands back for one fixture. */
const declaredInFiles = (bytes: string): readonly string[] =>
  declarationsInFiles(bytes).map((declaration) => declaration.path);

/** The reader's records whole — both faces of every declaration, as one fixture reads them. */
const declarationsInFiles = (bytes: string): readonly FileDeclaration[] =>
  TaskBlocks.parse(bytes, "plan")
    .blocks()
    .flatMap((block) => FileDeclarations.of(block));

/** The declarations the ADMISSION keeps — the reader's output minus its non-claiming records.
 *  A citation's token comes back from the reader with claim `none` (its contract, and the
 *  reason `emptyFileTasks` cannot move), and the gate is what drops it; a spelling the label
 *  vocabulary does not carry comes back as the reader's `outside` verdict and claims nothing
 *  either. */
const admittedInFiles = (bytes: string): readonly string[] =>
  TaskBlocks.parse(bytes, "plan")
    .blocks()
    .flatMap((block) =>
      FileDeclarations.of(block)
        .filter(
          (declaration) =>
            declaration.claim !== "none" && !FileDeclarations.isOutside(declaration.claim),
        )
        .map((declaration) => declaration.path),
    );

/** The whole `single-create` verdict over one fixture — the rule's own evaluation, the same
 *  entry the coordinator calls. */
const singleCreateOf = (bytes: string): readonly FindingDraft[] =>
  new SingleCreateInvariant().evaluate(judgeOver({}).contextOf(inputOf("plan", bytes)));

/** Every backticked token on the fixture's `Files` lines — the candidate set the admission
 *  gate chooses from, citation tokens included. */
const filesCandidates = (bytes: string): readonly string[] => {
  const candidates: string[] = [];
  let inFiles = false;
  for (const line of bytes.split("\n")) {
    if (line.startsWith("#### ")) inFiles = line.trim() === "#### Files";
    if (!inFiles) continue;
    for (const match of line.matchAll(/`([^`]+)`/g)) candidates.push((match[1] ?? "").trim());
  }
  return candidates.filter((token) => token.length > 0);
};

/** The multiset difference `candidates − admitted` — the citations the gate dropped. */
const without = (all: readonly string[], admitted: readonly string[]): readonly string[] => {
  const rest = [...admitted];
  return all.filter((token) => {
    const at = rest.indexOf(token);
    if (at === -1) return true;
    rest.splice(at, 1);
    return false;
  });
};

describe("single-create's declared domain", () => {
  it("admits the slice form a `Create:` row declares — no longer a token read as no path", () => {
    // The pair: the admission this rule carried before the change reads the slice as no path.
    expect(PathShape.pathOf("docs/adr/")).toBeNull();
    const bytes = planWithFiles("- Create: `docs/adr/`", "- Create: `docs/adr/`");
    expect(declaredInFiles(bytes)).toEqual(["docs/adr/", "docs/adr/"]);
    const findings = singleCreateOf(bytes);
    expect(findings).toHaveLength(1);
    expect(findings[0]?.message).toContain("docs/adr/");
  });

  it("reads a bare continuation segment as a declaration — `·` and `；`, quoted and bare", () => {
    for (const separator of ["·", "；"]) {
      for (const slice of ["`docs/adr/`", "docs/adr/"]) {
        const bytes = planWithFiles(
          `- Create: \`a.ts\` ${separator} ${slice}`,
          "- Create: `docs/adr/`",
        );
        expect(declaredInFiles(bytes)).toEqual(["a.ts", "docs/adr/", "docs/adr/"]);
        const findings = singleCreateOf(bytes);
        expect(findings).toHaveLength(1);
        expect(findings[0]?.message).toContain("docs/adr/");
      }
    }
  });

  it("keeps a parenthetical citation out of the SET, its `；` included", () => {
    const citation =
      "- Create: `packages/engine/source/alpha.ts`（records in `docs/adr/`；its twin in `packages/engine/source/beta.ts`）";
    const bytes = planWithFiles(citation, citation);
    // The reader hands the cited tokens back with claim `none` — the shape a labelled citation
    // already takes — so one rule covers both forms and no `；` inside the paren cuts a segment.
    expect(declarationsInFiles(bytes)).toEqual([
      { path: "packages/engine/source/alpha.ts", verb: "create", claim: "create" },
      { path: "docs/adr/", verb: "other", claim: "none" },
      { path: "packages/engine/source/beta.ts", verb: "other", claim: "none" },
      { path: "packages/engine/source/alpha.ts", verb: "create", claim: "create" },
      { path: "docs/adr/", verb: "other", claim: "none" },
      { path: "packages/engine/source/beta.ts", verb: "other", claim: "none" },
    ]);
    // The admission keeps ONE path per task — alpha.ts — and no token inside the paren.
    expect(admittedInFiles(bytes)).toEqual([
      "packages/engine/source/alpha.ts",
      "packages/engine/source/alpha.ts",
    ]);
    // The repeat is judged on alpha.ts alone: the cited tokens add no finding.
    const findings = singleCreateOf(bytes);
    expect(findings).toHaveLength(1);
    expect(findings[0]?.message).toContain("packages/engine/source/alpha.ts");
    expect(findings[0]?.message).not.toContain("docs/adr/");
    expect(findings[0]?.message).not.toContain("beta.ts");
  });

  it("keeps a stated non-declaring label's continuations citations — never the label behind it", () => {
    // The vocabulary decides a label's CLAIM, never its OWNERSHIP: an `Other:` segment states a
    // declared label whose claim is `none`, so the bare `docs/adr/` after it carries `none` and
    // not the `Create:` from two segments back. A second task's `Create:` on it is no double.
    for (const separator of ["·", "；"]) {
      const bytes = planWithFiles(
        `- Create: \`a.ts\` ${separator} Other: see the ADR ${separator} \`docs/adr/\``,
        "- Create: `docs/adr/`",
      );
      expect(admittedInFiles(bytes)).toEqual(["a.ts", "docs/adr/"]);
      expect(singleCreateOf(bytes)).toEqual([]);
    }
  });

  it("keeps a grouping label's test list out of the claim set — `测试` is not a creation", () => {
    // The shape a plan writes for a task that extends an existing test file: the row states the
    // new file, then a grouping label the claim table does not know, then the test paths. The
    // label OWNS its continuations, so neither test path inherits the `Create:` three segments
    // back. The two arms are the two ways a label can be undeclared: a bare word the vocabulary
    // does not carry is prose (no claim, no finding), and a declared `Other:` states `none`.
    for (const label of ["测试", "Other:"]) {
      const row = `- Create: \`a.ts\` · ${label} \`t1.test.ts\` · \`t2.test.ts\``;
      const bytes = planWithFiles(row);
      expect(declarationsInFiles(bytes)).toEqual([
        { path: "a.ts", verb: "create", claim: "create" },
        { path: "t1.test.ts", verb: "other", claim: "none" },
        { path: "t2.test.ts", verb: "other", claim: "none" },
      ]);
      // A later task re-declares the grouped path as `Create:` — a citation never met it.
      expect(admittedInFiles(planWithFiles(row, "- Create: `t2.test.ts`"))).toEqual([
        "a.ts",
        "t2.test.ts",
      ]);
      expect(singleCreateOf(planWithFiles(row, "- Create: `t2.test.ts`"))).toEqual([]);
    }
  });

  it("keeps a continuation segment's own non-declaring label a citation", () => {
    const bytes = planWithFiles(
      "- Create: `a.ts` · its twin in `packages/engine/source/beta.ts` · see `docs/future/`",
    );
    // The READER's contract is unchanged: every token it can read comes back, the citation's
    // with claim `none`, so `frame.ts#emptyFilesOf` cannot move. The exclusion is the gate's.
    expect(declaredInFiles(bytes)).toEqual([
      "a.ts",
      "packages/engine/source/beta.ts",
      "docs/future/",
    ]);
    expect(admittedInFiles(bytes)).toEqual(["a.ts"]);
    expect(singleCreateOf(bytes)).toEqual([]);
  });

  it("keeps a citation-only `Files` row a real declaration for the reader — the second consumer", () => {
    // `frame.ts#emptyFilesOf` reads `.length === 0` to fill `emptyFileTasks`, which the
    // implement completion gate reads as a verification wave. A row that cites its paths must
    // therefore still come back as a declaration, not as an empty Files cell — and it must do
    // so for BOTH citation forms, or the reader carries two rules instead of one.
    for (const row of ["- See `docs/adr/` for the ADRs this slice follows", "- (`docs/adr/`)"]) {
      const bytes = planWithFiles(row);
      expect(declarationsInFiles(bytes)).toEqual([
        { path: "docs/adr/", verb: "other", claim: "none" },
      ]);
      expect(admittedInFiles(bytes)).toEqual([]);
      expect(singleCreateOf(bytes)).toEqual([]);
    }
  });

  it("reads a parenthetical citation as a citation, never as one of its own delimiters", () => {
    // The row whose only value is a parenthesised quoted path: the reader drops the delimiters
    // WITH the citation, so no record can carry a token the document does not state — the
    // pre-change reader produced none here, and a two-backtick path is the shape of that leak.
    for (const row of ["- **Files**: (`a.ts`)", "- (`a.ts`)"]) {
      const bytes = planWithFiles(row);
      expect(declarationsInFiles(bytes)).toEqual([{ path: "a.ts", verb: "other", claim: "none" }]);
      expect(admittedInFiles(bytes)).toEqual([]);
      expect(singleCreateOf(bytes)).toEqual([]);
    }
    // A declared token beside a citation keeps its own claim; the cited one declares nothing
    // and lends nothing to the segments after it.
    const mixed = planWithFiles("- Create: `a.ts` (`b.ts`)");
    expect(declarationsInFiles(mixed)).toEqual([
      { path: "a.ts", verb: "create", claim: "create" },
      { path: "b.ts", verb: "other", claim: "none" },
    ]);
    expect(admittedInFiles(mixed)).toEqual(["a.ts"]);
  });

  it("keeps a parenthetical inside a LABEL a citation, not a label break", () => {
    // Rows written `Modify (diagram evidence):` carry the paren inside the label: a reader that
    // splits at the span loses the label and silently drops the row's declarations — the one
    // direction the reader's contract forbids.
    const bytes = planWithFiles(
      "- Modify (diagram evidence): `docs/diagrams/a.json` · `docs/diagrams/b.json`",
    );
    expect(declarationsInFiles(bytes)).toEqual([
      { path: "docs/diagrams/a.json", verb: "modify", claim: "modify" },
      { path: "diagram evidence", verb: "other", claim: "none" },
      { path: "docs/diagrams/b.json", verb: "modify", claim: "modify" },
    ]);
    expect(admittedInFiles(bytes)).toEqual(["docs/diagrams/a.json", "docs/diagrams/b.json"]);
  });

  it("keeps the three rejections its slice read declares out of the domain", () => {
    // The bare `/`, a pattern slice and an empty middle segment are behaviour the class
    // comment claims and no widening of the slice read may quietly start admitting.
    for (const token of ["/", "<slug>/", "docs//"]) {
      expect(SingleCreateInvariant.declared(token)).toBe(false);
      expect(
        singleCreateOf(planWithFiles(`- Create: \`${token}\``, `- Create: \`${token}\``)),
      ).toEqual([]);
    }
  });

  it("builds no containment relation — a slice and a file inside it are two tokens", () => {
    const bytes = planWithFiles("- Create: `docs/adr/`", "- Create: `docs/adr/2026-01-15-x.md`");
    expect(singleCreateOf(bytes)).toEqual([]);
  });

  it("still reports a `Create:` later than an earlier declaration, file and slice alike", () => {
    for (const token of ["a.ts", "docs/adr/"]) {
      const bytes = planWithFiles(`- Modify: \`${token}\``, `- Create: \`${token}\``);
      const findings = singleCreateOf(bytes);
      expect(findings).toHaveLength(1);
      expect(findings[0]?.message).toContain(token);
    }
  });

  it("keeps one claim key across a coordinate and its bare form — the reader strips the line once", () => {
    // Task 1 names the file with a line coordinate, task 2 creates it bare. The reader strips
    // the suffix on the way into `FileDeclaration.path`, so admission and the claim key read
    // one token: with the strip removed these are two keys and the late `Create:` is silent.
    const bytes = planWithFiles("- Modify: `a.ts:41`", "- Create: `a.ts`");
    expect(declarationsInFiles(bytes)).toEqual([
      { path: "a.ts", verb: "modify", claim: "modify" },
      { path: "a.ts", verb: "create", claim: "create" },
    ]);
    const findings = singleCreateOf(bytes);
    expect(findings).toHaveLength(1);
    expect(findings[0]?.message).toContain("a.ts");
    expect(findings[0]?.message).toContain("task 2");
  });

  it("finds the same set with the slice domain switched off — spec ⑥'s equivalence arm", () => {
    const fixture = planWithFiles(
      "- Create: `a.ts` · `docs/adr/` · Other: `docs/future/`\n" +
        "- Create: `packages/engine/source/alpha.ts`（records in `docs/decisions/`；its twin in `packages/engine/source/beta.ts`）",
      "- Create: `a.ts`",
    );
    const context = judgeOver({}).contextOf(inputOf("plan", fixture));
    const on = new SingleCreateInvariant().evaluate(context);
    const off = new SingleCreateInvariant((token) => PathShape.pathOf(token) !== null).evaluate(
      context,
    );
    const admittedOn = admittedInFiles(fixture);
    const admittedOff = admittedOn.filter((token) => PathShape.pathOf(token) !== null);
    const candidates = filesCandidates(fixture);
    const droppedOn = without(candidates, admittedOn);
    const droppedOff = without(candidates, admittedOff);
    // The arm prints its own measurement; no count is written into any document.
    console.log("single-create domain — admitted (slice on):", admittedOn);
    console.log("single-create domain — admitted (slice off):", admittedOff);
    console.log("single-create domain — dropped citations (slice on):", droppedOn);
    const summary = (findings: readonly FindingDraft[]) =>
      findings.map((finding) => ({ field: finding.field, message: finding.message }));
    // The finding SET is identical; the wider domain adds nothing. The shared finding is the
    // genuine double `Create:` on `a.ts`, so both runs judged something.
    expect(summary(on)).toEqual(summary(off));
    expect(on).toHaveLength(1);
    expect(on[0]?.message).toContain("a.ts");
    // The admissions are non-empty on both runs — green because it judged, not because it
    // dropped everything.
    expect(admittedOn).toEqual(["a.ts", "docs/adr/", "packages/engine/source/alpha.ts", "a.ts"]);
    expect(admittedOff).toEqual(["a.ts", "packages/engine/source/alpha.ts", "a.ts"]);
    expect(droppedOn).toEqual([
      "docs/future/",
      "docs/decisions/",
      "packages/engine/source/beta.ts",
    ]);
    expect(droppedOff).toEqual([
      "docs/adr/",
      "docs/future/",
      "docs/decisions/",
      "packages/engine/source/beta.ts",
    ]);
  });
});

// ---------------------------------------------------------------------------
// the `Files` label declaration — the two columns the reader answers from
// ---------------------------------------------------------------------------

describe("the `Files` label declaration", () => {
  it("reads `Add:` as the `other` verb and the `create` claim — two columns, two facts", () => {
    const bytes = planWithFiles("- Add: `a.ts`");
    expect(declarationsInFiles(bytes)).toEqual([{ path: "a.ts", verb: "other", claim: "create" }]);
    // The claim makes the row a DECLARING row, and only the canonical `Create:` verb makes it a
    // creating one: a later `Create:` is late, while two `Add:` rows would create nothing.
    const late = planWithFiles("- Add: `a.ts`", "- Create: `a.ts`");
    const findings = singleCreateOf(late);
    expect(findings).toHaveLength(1);
    expect(findings[0]?.message).toContain("a.ts");
    expect(findings[0]?.message).toContain("task 2");
  });

  it("reports the retired localized labels as spellings outside the vocabulary", () => {
    // The declaration is English-only: a localized label states no claim, so each retired
    // spelling reads as the one finding an undeclared label prints.
    for (const spelling of ["新建", "创建", "修改"]) {
      const bytes = planWithFiles(`- ${spelling}: \`a.ts\``);
      expect(declarationsInFiles(bytes), spelling).toEqual([
        { path: "a.ts", verb: "other", claim: { kind: "outside", word: spelling } },
      ]);
      const findings = singleCreateOf(bytes);
      expect(findings, spelling).toHaveLength(1);
      expect(findings[0]?.message, spelling).toBe(
        `label outside the declared vocabulary: ${spelling}`,
      );
    }
    // The neighbour: two canonical `Create:` rows stay refused on the double-create arm.
    const double = singleCreateOf(planWithFiles("- Create: `a.ts`", "- Create: `a.ts`"));
    expect(double).toHaveLength(1);
    expect(double[0]?.message).toContain("tasks 1, 2");
  });

  it("is silent on `Other:` — the bucket is one declared row, reached through normalization", () => {
    const bytes = planWithFiles("- Other: `a.ts`", "- Other: `a.ts`");
    expect(declarationsInFiles(bytes)).toEqual([
      { path: "a.ts", verb: "other", claim: "none" },
      { path: "a.ts", verb: "other", claim: "none" },
    ]);
    expect(singleCreateOf(bytes)).toEqual([]);
    // `Other` and `other` are one row, never two: the reader lowercases before it looks up.
    expect(declarationsInFiles(planWithFiles("- other: `a.ts`"))).toEqual(
      declarationsInFiles(planWithFiles("- Other: `a.ts`")),
    );
  });

  it("prints one finding for a label the vocabulary does not carry — once per word", () => {
    const bytes = planWithFiles("- Foo: `a.ts`", "- Foo: `b.ts`");
    const findings = singleCreateOf(bytes);
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({ field: "Files", kind: "single-create" });
    // The word the claim face carried up is the message's label and the dedupe key: two rows
    // writing one spelling report it once.
    expect(findings[0]?.message).toBe("label outside the declared vocabulary: foo");
    // An undeclared label claims no path, so no `Create:` conflict surfaces beside it.
    expect(admittedInFiles(bytes)).toEqual([]);
  });

  it("prints the same finding for an undeclared label of more than one word", () => {
    // The claim face compares a label's FIRST word, and a label may take several: `New file:` is
    // the shape a misspelled `Create:` row takes, so it is a spelling the vocabulary does not
    // carry — it claims no path and prints the one finding, rather than a row that silently
    // claims nothing and escapes the late-create arm behind a `Create:` of its own.
    const bytes = planWithFiles("- Create: `a.ts`", "- New file: `a.ts`");
    expect(declarationsInFiles(bytes)).toEqual([
      { path: "a.ts", verb: "create", claim: "create" },
      { path: "a.ts", verb: "other", claim: { kind: "outside", word: "new" } },
    ]);
    const findings = singleCreateOf(bytes);
    expect(findings).toHaveLength(1);
    expect(findings[0]?.message).toBe("label outside the declared vocabulary: new");
    // The verdict answers a membership question, never a claim: the row admits nothing.
    expect(admittedInFiles(bytes)).toEqual(["a.ts"]);
  });

  it("hands a bare continuation after an undeclared label no claim", () => {
    const bytes = planWithFiles("- Foo: `a.ts` · `b.ts`");
    expect(declarationsInFiles(bytes)).toEqual([
      { path: "a.ts", verb: "other", claim: { kind: "outside", word: "foo" } },
      { path: "b.ts", verb: "other", claim: "none" },
    ]);
    expect(admittedInFiles(bytes)).toEqual([]);
    expect(singleCreateOf(bytes)).toHaveLength(1);
  });

  it("reads a prose segment's opening word as prose, never as a misspelled label", () => {
    // The colon form STATES a label; a bare opening word only acts as one when the declaration
    // carries it, and every declared spelling is English. A row that cites a path in prose
    // therefore stays silent, and the cited token claims nothing.
    const bytes = planWithFiles("- Modify: `a.ts` —— the twin row；新增 `b.ts`");
    expect(declarationsInFiles(bytes)).toEqual([
      { path: "a.ts", verb: "modify", claim: "modify" },
      { path: "b.ts", verb: "other", claim: "none" },
    ]);
    expect(singleCreateOf(bytes)).toEqual([]);
  });
  it("reads a colon that closes a prose clause as prose, never as a misspelled label", () => {
    // A stated label is a RUN of words — the unit both faces compare. A clause of prose closed by
    // a colon, or a spelling carrying punctuation or markdown emphasis, is not one: it states
    // none, the row keeps the claim its last real label declared, and nothing is reported.
    for (const row of [
      "- Modify: `a.ts`；以及那条判「非 plan 文档的臂：`b.ts`",
      "- Modify: `a.ts`；改完再验**：`b.ts`",
    ]) {
      const bytes = planWithFiles(row);
      expect(declarationsInFiles(bytes), row).toEqual([
        { path: "a.ts", verb: "modify", claim: "modify" },
        { path: "b.ts", verb: "other", claim: "none" },
      ]);
      expect(singleCreateOf(bytes), row).toEqual([]);
    }
    // A word-shaped spelling the table does not carry IS a misspelled label, whatever the row
    // around it: `New:` reads as the one finding this contract prints.
    const typo = singleCreateOf(planWithFiles("- Modify: `a.ts`；New: `b.ts`"));
    expect(typo).toHaveLength(1);
    expect(typo[0]?.message).toBe("label outside the declared vocabulary: new");
  });
});

// ---------------------------------------------------------------------------
// the presence rejection's declared shape
// ---------------------------------------------------------------------------

/** A plan with no list entry anywhere under its constraint scope: the list locator's own shape
 *  (`- `) is met by no line, so the required bullet is absent. */
const BAD_ENTRY = doctored(PLAN, [
  ["- one rule", "no bullet here"],
  ["- Create `a.ts`", "Create a.ts"],
  ["- act — checkable: it passes", "act — checkable: it passes"],
]);

describe("the presence rejection's declared shape", () => {
  it("delivers the declared shape and the host section it lives under", () => {
    const findings = judgeOver({ registry: [rowOf("presence")] }).judge(inputOf("plan", BAD_ENTRY));
    const bullet = findings.find((finding) => finding.field === "Constraint delta bullet");
    expect(bullet).toBeDefined();
    expect(bullet?.message).toBe(
      "missing required element: Constraint delta bullet — the declared shape is ^-  under ## Constraints",
    );
  });

  it("is silent once the entry carries the shape the declaration names", () => {
    expect(judgeOver({ registry: [rowOf("presence")] }).judge(inputOf("plan", PLAN))).toEqual([]);
  });

  it("stays silent when the bad entry sits beside a compliant one — the measured shape", () => {
    // The locator filters by shape, so the mixed document never becomes an absence. This arm
    // records what the engine does; it is not a target.
    const mixed = doctored(PLAN, [["- one rule", "- one rule\n- ① a bad item"]]);
    expect(judgeOver({ registry: [rowOf("presence")] }).judge(inputOf("plan", mixed))).toEqual([]);
  });

  it("names the shape alone where the location starts at the document root", () => {
    // A front-matter key and a task block's reserved section share the root default, so
    // neither has a heading to name.
    const noTitle = doctored(SPEC, [["title: Fixture spec\n", ""]]);
    const frontmatter = judgeOver({ registry: [rowOf("presence")] }).judge(
      inputOf("spec", noTitle),
    );
    expect(frontmatter.map((finding) => finding.field)).toEqual(["title"]);
    expect(frontmatter[0]?.message).toBe(
      "missing required element: title — the declared shape is ^.+$",
    );
    expect(frontmatter[0]?.message).not.toContain("under ");

    const noSteps = doctored(PLAN, [["#### Steps\n\n- act — checkable: it passes\n\n", ""]]);
    const steps = judgeOver({ registry: [rowOf("presence")] })
      .judge(inputOf("plan", noSteps))
      .filter((finding) => finding.field === "**Steps**");
    expect(steps).toHaveLength(1);
    expect(steps[0]?.message).toContain("the declared shape is ^#### Steps$");
    expect(steps[0]?.message).not.toContain("under ");
  });

  it("names only the host when the element declares no value shape", () => {
    const context = judgeOver({}).contextOf(inputOf("plan", BAD_ENTRY));
    const shapeless: JudgeContext = {
      ...context,
      registries: {
        ...declaredRegistries,
        plan: {
          docType: "plan",
          elements: declaredRegistries.plan.elements.map((element) => {
            if (element.anchor !== "Constraint delta bullet") return element;
            const { valuePattern, ...rest } = element;
            return rest as typeof element;
          }),
        },
      },
    };
    const drafts = new PresenceInvariant()
      .evaluate(shapeless)
      .filter((draft) => draft.field === "Constraint delta bullet");
    expect(drafts).toHaveLength(1);
    expect(drafts[0]?.message).toBe(
      "missing required element: Constraint delta bullet — the element lives under ## Constraints",
    );
    expect(drafts[0]?.message).not.toContain("the declared shape");
  });

  it("offers the reserved-section shape, never the bullet it could not satisfy", () => {
    const noSteps = doctored(PLAN, [["#### Steps\n\n- act — checkable: it passes\n\n", ""]]);
    const findings = judgeOver({ registry: [rowOf("presence")] })
      .judge(inputOf("plan", noSteps))
      .filter((finding) => finding.field === "**Steps**");
    expect(findings).toHaveLength(1);
    expect(findings[0]?.fix).not.toContain("- **Steps**:");

    // The bullet the old repair proposed is a dead end: a `#### `-headed block's section set
    // is read from its headings alone, so the same document still refuses.
    const bullet = doctored(PLAN, [
      [
        "#### Steps\n\n- act — checkable: it passes",
        "- **Steps**:\n\n- act — checkable: it passes",
      ],
    ]);
    const still = judgeOver({ registry: [rowOf("presence")] })
      .judge(inputOf("plan", bullet))
      .filter((finding) => finding.field === "**Steps**");
    expect(still).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// declared-section — the structure a declared section has to claim
// ---------------------------------------------------------------------------

/** The clean spec with `## Constraints` respelled as a longer heading: the location that
 *  accepts a prefix still claims it, while the anchor's `valuePattern` does not. */
const CAVEATED = doctored(SPEC, [["## Constraints", "## Constraints and caveats"]]);

/** The clean spec with body text placed before its first `## ` heading. */
const HEAD_BODY = doctored(SPEC, [
  ["## Background & root cause", "A line of head prose.\n\n## Background & root cause"],
]);

/** The clean spec with an undeclared rank-2 heading at the head of the body. */
const STRAY_SECTION = doctored(SPEC, [
  ["## Background & root cause", "## Foo\n\nProse.\n\n## Background & root cause"],
]);

/** The clean spec with an undeclared `### ` heading before any declared section — the same
 *  judgment the stray `## ` carries, so rank decides nothing. */
const STRAY_HEADING = doctored(SPEC, [
  ["## Background & root cause", "### Foo\n\n## Background & root cause"],
]);

describe("declared-section — the structure a declared section has to claim", () => {
  /** One document judged through ONE declared row — the row's own answer, never a full-table
   *  verdict. */
  const findingsOf = (docKey: DocType, content: string, id = "declared-section") =>
    judgeOver({ registry: [rowOf(id)] }).judge(inputOf(docKey, content));

  const fieldsOf = (docKey: DocType, content: string, id = "declared-section") =>
    findingsOf(docKey, content, id).map((finding) => finding.field);

  it("reports an undeclared rank-2 heading", () => {
    expect(fieldsOf("spec", STRAY_SECTION)).toEqual(["## Foo"]);
  });

  it("reports body text before the first `## ` heading — the head region", () => {
    const findings = findingsOf("spec", HEAD_BODY);
    expect(findings.map((finding) => finding.field)).toEqual(["(document head)"]);
    expect(findings[0]?.severity).toBe("block");
    // The whole region is ONE location: a second block joins the same finding.
    const twoBlocks = doctored(SPEC, [
      [
        "## Background & root cause",
        "A line of head prose.\n\n- and a head bullet.\n\n## Background & root cause",
      ],
    ]);
    expect(fieldsOf("spec", twoBlocks)).toEqual(["(document head)"]);
  });

  it("reports a heading of any rank before the first section when no ancestor claims it", () => {
    expect(fieldsOf("spec", STRAY_HEADING)).toEqual(["### Foo"]);
  });

  it("reads the ancestor chain from the tree's nesting, at any depth", () => {
    // Two levels under an undeclared `## Foo`: every node is reported, so the walk reaches a
    // grandchild through the tree's own branches rather than judging the roots alone.
    const deep = doctored(SPEC, [
      ["## Background & root cause", "## Foo\n\n### Foo\n\n#### Bar\n\n## Background & root cause"],
    ]);
    expect(fieldsOf("spec", deep)).toEqual(["## Foo", "### Foo", "#### Bar"]);
    // The same depth under a declared section: silent — the grandchild is claimed by its
    // outermost ancestor, which is the chain the tree owns.
    const claimed = doctored(SPEC, [
      ["## Design decisions", "### Foo\n\n#### Bar\n\n## Design decisions"],
    ]);
    expect(findingsOf("spec", claimed)).toEqual([]);
  });

  it("is silent on the declared sections and on a `### ` heading a declared section claims", () => {
    expect(findingsOf("spec", SPEC)).toEqual([]);
    const nested = doctored(SPEC, [["## Design decisions", "### Foo\n\n## Design decisions"]]);
    expect(findingsOf("spec", nested)).toEqual([]);
  });

  it("answers each rule its own question on `## Constraints and caveats`", () => {
    // One heading, three rules, three questions — asserted one rule at a time, never as a
    // verdict over the whole fixture.
    expect(findingsOf("spec", CAVEATED)).toEqual([]);
    expect(findingsOf("spec", CAVEATED, "section-order")).toEqual([]);
    const domain = findingsOf("spec", CAVEATED, "domain");
    expect(domain.map((finding) => finding.field)).toEqual(["## Constraints"]);
    expect(domain[0]?.severity).toBe("block");
  });

  it("judges the location's `from`, not only its `match` — the plan fixture", () => {
    // `Constraint delta sub-heading` is `/^### /` FROM `## Constraints`: a `### Foo` at the
    // body head matches the pattern and reaches nothing, so it is undeclared.
    const atHead = doctored(PLAN, [["## Constraints", "### Foo\n\n## Constraints"]]);
    expect(fieldsOf("plan", atHead)).toEqual(["### Foo"]);
    // The same heading under `## Constraints` is the neighbour arm: that location's `from` is
    // reached, so the document is silent — a reading of `from`, not a proof of the disjunction.
    const underConstraints = doctored(PLAN, [
      ["## Constraints\n\n- one rule", "## Constraints\n\n- one rule\n\n### Foo\n\nprose"],
    ]);
    expect(findingsOf("plan", underConstraints)).toEqual([]);
  });

  it("answers with the parse face's own reader, on the heading both can share", () => {
    const tree = MarkdownTree.parse(CAVEATED);
    const sections = docTypeParsers.spec.parse(tree).sections.map((s) => s.heading);
    expect(sections).toContain("## Constraints and caveats");
    expect(
      DocParser.headingClaimed(declaredRegistries.spec, "## Constraints and caveats", []),
    ).toBe(true);
  });

  it("takes its candidates from the tree while the predicate reads the set it was handed", () => {
    // (a) the predicate, called directly: one heading, two registry sets, two answers.
    const declared = declaredRegistries.spec;
    const withoutConstraints: ElementRegistry = {
      docType: "spec",
      elements: declared.elements.filter((element) => element.anchor !== "## Constraints"),
    };
    expect(DocParser.headingClaimed(declared, "## Constraints", [])).toBe(true);
    expect(DocParser.headingClaimed(withoutConstraints, "## Constraints", [])).toBe(false);

    // (b) the candidate side: one registry, two documents — deleting the stray heading drops
    // its candidate, and the registry set the predicate reads is not what moved.
    expect(fieldsOf("spec", STRAY_SECTION)).toEqual(["## Foo"]);
    expect(findingsOf("spec", SPEC)).toEqual([]);
    expect(DocParser.headingClaimed(declared, "## Foo", [])).toBe(false);
  });

  it("keeps its row on a closed document — `check` reads no substitute yield row", () => {
    const row = documentsOver()
      .ruleRows()
      .find((candidate) => candidate.id === "declared-section");
    expect(row).toBeDefined();
    if (row === undefined) return;
    expect(row.skipWhenClosed).toBe(false);
    expect(skipReasonOf(row, { closed: true, layersAvailable: true })).toBeNull();
    expect(
      skipReasonOf({ ...row, skipWhenClosed: true }, { closed: true, layersAvailable: true }),
    ).toBe("closed-document");
  });
});

// ---------------------------------------------------------------------------
// the retired version-comparison rules
// ---------------------------------------------------------------------------

/** The document the two retired rows used to refuse: the head stops at `v0.1` while the
 *  register reaches `v0.2`. The bookkeeping face no longer holds a veto over dispatch, so
 *  the same document is now clean under the shipped table. */
const STALE_HEAD = doctored(SPEC, [
  [
    "| v0.1 | 2026-01-15 | first | author |",
    "| v0.1 | 2026-01-15 | first | author |\n| v0.2 | 2026-01-16 | second | author |",
  ],
]);

describe("the retired version-comparison rules", () => {
  it("leaves an appended history row beside a stale head alone — zero dispatch refuse", () => {
    // The pair: before the retirement this document was refused for the head lagging the
    // register. The version is derived now, so the two faces cannot disagree.
    expect(kindsOf(judgeOver({ registry: RULE_REGISTRY }), inputOf("spec", STALE_HEAD))).toEqual(
      [],
    );
  });

  it("keeps no row and no fixture for either retired id", () => {
    const ids = RULE_REGISTRY.map((row) => row.id);
    for (const retired of [
      "change-history-latest-matches-front-matter",
      "front-matter-version-in-lineage",
    ]) {
      expect(ids).not.toContain(retired);
      expect(Object.keys(RULE_CASES)).not.toContain(retired);
    }
    // The siblings that judge SENTENCES and ORDER stay — the retirement took the two
    // duplicate-copy comparisons, never the family.
    expect(ids).toContain("change-history-version-unique");
    expect(ids).toContain("change-history-newest-last");
  });
});

// ---------------------------------------------------------------------------
// an undeclared head key judges nothing
// ---------------------------------------------------------------------------

/** A spec carrying an undeclared head key — a token no registry row declares. No face reads
 *  it, so no face can judge it. */
const EXTRA_HEAD_KEY = doctored(SPEC, [
  ["slug: 2026-01-15-fixture-design", "parent-version: v9.99\nslug: 2026-01-15-fixture-design"],
]);

describe("an undeclared head key", () => {
  it("refuses nothing — an unread key is no finding", () => {
    const kinds = kindsOf(judgeOver({ registry: RULE_REGISTRY }), inputOf("spec", EXTRA_HEAD_KEY));
    expect(kinds).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// one numeric ordering
// ---------------------------------------------------------------------------

/** A strategy that exposes the protected rank the plane reads — the delegation probe: the
 *  judgment plane must answer the lineage read's own rank, never a second expression. */
class RankProbe extends Invariant {
  readonly name = "rank-probe";

  evaluate(): FindingDraft[] {
    return [];
  }

  rankOf(version: string): number {
    return this.versionRank(version);
  }
}

describe("the version rank's one implementation", () => {
  it("answers exactly the lineage read's rank, over the numeric trap", () => {
    const probe = new RankProbe();
    for (const version of ["v0.1", "v0.9", "v0.10", "v1.0", "v12.34"]) {
      expect(probe.rankOf(version)).toBe(Lineage.rankOf(version));
    }
    // The pair the ordering exists for: numeric, never lexical.
    expect(probe.rankOf("v0.10")).toBeGreaterThan(probe.rankOf("v0.9"));
  });

  it("keeps the ordering's scale literal in exactly one product module", () => {
    // A second ordering would need its own scale; the one-home read names where it lives, so
    // a copy is a second module in this list and the list is the whole fact.
    const rankScale = "1_000_000";
    const sourceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
    const homes = productFiles(sourceRoot)
      .filter((file) => readFileSync(file, "utf8").includes(rankScale))
      .map((file) => path.relative(sourceRoot, file).split(path.sep).join("/"));
    expect(homes).toEqual(["docs/grammar/lineage.ts"]);
  });
});

// ---------------------------------------------------------------------------
// the coordinator
// ---------------------------------------------------------------------------

/** A strategy that reports one finding — the coordinator's order pin's first rule. */
class FirstRule {
  readonly name = "first-rule";

  evaluate(ctx: { readonly path: RepoPath }): readonly FindingDraft[] {
    return [
      { path: ctx.path, field: "first", message: "first rule", fix: "none", kind: this.name },
    ];
  }
}

/** A strategy that throws — the coordinator's containment pin. */
class ThrowingRule {
  readonly name = "throwing-rule";

  evaluate(): readonly FindingDraft[] {
    throw new Error("a strategy broke");
  }
}

/** A ledger row whose rule throws — the second entry's containment pin over the same seam. */
const throwingLedgerRow = (): RuleDeclaration => ({
  scope: "ledger",
  id: "throwing-ledger-rule",
  docTypes: ["plan"],
  severity: "block",
  seat: ["ledger"],
  skipWhenClosed: false,
  create: () => ({
    name: "throwing-ledger-rule",
    evaluate: () => {
      throw new Error("a ledger rule broke");
    },
  }),
});

/** One doctored declaration row over an arbitrary strategy. */
const rowFor = (id: string, create: () => Invariant): RuleDeclaration => ({
  scope: "doc",
  id,
  docTypes: "all",
  severity: "block",
  seat: ["dispatch", "close"],
  skipWhenClosed: false,
  create,
});

describe("the judgment coordinator", () => {
  it("composes every doc type's set from the table and never mixes the scopes", () => {
    const policy = Judge.policy(RULE_REGISTRY);
    // A doc-scope policy never carries a ledger row: `policy()` filters on the scope, so the
    // binding set and the table's doc rows are the same count per doc type.
    for (const docType of Object.keys(policy) as DocType[]) {
      const declared = RULE_REGISTRY.filter(
        (row) => row.scope === "doc" && (row.docTypes === "all" || row.docTypes.includes(docType)),
      );
      expect(policy[docType].length).toBe(declared.length);
    }
    const ledgerRows = RULE_REGISTRY.filter((row) => row.scope === "ledger");
    for (const row of ledgerRows) expect(row.docTypes).toContain("plan");
  });

  it("keeps the findings order the table's order, run after run", () => {
    const registry: readonly RuleDeclaration[] = [
      rowFor("first-rule", () => new FirstRule() as unknown as Invariant),
      // presence fires on a document missing its required surface
      rowOf("presence"),
    ];
    const judge = judgeOver({ registry });
    const input = inputOf("plan", doctored(PLAN, [["#### Consumes\n\nnone\n\n", ""]]));
    const first = kindsOf(judge, input);
    const second = kindsOf(judge, input);
    expect(first).toEqual(["first-rule", "presence"]);
    expect(second).toEqual(first);
  });

  it("stamps each draft with its own declaration's tier", () => {
    const registry: readonly RuleDeclaration[] = [{ ...rowOf("presence"), severity: "warn" }];
    const judge = judgeOver({ registry });
    const findings = judge.judge(
      inputOf("plan", doctored(PLAN, [["#### Consumes\n\nnone\n\n", ""]])),
    );
    expect(findings.length).toBeGreaterThan(0);
    for (const finding of findings) expect(finding.severity).toBe("warn");
  });

  it("keeps a throwing rule from swallowing the rules after it", () => {
    const registry: readonly RuleDeclaration[] = [
      rowFor("throwing-rule", () => new ThrowingRule() as unknown as Invariant),
      rowOf("presence"),
    ];
    const judge = judgeOver({ registry });
    const input = inputOf("plan", doctored(PLAN, [["#### Consumes\n\nnone\n\n", ""]]));
    const findings = judge.judge(input);
    // The broken rule refuses the verdict under its own name, and the next rule still answers.
    expect(findings.map((finding) => finding.kind)).toEqual(["rule-fault", "presence"]);
    expect(findings[0]?.field).toBe("throwing-rule");
    expect(findings[0]?.severity).toBe("block");
    expect(findings[0]?.message).toContain("throwing-rule");
  });

  it("contains a throwing ledger rule the same way", () => {
    const ledgerRow = throwingLedgerRow();
    const second = RULE_REGISTRY.find((row) => row.id === "planned-tasks-vs-recorded-tasks");
    expect(second).toBeDefined();
    const judge = judgeOver({ registry: [ledgerRow, ...(second === undefined ? [] : [second])] });
    const findings = judge.judgeLedger(inputOf("plan", PLAN), { ...NO_LEDGER, recordedTasks: [9] });
    expect(findings.map((finding) => finding.kind)).toEqual([
      "rule-fault",
      "planned-tasks-vs-recorded-tasks",
    ]);
    expect(findings[0]?.field).toBe("throwing-ledger-rule");
  });

  it("runs the ledger entry only over the ledger rows", () => {
    const judge = judgeOver({});
    const ledger = judge.judgeLedger(inputOf("plan", PLAN), {
      ...NO_LEDGER,
      recordedTasks: [9],
    });
    expect(ledger.map((finding) => finding.kind)).toEqual(["planned-tasks-vs-recorded-tasks"]);
    expect(judge.judge(inputOf("plan", PLAN)).map((finding) => finding.kind)).not.toContain(
      "planned-tasks-vs-recorded-tasks",
    );
  });

  it("answers the table it judged through, and nothing else", () => {
    const judge = judgeOver({});
    expect(judge.ruleRows()).toBe(RULE_REGISTRY);
  });
});

// ---------------------------------------------------------------------------
// the document-syntax refusal
// ---------------------------------------------------------------------------

describe("the document-syntax refusal", () => {
  /** One plan whose task block declares a reserved section twice — the parse face's own break. */
  const DOUBLED = doctored(PLAN, [
    ["#### Consumes", "#### Objective\n\na second objective\n\n#### Consumes"],
  ]);

  it("answers exactly one doc-syntax finding bound to the duplicated section", () => {
    const findings = judgeOver({}).judge(inputOf("plan", DOUBLED));
    expect(findings).toHaveLength(1);
    expect(findings[0]?.kind).toBe("doc-syntax");
    expect(findings[0]?.field).toBe("#### Objective");
    expect(findings[0]?.message).toBe(
      'task 1 carries the reserved section "#### Objective" more than once',
    );
    expect(findings[0]?.severity).toBe("block");
    expect(findings[0]?.fix.length).toBeGreaterThan(0);
  });

  it("materializes the same one finding on the ledger entry", () => {
    const findings = judgeOver({}).judgeLedger(inputOf("plan", DOUBLED), NO_LEDGER);
    expect(findings).toHaveLength(1);
    expect(findings[0]?.kind).toBe("doc-syntax");
    expect(findings[0]?.field).toBe("#### Objective");
  });

  it("rethrows a break that is not the parse face's own rejection", () => {
    const broken = doctored(PLAN, [["slug: 2026-01-15-fixture-design", "slug: [unclosed"]]);
    expect(() => judgeOver({}).judge(inputOf("plan", broken))).toThrow(FrontMatterError);
  });

  /** A spec carrying a task-shaped appendix — another document type's headings, one of them
   *  declared twice. The reserved set is the plan's grammar, so this document owes no refusal
   *  for it. */
  const APPENDIX = doctored(SPEC, [
    [
      "## Change history",
      [
        "## Appendix — an example block",
        "",
        "### Task 1: an example",
        "",
        "#### Objective",
        "",
        "see line 42 of the module.",
        "",
        "#### Objective",
        "",
        "a second objective",
        "",
        "## Change history",
      ].join("\n"),
    ],
  ]);

  it("judges a non-plan document's task-shaped appendix by its own rows", () => {
    // The injected row is the one that judges an undeclared section: the appendix's headings
    // carry no spec declaration, so the ordinary row — not a refusal — answers them. A row that
    // reported nothing would prove the opposite.
    const kinds = judgeOver({ registry: [rowOf("declared-section")] })
      .judge(inputOf("spec", APPENDIX))
      .map((finding) => finding.kind);
    expect(kinds).not.toContain("doc-syntax");
    expect(kinds.length).toBeGreaterThan(0);
    for (const kind of kinds) expect(kind).toBe("declared-section");
  });

  it("answers no observation where the judgment refuses the document", () => {
    // A dispatch-door gate runs the judgment and then the lint over one document: the refused
    // document answers one `doc-syntax` finding there and no observation here, never a throw
    // out of the command.
    const documents = documentsOver();
    expect(documents.judge(inputOf("plan", DOUBLED)).map((finding) => finding.kind)).toEqual([
      "doc-syntax",
    ]);
    expect(documents.lintOf(inputOf("plan", DOUBLED))).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// the plan-block extraction's one nullable home
// ---------------------------------------------------------------------------

describe("the plan-block extraction", () => {
  /** One plan whose task block declares `#### Files` twice — the block grammar's own break, and
   *  the fixture every reader of the nullable entry answers from. */
  const DOUBLED_FILES = doctored(PLAN, [
    ["#### Consumes", "#### Files\n\n- Create `b.ts`\n\n#### Consumes"],
  ]);

  it("answers the task blocks of a plan the grammar reads", () => {
    const blocks = TaskGraph.blocksOrNull(PLAN);
    expect(blocks?.blocks().map((block) => block.id)).toEqual([1]);
  });

  it("answers null where the block grammar breaks, and never throws", () => {
    expect(TaskGraph.blocksOrNull(DOUBLED_FILES)).toBeNull();
    // The neighbour: the throwing parse is a different ANSWER, not a softer grammar — the
    // callers that own a refusal still read the same break as their own rejection.
    expect(() => TaskGraph.parse(DOUBLED_FILES, enTranslate)).toThrow();
    expect(TaskGraph.parse(PLAN, enTranslate).nodes()).toEqual([1]);
  });
});

// ---------------------------------------------------------------------------
// the locator engine's coverage
// ---------------------------------------------------------------------------

/** The eight walks the engine must cover — the contract this pin holds it to. */
const WALKS = [
  "frontmatter",
  "heading",
  "table",
  "row",
  "cell",
  "list",
  "taskField",
  "taskStep",
] as const;

describe("the locator engine", () => {
  it("is asked for every walk by a declared location", () => {
    // A walk is asked for either as an element's own surface or as the scope a composed
    // location starts from (a cell inside a row inside a table), so the chain is walked whole.
    const asked = new Set<string>();
    for (const docType of Object.keys(declaredRegistries) as DocType[]) {
      for (const element of declaredRegistries[docType].elements) {
        let location = element.selector;
        for (;;) {
          asked.add(location.walk);
          if (location.from === "root") break;
          location = location.from;
        }
      }
    }
    expect([...asked].sort()).toEqual([...WALKS].sort());
  });

  it("answers every walk on the clean fixtures", () => {
    // Each walked surface answers at least one node over the composite corpus: the fixture set
    // carries a document per doc type, so every surface (the plan's task fields and steps, the
    // charter's tables) has material to resolve against.
    const engines = (Object.keys(CLEAN) as DocType[]).map((docType) => {
      const tree = MarkdownTree.parse(CLEAN[docType]);
      return new SelectorEngine(tree, TaskBlocks.of(tree));
    });
    for (const walk of WALKS) {
      const total = engines.reduce(
        (sum, engine) => sum + engine.occurrences({ from: "root", walk }).length,
        0,
      );
      expect(`${walk}:${total > 0}`).toBe(`${walk}:true`);
    }
  });

  it("is red when a declared location stops matching", () => {
    // The counter-arm: the declared location resolves, and the SAME element with its match
    // removed resolves nothing — so an element cannot silently lose the selector it declares.
    const tree = MarkdownTree.parse(CLEAN.plan);
    const engine = new SelectorEngine(tree, TaskBlocks.of(tree));
    const declared = declaredRegistries.plan.elements.find(
      (element) => element.anchor === "## Constraints",
    );
    expect(declared).toBeDefined();
    expect(engine.occurrences(declared?.selector ?? { from: "root", walk: "heading" }).length).toBe(
      1,
    );
    expect(
      engine.occurrences({
        from: "root",
        walk: "heading",
        match: "## Nothing",
      }),
    ).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// the reference lint never enters the verdict
// ---------------------------------------------------------------------------

describe("the reference lint", () => {
  /** A plan whose second task's Objective cites the first task without declaring the edge. */
  const CITED = [
    "---",
    "title: Cited plan",
    "doc-type: plan",
    "version: v0.1",
    "date: 2026-01-15",
    "slug: 2026-01-15-fixture-design",
    "---",
    "",
    "## Constraints",
    "",
    "- one rule",
    "",
    ...taskOf(1, "none"),
    "",
    ...taskOf(2, "none", "none", "- Modify `a.ts`").map((line) =>
      line === "the objective of task 2" ? "see Task 1 for the shape" : line,
    ),
    "",
    ...HISTORY,
  ].join("\n");

  it("observes a suspected missing edge, and the judgment ignores it", () => {
    const documents = documentsOver();
    const warns = documents.lintOf(inputOf("plan", CITED));
    expect(warns.map((warn) => warn.kind)).toEqual(["reference-lint"]);
    expect(warns[0]?.message).toContain("Task 1");

    const before = documents.judge(inputOf("plan", PLAN));
    const after = documents.judge(inputOf("plan", CITED));
    expect(after.length).toBe(before.length);
  });

  it("answers no observation outside a plan", () => {
    expect(documentsOver().lintOf(inputOf("spec", SPEC))).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// the path grammar
// ---------------------------------------------------------------------------

describe("the path grammar", () => {
  it("reads a path-shaped token as the location it names — the coordinate is not part of the form", () => {
    expect(PathShape.pathOf("packages/cdd-engine/src/bin.ts")).toEqual({
      path: "packages/cdd-engine/src/bin.ts",
    });
    expect(PathShape.pathOf("docs/kairos/specs/x.md:12-14")).toEqual({
      path: "docs/kairos/specs/x.md",
    });
    // The form carries no line, and a consumer cannot read one back out of it.
    expect(Object.keys(PathShape.pathOf("a.ts:41") ?? {})).toEqual(["path"]);
  });

  it("strips the coordinate suffix and nothing else", () => {
    expect(PathShape.stripCoordinate("a.ts:41")).toBe("a.ts");
    expect(PathShape.stripCoordinate("a.ts:41-57")).toBe("a.ts");
    // The slice spelling keeps its trailing `/` — the admission reads that byte — and the
    // leading `./` is not this erasure's business either.
    expect(PathShape.stripCoordinate("docs/adr/")).toBe("docs/adr/");
    expect(PathShape.stripCoordinate("./a.ts:1-2")).toBe("./a.ts");
    // A version tail is not a coordinate.
    expect(PathShape.stripCoordinate("@scope/pkg@1.3.0")).toBe("@scope/pkg@1.3.0");
  });

  it("reads a pattern-shaped token as no coordinate", () => {
    expect(PathShape.pathOf("<slug>-design.md")).toBeNull();
    expect(PathShape.pathOf("*-spec.md")).toBeNull();
    expect(PathShape.isPattern("<slug>-design.md")).toBe(true);
  });

  it("reads a separator-less dotted member as a symbol, not a file", () => {
    expect(PathShape.pathOf("process.env")).toBeNull();
    expect(PathShape.pathOf("docs/diagrams/src/architecture.png")).not.toBeNull();
    expect(PathShape.pathOf("session/ledger.ts#Round.findingsPath")).toBeNull();
  });

  it("normalizes two spellings of one location to one", () => {
    expect(PathShape.normalize("./a/b/")).toBe(PathShape.normalize("a/b"));
    expect(PathShape.normalize("./a/b/")).toBe("a/b");
  });
});

describe("the plan's identity chain", () => {
  const slug = "d1-fixture-decision";
  const plan = doctored(PLAN, [["slug: 2026-01-15-fixture-design", `slug: ${slug}`]]);
  const chainOver = (documents: readonly IndexedDocument[]): Judge =>
    judgeOver({ registry: [rowOf("cross-doc-chain")], documents });

  it("reports slug when the only same-slug document is a decision", () => {
    const findings = chainOver([
      { rel: DECISION_PATH, slug, docType: "decision" },
      { rel: PLAN_PATH, slug, docType: "plan" },
    ]).judge(inputOf("plan", plan));
    expect(findings.map((finding) => finding.kind)).toEqual(["cross-doc-chain"]);
    expect(findings.map((finding) => finding.field)).toEqual(["slug"]);
  });

  it("passes a plan whose slug is carried by a spec", () => {
    const documents: readonly IndexedDocument[] = [
      { rel: SPEC_PATH, slug, docType: "spec" },
      { rel: PLAN_PATH, slug, docType: "plan" },
    ];
    expect(chainOver(documents).judge(inputOf("plan", plan))).toEqual([]);
  });
});

describe("the decision relation graph and its closed head", () => {
  const D1_PATH = rel("docs/kairos/decisions/d1-a.md");
  const D2_PATH = rel("docs/kairos/decisions/d2-b.md");
  const decisionOf = (slug: string, extra = ""): string =>
    [
      "---",
      "title: Decision",
      "doc-type: decision",
      "date: 2026-01-15",
      `slug: ${slug}`,
      "author: author",
      ...(extra === "" ? [] : [extra]),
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

  it("reports a supersedes cycle and keeps the clean decision neighbour silent", () => {
    const files = new Map<string, string>([
      [D1_PATH, decisionOf("d1", "supersedes: [d2]")],
      [D2_PATH, decisionOf("d2", "supersedes: [d1]")],
    ]);
    const documents: readonly IndexedDocument[] = [
      { rel: D1_PATH, slug: "d1", docType: "decision" },
      { rel: D2_PATH, slug: "d2", docType: "decision" },
    ];
    const judge = judgeOver({ registry: [rowOf("decision-relations")], files, documents });
    const cyclic = judge.judge({ docKey: "decision", path: D1_PATH, content: files.get(D1_PATH)! });
    expect(cyclic.map((finding) => finding.kind)).toEqual(["decision-relations"]);
    expect(cyclic[0]?.field).toBe("supersedes");

    const cleanFiles = new Map<string, string>([[D1_PATH, decisionOf("d1")]]);
    const clean = judgeOver({
      registry: [rowOf("decision-relations")],
      files: cleanFiles,
      documents: [{ rel: D1_PATH, slug: "d1", docType: "decision" }],
    });
    expect(
      clean.judge({ docKey: "decision", path: D1_PATH, content: cleanFiles.get(D1_PATH)! }),
    ).toEqual([]);
  });

  it("refuses a third relation word and admits the two declared relation keys together", () => {
    const third = doctored(DECISION, [
      ["slug: d1-fixture-decision", "slug: d1-fixture-decision\nextends: d2"],
    ]);
    const findings = judgeOver({ registry: [rowOf("decision-head-keys")] }).judge(
      inputOf("decision", third),
    );
    expect(findings.map((finding) => finding.field)).toEqual(["extends"]);

    const declared = doctored(DECISION, [
      ["slug: d1-fixture-decision", "slug: d1-fixture-decision\nsupersedes: []\nrelated: d2"],
    ]);
    expect(judgeOver({ registry: RULE_REGISTRY }).judge(inputOf("decision", declared))).toEqual([]);
  });
});

describe("the expand-window spelling reads as spec", () => {
  const LEGACY_SPEC = doctored(SPEC, [["doc-type: spec", "doc-type: standalone-spec"]]);

  it("admits the retired spelling and reports only the missing driven-by", () => {
    expect(judgeOver({}).judge(inputOf("spec", LEGACY_SPEC))).toEqual([]);
    const missing = doctored(LEGACY_SPEC, [["driven-by: [d1-fixture-decision]\n", ""]]);
    const findings = judgeOver({}).judge(inputOf("spec", missing));
    expect(findings.map((finding) => `${finding.kind}@${finding.field}`)).toEqual([
      "presence@driven-by",
    ]);
  });
});

describe("the identity chain over an incomplete scan", () => {
  /** A plan whose own identity pair is on disk but absent from the index — the scan discarded
   *  it, so the index's silence is not the disk's. */
  const orphan = doctored(PLAN, [
    ["slug: 2026-01-15-fixture-design", "slug: 2026-01-15-orphan-plan"],
  ]);
  const discarded = doctored(SPEC, [
    ["slug: 2026-01-15-fixture-design", "slug: 2026-01-15-orphan-plan"],
  ]);
  const files = new Map(CLEAN_FILES);
  files.set("docs/kairos/specs/discarded.md", discarded);

  it("stays silent when the scan discarded a candidate", () => {
    const judge = judgeOver({ registry: [rowOf("cross-doc-chain")], files, complete: false });
    expect(judge.judge(inputOf("plan", orphan))).toEqual([]);
  });

  it("answers the absence over a clean scan", () => {
    const judge = judgeOver({ registry: [rowOf("cross-doc-chain")], files, complete: true });
    expect(judge.judge(inputOf("plan", orphan)).map((finding) => finding.kind)).toEqual([
      "cross-doc-chain",
    ]);
  });
});

// ---------------------------------------------------------------------------
// the three clean fixtures
// ---------------------------------------------------------------------------

describe("the three clean fixtures under the shipped table", () => {
  for (const docType of Object.keys(CLEAN) as DocType[]) {
    it(`${docType}: zero findings, zero warnings`, () => {
      const documents = new Documents({
        readText: (target) => ({ kind: "read-failure", target }),
        today: "2026-01-15",
        textWriter: (target) => ({ kind: "written", target }),
        world: worldOf(),
        translate: enTranslate,
      });
      const input = inputOf(docType, CLEAN[docType]);
      expect(documents.judge(input)).toEqual([]);
      expect(documents.lintOf(input)).toEqual([]);
    });
  }

  it("answers the rule rows it judged through, and nothing else", () => {
    const documents = new Documents({
      readText: (target) => ({ kind: "read-failure", target }),
      today: "2026-01-15",
      textWriter: (target) => ({ kind: "written", target }),
      world: worldOf(),
      translate: enTranslate,
    });
    expect(documents.ruleRows()).toBe(RULE_REGISTRY);
  });
});

// ---------------------------------------------------------------------------
// the default document world
// ---------------------------------------------------------------------------

/** One `Documents` with no world injected — the construction the type still invites. */
const documentsWithoutWorld = (): Documents =>
  new Documents({
    readText: (target) => ({ kind: "read-failure", target }),
    today: "2026-01-15",
    textWriter: (target) => ({ kind: "written", target }),
    translate: enTranslate,
  });

describe("the default document world", () => {
  it("refuses one no-world finding instead of reading an empty repository", () => {
    const findings = documentsWithoutWorld().judge(inputOf("plan", PLAN));
    expect(findings).toHaveLength(1);
    expect(findings[0]?.kind).toBe("no-world");
    expect(findings[0]?.field).toBe("world");
    expect(findings[0]?.severity).toBe("block");
    expect(findings[0]?.message).toContain("document world");
  });

  it("judges the same plan clean once the world is injected", () => {
    const documents = documentsWithoutWorld();
    expect(documents.judge(inputOf("plan", PLAN)).map((finding) => finding.kind)).toEqual([
      "no-world",
    ]);
    const withWorld = new Documents({
      readText: (target) => ({ kind: "read-failure", target }),
      today: "2026-01-15",
      textWriter: (target) => ({ kind: "written", target }),
      world: worldOf(),
      translate: enTranslate,
    });
    expect(withWorld.judge(inputOf("plan", PLAN))).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// the downgrade note's display face
// ---------------------------------------------------------------------------

describe("the downgrade note", () => {
  it("prints the mark alone when the reason is owed and none is stated", () => {
    expect(regradeNote(1, [], enTranslate)).toBe(enTranslate(REGRADE_MARK));
  });

  it("prints one stated reason alone, folded onto one line", () => {
    expect(regradeNote(0, ["a · b"], enTranslate)).toBe("a; b");
    expect(regradeNote(0, ["first\nsecond"], enTranslate)).toBe("first second");
    expect(displayReason("  padded reason  ")).toBe("padded reason");
  });

  it("prints nothing at all when the round owes no reason", () => {
    expect(regradeNote(0, [], enTranslate)).toBeUndefined();
    expect(regradeNote(0, ["   "], enTranslate)).toBeUndefined();
  });

  it("joins the mark and a stated reason with the declared separator", () => {
    expect(regradeNote(1, ["late edit"], enTranslate)).toBe(
      `downgraded without a regrade reason${REGRADE_NOTE_SEPARATOR}late edit`,
    );
  });

  it("composes in exactly one place — no second copy under src/", () => {
    const engineRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
    const sourceRoot = path.join(engineRoot, "src");
    const modules = productFiles(sourceRoot).map((file) => ({
      rel: path.relative(sourceRoot, file),
      text: readFileSync(file, "utf8"),
    }));
    expect(secondHomesOf(modules)).toEqual([]);
  });

  it("is red when a render site splices the mark instead of calling the one composition", () => {
    const spliced = {
      rel: "run/surface/board.ts",
      text: 'const note = [REGRADE_MARK, reason].join("; ");',
    };
    // The natural way to write one string: no export name is mentioned, the mark's sentence
    // and the separator are spelled into the template — a second home all the same.
    const inlined = {
      rel: "run/surface/board.ts",
      text: `const note = \`downgraded without a regrade reason${REGRADE_NOTE_SEPARATOR}the reason\`;`,
    };
    const throughTheOneHome = {
      rel: "run/surface/board.ts",
      text: 'import { regradeNote } from "../../docs/judging/criteria.ts";\nconst note = regradeNote(1, reasons);',
    };
    const home = { rel: "docs/judging/criteria.ts", text: "export const REGRADE_MARK = `x`;" };
    const barrel = {
      rel: "docs/index.ts",
      text: 'export { REGRADE_MARK, regradeNote } from "./judging/criteria.ts";',
    };
    expect(secondHomesOf([spliced])).toEqual(["run/surface/board.ts"]);
    expect(secondHomesOf([inlined])).toEqual(["run/surface/board.ts"]);
    expect(secondHomesOf([throughTheOneHome, home, barrel])).toEqual([]);
  });

  it("is silent on a face that folds or joins a reason without composing the note", () => {
    // The board's `notes +M` segment is the CHILD's observations, not the downgrade note: it
    // joins them with the declared separator and folds each through the one fold. Both
    // spellings the note is built from, and no note — the composition is not what it writes.
    const childNotes = {
      rel: "run/surface/board.ts",
      text: [
        'import { displayReason, REGRADE_NOTE_SEPARATOR } from "../docs/judging/criteria.ts";',
        'const segment = notes.map((row) => REGRADE_NOTE_SEPARATOR + displayReason(row)).join("");',
      ].join("\n"),
    };
    const folded = {
      rel: "run/surface/capsule.ts",
      text: 'import { displayReason } from "../../docs/judging/criteria.ts";',
    };
    expect(secondHomesOf([childNotes, folded])).toEqual([]);
  });
});

/** The one export name a note composition cannot be built without — the mark's catalog key.
 *  Only this entry is a name needle: a module that names it either calls the one composition
 *  or builds a copy. `regradeNote` is deliberately absent — it is the ONE entry a render site
 *  calls, so its callers are not second homes. `displayReason` and `REGRADE_NOTE_SEPARATOR`
 *  are absent for the same reason one step down: they are a FOLD and a JOIN, and faces that
 *  are not the note write both. The board's `notes +M` segment is the child's observations
 *  joined with the separator and folded row by row, so those two spellings name no second
 *  home. */
const NOTE_NAMES = /\bREGRADE_MARK\b/;

/** The mark's declared VALUES — both the catalog key and its rendered `en` sentence: the
 *  second way a render site writes a copy is to spell the sentence into a template without
 *  naming any export. The sentence is read off the `en` catalog rather than retyped here, so
 *  a change to the mark moves this scan with it. The separator's `"; "` carries no letter and
 *  is punctuation the whole tree writes, so it is not a needle (see `NOTE_NAMES`). */
const NOTE_VALUES: readonly string[] = [REGRADE_MARK, enTranslate(REGRADE_MARK)].filter((value) =>
  /[A-Za-z]/.test(value),
);

/** One literal's regex source — the value is matched as the bytes it is, not as a pattern. */
const literalOf = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The needles: the export names, and every declared value that is a sentence. */
const NOTE_NEEDLES: readonly RegExp[] = [
  NOTE_NAMES,
  ...NOTE_VALUES.map((value) => new RegExp(literalOf(value))),
];

/** The modules allowed to mention those needles: the ONE home, the docs barrel that re-exports
 *  the public surface, and the declared catalog-key classification that lists the mark's key as
 *  data. Every other product module composes through `regradeNote`. */
const NOTE_HOMES: ReadonlySet<string> = new Set([
  "docs/judging/criteria.ts",
  "docs/index.ts",
  "surface/words/word-classification.ts",
]);

/** The product modules carrying a second copy of the note's composition — the one-home scan. */
const secondHomesOf = (
  modules: readonly { readonly rel: string; readonly text: string }[],
): readonly string[] =>
  modules
    .filter((module) => !NOTE_HOMES.has(module.rel))
    .filter((module) => NOTE_NEEDLES.some((needle) => needle.test(module.text)))
    .map((module) => module.rel);

/** Every non-test TypeScript file under one root — the `src/**` scan basis. */
const productFiles = (root: string): readonly string[] => {
  const out: string[] = [];
  const walk = (directory: string): void => {
    for (const name of readdirSync(directory)) {
      const full = path.join(directory, name);
      if (statSync(full).isDirectory()) {
        if (name === "__tests__" || name === "node_modules") continue;
        walk(full);
        continue;
      }
      if (name.endsWith(".ts")) out.push(full);
    }
  };
  walk(root);
  return out;
};

// ---------------------------------------------------------------------------
// the alternative surface — recommended, never required
// ---------------------------------------------------------------------------

/** The clean spec carrying the alternative surface, in its declared position. */
const WITH_ALTERNATIVES = doctored(SPEC, [
  [
    "## Constraints",
    [
      "## Rejected approaches",
      "",
      "Rejected: a second document-shape author — it competes with the generated skeleton, so",
      "two writers would classify the same section differently.",
      "",
      "## Constraints",
    ].join("\n"),
  ],
]);

/** The clean spec with its `## Constraints` section removed — the required-section arm. */
const WITHOUT_CONSTRAINTS = SPEC.replace("## Constraints\n\n- one rule\n\n", "");

describe("the alternative surface — recommended, never required", () => {
  const documents = documentsOver();

  it("judges a spec that fills the section clean", () => {
    expect(WITH_ALTERNATIVES).toContain("## Rejected approaches");
    expect(documents.judge(inputOf("spec", WITH_ALTERNATIVES))).toEqual([]);
  });

  it("judges the same document clean with the whole section gone — presence never reads it", () => {
    // The pair of the arm above: `recommended` is what makes the deletion legal, and the
    // skeleton still emits the section so the author sees the position.
    expect(SPEC).not.toContain("## Rejected approaches");
    expect(documents.judge(inputOf("spec", SPEC))).toEqual([]);
  });

  it("still reports a dropped REQUIRED section — the neighbour arm", () => {
    expect(WITHOUT_CONSTRAINTS).not.toContain("## Constraints");
    const fields = documents
      .judge(inputOf("spec", WITHOUT_CONSTRAINTS))
      .map((finding) => finding.field);
    expect(fields).toContain("## Constraints");
    expect(fields).not.toContain("## Rejected approaches");
  });
});

// ---------------------------------------------------------------------------
// the zh-CN arms — every judgment face resolves through the injected port
// ---------------------------------------------------------------------------

describe("the zh-CN judgment arms", () => {
  /** One plan whose task block declares a reserved section twice — the parse face's break. */
  const DOUBLED = doctored(PLAN, [
    ["#### Consumes", "#### Objective\n\na second objective\n\n#### Consumes"],
  ]);

  it("renders an invariant rule's finding through the injected zh-CN catalog", () => {
    const findings = judgeOver({
      registry: [rowOf("presence")],
      translate: zhTranslate,
    }).judge(inputOf("plan", doctored(PLAN, [["#### Consumes\n\nnone\n\n", ""]])));
    const clause = zhTranslate("judging.presence.clauseShape", { pattern: "^#### Consumes$" });
    expect(findings[0]?.message).toBe(
      zhTranslate("judging.presence.missingTaskField", { id: 1, key: "Consumes", clause }),
    );
    expect(findings[0]?.message).toBe(
      "任务 1 缺少 **Consumes** 字段 — 声明的形状是 ^#### Consumes$",
    );
  });

  it("renders the graph issue through the injected zh-CN catalog", () => {
    const selfLoop = [
      "---",
      "title: 'fixture'",
      "doc-type: plan",
      "---",
      "",
      "### Task 1: one",
      "",
      "#### DependsOn",
      "",
      "1",
      "",
    ].join("\n");
    expect(
      TaskGraph.parse(selfLoop, zhTranslate)
        .validate()
        .map((issue) => issue.message),
    ).toEqual([zhTranslate("judging.graph.selfLoop", { id: 1 })]);
    expect(zhTranslate("judging.graph.selfLoop", { id: 1 })).toBe("任务 1 依赖自身");
  });

  it("renders the no-world refusal through the injected zh-CN catalog", () => {
    const documents = new Documents({
      readText: (target) => ({ kind: "read-failure", target }),
      today: "2026-01-15",
      textWriter: (target) => ({ kind: "written", target }),
      translate: zhTranslate,
    });
    expect(documents.judge(inputOf("plan", PLAN))[0]?.message).toBe(zhTranslate("judging.noWorld"));
    expect(zhTranslate("judging.noWorld")).toBe(
      "判定没有通过任何文档世界读取 — 缺少注入不等于仓库干净",
    );
  });

  it("renders the doc-syntax finding through the injected zh-CN catalog", () => {
    const findings = judgeOver({ translate: zhTranslate }).judge(inputOf("plan", DOUBLED));
    expect(findings[0]?.message).toBe(
      zhTranslate("judging.docSyntax.reservedSectionRepeated", {
        id: 1,
        anchor: "#### Objective",
      }),
    );
    expect(findings[0]?.message).toBe('任务 1 多次包含保留区段 "#### Objective"');
  });

  it("renders a rule fault through the injected zh-CN catalog", () => {
    const registry: readonly RuleDeclaration[] = [
      rowFor("throwing-rule", () => new ThrowingRule() as unknown as Invariant),
    ];
    const findings = judgeOver({ registry, translate: zhTranslate }).judge(inputOf("plan", PLAN));
    expect(findings[0]?.message).toBe(
      zhTranslate("judging.ruleFault", { ruleId: "throwing-rule", detail: "a strategy broke" }),
    );
    expect(findings[0]?.message).toBe(
      "规则 throwing-rule 在判定此文档时崩溃: a strategy broke — 结论未知，而非干净",
    );
  });

  it("renders the regrade note through the injected zh-CN catalog", () => {
    expect(regradeNote(1, [], zhTranslate)).toBe("降级但未说明重评原因");
    expect(regradeNote(1, ["late edit"], zhTranslate)).toBe("降级但未说明重评原因; late edit");
    expect(regradeNote(1, [], enTranslate)).toBe("downgraded without a regrade reason");
  });

  it("renders the missing-edge lint list through the injected zh-CN catalog", () => {
    const plan = [
      "---",
      "title: Fixture plan",
      "doc-type: plan",
      "version: v0.1",
      "date: 2026-01-15",
      "slug: 2026-01-15-fixture-design",
      "---",
      "",
      "## Constraints",
      "",
      "- one rule",
      "",
      ...taskOf(1, "none"),
      "",
      ...taskOf(2, "none"),
      "",
      ...taskOf(3, "none").map((line) =>
        line === "the objective of task 3" ? "see Task 1 and Task 2 for the shape" : line,
      ),
      "",
      ...HISTORY,
    ].join("\n");
    const documents = new Documents({
      readText: (target) => ({ kind: "read-failure", target }),
      today: "2026-01-15",
      textWriter: (target) => ({ kind: "written", target }),
      world: worldOf(),
      translate: zhTranslate,
    });
    const warns = documents.lintOf(inputOf("plan", plan));
    expect(warns).toHaveLength(1);
    expect(warns[0]?.message).toBe(
      zhTranslate("judging.lint.missingEdge", { id: 3, list: "任务 1、任务 2" }),
    );
    expect(warns[0]?.message).not.toMatch(/\bTask\b/);
    expect(warns[0]?.message).not.toContain(" and ");
  });

  it("renders the late-create task list through the injected zh-CN catalog", () => {
    const bytes = planWithFiles("- Add: `a.ts`", "- Modify: `a.ts`", "- Create: `a.ts`");
    const findings = new SingleCreateInvariant().evaluate(
      judgeOver({ translate: zhTranslate }).contextOf(inputOf("plan", bytes)),
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]?.message).toBe(
      zhTranslate("judging.singleCreate.lateCreate", {
        owner: 3,
        claimed: "a.ts",
        earlier: "任务 1、任务 2",
      }),
    );
    expect(findings[0]?.message).not.toContain("task ");
    expect(findings[0]?.message).not.toContain(", ");
  });
});
