// packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts
// The judging module's pins.
//
// Three groups: the shared small pieces (a dispatch target answers as its own review kind) ·
// the completion criteria (an implement round with no commit is a violation; a review whose
// findings array is empty is APPROVED, and one that handed over no conclusion is refused by
// its own sentence) · the wave-width ceiling (an over-wide dependency layer is named, and the
// read follows the graph's own decomposition) · the task graph's four edge-failure classes and
// its wave decomposition / frontier.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { strictTranslateOf } from "../../__tests__/strict-translator.ts";
import { TARGET_TYPE_VALUES } from "../../identity/types.ts";
import {
  CompletionCriteria,
  type CompletionFacts,
  FIX_ZERO_COMMITS,
  IMPLEMENT_CARRIER_ABSENT,
  IMPLEMENT_VERIFICATION_WAVE,
  REVIEW_NO_CONCLUSION,
} from "../completion.ts";
import { reviewKindOf } from "../criteria.ts";
import { TaskGraph } from "../task-graph.ts";
import { MAX_TASKS_PER_WAVE, WaveWidth } from "../wave-width.ts";

/** The `src`-relative judging directory this file pins. */
const JUDGING_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The strict translator fixtures — a catalog lookup whose missing key throws instead of
 *  falling back to the key name. `en` pins today's bytes; `zh-CN` proves the injected port
 *  reaches every completion sentence. */
const en = strictTranslateOf("en");
const zh = strictTranslateOf("zh-CN");

/** The criteria entry, bound once so the zh-CN arms reach the same entry without a new call site. */
const judgeEntry = CompletionCriteria.judge.bind(CompletionCriteria);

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

describe("the review kind map", () => {
  it("answers every dispatch target as its own review kind", () => {
    for (const type of TARGET_TYPE_VALUES) {
      expect(reviewKindOf(type)).toBe(type);
    }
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
