// packages/cdd-engine/src/run/prune/__tests__/prune.test.ts
// The prune scan's paired fixtures. Every case builds its own temporary repository and ledger
// with neutral fixture slugs — no repository document is read and no host store is touched.

import {
  mkdirSync,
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
import { DocWorld } from "../../../docs/world.ts";
import { docRootsOf } from "../../../env/paths/doc-roots.ts";
import { RepoRoot } from "../../../env/paths/root.ts";
import { NodeDirectoryListing } from "../../../env/paths/slug-index.ts";
import type { InFlightRecord, InFlightState } from "../../../run/dispatch/inflight.ts";
import { PRUNE_BLOCKED_TOKENS, PRUNE_ENTRY_CLASSES, type PruneEntry, PruneScan } from "../scan.ts";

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
  for (const root of ["decisions", "specs", "plans", "records"]) {
    mkdirSync(path.join(repo, "docs", "kairos", root), { recursive: true });
  }
  return repo;
};

const headOf = (type: string, slug: string, extra: readonly string[] = []): string =>
  ["---", "title: Demo", `doc-type: ${type}`, `slug: ${slug}`, ...extra, "---"].join("\n");

const writePlan = (repo: string, slug: string): void => {
  writeAt(
    repo,
    `docs/kairos/plans/${slug}.md`,
    [headOf("plan", slug), "# Demo plan", ""].join("\n"),
  );
};

const writeSingleSpec = (repo: string, slug: string, body = "# Single\n"): void => {
  writeAt(repo, `docs/kairos/specs/${slug}.md`, [headOf("spec", slug), body].join("\n"));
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
      wave: "spec",
      rounds: [roundOf({ op: "review" })],
    },
  ]);

const scanFor = (
  repo: string,
  opts: { readonly inflight?: () => Promise<InFlightState> } = {},
): PruneScan => {
  const root = new RepoRoot(repo);
  const docRoots = docRootsOf(root);
  const world = new DocWorld({
    docs: {
      decisions: docRoots.at("decisions"),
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
    ...(opts.inflight === undefined ? {} : { inflight: opts.inflight }),
  });
};

const entriesOf = async (
  repo: string,
  opts: { readonly inflight?: () => Promise<InFlightState> } = {},
): Promise<readonly PruneEntry[]> => scanFor(repo, opts).run();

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

describe("orphan documents", () => {
  it("candidates a zero-inbound document and blocks an inbound document by link", async () => {
    const repo = makeRepo();
    writeSingleSpec(repo, "lonely");
    writeSingleSpec(repo, "linked");
    writeSingleSpec(repo, "source", "[target](docs/kairos/specs/linked.md)\n");

    const entries = await entriesOf(repo);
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

    const entries = await entriesOf(repo);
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
    const entries = await entriesOf(repo, { inflight: heldReader(bySlug, true) });
    expect(byId(entries, "doc:docs/kairos/specs/in-flight-slug.md")).toMatchObject({
      status: "blocked",
      blocked: "blocked:in-flight",
    });
    expect(byId(entries, "doc:docs/kairos/specs/in-flight-plan.md").status).toBe("candidate");

    const byPlan = inflightRecord({ slug: "other", plan: "docs/kairos/specs/in-flight-plan.md" });
    const planEntries = await entriesOf(repo, { inflight: heldReader(byPlan, false) });
    expect(byId(planEntries, "doc:docs/kairos/specs/in-flight-plan.md").blocked).toBe(
      "blocked:in-flight",
    );

    const both = inflightRecord({ slug: "inbound" });
    const bothEntries = await entriesOf(repo, { inflight: heldReader(both, false) });
    expect(byId(bothEntries, "doc:docs/kairos/specs/inbound.md")).toMatchObject({
      status: "blocked",
      blocked: "blocked:in-flight",
    });
  });

  it("blocks orphans for an incomplete index while workspaces still scan", async () => {
    const repo = makeRepo();
    writeSingleSpec(repo, "orphan");
    writeAt(repo, "docs/kairos/specs/no-slug.md", "---\ntitle: X\ndoc-type: spec\n---\n# X\n");
    writeWorkspace(repo, "w-closed", closedProgress());
    const entries = await entriesOf(repo);
    expect(byId(entries, "doc:docs/kairos/specs/orphan.md")).toMatchObject({
      status: "blocked",
      blocked: "blocked:index-incomplete",
    });
    expect(byId(entries, "workspace:w-closed").status).toBe("candidate");
  });
});

describe("workspaces", () => {
  it("accepts every one of the six terminal causes as a closed candidate", async () => {
    const repo = makeRepo();
    const causes = ["completed", "child-exit", "spawn-failure", "over-budget", "stalled", "signal"];
    for (const cause of causes) writeWorkspace(repo, `w-${cause}`, closedProgress(cause));

    const entries = await entriesOf(repo);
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

    const entries = await entriesOf(repo);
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

    const entries = await entriesOf(repo);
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
          wave: "spec",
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
      ".kairos/cdd/w-pending/spec-review-1.json",
      `${JSON.stringify({ findings: [{ severity: "blocker", summary: "fix me" }] })}\n`,
    );
    writeWorkspace(repo, "w-clean", reviewRow());
    writeAt(
      repo,
      ".kairos/cdd/w-clean/spec-review-1.json",
      `${JSON.stringify({ findings: [] })}\n`,
    );

    const entries = await entriesOf(repo);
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
    writeAt(repo, ".kairos/cdd/w-carrier/spec-review-1.json", "{broken");
    writeWorkspace(repo, "w-carrier-missing", pendingFixLedger());
    writeWorkspace(repo, "w-carrier-unreadable", pendingFixLedger());
    mkdirSync(path.join(repo, ".kairos/cdd/w-carrier-unreadable/spec-review-1.json"), {
      recursive: true,
    });
    writeWorkspace(repo, "w-clean", pendingFixLedger());
    writeAt(
      repo,
      ".kairos/cdd/w-clean/spec-review-1.json",
      `${JSON.stringify({ findings: [] })}\n`,
    );

    const entries = await entriesOf(repo);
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

    const entries = await entriesOf(repo);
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
      const entries = await entriesOf(repo, { inflight: heldReader(record, alive) });
      expect(byId(entries, "workspace:w-live")).toMatchObject({
        status: "blocked",
        blocked: "blocked:in-flight",
      });
      expect(entries.some((entry) => entry.id === "workspace:absent")).toBe(false);
    }
  });
});

