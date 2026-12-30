// packages/cdd-engine/src/surface/commands/__tests__/prune.test.ts
// The `cdd prune` command face's pins: the declared `--face` domain reaches `--help`, the
// default scan covers both faces while each `--face` narrows to its own, the report emits the
// uniform entry shape line by line, an unknown face is a usage rejection (exit 2), and one
// scan leaves every repository and host-store byte untouched (zero writes, zero locks, zero
// records). Every fixture is a temporary repository and temporary session stores.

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
import { afterEach, describe, expect, it } from "vitest";
import { DocWorld } from "../../../docs/world.ts";
import { docRootsOf } from "../../../env/paths/doc-roots.ts";
import { RepoRoot } from "../../../env/paths/root.ts";
import { NodeDirectoryListing } from "../../../env/paths/slug-index.ts";
import { HOSTS } from "../../../env/process/host.ts";
import { type PruneEntry, type PruneFace, PruneScan } from "../../../run/prune/scan.ts";
import { Cli } from "../../index.ts";
import type { CliOutcome, CommandReporter, ParsedCommand } from "../declare.ts";
import { PruneCommand } from "../prune.ts";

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
  const repo = tempDir("prune-cli-repo-");
  for (const root of ["charters", "specs", "plans", "records"]) {
    mkdirSync(path.join(repo, "docs", "kairos", root), { recursive: true });
  }
  return repo;
};

const headOf = (type: string, slug: string): string =>
  ["---", "title: Demo", `doc-type: ${type}`, `slug: ${slug}`, "---"].join("\n");

