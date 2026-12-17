// packages/cdd-engine/src/run/prune/scan.ts
// The read-only prune scan — the structural facts behind `cdd prune`.
//
// INVARIANT — one scan, one answer set, zero writes: the scan reads the document index,
// ledger, in-flight record and harness session stores and never creates, edits or removes
// a file, takes no lock and writes no record. Every judgment it states is a structural
// fact (index resolution, inbound links, ledger terminality, pending-fix state, in-flight
// standing, session signature); the prose judgment "is this phase delivered" stays on the
// skill's reading face.
//
// The output is one uniform entry shape `{ id, class, status, basis, blocked? }`. Ids are
// class-prefixed and unique by construction: `batch:` · `doc:` · `workspace:` · `session:`
// · `harness:` · `scan:`. A blocked entry carries exactly one token, chosen by the ordered
// priority table this file declares once.
//
// Module-level exports are types, declared constant tables and the scan class — zero
// behaviour-carrying bare functions.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { MarkdownTree } from "../../docs/grammar/markdown-tree.ts";
import { TARGET_TYPE_VALUES, type TargetType } from "../../docs/identity/types.ts";
import {
  type CharterParsed,
  docTypeParsers,
  type FrontMatter,
  frontmatterOf,
} from "../../docs/index.ts";
import type { DocumentWorld } from "../../docs/judging/closure.ts";
import type { RepoPath, RepoRoot } from "../../env/paths/root.ts";
import { HOST_IDS, HOSTS, type HostId, type HostSessionStore } from "../../env/process/host.ts";
import { WorkspaceRoot } from "../../env/workspace/workspace.ts";
import { LinePhase, type LineReads } from "../advance/line-phase.ts";
import { Handoff } from "../dispatch/handoff.ts";
import type { InFlightRecord, InFlightState } from "../dispatch/inflight.ts";
import { RoundIdentity } from "../ledger/identity.ts";
import { Ledger } from "../ledger/ledger.ts";

/** The two prune faces. */
export type PruneFace = "docs" | "sessions";

/** The entry classes — one closed set, each with its own id prefix. */
export const PRUNE_ENTRY_CLASSES = [
  "batch",
  "orphan",
  "workspace",
  "session",
  "harness",
  "scan",
] as const;

/** One prune entry class. */
export type PruneEntryClass = (typeof PRUNE_ENTRY_CLASSES)[number];

/** The entry status — the one binary this scan answers. */
export type PruneEntryStatus = "candidate" | "blocked";

/** The blocked words the scan may emit. */
export const PRUNE_BLOCKED_TOKENS = [
  "blocked:in-flight",
  "blocked:index-incomplete",
  "blocked:phase-unresolved",
  "blocked:external-referrer",
  "blocked-by-link",
  "blocked:harness-store-unreadable",
  "blocked:session-unreadable",
  "blocked:ledger-unreadable",
  "blocked:row-terminal-absent",
  "blocked:pending-fix-unreadable",
  "blocked:pending-fix",
  "blocked:ledger-empty",
  "blocked:in-flight-unreadable",
] as const;

/** One blocked word. */
export type PruneBlockedToken = (typeof PRUNE_BLOCKED_TOKENS)[number];

/** The one blocked-word priority order — an entry with several failed conditions keeps the
 *  first token in this list. `blocked:in-flight-unreadable` is scan-wide and never competes
 *  with a class entry. */
export const PRUNE_BLOCKED_PRIORITY: readonly PruneBlockedToken[] = [
  "blocked:in-flight",
  "blocked:index-incomplete",
  "blocked:phase-unresolved",
  "blocked:external-referrer",
  "blocked-by-link",
  "blocked:harness-store-unreadable",
  "blocked:session-unreadable",
  "blocked:ledger-unreadable",
  "blocked:row-terminal-absent",
  "blocked:pending-fix-unreadable",
  "blocked:pending-fix",
  "blocked:ledger-empty",
];

/** The workspace structure words, in their own fixed order. */
export const WORKSPACE_BLOCKED_PRIORITY: readonly PruneBlockedToken[] = [
  "blocked:ledger-unreadable",
  "blocked:row-terminal-absent",
  "blocked:pending-fix-unreadable",
  "blocked:pending-fix",
  "blocked:ledger-empty",
];

/** The explicit terminal `end.cause` set — a row is terminal only when its cause is one of
 *  these six words. */
export const PRUNE_TERMINAL_CAUSES = [
  "completed",
  "child-exit",
  "spawn-failure",
  "over-budget",
  "stalled",
  "signal",
] as const;

