// packages/cdd-engine/src/run/prune/__tests__/prune.test.ts
// The prune scan's paired fixtures. Every case builds its own temporary repository,
// ledger and session store with neutral fixture slugs — no repository document is read
// and no real harness store is touched.

import {
  chmodSync,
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
import { DocWorld } from "../../../docs/world.ts";
import { docRootsOf } from "../../../env/paths/doc-roots.ts";
import { RepoRoot } from "../../../env/paths/root.ts";
import { NodeDirectoryListing } from "../../../env/paths/slug-index.ts";
import { HOSTS } from "../../../env/process/host.ts";
import type { InFlightRecord, InFlightState } from "../../../run/dispatch/inflight.ts";
import { type PruneEntry, type PruneFace, PruneScan } from "../scan.ts";

const created: string[] = [];

const tempDir = (prefix: string): string => {
  const directory = realpathSync(mkdtempSync(path.join(tmpdir(), prefix)));
  created.push(directory);
  return directory;
};

afterEach(() => {
  for (const directory of created.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

const writeAt = (root: string, rel: string, text: string): void => {
  const absolute = path.join(root, rel);
  mkdirSync(path.dirname(absolute), { recursive: true });
  writeFileSync(absolute, text, "utf8");
};

const makeRepo = (): string => {
  const repo = tempDir("prune-repo-");
  for (const root of ["charters", "specs", "plans", "records"]) {
    mkdirSync(path.join(repo, "docs", "kairos", root), { recursive: true });
  }
  return repo;
};

const headOf = (type: string, slug: string, extra: readonly string[] = []): string =>
  ["---", "title: Demo", `doc-type: ${type}`, `slug: ${slug}`, ...extra, "---"].join("\n");

const writeCharter = (
  repo: string,
  slug: string,
  phases: readonly {
    readonly id: string;
    readonly design: string;
    readonly plan: string;
    readonly record: string;
  }[],
): void => {
  const rows = phases.map(
    (phase) =>
      `| ${phase.id} | Phase | first | [spec](docs/kairos/specs/${phase.design}) | [plan](docs/kairos/plans/${phase.plan}) | [record](docs/kairos/records/${phase.record}) | — |`,
  );
  writeAt(
    repo,
    `docs/kairos/charters/${slug}.md`,
    [
      headOf("charter", slug),
      "# Demo program",
      "",
      "## Phase inventory",
      "",
      "| # | Phase | Conclusion | Design spec | Implementation plan | Record | Dependency |",
      "|---|---|---|---|---|---|---|",
      ...rows,
      "",
    ].join("\n"),
  );
};

const writePhaseSpec = (repo: string, slug: string, program: string): void => {
  writeAt(
    repo,
    `docs/kairos/specs/${slug}-design.md`,
    [headOf("phase-spec", `${slug}-design`, [`program: ${program}`]), "# Demo phase", ""].join(
      "\n",
    ),
  );
};

const writePlan = (repo: string, slug: string): void => {
  writeAt(
    repo,
    `docs/kairos/plans/${slug}.md`,
    [headOf("plan", slug), "# Demo plan", ""].join("\n"),
  );
};

const writeRecord = (repo: string, name: string, body = "# Record\n"): void => {
  writeAt(repo, `docs/kairos/records/${name}`, body);
};

const writeSingleSpec = (repo: string, slug: string, body = "# Single\n"): void => {
  writeAt(repo, `docs/kairos/specs/${slug}.md`, [headOf("standalone-spec", slug), body].join("\n"));
};

const roundOf = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  op: "implement",
  cycle: 1,
  attempt: 1,
  dispatchBase: null,
  verdict: { treeClean: true, targetAction: true },
  violations: [],
  carrierDigest: null,
  end: { cause: "completed", logPath: "round.log", logTail: { kind: "tail", lines: [] } },
  ...overrides,
});

const progressOf = (waves: readonly Record<string, unknown>[]): Record<string, unknown> => ({
  timeoutCount: 0,
  engineSelfWrittenCount: 0,
  engineRecoveryCount: 0,
  harnessAbortCount: 0,
  waves,
});

const writeWorkspace = (repo: string, slug: string, progress: unknown | string | null): void => {
  const directory = path.join(repo, ".kairos", "cdd", slug);
  mkdirSync(directory, { recursive: true });
  if (progress === null) return;
  const text = typeof progress === "string" ? progress : `${JSON.stringify(progress, null, 2)}\n`;
  writeFileSync(path.join(directory, "progress.json"), text, "utf8");
};

const closedProgress = (cause = "completed"): Record<string, unknown> =>
  progressOf([
    {
      wave: "1",
      rounds: [
        roundOf({ end: { cause, logPath: "round.log", logTail: { kind: "tail", lines: [] } } }),
      ],
    },
  ]);

const pendingFixLedger = (): Record<string, unknown> =>
  progressOf([
    {
      wave: "phase-spec",
      rounds: [roundOf({ op: "review" })],
    },
  ]);

const scanFor = (
  repo: string,
  opts: {
    readonly home?: string;
    readonly inflight?: () => Promise<InFlightState>;
    readonly env?: Readonly<Record<string, string | undefined>>;
  } = {},
): PruneScan => {
  const root = new RepoRoot(repo);
  const docRoots = docRootsOf(root);
  const world = new DocWorld({
    docs: {
      charters: docRoots.at("charters"),
      specs: docRoots.at("specs"),
      plans: docRoots.at("plans"),
    },
    listing: new NodeDirectoryListing(root),
    readText: (rel) => {
      try {
        return readFileSync(root.resolve(rel), "utf8");
      } catch {
        return null;
      }
    },
  });
  return new PruneScan({
    root,
    world,
    home: opts.home ?? tempDir("prune-home-"),
    ...(opts.inflight === undefined ? {} : { inflight: opts.inflight }),
    ...(opts.env === undefined ? {} : { env: opts.env }),
  });
};

const entriesOf = async (
  repo: string,
  face?: PruneFace,
  opts: {
    readonly home?: string;
    readonly inflight?: () => Promise<InFlightState>;
    readonly env?: Readonly<Record<string, string | undefined>>;
  } = {},
): Promise<readonly PruneEntry[]> => scanFor(repo, opts).run(face);

const byId = (entries: readonly PruneEntry[], id: string): PruneEntry => {
  const found = entries.find((entry) => entry.id === id);
  expect(
    found,
    `missing entry ${id}; got ${entries.map((entry) => entry.id).join(", ")}`,
  ).toBeDefined();
  return found!;
};

const inflightRecord = (overrides: Partial<InFlightRecord> = {}): InFlightRecord => ({
  pid: 4242,
  command: "cdd implement",
  slug: "demo",
  startedAt: 1_700_000_000_000,
  wave: null,
  phase: null,
  cycle: null,
  attempt: null,
  plan: null,
  dispatchBase: null,
  ...overrides,
});

const heldReader =
  (record: InFlightRecord, alive: boolean) => async (): Promise<InFlightState> => ({
    kind: "held",
    record,
    alive,
    targetGone: [],
  });

const storeDirFor = (home: string, repo: string, hostId: "pi" | "claude"): string => {
  const store = HOSTS[hostId].sessionStore;
  const root = store.root.startsWith("~/") ? store.root.slice(2) : store.root;
  return path.join(home, root, store.encodeCwd(new RepoRoot(repo).absolute));
};

const userTranscript = (text: string): string =>
  `${JSON.stringify({ type: "message", message: { role: "user", content: text } })}\n`;

const engineTranscript = (workspaceId: string): string =>
  userTranscript(`## Round context\n\n- \`WORKSPACE_ID\`: ${workspaceId}\n`);

const writeTranscript = (storeDir: string, name: string, text: string): string => {
  mkdirSync(storeDir, { recursive: true });
  const absolute = path.join(storeDir, name);
  writeFileSync(absolute, text, "utf8");
  return absolute;
};

const ensureStores = (home: string, repo: string): void => {
  mkdirSync(storeDirFor(home, repo, "pi"), { recursive: true });
  mkdirSync(storeDirFor(home, repo, "claude"), { recursive: true });
};

describe("closed-program batches", () => {
  it("lists the charter and phase documents as members and keeps the phase workspace separate", async () => {
    const repo = makeRepo();
    writeCharter(repo, "prog", [
      { id: "P1", design: "demo-p1-design.md", plan: "demo-p1.md", record: "r1.md" },
    ]);
    writePhaseSpec(repo, "demo-p1", "prog");
    writePlan(repo, "demo-p1");
    writeRecord(repo, "r1.md");
    writeWorkspace(repo, "demo-p1", closedProgress());

    const entries = await entriesOf(repo, "docs");
    const batch = byId(entries, "batch:prog");
    expect(batch.class).toBe("batch");
    expect(batch.status).toBe("candidate");
    expect(batch.basis).toContain("docs/kairos/charters/prog.md");
    expect(batch.basis).toContain("docs/kairos/specs/demo-p1-design.md");
    expect(batch.basis).toContain("docs/kairos/plans/demo-p1.md");
    expect(batch.basis).toContain("docs/kairos/records/r1.md");
    expect(batch.basis).not.toContain(".kairos/cdd/demo-p1");
    expect(byId(entries, "workspace:demo-p1").status).toBe("candidate");
    expect(byId(entries, "workspace:demo-p1").basis).toBe("workspace-closed");
  });

  it("resolves Done-form Design spec and Implementation plan cells through the registration grammar", async () => {
    const repo = makeRepo();
    writeAt(
      repo,
      "docs/kairos/charters/prog.md",
      [
        headOf("charter", "prog"),
        "# Demo program",
        "",
        "## Phase inventory",
        "",
        "| # | Phase | Conclusion | Design spec | Implementation plan | Record | Dependency |",
        "|---|---|---|---|---|---|---|",
        "| P1 | Phase | first | ✔ Done（`demo-p1-design.md` · 2026-01-15） | ✔ Done（`demo-p1.md` · 2026-01-15） | [record](docs/kairos/records/r1.md) | — |",
        "",
      ].join("\n"),
    );
    writePhaseSpec(repo, "demo-p1", "prog");
    writePlan(repo, "demo-p1");
    writeRecord(repo, "r1.md");
    writeWorkspace(repo, "demo-p1", closedProgress());

    const entries = await entriesOf(repo, "docs");
    const batch = byId(entries, "batch:prog");
    expect(batch.status).toBe("candidate");
    expect(batch.basis).toContain("docs/kairos/charters/prog.md");
    expect(batch.basis).toContain("docs/kairos/specs/demo-p1-design.md");
    expect(batch.basis).toContain("docs/kairos/plans/demo-p1.md");
    expect(batch.basis).toContain("docs/kairos/records/r1.md");
    expect(entries.some((entry) => entry.blocked === "blocked:external-referrer")).toBe(false);
    expect(byId(entries, "workspace:demo-p1").status).toBe("candidate");
  });

  it("resolves every name of a one-to-many Done cell", async () => {
    const repo = makeRepo();
    writeAt(
      repo,
      "docs/kairos/charters/prog.md",
      [
        headOf("charter", "prog"),
        "# Demo program",
        "",
        "## Phase inventory",
        "",
        "| # | Phase | Conclusion | Design spec | Implementation plan | Record | Dependency |",
        "|---|---|---|---|---|---|---|",
        "| P1 | Phase | first | ✔ Done（`demo-p1-design.md` · `demo-p1-extra.md` · 2026-01-15） | ✔ Done（`demo-p1.md` · 2026-01-15） | [record](docs/kairos/records/r1.md) | — |",
        "",
      ].join("\n"),
    );
    writePhaseSpec(repo, "demo-p1", "prog");
    writeAt(
      repo,
      "docs/kairos/specs/demo-p1-extra.md",
      [headOf("phase-spec", "demo-p1-extra", ["program: prog"]), "# Extra phase", ""].join("\n"),
    );
    writePlan(repo, "demo-p1");
    writeRecord(repo, "r1.md");
    writeWorkspace(repo, "demo-p1", closedProgress());

    const batch = byId(await entriesOf(repo, "docs"), "batch:prog");
    expect(batch.status).toBe("candidate");
    expect(batch.basis).toContain("docs/kairos/specs/demo-p1-design.md");
    expect(batch.basis).toContain("docs/kairos/specs/demo-p1-extra.md");
  });

  it("treats a missing phase workspace directory as a satisfied premise", async () => {
    const repo = makeRepo();
    writeCharter(repo, "prog", [
      { id: "P1", design: "demo-p1-design.md", plan: "demo-p1.md", record: "r1.md" },
    ]);
    writePhaseSpec(repo, "demo-p1", "prog");
    writePlan(repo, "demo-p1");
    writeRecord(repo, "r1.md");

    const entries = await entriesOf(repo, "docs");
    expect(byId(entries, "batch:prog").status).toBe("candidate");
    expect(entries.some((entry) => entry.id === "workspace:demo-p1")).toBe(false);
  });

  it("blocks a phase-unresolved batch for a missing record or an ambiguous index hit", async () => {
    const repo = makeRepo();
    writeCharter(repo, "missing-record", [
      { id: "P1", design: "m1-design.md", plan: "m1.md", record: "nope.md" },
    ]);
    writePhaseSpec(repo, "m1", "missing-record");
    writePlan(repo, "m1");
    writeAt(
      repo,
      "docs/kairos/specs/dup-design.md",
      [headOf("phase-spec", "dup-a"), "# A\n"].join("\n"),
    );
    writeAt(repo, "docs/kairos/plans/dup-design.md", [headOf("plan", "dup-b"), "# B\n"].join("\n"));
    writeCharter(repo, "ambiguous", [
      { id: "P1", design: "dup-design.md", plan: "m2.md", record: "r2.md" },
    ]);
    writePlan(repo, "m2");
    writeRecord(repo, "r2.md");

    const entries = await entriesOf(repo, "docs");
    expect(byId(entries, "batch:missing-record")).toMatchObject({
      status: "blocked",
      blocked: "blocked:phase-unresolved",
    });
    expect(byId(entries, "batch:ambiguous")).toMatchObject({
      status: "blocked",
      blocked: "blocked:phase-unresolved",
    });
  });

  it("reuses the workspace blocked word when a phase workspace is not closed", async () => {
    const repo = makeRepo();
    writeCharter(repo, "prog", [
      { id: "P1", design: "demo-p1-design.md", plan: "demo-p1.md", record: "r1.md" },
    ]);
    writePhaseSpec(repo, "demo-p1", "prog");
    writePlan(repo, "demo-p1");
    writeRecord(repo, "r1.md");
    writeWorkspace(repo, "demo-p1", null);

    const batch = byId(await entriesOf(repo, "docs"), "batch:prog");
    expect(batch.status).toBe("blocked");
    expect(batch.blocked).toBe("blocked:ledger-unreadable");
  });

  it("names an external referrer and blocks the batch", async () => {
    const repo = makeRepo();
    writeCharter(repo, "prog", [
      { id: "P1", design: "demo-p1-design.md", plan: "demo-p1.md", record: "r1.md" },
    ]);
    writePhaseSpec(repo, "demo-p1", "prog");
    writePlan(repo, "demo-p1");
    writeRecord(repo, "r1.md");
    writeSingleSpec(repo, "outsider", "[design](docs/kairos/specs/demo-p1-design.md)\n");

    const batch = byId(await entriesOf(repo, "docs"), "batch:prog");
    expect(batch.status).toBe("blocked");
    expect(batch.blocked).toBe("blocked:external-referrer");
    expect(batch.basis).toContain("docs/kairos/specs/outsider.md");
  });

  it("ignores a fenced-code link as an external referrer and still blocks on a real body link", async () => {
    const repo = makeRepo();
    writeCharter(repo, "prog-fenced", [
      { id: "P1", design: "df-design.md", plan: "df-plan.md", record: "df-record.md" },
    ]);
    writePhaseSpec(repo, "df", "prog-fenced");
    writePlan(repo, "df-plan");
    writeRecord(repo, "df-record.md");
    writeWorkspace(repo, "df-plan", closedProgress());
    writeSingleSpec(
      repo,
      "fenced-referrer",
      "```md\n[design](docs/kairos/specs/df-design.md)\n```\n",
    );
    writeCharter(repo, "prog-real", [
      { id: "P1", design: "dr-design.md", plan: "dr-plan.md", record: "dr-record.md" },
    ]);
    writePhaseSpec(repo, "dr", "prog-real");
    writePlan(repo, "dr-plan");
    writeRecord(repo, "dr-record.md");
    writeWorkspace(repo, "dr-plan", closedProgress());
    writeSingleSpec(repo, "real-referrer", "[design](docs/kairos/specs/dr-design.md)\n");

    const entries = await entriesOf(repo, "docs");
    expect(byId(entries, "batch:prog-fenced").status).toBe("candidate");
    const realBatch = byId(entries, "batch:prog-real");
    expect(realBatch).toMatchObject({ status: "blocked", blocked: "blocked:external-referrer" });
    expect(realBatch.basis).toContain("docs/kairos/specs/real-referrer.md");
  });

  it("blocks a batch whose phase workspace carrier is missing or unreadable and keeps the clean neighbor", async () => {
    const repo = makeRepo();
    writeCharter(repo, "prog-mc", [
      { id: "P1", design: "pmc-design.md", plan: "pmc-plan.md", record: "pmc-record.md" },
    ]);
    writePhaseSpec(repo, "pmc", "prog-mc");
    writePlan(repo, "pmc-plan");
    writeRecord(repo, "pmc-record.md");
    writeWorkspace(repo, "pmc-plan", pendingFixLedger());

    writeCharter(repo, "prog-ur", [
      { id: "P1", design: "pur-design.md", plan: "pur-plan.md", record: "pur-record.md" },
    ]);
    writePhaseSpec(repo, "pur", "prog-ur");
    writePlan(repo, "pur-plan");
    writeRecord(repo, "pur-record.md");
    writeWorkspace(repo, "pur-plan", pendingFixLedger());
    mkdirSync(path.join(repo, ".kairos/cdd/pur-plan/phase-spec-review-1.json"), {
      recursive: true,
    });

    writeCharter(repo, "prog-ok", [
      { id: "P1", design: "pok-design.md", plan: "pok-plan.md", record: "pok-record.md" },
    ]);
    writePhaseSpec(repo, "pok", "prog-ok");
    writePlan(repo, "pok-plan");
    writeRecord(repo, "pok-record.md");
    writeWorkspace(repo, "pok-plan", pendingFixLedger());
    writeAt(
      repo,
      ".kairos/cdd/pok-plan/phase-spec-review-1.json",
      `${JSON.stringify({ findings: [] })}\n`,
    );

    const entries = await entriesOf(repo, "docs");
    for (const slug of ["prog-mc", "prog-ur"]) {
      expect(byId(entries, `batch:${slug}`)).toMatchObject({
        status: "blocked",
        blocked: "blocked:pending-fix-unreadable",
      });
    }
    expect(byId(entries, "batch:prog-ok").status).toBe("candidate");
  });

  it("blocks the batch for a standing in-flight record on live and stale alike", async () => {
    const repo = makeRepo();
    writeCharter(repo, "prog", [
      { id: "P1", design: "demo-p1-design.md", plan: "demo-p1.md", record: "r1.md" },
    ]);
    writePhaseSpec(repo, "demo-p1", "prog");
    writePlan(repo, "demo-p1");
    writeRecord(repo, "r1.md");
    const record = inflightRecord({ slug: "prog" });
    for (const alive of [true, false]) {
      const batch = byId(
        await entriesOf(repo, "docs", { inflight: heldReader(record, alive) }),
        "batch:prog",
      );
      expect(batch).toMatchObject({ status: "blocked", blocked: "blocked:in-flight" });
    }
    // A record naming a phase plan path also matches the batch.
    const planRecord = inflightRecord({ slug: "other", plan: "docs/kairos/plans/demo-p1.md" });
    const planBatch = byId(
      await entriesOf(repo, "docs", { inflight: heldReader(planRecord, false) }),
      "batch:prog",
    );
    expect(planBatch.blocked).toBe("blocked:in-flight");
  });

  it("keeps the fixed priority: phase-unresolved outranks external-referrer", async () => {
    const repo = makeRepo();
    writeCharter(repo, "prog", [
      { id: "P1", design: "demo-p1-design.md", plan: "demo-p1.md", record: "missing.md" },
    ]);
    writePhaseSpec(repo, "demo-p1", "prog");
    writePlan(repo, "demo-p1");
    writeSingleSpec(repo, "outsider", "[design](docs/kairos/specs/demo-p1-design.md)\n");

    const batch = byId(await entriesOf(repo, "docs"), "batch:prog");
    expect(batch.blocked).toBe("blocked:phase-unresolved");
  });

  it("blocks the batch for an incomplete document index", async () => {
    const repo = makeRepo();
    writeCharter(repo, "prog", [
      { id: "P1", design: "demo-p1-design.md", plan: "demo-p1.md", record: "r1.md" },
    ]);
    writePhaseSpec(repo, "demo-p1", "prog");
    writePlan(repo, "demo-p1");
    writeRecord(repo, "r1.md");
    // A recognized doc-type with no slug is a discarded candidate.
    writeAt(
      repo,
      "docs/kairos/specs/no-slug.md",
      "---\ntitle: X\ndoc-type: phase-spec\n---\n# X\n",
    );
    writeWorkspace(repo, "demo-p1", closedProgress());

    const entries = await entriesOf(repo, "docs");
    expect(byId(entries, "batch:prog")).toMatchObject({
      status: "blocked",
      blocked: "blocked:index-incomplete",
    });
    expect(byId(entries, "workspace:demo-p1").status).toBe("candidate");
  });
});

describe("orphan documents", () => {
  it("candidates a zero-inbound document and blocks an inbound document by link", async () => {
    const repo = makeRepo();
    writeSingleSpec(repo, "lonely");
    writeSingleSpec(repo, "linked");
    writeSingleSpec(repo, "source", "[target](docs/kairos/specs/linked.md)\n");

    const entries = await entriesOf(repo, "docs");
    expect(byId(entries, "doc:docs/kairos/specs/lonely.md")).toMatchObject({
      class: "orphan",
      status: "candidate",
      basis: "no inbound links",
    });
    const linked = byId(entries, "doc:docs/kairos/specs/linked.md");
    expect(linked.status).toBe("blocked");
    expect(linked.blocked).toBe("blocked-by-link");
    expect(linked.basis).toContain("docs/kairos/specs/source.md");
  });

  it("ignores a link inside a fenced code block and still counts a real body link", async () => {
    const repo = makeRepo();
    writeSingleSpec(repo, "fenced-target");
    writeSingleSpec(repo, "real-target");
    writeSingleSpec(
      repo,
      "fenced-source",
      "```md\n[target](docs/kairos/specs/fenced-target.md)\n```\n",
    );
    writeSingleSpec(repo, "real-source", "[target](docs/kairos/specs/real-target.md)\n");

    const entries = await entriesOf(repo, "docs");
    expect(byId(entries, "doc:docs/kairos/specs/fenced-target.md")).toMatchObject({
      status: "candidate",
      basis: "no inbound links",
    });
    expect(byId(entries, "doc:docs/kairos/specs/real-target.md")).toMatchObject({
      status: "blocked",
      blocked: "blocked-by-link",
    });
  });

  it("matches standing in-flight records by slug or plan path, and in-flight outranks blocked-by-link", async () => {
    const repo = makeRepo();
    writeSingleSpec(repo, "in-flight-slug");
    writeSingleSpec(repo, "in-flight-plan");
    writeSingleSpec(repo, "inbound");
    writeSingleSpec(repo, "source", "[target](docs/kairos/specs/inbound.md)\n");

    const bySlug = inflightRecord({ slug: "in-flight-slug" });
    const entries = await entriesOf(repo, "docs", { inflight: heldReader(bySlug, true) });
    expect(byId(entries, "doc:docs/kairos/specs/in-flight-slug.md")).toMatchObject({
      status: "blocked",
      blocked: "blocked:in-flight",
    });
    expect(byId(entries, "doc:docs/kairos/specs/in-flight-plan.md").status).toBe("candidate");

    const byPlan = inflightRecord({ slug: "other", plan: "docs/kairos/specs/in-flight-plan.md" });
    const planEntries = await entriesOf(repo, "docs", { inflight: heldReader(byPlan, false) });
    expect(byId(planEntries, "doc:docs/kairos/specs/in-flight-plan.md").blocked).toBe(
      "blocked:in-flight",
    );

    const both = inflightRecord({ slug: "inbound" });
    const bothEntries = await entriesOf(repo, "docs", { inflight: heldReader(both, false) });
    expect(byId(bothEntries, "doc:docs/kairos/specs/inbound.md")).toMatchObject({
      status: "blocked",
      blocked: "blocked:in-flight",
    });
  });

  it("blocks orphans for an incomplete index while workspaces still scan", async () => {
    const repo = makeRepo();
    writeSingleSpec(repo, "orphan");
    writeAt(
      repo,
      "docs/kairos/specs/no-slug.md",
      "---\ntitle: X\ndoc-type: standalone-spec\n---\n# X\n",
    );
    writeWorkspace(repo, "w-closed", closedProgress());
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    const enginePath = writeTranscript(
      storeDirFor(home, repo, "pi"),
      "engine.jsonl",
      engineTranscript("w-closed"),
    );

    const entries = await entriesOf(repo, "docs");
    expect(byId(entries, "doc:docs/kairos/specs/orphan.md")).toMatchObject({
      status: "blocked",
      blocked: "blocked:index-incomplete",
    });
    expect(byId(entries, "workspace:w-closed").status).toBe("candidate");
    const sessions = await entriesOf(repo, "sessions", { home });
    expect(byId(sessions, `session:${enginePath}`)).toMatchObject({
      status: "candidate",
      basis: "workspace-closed",
    });
  });
});

describe("workspaces", () => {
  it("accepts every one of the six terminal causes as a closed candidate", async () => {
    const repo = makeRepo();
    const causes = ["completed", "child-exit", "spawn-failure", "over-budget", "stalled", "signal"];
    for (const cause of causes) writeWorkspace(repo, `w-${cause}`, closedProgress(cause));

    const entries = await entriesOf(repo, "docs");
    for (const cause of causes) {
      const entry = byId(entries, `workspace:w-${cause}`);
      expect(entry.status).toBe("candidate");
      expect(entry.basis).toBe("workspace-closed");
    }
  });

  it("blocks missing and malformed progress.json as ledger-unreadable", async () => {
    const repo = makeRepo();
    writeWorkspace(repo, "w-missing", null);
    writeWorkspace(repo, "w-malformed", "{not json");
    writeWorkspace(repo, "w-shape", "---\n");

    const entries = await entriesOf(repo, "docs");
    for (const slug of ["w-missing", "w-malformed", "w-shape"]) {
      expect(byId(entries, `workspace:${slug}`)).toMatchObject({
        status: "blocked",
        blocked: "blocked:ledger-unreadable",
      });
    }
  });

  it("blocks a missing, bogus or unreadable end as row-terminal-absent and keeps the valid neighbor", async () => {
    const repo = makeRepo();
    writeWorkspace(
      repo,
      "w-no-end",
      progressOf([{ wave: "1", rounds: [roundOf({ end: undefined })] }]),
    );
    writeWorkspace(
      repo,
      "w-bogus",
      progressOf([
        {
          wave: "1",
          rounds: [
            roundOf({
              end: { cause: "bogus", logPath: "x", logTail: { kind: "tail", lines: [] } },
            }),
          ],
        },
      ]),
    );
    writeWorkspace(
      repo,
      "w-shape",
      progressOf([{ wave: "1", rounds: [roundOf({ end: "oops" })] }]),
    );
    writeWorkspace(
      repo,
      "w-shape-cause",
      progressOf([{ wave: "1", rounds: [roundOf({ end: { cause: 7 } })] }]),
    );
    writeWorkspace(repo, "w-valid", closedProgress());

    const entries = await entriesOf(repo, "docs");
    for (const slug of ["w-no-end", "w-bogus", "w-shape", "w-shape-cause"]) {
      expect(byId(entries, `workspace:${slug}`)).toMatchObject({
        status: "blocked",
        blocked: "blocked:row-terminal-absent",
      });
    }
    expect(byId(entries, "workspace:w-valid").status).toBe("candidate");
  });

  it("blocks pending fix true and keeps the clean neighbor as a candidate", async () => {
    const repo = makeRepo();
    const reviewRow = (): Record<string, unknown> =>
      progressOf([
        {
          wave: "phase-spec",
          rounds: [
            roundOf({
              op: "review",
              end: { cause: "completed", logPath: "x", logTail: { kind: "tail", lines: [] } },
            }),
          ],
        },
      ]);
    writeWorkspace(repo, "w-pending", reviewRow());
    writeAt(
      repo,
      ".kairos/cdd/w-pending/phase-spec-review-1.json",
      `${JSON.stringify({ findings: [{ severity: "blocker", summary: "fix me" }] })}\n`,
    );
    writeWorkspace(repo, "w-clean", reviewRow());
    writeAt(
      repo,
      ".kairos/cdd/w-clean/phase-spec-review-1.json",
      `${JSON.stringify({ findings: [] })}\n`,
    );

    const entries = await entriesOf(repo, "docs");
    expect(byId(entries, "workspace:w-pending")).toMatchObject({
      status: "blocked",
      blocked: "blocked:pending-fix",
    });
    expect(byId(entries, "workspace:w-clean")).toMatchObject({
      status: "candidate",
      basis: "workspace-closed",
    });
  });

  it("blocks unknown row types and missing, unreadable or malformed pending-fix carriers as pending-fix-unreadable", async () => {
    const repo = makeRepo();
    writeWorkspace(repo, "w-unknown", progressOf([{ wave: "mystery", rounds: [roundOf()] }]));
    writeWorkspace(repo, "w-carrier", pendingFixLedger());
    writeAt(repo, ".kairos/cdd/w-carrier/phase-spec-review-1.json", "{broken");
    writeWorkspace(repo, "w-carrier-missing", pendingFixLedger());
    writeWorkspace(repo, "w-carrier-unreadable", pendingFixLedger());
    mkdirSync(path.join(repo, ".kairos/cdd/w-carrier-unreadable/phase-spec-review-1.json"), {
      recursive: true,
    });
    writeWorkspace(repo, "w-clean", pendingFixLedger());
    writeAt(
      repo,
      ".kairos/cdd/w-clean/phase-spec-review-1.json",
      `${JSON.stringify({ findings: [] })}\n`,
    );

    const entries = await entriesOf(repo, "docs");
    for (const slug of ["w-unknown", "w-carrier", "w-carrier-missing", "w-carrier-unreadable"]) {
      expect(byId(entries, `workspace:${slug}`)).toMatchObject({
        status: "blocked",
        blocked: "blocked:pending-fix-unreadable",
      });
    }
    expect(byId(entries, "workspace:w-clean").status).toBe("candidate");
  });

  it("blocks empty ledgers and accepts a mixed ledger with a terminal round row", async () => {
    const repo = makeRepo();
    writeWorkspace(repo, "w-empty-waves", progressOf([]));
    writeWorkspace(repo, "w-no-rounds", progressOf([{ wave: "1" }]));
    writeWorkspace(repo, "w-empty-rounds", progressOf([{ wave: "1", rounds: [] }]));
    writeWorkspace(
      repo,
      "w-mixed",
      progressOf([{ wave: "1", rounds: [roundOf()] }, { wave: "2" }]),
    );
    writeWorkspace(repo, "w-neighbor", closedProgress());

    const entries = await entriesOf(repo, "docs");
    for (const slug of ["w-empty-waves", "w-no-rounds", "w-empty-rounds"]) {
      expect(byId(entries, `workspace:${slug}`)).toMatchObject({
        status: "blocked",
        blocked: "blocked:ledger-empty",
      });
    }
    expect(byId(entries, "workspace:w-mixed").status).toBe("candidate");
    expect(byId(entries, "workspace:w-neighbor").status).toBe("candidate");
  });

  it("blocks a workspace referenced by a standing in-flight record and emits no absent directory", async () => {
    const repo = makeRepo();
    writeWorkspace(repo, "w-live", closedProgress());
    const record = inflightRecord({ slug: "w-live" });
    for (const alive of [true, false]) {
      const entries = await entriesOf(repo, "docs", { inflight: heldReader(record, alive) });
      expect(byId(entries, "workspace:w-live")).toMatchObject({
        status: "blocked",
        blocked: "blocked:in-flight",
      });
      expect(entries.some((entry) => entry.id === "workspace:absent")).toBe(false);
    }
  });
});

describe("harness sessions", () => {
  it("candidates a closed-workspace engine session and never admits a human session", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    writeWorkspace(repo, "w1", closedProgress());
    const piStore = storeDirFor(home, repo, "pi");
    const enginePath = writeTranscript(piStore, "engine.jsonl", engineTranscript("w1"));
    writeTranscript(piStore, "human.jsonl", userTranscript("plain human chat"));

    const entries = await entriesOf(repo, "sessions", { home });
    expect(byId(entries, `session:${enginePath}`)).toMatchObject({
      class: "session",
      status: "candidate",
      basis: "workspace-closed",
    });
    expect(entries.filter((entry) => entry.class === "session")).toHaveLength(1);
    expect(entries.some((entry) => entry.basis.includes("human"))).toBe(false);
  });

  it("candidates a session whose workspace is absent, proving no archive dependency", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    const piStore = storeDirFor(home, repo, "pi");
    const enginePath = writeTranscript(piStore, "gone.jsonl", engineTranscript("w-gone"));

    const entry = byId(await entriesOf(repo, "sessions", { home }), `session:${enginePath}`);
    expect(entry).toMatchObject({ status: "candidate", basis: "workspace-absent" });
  });

  it("carries the workspace structure word for an unclosed workspace", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    writeWorkspace(repo, "w-empty", progressOf([]));
    writeWorkspace(
      repo,
      "w-pending",
      progressOf([
        {
          wave: "phase-spec",
          rounds: [roundOf({ op: "review" })],
        },
      ]),
    );
    writeAt(
      repo,
      ".kairos/cdd/w-pending/phase-spec-review-1.json",
      `${JSON.stringify({ findings: [{ severity: "blocker", summary: "x" }] })}\n`,
    );
    const piStore = storeDirFor(home, repo, "pi");
    const emptyPath = writeTranscript(piStore, "empty.jsonl", engineTranscript("w-empty"));
    const pendingPath = writeTranscript(piStore, "pending.jsonl", engineTranscript("w-pending"));

    const entries = await entriesOf(repo, "sessions", { home });
    expect(byId(entries, `session:${emptyPath}`)).toMatchObject({
      status: "blocked",
      blocked: "blocked:ledger-empty",
    });
    expect(byId(entries, `session:${pendingPath}`)).toMatchObject({
      status: "blocked",
      blocked: "blocked:pending-fix",
    });
  });

  it("blocks an in-flight-matched session identically for live and stale records", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    writeWorkspace(repo, "w1", closedProgress());
    const enginePath = writeTranscript(
      storeDirFor(home, repo, "pi"),
      "engine.jsonl",
      engineTranscript("w1"),
    );
    const record = inflightRecord({ slug: "w1" });
    for (const alive of [true, false]) {
      const entry = byId(
        await entriesOf(repo, "sessions", { home, inflight: heldReader(record, alive) }),
        `session:${enginePath}`,
      );
      expect(entry).toMatchObject({ status: "blocked", blocked: "blocked:in-flight" });
    }
  });

  it("blocks an unparseable transcript while classifying a readable neighbor", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    writeWorkspace(repo, "w1", closedProgress());
    const piStore = storeDirFor(home, repo, "pi");
    const goodPath = writeTranscript(piStore, "good.jsonl", engineTranscript("w1"));
    const badPath = writeTranscript(piStore, "bad.jsonl", "{not-json\n");

    const entries = await entriesOf(repo, "sessions", { home });
    expect(byId(entries, `session:${goodPath}`).status).toBe("candidate");
    expect(byId(entries, `session:${badPath}`)).toMatchObject({
      class: "session",
      status: "blocked",
      blocked: "blocked:session-unreadable",
    });
  });

  it("blocks sessions whose workspace pending-fix carrier is missing or unreadable and keeps the clean neighbor", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    writeWorkspace(repo, "w-mc", pendingFixLedger());
    writeWorkspace(repo, "w-ur", pendingFixLedger());
    mkdirSync(path.join(repo, ".kairos/cdd/w-ur/phase-spec-review-1.json"), {
      recursive: true,
    });
    writeWorkspace(repo, "w-ok", pendingFixLedger());
    writeAt(
      repo,
      ".kairos/cdd/w-ok/phase-spec-review-1.json",
      `${JSON.stringify({ findings: [] })}\n`,
    );
    const piStore = storeDirFor(home, repo, "pi");
    const mcPath = writeTranscript(piStore, "mc.jsonl", engineTranscript("w-mc"));
    const urPath = writeTranscript(piStore, "ur.jsonl", engineTranscript("w-ur"));
    const okPath = writeTranscript(piStore, "ok.jsonl", engineTranscript("w-ok"));

    const entries = await entriesOf(repo, "sessions", { home });
    for (const transcript of [mcPath, urPath]) {
      expect(byId(entries, `session:${transcript}`)).toMatchObject({
        status: "blocked",
        blocked: "blocked:pending-fix-unreadable",
      });
    }
    expect(byId(entries, `session:${okPath}`)).toMatchObject({
      status: "candidate",
      basis: "workspace-closed",
    });
  });

  it("gives the same leaf filename in two stores two distinct absolute-path ids", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    const piPath = writeTranscript(
      storeDirFor(home, repo, "pi"),
      "same.jsonl",
      engineTranscript("w-absent"),
    );
    const claudePath = writeTranscript(
      storeDirFor(home, repo, "claude"),
      "same.jsonl",
      engineTranscript("w-absent"),
    );

    const entries = await entriesOf(repo, "sessions", { home });
    const piEntry = byId(entries, `session:${piPath}`);
    const claudeEntry = byId(entries, `session:${claudePath}`);
    expect(piEntry.id).not.toBe(claudeEntry.id);
    expect(piEntry.id).toBe(`session:${piPath}`);
    expect(claudeEntry.id).toBe(`session:${claudePath}`);
    expect(piEntry.status).toBe("candidate");
    expect(claudeEntry.status).toBe("candidate");
  });

  it("emits a harness-level blocked entry for a missing store without losing the other store's sessions", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    const piPath = writeTranscript(
      storeDirFor(home, repo, "pi"),
      "engine.jsonl",
      engineTranscript("w-absent"),
    );

    const entries = await entriesOf(repo, "sessions", { home });
    expect(byId(entries, "harness:claude")).toMatchObject({
      class: "harness",
      status: "blocked",
      blocked: "blocked:harness-store-unreadable",
    });
    expect(entries.some((entry) => entry.id === "harness:pi")).toBe(false);
    expect(byId(entries, `session:${piPath}`).status).toBe("candidate");
  });

  it("skips the current pi session by PI_SESSION_FILE and keeps its neighbor", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    writeWorkspace(repo, "w1", closedProgress());
    const piStore = storeDirFor(home, repo, "pi");
    const currentPath = writeTranscript(
      piStore,
      "2026-01-01_current.jsonl",
      engineTranscript("w1"),
    );
    const neighborPath = writeTranscript(
      piStore,
      "2026-01-01_neighbor.jsonl",
      engineTranscript("w1"),
    );

    const entries = await entriesOf(repo, "sessions", {
      home,
      env: { PI_SESSION_FILE: currentPath },
    });
    expect(entries.some((entry) => entry.id === `session:${currentPath}`)).toBe(false);
    expect(entries.filter((entry) => entry.class === "session").map((entry) => entry.id)).toEqual([
      `session:${neighborPath}`,
    ]);
    expect(byId(entries, `session:${neighborPath}`)).toMatchObject({
      status: "candidate",
      basis: "workspace-closed",
    });
  });

  it("skips the current pi session by PI_SESSION_ID suffix and keeps its neighbor", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    const piStore = storeDirFor(home, repo, "pi");
    const currentPath = writeTranscript(
      piStore,
      "2026-01-01_sess-abc.jsonl",
      engineTranscript("w-gone"),
    );
    const neighborPath = writeTranscript(
      piStore,
      "2026-01-01_sess-other.jsonl",
      engineTranscript("w-gone"),
    );

    const entries = await entriesOf(repo, "sessions", {
      home,
      env: { PI_SESSION_ID: "sess-abc" },
    });
    expect(entries.filter((entry) => entry.class === "session").map((entry) => entry.id)).toEqual([
      `session:${neighborPath}`,
    ]);
    expect(entries.some((entry) => entry.id === `session:${currentPath}`)).toBe(false);
    expect(byId(entries, `session:${neighborPath}`)).toMatchObject({
      status: "candidate",
      basis: "workspace-absent",
    });
  });

  it("skips the current claude session by CLAUDE_CODE_SESSION_ID stem and keeps its neighbor", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    writeWorkspace(repo, "w1", closedProgress());
    const claudeStore = storeDirFor(home, repo, "claude");
    const currentPath = writeTranscript(claudeStore, "sess-claude.jsonl", engineTranscript("w1"));
    const neighborPath = writeTranscript(claudeStore, "neighbor.jsonl", engineTranscript("w1"));

    const entries = await entriesOf(repo, "sessions", {
      home,
      env: { CLAUDE_CODE_SESSION_ID: "sess-claude" },
    });
    expect(entries.filter((entry) => entry.class === "session").map((entry) => entry.id)).toEqual([
      `session:${neighborPath}`,
    ]);
    expect(entries.some((entry) => entry.id === `session:${currentPath}`)).toBe(false);
    expect(byId(entries, `session:${neighborPath}`)).toMatchObject({
      status: "candidate",
      basis: "workspace-closed",
    });
  });

  it("skips an unreadable or unparseable current session without emitting blocked", async () => {
    const piRepo = makeRepo();
    const piHome = tempDir("prune-home-");
    ensureStores(piHome, piRepo);
    writeWorkspace(piRepo, "w1", closedProgress());
    const piStore = storeDirFor(piHome, piRepo, "pi");
    const unreadablePath = writeTranscript(
      piStore,
      "2026-01-01_sess-ur.jsonl",
      engineTranscript("w1"),
    );
    const piNeighbor = writeTranscript(piStore, "2026-01-01_sess-ok.jsonl", engineTranscript("w1"));
    chmodSync(unreadablePath, 0o000);

    const piEntries = await entriesOf(piRepo, "sessions", {
      home: piHome,
      env: { PI_SESSION_ID: "sess-ur" },
    });
    expect(piEntries.some((entry) => entry.id === `session:${unreadablePath}`)).toBe(false);
    expect(piEntries.some((entry) => entry.blocked === "blocked:session-unreadable")).toBe(false);
    expect(byId(piEntries, `session:${piNeighbor}`).status).toBe("candidate");

    const claudeRepo = makeRepo();
    const claudeHome = tempDir("prune-home-");
    ensureStores(claudeHome, claudeRepo);
    writeWorkspace(claudeRepo, "w1", closedProgress());
    const claudeStore = storeDirFor(claudeHome, claudeRepo, "claude");
    const unparseablePath = writeTranscript(claudeStore, "sess-bad.jsonl", "{not-json\n");
    const claudeNeighbor = writeTranscript(claudeStore, "neighbor.jsonl", engineTranscript("w1"));

    const claudeEntries = await entriesOf(claudeRepo, "sessions", {
      home: claudeHome,
      env: { CLAUDE_CODE_SESSION_ID: "sess-bad" },
    });
    expect(claudeEntries.some((entry) => entry.id === `session:${unparseablePath}`)).toBe(false);
    expect(claudeEntries.some((entry) => entry.blocked === "blocked:session-unreadable")).toBe(
      false,
    );
    expect(byId(claudeEntries, `session:${claudeNeighbor}`).status).toBe("candidate");
  });

  it("classifies a dispatch-signature transcript normally when no session identity env is set", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    writeWorkspace(repo, "w1", closedProgress());
    const piStore = storeDirFor(home, repo, "pi");
    const enginePath = writeTranscript(
      piStore,
      "2026-01-01_sess-abc.jsonl",
      engineTranscript("w1"),
    );

    const entries = await entriesOf(repo, "sessions", { home, env: {} });
    expect(byId(entries, `session:${enginePath}`)).toMatchObject({
      status: "candidate",
      basis: "workspace-closed",
    });
  });

  it("resolves pi PI_SESSION_FILE before falling back to PI_SESSION_ID when both are set", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    const piStore = storeDirFor(home, repo, "pi");
    const fileTarget = writeTranscript(
      piStore,
      "2026-01-01_one.jsonl",
      engineTranscript("w-absent"),
    );
    const idTarget = writeTranscript(
      piStore,
      "2026-01-01_sess-b.jsonl",
      engineTranscript("w-absent"),
    );
    const neighbor = writeTranscript(
      piStore,
      "2026-01-01_neighbor.jsonl",
      engineTranscript("w-absent"),
    );

    const fileOnly = await entriesOf(repo, "sessions", {
      home,
      env: { PI_SESSION_FILE: fileTarget },
    });
    expect(fileOnly.some((entry) => entry.id === `session:${fileTarget}`)).toBe(false);
    expect(byId(fileOnly, `session:${idTarget}`).status).toBe("candidate");

    const missFallsBack = await entriesOf(repo, "sessions", {
      home,
      env: {
        PI_SESSION_FILE: path.join(piStore, "missing.jsonl"),
        PI_SESSION_ID: "sess-b",
      },
    });
    expect(missFallsBack.some((entry) => entry.id === `session:${idTarget}`)).toBe(false);
    expect(byId(missFallsBack, `session:${fileTarget}`).status).toBe("candidate");

    const both = await entriesOf(repo, "sessions", {
      home,
      env: { PI_SESSION_FILE: fileTarget, PI_SESSION_ID: "sess-b" },
    });
    expect(both.filter((entry) => entry.class === "session").map((entry) => entry.id)).toEqual([
      `session:${neighbor}`,
    ]);
  });

  it("filters entries by face", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    writeWorkspace(repo, "w1", closedProgress());
    writeTranscript(storeDirFor(home, repo, "pi"), "engine.jsonl", engineTranscript("w1"));

    const docs = await entriesOf(repo, "docs", { home });
    expect(docs.some((entry) => entry.class === "session" || entry.class === "harness")).toBe(
      false,
    );
    const sessions = await entriesOf(repo, "sessions", { home });
    expect(sessions.some((entry) => entry.class === "workspace")).toBe(false);
  });
});