describe("in-flight corrupt state and id domains", () => {
  it("emits only scan:in-flight for a corrupt record and no candidate of any class", async () => {
    const repo = makeRepo();
    writeSingleSpec(repo, "demo-p1");
    writePlan(repo, "demo-p1");
    writeWorkspace(repo, "demo-p1", closedProgress());
    writeAt(repo, ".kairos/cdd/in-flight.json", "{not-json\n");

    const entries = await entriesOf(repo);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      id: "scan:in-flight",
      class: "scan",
      status: "blocked",
      blocked: "blocked:in-flight-unreadable",
    });
  });

  it("keeps a document slug S and its workspace slug S as two distinct ids", async () => {
    const repo = makeRepo();
    writeSingleSpec(repo, "S");
    writePlan(repo, "S");
    writeWorkspace(repo, "S", closedProgress());

    const entries = await entriesOf(repo);
    const doc = byId(entries, "doc:docs/kairos/specs/S.md");
    const workspace = byId(entries, "workspace:S");
    expect(doc.class).toBe("orphan");
    expect(workspace.class).toBe("workspace");
    expect(doc.id).not.toBe(workspace.id);
    expect(entries.filter((entry) => entry.id === "doc:docs/kairos/specs/S.md")).toHaveLength(1);
    expect(entries.filter((entry) => entry.id === "workspace:S")).toHaveLength(1);
  });
});

/** The engine package's `src/` root — the source sweep's base. */
const SRC_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

/** The tokens the retired sessions face left behind: its two blocked words and the host-store
 *  rows it read. None of them may survive anywhere in the engine's own sources. */
const RETIRED_SESSION_TOKENS: readonly string[] = [
  "blocked:session-unreadable",
  "blocked:harness-store-unreadable",
  "sessionStore",
  "sessionStores",
];

describe("the sessions face is retired — zero residue", () => {
  it("declares no session or harness entry class and no session-side blocked word", () => {
    const classes: readonly string[] = PRUNE_ENTRY_CLASSES;
    const blocked: readonly string[] = PRUNE_BLOCKED_TOKENS;
    expect(classes).not.toContain("session");
    expect(classes).not.toContain("harness");
    expect(classes).toContain("orphan");
    expect(classes).toContain("workspace");
    for (const token of RETIRED_SESSION_TOKENS.slice(0, 2)) {
      expect(blocked).not.toContain(token);
    }
  });

  it("leaves no retired session-face token in the engine's own sources", () => {
    const hits: string[] = [];
    const walk = (directory: string): void => {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const absolute = path.join(directory, entry.name);
        if (entry.isDirectory()) {
          if (entry.name === "__tests__") continue;
          walk(absolute);
          continue;
        }
        if (!entry.name.endsWith(".ts")) continue;
        const text = readFileSync(absolute, "utf8");
        for (const token of RETIRED_SESSION_TOKENS) {
          if (text.includes(token)) hits.push(`${path.relative(SRC_ROOT, absolute)}: ${token}`);
        }
      }
    };
    walk(SRC_ROOT);
    expect(hits).toEqual([]);
  });
});