/** The uniform entry shape. */
export interface PruneEntry {
  readonly id: string;
  readonly class: PruneEntryClass;
  readonly status: PruneEntryStatus;
  readonly basis: string;
  readonly blocked?: string;
}

/** One document file the scan reads — indexed or not (records are never indexed). */
interface ScanDoc {
  readonly rel: RepoPath;
  readonly text: string | null;
  readonly slug: string | null;
  readonly docType: string | null;
  readonly indexed: boolean;
}

/** One workspace's closure outcome — absent is a distinct fact from closed and blocked. */
type WorkspaceOutcome =
  | { readonly kind: "absent" }
  | { readonly kind: "closed" }
  | { readonly kind: "blocked"; readonly blocked: PruneBlockedToken; readonly basis: string };

/** One batch's entry and member set. */
interface BatchResult {
  readonly entry: PruneEntry;
  readonly members: readonly string[];
}

/** One scan's injected reads. */
export interface PruneScanOptions {
  readonly root: RepoRoot;
  readonly world: DocumentWorld;
  /** The home directory the `~`-prefixed session store roots expand under. */
  readonly home?: string;
  /** The three-state in-flight read; the composition root wires the engine's occupancy read. */
  readonly inflight?: () => Promise<InFlightState>;
  /** Override a host's session store (a test seam — never a second production table). */
  readonly sessionStores?: Partial<Readonly<Record<HostId, HostSessionStore>>>;
}

/** A markdown link `[text](target)` on one line — the same grammar the rule plane uses. */
const MARKDOWN_LINK = /\[[^\]]*\]\(([^)]+)\)/g;

/** A warning-free workspace directory listing; an absent or unreadable directory answers []. */
const directoryNames = (absolute: string): readonly string[] => {
  try {
    return readdirSync(absolute);
  } catch {
    return [];
  }
};

/** One JSON value's record shape — false for arrays, null and primitives. */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The one blocked-word choice over a set of failed tokens. */
const firstPriority = (tokens: ReadonlySet<string>): PruneBlockedToken | null => {
  for (const token of PRUNE_BLOCKED_PRIORITY) if (tokens.has(token)) return token;
  return null;
};

/**
 * PruneScan — the read-only prune scanner. Invariant: one scan answers one entry list,
 * every entry is derived from injected/read-only facts, and nothing here writes, locks or
 * mutates the tree (see the file's header).
 */
export class PruneScan {
  readonly #root: RepoRoot;
  readonly #world: DocumentWorld;
  readonly #home: string;
  readonly #inflightRead: () => Promise<InFlightState>;
  readonly #sessionStores: Partial<Readonly<Record<HostId, HostSessionStore>>>;
  readonly #workspaceRoot: WorkspaceRoot;

