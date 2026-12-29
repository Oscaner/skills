// packages/cdd-engine/src/run/gate/__tests__/gate.test.ts
// The gate's pins, one group per fact the gate owns:
//
//   · the row set — one closed vocabulary derived from ONE declaration, the stations as
//     MEMBERS of it, each face's row count as that face's own function, and the record's name
//     derived from the artifact matrix;
//   · the `graph` leg — the injected graph's own failure set, never a second edge rule;
//   · "a refusal books no round" — the ledger is not this gate's collaborator;
//   · the refusal's timestamp — the injected clock, and zero clock reads in this segment;
//   · at most one refusal — two refusals leave one fact;
//   · judging and settling — `vet` writes nothing (a preview leaves a standing record
//     standing) and `settle` is the ONE write point (approval clears, refusal publishes);
//   · the record the gate writes — the ONE byte arm: every row group's refusal is settled and
//     the file on disk is compared cell for cell with the verdict it came from, so the cell
//     the board renders is judged at its writer and not only at a hand-planted fixture;
//   · a record the tree refuses — the publish is fail-open: the verdict, its station and the
//     failure value survive an unwritable root;
//   · the door's expiry — the door's clear, the read that does not clear, and the idempotent
//     fail-open call (the release point's clearance belongs to `InFlight#release`, T12);
//   · the three takeover legs — each one's own authorization condition;
//   · the two yielding conditions — a face with no input face stands every station down, and a
//     refusal before them records none of them;
//   · the checked face's readings — the plan-ahead count on the `plan-ledger` row, and a REAL
//     `Documents` behind the gate rather than only the dictated double;
//   · the segment boundary — no later `run/` segment and no consumer byte, read by resolving
//     this segment's own specifiers (a spelling it never carries cannot be a guard).
//
// Every case drives a real `WorkspaceRoot` and a real `Ledger` over a temp git tree: "the
// record lands through the workspace" and "no round moved" are only facts if the writes are
// the workspace's own.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { specifiersIn } from "../../../../tests/support/module-specifiers.ts";
import type {
  Finding,
  JudgeInput,
  LedgerFacts,
  RuleDeclaration,
  TargetType,
} from "../../../docs/index.ts";
import { Documents, RULE_REGISTRY, TaskGraph } from "../../../docs/index.ts";
import type { RepoPath } from "../../../env/paths/root.ts";
import { RepoRoot } from "../../../env/paths/root.ts";
import { Clock } from "../../../env/process/clock.ts";
import type { FileOps } from "../../../env/workspace/atomic.ts";
import { NodeFileOps, WorkspaceRoot } from "../../../env/workspace/workspace.ts";
import { Messages } from "../../../surface/words/messages.ts";
import { Words } from "../../../surface/words/words.ts";
import { DISPATCH_REASON, NEXT_HOP_REASON, type NextHop } from "../../advance/next.ts";
import { WORKSPACE_ARTIFACTS } from "../../ledger/artifacts.ts";
import { Ledger } from "../../ledger/ledger.ts";
import { Authority } from "../authority.ts";
import {
  type CheckedRow,
  type DocJudgment,
  PLAN_FREEZE_ROW,
  PRE_FLIGHT_GATE_NAMES,
  PRE_FLIGHT_REASONS,
  PreFlight,
  type PreFlightContext,
  type PreFlightVerdict,
  ROW_STATIONS,
  type RouteHead,
  STRUCTURE_ROWS,
} from "../preflight.ts";
import { Refusal } from "../refusal.ts";

/** The pinned `en` translator every fixture constructs its readers with. */
const translate = Messages.english().translate;

/** The `src`-relative directory this file pins. */
const GATE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The engine package's `src` root — the base a gate specifier resolves under. */
const SRC_DIR = path.resolve(GATE_DIR, "../..");

/** The segments `run/gate` may never reach: the later `run/` segments and the consumer
 *  surface. `run/ledger` is NOT among them — it is the one downward edge inside `run/` —
 *  and neither are the cross-slice reads of `docs/` and `env/`, which are the reason this
 *  segment exists rather than a second layer. */
const FOREIGN_SEGMENTS = ["run/dispatch", "run/advance", "surface"] as const;

/** The surface's diagnostic line as a renderer must SPELL it — the prefix opening a string
 *  literal. A comment that merely names the prefix is prose, not a byte a consumer reads. */
