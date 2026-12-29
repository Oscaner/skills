// packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts
// The fact layer's pins.
//
// Six groups of facts are pinned here, one per recorded thing the ledger owns: the round
// identity's injectivity · the wave line's closure and its historical snapshot · the
// document line's `doc_hash` and its batch · the reviewed digest's drift read · the
// artifact identity's derived name and refused duplicate · the frozen document's write-back.
// Then the two carrier-side faces: the carrier-integrity line (one spelling, two readers) and
// the artifact read (four states, one source). Finally the observation and orphan faces, and
// the slice's own boundary — `run/ledger` imports no later segment and touches no filesystem.
//
// Every case drives a real `Workspace` over a temp git tree: "all records land through
// `env.workspace`" is only a fact if the writes are the workspace's own.

import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { RepoRoot } from "../../../env/paths/root.ts";
import { WorkspaceRoot } from "../../../env/workspace/workspace.ts";
import { ArtifactReads } from "../artifact-reads.ts";
import { ArtifactIdentity, Artifacts } from "../artifacts.ts";
import { CarrierLine, CarrierMismatchError } from "../carrier-line.ts";
import { RoundIdentity } from "../identity.ts";
import {
  type EndedCause,
  Ledger,
  type NodeRound,
  type RoundLogTail,
  type RoundRecord,
  type RoundViolation,
  type StopWord,
} from "../ledger.ts";
import { ReviewedIdentity } from "../reviewed.ts";

/** The `src`-relative directory this file pins. */
const LEDGER_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** A fixed clock — the workspace's injected one (the ledger reads no clock itself). */
const FIXED_NOW = 1_700_000_000_000;

/** The temp repos this file made, removed after every case. */
const created: string[] = [];

/** A temp directory initialised as a git working tree. */
const tempRepo = (prefix: string): string => {
  const directory = realpathSync(mkdtempSync(path.join(tmpdir(), prefix)));
  created.push(directory);
  spawnSync("git", ["init", "-q"], { cwd: directory });
  return directory;
};

/** One ledger over a temp repo's `p9` workspace, with the workspace listing injected. */
const fixture = () => {
  const repo = tempRepo("ledger-");
  const workspace = new WorkspaceRoot({
    basis: RepoRoot.of(repo),
    now: () => FIXED_NOW,
    baseName: "base.json",
  }).at("p9");
  const names = (): readonly string[] =>
    existsSync(workspace.path) ? readdirSync(workspace.path) : [];
  const artifacts = new Artifacts();
  return { repo, workspace, names, artifacts, ledger: new Ledger({ workspace, names, artifacts }) };
};

/** One round's verdict — the completion flag the crash predicate reads. */
const verdict = (targetAction: boolean) => ({ treeClean: targetAction, targetAction });

/** One hard violation — the crash predicate's second cell. */
const hard = (cause: string) => ({ grade: "hard" as const, cause, message: `${cause} happened` });