  constructor(opts: PruneScanOptions) {
    this.#root = opts.root;
    this.#world = opts.world;
    this.#home = opts.home ?? homedir();
    this.#inflightRead = opts.inflight ?? (() => this.#readInFlight());
    this.#sessionStores = opts.sessionStores ?? {};
    this.#workspaceRoot = new WorkspaceRoot({
      basis: opts.root,
      now: () => 0,
      baseName: "base.json",
    });
  }

  /** Run one scan, optionally filtered to one face. */
  async run(face?: PruneFace): Promise<readonly PruneEntry[]> {
    const inflight = await this.#inflightRead();
    if (inflight.kind === "corrupt") {
      return [
        {
          id: "scan:in-flight",
          class: "scan",
          status: "blocked",
          basis: "in-flight record is present but unreadable",
          blocked: "blocked:in-flight-unreadable",
        },
      ];
    }
    const held = inflight.kind === "held" ? inflight.record : null;
    const entries: PruneEntry[] = [];
    const docs = face === undefined || face === "docs";
    const sessions = face === undefined || face === "sessions";
    if (docs) entries.push(...this.#scanDocs(held));
    if (sessions) entries.push(...this.#scanSessions(held));
    return entries.sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
  }

  /** The default three-state in-flight read — `.kairos/cdd/in-flight.json`, zero writes and
   *  zero liveness probes: `live` and `stale` records answer the same `held` state here. */
  async #readInFlight(): Promise<InFlightState> {
    const file = path.join(this.#root.absolute, ".kairos", "cdd", "in-flight.json");
    const locked = existsSync(`${file}.lock`);
    let text: string;
    try {
      text = readFileSync(file, "utf8");
    } catch (raw) {
      const code = (raw as NodeJS.ErrnoException).code;
      return code === "ENOENT" ? { kind: "absent", locked } : { kind: "corrupt", locked };
    }
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch {
      return { kind: "corrupt", locked };
    }
    if (!isRecord(value)) return { kind: "corrupt", locked };
    if (typeof value.command !== "string" || typeof value.slug !== "string") {
      return { kind: "corrupt", locked };
    }
    if (
      typeof value.pid !== "number" ||
      !Number.isFinite(value.pid) ||
      typeof value.startedAt !== "number" ||
      !Number.isFinite(value.startedAt)
    ) {
      return { kind: "corrupt", locked };
    }
    const textCell = (cell: unknown): string | null => (typeof cell === "string" ? cell : null);
    const numberCell = (cell: unknown): number | null =>
      typeof cell === "number" && Number.isFinite(cell) ? cell : null;
    const record: InFlightRecord = {
      pid: value.pid,
      command: value.command,
      slug: value.slug,
      startedAt: value.startedAt,
      wave: textCell(value.wave),
      phase: textCell(value.phase),
      cycle: numberCell(value.cycle),
      attempt: numberCell(value.attempt),
      plan: textCell(value.plan),
      dispatchBase: textCell(value.dispatchBase),
    };
    return { kind: "held", record, alive: false, targetGone: [] };
  }

  // -------------------------------------------------------------------------
  // documents face
  // -------------------------------------------------------------------------

  /** Every entry the docs face emits: closed-program batches, orphan documents and
   *  `.kairos/cdd` workspaces. */
  #scanDocs(held: InFlightRecord | null): PruneEntry[] {
    const docs = this.#scanDocuments();
    const byRel = new Map(docs.map((doc) => [String(doc.rel), doc] as const));
    const indexed = this.#world.documents();
    const inbound = this.#inboundSources(docs, indexed);
    const batches = this.#scanBatches(docs, byRel, inbound, held);
    const batchMembers = new Set(batches.flatMap((batch) => batch.members.map(String)));
    const entries: PruneEntry[] = batches.map((batch) => batch.entry);
    entries.push(...this.#scanOrphans(docs, batchMembers, inbound, held));
    entries.push(...this.#scanWorkspaces(held));
    return entries;
  }

  /** Every existing markdown document under `docs/kairos/**`, indexed or not. */
  #scanDocuments(): readonly ScanDoc[] {
    const roots = this.#world.roots();
    const directories = [
      roots.charters,
      roots.specs,
      roots.plans,
      "docs/kairos/records" as RepoPath,
    ];
    const indexedByRel = new Map(
      this.#world.documents().map((entry) => [String(entry.rel), entry] as const),
    );
    const rels: RepoPath[] = [];
    const seen = new Set<string>();
    for (const directory of directories) {
      for (const name of directoryNames(path.join(this.#root.absolute, directory))) {
        if (!name.endsWith(".md")) continue;
        const rel = `${directory}/${name}` as RepoPath;
        if (seen.has(String(rel))) continue;
        seen.add(String(rel));
        rels.push(rel);
      }
    }
    const docs: ScanDoc[] = [];
    for (const rel of rels.sort((left, right) => (left < right ? -1 : left > right ? 1 : 0))) {
      const text = this.#world.read(rel);
      const indexed = indexedByRel.get(String(rel));
      let head: FrontMatter | null = null;
      if (text !== null) {
        try {
          head = frontmatterOf(text).head;
        } catch {
          head = null;
        }
      }
      docs.push({
        rel,
        text,
        slug: indexed?.slug ?? (typeof head?.slug === "string" ? head.slug : null),
        docType: indexed?.docType ?? (typeof head?.docType === "string" ? head.docType : null),
        indexed: indexed !== undefined,
      });
    }
    return docs;
  }

  /** Every inbound link edge over all existing docs: markdown links by path plus phase-spec
   *  `program:` slug references. Self-links are never counted. */
  #inboundSources(
    docs: readonly ScanDoc[],
    indexed: readonly { readonly rel: RepoPath; readonly slug: string; readonly docType: string }[],
  ): Map<string, Set<string>> {
    const inbound = new Map<string, Set<string>>();
    const known = new Set(docs.map((doc) => String(doc.rel)));
    const addEdge = (target: string, source: string): void => {
      if (target === source) return;
      const set = inbound.get(target) ?? new Set<string>();
      set.add(source);
      inbound.set(target, set);
    };
    const chartersBySlug = new Map<string, readonly string[]>();
    for (const entry of indexed) {
      if (entry.docType !== "charter") continue;
      const group = chartersBySlug.get(entry.slug) ?? [];
      chartersBySlug.set(entry.slug, [...group, String(entry.rel)]);
    }
    for (const doc of docs) {
      if (doc.text === null) continue;
      for (const match of doc.text.matchAll(MARKDOWN_LINK)) {
        const raw = (match[1] ?? "").trim();
        if (raw.length === 0) continue;
        const link =
          raw.startsWith("<") && raw.endsWith(">") ? raw.slice(1, -1) : (raw.split(/\s+/)[0] ?? "");
        if (link.length === 0 || link.startsWith("#") || link.includes("://")) continue;
        const target = this.#resolveLinkTarget(String(doc.rel), link, known);
        if (target !== null) addEdge(target, String(doc.rel));
      }
      if (doc.docType === "phase-spec") {
        let head: FrontMatter | null = null;
        try {
          head = frontmatterOf(doc.text).head;
        } catch {
          head = null;
        }
        const program = typeof head?.program === "string" ? head.program : "";
        if (program.length > 0) {
          const charterRels = chartersBySlug.get(program) ?? [];
          if (charterRels.length === 1) addEdge(charterRels[0]!, String(doc.rel));
        }
      }
    }
    return inbound;
  }

  /** Resolve one markdown link target to a document path: repo-root form first, then the
   *  source document's directory. */
  #resolveLinkTarget(sourceRel: string, raw: string, known: ReadonlySet<string>): string | null {
    const target = raw.split("#")[0] ?? "";
    if (target.length === 0) return null;
    const fromRoot = path.posix.normalize(target.replace(/^\.\//, ""));
    if (known.has(fromRoot)) return fromRoot;
    const fromDoc = path.posix.normalize(path.posix.join(path.posix.dirname(sourceRel), target));
    return known.has(fromDoc) ? fromDoc : null;
  }

  /** Resolve one chain link to an existing file path (repo-root form, then doc-relative). */
  #resolveExisting(sourceRel: string, raw: string, known: ReadonlySet<string>): string | null {
    const target = (raw.split("#")[0] ?? "").replace(/^\.\//, "");
    if (target.length === 0) return null;
    const fromRoot = path.posix.normalize(target);
    if (known.has(fromRoot) || this.#fileExists(fromRoot)) return fromRoot;
    const fromDoc = path.posix.normalize(path.posix.join(path.posix.dirname(sourceRel), target));
    if (known.has(fromDoc) || this.#fileExists(fromDoc)) return fromDoc;
    return null;
  }

  /** One file-existence probe on the repo basis (a directory is not a file). */
  #fileExists(rel: string): boolean {
    try {
      return statSync(this.#root.resolve(rel as RepoPath)).isFile();
    } catch {
      return false;
    }
  }

  /** Resolve a phase-cell link by unique basename over the document index. */
  #resolveIndexedByBasename(
    cell: string,
    indexed: readonly { readonly rel: RepoPath; readonly slug: string; readonly docType: string }[],
  ): { readonly ok: true; readonly rel: RepoPath; readonly slug: string } | { readonly ok: false } {
    const targets = [...cell.matchAll(MARKDOWN_LINK)].map((match) => (match[1] ?? "").trim());
    if (targets.length !== 1) return { ok: false };
    const target = (targets[0]!.split("#")[0] ?? "").split(/\s+/)[0] ?? "";
    if (target.length === 0) return { ok: false };
    const basename = path.posix.basename(target.replace(/^<|>$/g, ""));
    const hits = indexed.filter((entry) => path.posix.basename(entry.rel) === basename);
    if (hits.length !== 1) return { ok: false };
    const hit = hits[0]!;
    return { ok: true, rel: hit.rel, slug: hit.slug };
  }

  /** Parse a charter's phase-inventory rows through the engine's charter parser. */
  #charterPhases(doc: ScanDoc): readonly CharterParsed["chain"]["phases"][number][] | null {
    if (doc.text === null) return null;
    try {
      const split = frontmatterOf(doc.text);
      const tree = MarkdownTree.parse(split.body);
      const parsed = docTypeParsers.charter.parse(tree, split.head) as CharterParsed;
      return parsed.chain.phases;
    } catch {
      return null;
    }
  }

  /** One charter's closed-program-batch entry and member set. */
  #scanBatches(
    docs: readonly ScanDoc[],
    byRel: ReadonlyMap<string, ScanDoc>,
    inbound: ReadonlyMap<string, ReadonlySet<string>>,
    held: InFlightRecord | null,
  ): readonly BatchResult[] {
    const results: BatchResult[] = [];
    const indexed = this.#world.documents();
    const allKnown = new Set(docs.map((doc) => String(doc.rel)));
    const complete = this.#world.complete();
    const charters = indexed
      .filter((entry) => entry.docType === "charter")
      .sort((left, right) => (left.rel < right.rel ? -1 : left.rel > right.rel ? 1 : 0));
    for (const charter of charters) {
      const doc = byRel.get(String(charter.rel));
      const failures = new Map<PruneBlockedToken, string>();
      const fail = (token: PruneBlockedToken, reason: string): void => {
        const previous = failures.get(token);
        failures.set(token, previous === undefined ? reason : `${previous}; ${reason}`);
      };
      const members: string[] = [String(charter.rel)];
      const planSlugs: string[] = [];
      const planRels: string[] = [];
      const phases = doc === undefined ? null : this.#charterPhases(doc);
      if (phases === null) {
        fail("blocked:phase-unresolved", "charter phase inventory could not be parsed");
      } else {
        for (const phase of phases ?? []) {
          const design = this.#resolveIndexedByBasename(phase.designCell, indexed);
          if (!design.ok) {
            fail(
              "blocked:phase-unresolved",
              `phase ${phase.id} Design spec does not resolve uniquely`,
            );
          } else {
            members.push(String(design.rel));
          }
          const plan = this.#resolveIndexedByBasename(phase.planCell, indexed);
          if (!plan.ok) {
            fail(
              "blocked:phase-unresolved",
              `phase ${phase.id} Implementation plan does not resolve uniquely`,
            );
          } else {
            members.push(String(plan.rel));
            planSlugs.push(plan.slug);
            planRels.push(String(plan.rel));
          }
          const recordLinks = [...phase.recordCell.matchAll(MARKDOWN_LINK)].map((match) =>
            (match[1] ?? "").trim(),
          );
          if (recordLinks.length !== 1) {
            fail("blocked:phase-unresolved", `phase ${phase.id} Record path does not resolve`);
          } else {
            const recordTarget = recordLinks[0]!.split(/\s+/)[0] ?? "";
            const resolved =
              recordTarget.length === 0
                ? null
                : this.#resolveExisting(String(charter.rel), recordTarget, allKnown);
            if (resolved === null) {
              fail("blocked:phase-unresolved", `phase ${phase.id} Record path does not exist`);
            } else {
              members.push(resolved);
            }
          }
        }
      }
      const memberSet = new Set(members);
      const referrers = new Set<string>();
      for (const member of memberSet) {
        for (const source of inbound.get(member) ?? []) {
          if (!memberSet.has(source)) referrers.add(source);
        }
      }
      if (referrers.size > 0) {
        fail("blocked:external-referrer", `external referrer: ${[...referrers].sort().join(", ")}`);
      }
      if (!complete) {
        fail("blocked:index-incomplete", "document index is incomplete");
      }
      for (const planSlug of new Set(planSlugs)) {
        const outcome = this.#workspaceOutcome(planSlug);
        if (outcome.kind === "blocked") {
          fail(outcome.blocked, `phase workspace ${planSlug}: ${outcome.basis}`);
        }
      }
      const inFlightMatch = this.#heldMatch(held, {
        slugs: [charter.slug, ...planSlugs],
        plans: [String(charter.rel), ...planRels],
      });
      if (inFlightMatch !== null) {
        fail("blocked:in-flight", `standing in-flight record: ${inFlightMatch}`);
      }
      const blocked = this.#pickBlocked(new Set(failures.keys()));
      if (blocked !== null) {
        results.push({
          entry: {
            id: `batch:${charter.slug}`,
            class: "batch",
            status: "blocked",
            basis: [...failures.values()].join("; "),
            blocked,
          },
          members,
        });
      } else {
        results.push({
          entry: {
            id: `batch:${charter.slug}`,
            class: "batch",
            status: "candidate",
            basis: `members: ${[...new Set(members)].join(", ")}`,
          },
          members,
        });
      }
    }
    return results;
  }

  /** The orphan-document entries — every existing doc with no inbound link is a candidate;
   *  all others are blocked entries so the report states why they are held. */
  #scanOrphans(
    docs: readonly ScanDoc[],
    batchMembers: ReadonlySet<string>,
    inbound: ReadonlyMap<string, ReadonlySet<string>>,
    held: InFlightRecord | null,
  ): readonly PruneEntry[] {
    const entries: PruneEntry[] = [];
    const complete = this.#world.complete();
    for (const doc of docs) {
      const rel = String(doc.rel);
      if (batchMembers.has(rel)) continue;
      const failures = new Map<PruneBlockedToken, string>();
      const fail = (token: PruneBlockedToken, reason: string): void => {
        failures.set(token, reason);
      };
      const match = this.#heldMatch(held, {
        slugs: doc.slug === null ? [] : [doc.slug],
        plans: [rel],
      });
      if (match !== null) fail("blocked:in-flight", `standing in-flight record: ${match}`);
      if (!complete) fail("blocked:index-incomplete", "document index is incomplete");
      const sources = [...(inbound.get(rel) ?? [])].sort();
      if (sources.length > 0) fail("blocked-by-link", `inbound links from: ${sources.join(", ")}`);
      const blocked = this.#pickBlocked(new Set(failures.keys()));
      if (blocked !== null) {
        entries.push({
          id: `doc:${rel}`,
          class: "orphan",
          status: "blocked",
          basis: [...failures.values()].join("; "),
          blocked,
        });
      } else {
        entries.push({
          id: `doc:${rel}`,
          class: "orphan",
          status: "candidate",
          basis: "no inbound links",
        });
      }
    }
    return entries;
  }

  /** The `.kairos/cdd/<slug>` workspace entries — one per existing workspace directory. */
  #scanWorkspaces(held: InFlightRecord | null): readonly PruneEntry[] {
    const entries: PruneEntry[] = [];
    const base = path.join(this.#root.absolute, ".kairos", "cdd");
    let names: string[] = [];
    try {
      names = readdirSync(base, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name);
    } catch {
      names = [];
    }
    for (const slug of names.sort()) {
      const match = this.#heldMatch(held, { slugs: [slug], plans: [] });
      if (match !== null) {
        entries.push({
          id: `workspace:${slug}`,
          class: "workspace",
          status: "blocked",
          basis: `standing in-flight record: ${match}`,
          blocked: "blocked:in-flight",
        });
        continue;
      }
      const outcome = this.#workspaceOutcome(slug);
      if (outcome.kind === "closed") {
        entries.push({
          id: `workspace:${slug}`,
          class: "workspace",
          status: "candidate",
          basis: "workspace-closed",
        });
      } else if (outcome.kind === "blocked") {
        entries.push({
          id: `workspace:${slug}`,
          class: "workspace",
          status: "blocked",
          basis: outcome.basis,
          blocked: outcome.blocked,
        });
      }
    }
    return entries;
  }

  /** Evaluate one workspace's closure judgment over its `progress.json`. */
  #workspaceOutcome(slug: string): WorkspaceOutcome {
    const directory = path.join(this.#root.absolute, ".kairos", "cdd", slug);
    try {
      if (!statSync(directory).isDirectory()) return { kind: "absent" };
    } catch {
      return { kind: "absent" };
    }
    const workspace = this.#workspaceRoot.at(slug);
    const raw = workspace.readJson(Ledger.FILE);
    if (raw.kind !== "ok" || !isRecord(raw.value) || !Array.isArray(raw.value.waves)) {
      return {
        kind: "blocked",
        blocked: "blocked:ledger-unreadable",
        basis: "progress.json is missing or unreadable",
      };
    }
    const names = (): readonly string[] => directoryNames(directory);
    const ledger = new Ledger({ workspace, names });
    const document = ledger.read();
    if (document === null) {
      return {
        kind: "blocked",
        blocked: "blocked:ledger-unreadable",
        basis: "progress.json does not hold a ledger document",
      };
    }
    let totalRounds = 0;
    for (const row of document.waves) {
      const rounds = (row as { readonly rounds?: readonly unknown[] }).rounds ?? [];
      for (const record of rounds) {
        totalRounds += 1;
        if (!this.#isTerminalRecord(record)) {
          return {
            kind: "blocked",
            blocked: "blocked:row-terminal-absent",
            basis: "a ledger row has no terminal end cause",
          };
        }
      }
    }
    let pendingFix = false;
    const factors = this.#linePhase(ledger, workspace);
    for (const row of document.waves) {
      const key = (row as { readonly wave?: unknown }).wave;
      if (typeof key !== "string") {
        return {
          kind: "blocked",
          blocked: "blocked:pending-fix-unreadable",
          basis: "a ledger row carries an unknown row type",
        };
      }
      const type = this.#rowTypeOf(key);
      if (type === null) {
        return {
          kind: "blocked",
          blocked: "blocked:pending-fix-unreadable",
          basis: `ledger row ${key} has an unknown type`,
        };
      }
      try {
        const lineKey = type === "wave" ? RoundIdentity.lineWordOf("wave", key) : key;
        if (factors.pendingFixAt(lineKey, type)) pendingFix = true;
      } catch {
        return {
          kind: "blocked",
          blocked: "blocked:pending-fix-unreadable",
          basis: `pending fix cannot be read for row ${key}`,
        };
      }
    }
    if (pendingFix) {
      return {
        kind: "blocked",
        blocked: "blocked:pending-fix",
        basis: "a ledger row carries a pending fix",
      };
    }
    if (totalRounds === 0) {
      return {
        kind: "blocked",
        blocked: "blocked:ledger-empty",
        basis: "the ledger holds zero round rows",
      };
    }
    return { kind: "closed" };
  }

  /** Classify one persisted row key into its target type; null for an unknown row type. */
  #rowTypeOf(rowKey: string): TargetType | null {
    if (/^\d+(,\d+)*$/.test(rowKey)) return "wave";
    if (rowKey === "branch") return "branch";
    if ((TARGET_TYPE_VALUES as readonly string[]).includes(rowKey)) return rowKey as TargetType;
    return null;
  }

  /** Whether one ledger round carries a terminal `end` from the explicit six-cause set. */
  #isTerminalRecord(record: unknown): boolean {
    if (!isRecord(record)) return false;
    const end = record.end;
    if (!isRecord(end)) return false;
    const cause = end.cause;
    return (
      typeof cause === "string" && (PRUNE_TERMINAL_CAUSES as readonly string[]).includes(cause)
    );
  }

  /** The line-phase reader reused for the per-row pending-fix judgment. */
  #linePhase(ledger: Ledger, workspace: ReturnType<WorkspaceRoot["at"]>): LinePhase {
    const facts: LineReads = {
      rounds: (key) => ledger.rounds(key),
      docDriftOf: () => null,
      reviewedOf: () => null,
    };
    return new LinePhase({
      facts,
      text: () => null,
      carried: (line, record) => {
        const split = RoundIdentity.splitLineWord(line);
        const type = split.kind === "wave" ? "wave" : line;
        const carrier = ledger.carrierPathOf(type, split.key, record);
        if (carrier === "") return { readable: false, findings: null, status: null };
        const read = workspace.readText(carrier);
        if (read.kind !== "text") return { readable: false, findings: null, status: null };
        let value: unknown;
        try {
          value = JSON.parse(read.value);
        } catch {
          throw new Error(`carrier unreadable: ${carrier}`);
        }
        const findings = Handoff.findingsOf(value);
        const status =
          isRecord(value) && (value.status === "APPROVED" || value.status === "BLOCKED")
            ? value.status
            : null;
        return { readable: true, findings, status };
      },
    });
  }

  /** Match a standing in-flight record against one candidate's slug and path keys. */
  #heldMatch(
    held: InFlightRecord | null,
    keys: { readonly slugs: readonly string[]; readonly plans: readonly string[] },
  ): string | null {
    if (held === null) return null;
    if (keys.slugs.includes(held.slug)) return `slug=${held.slug}`;
    if (held.plan !== null) {
      const normalized = this.#normalizePlan(held.plan);
      if (keys.plans.some((plan) => this.#normalizePlan(plan) === normalized)) {
        return `plan=${held.plan}`;
      }
    }
    return null;
  }

  /** Normalize one recorded plan path to the repo-relative posix form for comparison. */
  #normalizePlan(value: string): string {
    const projected = path.isAbsolute(value) ? this.#root.relativize(value) : value;
    return path.posix.normalize(String(projected).replace(/\\/g, "/").replace(/^\.\//, ""));
  }

  /** The fixed-priority blocked token over one failure set. */
  #pickBlocked(tokens: ReadonlySet<string>): PruneBlockedToken | null {
    return firstPriority(tokens);
  }

  // -------------------------------------------------------------------------
  // sessions face
  // -------------------------------------------------------------------------

  /** Every entry the sessions face emits: harness-store facts and dispatch transcripts. */
  #scanSessions(held: InFlightRecord | null): PruneEntry[] {
    const entries: PruneEntry[] = [];
    const cwd = this.#root.absolute;
    for (const hostId of HOST_IDS) {
      const store = this.#sessionStores[hostId] ?? HOSTS[hostId].sessionStore;
      const storeRoot = this.#expandHome(store.root);
      const directory = path.join(storeRoot, store.encodeCwd(cwd));
      let names: readonly string[];
      try {
        if (!existsSync(directory)) {
          entries.push({
            id: `harness:${hostId}`,
            class: "harness",
            status: "blocked",
            basis: `session store missing: ${directory}`,
            blocked: "blocked:harness-store-unreadable",
          });
          continue;
        }
        names = readdirSync(directory, { withFileTypes: true })
          .filter((entry) => entry.isFile())
          .map((entry) => entry.name)
          .sort();
      } catch {
        entries.push({
          id: `harness:${hostId}`,
          class: "harness",
          status: "blocked",
          basis: `session store unreadable: ${directory}`,
          blocked: "blocked:harness-store-unreadable",
        });
        continue;
      }
      for (const name of names) {
        const absolute = path.resolve(directory, name);
        const id = `session:${absolute}`;
        let text: string;
        try {
          text = readFileSync(absolute, "utf8");
        } catch {
          entries.push({
            id,
            class: "session",
            status: "blocked",
            basis: "transcript is unreadable",
            blocked: "blocked:session-unreadable",
          });
          continue;
        }
        const signature = this.#engineSignature(text);
        if (signature.kind === "unparseable") {
          entries.push({
            id,
            class: "session",
            status: "blocked",
            basis: "transcript is not parseable",
            blocked: "blocked:session-unreadable",
          });
          continue;
        }
        if (signature.kind === "none") continue;
        const workspaceId = signature.workspaceId;
        const match = this.#heldMatch(held, { slugs: [workspaceId], plans: [] });
        if (match !== null) {
          entries.push({
            id,
            class: "session",
            status: "blocked",
            basis: `standing in-flight record: ${match}`,
            blocked: "blocked:in-flight",
          });
          continue;
        }
        const outcome = this.#workspaceOutcome(workspaceId);
        if (outcome.kind === "closed") {
          entries.push({
            id,
            class: "session",
            status: "candidate",
            basis: "workspace-closed",
          });
        } else if (outcome.kind === "blocked") {
          entries.push({
            id,
            class: "session",
            status: "blocked",
            basis: outcome.basis,
            blocked: outcome.blocked,
          });
        } else {
          entries.push({
            id,
            class: "session",
            status: "candidate",
            basis: "workspace-absent",
          });
        }
      }
    }
    return entries;
  }

  /** Expand one `~`-prefixed store root under the scan's home. */
  #expandHome(root: string): string {
    if (root === "~") return this.#home;
    if (root.startsWith("~/")) return path.join(this.#home, root.slice(2));
    return root;
  }

  /** Read the first user message and decide whether it carries the engine dispatch
   *  signature (`## Round context` + `WORKSPACE_ID`). */
  #engineSignature(
    text: string,
  ):
    | { readonly kind: "none" }
    | { readonly kind: "engine"; readonly workspaceId: string }
    | { readonly kind: "unparseable" } {
    const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
    let firstUser: string | null = null;
    for (const line of lines) {
      let value: unknown;
      try {
        value = JSON.parse(line);
      } catch {
        return { kind: "unparseable" };
      }
      if (firstUser !== null) continue;
      if (!isRecord(value)) continue;
      const message = isRecord(value.message) ? value.message : value;
      if (message.role !== "user") continue;
      firstUser = this.#textOfContent(message.content ?? value.content ?? value.text);
    }
    if (firstUser === null) return { kind: "none" };
    if (!firstUser.includes("## Round context")) return { kind: "none" };
    const match = firstUser.match(/WORKSPACE_ID[`*\s]*[:：]\s*[`"']?([A-Za-z0-9._-]+)/);
    if (match === null || (match[1] ?? "").length === 0) return { kind: "none" };
    return { kind: "engine", workspaceId: match[1]! };
  }

  /** Project one transcript message content (a string or content-block array) to text. */
  #textOfContent(content: unknown): string {
    if (typeof content === "string") return content;
    if (!Array.isArray(content)) return "";
    return content
      .map((block) => {
        if (typeof block === "string") return block;
        if (!isRecord(block)) return "";
        if (typeof block.text === "string") return block.text;
        if (typeof block.content === "string") return block.content;
        return "";
      })
      .join("\n");
  }
}