const writeSingleSpec = (repo: string, slug: string, body = "# Single\n"): void => {
  writeAt(repo, `docs/kairos/specs/${slug}.md`, `${headOf("standalone-spec", slug)}\n${body}`);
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

const closedProgress = (): Record<string, unknown> => ({
  timeoutCount: 0,
  engineSelfWrittenCount: 0,
  engineRecoveryCount: 0,
  harnessAbortCount: 0,
  waves: [{ wave: "1", rounds: [roundOf()] }],
});

const writeWorkspace = (repo: string, slug: string): void => {
  writeAt(
    repo,
    `.kairos/cdd/${slug}/progress.json`,
    `${JSON.stringify(closedProgress(), null, 2)}\n`,
  );
};

const storeDirFor = (home: string, repo: string, hostId: "pi" | "claude"): string => {
  const store = HOSTS[hostId].sessionStore;
  const root = store.root.startsWith("~/") ? store.root.slice(2) : store.root;
  return path.join(home, root, store.encodeCwd(new RepoRoot(repo).absolute));
};

const ensureStores = (home: string, repo: string): void => {
  mkdirSync(storeDirFor(home, repo, "pi"), { recursive: true });
  mkdirSync(storeDirFor(home, repo, "claude"), { recursive: true });
};

const engineTranscript = (workspaceId: string): string =>
  `${JSON.stringify({
    type: "message",
    message: {
      role: "user",
      content: `## Round context\n\n- \`WORKSPACE_ID\`: ${workspaceId}\n`,
    },
  })}\n`;

class Harness {
  readonly out: string[] = [];
  readonly err: string[] = [];
  readonly cli: Cli;

  constructor(prune: (face?: PruneFace) => Promise<readonly PruneEntry[]>) {
    this.cli = new Cli({
      io: {
        stdout: (text) => this.out.push(text),
        stderr: (text) => this.err.push(text),
      },
      prune,
    });
  }

  get stdout(): string {
    return this.out.join("");
  }

  get stderr(): string {
    return this.err.join("");
  }
}

const worldOf = (root: RepoRoot): DocWorld => {
  const docRoots = docRootsOf(root);
  return new DocWorld({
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
};

interface Fixture {
  readonly repo: string;
  readonly home: string;
  readonly sessionPath: string;
}

const fixture = (): Fixture => {
  const repo = makeRepo();
  const home = tempDir("prune-cli-home-");
  ensureStores(home, repo);
  writeWorkspace(repo, "demo");
  writeSingleSpec(repo, "demo-orphan");
  writeSingleSpec(repo, "linked-target");
  writeSingleSpec(repo, "referrer", "[target](docs/kairos/specs/linked-target.md)\n");
  const sessionPath = path.join(storeDirFor(home, repo, "pi"), "engine.jsonl");
  writeFileSync(sessionPath, engineTranscript("demo"), "utf8");
  writeAt(
    repo,
    ".kairos/cdd/in-flight.json",
    `${JSON.stringify({
      pid: 999999,
      command: "cdd implement --tasks 1",
      slug: "unrelated",
      startedAt: 1_700_000_000_000,
      wave: null,
      phase: null,
      cycle: null,
      attempt: null,
      plan: null,
      dispatchBase: null,
    })}\n`,
  );
  writeAt(repo, ".kairos/cdd/in-flight.json.lock", "carrier-bytes\n");
  return { repo, home, sessionPath };
};

const cliFor = (parts: Fixture): Harness => {
  const root = new RepoRoot(parts.repo);
  const world = worldOf(root);
  return new Harness((face) =>
    new PruneScan({
      root,
      world,
      home: parts.home,
      sessionStores: {
        claude: HOSTS.claude.sessionStore,
        pi: HOSTS.pi.sessionStore,
      },
    }).run(face),
  );
};

const entriesOf = (stdout: string): readonly Record<string, unknown>[] =>
  stdout
    .split("\n")
    .filter((line) => line.length > 0)
    .map((line) => JSON.parse(line) as Record<string, unknown>);

const snapshot = (root: string): ReadonlyMap<string, string> => {
  const files = new Map<string, string>();
  const walk = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const absolute = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(absolute);
      else files.set(path.relative(root, absolute), readFileSync(absolute, "utf8"));
    }
  };
  walk(root);
  return files;
};

class RecordingReporter implements CommandReporter {
  readonly outcomes: { readonly outcome: CliOutcome; readonly commandPath: string }[] = [];

  report(outcome: CliOutcome, commandPath: string): number {
    this.outcomes.push({ outcome, commandPath });
    return 0;
  }

  progress(): void {
    // No progress lines in this shell.
  }

  checksDisplayOf(checks: string | undefined): { readonly checks: "failed" | "all" } {
    return { checks: checks === "all" ? "all" : "failed" };
  }
}

describe("cdd prune — declaration and help", () => {
  it("lists --face and both of its values on --help", async () => {
    const parts = fixture();
    const harness = cliFor(parts);
    expect(await harness.cli.run(["inspect", "prune", "--help"])).toBe(0);
    expect(harness.stdout).toContain("--face <docs|sessions>");
    const faceLine = harness.stdout.split("\n").find((line) => line.includes("--face")) ?? "";
    expect(faceLine).toContain("docs");
    expect(faceLine).toContain("sessions");
  });

  it("rejects an unknown --face value as a usage error (exit 2) before scanning", async () => {
    let calls = 0;
    const harness = new Harness(async () => {
      calls += 1;
      return [];
    });
    expect(await harness.cli.run(["inspect", "prune", "--face=bogus"])).toBe(2);
    expect(harness.stderr).toContain("must be one of docs | sessions");
    expect(calls).toBe(0);
  });
});

describe("cdd prune — face selection and uniform entry output", () => {
  it("scans both faces when --face is absent", async () => {
    const parts = fixture();
    const harness = cliFor(parts);
    expect(await harness.cli.run(["inspect", "prune"])).toBe(0);
    const entries = entriesOf(harness.stdout);
    const classes = new Set(entries.map((entry) => entry.class));
    expect(classes.has("workspace")).toBe(true);
    expect(classes.has("orphan")).toBe(true);
    expect(classes.has("session")).toBe(true);
    expect(entries.some((entry) => entry.id === "workspace:demo")).toBe(true);
    expect(entries.some((entry) => entry.id === `session:${parts.sessionPath}`)).toBe(true);
  });

  it("emits every entry in the uniform shape with blocked present only on a blocked entry", async () => {
    const parts = fixture();
    const harness = cliFor(parts);
    expect(await harness.cli.run(["inspect", "prune"])).toBe(0);
    const entries = entriesOf(harness.stdout);
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      expect(Object.keys(entry).sort()).toEqual(
        entry.status === "blocked"
          ? ["basis", "blocked", "class", "id", "status"]
          : ["basis", "class", "id", "status"],
      );
      if (entry.status === "blocked") expect(typeof entry.blocked).toBe("string");
    }
    const blocked = entries.find((entry) => entry.id === "doc:docs/kairos/specs/linked-target.md");
    expect(blocked).toMatchObject({ status: "blocked", blocked: "blocked-by-link" });
  });

  it("--face=docs scans only the document and ledger classes", async () => {
    const parts = fixture();
    const harness = cliFor(parts);
    expect(await harness.cli.run(["inspect", "prune", "--face=docs"])).toBe(0);
    const classes = new Set(entriesOf(harness.stdout).map((entry) => entry.class));
    expect(classes.has("workspace")).toBe(true);
    expect(classes.has("orphan")).toBe(true);
    expect(classes.has("session")).toBe(false);
    expect(classes.has("harness")).toBe(false);
  });

  it("--face=sessions scans only the harness session classes", async () => {
    const parts = fixture();
    const harness = cliFor(parts);
    expect(await harness.cli.run(["inspect", "prune", "--face=sessions"])).toBe(0);
    const entries = entriesOf(harness.stdout);
    const classes = new Set(entries.map((entry) => entry.class));
    expect(classes.has("session")).toBe(true);
    expect(classes.has("workspace")).toBe(false);
    expect(classes.has("orphan")).toBe(false);
    expect(classes.has("batch")).toBe(false);
    expect(entries.some((entry) => entry.id === `session:${parts.sessionPath}`)).toBe(true);
  });
});

describe("cdd prune — pure read", () => {
  it("leaves repository bytes, the in-flight record and its lock carrier unchanged", async () => {
    const parts = fixture();
    const harness = cliFor(parts);
    const beforeRepo = snapshot(parts.repo);
    const beforeHome = snapshot(parts.home);
    const recordBefore = readFileSync(path.join(parts.repo, ".kairos/cdd/in-flight.json"), "utf8");
    const lockBefore = readFileSync(
      path.join(parts.repo, ".kairos/cdd/in-flight.json.lock"),
      "utf8",
    );
    expect(await harness.cli.run(["inspect", "prune"])).toBe(0);
    expect(snapshot(parts.repo)).toEqual(beforeRepo);
    expect(snapshot(parts.home)).toEqual(beforeHome);
    expect(readFileSync(path.join(parts.repo, ".kairos/cdd/in-flight.json"), "utf8")).toBe(
      recordBefore,
    );
    expect(readFileSync(path.join(parts.repo, ".kairos/cdd/in-flight.json.lock"), "utf8")).toBe(
      lockBefore,
    );
  });
});

describe("PruneCommand — the thin shell", () => {
  it("hands the selected face to the scan and the entries to the output face", async () => {
    const seen: (PruneFace | undefined)[] = [];
    const entries: readonly PruneEntry[] = [
      { id: "workspace:demo", class: "workspace", status: "candidate", basis: "workspace-closed" },
    ];
    const reporter = new RecordingReporter();
    const shell = new PruneCommand({
      scan: async (face) => {
        seen.push(face);
        return entries;
      },
      report: reporter,
    });
    const invoke = (args: Record<string, string>): ParsedCommand => ({
      commandPath: "inspect prune",
      leaf: null,
      args,
      positionals: [],
      dryRun: false,
    });
    expect(await shell.run(invoke({ face: "docs" }))).toBe(0);
    expect(await shell.run(invoke({}))).toBe(0);
    expect(seen).toEqual(["docs", undefined]);
    expect(reporter.outcomes.map((entry) => entry.outcome)).toEqual([
      { kind: "prune", value: entries },
      { kind: "prune", value: entries },
    ]);
  });
});
