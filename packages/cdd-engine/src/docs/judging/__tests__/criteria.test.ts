// packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts
// The judging tables' pins.
//
// Five groups: the lens table (every kind answers with a lens list, every label is unique, a
// stored question is never blank, and the referential question's home sits outside the engine)
// · the wave guidance's scope
// readings (the attribution clause stands byte for byte while the slice reading is added
// beside it, and the slice's admission — one segment before the slash, three written forms
// rejected — is pinned where the form is taught; arms that do not cover each other) · the completion criteria (an implement
// round with no commit is a violation; a review whose findings array is empty is APPROVED,
// and one that handed over no conclusion is refused by its own sentence) ·
// the wave-width ceiling (an over-wide dependency layer is named, and the read follows the
// graph's own decomposition) · the task graph's four edge-failure classes and its wave
// decomposition / frontier.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { strictTranslateOf } from "../../__tests__/strict-translator.ts";
import {
  CompletionCriteria,
  type CompletionFacts,
  FIX_ZERO_COMMITS,
  IMPLEMENT_CARRIER_ABSENT,
  IMPLEMENT_VERIFICATION_WAVE,
  REVIEW_NO_CONCLUSION,
} from "../completion.ts";
import {
  CRITERIA,
  CRITERIA_BODIES,
  CriteriaTiers,
  LENS_QUESTION_ROWS,
  LENS_QUESTIONS,
  ReviewCriteria,
  reviewKindOf,
} from "../criteria.ts";
import { TaskGraph } from "../task-graph.ts";
import { MAX_TASKS_PER_WAVE, WaveWidth } from "../wave-width.ts";

/** The `src`-relative judging directory this file pins. */
const JUDGING_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The `src`-relative product root — the whole tree a criterion's home is judged over, not
 *  the one slice that happens to hold the literal today. A cross-slice copy (`run/`,
 *  `surface/`, `env/`) is the likeliest second spelling, so the scan starts at `src`. */
const SRC_DIR = path.resolve(JUDGING_DIR, "../..");

/** The strict translator fixtures — a catalog lookup whose missing key throws instead of
 *  falling back to the key name. `en` pins today's bytes; `zh-CN` proves the injected port
 *  reaches every completion sentence. */
const en = strictTranslateOf("en");
const zh = strictTranslateOf("zh-CN");

/** The criteria entry, bound once so the zh-CN arms reach the same entry without a new call site. */
const judgeEntry = CompletionCriteria.judge.bind(CompletionCriteria);

/** The product scan: which non-test modules carry one literal. A `__tests__` directory is
 *  the test surface and stays outside the scan; the pin judges where the product stores a
 *  sentence, never where a test quotes it. */
class ProductScan {
  readonly #root: string;

  constructor(root: string) {
    this.#root = root;
  }