afterEach(() => {
  for (const directory of created.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("the round identity", () => {
  it("keys one cell per (line, op, cycle, attempt) and never doubles a re-record", () => {
    const { ledger } = fixture();
    ledger.recordRound("tasks-1", { op: "implement", cycle: 1, attempt: 1 });
    ledger.recordRound("tasks-1", {
      op: "implement",
      cycle: 1,
      attempt: 1,
      carrierDigest: "d0",
    });
    const same = ledger.rounds("tasks-1");
    // The same coordinate twice is ONE cell — the second record replaced the first.
    expect(same).toHaveLength(1);
    expect(same[0]?.carrierDigest).toBe("d0");
    // A different attempt is a different round.
    ledger.recordRound("tasks-1", { op: "implement", cycle: 1, attempt: 2 });
    expect(ledger.rounds("tasks-1")).toHaveLength(2);
    // A different cycle is a different round too, and the order is the round sequence.
    ledger.recordRound("tasks-1", { op: "implement", cycle: 2, attempt: 1 });
    expect(ledger.rounds("tasks-1").map((record) => record.cycle)).toEqual([1, 1, 2]);
  });

  it("gives four different coordinates four different keys", () => {
    const base = { line: "tasks-1", op: "implement", cycle: 1, attempt: 1 } as const;
    const keys = [
      new RoundIdentity(base),
      new RoundIdentity({ ...base, op: "review" }),
      new RoundIdentity({ ...base, cycle: 2 }),
      new RoundIdentity({ ...base, attempt: 2 }),
    ].map((identity) => identity.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("refuses a coordinate outside the declared vocabulary", () => {
    expect(() => new RoundIdentity({ line: "", op: "implement", cycle: 1, attempt: 1 })).toThrow(
      /empty line/,
    );
    expect(
      () => new RoundIdentity({ line: "tasks-1", op: "wat" as never, cycle: 1, attempt: 1 }),
    ).toThrow(/not a declared round op/);
    expect(
      () => new RoundIdentity({ line: "tasks-1", op: "implement", cycle: 0, attempt: 1 }),
    ).toThrow(/positive integer/);
  });
});

describe("the two round cells", () => {
  it("passes `end` and `docGrowth` from the init through the record literal", () => {
    const { ledger } = fixture();
    const end = {
      cause: "over-budget" as const,
      logPath: ".kairos/cdd/p9/tasks-1-implement-1.log",
      logTail: { kind: "tail" as const, lines: ["one", "two"] },
    };
    ledger.recordRound("tasks-1", {
      op: "implement",
      cycle: 1,
      end,
      docGrowth: { added: 12, removed: 3 },
    });
    // The record is read BACK from the workspace document, so these are the persisted cells.
    const [record] = ledger.rounds("tasks-1");
    expect(record?.end).toEqual(end);
    expect(record?.docGrowth).toEqual({ added: 12, removed: 3 });
  });

  it("leaves an unsupplied cell ABSENT — no derivation, no backfill", () => {
    const { ledger } = fixture();
    // One cell supplied, the other not: only the second is a missing key.
    ledger.recordRound("tasks-1", {
      op: "implement",
      cycle: 1,
      docGrowth: { added: 1, removed: 0 },
    });
    const [record] = ledger.rounds("tasks-1");
    expect(record?.end).toBeUndefined();
    // The KEY is absent, not null-filled: presence is the whole fact this column carries.
    expect(record !== undefined && "end" in record).toBe(false);
    expect(record?.docGrowth).toEqual({ added: 1, removed: 0 });
  });

  it("declares exactly six ended causes, none of them a verdict word", () => {
    // The pin is the TYPE, not a copy of it: `satisfies Record<EndedCause, true>` demands one
    // row per member and admits no row outside the union, so a seventh word (or a member the
    // set drops) breaks `tsc` instead of silently outliving this table.
    const causes = {
      completed: true,
      "child-exit": true,
      "spawn-failure": true,
      "over-budget": true,
      stalled: true,
      signal: true,
    } satisfies Record<EndedCause, true>;
    expect(Object.keys(causes)).toHaveLength(6);
    // `blocked` answers WHETHER the round passed, not HOW it stopped — it is not a cause.
    // @ts-expect-error — the closed set refuses the verdict vocabulary.
    const verdictWord: EndedCause = "blocked";
    expect(verdictWord).toBe("blocked");
  });

  it("carries the log tail's two facts apart — a read tail and an unreadable one", () => {
    const read: RoundLogTail = { kind: "tail", lines: [] };
    const unreadable: RoundLogTail = { kind: "unreadable" };
    expect(read.kind).toBe("tail");
    expect(unreadable.kind).toBe("unreadable");
    // A bare string list cannot answer "could not read" — the second fact needs its own arm.
    // @ts-expect-error — `readonly string[]` is no longer a legal tail.
    const bare: RoundLogTail = [];
    expect(bare).toEqual([]);
  });

  it("declares the crash words as its own closed set — `completed` is not one of them", () => {
    // The pin is the TYPE: one row per member, no row outside it. A word dropped from the set,
    // or a seventh added, breaks `tsc` instead of outliving the table.
    const words = {
      "child-exit": true,
      "spawn-failure": true,
      "over-budget": true,
      stalled: true,
      signal: true,
      "round-blocked": true,
      "contract-violation": true,
    } satisfies Record<StopWord, true>;
    expect(Object.keys(words)).toHaveLength(7);
    // A round that ran to the end has no stop word: the record side's own refusal word catches
    // its first cell, which is why the ended set's `completed` cannot be written here.
    // @ts-expect-error — `completed` answers HOW a round stopped, and it did not stop.
    const completed: StopWord = "completed";
    expect(completed).toBe("completed");
  });
});

describe("the wave line", () => {
  it("answers no snapshot while open and the recorded set once closed — written once", () => {
    const { ledger } = fixture();
    ledger.recordRound("tasks-1,2", { op: "implement", cycle: 1, attempt: 1 });
    expect(ledger.waveLines()[0]?.planTasks).toBeNull();
    expect(ledger.planTasksOf("tasks-1,2")).toBeNull();
    ledger.closeWave("tasks-1,2", [1, 2]);
    expect(ledger.planTasksOf("tasks-1,2")).toEqual([1, 2]);
    // The snapshot is historical: a later closure never rewrites it.
    ledger.closeWave("tasks-1,2", [1, 2, 3]);
    expect(ledger.planTasksOf("tasks-1,2")).toEqual([1, 2]);
    expect(ledger.waveLines()[0]?.taskIds).toEqual([1, 2]);
  });

  it("keeps the three line kinds apart", () => {
    const { ledger } = fixture();
    ledger.recordRound("tasks-1", { op: "implement", cycle: 1, attempt: 1 });
    ledger.recordRound("plan", { op: "review", cycle: 1, attempt: 1 });
    ledger.recordRound("branch", { op: "review", cycle: 1, attempt: 1 });
    expect(ledger.waveLines().map((line) => line.line)).toEqual(["tasks-1"]);
    expect(ledger.docLines().map((line) => line.line)).toEqual(["plan"]);
    expect(ledger.branchLine()?.line).toBe("branch");
  });
});

/** The document one `phase-spec` line reviews — the coordinate its cell records. */
const SPEC_DOC = "docs/kairos/specs/p9-design.md";

/** The document one `plan` line reviews. */
const PLAN_DOC = "docs/kairos/plans/p9.md";

describe("the document review line", () => {
  it("carries the reviewed digest and increments its batch per review", () => {
    const { ledger, workspace } = fixture();
    ledger.recordDocReview("phase-spec", SPEC_DOC, "the body as reviewed");
    const first = ledger.docLines()[0];
    expect(first?.docHash).toBe(ReviewedIdentity.hashOf("the body as reviewed"));
    expect(first?.batch).toBe(1);
    // The SECOND review hands over DIFFERENT bytes: `doc_hash` is the newest reviewed
    // digest (each review rewrites it, frozen between reviews), so the drift read answers
    // against v2 — a write-once cell would keep answering against v1.
    ledger.recordDocReview("phase-spec", SPEC_DOC, "the body as re-reviewed");
    const second = ledger.docLines()[0];
    expect(second?.batch).toBe(2);
    expect(second?.docHash).toBe(ReviewedIdentity.hashOf("the body as re-reviewed"));
    expect(ledger.docDriftOf("phase-spec", "the body as re-reviewed")).toBe("same");
    expect(ledger.docDriftOf("phase-spec", "the body as reviewed")).toBe("drift");
    // The row's own persisted cell IS the digest — one fact, one home, in the frozen
    // document's reviewed-revision cell. The frozen cell's own basis is sha1: the engine
    // that shipped before this tree digested with sha1 and compares a 40-hex cell against
    // its own sha1, so a record written on another basis would read as a moved document on
    // that engine's next run.
    const raw = JSON.parse(readFileSync(workspace.resolve(Ledger.FILE), "utf8"));
    expect(raw.waves[0].reviewedRevision.doc_hash).toBe(
      ReviewedIdentity.hashOf("the body as re-reviewed"),
    );
    expect(raw.waves[0].reviewedRevision.doc_hash).toMatch(/^[0-9a-f]{40}$/);
    // The cell's OTHER layer is the reviewed input's path — every cell the shipped engine
    // wrote holds one, and `ReviewedFacts.path` promises one. A line word here would make
    // the column carry two meanings (the shipped rows' paths beside this tree's words) and
    // would leave an identity derived from the document's path unable to match its own row.
    expect(raw.waves[0].reviewedRevision.doc).toBe(SPEC_DOC);
    expect(
      ledger
        .reviewedOf("phase-spec")
        ?.sameAs(ReviewedIdentity.record("document", SPEC_DOC, "the body as re-reviewed")),
    ).toBe(true);
  });

  it("moves the digest a fix produced without opening a review batch", () => {
    const { ledger, workspace } = fixture();
    ledger.recordDocReview("phase-spec", SPEC_DOC, "the body as reviewed");
    // A fix edits the document it judges: the recorded digest follows its bytes, but the
    // line's review-batch counter counts reviews — one review plus one fix is ONE batch.
    ledger.recordReviewedDoc("phase-spec", SPEC_DOC, "the body after the fix");
    const line = ledger.docLines()[0];
    expect(line?.docHash).toBe(ReviewedIdentity.hashOf("the body after the fix"));
    expect(line?.batch).toBe(1);
    expect(ledger.docDriftOf("phase-spec", "the body after the fix")).toBe("same");
    // The SECOND writer carries the same coordinate layer as the first: the cell's path is
    // the document the round edited, never the line's word. The persisted row is where this
    // is judged — the two writers are one column, and a word in either leaves it with two
    // meanings.
    const raw = JSON.parse(readFileSync(workspace.resolve(Ledger.FILE), "utf8"));
    expect(raw.waves[0].reviewedRevision.doc).toBe(SPEC_DOC);
    expect(ledger.reviewedOf("phase-spec")?.path).toBe(SPEC_DOC);
    expect(ledger.reviewedOf("phase-spec")?.kind).toBe("document");
  });

  it("answers `same` for the reviewed bytes and `drift` once the document moved", () => {
    const { ledger } = fixture();
    ledger.recordDocReview("plan", PLAN_DOC, "plan v1");
    expect(ledger.docDriftOf("plan", "plan v1")).toBe("same");
    expect(ledger.docDriftOf("plan", "plan v2")).toBe("drift");
    // An unrecorded line lands no judgment at all — absent facts stay absent.
    expect(ledger.docDriftOf("charter", "anything")).toBeNull();
  });

  it("records the digest a wave line reviewed and reads it back", () => {
    const { ledger, workspace } = fixture();
    const reviewed = ReviewedIdentity.record(
      "brief",
      "docs/kairos/plans/p39.md",
      "task-only bytes",
    );
    ledger.recordReviewed("tasks-7,8,9", reviewed);
    expect(ledger.reviewedOf("tasks-7,8,9")?.sameAs(reviewed)).toBe(true);
    // The cell's coordinate layer is the PLAN the task-only brief renders from — the layer
    // every cell the shipped engine wrote holds (its writer booked
    // `briefRevision(plan, …)`, the plan path), never the landed carrier's own name for one
    // dispatch (`tasks-18-brief.md`). A carrier name here would leave one column with two
    // meanings and leave `sameAs` unable to recognise the same brief across engines.
    const raw = JSON.parse(readFileSync(workspace.resolve(Ledger.FILE), "utf8"));
    expect(raw.waves[0].reviewedRevision.plan).toBe("docs/kairos/plans/p39.md");
    expect(ledger.reviewedOf("tasks-7,8,9")?.driftFrom("task-only bytes")).toBe("same");
    expect(ledger.reviewedOf("tasks-7,8,9")?.driftFrom("edited")).toBe("drift");
    expect(ledger.reviewedOf("tasks-1")).toBeNull();
  });
});

describe("the frozen progress document", () => {
  /** One round record, as the shipped engine's document holds it. */
  const round = (op: "implement" | "review" | "fix"): RoundRecord => ({
    op,
    cycle: 1,
    attempt: 1,
    dispatchBase: null,
    verdict: verdict(true),
    violations: [],
    carrierDigest: null,
  });

  /** The document the shipped engine writes — what every consumer workspace holds and what
   *  the corpus fixtures declare. */
  const frozen = () => ({
    plan: "docs/kairos/plans/p9.md",
    timeoutCount: 0,
    engineSelfWrittenCount: 2,
    engineRecoveryCount: 0,
    harnessAbortCount: 0,
    waves: [
      {
        wave: "1",
        rounds: [round("implement"), round("review")],
        reviewedRevision: {
          kind: "brief-revision",
          plan: "docs/kairos/plans/p9.md",
          brief_hash: "cafe",
        },
        planTasks: [1],
      },
      { wave: "branch", rounds: [round("review")] },
    ],
  });

  it("reads the rows, rounds and cells the shipped engine wrote", () => {
    // A reader of its own shape would answer null here and reset the history of every legal
    // tree — the wave key is the task GROUP, so the row folds back to the line word.
    const { ledger, workspace } = fixture();
    workspace.writeJson(Ledger.FILE, frozen());
    const document = ledger.read();
    expect(document?.engineSelfWrittenCount).toBe(2);
    expect(ledger.waveLines().map((line) => line.line)).toEqual(["tasks-1"]);
    expect(ledger.waveLines()[0]?.taskIds).toEqual([1]);
    expect(ledger.waveLines()[0]?.rounds.map((entry) => entry.op)).toEqual(["implement", "review"]);
    expect(ledger.planTasksOf("tasks-1")).toEqual([1]);
    expect(ledger.nodeRecordsOf(document)).toHaveLength(3);
    expect(ledger.branchLine()?.line).toBe("branch");
    // A digest of another algorithm is no comparable digest — null, never a fabricated
    // drift against this engine's own hash.
    expect(ledger.reviewedOf("tasks-1")).toBeNull();
  });

  it("compares a recorded revision on the cell's own digest basis", () => {
    // The cell is frozen, so its ALGORITHM is the contract: a 40-hex cell is a sha1 and a
    // 64-hex cell a sha256. A reader that can only compare its own basis answers "no
    // recorded digest" for every digest the shipped engine wrote, which reads a moved
    // document as a closed line (the wrong `next:` face) and a moved projection as no
    // drift.
    const body = "the reviewed body\n";
    const moved = `${body}\nan edit landed after the review\n`;
    for (const basis of ["sha1", "sha256"] as const) {
      const { ledger, workspace } = fixture();
      workspace.writeJson(Ledger.FILE, {
        ...frozen(),
        waves: [
          {
            wave: "phase-spec",
            rounds: [round("review")],
            reviewedRevision: {
              kind: "doc-revision",
              doc: "docs/kairos/specs/p9.md",
              doc_hash: ReviewedIdentity.hashOf(body, basis),
            },
          },
          // The wave line's cell is the same question about a projection: the ONE brief-drift
          // read behind the wave's reopen compares on the recorded basis too.
          {
            wave: "1",
            rounds: [round("review")],
            reviewedRevision: {
              kind: "brief-revision",
              plan: "docs/kairos/plans/p9.md",
              brief_hash: ReviewedIdentity.hashOf(body, basis),
            },
          },
        ],
      });
      expect(ledger.reviewedOf("phase-spec")?.basis).toBe(basis);
      expect(ledger.docDriftOf("phase-spec", body)).toBe("same");
      expect(ledger.docDriftOf("phase-spec", moved)).toBe("drift");
      expect(ledger.reviewedOf("tasks-1")?.basis).toBe(basis);
      expect(ledger.reviewedOf("tasks-1")?.driftFrom(body)).toBe("same");
      expect(ledger.reviewedOf("tasks-1")?.driftFrom(moved)).toBe("drift");
    }
  });

  it("folds the legacy `rounds` planes the shipped engine folds", () => {
    // The frozen document declares three `rounds` shapes and the shipped reader folds all
    // of them: a record array, a per-mode cycle array and a per-mode cycle count. A reader
    // that spreads the container it never validated raises on a legal document.
    const expected = [
      { op: "implement", cycle: 1, attempt: 1 },
      { op: "review", cycle: 1, attempt: 1 },
      { op: "review", cycle: 2, attempt: 1 },
    ];
    const legacyForms = [
      { implement: [1], review: [1, 2] },
      { implement: 1, review: 2 },
    ];
    for (const rounds of legacyForms) {
      const { ledger, workspace } = fixture();
      workspace.writeJson(Ledger.FILE, {
        ...frozen(),
        waves: [{ wave: "1", rounds, planTasks: [1] }],
      });
      const records = ledger.waveLines()[0]?.rounds ?? [];
      expect(records.map(({ op, cycle, attempt }) => ({ op, cycle, attempt }))).toEqual(expected);
      // One fold, every reader: the crash read walks the same records rather than meeting a
      // container it cannot index.
      const nodeRecords = ledger.nodeRecordsOf(ledger.read());
      expect(nodeRecords.map((entry) => `${entry.record.op}${entry.record.cycle}`)).toEqual([
        "implement1",
        "review1",
        "review2",
      ]);
      // The collector hands each record WITH its row, so the crash read can name the line a
      // cell belongs to without the record persisting a label.
      expect(nodeRecords.map((entry) => entry.line)).toEqual(["tasks-1", "tasks-1", "tasks-1"]);
      expect(ledger.crashedOf(nodeRecords)).toEqual([]);
    }
  });

  it("keeps a record cell this tree does not declare when it rewrites the document", () => {
    // A consumer document's record carries cells THIS tree never writes: the shipped engine
    // stamps the fix a later round superseded (`supersededBy`) and older documents name the
    // round's own carrier path. `read()` is what every writer persists, so a fold that rebuilds
    // a record to the seven declared cells deletes them from the document's only copy — and the
    // shipped engine then reads that superseded round as current.
    const { ledger, workspace } = fixture();
    const stamped = {
      ...round("fix"),
      supersededBy: { op: "fix", cycle: 2, attempt: 1 },
      carrierPath: ".kairos/cdd/p9/tasks-1-fix-1-a1.c1.json",
    };
    workspace.writeJson(Ledger.FILE, {
      ...frozen(),
      waves: [{ wave: "1", rounds: [round("implement"), stamped] }],
    });
    // A write of a cell UNRELATED to the rounds: the wave's plan-task snapshot.
    ledger.closeWave("tasks-1", [1]);
    const raw = JSON.parse(readFileSync(workspace.resolve(Ledger.FILE), "utf8"));
    expect(raw.waves[0].planTasks).toEqual([1]);
    expect(raw.waves[0].rounds).toEqual([round("implement"), stamped]);
  });

  it("keeps the retired rulings and re-grades cells when it rewrites the row", () => {
    // A document the shipped engine wrote carries two row-level cells this tree declares
    // nowhere: `rulings` and `regrades`. They are neither derived nor backfilled nor read —
    // they ride the row's spread through every write-back, so an upgrade never rewrites a
    // consumer's history.
    const { ledger, workspace } = fixture();
    const base = frozen().waves[0] as Record<string, unknown>;
    const rulings = [{ finding: "F1", verdict: "fixed", ruling: "the guard now runs" }];
    const regrades = [{ finding: "F2", from: "blocker", to: "warn", reason: "no byte moves" }];
    workspace.writeJson(Ledger.FILE, {
      ...frozen(),
      waves: [{ ...base, rulings, regrades }],
    });
    // A write of the row's own round plane comes through `read()` and the row's spread.
    ledger.recordRound("tasks-1", { op: "fix", cycle: 2, attempt: 1 });
    const raw = JSON.parse(readFileSync(workspace.resolve(Ledger.FILE), "utf8"));
    expect(raw.waves[0].rounds).toHaveLength(3);
    expect(raw.waves[0].rulings).toEqual(rulings);
    expect(raw.waves[0].regrades).toEqual(regrades);
    // And the read shape declares neither: the cell is present on disk and unchanged, but
    // `LedgerRow` declares no such cell — a typed reader cannot ask for it, which is what
    // "kept but no longer read" means. The assertion below is the executable form of that
    // removal: the type refuses the read while the value is still there.
    const row = Ledger.rowOf(ledger.read(), "tasks-1");
    // @ts-expect-error — the retired `rulings` cell is declared nowhere on `LedgerRow`.
    const untyped = row?.rulings;
    expect(untyped).toEqual(rulings);
  });

  it("writes the document back in the frozen shape, on the frozen row key", () => {
    const { ledger, workspace } = fixture();
    workspace.writeJson(Ledger.FILE, frozen());
    ledger.recordRound("tasks-1", { op: "fix", cycle: 1, attempt: 1 });
    const raw = JSON.parse(readFileSync(workspace.resolve(Ledger.FILE), "utf8"));
    // The container and the fixed counter set survive: this tree adds a cell, it never
    // rewrites the document's shape.
    expect(Object.keys(raw).sort()).toEqual([
      "engineRecoveryCount",
      "engineSelfWrittenCount",
      "harnessAbortCount",
      "plan",
      "timeoutCount",
      "waves",
    ]);
    expect(raw.engineSelfWrittenCount).toBe(2);
    // One line, one row: the round lands on the row the read resolved, never a second row
    // keyed by the line word.
    expect(raw.waves.map((row: { wave: string }) => row.wave)).toEqual(["1", "branch"]);
    expect(ledger.rounds("tasks-1").map((entry) => entry.op)).toEqual([
      "implement",
      "review",
      "fix",
    ]);
  });

  it("books one killed attempt on its own counter, and leaves the other three cells and the waves byte for byte", () => {
    // The counter's own evidence: read back TWICE — through the document read and off the disk
    // bytes — so a constant, a wrong cell or a second write that overwrote the other counters
    // cannot pass. `waves` is compared as whole values: a write that rebuilt the rows would
    // move them.
    const { ledger, workspace } = fixture();
    workspace.writeJson(Ledger.FILE, frozen());
    ledger.recordAbort();
    const document = ledger.read();
    expect(document?.harnessAbortCount).toBe(1);
    expect(document?.timeoutCount).toBe(0);
    expect(document?.engineSelfWrittenCount).toBe(2);
    expect(document?.engineRecoveryCount).toBe(0);
    const raw = JSON.parse(readFileSync(workspace.resolve(Ledger.FILE), "utf8"));
    expect(raw.harnessAbortCount).toBe(1);
    expect(raw.engineSelfWrittenCount).toBe(2);
    expect(raw.waves).toEqual(frozen().waves);
  });
});

describe("the artifact identity", () => {
  it("derives the name from the four cells and reads the identity back off it", () => {
    const round = new RoundIdentity({ line: "tasks-1", op: "implement", cycle: 1, attempt: 2 });
    const final = new ArtifactIdentity(round, "final");
    expect(final.name).toBe("tasks-1-implement-1-a2.c1.json");
    expect(ArtifactIdentity.nameOf(round, "draft")).toBe("tasks-1-implement-1-a2.json");
    expect(ArtifactIdentity.nameOf(round, "rulings")).toBe("tasks-1-implement-1-a2.c1.rulings.md");
    // The render and the reverse parse are inverses: a rendered sidecar name attributes back
    // to the round it was rendered from, kind included.
    const sidecar = ArtifactIdentity.attribute(ArtifactIdentity.nameOf(round, "rulings"));
    expect(sidecar?.round.key).toBe(round.key);
    expect(sidecar?.kind).toBe("rulings");
    const read = ArtifactIdentity.attribute(final.name);
    expect(read?.round.key).toBe(round.key);
    expect(read?.kind).toBe("final");
    // A name no kind renders attributes to nothing — an observation, never a refusal.
    expect(ArtifactIdentity.attribute("notes.md")).toBeNull();
  });

  it("names a snapshot artifact, attributes it back, and keeps it out of the write set", () => {
    const round = new RoundIdentity({ line: "tasks-1", op: "implement", cycle: 1, attempt: 2 });
    const name = ArtifactIdentity.nameOf(round, "snapshot");
    expect(name).toBe("tasks-1-implement-1-a2.base.md");
    const attribute = ArtifactIdentity.attribute(name);
    expect(attribute?.round.key).toBe(round.key);
    expect(attribute?.kind).toBe("snapshot");
    expect(ArtifactIdentity.prescribedOf(round)).not.toContain("snapshot");
    const { ledger } = fixture();
    expect(ledger.writeSetOf("tasks-1", "implement", 1, 2)).not.toContain(`.kairos/cdd/p9/${name}`);
  });

  it("reads a legacy cycle-less name's LINE and KIND without inventing an identity", () => {
    // The engine that shipped before this tree minted carriers with no cycle segment. No
    // round identity can name one (a cycle is required), but its kind still attributes — the
    // observation face classifies by this answer, so a legacy report is an attachment and a
    // legacy carrier pair still reaches the claim judgment.
    expect(ArtifactIdentity.attribute("tasks-1,3-implement-report.md")).toBeNull();
    expect(ArtifactIdentity.lineAndKindOf("tasks-1,3-implement-report.md")).toEqual({
      line: "tasks-1,3",
      kind: "report",
    });
    expect(ArtifactIdentity.lineAndKindOf("tasks-1,3-implement.json")).toEqual({
      line: "tasks-1,3",
      kind: "draft",
    });
    // A name no kind renders, and a name whose tail is not a round artifact at all.
    expect(ArtifactIdentity.lineAndKindOf("scratch")).toBeNull();
    expect(ArtifactIdentity.lineAndKindOf("notes.md")).toBeNull();
    // The cycle-bearing form answers the same LINE, and a tag that disagrees with the stem
    // belongs to no identity.
    expect(ArtifactIdentity.lineAndKindOf("tasks-1-implement-2.c2.json")).toEqual({
      line: "tasks-1",
      kind: "final",
    });
    expect(ArtifactIdentity.lineAndKindOf("tasks-1-implement-2.c3.json")).toBeNull();
  });

  it("attributes a pre-rename carrier whose line word is the retired doc-type spelling", () => {
    // A consumer workspace written before the rename holds carriers on the retired line word.
    // The reverse parse reads it (read-side only — no rendered name spells it any more), so
    // those artifacts keep their kind and their line instead of reading as orphans.
    const retired = ArtifactIdentity.attribute("single-spec-review-1.c1.json");
    expect(retired?.round.line).toBe("single-spec");
    expect(retired?.round.op).toBe("review");
    expect(retired?.round.cycle).toBe(1);
    expect(retired?.kind).toBe("final");
    expect(ArtifactIdentity.lineAndKindOf("single-spec-fix-2-report.md")).toEqual({
      line: "single-spec",
      kind: "report",
    });
    // The write face still renders the current word, never the retired one.
    const round = new RoundIdentity({
      line: "standalone-spec",
      op: "review",
      cycle: 1,
      attempt: 1,
    });
    expect(ArtifactIdentity.nameOf(round, "final")).toBe("standalone-spec-review-1.c1.json");
  });

  it("refuses a second registration of one artifact", () => {
    const artifacts = new Artifacts();
    const round = new RoundIdentity({ line: "branch", op: "review", cycle: 1, attempt: 1 });
    artifacts.register(round, "final");
    expect(() => artifacts.register(round, "final")).toThrow(/already registered/);
    expect(artifacts.names()).toEqual(["branch-review-1.c1.json"]);
    // A different kind of the same round is its own artifact.
    expect(artifacts.register(round, "report").name).toBe("branch-review-1-report.md");
  });
});

describe("the prescribed write set", () => {
  it("names the draft, the report and only the evidence a work round prescribes", () => {
    const { ledger } = fixture();
    // A wave's implement round: the child's draft, the report and the test-evidence file.
    expect(ledger.writeSetOf("tasks-1", "implement", 1, 1)).toEqual([
      ".kairos/cdd/p9/tasks-1-implement-1.json",
      ".kairos/cdd/p9/tasks-1-implement-1-report.md",
      ".kairos/cdd/p9/tasks-1-implement-1-test-evidence.json",
    ]);
    // A review round prescribes no evidence file…
    expect(ledger.writeSetOf("tasks-1", "review", 1, 1)).toEqual([
      ".kairos/cdd/p9/tasks-1-review-1.json",
      ".kairos/cdd/p9/tasks-1-review-1-report.md",
    ]);
    // …and neither does a work round on a DOCUMENT line: the phase-spec fix writes two
    // files, so the shape is the line's as much as the op's.
    expect(ledger.writeSetOf("phase-spec", "fix", 1, 1)).toEqual([
      ".kairos/cdd/p9/phase-spec-fix-1.json",
      ".kairos/cdd/p9/phase-spec-fix-1-report.md",
    ]);
    // The carrier is the DRAFT name every time; a later attempt keeps its own segment.
    expect(ledger.writeSetOf("tasks-1", "implement", 1, 2)[0]).toBe(
      ".kairos/cdd/p9/tasks-1-implement-1-a2.json",
    );
  });

  it("states a round's ledger row in the document's own spelling", () => {
    // The row key and the container cell are the document's, so a sentence about the write
    // and the write itself cannot name two rows.
    expect(Ledger.rowCoordinateOf("tasks-1,2")).toBe('progress.waves["1,2"]');
    expect(Ledger.rowCoordinateOf("phase-spec")).toBe('progress.waves["phase-spec"]');
    expect(Ledger.rowCoordinateOf("branch")).toBe('progress.waves["branch"]');
  });
});

describe("the carrier line", () => {
  it("composes the thrown message and the flat facts from one spelling", () => {
    const recorded = CarrierLine.digestOf({ status: "APPROVED", findings: [] });
    const current = CarrierLine.digestOf({ status: "BLOCKED", findings: [] });
    const error = new CarrierMismatchError({ line: "p9/x.json", recorded, current });
    const facts = error.facts();
    // The message IS the line: two readers, one spelling, byte-identical.
    expect(error.message).toBe(CarrierLine.of(facts));
    expect(error.message).toBe(
      `carrier-mismatch · line=p9/x.json · recorded=${recorded.slice(0, 8)} · current=${current.slice(0, 8)}`,
    );
  });

  it("reads a carrier three ways: absent, unchecked and mismatched", () => {
    const digest = CarrierLine.digestOf({ findings: [] });
    // Three conclusions, three arms: nothing there, the bytes cleared by an absent digest, and
    // the bytes contradicting the record.
    expect(CarrierLine.read(null, "x.json", digest)).toEqual({ kind: "absent" });
    expect(CarrierLine.read('{"findings": []}', "x.json", null)).toEqual({
      kind: "text",
      text: '{"findings": []}',
    });
    const tampered = CarrierLine.read('{"findings": []}', "x.json", "0".repeat(64));
    // The tampered arm carries the ONE diagnostic sentence and nothing is thrown — the reason
    // a report prints and the reason a refusal prints stay one byte.
    expect(tampered).toEqual({
      kind: "unreadable",
      reason: CarrierLine.of({
        line: "x.json",
        recorded: CarrierLine.sha8("0".repeat(64)),
        current: CarrierLine.sha8(CarrierLine.currentOf('{"findings": []}')),
      }),
    });
    expect(
      new CarrierMismatchError({
        line: "x.json",
        recorded: "0".repeat(64),
        current: CarrierLine.currentOf('{"findings": []}'),
      }).message,
    ).toBe(tampered.kind === "unreadable" ? tampered.reason : "");
  });
});

describe("the artifact read", () => {
  /** One review round on a document line, with its carrier written beside it. */
  const reviewFixture = () => {
    const fixtureOf = fixture();
    const carrierRound = new RoundIdentity({
      line: "phase-spec",
      op: "review",
      cycle: 1,
      attempt: 1,
    });
    const carrierName = ArtifactIdentity.nameOf(carrierRound, "final");
    const carrier = { findings: [{ severity: "blocker", summary: "the guard" }] };
    fixtureOf.workspace.writeJson(carrierName, carrier);
    const digest = CarrierLine.digestOf(carrier);
    const reads = new ArtifactReads({
      artifacts: fixtureOf.artifacts,
      source: {
        names: fixtureOf.names,
        readText: (target) => {
          const read = fixtureOf.workspace.readText(target);
          return read.kind === "text" ? read.value : null;
        },
        relOf: (name) => fixtureOf.workspace.relOf(name),
      },
    });
    const carrierRef = { path: fixtureOf.workspace.relOf(carrierName), digest };
    return { ...fixtureOf, carrierRound, carrierName, reads, carrierRef };
  };

  it("answers `absent` when the rendered name holds nothing", () => {
    const { reads, carrierRound, carrierRef } = reviewFixture();
    expect(reads.read(carrierRound, "rulings", carrierRef)).toEqual({ kind: "absent" });
  });

  it("answers `ok` with the coordinate alone — a sidecar's prose is never parsed", () => {
    const { reads, workspace, carrierRound, carrierRef } = reviewFixture();
    // The sidecar answers the carrier its record froze; nothing in its own bytes is a value
    // this read hands back, so a human-written ruling is as readable as a machine one.
    workspace.writeText(
      "phase-spec-review-1.c1.rulings.md",
      "carrier: phase-spec-review-1.c1.json\n\nF1 — the guard is in place now.\n",
    );
    expect(reads.read(carrierRound, "rulings", carrierRef)).toEqual({
      kind: "ok",
      path: ".kairos/cdd/p9/phase-spec-review-1.c1.rulings.md",
    });
  });

  it("refuses no ruling by the finding it names — the carrier's own set is never read", () => {
    // The carrier above carries no finding id (the shape this phase ships), and this sidecar
    // names a row that is not in it at all: with the id column retired there is no membership
    // check left to fail, so the read answers the coordinate and nothing else. The arm above is
    // its pair — the same answer on a sidecar that names a real row.
    const { reads, workspace, carrierRound, carrierRef } = reviewFixture();
    workspace.writeText(
      "phase-spec-review-1.c1.rulings.md",
      "carrier: phase-spec-review-1.c1.json\n\nruling #9 answers a row this carrier never named.\n",
    );
    expect(reads.read(carrierRound, "rulings", carrierRef)).toEqual({
      kind: "ok",
      path: ".kairos/cdd/p9/phase-spec-review-1.c1.rulings.md",
    });
  });

  it("answers `misplaced` when a second name attributes to the same artifact", () => {
    const { reads, workspace, carrierRound, carrierRef } = reviewFixture();
    // A first attempt's `-a1` segment is the same ARTIFACT written under a second spelling —
    // the naming rule renders no attempt segment for a first attempt, and the rendered name is
    // the only legal one, so this is not a read of either.
    workspace.writeJson("phase-spec-review-1-a1.c1.rulings.md", { rulings: [] });
    const read = reads.read(carrierRound, "rulings", carrierRef);
    expect(read.kind).toBe("misplaced");
    if (read.kind !== "misplaced") throw new Error("unreachable");
    expect(read.names).toEqual([".kairos/cdd/p9/phase-spec-review-1-a1.c1.rulings.md"]);
  });

  it("answers `absent` on the retired spelling — an old-name sidecar belongs to no kind", () => {
    const { reads, workspace, carrierRound, carrierRef } = reviewFixture();
    // The `.rulings.json` tail is no kind's any more: the read never enters the rulings branch,
    // and the observation face gets the same nothing — the name is an unattributed observation,
    // not a silently classified sidecar.
    workspace.writeText("phase-spec-review-1.c1.rulings.json", "any prose at all\n");
    expect(reads.read(carrierRound, "rulings", carrierRef)).toEqual({ kind: "absent" });
    expect(ArtifactIdentity.attribute("phase-spec-review-1.c1.rulings.json")).toBeNull();
    expect(ArtifactIdentity.lineAndKindOf("phase-spec-review-1.c1.rulings.json")).toBeNull();
  });

  it("answers `invalid` on either leg it keeps: no carrier, or a tampered one", () => {
    const { reads, workspace, carrierRound, carrierRef } = reviewFixture();
    workspace.writeText("phase-spec-review-1.c1.rulings.md", "any prose at all\n");
    // A sidecar the record cannot attach to a carrier has no origin to answer.
    expect(reads.read(carrierRound, "rulings", null)).toMatchObject({
      kind: "invalid",
      reason: "the sidecar answers no carrier",
    });
    // The tampered carrier folds into `invalid` carrying the ONE carrier line.
    const tampered = { ...carrierRef, digest: "0".repeat(64) };
    const read = reads.read(carrierRound, "rulings", tampered);
    expect(read.kind).toBe("invalid");
    if (read.kind !== "invalid") throw new Error("unreachable");
    expect(read.reason.startsWith("carrier-mismatch · line=")).toBe(true);
  });
});

describe("the orphan face", () => {
  it("lists an unclaimed name, spares a claimed carrier, and answers empty with no index", () => {
    const { ledger, workspace, artifacts, names } = fixture();
    // A claimed carrier: the record's own identity renders its name and the file is there.
    ledger.recordRound("tasks-1", { op: "implement", cycle: 1, attempt: 1, carrierDigest: "d0" });
    workspace.writeJson("tasks-1-implement-1.c1.json", { status: "APPROVED" });
    // An unclaimed draft — a carrier on disk the ledger never booked.
    workspace.writeJson("tasks-2-implement-1.json", { status: "APPROVED" });
    // A name no kind renders at all — tier (i) of the judgment.
    workspace.writeJson("notes.md", { anything: true });
    expect(ledger.orphanHandoffs()).toEqual(["notes.md", "tasks-2-implement-1.json"]);
    // A ledger with no artifact index answers the empty set: attribution is the index's.
    expect(new Ledger({ workspace, names }).orphanHandoffs()).toEqual([]);
    expect(artifacts.names()).toEqual([]);
  });

  it("spares a legacy cycle-less row its own artifacts and claims a carrier a record remembers", () => {
    const { ledger, workspace } = fixture();
    // A cycle-less record: the carrier path an older engine wrote is the file it wrote, and
    // the ledger answers THAT (step ①), not a name its identity would derive.
    const recorded = `${workspace.path}/tasks-1-implement.json`;
    ledger.recordRound("tasks-1", { op: "implement", cycle: 1, attempt: 1 });
    const row = JSON.parse(readFileSync(`${workspace.path}/progress.json`, "utf8")) as {
      waves: { rounds: Record<string, unknown>[] }[];
    };
    (row.waves[0]?.rounds[0] as Record<string, unknown>).carrierPath = recorded;
    writeFileSync(`${workspace.path}/progress.json`, `${JSON.stringify(row, null, 2)}\n`, "utf8");
    workspace.writeJson("tasks-1-implement.json", { status: "APPROVED" });
    workspace.writeText("tasks-1-implement-report.md", "# report\n");
    expect(ledger.orphanHandoffs()).toEqual([]);
    const record = ledger.rounds("tasks-1")[0];
    if (record === undefined) throw new Error("the round is on record");
    expect(ledger.carrierPathOf("wave", "1", record)).toBe(".kairos/cdd/p9/tasks-1-implement.json");
  });
});

describe("the carrier coordinate's three answers", () => {
  /** One booked implement round on a wave line, as the accessor reads it. */
  const booked = (ledger: Ledger): RoundRecord => {
    ledger.recordRound("tasks-1", { op: "implement", cycle: 1, attempt: 1 });
    const record = ledger.rounds("tasks-1")[0];
    if (record === undefined) throw new Error("the round is on record");
    return record;
  };

  it("answers the coordinate of a carrier that is on disk but does not parse", () => {
    const { ledger, workspace } = fixture();
    const record = booked(ledger);
    // Nothing landed yet: the coordinate does not resolve, and `""` is that fact alone.
    expect(ledger.carrierPathOf("wave", "1", record)).toBe("");
    // The file IS the round's carrier even though its bytes are not JSON — the reader that
    // opens it judges the bytes, and folding this into `""` would erase a carrier the round
    // really wrote (and hand the orphan face a file it then cannot attribute).
    workspace.writeText("tasks-1-implement-1.json", "{ not json");
    expect(ledger.carrierPathOf("wave", "1", record)).toBe(
      ".kairos/cdd/p9/tasks-1-implement-1.json",
    );
    // Delete the same file and the answer returns to `""`: both answers come from the one
    // read's `kind`, so no reader keeps a second judgment beside it.
    rmSync(path.join(workspace.path, "tasks-1-implement-1.json"));
    expect(ledger.carrierPathOf("wave", "1", record)).toBe("");
  });

  it("prefers the finalized carrier to the child's draft, and the record's own path to both", () => {
    const { ledger, workspace } = fixture();
    const record = booked(ledger);
    workspace.writeText("tasks-1-implement-1.json", "{}");
    workspace.writeJson("tasks-1-implement-1.c1.json", { status: "APPROVED" });
    expect(ledger.carrierPathOf("wave", "1", record)).toBe(
      ".kairos/cdd/p9/tasks-1-implement-1.c1.json",
    );
    // Step ① answers a path the record REMEMBERS — a legacy cycle-less carrier is the file that
    // round wrote, which no derivation from its identity may replace. A malformed file on that
    // remembered coordinate answers the remembered coordinate too.
    workspace.writeText("tasks-1-implement.json", ")broken");
    expect(
      ledger.carrierPathOf("wave", "1", {
        ...record,
        carrierPath: path.join(workspace.path, "tasks-1-implement.json"),
      }),
    ).toBe(".kairos/cdd/p9/tasks-1-implement.json");
  });
});

describe("the crashed rounds", () => {
  /** One booked round record, as `recordRound` would have written it. */
  const record = (over: Partial<RoundRecord>): RoundRecord => ({
    op: "implement",
    cycle: 1,
    attempt: 1,
    dispatchBase: null,
    verdict: verdict(false),
    violations: [],
    carrierDigest: null,
    ...over,
  });

  /** One collector entry — the record WITH the row it was booked on, the shape
   *  `nodeRecordsOf` hands the crash read. */
  const node = (entry: RoundRecord, line = "tasks-1"): NodeRound => ({ line, record: entry });

  it("yields one cell per crashed round identity, with the first hard cause", () => {
    const { ledger } = fixture();
    const crashed = record({
      violations: [hard("contract-violation"), { grade: "hard", cause: "graph", message: "x" }],
    });
    expect(ledger.crashedOf([node(crashed)])).toEqual([
      {
        line: "tasks-1",
        op: "implement",
        cycle: 1,
        attempt: 1,
        cause: "contract-violation",
        family: "blocked",
      },
    ]);
    // One identity booked twice is still one cell, on one row.
    expect(ledger.crashedOf([node(crashed), node(crashed)])).toHaveLength(1);
    // A soft-only failure is bookkeeping, never a crash.
    expect(
      ledger.crashedOf([
        node(
          record({ violations: [{ grade: "soft", cause: "contract-violation", message: "x" }] }),
        ),
      ]),
    ).toEqual([]);
    // A completed round is not a crash whatever it booked.
    expect(
      ledger.crashedOf([node(record({ verdict: verdict(true), violations: [hard("x")] }))]),
    ).toEqual([]);
  });

  it("keeps two rows at ONE coordinate apart, and names the row each cell belongs to", () => {
    const { ledger } = fixture();
    // The unit the tree-level read counts is `(row, op, cycle, attempt)`: the same coordinate
    // recorded on two rows is TWO cells, and a key without the row would swallow one of them
    // while leaving the board unable to say which row it lost.
    const cells = ledger.crashedOf([
      node(record({ violations: [hard("round-blocked")] }), "tasks-1,2"),
      node(record({ violations: [hard("round-blocked")] }), "tasks-3"),
    ]);
    expect(cells).toHaveLength(2);
    expect(cells.map((cell) => cell.line)).toEqual(["tasks-1,2", "tasks-3"]);
    // The row rides the COLLECTOR too: one document's rounds come back with the line they were
    // booked on, so no record has to persist a label.
    ledger.recordRound("tasks-1", { op: "implement", cycle: 1 });
    ledger.recordRound("branch", { op: "review", cycle: 1 });
    expect(ledger.nodeRecordsOf(ledger.read()).map((entry) => entry.line)).toEqual([
      "tasks-1",
      "branch",
    ]);
  });

  it("orders the cells by the round sequence, then by the row and the verb", () => {
    const { ledger } = fixture();
    const cells = ledger.crashedOf([
      node(record({ cycle: 2, violations: [hard("a")] })),
      node(record({ cycle: 1, violations: [hard("b")] })),
    ]);
    expect(cells.map((cell) => cell.cycle)).toEqual([1, 2]);
    // Two rows holding the SAME coordinate answer a stable order — the row's own bytes break
    // the tie — so two renders of one document print the same sequence.
    const same = (): readonly string[] =>
      ledger
        .crashedOf([
          node(record({ violations: [hard("round-blocked")] }), "tasks-10"),
          node(record({ violations: [hard("round-blocked")] }), "tasks-2"),
        ])
        .map((cell) => cell.line);
    expect(same()).toEqual(["tasks-10", "tasks-2"]);
    expect(same()).toEqual(same());
  });

  it("reads the record's OWN end first, and falls back only when it says `completed`", () => {
    const { ledger } = fixture();
    const ended = (cause: EndedCause, over: Partial<RoundRecord> = {}): RoundRecord =>
      record({
        end: { cause, logPath: "round.log", logTail: { kind: "tail", lines: [] } },
        ...over,
      });
    // The recorded word is the answer — the first hard violation does not get a second vote.
    expect(
      ledger.crashedOf([node(ended("over-budget", { violations: [hard("round-blocked")] }))]),
    ).toEqual([
      {
        line: "tasks-1",
        op: "implement",
        cycle: 1,
        attempt: 1,
        cause: "over-budget",
        family: "died",
      },
    ]);
    // A stopped round whose violation names a different word still answers its own ending.
    expect(
      ledger
        .crashedOf([node(ended("spawn-failure", { violations: [hard("contract-violation")] }))])
        .map((cell) => cell.cause),
    ).toEqual(["spawn-failure"]);
    // `completed` is not a stop word: the record side's first refusal answers instead.
    expect(
      ledger
        .crashedOf([node(ended("completed", { violations: [hard("round-blocked")] }))])
        .map((cell) => cell.cause),
    ).toEqual(["round-blocked"]);
    // A record with no `end` column (an older engine's row) falls back the same way.
    expect(
      ledger
        .crashedOf([node(record({ violations: [hard("contract-violation")] }))])
        .map((cell) => cell.cause),
    ).toEqual(["contract-violation"]);
  });

  it("partitions the seven stop words into two families, and reads the record's own stop word", () => {
    const { ledger } = fixture();
    const words = [
      "child-exit",
      "spawn-failure",
      "over-budget",
      "stalled",
      "signal",
      "round-blocked",
      "contract-violation",
    ] as const satisfies readonly StopWord[];
    // The partition is TOTAL and two-valued: five interruptions, two rulings, no third family
    // and no word left over.
    const died = words.filter((word) => Ledger.familyOf(word) === "died");
    const blocked = words.filter((word) => Ledger.familyOf(word) === "blocked");
    expect(died).toEqual(["child-exit", "spawn-failure", "over-budget", "stalled", "signal"]);
    expect(blocked).toEqual(["round-blocked", "contract-violation"]);
    expect([...died, ...blocked].sort()).toEqual([...words].sort());
    // Every cell carries the family of its own word — the read side's projection of the ONE
    // partition, so a face never re-decides whether advice applies.
    for (const word of words) {
      expect(ledger.crashedOf([node(record({ violations: [hard(word)] }))])[0]?.family).toBe(
        Ledger.familyOf(word),
      );
    }
    // The record's own stop word: the `end` column first, `completed` excluded…
    const ended = (cause: EndedCause, over: Partial<RoundRecord> = {}): RoundRecord =>
      record({
        end: { cause, logPath: "round.log", logTail: { kind: "tail", lines: [] } },
        ...over,
      });
    expect(Ledger.stopWordOf(ended("stalled"))).toBe("stalled");
    // …then the first hard violation, and NULL for a round that ran to its end clean: the
    // board's `blockers` cell needs that null, since `contract-violation` would read a healthy
    // round as a ruling.
    expect(Ledger.stopWordOf(ended("completed", { violations: [hard("round-blocked")] }))).toBe(
      "round-blocked",
    );
    expect(Ledger.stopWordOf(record({}))).toBeNull();
    expect(Ledger.stopWordOf(record({ verdict: verdict(true) }))).toBeNull();
    // The one crash read keeps its answer for a crashed record — the family of that word is
    // the same partition read from the other side.
    expect(
      ledger
        .crashedOf([node(ended("signal", { violations: [hard("signal")] }))])
        .map((cell) => cell.cause),
    ).toEqual(["signal"]);
  });

  it("maps a cause from outside the closed set to the record side's own refusal word", () => {
    const { ledger } = fixture();
    const causeOf = (words: readonly string[]): StopWord | undefined =>
      ledger.crashedOf([node(record({ violations: words.map((word) => hard(word)) }))])[0]?.cause;
    // Every declared word passes through, including the three termination causes.
    for (const word of [
      "round-blocked",
      "contract-violation",
      "child-exit",
      "spawn-failure",
      "over-budget",
      "stalled",
      "signal",
    ]) {
      expect(causeOf([word])).toBe(word);
    }
    // A violation's cause is still an open `string` — the map is what closes the cell, so the
    // accessor prints no word the closed set does not declare and needs no cast to say so.
    const open: RoundViolation = { grade: "hard", cause: "graph", message: "" };
    expect(open.cause).toBe("graph");
    expect(causeOf(["graph"])).toBe("contract-violation");
    expect(causeOf([""])).toBe("contract-violation");
  });
});

describe("the observation set", () => {
  it("flattens the review rounds by (cycle, attempt), carrier and read included", () => {
    const { ledger, workspace } = fixture();
    ledger.recordRound("phase-spec", { op: "review", cycle: 2, attempt: 1 });
    ledger.recordRound("phase-spec", { op: "review", cycle: 1, attempt: 1 });
    workspace.writeJson("phase-spec-review-1.c1.json", { findings: [{ id: "F1" }] });
    workspace.writeText(
      "phase-spec-review-1.c1.rulings.md",
      "carrier: phase-spec-review-1.c1.json\n\nF1 — the guard is done.\n",
    );
    const observed = ledger.observedArtifacts();
    // Cycle 2 resolves NO carrier at all, so it contributes no observation: the set names the
    // files that exist, and an empty name is the orphan face's business, never an `absent` row
    // of its own.
    expect(observed.map((entry) => entry.cycle)).toEqual([1]);
    const [first] = observed;
    // The carrier the observation names is the ONE accessor's answer, byte-identical.
    const persisted = JSON.parse(readFileSync(workspace.resolve(Ledger.FILE), "utf8"));
    const records = persisted.waves[0].rounds as RoundRecord[];
    expect(first?.carrier).toBe(ledger.carrierPathOf("phase-spec", "phase-spec", records[0]));
    expect(first?.carrier).toBe(".kairos/cdd/p9/phase-spec-review-1.c1.json");
    // Cycle 1's sidecar conforms — the read is the sidecar's, not the carrier's.
    expect(first?.read.kind).toBe("ok");
    expect(first?.carrier).not.toBe("");
  });

  it("folds a WAVE line the same way for the carrier accessor and the observation set", () => {
    // The line-word → `(type, key)` fold has one home: a wave line resolves against the
    // `wave` artifact type, a document line against its own word. The two readers therefore
    // answer one path — and the wave arm is the one a second spelling would break silently,
    // because there the type is not the line word.
    const { ledger, workspace } = fixture();
    ledger.recordRound("tasks-1,2", { op: "review", cycle: 1, attempt: 1 });
    workspace.writeJson("tasks-1,2-review-1.c1.json", { findings: [] });
    workspace.writeText("tasks-1,2-review-1.c1.rulings.md", "no ruling this round\n");
    const record = ledger.rounds("tasks-1,2")[0] as RoundRecord;
    const [observed] = ledger.observedArtifacts();
    expect(observed?.carrier).toBe(ledger.carrierPathOf("wave", "1,2", record));
    expect(observed?.carrier).toBe(".kairos/cdd/p9/tasks-1,2-review-1.c1.json");
    expect(observed?.read.kind).toBe("ok");
  });

  it("records the rendered name as no observation and lists the retired spelling as an orphan", () => {
    const { ledger, workspace } = fixture();
    // A review round on disk with no record: its sidecar is attributable, so it enters no
    // observation and sits on no orphan list — the ledger records, it does not judge.
    workspace.writeText("plan-review-1.c1.rulings.md", "no ruling this round\n");
    expect(ledger.observedArtifacts()).toEqual([]);
    expect(ledger.orphanHandoffs()).toEqual([]);
    // The retired machine-value spelling belongs to no kind at all, so the same judgment puts
    // it on the orphan face — an unattributed observation, never a silently read sidecar.
    workspace.writeText("plan-review-1.c1.rulings.json", "{}\n");
    expect(ledger.observedArtifacts()).toEqual([]);
    expect(ledger.orphanHandoffs()).toEqual(["plan-review-1.c1.rulings.json"]);
    // …and no artifacts index means no observation at all.
    expect(new Ledger({ workspace, names: () => [] }).observedArtifacts()).toEqual([]);
  });
});

describe("the slice boundary", () => {
  it("imports no later run segment and touches no filesystem", () => {
    const files = readdirSync(LEDGER_DIR).filter((name) => name.endsWith(".ts"));
    expect(files.length).toBeGreaterThan(5);
    for (const file of files) {
      const text = readFileSync(path.join(LEDGER_DIR, file), "utf8");
      for (const later of ["run/gate", "run/dispatch", "run/advance"]) {
        expect(text).not.toContain(`"${later}`);
      }
      expect(text).not.toContain('"node:fs"');
      expect(text).not.toContain("writeFileSync");
      expect(text).not.toContain('"docs/');
      expect(text).not.toContain('"surface/');
    }
  });

  it("lands every record through env.workspace's atomic write", () => {
    const { ledger, workspace } = fixture();
    ledger.recordRound("tasks-1", { op: "implement", cycle: 1, attempt: 1 });
    ledger.recordDocReview("plan", "docs/kairos/plans/p9.md", "body");
    expect(existsSync(workspace.resolve(Ledger.FILE))).toBe(true);
    const raw = JSON.parse(readFileSync(workspace.resolve(Ledger.FILE), "utf8"));
    expect(raw.waves.map((line: { wave: string }) => line.wave)).toEqual(["1", "plan"]);
    // The bytes end with exactly one newline — the workspace write face's rule.
    expect(readFileSync(workspace.resolve(Ledger.FILE), "utf8").endsWith("}\n")).toBe(true);
  });
});