describe("in-flight corrupt state and id domains", () => {
  it("emits only scan:in-flight for a corrupt record and no candidate of any class", async () => {
    const repo = makeRepo();
    const home = tempDir("prune-home-");
    ensureStores(home, repo);
    writeCharter(repo, "prog", [
      { id: "P1", design: "demo-p1-design.md", plan: "demo-p1.md", record: "r1.md" },
    ]);
    writePhaseSpec(repo, "demo-p1", "prog");
    writePlan(repo, "demo-p1");
    writeRecord(repo, "r1.md");
    writeWorkspace(repo, "demo-p1", closedProgress());
    writeTranscript(storeDirFor(home, repo, "pi"), "engine.jsonl", engineTranscript("demo-p1"));
    writeAt(repo, ".kairos/cdd/in-flight.json", "{not-json\n");

    const entries = await entriesOf(repo, undefined, { home });
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      id: "scan:in-flight",
      class: "scan",
      status: "blocked",
      blocked: "blocked:in-flight-unreadable",
    });
  });

  it("keeps a charter slug S and its workspace slug S as two distinct ids", async () => {
    const repo = makeRepo();
    writeCharter(repo, "S", [
      { id: "P1", design: "s-phase-design.md", plan: "s-plan.md", record: "s-record.md" },
    ]);
    writePhaseSpec(repo, "s-phase", "S");
    writePlan(repo, "s-plan");
    writeRecord(repo, "s-record.md");
    writeWorkspace(repo, "S", closedProgress());

    const entries = await entriesOf(repo, "docs");
    const batch = byId(entries, "batch:S");
    const workspace = byId(entries, "workspace:S");
    expect(batch.class).toBe("batch");
    expect(workspace.class).toBe("workspace");
    expect(batch.id).not.toBe(workspace.id);
    expect(entries.filter((entry) => entry.id === "batch:S")).toHaveLength(1);
    expect(entries.filter((entry) => entry.id === "workspace:S")).toHaveLength(1);
  });
});