const CONSUMER_PREFIX = /["'`]cdd:\s/;

/** A stream or console write of the segment's own — printing is the render face's job. */
const WRITE_OF_ITS_OWN = /\b(?:process\.(?:stdout|stderr)|console\.\w+\()/;

/** This segment's product modules — the judged domain (`__tests__/` is test surface, and a
 *  directory name carries no `.ts` suffix). */
const gateModules = (): string[] => readdirSync(GATE_DIR).filter((name) => name.endsWith(".ts"));

/** The edges from one directory's text that land in a segment this one may not reach.
 *  Specifiers are resolved against the text's OWN directory, which is what lets the ban
 *  fail: every import here is relative, so a reach of any spelling
 *  (`../dispatch/inflight.ts`) lands on a real path and is judged there.
 *  Bare package specifiers resolve into no segment and contribute no edge. */
const foreignEdges = (directory: string, text: string): string[] => {
  const roots = FOREIGN_SEGMENTS.map((segment) => path.join(SRC_DIR, segment));
  return specifiersIn(text)
    .filter((specifier) => specifier.startsWith("."))
    .filter((specifier) => {
      const resolved = path.resolve(directory, specifier);
      return roots.some((root) => resolved === root || resolved.startsWith(`${root}${path.sep}`));
    });
};

/** Whether a text spells a consumer byte — the surface's line prefix or a write of its own.
 *  `run/` publishes VALUES; the one line that reaches a consumer is rendered elsewhere, so
 *  this segment answers `false` for every module it owns. */
const spellsConsumerByte = (text: string): boolean =>
  CONSUMER_PREFIX.test(text) || WRITE_OF_ITS_OWN.test(text);

/** A fixed instant — the injected clock's one reading. */
const FIXED_NOW = 1_700_000_000_000;

/** The route head's step as the assembly hands it over: the verb already folded onto the
 *  ledger's op, and the target reduced to its TYPE (never its id — which batch a wave names is
 *  the wave gate's own row). */
const headOf = (op: RouteHead["op"], type: TargetType): RouteHead => ({ op, type });

/** The day a real skeleton would render under — the document slice's construction fact. */
const FIXED_TODAY = "2026-11-25";

/** The phase workspace slug every case dispatches on. */
const SLUG = "p9";

/** The judged document's coordinate. */
const DOC_REL = "docs/kairos/plans/p9.md" as RepoPath;

/** The temp repos this file made, removed after every case. */
const created: string[] = [];

/** A temp directory initialised as a git working tree. */
const tempRepo = (): string => {
  const directory = realpathSync(mkdtempSync(path.join(tmpdir(), "gate-")));
  created.push(directory);
  spawnSync("git", ["init", "-q"], { cwd: directory });
  return directory;
};

/** One stamped finding — the shape the document slice answers. */
const finding = (kind: string, severity: "block" | "warn" = "block"): Finding => ({
  path: DOC_REL,
  field: kind,
  message: `${kind} happened`,
  fix: `fix ${kind}`,
  kind,
  severity,
});

/** The document judgment stand-in — the gate reads the document slice through this face, so a
 *  case dictates the findings, the closure and the table without parsing a document. It is a
 *  DOUBLE for cases whose fact nobody can produce; the real `Documents` is pinned below. */
class FakeJudgment implements DocJudgment {
  doc: readonly Finding[] = [];
  ledger: readonly Finding[] = [];
  closed = false;

  judge(_input: JudgeInput): readonly Finding[] {
    return this.doc;
  }

  judgeLedger(_input: JudgeInput, _facts: LedgerFacts): readonly Finding[] {
    return this.ledger;
  }

  ruleRows(): readonly RuleDeclaration[] {
    return RULE_REGISTRY;
  }

  closedAt(_path: RepoPath): boolean {
    return this.closed;
  }
}

/** A syscall layout whose record write is refused — a read-only checkout, a root-owned CI
 *  mount. Everything else still goes through the real layout, so the rest of the workspace
 *  behaves. */
class ReadOnlyRecordOps implements FileOps {
  readonly #inner = new NodeFileOps();

  write(file: string, text: string): void {
    if (file.includes(Refusal.FILE)) throw new Error("EACCES: permission denied");
    this.#inner.write(file, text);
  }

  rename(from: string, to: string): void {
    this.#inner.rename(from, to);
  }

  remove(file: string): void {
    this.#inner.remove(file);
  }

  exists(file: string): boolean {
    return this.#inner.exists(file);
  }
}

/** One fixture: a temp repo, its workspace family, the gate and the real ledger beside it. */
const fixture = (opts: { readonly clean?: boolean; readonly ops?: FileOps } = {}) => {
  const repo = tempRepo();
  const root = new WorkspaceRoot({
    basis: RepoRoot.of(repo),
    now: () => FIXED_NOW,
    baseName: "base.json",
    ...(opts.ops === undefined ? {} : { ops: opts.ops }),
  });
  const clock = new Clock(() => FIXED_NOW);
  const refusal = new Refusal({ root, clock });
  const docs = new FakeJudgment();
  const tree = { clean: opts.clean ?? true };
  const gate = new PreFlight({
    repoRoot: repo,
    tree: { isClean: async () => tree.clean },
    docs,
    refusal,
  });
  const workspace = root.at(SLUG);
  const ledger = new Ledger({ workspace, names: () => [] });
  return { repo, root, clock, refusal, docs, tree, gate, workspace, ledger };
};

/** The fixed hop a case hands the gate: ONE token of the reason table and every cell a
 *  render reads left empty. A placeholder for a required cell — the cases that judge what a
 *  refusal PRINTS build their own hop, because a fixed value would make the boundary arm a
 *  tautology. */
const NO_HOP: NextHop = {
  face: null,
  target: null,
  hop: null,
  to: null,
  reason: NEXT_HOP_REASON.faceClosed,
  route: null,
};

/** One real hop the gate is handed beside a head: the wave review a `route` refusal demands.
 *  It is an ordinary value of the declared shape, so `toBe` can tell "the hop that was
 *  carried" from "a hop that looks like it". */
const ROUTE_HOP: NextHop = {
  face: "wave",
  target: { type: "wave", id: "1", plan: "docs/kairos/plans/p9.md" },
  hop: "review",
  to: null,
  reason: NEXT_HOP_REASON.taskOpen,
  route: { kind: "review" },
};

/** One dispatch's gate inputs, with the face's own cells overridden per case. */
const contextOf = (over: Partial<PreFlightContext> = {}): PreFlightContext => ({
  type: "wave",
  slug: SLUG,
  op: "implement",
  cycle: 1,
  attempt: 1,
  inflight: { kind: "absent", locked: false },
  graph: null,
  planLedger: null,
  doc: null,
  frozen: [],
  route: null,
  nextHop: NO_HOP,
  rows: null,
  ...over,
});

/** One plan task block in the plan grammar — the six declared sections plus its edge. */
const taskBlock = (id: number, dependsOn: string): string =>
  [
    `### Task ${id}: task ${id}`,
    "",
    "#### Objective",
    "",
    `objective ${id}`,
    "",
    "#### Files",
    "",
    "- Create: `a.ts`",
    "",
    "#### Consumes",
    "",
    "- the gate",
    "",
    "#### Produces",
    "",
    "- the gate",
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
    dependsOn,
    "",
  ].join("\n");

/** A plan whose blocks carry the given edges. */
const planText = (edges: Readonly<Record<number, string>>): string =>
  Object.entries(edges)
    .map(([id, dependsOn]) => taskBlock(Number(id), dependsOn))
    .join("\n");

/** One plan/ledger bundle: the plan tasks and the ones the ledger already recorded. */
const ledgerTarget = (opts: {
  readonly planTasks: readonly number[];
  readonly recordedTasks: readonly number[];
  readonly layers: readonly (readonly number[])[];
}) => ({
  input: { docKey: "plan", path: DOC_REL, content: "body" } as JudgeInput,
  facts: {
    planTasks: [...opts.planTasks],
    recordedTasks: [...opts.recordedTasks],
    closedWaves: [],
    openWaves: [],
    snapshots: [],
    layers: [...opts.layers],
  } as LedgerFacts,
});

/** A plan dispatch whose every applicable row passes — the approved verdict's own shape. */
const approvedPlanContext = (target: ReturnType<typeof ledgerTarget>): PreFlightContext =>
  contextOf({
    type: "plan",
    graph: TaskGraph.parse(planText({ 1: "none" }), translate),
    planLedger: target,
    doc: { docKey: "plan", path: DOC_REL, content: "body", taskLayers: [[1]] },
    rows: [],
  });

/** The checked rows of one label — the derivation every row-set assertion reads. */
const rowsLabelled = (verdict: PreFlightVerdict, label: string): readonly CheckedRow[] =>
  verdict.checked.filter((row) => row.row === label);

/** One row group's refusal as the writer's byte arm drives it: the fixture the case needs, the
 *  dispatch it refuses, and the conclusion cell that row owes the record. */
interface WrittenRefusal {
  readonly label: string;
  readonly fx: ReturnType<typeof fixture>;
  readonly ctx: PreFlightContext;
  readonly detail: string;
}

/** One refused dispatch per row GROUP — each structural leg's conclusion shape (a reason word
 *  for `tree-clean` / `in-flight`, a finding line for `graph` / `plan-ledger` /
 *  `doc-contract`) plus a station's own body. The two `in-flight` states are separate rows
 *  because they are separate words.
 *
 *  The expected detail is SPELLED here rather than read back from the gate: a pin that
 *  derives its own expectation cannot go red. Each string is the byte the plan names for that
 *  row, so moving the derivation reds exactly one label. */
const writtenRefusals = (): readonly WrittenRefusal[] => {
  const clean = fixture({ clean: false });
  const held = fixture();
  const corrupt = fixture();
  const looping = fixture();
  const disagreeing = fixture();
  disagreeing.docs.ledger = [finding("residue")];
  const outOfOrder = fixture();
  outOfOrder.docs.doc = [finding("section-order")];
  const station = fixture();
  const offHead = fixture();
  return [
    { label: "tree-clean", fx: clean, ctx: contextOf(), detail: "dirty-tree" },
    {
      label: "in-flight (held)",
      fx: held,
      ctx: contextOf({
        inflight: {
          kind: "held",
          pid: 4242,
          command: "cdd implement --tasks 1 --plan p9.md",
          startedAt: 0,
          wave: "1",
          slug: "p9",
          cycle: 1,
          attempt: 1,
          alive: true,
          targetGone: [],
        },
      }),
      detail: "held",
    },
    {
      label: "in-flight (corrupt record)",
      fx: corrupt,
      ctx: contextOf({ inflight: { kind: "corrupt", locked: true } }),
      detail: "corrupt-record",
    },
    {
      label: "graph",
      fx: looping,
      ctx: contextOf({ graph: TaskGraph.parse(planText({ 1: "1", 2: "none" }), translate) }),
      detail: "self-loop@T1: task 1 depends on itself",
    },
    {
      label: "plan-ledger",
      fx: disagreeing,
      ctx: contextOf({
        planLedger: ledgerTarget({ planTasks: [1, 2], recordedTasks: [], layers: [[1], [2]] }),
      }),
      detail: "residue@residue: residue happened",
    },
    {
      label: "doc-contract",
      fx: outOfOrder,
      ctx: contextOf({
        type: "phase-spec",
        doc: { docKey: "phase-spec", path: DOC_REL, content: "body" },
        rows: [],
      }),
      detail: "section-order@section-order: section-order happened",
    },
    {
      label: "route (the dispatch boundary)",
      fx: offHead,
      ctx: contextOf({ op: "review", route: headOf("implement", "wave") }),
      detail: "not-your-turn",
    },
    {
      label: "no-host (a station)",
      fx: station,
      ctx: contextOf({
        rows: [
          { station: "no-host", detail: "no harness detected" },
          { station: "artifact", detail: "the sidecar is misplaced" },
        ],
      }),
      detail: "no harness detected",
    },
  ];
};

/** The skip reasons in one verdict's checked face. */
const skipReasons = (verdict: PreFlightVerdict): readonly string[] =>
  verdict.checked.flatMap((row) => (row.reading.kind === "skipped" ? [row.reading.reason] : []));

afterEach(() => {
  for (const directory of created.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("the gate row set", () => {
  it("is one closed vocabulary, and the stations are MEMBERS of it", () => {
    // Containment, never equality: the stations are part of the gate's row set, not a second
    // set standing beside it.
    for (const station of ROW_STATIONS) expect(PRE_FLIGHT_GATE_NAMES).toContain(station);
    for (const row of STRUCTURE_ROWS) expect(PRE_FLIGHT_GATE_NAMES).toContain(row);
    // The runtime companion carries every member exactly once.
    expect(new Set(PRE_FLIGHT_GATE_NAMES).size).toBe(PRE_FLIGHT_GATE_NAMES.length);
  });

  it("derives each face's rows from that one set — the count is the face's function", async () => {
    const { gate } = fixture();
    // A plan dispatch hits the whole set; every other face is a strict subset of it.
    expect(PreFlight.rowsOf("plan", { graph: true })).toEqual([...PRE_FLIGHT_GATE_NAMES]);
    const counts = new Map<string, number>();
    for (const face of ["wave", "branch", "phase-spec", "charter"] as const) {
      const rows = PreFlight.rowsOf(face, { graph: true });
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.length).toBeLessThan(PRE_FLIGHT_GATE_NAMES.length);
      for (const row of rows) expect(PRE_FLIGHT_GATE_NAMES).toContain(row);
      counts.set(face, rows.length);
    }
    // Three faces, three different counts — no constant stands in for the derivation.
    expect(new Set([counts.get("plan"), counts.get("wave"), counts.get("branch")]).size).toBe(3);
    // …and the approved verdict's own order is that derivation, so a row inserted into the
    // vocabulary without a leg reds here instead of passing silently. This context carries no
    // input face, so the pre-dispatch stations stand down and the order is the derivation
    // MINUS them — the same subtraction the wave face applies to a batch-less dispatch.
    const verdict = await gate.vet(
      contextOf({ type: "wave", graph: TaskGraph.parse(planText({ 1: "none" }), translate) }),
    );
    expect(verdict.ok).toBe(true);
    const standing = PreFlight.rowsOf("wave", { graph: true }).filter(
      (row) => !(ROW_STATIONS as readonly string[]).includes(row),
    );
    expect(verdict.order).toEqual(standing);
  });

  it("carries skill-ref as a station row — checked on every face, refusing by its own name", async () => {
    // The row is a STATION, not a structure leg: it is judged once with the stations, and it
    // names itself as the refusing row rather than a reason word from the structure leg.
    expect(PreFlight.isStation("skill-ref")).toBe(true);
    expect(PRE_FLIGHT_GATE_NAMES).toContain("skill-ref");
    const { gate } = fixture();
    const approved = await gate.vet(
      contextOf({
        type: "plan",
        graph: TaskGraph.parse(planText({ 1: "none" }), translate),
        rows: [],
      }),
    );
    expect(approved.ok).toBe(true);
    expect(approved.checked.map((row) => row.row)).toContain("skill-ref");

    // The sentence the station produces has ONE home — the word table's template — and this
    // arm takes its fixture from that home instead of typing a second copy: a copy would pass
    // for whatever sentence the table happened to hold and would never observe the gate
    // passing the conclusion through. The fill itself belongs to the producer and is pinned
    // there (`run/advance/__tests__/reads.test.ts`), on the real step.
    const template = new Words({ clock: new Clock(() => FIXED_NOW) }).refusalWords().skillRef;
    expect(template).toContain("{keys}");
    const detail = template.replace("{keys}", "superpowers:brainstorming");
    const refused = await gate.vet(contextOf({ rows: [{ station: "skill-ref", detail }] }));
    expect(refused.ok).toBe(false);
    expect(refused.gate).toBe("skill-ref");
    expect(refused.reason).toBeUndefined();
    // The conclusion cell IS the station's sentence — the gate adds the row name once and
    // spells no conclusion of its own.
    expect(refused.record?.detail).toBe(detail);
    expect(refused.record?.detail).not.toContain("{keys}");
  });

  it("makes every declared reason reachable through a row", async () => {
    const seen = new Set<string>();
    const dirty = fixture({ clean: false });
    seen.add(String((await dirty.gate.vet(contextOf())).reason));
    const live = fixture();
    const held = await live.gate.vet(
      contextOf({
        inflight: {
          kind: "held",
          pid: 4242,
          command: "cdd implement --tasks 1 --plan p9.md",
          startedAt: 0,
          wave: "1",
          slug: "p9",
          cycle: 1,
          attempt: 1,
          alive: true,
          targetGone: [],
        },
      }),
    );
    seen.add(String(held.reason));
    const corrupt = fixture();
    const locked = await corrupt.gate.vet(
      contextOf({ inflight: { kind: "corrupt", locked: true } }),
    );
    seen.add(String(locked.reason));
    const looped = fixture();
    const graph = await looped.gate.vet(
      contextOf({ type: "wave", graph: TaskGraph.parse(planText({ 1: "1" }), translate) }),
    );
    seen.add(String(graph.reason));
    const doc = fixture();
    doc.docs.doc = [finding("presence")];
    const contract = await doc.gate.vet(
      contextOf({
        type: "phase-spec",
        doc: { docKey: "phase-spec", path: DOC_REL, content: "body" },
        rows: [],
      }),
    );
    seen.add(String(contract.reason));
    const boundary = fixture();
    const routed = await boundary.gate.vet(
      contextOf({ op: "review", route: headOf("implement", "wave") }),
    );
    seen.add(String(routed.reason));
    expect([...seen].sort()).toEqual([...PRE_FLIGHT_REASONS].sort());
  });

  it("takes the record's name from the artifact matrix, not a second spelling", () => {
    // One home for a tree-level name: the matrix row IS the name, and the record's own
    // constant is derived from it — a rename in the matrix moves the record with it.
    expect(Refusal.FILE).toBe(WORKSPACE_ARTIFACTS.refusal);
    const names = Object.values(WORKSPACE_ARTIFACTS);
    expect(new Set(names).size).toBe(names.length);
  });

  it("refuses a record whose station names no row of the set", () => {
    const { refusal, root } = fixture();
    refusal.write({
      slug: SLUG,
      op: "implement",
      type: "wave",
      cycle: 1,
      attempt: 1,
      station: "tree-claen" as never,
      detail: "a hand-edited word",
    });
    expect(refusal.readRaw()).toEqual({
      kind: "corrupt",
      reason: "its `station` names no pre-flight row",
    });
    // The bytes really are on the workspace family's root — not inside a slug directory.
    expect(existsSync(path.join(root.path, Refusal.FILE))).toBe(true);
    expect(existsSync(path.join(root.path, SLUG, Refusal.FILE))).toBe(false);
  });
});

describe("the route leg — the dispatch boundary", () => {
  /** The word table, read through its public face — every expectation below derives from it
   *  rather than typing a second copy of a byte. */
  const words = new Words({ clock: new Clock(() => FIXED_NOW) });

  it("has a leg on every face — a row the set declares is a row the gate can judge", async () => {
    // A name typed into the union and the array but given no leg makes `PreFlight#judge` throw
    // `has no leg` on EVERY dispatch that reaches it; walking each face's derived set is what
    // reds instead. The stations are the one exception: this fixture carries no input face, so
    // they stand down and are absent from the order.
    for (const type of [
      "wave",
      "plan",
      "branch",
      "phase-spec",
      "standalone-spec",
      "charter",
    ] as const) {
      const { gate } = fixture();
      const verdict = await gate.vet(contextOf({ type }));
      expect(verdict.ok, type).toBe(true);
      const standing = PreFlight.rowsOf(type, { graph: false }).filter(
        (row) => !PreFlight.isStation(row),
      );
      expect(verdict.order, type).toEqual(standing);
      expect(standing, type).toContain("route");
    }
  });

  it("refuses a command that is not the step the head names", async () => {
    const { gate } = fixture();
    const verdict = await gate.vet(
      contextOf({ type: "wave", op: "implement", route: headOf("review", "wave") }),
    );
    expect(verdict.ok).toBe(false);
    expect(verdict.gate).toBe("route");
    expect(verdict.reason).toBe("not-your-turn");
    // The record's own cells, through the ONE write point.
    expect(verdict.record).toEqual({
      slug: SLUG,
      op: "implement",
      type: "wave",
      cycle: 1,
      attempt: 1,
      station: "route",
      detail: "not-your-turn",
    });
    // The boundary answers before the stations, so nothing they would have said is on record.
    expect(verdict.order.at(-1)).toBe("route");
    expect(verdict.order).not.toContain("no-host");
    // The same head with the request it names: the row passes, and the wave gate keeps its own
    // row — this row judges only the pair it was handed.
    const approved = await gate.vet(
      contextOf({ type: "wave", op: "review", route: headOf("review", "wave") }),
    );
    expect(approved.ok).toBe(true);
  });

  it("compares the target's TYPE too — an op-only compare would admit the mirrors", async () => {
    const { gate } = fixture();
    // Mirror ①: the head names a wave review while the request asks for the branch review.
    // Both fold onto `review`, so the verb half alone passes here — the type half is what
    // refuses.
    const wave = await gate.vet(
      contextOf({ type: "branch", op: "review", route: headOf("review", "wave") }),
    );
    expect(wave.ok).toBe(false);
    expect(wave.gate).toBe("route");
    expect(wave.record?.detail).toBe("not-your-turn");
    // Its neighbour: the same request under the head that names the branch step.
    const branch = await gate.vet(
      contextOf({ type: "branch", op: "review", route: headOf("review", "branch") }),
    );
    expect(branch.ok).toBe(true);
    // Mirror ②: a head naming the branch step against a request for the wave's implement round
    // — the same target TYPE question asked the other way, caught by the verb half.
    const verb = await gate.vet(
      contextOf({ type: "branch", op: "implement", route: headOf("review", "branch") }),
    );
    expect(verb.ok).toBe(false);
    expect(verb.record?.detail).toBe("not-your-turn");
  });

  it("reads the head's every verb, and stands down when the head names no step", async () => {
    const { gate } = fixture();
    // The four head verbs of `run/advance/next.ts#Hop` collapse onto three ops HERE because
    // the fold happened at the assembly (`Lifecycle.opOf`), never in this segment: the fourth
    // word, `branch-review`, is the branch step below. A full compare admits each.
    const heads: readonly RouteHead[] = [
      headOf("implement", "wave"),
      headOf("review", "wave"),
      headOf("fix", "wave"),
      headOf("review", "branch"),
    ];
    for (const head of heads) {
      const verdict = await gate.vet(contextOf({ type: head.type, op: head.op, route: head }));
      expect(verdict.ok, `${head.op}/${head.type}`).toBe(true);
    }
    // The headless arm: a closure, a face-to-face handoff and the failure face all hand over
    // no step, so there is no second named step to be out of turn
    // with — and the row still RAN (it is in the order), it simply judged nothing.
    for (const op of ["implement", "review", "fix"] as const) {
      const verdict = await gate.vet(contextOf({ type: "wave", op, route: null }));
      expect(verdict.ok, op).toBe(true);
      expect(verdict.order, op).toContain("route");
    }
  });

  it("refuses the round an unfinished review's fix owes, before the wave gate could answer", async () => {
    const { gate } = fixture();
    // The head is the pending fix — `pending-fix` is the HEAD's routing word (`reason:`), not a
    // refusal word — and the request asks for the implement round instead.
    const verdict = await gate.vet(
      contextOf({ type: "wave", op: "implement", route: headOf("fix", "wave") }),
    );
    expect(verdict.ok).toBe(false);
    expect(verdict.gate).toBe("route");
    expect(verdict.reason).toBe("not-your-turn");
    expect(verdict.order.at(-1)).toBe("route");
    // The same request made into the fix the head names: the boundary passes it, and the wave
    // gate is left to judge the batch it asked for.
    const owed = await gate.vet(
      contextOf({ type: "wave", op: "fix", route: headOf("fix", "wave") }),
    );
    expect(owed.ok).toBe(true);
  });

  it("opens no deviation channel — no flag admits a request the head does not name", async () => {
    // `--cutover` takes over a RECORD; it is not an authorization for a step the head never
    // named. The takeover flag is the only request-side flag the gate reads, and this row reads
    // nothing but its own pair — so the same refusal answers with and without it.
    for (const cutover of [false, true]) {
      const { gate } = fixture();
      const verdict = await gate.vet(
        contextOf({
          type: "wave",
          op: "implement",
          route: headOf("fix", "wave"),
          ...(cutover ? { cutover: true } : {}),
        }),
      );
      expect(verdict.ok, String(cutover)).toBe(false);
      expect(verdict.gate, String(cutover)).toBe("route");
      expect(verdict.reason, String(cutover)).toBe("not-your-turn");
    }
  });

  it("keeps the refused tail and the routed reason in their own word domains", async () => {
    const { gate } = fixture();
    const verdict = await gate.vet(
      contextOf({ type: "wave", op: "implement", route: headOf("fix", "wave") }),
    );
    const record = verdict.record;
    if (record === undefined) throw new Error("a route refusal booked no record");
    const table = words.refusalWords();
    // The `refused:` row the board renders, derived from the word table's own token.
    const refused = `${table.token} ${record.op} ${record.cycle}·a${record.attempt} ${record.station} · ${record.detail}`;
    expect(refused).toBe("refused: implement 1·a1 route · not-your-turn");
    // The routing word the SAME tree's `reason:` row carries lives in the OTHER closed table
    // (`run/advance/next.ts#DISPATCH_REASON`), and the two cells are not interchangeable: each
    // vocabulary holds its own word only. Swapping them reds here.
    const routed = NEXT_HOP_REASON.pendingFix;
    expect(routed).not.toBe(record.detail);
    expect(PRE_FLIGHT_REASONS as readonly string[]).toContain(record.detail);
    expect(PRE_FLIGHT_REASONS as readonly string[]).not.toContain(routed);
    expect(Object.values(DISPATCH_REASON).map((row) => row.token)).toContain(routed);
    // The reverse direction, read over the WHOLE refusal domain instead of one word: no
    // `refused:` word may reach the `reason:` table either, with the one declared exception —
    // a word that is also a pre-flight ROW id is the structure leg's own reuse of the gate ids
    // (`DISPATCH_REASON` opens with them). `not-your-turn` is a reason and no row, so a table
    // that took it into `reason:` reds here while every assertion above stayed green.
    const gateIds: readonly string[] = PRE_FLIGHT_GATE_NAMES;
    const routedTokens = Object.values(DISPATCH_REASON).map((row) => row.token);
    for (const word of PRE_FLIGHT_REASONS) {
      if (gateIds.includes(word)) continue;
      expect(routedTokens, word).not.toContain(word);
    }
    // Two faces, two prefixes: `refused:` and `reason:` are different rows.
    expect(table.token).not.toBe(words.station("reason"));
  });

  it("hands the surface the hop its `route` refusal demands, and only that row's", async () => {
    const { gate } = fixture();
    const verdict = await gate.vet(
      contextOf({
        type: "wave",
        op: "implement",
        route: headOf("review", "wave"),
        nextHop: ROUTE_HOP,
      }),
    );
    expect(verdict.gate).toBe("route");
    // The hop rides the verdict as the SAME object the context carried: the gate carries and
    // decides, it never renders.
    expect(verdict.next).toBe(ROUTE_HOP);
    // The record's conclusion stays the reason word — the board's `refused:` row prints that
    // cell, so the demanded step may not join it (`details` untouched, `#detailOf` unmoved).
    expect(verdict.details).toBeUndefined();
    expect(verdict.record?.detail).toBe("not-your-turn");
  });

  it("leaves the other structural rows' refusals without a hop — the assembly side", async () => {
    // The dirty tree refuses before `route` ever judges, and its recovery sentence names a
    // tree to clean, never a step to dispatch — so the hop in the context stays unprinted.
    const { gate } = fixture({ clean: false });
    const verdict = await gate.vet(contextOf({ nextHop: ROUTE_HOP }));
    expect(verdict.ok).toBe(false);
    expect(verdict.gate).toBe("tree-clean");
    expect(verdict.next).toBeUndefined();
  });

  it("spells no second fold — the head's verb is folded where it is assembled, not here", () => {
    // The tree's ONE fold is `run/advance/lifecycle.ts#Lifecycle.opOf` (`branch-review →
    // review`). A second table typed into this segment would be a copy no reader could keep in
    // step, so the word it folds never appears here as a STRING LITERAL — the shape a `case`, a
    // comparison or a mapping key would need. Prose that merely names the fold is prose, not a
    // second table, which is why the pattern requires a quote and not a backtick.
    const spelled = /["']branch-review["']/;
    for (const file of gateModules()) {
      const text = readFileSync(path.join(GATE_DIR, file), "utf8");
      expect(spelled.test(text), file).toBe(false);
    }
  });
});

describe("the graph leg", () => {
  it("refuses a self-dependent plan from the graph's own failure set", async () => {
    const { gate } = fixture();
    const verdict = await gate.vet(
      contextOf({
        type: "wave",
        graph: TaskGraph.parse(planText({ 1: "1", 2: "none" }), translate),
      }),
    );
    expect(verdict.ok).toBe(false);
    expect(verdict.gate).toBe("graph");
    expect(verdict.reason).toBe("graph");
    // The detail is the graph's ONE rendered template, and it names the edge.
    expect(verdict.details?.[0]).toContain("self-loop@T1");
    expect(verdict.order).toEqual(["tree-clean", "in-flight", "graph"]);
  });

  it("passes the same plan once the injected graph answers no issue — the leg is not vacuous", async () => {
    const { gate } = fixture();
    const empty = {
      validate: () => [],
      batches: () => [],
      nodes: () => [],
    } as unknown as TaskGraph;
    const verdict = await gate.vet(contextOf({ type: "wave", graph: empty }));
    expect(verdict.ok).toBe(true);
    expect(verdict.order).toContain("graph");
  });
});

describe("a refusal books no round", () => {
  it("writes the tree's refusal fact and leaves the ledger untouched", async () => {
    const { gate, ledger, refusal } = fixture({ clean: false });
    expect(ledger.read()).toBeNull();
    const verdict = await gate.vet(contextOf());
    expect(verdict.ok).toBe(false);
    expect(gate.settle(verdict)?.kind).toBe("published");
    // The record states the refusal and the coordinate it WOULD have consumed…
    const state = refusal.readRaw();
    expect(state.kind).toBe("standing");
    expect(state.kind === "standing" ? state.facts.cycle : null).toBe(1);
    // …and no round is booked under it: the ledger has no document at all.
    expect(ledger.read()).toBeNull();
    expect(ledger.rounds(`tasks-1`)).toEqual([]);
  });
});

describe("the refusal's timestamp", () => {
  it("takes `at` from the injected clock", async () => {
    const { gate, refusal, clock } = fixture({ clean: false });
    gate.settle(await gate.vet(contextOf()));
    const state = refusal.readRaw();
    expect(state.kind === "standing" ? state.facts.at : null).toBe(clock.isoOf(FIXED_NOW));
  });

  it("reads no clock of its own anywhere in this segment", () => {
    const files = gateModules();
    expect(files.length).toBeGreaterThan(2);
    for (const file of files) {
      const text = readFileSync(path.join(GATE_DIR, file), "utf8");
      expect(text).not.toContain("Date.now()");
      expect(text).not.toContain("new Date()");
    }
  });
});

describe("at most one refusal", () => {
  it("keeps ONE fact across two refusals, the second replacing the first", async () => {
    const { gate, refusal, root } = fixture({ clean: false });
    gate.settle(await gate.vet(contextOf({ type: "wave" })));
    gate.settle(await gate.vet(contextOf({ type: "phase-spec", doc: null })));
    const state = refusal.readRaw();
    expect(state.kind).toBe("standing");
    expect(state.kind === "standing" ? state.facts.station : null).toBe("tree-clean");
    expect(state.kind === "standing" ? state.facts.type : null).toBe("phase-spec");
    // One record, not a queue.
    const names = readdirSync(path.join(root.path)).sort();
    expect(names).toEqual([Refusal.FILE]);
  });
});

describe("judging and settling", () => {
  it("leaves a standing record standing when a preview only judges the tree", async () => {
    const { gate, refusal, tree } = fixture({ clean: false });
    gate.settle(await gate.vet(contextOf()));
    expect(refusal.readRaw().kind).toBe("standing");
    // The tree is clean again and the same dispatch would pass: the PREVIEW judges it and
    // writes nothing, so the fact the tree actually holds still stands.
    tree.clean = true;
    const preview = await gate.vet(
      approvedPlanContext(ledgerTarget({ planTasks: [1], recordedTasks: [], layers: [[1]] })),
    );
    expect(preview.ok).toBe(true);
    expect(refusal.readRaw().kind).toBe("standing");
  });

  it("clears the fact at the door when a dispatch settles an approved verdict", async () => {
    const { gate, refusal, tree } = fixture({ clean: false });
    gate.settle(await gate.vet(contextOf()));
    expect(refusal.readRaw().kind).toBe("standing");
    tree.clean = true;
    const approved = await gate.vet(
      approvedPlanContext(ledgerTarget({ planTasks: [1], recordedTasks: [], layers: [[1]] })),
    );
    expect(approved.ok).toBe(true);
    expect(gate.settle(approved)).toBeNull();
    expect(refusal.readRaw()).toEqual({ kind: "absent" });
    expect(refusal.read(SLUG)).toEqual({ kind: "absent" });
  });

  it("records no refusal while judging and publishes it only at the settle", async () => {
    const { gate, refusal } = fixture({ clean: false });
    const verdict = await gate.vet(contextOf());
    expect(verdict.ok).toBe(false);
    // The verdict carries the cells the write point needs…
    expect(verdict.record).toEqual({
      slug: SLUG,
      op: "implement",
      type: "wave",
      cycle: 1,
      attempt: 1,
      station: "tree-clean",
      detail: "dirty-tree",
    });
    // …and nothing has landed yet.
    expect(refusal.readRaw()).toEqual({ kind: "absent" });
    expect(gate.settle(verdict)?.kind).toBe("published");
    expect(refusal.readRaw().kind).toBe("standing");
  });
});

describe("the record the gate writes", () => {
  it("lands the cells the verdict carried, and every row's conclusion is its own", async () => {
    for (const { label, fx, ctx, detail } of writtenRefusals()) {
      const verdict = await fx.gate.vet(ctx);
      expect(verdict.ok, label).toBe(false);
      // The cell is the row's own conclusion in the gate's vocabulary — a reason word, the
      // row's first finding line, or the station's body — never a rendered sentence.
      expect(verdict.record?.detail, label).toBe(detail);
      expect(fx.gate.settle(verdict)?.kind, label).toBe("published");

      // Read the WRITER's byte, not the reader's value: the record on disk is what a later
      // board renders, so the cell under judgment is the file's own.
      const text = readFileSync(path.join(fx.root.path, Refusal.FILE), "utf8");
      const facts = JSON.parse(text) as Record<string, unknown>;
      expect(text, label).toBe(`${JSON.stringify(facts, null, 2)}\n`);

      // Eight cells, one record, and the verdict's own record is what landed.
      expect(Object.keys(facts).sort(), label).toEqual([
        "at",
        "attempt",
        "cycle",
        "detail",
        "op",
        "slug",
        "station",
        "type",
      ]);
      expect(facts, label).toEqual({ at: fx.clock.isoOf(FIXED_NOW), ...verdict.record });

      // ONE line, and never opened by the station word: the station is already its own cell,
      // so a sentence (or a row led by the station) would be the second spelling this cell
      // exists to prevent.
      expect(String(facts.detail).includes("\n"), label).toBe(false);
      expect(String(facts.detail).startsWith(String(facts.station)), label).toBe(false);
    }
  });
});

describe("a record the tree refuses", () => {
  it("keeps the verdict and names the station when the publish fails", async () => {
    const { gate, refusal } = fixture({ clean: false, ops: new ReadOnlyRecordOps() });
    const verdict = await gate.vet(contextOf());
    expect(verdict.ok).toBe(false);
    expect(verdict.gate).toBe("tree-clean");
    // The publish is an OBSERVATION: the verdict survives it and the failure is a value.
    const publish = gate.settle(verdict);
    expect(publish?.kind).toBe("not-published");
    expect(publish?.facts.station).toBe("tree-clean");
    expect(publish?.kind === "not-published" ? publish.reason : "").toContain("EACCES");
    expect(refusal.readRaw()).toEqual({ kind: "absent" });
  });
});

describe("the door's expiry", () => {
  it("reads the fact without clearing it, and clears an absent record without throwing", async () => {
    const { gate, refusal } = fixture({ clean: false });
    gate.settle(await gate.vet(contextOf()));
    // A read does not clear, and neither does a second look at the record.
    expect(refusal.read(SLUG).kind).toBe("standing");
    expect(refusal.readRaw().kind).toBe("standing");
    // The release point's clearance (`InFlight#release`, T12) is the same idempotent,
    // fail-open call the door makes: an absent record is not an error.
    refusal.clear();
    expect(refusal.readRaw()).toEqual({ kind: "absent" });
    refusal.clear();
    expect(refusal.readRaw()).toEqual({ kind: "absent" });
  });

  it("reads another workspace's standing record as absent, and the tree's read as standing", async () => {
    const { gate, refusal } = fixture({ clean: false });
    gate.settle(await gate.vet(contextOf({ slug: "other" })));
    expect(refusal.read(SLUG)).toEqual({ kind: "absent" });
    expect(refusal.readRaw().kind).toBe("standing");
  });
});

describe("the three takeover legs", () => {
  it("never crosses a live holder, whatever the flag says", async () => {
    const { gate } = fixture();
    const verdict = await gate.vet(
      contextOf({
        cutover: true,
        inflight: {
          kind: "held",
          pid: 4242,
          command: "cdd implement --tasks 1 --plan p9.md",
          startedAt: 0,
          wave: "1",
          slug: "p9",
          cycle: 1,
          attempt: 1,
          alive: true,
          targetGone: [],
        },
      }),
    );
    expect(verdict.gate).toBe("in-flight");
    // …and the leg is false on both cells: the record is not takeable, and the gate refused the
    // row it rests on.
    expect(new Authority().abortAllowed({ verdict, takeable: false })).toBe(false);
    expect(new Authority().abortAllowed({ verdict, takeable: true })).toBe(false);
  });

  it("holds a dead record without the flag, and prints the one command that lifts it", async () => {
    // The paired half of the arm above: the flag is what lifts a dead holder, so the SAME
    // reading without it is the `held` refusal — the verdict, not the printed bytes (those
    // belong to the surface face).
    const record = {
      kind: "held" as const,
      pid: 4242,
      command: "cdd implement --tasks 1 --plan p9.md",
      startedAt: 0,
      wave: "1",
      slug: "p9",
      cycle: 1,
      attempt: 1,
      alive: false,
      targetGone: [],
    };
    const refused = await fixture().gate.vet(contextOf({ inflight: record }));
    expect(refused.ok).toBe(false);
    expect(refused.gate).toBe("in-flight");
    expect(refused.reason).toBe("held");
    // …and the flag lifts exactly that reading, so the two arms differ by one cell.
    const lifted = await fixture().gate.vet(contextOf({ cutover: true, inflight: record }));
    expect(lifted.ok).toBe(true);
  });

  it("lifts an unreadable record under the flag — and never needs it when no lock stands", async () => {
    // The second takeable arm at the gate: an unreadable record is a holder only while its
    // carrier corroborates it. With the lock on disk the flag is what lifts the refusal; with
    // nothing behind it, there is no holder for the flag to cross.
    const locked = await fixture().gate.vet(
      contextOf({ inflight: { kind: "corrupt", locked: true } }),
    );
    expect(locked.reason).toBe("corrupt-record");
    const lifted = await fixture().gate.vet(
      contextOf({ cutover: true, inflight: { kind: "corrupt", locked: true } }),
    );
    expect(lifted.ok).toBe(true);
    const unlocked = await fixture().gate.vet(
      contextOf({ inflight: { kind: "corrupt", locked: false } }),
    );
    expect(unlocked.ok).toBe(true);
  });

  it("still holds when a document gate refuses after the in-flight gate passed", async () => {
    const { gate, docs } = fixture();
    docs.doc = [finding("presence")];
    const verdict = await gate.vet(
      contextOf({
        cutover: true,
        type: "phase-spec",
        doc: { docKey: "phase-spec", path: DOC_REL, content: "body" },
        rows: [],
      }),
    );
    expect(verdict.gate).toBe("doc-contract");
    // The record is about the TREE: the in-flight gate passed, so the takeover stands.
    expect(new Authority().abortAllowed({ verdict, takeable: true })).toBe(true);
  });

  it("holds legs ② and ③ back when the structure leg refused", async () => {
    const { gate } = fixture();
    const verdict = await gate.vet(
      contextOf({
        cutover: true,
        inflight: {
          kind: "held",
          pid: 9,
          command: "cdd implement --tasks 1 --plan p9.md",
          startedAt: 0,
          wave: "1",
          slug: "p9",
          cycle: 1,
          attempt: 1,
          alive: false,
          targetGone: ["plan"],
        },
      }),
    );
    expect(verdict.ok).toBe(true);
    expect(verdict.gate).toBeUndefined();
    // The gate passed the takeable record: leg ① holds…
    expect(new Authority().abortAllowed({ verdict, takeable: true })).toBe(true);
    // …and with a structural refusal instead, the reopen waits for the tree:
    const refused = await fixture({ clean: false }).gate.vet(contextOf());
    const answer = new Authority().takeover({
      verdict: refused,
      takeable: false,
      reopenRequested: true,
    });
    expect(answer).toEqual({ kind: "structure" });
  });

  it("composes the three legs in one answer", () => {
    const authority = new Authority();
    const approved: PreFlightVerdict = {
      ok: true,
      order: ["tree-clean", "in-flight"],
      checked: [],
    };
    const refused: PreFlightVerdict = {
      ok: false,
      gate: "tree-clean",
      reason: "dirty-tree",
      order: ["tree-clean"],
      checked: [],
    };
    // Leg ① alone.
    expect(
      authority.takeover({ verdict: approved, takeable: true, reopenRequested: false }),
    ).toEqual({
      kind: "allowed",
      aborted: true,
      reopened: false,
    });
    // Legs stack.
    expect(
      authority.takeover({ verdict: approved, takeable: true, reopenRequested: true }),
    ).toEqual({
      kind: "allowed",
      aborted: true,
      reopened: true,
    });
    // Leg ② alone.
    expect(
      authority.takeover({ verdict: approved, takeable: false, reopenRequested: true }),
    ).toEqual({
      kind: "allowed",
      aborted: false,
      reopened: true,
    });
    // Leg ③: neither leg, and the structure leg passed.
    expect(
      authority.takeover({ verdict: approved, takeable: false, reopenRequested: false }),
    ).toEqual({
      kind: "blocked",
    });
    // The first refuser rules instead of the double-gap message.
    expect(
      authority.takeover({ verdict: refused, takeable: false, reopenRequested: false }),
    ).toEqual({
      kind: "structure",
    });
  });
});

describe("the in-flight row's two absences", () => {
  /** One checked reading of the in-flight row, as the gate renders it. */
  const readingOf = (verdict: PreFlightVerdict): unknown =>
    verdict.checked.find((row) => row.row === "in-flight")?.reading;

  it("reads `carrier-only` for a record absent while its carrier stands, and `free` without one", async () => {
    // ONE fixture, two cells: only the carrier's presence differs, so the pair separates
    // "the tree is free" from "a dispatch left its mark". `free` claims no dispatch holds the
    // tree; a standing lock carrier is exactly the trace that refuses to say so.
    const carrierOnly = await fixture().gate.vet(
      contextOf({ inflight: { kind: "absent", locked: true } }),
    );
    expect(carrierOnly.ok).toBe(true);
    expect(readingOf(carrierOnly)).toEqual({ kind: "in-flight", state: "carrier-only" });
    const free = await fixture().gate.vet(
      contextOf({ inflight: { kind: "absent", locked: false } }),
    );
    expect(free.ok).toBe(true);
    expect(readingOf(free)).toEqual({ kind: "in-flight", state: "free" });
  });

  it("still refuses no absence — the carrier reading changes the word, not the door", async () => {
    // The gate judges occupancies, not residue: an absent record passes with or without a
    // carrier behind it, and the takeover flag is not what lifts it. The word's own reader is
    // the `checked:` face, so this pair pins the door against a second refusal.
    const carrierOnly = await fixture().gate.vet(
      contextOf({ inflight: { kind: "absent", locked: true } }),
    );
    expect(carrierOnly.gate).toBeUndefined();
    expect(carrierOnly.reason).toBeUndefined();
  });
});

describe("the two yielding conditions", () => {
  it("stands every station down when the face has no input face", async () => {
    // A wave dispatch whose derived open batch is empty names no input face at all: the station
    // rows did not RUN, so they are absent from both the order and the checked face — a yield
    // would report a judgment the tree never made.
    const { gate } = fixture();
    const verdict = await gate.vet(contextOf({ rows: null }));
    expect(verdict.ok).toBe(true);
    for (const station of ROW_STATIONS) {
      expect(verdict.order).not.toContain(station);
      expect(rowsLabelled(verdict, station)).toEqual([]);
    }
  });

  it("records no station when a row before them refused", async () => {
    const { gate } = fixture({ clean: false });
    const verdict = await gate.vet(
      contextOf({ rows: [{ station: "no-host", detail: "no harness detected" }] }),
    );
    expect(verdict.ok).toBe(false);
    for (const station of ROW_STATIONS) {
      expect(verdict.order).not.toContain(station);
      expect(rowsLabelled(verdict, station)).toEqual([]);
    }
  });

  it("refuses on the first station and rides the rest as details", async () => {
    const { gate, refusal } = fixture();
    const verdict = await gate.vet(
      contextOf({
        rows: [
          { station: "no-host", detail: "no harness detected" },
          { station: "artifact", detail: "the sidecar is misplaced" },
        ],
      }),
    );
    expect(verdict.gate).toBe("no-host");
    // A station refusal carries no reason word: the station IS the row and the detail is the
    // row's own conclusion.
    expect(verdict.reason).toBeUndefined();
    expect(verdict.details).toEqual(["the sidecar is misplaced"]);
    gate.settle(verdict);
    // The recorded fact keeps the first row's conclusion, never the station head.
    const state = refusal.readRaw();
    expect(state.kind === "standing" ? state.facts.detail : null).toBe("no harness detected");
    expect(state.kind === "standing" ? state.facts.station : null).toBe("no-host");
  });

  it("lets every declared rule row yield rather than claim a pass it never judged", async () => {
    const { gate } = fixture();
    const verdict = await gate.vet(contextOf({ rows: [] }));
    // A wave dispatch judges no document and no ledger fact: both rule families yield.
    expect(skipReasons(verdict)).toContain("no-doc-target");
    expect(skipReasons(verdict)).toContain("no-ledger-facts");
    // A plan document judged without an injected layer set says so on the one layer-reading
    // row instead of reading `passed` for it.
    const plan = fixture();
    const judged = await plan.gate.vet(
      contextOf({
        type: "plan",
        graph: TaskGraph.parse(planText({ 1: "none" }), translate),
        doc: { docKey: "plan", path: DOC_REL, content: "body" },
        rows: [],
      }),
    );
    expect(judged.ok).toBe(true);
    const yielding = judged.checked.filter(
      (row) => row.reading.kind === "skipped" && row.reading.reason === "no-plan-layers",
    );
    expect(yielding).toHaveLength(1);
  });

  it("reads a proven-closed document as a yield on exactly the exempt rows", async () => {
    const { gate, docs } = fixture();
    docs.closed = true;
    const verdict = await gate.vet(
      contextOf({
        type: "phase-spec",
        doc: { docKey: "phase-spec", path: DOC_REL, content: "body" },
        rows: [],
      }),
    );
    expect(verdict.ok).toBe(true);
    const exempt = RULE_REGISTRY.filter(
      (row) =>
        row.scope === "doc" &&
        row.skipWhenClosed &&
        (row.docTypes === "all" || row.docTypes.includes("phase-spec")),
    );
    const yielded = verdict.checked.filter(
      (row) => row.reading.kind === "skipped" && row.reading.reason === "closed-document",
    );
    expect(yielded.map((row) => row.row).sort()).toEqual(exempt.map((row) => row.id).sort());
  });
});

describe("the checked face's readings", () => {
  it("reports the plan-ahead count on the plan-ledger row", async () => {
    const { gate } = fixture();
    const ahead = await gate.vet(
      approvedPlanContext(ledgerTarget({ planTasks: [1, 2], recordedTasks: [1], layers: [[1]] })),
    );
    expect(ahead.ok).toBe(true);
    // Two rows: the gate's own label, then the plan-ahead INFO row beside it.
    expect(rowsLabelled(ahead, "plan-ledger")).toEqual([
      { row: "plan-ledger", reading: { kind: "ran" } },
      { row: "plan-ledger", reading: { kind: "plan-ledger", ahead: 1 } },
    ]);
    // The neighbour arm: a ledger that holds every plan task reports nothing ahead.
    const settled = await gate.vet(
      approvedPlanContext(ledgerTarget({ planTasks: [1], recordedTasks: [1], layers: [[1]] })),
    );
    expect(rowsLabelled(settled, "plan-ledger")).toEqual([
      { row: "plan-ledger", reading: { kind: "ran" } },
    ]);
  });

  it("judges a REAL Documents, not only the dictated double", async () => {
    const repo = tempRepo();
    const root = new WorkspaceRoot({
      basis: RepoRoot.of(repo),
      now: () => FIXED_NOW,
      baseName: "base.json",
    });
    const docs = new Documents({
      readText: (target) => ({ kind: "text", target, value: "body" }),
      today: FIXED_TODAY,
      textWriter: (target) => ({ kind: "written", target }),
      translate,
    });
    const gate = new PreFlight({
      repoRoot: repo,
      tree: { isClean: async () => true },
      docs,
      refusal: new Refusal({ root, clock: new Clock(() => FIXED_NOW) }),
    });
    const verdict = await gate.vet(
      contextOf({
        type: "phase-spec",
        doc: { docKey: "phase-spec", path: DOC_REL, content: "body" },
        rows: [],
      }),
    );
    // A `Documents` built without a document world refuses with its own ONE finding, and the
    // gate reports that finding rather than a shape of its own.
    expect(verdict.ok).toBe(false);
    expect(verdict.gate).toBe("doc-contract");
    expect(verdict.details?.[0]).toContain("no-world@world");
    // The rule rows are the real registry's, so the checked face is the slice's own table.
    const ruleIds = new Set(verdict.checked.map((row) => row.row));
    for (const declaration of RULE_REGISTRY) expect(ruleIds).toContain(declaration.id);
  });
});

describe("the segment boundary", () => {
  it("imports no later run segment — every relative specifier resolved where the loader reads it", () => {
    const modules = gateModules();
    expect(modules.length).toBeGreaterThan(2);
    for (const name of modules) {
      const text = readFileSync(path.join(GATE_DIR, name), "utf8");
      expect(foreignEdges(GATE_DIR, text)).toEqual([]);
    }
  });

  it("sees a reach when there is one — the ban cannot pass on a spelling mismatch", () => {
    // The violation arm: the plausible later move once the occupancy reading is reachable
    // from the gate. A quote-prefix needle (`"run/dispatch`) reads `false` on exactly this
    // import — no relative specifier spells the tree path, which is why the verdict resolves.
    const reach = 'import type { InFlight } from "../dispatch/inflight.ts";';
    expect(foreignEdges(GATE_DIR, reach)).toEqual(["../dispatch/inflight.ts"]);
    // The neighbour arm: the one downward edge inside `run/`, and a cross-slice read.
    const allowed = [
      'import { Ledger } from "../ledger/ledger.ts";',
      'import { Documents } from "../../docs/index.ts";',
    ].join("\n");
    expect(foreignEdges(GATE_DIR, allowed)).toEqual([]);
    // Prose is not an edge: a comment quoting the ban is no reach at all.
    expect(foreignEdges(GATE_DIR, '// never import "../dispatch/inflight.ts" here')).toEqual([]);
  });

  it("spells no consumer byte — the diagnostic line belongs to the render face", () => {
    const modules = gateModules();
    expect(modules.length).toBeGreaterThan(2);
    for (const name of modules) {
      const text = readFileSync(path.join(GATE_DIR, name), "utf8");
      expect(spellsConsumerByte(text)).toBe(false);
    }
    // The needle is the surface's own line, so a segment that printed it answers `true`.
    const published = 'io.stderr("cdd: the refusal record was not published — EACCES")';
    expect(spellsConsumerByte(published)).toBe(true);
  });
});

describe("the plan-freeze declaration face", () => {
  it("hands the declared block set to the checked face, verbatim", async () => {
    const { gate } = fixture();
    const verdict = await gate.vet(contextOf({ type: "plan", frozen: [3, 7] }));
    expect(verdict.ok).toBe(true);
    const row = verdict.checked.find((candidate) => candidate.row === PLAN_FREEZE_ROW);
    expect(row?.reading).toEqual({ kind: "plan-freeze", blocks: [3, 7] });
  });

  it("prints the row's name alone when no block is frozen — zero braces", async () => {
    // The gate's declared "no value" reading: a document with no frozen block prints its row
    // label and no block set, so the value never fabricates an empty `{}`.
    const { gate } = fixture();
    const verdict = await gate.vet(contextOf({ type: "plan", frozen: [] }));
    const row = verdict.checked.find((candidate) => candidate.row === PLAN_FREEZE_ROW);
    expect(row?.reading).toEqual({ kind: "ran" });
  });

  it("refuses nothing — no pre-dispatch refusal originates from this row", async () => {
    // The declaration face judges no byte: a frozen set is a fact the `checked:` rows carry,
    // never a refusal. The round's own output check owns the judgment.
    const { gate } = fixture();
    const verdict = await gate.vet(contextOf({ type: "plan", frozen: [3, 7] }));
    expect(verdict.ok).toBe(true);
    expect(verdict.gate).toBeUndefined();
    expect(verdict.reason).toBeUndefined();
  });

  it("runs only on the document faces — a wave or branch dispatch declares no block", async () => {
    for (const type of ["wave", "branch"] as const) {
      const { gate } = fixture();
      const verdict = await gate.vet(contextOf({ type, frozen: [3, 7] }));
      expect(verdict.checked.map((row) => row.row)).not.toContain(PLAN_FREEZE_ROW);
    }
  });
});