  /** The `root`-relative paths of the `.ts` modules under it whose text mentions `needle`. */
  filesMentioning(needle: string): string[] {
    const found: string[] = [];
    const walk = (directory: string): void => {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const child = path.join(directory, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== "__tests__") walk(child);
          continue;
        }
        if (!entry.name.endsWith(".ts")) continue;
        if (readFileSync(child, "utf8").includes(needle)) {
          found.push(path.relative(this.#root, child));
        }
      }
    };
    walk(this.#root);
    return found.sort();
  }
}

/** One plan body with one `### Task N:` block per entry, `deps` written as its DependsOn line. */
const planOf = (tasks: readonly { id: number; deps?: string }[]): string =>
  [
    "---",
    "title: 'fixture'",
    "doc-type: plan",
    "---",
    "",
    "## Constraints",
    "",
    "- none",
    "",
    ...tasks.flatMap((task) => [
      `### Task ${task.id}: task ${task.id}`,
      "",
      "#### Objective",
      ":::fill objective",
      "",
      "#### Files",
      ":::fill files",
      "",
      "#### Consumes",
      ":::fill consumes",
      "",
      "#### Produces",
      ":::fill produces",
      "",
      "#### Steps",
      "- :::fill step — checkable: :::fill check",
      "",
      "#### Acceptance",
      ":::fill acceptance",
      "",
      "#### DependsOn",
      task.deps ?? "none",
      "",
    ]),
    "## Change history",
    "",
    "| v0.1 | 2026-01-01 | :::fill | :::fill |",
  ].join("\n");

describe("the lens table", () => {
  it("answers every code-face kind with unique labels, and a stored question is never blank", () => {
    for (const kind of ["wave", "branch"] as const) {
      const rows = LENS_QUESTIONS.forKind(kind);
      expect(rows.length).toBeGreaterThan(0);
      const labels = rows.map((row) => row.lens);
      expect(new Set(labels).size).toBe(labels.length);
      for (const row of rows) {
        expect(row.question?.trim().length, row.id).toBeGreaterThan(0);
        expect(row.reviewKinds).toContain(kind);
      }
    }
  });

  it("answers a document kind with no lens row — that emptiness is the state, not a missing row", () => {
    // The document faces' questions live in the review procedure's branch for their type; a
    // row left here would be the second home this table just stopped being.
    for (const kind of ["spec", "plan", "charter"] as const) {
      expect(LENS_QUESTIONS.forKind(kind), kind).toEqual([]);
    }
  });

  it("stores a shared question once and expands it per kind", () => {
    const wave = LENS_QUESTIONS.forKind("wave").map((row) => row.id);
    const branch = LENS_QUESTIONS.forKind("branch").map((row) => row.id);
    expect(branch).toEqual(wave);
    // One row carries both kinds — the text is not duplicated per kind.
    const shared = LENS_QUESTIONS.of("wave", "standards");
    expect(shared.reviewKinds).toEqual(["wave", "branch"]);
    expect(shared.question).toBe(LENS_QUESTIONS.of("branch", "standards").question);
  });

  it("keeps a stored question to a node-face row, and nothing more", () => {
    // The set, never a grep: the eleven document questions left this table for the review
    // procedure, so a document row that still stores one has shipped a second copy — while a
    // node row that lost its text prints a bare `1. ` in the prompt it composes.
    const stored = LENS_QUESTION_ROWS.filter((row) => row.question !== undefined).map(
      (row) => row.id,
    );
    const nodeRows = LENS_QUESTION_ROWS.filter(
      (row) => row.reviewKinds.includes("wave") || row.reviewKinds.includes("branch"),
    ).map((row) => row.id);
    expect(stored).toEqual(nodeRows);
    expect(stored.length).toBeGreaterThan(0);
  });

  it("keeps the referential question out of the engine — its one home is the procedure", () => {
    // The `spec-consistency` question's second half ("when a document gives a reading …
    // which items does it count") now lives in the shipped `cdd-docs-review` procedure — the
    // bytes the reviewer actually answers from. Zero hits in `src` is therefore the correct
    // answer, and it stays green when that procedure rewords its own sentence.
    const marker = "which items does it count";
    expect(new ProductScan(SRC_DIR).filesMentioning(marker)).toEqual([]);
  });

  it("maps the two spec-shaped targets onto ONE kind", () => {
    expect(reviewKindOf("phase-spec")).toBe("spec");
    expect(reviewKindOf("standalone-spec")).toBe("spec");
    expect(reviewKindOf("plan")).toBe("plan");
    expect(reviewKindOf("wave")).toBe("wave");
    expect(reviewKindOf("branch")).toBe("branch");
    expect(reviewKindOf("charter")).toBe("charter");
  });

  it("projects a code-face kind's lens list, each stored question at its own number", () => {
    for (const kind of ["wave", "branch"] as const) {
      const text = CRITERIA.textOf(kind);
      expect(text).toContain(CRITERIA_BODIES[kind]);
      LENS_QUESTIONS.forKind(kind).forEach((row, index) => {
        expect(row.question, `${kind} · ${row.id} stores no question`).toBeTruthy();
        expect(text, `${kind} · ${row.id}`).toContain(`${index + 1}. ${row.question}`);
      });
    }
    // A blank body throws rather than rendering an empty criteria line.
    const empty = new ReviewCriteria({ bodies: { ...CRITERIA_BODIES, wave: " " } });
    expect(() => empty.textOf("wave")).toThrow(/blank/);
  });

  it("declares a criteria body for the two code faces alone, and names where a document one lives", () => {
    // The key set is the fact: no empty string stands where a document body used to be, and
    // the one accessor that still takes a document kind refuses by name instead of printing
    // nothing or dying on `undefined`.
    expect(Object.keys(CRITERIA_BODIES).sort()).toEqual(["branch", "wave"]);
    expect(CRITERIA.bodyOf("wave").length).toBeGreaterThan(0);
    expect(() => CRITERIA.bodyOf("plan")).toThrow(/kairos:cdd-docs-review/g);
  });
});

describe("the code-documentation criteria", () => {
  const READABILITY_QUESTION =
    "Does this change make a reader learn the behaviour only from comments or prose?";

  it("narrows the expression-only exemption to naming and layout inside one file", () => {
    const body = CriteriaTiers.of("expression-only").body;
    // Self-consistent naming and layout inside one file remain notes.
    expect(body).toContain("naming");
    expect(body).toContain("layout");
    expect(body).toContain("`notes`");
    // The old blanket exemption over comment wording is gone: a restating comment and a
    // behaviour a reader learns only from comments or prose are no longer notes.
    expect(body).not.toContain("comment wording");
    expect(body).toContain("restates its code");
    expect(body).toContain("only from a comment or prose");
    expect(body).toContain("outside this exemption");
  });

  it("declares prose-restates-code as a filled warn row beside debt-consequence", () => {
    const row = CriteriaTiers.of("prose-restates-code");
    expect(row.tier).toBe("warn");
    expect(row.face).toBe("numbered");
    expect(row.body.trim().length).toBeGreaterThan(0);
    expect(row.duty.trim().length).toBeGreaterThan(0);
    expect(row.counterExample.trim().length).toBeGreaterThan(0);
    expect(row.body).toContain("restates what its code already says");
    expect(row.body).toContain("debt-consequence");
    // The drifted-comment instance stays with debt-consequence, unchanged.
    expect(CriteriaTiers.of("debt-consequence").body).toContain("a stale docstring");
  });

  it("adds the readability lens question to both code kinds under its own lens", () => {
    for (const kind of ["wave", "branch"] as const) {
      const row = LENS_QUESTIONS.of(kind, "readability");
      expect(row.id).toBe("readability-lens");
      expect(row.reviewKinds).toEqual(["wave", "branch"]);
      expect(row.face).toBe("numbered");
      expect(row.question).toBe(READABILITY_QUESTION);
      expect(CRITERIA.textOf(kind)).toContain(READABILITY_QUESTION);
    }
    // The ask is an added row, not a rewrite of the standards question.
    expect(LENS_QUESTIONS.of("wave", "standards").question).toContain(
      "Does the change break the repository's own standard",
    );
  });
});

describe("the wave guidance's scope readings", () => {
  /** The attribution clause the wave body carries — the half the slice reading is a delta
   *  beside, never a replacement for. Byte for byte, because the reviewed intent exemption
   *  is the arm spec ⑮'s out-of-scope case relies on. */
  const ATTRIBUTION =
    "every changed file must fall within the wave brief's file surface (`**Files:**` seams) or be attributable to the plan / reviewed intent; an unattributable changed file is a candidate finding";

  /** The delta's own sentence — a declared slice token widens the brief's file surface to
   *  the subtree beneath it. */
  const SLICE_READING = "makes the declared surface the whole subtree beneath it";

  /** The admission the slice sentence teaches — the positive condition `#sliceOf` reads
   *  before it answers a prefix: a trailing `/` behind a segment, never the bare one. */
  const SLICE_SEGMENT = "a trailing `/` sits behind at least one non-empty segment";

  /** The same admission's three rejections, named where the form is taught — the engine
   *  admits none of them, so the guidance must not call them declarations. */
  const SLICE_REJECTIONS =
    "the bare `/`, an empty segment (`docs//`) and a pattern (`<slug>/`) declare no slice";

  it("keeps the attribution clause byte for byte", () => {
    // Its own arm: deleting the slice sentence leaves this one green.
    expect(CRITERIA_BODIES.wave).toContain(ATTRIBUTION);
  });

  it("names the declared slice token's subtree as the surface", () => {
    // Its own arm: rewording the attribution clause leaves this one green.
    expect(CRITERIA_BODIES.wave).toContain(SLICE_READING);
  });

  it("reads a slice only behind at least one non-empty segment", () => {
    // Its own arm: the positive condition the slice read answers before any prefix — the
    // guidance teaches the machine's form rather than "anything ending in /".
    expect(CRITERIA_BODIES.wave).toContain(SLICE_SEGMENT);
  });

  it("names the three written forms its slice read rejects", () => {
    // Its own arm: `SingleCreateInvariant` keeps the three rejections (`/`, an empty segment,
    // a pattern) out of the domain in judging.test.ts; this arm holds the guidance to the
    // same three, so an author reading the criteria can predict the machine.
    expect(CRITERIA_BODIES.wave).toContain(SLICE_REJECTIONS);
  });
});

describe("the completion criteria", () => {
  /** The group's dispatch baseline every case measures against — the sha a zero-commit
   *  refusal has to name. */
  const BASELINE = "4f1c2ab";

  /** A round's fact record — a plain implement round that wrote its carrier unless a case
   *  overrides a cell. `concluded` defaults to `true` because every judge case below hands
   *  over a carrier that declared its slot; the arm that hands nothing over states `false`. */
  const factsOf = (over: Partial<CompletionFacts> = {}): CompletionFacts => ({
    commits: 0,
    groupBase: BASELINE,
    carrierWritten: true,
    concluded: true,
    findings: null,
    waveTasks: [],
    emptyFileTasks: new Set(),
    evidenceOk: false,
    ...over,
  });

  it("fails an implement round that committed nothing, naming its baseline", () => {
    // Byte-exact: the refusal prints the group's baseline sha, so an operator reads which
    // HEAD the round left untouched.
    expect(CompletionCriteria.judge("implement", factsOf(), en)).toEqual({
      kind: "violation",
      message: `the group committed nothing since its baseline ${BASELINE}`,
    });
    expect(CompletionCriteria.judge("implement", factsOf({ commits: 2 }), en)).toEqual({
      kind: "done",
      observations: [],
    });
    // A group with no baseline has no HEAD to measure against — refusing is the only
    // honest answer (an unmeasurable round must not read as an empty one).
    expect(CompletionCriteria.judge("implement", factsOf({ groupBase: null }), en)).toEqual({
      kind: "violation",
      message: expect.stringContaining("carries no dispatch baseline"),
    });
  });

  it("refuses a null commit count as an unmeasured baseline, never as zero commits", () => {
    // A document line reads no commit coordinate at all, and a group with no baseline measured
    // none: both reach the criterion as null, and neither may read as the zero-commit refusal.
    const unmeasured = CompletionCriteria.judge("implement", factsOf({ commits: null }), en);
    expect(unmeasured.kind).toBe("violation");
    if (unmeasured.kind !== "violation") return;
    expect(unmeasured.message).toContain("carries no dispatch baseline");
    expect(unmeasured.message).not.toContain("committed nothing");
  });

  it("emits FIX_ZERO_COMMITS only on a measured zero — null is no observation", () => {
    const judged = (commits: number | null) =>
      CompletionCriteria.judge(
        "fix",
        factsOf({ commits, dispositions: { "1": { status: "fixed" } }, requested: [{}] }),
        en,
      );
    const observed = judged(0);
    expect(observed.kind).toBe("done");
    if (observed.kind !== "done") return;
    expect(observed.observations.map((row) => row.message)).toContain(en(FIX_ZERO_COMMITS));
    // Null is the document line's unmeasured cell: the fix round is still judged on its
    // dispositions, and no zero-commit observation may stand in for a count nobody read.
    const unmeasured = judged(null);
    expect(unmeasured.kind).toBe("done");
    if (unmeasured.kind !== "done") return;
    expect(unmeasured.observations.map((row) => row.message)).not.toContain(en(FIX_ZERO_COMMITS));
  });

  it("books a committed implement round's absent carrier instead of gating it", () => {
    // An implement round is judged by its COMMITS: a round that wrote no handoff draft
    // still concludes, and the missing carrier lands as a soft observation.
    expect(
      CompletionCriteria.judge("implement", factsOf({ commits: 1, carrierWritten: false }), en),
    ).toEqual({
      kind: "done",
      observations: [{ grade: "soft", message: en(IMPLEMENT_CARRIER_ABSENT) }],
    });
  });

  it("finishes a zero-diff verification wave on its green evidence", () => {
    // A verification wave declares an empty `Files` on EVERY task, so it changes nothing by
    // design and commits nothing — its green evidence is the round's completion. Every other
    // zero-commit round keeps the `committed nothing` refusal (P30 §2.4).
    const verification = { waveTasks: [1, 2], emptyFileTasks: new Set([1, 2]) };
    expect(
      CompletionCriteria.judge("implement", factsOf({ ...verification, evidenceOk: true }), en),
    ).toEqual({
      kind: "done",
      observations: [{ grade: "soft", message: en(IMPLEMENT_VERIFICATION_WAVE) }],
    });
    // The verification booking sits before the absent-carrier booking — one order, so a
    // completed round's observation list is the same on every read.
    expect(
      CompletionCriteria.judge(
        "implement",
        factsOf({ ...verification, evidenceOk: true, carrierWritten: false }),
        en,
      ),
    ).toEqual({
      kind: "done",
      observations: [
        { grade: "soft", message: en(IMPLEMENT_VERIFICATION_WAVE) },
        { grade: "soft", message: en(IMPLEMENT_CARRIER_ABSENT) },
      ],
    });
    expect(
      CompletionCriteria.judge("implement", factsOf({ ...verification, evidenceOk: false }), en),
    ).toEqual({
      kind: "violation",
      message: expect.stringContaining("a verification wave still owes green evidence"),
    });
    // A wave whose empty-`Files` set is a mere SUBSET of its own task ids is not a
    // verification wave, and a wave key that names no task is never one (the vacuous read).
    expect(
      CompletionCriteria.judge(
        "implement",
        factsOf({ waveTasks: [1, 2], emptyFileTasks: new Set([1]), evidenceOk: true }),
        en,
      ),
    ).toEqual({ kind: "violation", message: expect.stringContaining("committed nothing") });
    expect(
      CompletionCriteria.judge("implement", factsOf({ waveTasks: [], evidenceOk: true }), en),
    ).toEqual({ kind: "violation", message: expect.stringContaining("committed nothing") });
    // Commits decide first: a wave that also committed is done on its commits.
    expect(
      CompletionCriteria.judge("implement", factsOf({ commits: 1, evidenceOk: false }), en),
    ).toEqual({ kind: "done", observations: [] });
  });

  it("accepts an EMPTY findings array as the review's APPROVED conclusion", () => {
    expect(CompletionCriteria.judge("review", factsOf({ findings: [] }), en)).toEqual({
      kind: "done",
      observations: [],
    });
    expect(CompletionCriteria.judge("review", factsOf({ findings: [{}] }), en)).toEqual({
      kind: "done",
      observations: [],
    });
  });

  it("refuses a round that handed over no conclusion, whatever the carrier did", () => {
    // ONE sentence for the three ways the conclusion cell can be false: the coordinate
    // resolved nothing, the bytes did not parse, or the parsed draft declared no slot. The
    // operator's question is the same in all three — nothing was closed out.
    for (const over of [
      { concluded: false, findings: null },
      { concluded: false, findings: [] },
    ]) {
      expect(CompletionCriteria.judge("review", factsOf(over), en)).toEqual({
        kind: "violation",
        message: en(REVIEW_NO_CONCLUSION),
      });
    }
    // The retired sentence — the old read asked the disk, this one asks the cell.
    expect(en(REVIEW_NO_CONCLUSION)).toBe(
      "the round handed over no conclusion in the shape it declared",
    );
    expect(en(REVIEW_NO_CONCLUSION)).not.toContain("persisted no judge carrier");
  });

  it("renders every completion sentence through the injected zh-CN catalog", () => {
    const committed = judgeEntry("implement", factsOf(), zh);
    expect(committed).toEqual({
      kind: "violation",
      message: zh("judging.completion.groupCommittedNothing", { base: BASELINE }),
    });
    expect(committed.kind === "violation" ? committed.message : "").toBe(
      "该组自基线 4f1c2ab 以来没有任何提交",
    );
    const carried = judgeEntry("implement", factsOf({ commits: 1, carrierWritten: false }), zh);
    expect(carried).toEqual({
      kind: "done",
      observations: [{ grade: "soft", message: zh(IMPLEMENT_CARRIER_ABSENT) }],
    });
    expect(en(IMPLEMENT_CARRIER_ABSENT)).toBe(
      "the implement round wrote no handoff carrier — the round is judged by its commits, not by its draft",
    );
    expect(zh(REVIEW_NO_CONCLUSION)).toBe("该轮未按声明的形状交出结论");
    expect(judgeEntry("review", factsOf({ concluded: false }), zh)).toEqual({
      kind: "violation",
      message: zh(REVIEW_NO_CONCLUSION),
    });
  });

  it("answers every declared verb, and throws at lookup for one outside the registry", () => {
    // The three declared verbs each carry their own criterion. The throw is still the behaviour
    // for a word outside them — a dispatch of an unported verb can never read as "done".
    for (const verb of ["implement", "review", "fix"] as const) {
      expect(() => CompletionCriteria.of(verb, en)).not.toThrow();
    }
    expect(() => CompletionCriteria.of("publish" as unknown as "fix", en)).toThrow(
      /no completion criterion/,
    );
  });
});

describe("the task graph", () => {
  it("names an over-wide dependency layer and reads the graph's own decomposition", () => {
    // Four tasks with no dependency between them are ONE batch of four — the ceiling is
    // three, so the read names that batch and its tasks.
    const graph = TaskGraph.parse(planOf([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]), en);
    expect(graph.batches()).toEqual([[1, 2, 3, 4]]);
    expect(MAX_TASKS_PER_WAVE).toBe(3);
    const wide = new WaveWidth(graph).violations();
    expect(wide).toHaveLength(1);
    expect(wide[0]?.tasks).toEqual([1, 2, 3, 4]);
    expect(WaveWidth.lineOf(wide[0] as never)).toContain("4 tasks");

    // A different edge set changes the read: chaining the four tasks yields four batches of
    // one, so nothing is over-wide.
    const chained = TaskGraph.parse(
      planOf([{ id: 1 }, { id: 2, deps: "1" }, { id: 3, deps: "2" }, { id: 4, deps: "3" }]),
      en,
    );
    expect(chained.batches()).toEqual([[1], [2], [3], [4]]);
    expect(new WaveWidth(chained).fits()).toBe(true);
  });

  it("holds no second decomposition — it reads the batches it is handed", () => {
    // A structural stand-in proves the read calls the graph's own `batches()`: the ceiling's
    // answer moves with the stand-in, so a private wave derivation here would show.
    const stand = { batches: () => [[7, 8, 9, 10]] } as unknown as TaskGraph;
    expect(new WaveWidth(stand).violations()).toEqual([{ wave: 1, tasks: [7, 8, 9, 10] }]);
    expect(readFileSync(path.join(JUDGING_DIR, "wave-width.ts"), "utf8")).toContain("batches()");
  });

  it("reports the four edge-failure classes on their own arms", () => {
    const selfLoop = TaskGraph.parse(planOf([{ id: 1, deps: "1" }]), en);
    expect(selfLoop.validate().map((issue) => issue.kind)).toContain("self-loop");
    expect(TaskGraph.detailLine(selfLoop.validate()[0] as never)).toContain("self-loop@T1:");

    const missing = TaskGraph.parse(planOf([{ id: 1, deps: "9" }]), en);
    expect(missing.validate().map((issue) => issue.kind)).toContain("missing-id");
    // A phantom edge leaves its task unwaved — the derivation halts, it never recurses.
    expect(missing.batches()).toEqual([]);

    const cycle = TaskGraph.parse(
      planOf([
        { id: 1, deps: "2" },
        { id: 2, deps: "1" },
      ]),
      en,
    );
    const cycleIssue = cycle.validate().find((issue) => issue.kind === "cycle");
    expect(cycleIssue).toBeDefined();
    expect(TaskGraph.detailLine(cycleIssue as never)).toContain(
      "a directed dependency cycle closes over task 1",
    );

    const edgeLess = TaskGraph.parse(
      [
        "---",
        "title: 'x'",
        "doc-type: plan",
        "---",
        "",
        "### Task 1: t",
        "",
        "#### Objective",
        "x",
        "",
      ].join("\n"),
      en,
    );
    expect(edgeLess.validate().map((issue) => issue.kind)).toContain("missing-edge");
  });

  it("spells every issue sentence the blocked face prints, byte for byte", () => {
    // `detailLine` is the ONE author of the CDD_BLOCKED detail row, and the corpus records no
    // graph-issue refusal — so this pin is the only thing standing between the message cell
    // and a silent reword that no byte face would catch.
    const lines = (graph: TaskGraph): readonly string[] =>
      graph.validate().map((issue) => TaskGraph.detailLine(issue));
    expect(
      lines(
        TaskGraph.parse(
          ["---", "title: 'x'", "doc-type: plan", "---", "", "### Task 1: t", ""].join("\n"),
          en,
        ),
      ),
    ).toEqual(["missing-edge@T1: task 1 declares no **DependsOn** edge"]);
    expect(lines(TaskGraph.parse(planOf([{ id: 1, deps: "9" }]), en))).toEqual([
      "missing-id@T1: task 1 depends on unregistered task 9",
    ]);
    expect(lines(TaskGraph.parse(planOf([{ id: 1, deps: "1" }]), en))).toEqual([
      "self-loop@T1: task 1 depends on itself",
    ]);
    expect(
      lines(
        TaskGraph.parse(
          planOf([
            { id: 1, deps: "2" },
            { id: 2, deps: "1" },
          ]),
          en,
        ),
      ),
    ).toEqual([
      "cycle@T1: a directed dependency cycle closes over task 1: task dependencies must form a DAG",
    ]);
  });

  it("derives waves topologically and moves the frontier with the done set", () => {
    const graph = TaskGraph.parse(
      planOf([{ id: 1 }, { id: 2 }, { id: 3, deps: "1,2" }, { id: 4, deps: "3" }]),
      en,
    );
    expect(graph.batches()).toEqual([[1, 2], [3], [4]]);
    // Every batch is internally independent — the topological property, one assertion.
    for (const batch of graph.batches()) {
      for (const id of batch) {
        expect(graph.depsOf(id).some((dep) => batch.includes(dep))).toBe(false);
      }
    }
    expect(graph.frontier(new Set())).toEqual([1, 2]);
    expect(graph.frontier(new Set([1, 2]))).toEqual([3]);
    expect(graph.frontier(new Set([1, 2, 3, 4]))).toEqual([]);
  });

  it("renders graph issue messages through the injected zh-CN catalog", () => {
    const graph = TaskGraph.parse(planOf([{ id: 1, deps: "1" }]), zh);
    expect(graph.validate().map((issue) => issue.message)).toEqual([
      zh("judging.graph.selfLoop", { id: 1 }),
    ]);
    expect(zh("judging.graph.selfLoop", { id: 1 })).toBe("任务 1 依赖自身");
  });
});
