#!/usr/bin/env node
// packages/cdd-engine/src/bin.ts — the composition root.
//
// INVARIANT — the ONLY place the four slices are CONSTRUCTED. `Env` → `Documents` → `Run` →
// `Cli` are built here, once per process, and every other object arrives through a
// constructor argument; a `new Env` / `new Documents` / `new Run` / `new Cli` anywhere else in
// `src/**` is a second composition and `src/__tests__/composition.test.ts` reds on it. The
// same rule holds one level down for `env/`'s own two: `Provisioner` is built by `Env`'s
// constructor and the base artifact by `Workspace#baseOf`, so one capability has one
// instantiation path and the root never re-derives it.
//
// The one pre-command judgment lives here because it is what makes the graph constructible at
// all: a phase workspace is keyed by the target document's DECLARED `slug:`, so the argv
// target is read and its identity judged (present · legal · indexed · unique) BEFORE the
// ledger, the gate and the run exist. A target that names no workspace is answered with the
// engine's own identity refusal — exit 1, no dispatch, no writes.
//
// The version fact's update hint is wired here for the same reason: the bytes go out first and
// the one bounded, gated ask behind them is constructed per invocation — the transport with its
// abort deadline, the budget, and the switch — so the short circuit's face keeps the property
// that made it a short circuit: no clock, no repository, no document.
//
// One invocation reads the corpus ONCE: the document world and every workspace ledger are
// built from the same listing instance, and a program board hands the ONE world to every
// phase it reads, so the cost of a board is linear in the documents it judges rather than
// the product of documents and phases.
//
// `main` is the arrow const (one call per process, argv in, exit code out) and the boot
// wrapper runs it only when this module IS the process entry, so a suite imports `main`
// without booting a CLI.
//
// Module-level exports are `Boot`, `main` and the boot literals — zero behaviour-carrying
// bare functions.

import path from "node:path";
import process from "node:process";
import { type FrontMatter, frontmatterOf } from "./docs/grammar/frontmatter.ts";
import { Lineage } from "./docs/grammar/lineage.ts";
import type { TaskBlocks } from "./docs/grammar/task-blocks.ts";
import { isLegalSlug } from "./docs/identity/registry.ts";
import type { DocType } from "./docs/identity/types.ts";
import {
  type ChainPhase,
  type CharterParsed,
  Documents,
  declaredTypeOf,
  docTypeParsers,
  MarkdownTree,
  type Translate,
} from "./docs/index.ts";
import { ClosedDocument } from "./docs/judging/closure.ts";
import { TaskGraph } from "./docs/judging/task-graph.ts";
import { DocWorld } from "./docs/world.ts";
import { isThisProcess } from "./entry-guard.ts";
import { Env } from "./env/index.ts";
import type { RepoPath } from "./env/paths/root.ts";
import type { SlugIndex } from "./env/paths/slug-index.ts";
import { Clock } from "./env/process/clock.ts";
import { HOSTS, type HostEnv, type HostId, isHostId, REF_KEYS } from "./env/process/host.ts";
import { localeOf } from "./env/process/locale.ts";
import type { PlanText } from "./env/vcs/plan-source.ts";
import { Workspace } from "./env/workspace/workspace.ts";
import { CatalogLoader } from "./locale/index.ts";
import { DriftStation } from "./run/advance/drift-station.ts";
import { type DocFacts, Frame } from "./run/advance/frame.ts";
import { Lifecycle } from "./run/advance/lifecycle.ts";
import { LinePhase } from "./run/advance/line-phase.ts";
import { LineRows } from "./run/advance/line-rows.ts";
import type { DocClassVerdict } from "./run/advance/next.ts";
import { Pipeline } from "./run/advance/pipeline.ts";
import { AdvanceReads, CarrierReads, type StationWording } from "./run/advance/reads.ts";
import type { RouteTarget } from "./run/advance/target-faces.ts";
import { WaveGate } from "./run/advance/wave.ts";
import { Child } from "./run/dispatch/child.ts";
import { InFlight } from "./run/dispatch/inflight.ts";
import { Authority } from "./run/gate/authority.ts";
import { PreFlight } from "./run/gate/preflight.ts";
import { Refusal } from "./run/gate/refusal.ts";
import {
  type BoardCharterCell,
  type BoardCharterReads,
  type BoardCharterRow,
  type BoardPhaseEntry,
  type BoardReads,
  type DocSeat,
  PruneScan,
  Run,
} from "./run/index.ts";
import { Artifacts } from "./run/ledger/artifacts.ts";
import { RoundIdentity } from "./run/ledger/identity.ts";
import { Ledger } from "./run/ledger/ledger.ts";
import type { BaseResolution } from "./surface/commands/base.ts";
import type { TargetTypeRead } from "./surface/commands/board.ts";
import {
  ARGV_CHANNEL,
  type ChannelArgRow,
  CLI_COMMANDS,
  type CliCommandSpec,
  type CliLeafSpec,
  type ParsedCommand,
  RETIRED_SPELLINGS,
  type TextStreams,
} from "./surface/commands/declare.ts";
import { CommandTreeBuilder } from "./surface/commands/projection.ts";
import { Cli, VersionCheck, type VersionProbe, VersionSource } from "./surface/index.ts";
import { BriefRenderer } from "./surface/render/brief.ts";
import { PromptBandsRenderer } from "./surface/render/templates.ts";
import { Messages } from "./surface/words/messages.ts";
import { Words } from "./surface/words/words.ts";

/** The base artifact's file name inside one phase workspace — the composition root owns this
 *  spelling because `EnvOptions#baseName` takes it and no slice may default it. */
const BASE_NAME = "base.json";

/** The base artifact's name as the ledger's reserved set reads it (the same literal, one
 *  binding, so the two uses cannot drift). */
export const BASE_ARTIFACT_NAME = BASE_NAME;

/** The argv flags whose value names the workspace key's source document. */
const TARGET_FLAGS: readonly string[] = ["--plan", "--spec"];

/** The operand separator — a bare `--` ends the program flags, so the words after it are
 *  operands and never take part in the short circuit's judgment. */
const ARGV_SEPARATOR = "--";

/** The word commander's own help command answers — the bare `help` the program's short circuit
 *  recognizes as a program-fact question (a `help <command>` operand asks a NODE, not it). */
const HELP_WORD = "help";

/** The update hint's default budget in milliseconds — one unconditional upper bound on one
 *  ask, whatever the network does. Both the checker's race and the real transport's abort
 *  deadline read this one value. */
const UPDATE_BUDGET_MS = 1500;

/** The environment key that turns the hint off — its exact value `"1"` is the whole switch. */
const NO_UPDATE_CHECK_KEY = "CDD_NO_UPDATE_CHECK";

/** The package the hint names — this CLI's own, never a harness plugin's. */
const ENGINE_PACKAGE = "@oscaner-skills/cdd-engine";

/** The program-fact answers the short circuit can give — the closed set of verdicts its one
 *  judgment order produces, or null for "hand the argv back to the parse". */
type ProgramFact =
  { readonly kind: "version" } | { readonly kind: "program-help" } | { readonly kind: "no-args" };

/** One invocation's program-fact seams with their defaults resolved — the update hint's four
 *  cells plus the environment view its gate reads. `localVersion` is empty on the facts that
 *  print no version: the manifest is read for the version question alone. */
interface ProgramFactSeams {
  readonly registry: VersionProbe | undefined;
  readonly stderrIsTTY: boolean;
  readonly hostEnv: HostEnv;
  readonly localVersion: string;
  readonly updateBudgetMs: number;
  readonly translate: Translate;
}

/** One target document's workspace-key verdict — the declared slug, or the refusal that names
 *  the fact the caller prints. */
type SlugVerdict =
  | { readonly kind: "ok"; readonly slug: string }
  | {
      readonly kind: "missing" | "illegal" | "duplicated" | "unreadable";
      readonly slug: string;
      readonly target: string;
    };

/** The document reads one graph is assembled over — the repo-basis text read, the index and
 *  the ONE document world this invocation built. */
interface GraphReads {
  readonly readRepo: (rel: string) => string | null;
  readonly index: SlugIndex;
  readonly documents: Documents;
  readonly world: DocWorld;
}

/** The frame assembly's inputs — the frame's own reads and the three collaborators its line
 *  cells ask. Narrower than `GraphReads` on purpose: the frame asks no document judgment and
 *  no document world (the gate and the line walk own those), so a harness assembles a frame
 *  over a tree without inventing the two it does not use. Exported with `Boot.frameOf` so a
 *  harness drives THIS assembly instead of spelling a second copy of it — a copy pins the
 *  wiring that was current when it was written while the root moves underneath it. */
export interface FrameAssemblyInput {
  readonly env: Env;
  readonly readRepo: (rel: string) => string | null;
  readonly index: () => SlugIndex;
  readonly lines: LinePhase;
  readonly ledger: Ledger;
  readonly pipeline: Pipeline;
  readonly drift: DriftStation;
  readonly translate: Translate;
}

/** The seams a caller may substitute for one invocation — the surface's two writers, the
 *  update hint's four cells, and `env/`'s own injection points (the child seam, the
 *  provisioning step runner, the host probe and its environment view). The production boot
 *  substitutes none of them, so a capability keeps one instantiation path; a harness drives
 *  the SAME composition over hermetic substitutes instead of building a second one. The
 *  update hint's `hostEnv` is the existing environment view: its default is `process.env`, and
 *  the gate reads the opt-out switch there. */
export interface BootSeams {
  readonly io?: import("./surface/commands/declare.ts").TextStreams;
  readonly runner?: import("./env/process/child-runner.ts").ChildRunner;
  readonly stepRunner?: import("./env/provision/init.ts").StepRunner;
  readonly hostProbe?: import("./env/process/host.ts").HostProbe;
  readonly hostEnv?: import("./env/process/host.ts").HostEnv;
  /** The update check's transport — one injected capability that reports what it received and
   *  never rejects. Its default is the ONE real transport (a `fetch` bounded by
   *  `updateBudgetMs`), so an arm substitutes this cell instead of reaching a network. */
  readonly registry?: VersionProbe;
  /** Whether someone is reading the diagnostic stream — the gate's first cell. Its default is
   *  the process's own `stderr`, which is why an arm on a terminal has to pin it. */
  readonly stderrIsTTY?: boolean;
  /** The ONE local version read of this invocation — the printed bytes and the comparison
   *  share it. Its default is the package manifest, read through `VersionSource`. */
  readonly localVersion?: string;
  /** The update check's budget in milliseconds: the checker's race deadline and the real
   *  transport's abort deadline are this one value. Default `UPDATE_BUDGET_MS`. */
  readonly updateBudgetMs?: number;
  /** The locale catalog root — the package `locales/` directory by default; a harness injects
   *  a fixture root to drive the startup-failure arms. */
  readonly catalogRoot?: URL;
}

/**
 * Boot — the composition itself. Invariant: one process builds one graph, and every object the
 * slices receive is constructed here or by `env/`'s own two entries (see the file's header).
 *
 * Rule zero (over the 200-line class limit): the composition root is ONE graph built in one
 * place — the wiring order and the one pre-command identity judgment are the whole reason it
 * exists, and splitting it would hand each half its own copy of that order, which is the
 * defect a composition root is here to prevent.
 */
// biome-ignore lint/complexity/noStaticOnlyClass: the composition root's single entry — the zero-bare-function discipline admits no standalone functions.
export class Boot {
  /** Run one invocation: compose the graph, hand the argv to the surface, answer its code. */
  static async main(argv: readonly string[], seams: BootSeams = {}): Promise<number> {
    // The argv's FIRST question is about the CLI itself, not about this tree: its version flag,
    // its help flag and a bare `help` are answerable without a clock, a repository or a
    // document, so they are answered before a single collaborator exists — which is also what
    // makes them answerable in a directory that is no repository at all.
    const streams = Boot.#streamsOf(seams);
    // The catalog is loaded before the program-fact short circuit: the `--version` update hint
    // is a catalog entry, and a catalog the invocation cannot read is a startup failure on
    // every command, including the short-circuit ones.
    let translate: Translate;
    try {
      const loader = new CatalogLoader({
        ...(seams.catalogRoot === undefined ? {} : { root: seams.catalogRoot }),
      });
      const catalogs = Messages.available(loader);
      const locale = localeOf(seams.hostEnv ?? process.env, catalogs);
      translate = Messages.of(locale, loader).translate;
    } catch (raw) {
      streams.stderr(`cdd: ${raw instanceof Error ? raw.message : String(raw)}\n`);
      return 1;
    }
    const asked = Boot.#programFactOf(argv);
    if (asked !== null) {
      return await Boot.#answerProgramFact(
        asked,
        streams,
        Boot.#factSeamsOf(seams, asked, translate),
      );
    }
    // The retired spellings' one-line redirect — after the program facts (so `--version`
    // still answers) and before parsing (so an old word never reaches the tree).
    const retired = Boot.#retiredRedirectOf(argv[0], translate);
    if (retired !== null) {
      streams.stderr(`${retired}\n`);
      return 2;
    }
    // The ONE word table and the ONE writer every seam below reports through: the out-of-tree
    // sink is wired HERE because `env/` reports the fact and spells no sentence. A path that
    // leaves the repository is warned about ONCE per invocation — several readers normalize the
    // same argv value (the identity gate, then the frame), and one input is one warning.
    const clock = new Clock();
    const stderr = streams.stderr;
    const words = new Words({ clock, translate });
    const warned = new Set<string>();
    const harness = Boot.#harnessPinOf(argv);
    const env = new Env({
      baseName: BASE_NAME,
      cwd: process.cwd(),
      clock,
      ...(harness === undefined ? {} : { host: harness }),
      outside: (rel) => {
        const outside = String(rel);
        if (warned.has(outside)) return;
        warned.add(outside);
        stderr(`${words.station("warn")} ${words.outsideRepo(outside)}\n`);
      },
      ...(seams.runner === undefined ? {} : { runner: seams.runner }),
      ...(seams.stepRunner === undefined ? {} : { stepRunner: seams.stepRunner }),
      ...(seams.hostProbe === undefined ? {} : { hostProbe: seams.hostProbe }),
      ...(seams.hostEnv === undefined ? {} : { hostEnv: seams.hostEnv }),
    });
    const index = env.paths.slugIndex((text) => Boot.declaredSlug(text));
    // The repo-basis text read: `Workspace#readText` resolves against the repository root and
    // ignores the workspace it hangs on, so the family root is the reading instance while no
    // phase is known yet.
    const family = env.workspace.at("");
    const readRepo = (rel: string): string | null => {
      const read = family.readText(rel as RepoPath);
      return read.kind === "text" ? read.value : null;
    };
    const world = Boot.worldOf(env, readRepo);
    const documents = new Documents({
      readText: (target) => family.readText(target),
      today: clock.dayOf(clock.now()),
      textWriter: (target, text) => family.writeTextAt(target, text),
      world,
      translate,
    });
    const target = Boot.targetOf(argv);
    const resolved = target === null ? null : Boot.workspaceKeyOf(env, index, readRepo, target);
    const verdict = resolved !== null && typeof resolved === "object" ? resolved : null;
    // The identity gate is the DOCUMENT face's (`--spec`, and `base`, whose plan must name a
    // workspace before it can read the artifact) — the faces whose workspace key has no other
    // source. A `--plan` target's key comes from the plan read itself, so an unreadable plan
    // reaches the frame and answers that frame's own declared failure. The read faces
    // (`inspect check` / `inspect board` / `inspect prune`) are excluded by their node path:
    // none depends on a document SLUG, so a slug the index cannot resolve is the document's
    // own finding rather than a refusal before the command runs.
    const nodeChain = Boot.#nodeChainOf(argv);
    const readFace = nodeChain.some((node) => (node as CliCommandSpec).readFace === true);
    const baseFace = nodeChain[0]?.name === "base";
    const gateApplies = !readFace && (target?.flag === "--spec" || baseFace);
    if (verdict !== null && gateApplies) {
      stderr(`${words.station("blocked")} ${words.slugRefusal(verdict)}\n`);
      return 1;
    }
    // Every run-dependent command composes its graph over the accepted workspace key, or over
    // the family root when the target named none the engine accepts — the frame then answers
    // the failure its own read found (a plan the caller spelled, a board with no entry flag).
    const slug = Boot.needsRun(argv) ? (typeof resolved === "string" ? resolved : "") : null;
    const wiring =
      slug === null
        ? null
        : Boot.phaseRun({ env, reads: { readRepo, index, documents, world }, slug, translate });
    const cli = new Cli({
      clock,
      translate,
      host: env.process.host(),
      ...(wiring === null
        ? {}
        : { run: wiring.run, base: wiring.base, boardType: wiring.boardType }),
      documents,
      // The surface's ONE argv normalization seam — the reporting projection, so the pure
      // commands (`schema get --output skeleton <target>`) and the `--reviews` report read the
      // same out-of-tree fact the work commands' frame does.
      relative: (raw) => env.paths.root.callerPath(raw),
      provisioner: env.provision,
      prune: (face) =>
        new PruneScan({
          root: env.paths.root,
          world,
          inflight: async () => InFlight.inspectReadOnly(env.workspace),
          env: process.env,
          sessionStores: {
            claude: HOSTS.claude.sessionStore,
            pi: HOSTS.pi.sessionStore,
          },
        }).run(face),
      ...(seams.io === undefined ? {} : { io: seams.io }),
    });
    return cli.run(argv);
  }

  /** The two writers this invocation answers through — the injected pair when a harness
   *  substitutes it, the process's own streams otherwise. */
  static #streamsOf(seams: BootSeams): TextStreams {
    return {
      stdout: seams.io?.stdout ?? ((text: string) => process.stdout.write(text)),
      stderr: seams.io?.stderr ?? ((text: string) => process.stderr.write(text)),
    };
  }

  /** The program-fact question one argv asks, or null when it asks the run faces instead.
   *
   *  The ORDER is the judgment, not an implementation detail: ① a LEADING help flag asks the
   *  program's help whatever trails it; ② the version flag asks the version wherever it
   *  stands before the operand separator; ③ the bare `help` word asks the program's help; ④ no
   *  word at all asks "what does this CLI do" and gets the same help on the misuse stream;
   *  anything else — a command word followed by `help` or by the help flag, a version flag
   *  behind the operand separator — asks a NODE or an operand, and only the parse face can
   *  answer it. Every spelling is read off `ARGV_CHANNEL`, so no flag literal lives in this
   *  file. */
  static #programFactOf(argv: readonly string[]): ProgramFact | null {
    const leading = argv[0];
    if (leading !== undefined && Boot.#isDeclaredFlag(ARGV_CHANNEL.help, leading)) {
      return { kind: "program-help" };
    }
    for (const word of argv) {
      if (word === ARGV_SEPARATOR) break;
      if (Boot.#isDeclaredFlag(ARGV_CHANNEL.version, word)) return { kind: "version" };
    }
    if (leading !== undefined && argv.length === 1 && leading === HELP_WORD) {
      return { kind: "program-help" };
    }
    return argv.length === 0 ? { kind: "no-args" } : null;
  }

  /** Whether one word is a declared row's flag or its complement alias. */
  static #isDeclaredFlag(row: ChannelArgRow, word: string): boolean {
    return word === row.flag || word === row.alias;
  }

  /** The program facts' seams with this invocation's defaults resolved — the ONE place a
   *  default is chosen, so "the caller injected nothing" and "the caller injected this value"
   *  cannot diverge from what a real invocation does. The manifest is read only for the version
   *  fact: a help answer pays no file read. */
  static #factSeamsOf(
    seams: BootSeams,
    asked: ProgramFact,
    translate: Translate,
  ): ProgramFactSeams {
    return {
      registry: seams.registry,
      stderrIsTTY: seams.stderrIsTTY ?? process.stderr.isTTY === true,
      hostEnv: seams.hostEnv ?? process.env,
      localVersion:
        asked.kind === "version" ? (seams.localVersion ?? new VersionSource().current()) : "",
      updateBudgetMs: seams.updateBudgetMs ?? UPDATE_BUDGET_MS,
      translate,
    };
  }

  /** One program-fact answer: the bytes on their own stream and the code the declared table
   *  gives them (`0` for an answer, `2` for "no question was asked"). Only the version fact
   *  awaits anything, and only after its bytes are already out. */
  static async #answerProgramFact(
    asked: ProgramFact,
    streams: TextStreams,
    seams: ProgramFactSeams,
  ): Promise<number> {
    switch (asked.kind) {
      case "version":
        return await Boot.#answerVersion(streams, seams);
      case "program-help":
        streams.stdout(new CommandTreeBuilder(seams.translate).programHelpText());
        return 0;
      case "no-args":
        streams.stderr(new CommandTreeBuilder(seams.translate).programHelpText());
        return 2;
    }
  }

  /** The version fact — the bytes FIRST, then at most one gated ask. The order is the design:
   *  the version a script reads never waits for a network, and no outcome of the check (a hung
   *  connection, a rejected probe, a failed read) can withhold it or move the exit code, which
   *  answers "was the question asked", never "should I upgrade". */
  static async #answerVersion(streams: TextStreams, seams: ProgramFactSeams): Promise<number> {
    const local = seams.localVersion;
    // The manifest's value plus one newline, undecorated — the bytes a script reads, written
    // before any check exists.
    streams.stdout(`${local}\n`);
    if (!Boot.#updateCheckAllowed(seams)) return 0;
    const check = new VersionCheck({
      probe: seams.registry ?? Boot.#latestProbeOf(seams.updateBudgetMs),
      budgetMs: seams.updateBudgetMs,
    });
    const verdict = await check.ask(local);
    if (verdict.kind === "silent") return 0;
    // The hint is a reader's line, never a machine's: it goes to the diagnostic stream and
    // names the version the comparison read, so no second judgment sits between the two.
    streams.stderr(
      `${seams.translate("surface.render.version.updateHint", {
        package: ENGINE_PACKAGE,
        newer: verdict.newer,
        local,
      })}\n`,
    );
    return 0;
  }

  /** The gate: someone is reading the diagnostic stream AND the opt-out switch is not on. The
   *  switch is read as the exact value `"1"`, so `CDD_NO_UPDATE_CHECK=0` still asks — the two
   *  cells decide whether a check may happen, never whether a hint may be shown. */
  static #updateCheckAllowed(seams: ProgramFactSeams): boolean {
    return seams.stderrIsTTY && seams.hostEnv[NO_UPDATE_CHECK_KEY] !== "1";
  }

  /** The ONE real transport: the only code in this change that reaches the network, built per
   *  ask from the same budget the checker holds — so a connection abandoned by one deadline is
   *  aborted by the other, and neither bound can drift from the value this invocation resolved.
   *  A failed call is an answer that never arrived, never a rejection; the mapping to silence
   *  belongs to the checker, which is why the status is reported here unread. */
  static #latestProbeOf(budgetMs: number): VersionProbe {
    return async (url) => {
      const controller = new AbortController();
      let expired = false;
      const expiry = setTimeout(() => {
        expired = true;
        controller.abort();
      }, budgetMs);
      try {
        const response = await fetch(url, { signal: controller.signal });
        return { kind: "response", status: response.status, body: await response.text() };
      } catch {
        return { kind: "unanswered", reason: expired ? "timeout" : "connection" };
      } finally {
        clearTimeout(expiry);
      }
    };
  }

  /** The phase graph of one workspace key: the ledger, the line walk, the frontier, the gate
   *  and the run — every collaborator the four slices need, built once. */
  static phaseRun(parts: {
    readonly env: Env;
    readonly reads: GraphReads;
    readonly slug: string;
    readonly translate: Translate;
  }): {
    readonly run: Run;
    readonly base: (planArg: string) => BaseResolution;
    readonly boardType: TargetTypeRead;
  } {
    const { env, reads, slug, translate } = parts;
    const clock = env.process.clock;
    const workspace = env.workspace.at(slug);
    const workspaceRel = env.paths.root.relativize(workspace.path);
    const artifacts = new Artifacts();
    const ledger = Boot.ledgerAt(env, slug, artifacts);
    const carriers = new CarrierReads({ workspace });
    const brief = new BriefRenderer();
    const lines = new LinePhase({
      facts: ledger,
      carried: (line, record) => carriers.factsOf(line, record),
      text: reads.readRepo,
      projection: (waveKey) => Boot.projectionOf(reads, env, slug, waveKey),
    });
    const pipeline = new Pipeline({
      lines,
      waves: () => ledger.waveLines(),
      docClassOf: (target) => Boot.docClassOf(reads, target),
    });
    const drift = new DriftStation({ lines, waves: pipeline });
    const frame = Boot.frameOf({
      env,
      readRepo: reads.readRepo,
      index: () => reads.index,
      lines,
      ledger,
      pipeline,
      drift,
      translate,
    });
    const refusal = new Refusal({ root: env.workspace, clock });
    const gate = new PreFlight({
      repoRoot: env.paths.root.absolute,
      tree: env.vcs.git,
      docs: reads.documents,
      refusal,
    });
    const inflight = new InFlight({
      root: env.workspace,
      lock: env.process.lockOf({ target: path.join(env.workspace.path, InFlight.FILE) }),
      clock,
      refusal,
      // The ledger is constructed above this point, so the counter write is this phase's own
      // `Ledger#recordAbort` — the ONE writer of `harnessAbortCount`.
      aborts: () => ledger.recordAbort(),
    });
    const child = new Child({ runner: env.process.runner, clock });
    const waveGate = new WaveGate();
    const readers = new AdvanceReads({
      paths: env.paths,
      workspace,
      clock,
      git: env.vcs.git,
      ledger,
      lines,
      carriers,
      pipeline,
      artifacts,
      documents: reads.documents,
      world: reads.world,
      brief,
      prompts: new PromptBandsRenderer(),
      wording: Boot.wordingOf(clock, translate),
      translate,
      host: () => env.process.host(),
      refKeys: () => REF_KEYS,
      planText: reads.readRepo,
      baseBranch: () => Boot.baseBranchOf(workspace),
    });
    const lifecycle = new Lifecycle({
      translate,
      gate,
      authority: new Authority(),
      drift,
      lineRows: new LineRows({ lines, drifts: drift }),
      inflight,
      child,
      ledger,
      reads: readers,
      waveGate,
      waveInput: (facts) => ({
        graph: facts.graph ?? TaskGraph.parse("", translate),
        closed: pipeline.closedTasks(),
        waves: ledger.waveLines(),
        phaseOf: (key) => lines.wavePhaseOf(key),
      }),
    });
    const board: BoardReads = {
      docFacts: (target) => Boot.docFactsOf(reads.readRepo, target),
      phases: async (charterSlug) => Boot.phaseBoards(env, reads, charterSlug, translate),
      // The charter's own seat: its `charter` row is recorded in the PROGRAM's workspace,
      // never the phase's, so a node board reads that one line from there.
      charterSeat: (charterSlug) => Boot.seatOf(env, charterSlug),
      charterPhases: (charterSlug) => Boot.charterReadsOf(reads, charterSlug),
    };
    const run = new Run({
      translate,
      workspace,
      names: () => env.paths.listing.files(workspaceRel),
      artifacts,
      reserved: Boot.reservedNames(env, workspaceRel),
      gate,
      refusal,
      inflight,
      child,
      lines,
      frame,
      pipeline,
      lifecycle,
      stepReads: readers,
      briefName: (facts) => brief.name(facts),
      host: () => env.process.host(),
      board,
    });
    return {
      run,
      base: (planArg) => Boot.baseOf(env, reads, planArg),
      boardType: (parsed) => Boot.boardTypeOf(reads, parsed),
    };
  }

  /** THE frame assembly over one graph — the six read cells and the three line cells wired
   *  here, in the composition root, so the one wiring that production runs is the one a
   *  harness runs. A second copy of it in a test is a copy that keeps pinning yesterday's
   *  seams while the CLI's move: this member exists because such a copy was reviewed. */
  static frameOf(parts: FrameAssemblyInput): Frame {
    const { env, readRepo, index, lines, ledger, pipeline, drift, translate } = parts;
    return new Frame({
      translate,
      driftedUpstream: (facts) => drift.refusalOf(facts) !== null,
      reads: {
        root: env.paths.root,
        index,
        planText: (target) => Boot.planTextOf(readRepo, target),
        docFacts: (target) => Boot.docFactsOf(readRepo, target),
        exists: (target) => Boot.existsOf(env, target),
        insideDocs: (target) => env.paths.docs.contains(target),
      },
      lines: {
        walk: lines,
        attemptOf: (key, op, cycle) =>
          ledger.rounds(key).filter((record) => record.op === op && record.cycle === cycle).length +
          1,
        // The wave line's own task group: the derived frontier over the ledger's closure set,
        // read off the pipeline's ONE decomposition (a second frontier here would be a second
        // rule). A plan that is not ready, or a drained one, answers null and the request's own
        // group stands as the line.
        readyGroupOf: (graph) => {
          if (graph === null) return null;
          const ready = graph.frontier(pipeline.closedTasks());
          return ready.length === 0 ? null : ready.join(",");
        },
      },
    });
  }

  /** One workspace's fact ledger — the ONE construction site of a seat's ledger, so the
   *  phase graph and the charter row read their records through the same
   *  collaborators (the reserve set, the file listing, the artifact index). */
  static ledgerAt(env: Env, slug: string, artifacts: Artifacts): Ledger {
    const workspace = env.workspace.at(slug);
    const rel = env.paths.root.relativize(workspace.path);
    return new Ledger({
      workspace,
      names: () => env.paths.listing.files(rel),
      artifacts,
      reserved: Boot.reservedNames(env, rel),
    });
  }

  /** The charter's own seat — the `charter` row as the program's workspace records it: the
   *  rounds, their carrier paths and the carrier bytes, all on that workspace's basis. ONE
   *  construction (the seat's ledger), so the row and its carriers never come from two
   *  readings of one document. */
  static seatOf(env: Env, charterSlug: string): DocSeat {
    const workspace = env.workspace.at(charterSlug);
    // The artifact index is intentionally PER SEAT: it caches the names one workspace
    // registers, so a shared instance would answer another workspace's spellings. The
    // index a graph reads and the index a seat reads are therefore the same CLASS, not the
    // same object — see `Boot#phaseRun` for the node's own.
    const ledger = Boot.ledgerAt(env, charterSlug, new Artifacts());
    return {
      rounds: ledger.rounds("charter"),
      carrierPathOf: (record) => ledger.carrierPathOf("charter", "charter", record),
      readText: (target) => {
        const read = workspace.readText(target);
        return read.kind === "text" ? read.value : null;
      },
      // The seat's own inventory scope: the `charter` line and nothing else — the
      // program's workspace records no other line this tree reads.
      observedArtifacts: () => ledger.observedArtifacts(["charter"]),
    };
  }

  /** The document world of one invocation — the scan every judgment reads through. */
  static worldOf(env: Env, readRepo: (rel: string) => string | null): DocWorld {
    return new DocWorld({
      docs: {
        charters: env.paths.docs.at("charters"),
        specs: env.paths.docs.at("specs"),
        plans: env.paths.docs.at("plans"),
      },
      listing: env.paths.listing,
      readText: (rel) => readRepo(rel),
    });
  }

  /** The station rows' wording — the word table's cells handed over as values, so the reads
   *  hear no render implementation. */
  static wordingOf(clock: Env["process"]["clock"], translate: Translate): StationWording {
    const words = new Words({ clock, translate });
    const refusal = words.refusalWords();
    return {
      join: refusal.join,
      noHost: refusal.noHost,
      skillRef: refusal.skillRef,
      dispatchInput: refusal.dispatchInput,
      artifact: refusal.artifact,
      planFreezeClause: (blocks) => words.planFreezeClause(blocks),
      identityWords: (round) => words.identityWords(round),
    };
  }

  /** The workspace names the engine writes that are NOT round artifacts — the ledger's own
   *  document, the tree-level records, the base artifact, the log directory, and the WAVE
   *  brief family already on disk (a brief is the dispatch's read input, not a carrier).
   *  Only a wave dispatch lands a brief (`TargetFaces#advancesBatch`), so only the wave
   *  spine's briefs are reserved: a leftover `<document line>-brief.md` from an older engine
   *  is no name this tree writes, and it stays an observation the orphan face reports. */
  static reservedNames(env: Env, workspaceRel: RepoPath): readonly string[] {
    const existing = env.paths.listing.files(workspaceRel);
    return [
      Ledger.FILE,
      Refusal.FILE,
      InFlight.FILE,
      BASE_NAME,
      Workspace.LOGS_SEGMENT,
      ...existing.filter(Boot.isWaveBrief),
    ];
  }

  /** Whether one workspace name is a WAVE dispatch brief — the engine's own brief family
   *  (`BriefRenderer#name` over a wave frame's line key, whose word is the wave spine). A
   *  document line dispatches no brief, so any other `-brief.md` is a name this engine never
   *  writes, whatever wrote it. */
  static isWaveBrief(name: string): boolean {
    if (!name.endsWith(BRIEF_SUFFIX)) return false;
    const word = name.slice(0, -BRIEF_SUFFIX.length);
    return RoundIdentity.splitLineWord(word).kind === "wave";
  }

  /** The requested wave's task-only brief projection — the digest a wave review binds today.
   *  The wave line's plan is the phase's own plan document, read through the same read face
   *  the dispatch reads. */
  static projectionOf(reads: GraphReads, env: Env, slug: string, waveKey: string): string | null {
    const plan = Boot.planOfSlug(reads, env, slug);
    if (plan === null) return null;
    const blocks = Boot.blocksOf(plan);
    if (blocks === null) return null;
    const tasks = waveKey
      .split(",")
      .map((part) => Number(part.trim()))
      .filter((task) => Number.isInteger(task));
    try {
      return new BriefRenderer().taskBody(plan, blocks, tasks);
    } catch {
      return null;
    }
  }

  /** One phase slug's plan text, or null when the index holds no plan for it. */
  static planOfSlug(reads: GraphReads, env: Env, slug: string): string | null {
    void env;
    for (const rel of Boot.indexedRels(reads.index, slug)) {
      if (Boot.docTypeOf(reads.readRepo(rel)) !== "plan") continue;
      return reads.readRepo(rel);
    }
    return null;
  }

  /** Every indexed coordinate one slug declares. */
  static indexedRels(index: SlugIndex, slug: string): readonly RepoPath[] {
    const entry = index.lookup(slug);
    if (entry.kind === "unique") return [entry.rel];
    return entry.kind === "invalid" ? entry.rels : [];
  }

  /** The base artifact's read/write resolution over one argv `--plan`. */
  static baseOf(env: Env, reads: GraphReads, planArg: string): BaseResolution {
    const rel = env.paths.root.callerPath(planArg);
    const verdict = Boot.verdictOf(reads.index, reads.readRepo, rel, reads.readRepo(rel));
    if (verdict.kind !== "ok") {
      return {
        kind: "refused",
        outcome: { kind: "usage", reason: { kind: "read-failure", target: String(rel) } },
      };
    }
    return {
      kind: "resolved",
      target: { artifact: env.workspace.at(verdict.slug).baseOf(), plan: rel },
    };
  }

  /** The board's entry-document type — the document's OWN declared `doc-type:`, never the
   *  flag's spelling. A document declaring none reads as the plan face (the board's widest
   *  reading). */
  static boardTypeOf(reads: GraphReads, parsed: ParsedCommand): DocType {
    const named = parsed.args.spec ?? parsed.args.plan;
    if (named === undefined) return "plan";
    return Boot.docTypeOf(reads.readRepo(named as RepoPath)) ?? "plan";
  }

  /** Every phase a charter groups — the identity documents whose declared `program:` names
   *  the charter slug, in program order (`-p<major>[.<minor>]` numerically, then rel order),
   *  each with its OWN board read and the two identity cells the charter's pairing key reads.
   *  A document that declares no `program:` belongs to no charter, so it contributes no phase
   *  row. */
  static async phaseBoards(
    env: Env,
    reads: GraphReads,
    charterSlug: string,
    translate: Translate,
  ): Promise<readonly BoardPhaseEntry[]> {
    const phases: {
      readonly slug: string;
      readonly rel: RepoPath;
      readonly ordinal: readonly number[] | null;
    }[] = [];
    for (const slug of reads.index.slugs()) {
      for (const rel of Boot.indexedRels(reads.index, slug)) {
        const head = Boot.headOf(reads.readRepo(rel) ?? "");
        if (head === null || head.program !== charterSlug) continue;
        const declared = head.docType;
        if (declared === "plan" || declared === null) continue;
        phases.push({ slug, rel, ordinal: Boot.phaseOrdinalOf(slug) });
      }
    }
    const boards: BoardPhaseEntry[] = [];
    for (const phase of phases.sort(Boot.phaseCompare)) {
      const own = Boot.phaseRun({ env, reads, slug: phase.slug, translate });
      const board = await own.run.boardOf({
        command: "board",
        type: (Boot.docTypeOf(reads.readRepo(phase.rel)) ?? "phase-spec") as DocType,
        spec: String(phase.rel),
      });
      boards.push({
        slug: phase.slug,
        rel: phase.rel,
        ordinal: phase.ordinal,
        board,
      });
    }
    return boards;
  }

  /** One charter's registration read — the `## Phase inventory` rows with each cell resolved
   *  to its readings and file names, plus the two facts that qualify EVERY absence reading:
   *  whether the table read at all, and whether the document index discarded nothing.
   *
   *  The index facts come from the SAME world the judging face builds its index over
   *  (`DocumentIndex(world.documents(), world.complete())`), so a bare name's hit set here
   *  and a closure cell's hit count there can never disagree. The set, not a count: the
   *  `missing` reading compares the hit's own coordinate with the row's paired document. */
  static charterReadsOf(reads: GraphReads, charterSlug: string): BoardCharterReads {
    const found = reads.index.lookup(charterSlug);
    const text = found.kind === "unique" ? reads.readRepo(found.rel) : null;
    const table = Boot.registrationOf(text);
    return {
      rows: table.rows,
      readable: table.readable,
      complete: reads.world.complete(),
      hitsOf: (name) =>
        reads.world
          .documents()
          .flatMap((entry) =>
            path.posix.basename(entry.rel) === name
              ? [{ rel: entry.rel, ordinal: Boot.phaseOrdinalOf(entry.slug) }]
              : [],
          ),
    };
  }

  /** One charter's `## Phase inventory` table, read through the registry's own charter parser —
   *  the tree holds no second table grammar. `readable` is the SAME gate `CharterParser`
   *  applies to its rows (a table with no `phase` column answers none); the difference between
   *  "no row registered" and "the table did not read" is the whole reason this read exists. */
  static registrationOf(text: string | null): {
    readonly rows: readonly BoardCharterRow[];
    readonly readable: boolean;
  } {
    if (text === null) return { rows: [], readable: false };
    let body: string;
    let head: FrontMatter | null;
    try {
      const split = frontmatterOf(text);
      body = split.body;
      head = split.head;
    } catch {
      return { rows: [], readable: false };
    }
    const parsed = docTypeParsers.charter.parse(MarkdownTree.parse(body), head) as CharterParsed;
    const header = parsed.tables["Phase inventory"].headerRow;
    const readable = (header ?? []).some((cell) => cell.trim().toLowerCase() === "phase");
    if (!readable) return { rows: [], readable: false };
    return { rows: parsed.chain.phases.map(Boot.registrationRowOf), readable: true };
  }

  /** One registration row, with each document cell resolved to its readings and names. The
   *  `#` cell's ordinal is read by the SAME derivation a phase slug's is (`phaseOrdinalOf`) —
   *  one number has two spellings and one derivation, so a spelling that derivation learns is
   *  never missed by the pairing it feeds. */
  static registrationRowOf(phase: ChainPhase): BoardCharterRow {
    return {
      id: phase.id.trim(),
      ordinal: Boot.phaseOrdinalOf(phase.id),
      design: Boot.cellReadsOf(phase.designCell),
      plan: Boot.cellReadsOf(phase.planCell),
    };
  }

  /** One registration cell's four forms, read here ONCE (the row's two columns are the same
   *  grammar): a `✔ Done（<name> · <date>）` registration is `done`, a `✔ Done（hotfix …）`
   *  marker is `done` with no name (its file slot is a delivery identifier, not a document), a
   *  `[Pending]` step is `pending`, an empty cell is `unread`, and a cell matching none of the
   *  three forms cannot be read as any of them either. A cell naming several documents yields
   *  one reading per name, in the cell's own order — a one-to-many cell never loses its
   *  second item. WHICH tokens are names is not this reader's question: `ClosedDocument` holds
   *  the form, so the closure reading of the same cells can never disagree about it. */
  static cellReadsOf(cell: string): BoardCharterCell {
    const trimmed = cell.trim();
    if (trimmed === "") return { readings: ["unread"], files: [] };
    if (trimmed.startsWith("[Pending]")) return { readings: ["pending"], files: [] };
    if (!ClosedDocument.isDone(trimmed)) return { readings: ["unread"], files: [] };
    const files = ClosedDocument.filesOf(trimmed);
    if (files.length === 0) return { readings: ["done"], files: [] };
    return { readings: files.map(() => "done" as const), files };
  }

  /** The phase ordinal a phase identity carries — ONE reader for the two forms the pairing key
   *  meets on: a slug's `-p<n>` tail (the optional `-design` suffix the phase slugs carry) and
   *  a registration `#` cell (`P53`). Two spellings of one number, one derivation. */
  static phaseOrdinalOf(identity: string): readonly number[] | null {
    const slug = /-p(\d+(?:\.\d+)*)(?:-design)?$/.exec(identity);
    if (slug !== null) return slug[1].split(".").map(Number);
    const id = /^P(\d+(?:\.\d+)*)$/.exec(identity.trim());
    return id === null ? null : id[1].split(".").map(Number);
  }

  /** Program order: numbered slugs numerically, then the unnumbered, rel as the tie-break. */
  static phaseCompare(
    left: { readonly rel: RepoPath; readonly ordinal: readonly number[] | null },
    right: { readonly rel: RepoPath; readonly ordinal: readonly number[] | null },
  ): number {
    if (left.ordinal !== null && right.ordinal !== null) {
      const width = Math.max(left.ordinal.length, right.ordinal.length);
      for (let index = 0; index < width; index += 1) {
        const delta = (left.ordinal[index] ?? 0) - (right.ordinal[index] ?? 0);
        if (delta !== 0) return delta;
      }
    } else if (left.ordinal !== null) {
      return -1;
    } else if (right.ordinal !== null) {
      return 1;
    }
    return left.rel < right.rel ? -1 : left.rel > right.rel ? 1 : 0;
  }

  /** Whether one repo-relative target is present on disk — derived from the ONE listing read. */
  static existsOf(env: Env, target: RepoPath): boolean {
    const segments = target.split("/");
    const name = segments.pop() ?? "";
    if (name.length === 0) return false;
    return env.paths.listing.names(segments.join("/") as RepoPath).includes(name);
  }

  /** The plan read of one coordinate — the declared read failure on an unreadable target. */
  static planTextOf(readRepo: (rel: string) => string | null, rel: RepoPath): PlanText {
    const text = readRepo(rel);
    if (text === null) return { kind: "read-failure", target: rel };
    return { kind: "text", target: rel, value: text };
  }

  /** One document's declared identity facts, or null when it cannot be read. */
  static docFactsOf(readRepo: (rel: string) => string | null, rel: RepoPath): DocFacts | null {
    const text = readRepo(rel);
    if (text === null) return null;
    const head = Boot.headOf(text);
    if (head === null) return null;
    const declared = declaredTypeOf(text);
    return {
      slug: head.slug,
      docType: declared.kind === "declared" ? declared.type : null,
      program: head.program,
      // The version is DERIVED, never stored twice: the register's newest row (numeric order)
      // is the document's version, and the head key answers only when the register declares
      // no version at all — the bookkeeping face cannot hold a second authority over the
      // same bytes.
      version: Lineage.of(text).versionOf(head.version),
      // The declared status is a head value, not a typed getter: the charter's own
      // `status:` is an arbitrary scalar, and the board prints it verbatim.
      status: head.value("status"),
      title: head.title,
    };
  }

  /** The pipeline's doc-class discrimination of one render target — the doc shapes read their
   *  DECLARED type, the node shapes key by their own word. */
  static docClassOf(reads: GraphReads, target: RouteTarget): DocClassVerdict {
    if (target.type === "plan") return "plan";
    if (target.type === "wave") return "wave";
    if (target.type === "branch") return "branch";
    const declared = Boot.docTypeOf(reads.readRepo(target.id as RepoPath));
    return declared ?? "blocked";
  }

  /** One document's declared type, narrowed to the declared vocabulary — the entry's closed
   *  answer projected to the `DocType | null` shape its callers keep. */
  static docTypeOf(text: string | null): DocType | null {
    if (text === null) return null;
    const declared = declaredTypeOf(text);
    return declared.kind === "declared" ? declared.type : null;
  }

  /** One document's declared slug, or null when the head declares none. */
  static declaredSlug(text: string): string | null {
    return Boot.headOf(text)?.slug ?? null;
  }

  /** One document's typed head; null when the head cannot be parsed (a broken head declares no
   *  identity — the refusal's own case, never a crash). */
  static headOf(text: string): FrontMatter | null {
    try {
      return frontmatterOf(text).head;
    } catch {
      return null;
    }
  }

  /** The task blocks of one plan text, or null when the grammar breaks — a projection onto the
   *  document slice's own nullable extraction, which is the ONE implementation of that read. */
  static blocksOf(text: string): TaskBlocks | null {
    return TaskGraph.blocksOrNull(text);
  }

  /** The base artifact's branch name of one workspace, "" when absent. */
  static baseBranchOf(workspace: Workspace): string {
    const read = workspace.readJson(BASE_NAME);
    if (read.kind !== "ok") return "";
    const base = (read.value as { base?: unknown } | null)?.base;
    return typeof base === "string" ? base : "";
  }

  /** The uniqueness ROLE of one declared document type: the four identity shapes share one
   *  role, the plan alone forms the other (a phase's registration is one of each). */
  static roleOf(declared: string | null): "identity" | "plan" {
    return declared === "plan" ? "plan" : "identity";
  }

  /** The workspace key of one argv target document, or the refusal that names the fact. */
  static workspaceKeyOf(
    env: Env,
    index: SlugIndex,
    readRepo: (rel: string) => string | null,
    target: { readonly value: string },
  ):
    | string
    | {
        readonly kind: "missing" | "illegal" | "duplicated" | "unreadable";
        readonly slug: string;
        readonly target: string;
      } {
    const rel = env.paths.root.callerPath(target.value);
    const verdict = Boot.verdictOf(index, readRepo, rel, readRepo(rel));
    return verdict.kind === "ok"
      ? verdict.slug
      : { kind: verdict.kind, slug: verdict.slug, target: verdict.target };
  }

  /** The four-way identity judgment of one target document: a declared slug, inside the
   *  grammar, indexed, and unique. */
  static verdictOf(
    index: SlugIndex,
    readRepo: (rel: string) => string | null,
    rel: RepoPath,
    text: string | null,
  ): SlugVerdict {
    if (text === null) return { kind: "unreadable", slug: "", target: String(rel) };
    const head = Boot.headOf(text);
    const slug = head?.slug ?? null;
    if (slug === null) return { kind: "missing", slug: "", target: String(rel) };
    if (!isLegalSlug(slug)) return { kind: "illegal", slug, target: String(rel) };
    const entry = index.lookup(slug);
    if (entry.kind === "absent") return { kind: "missing", slug: "", target: String(rel) };
    // Uniqueness is judged per ROLE, never over the whole document set: one identity document
    // and one plan may share a slug (that IS a phase's registration), while a second identity
    // document or a second plan makes the slug ambiguous.
    const role = Boot.roleOf(head?.docType ?? null);
    const sameRole = Boot.indexedRels(index, slug).filter(
      (candidate) => Boot.roleOf(Boot.headOf(readRepo(candidate) ?? "")?.docType ?? null) === role,
    );
    return sameRole.length > 1
      ? { kind: "duplicated", slug, target: String(rel) }
      : { kind: "ok", slug };
  }

  /** The invocation's target document — the `--spec` value when one is named (the document
   *  face's own key source), else the `--plan` value. Null when the argv names neither. */
  static targetOf(
    argv: readonly string[],
  ): { readonly flag: string; readonly value: string } | null {
    const found = new Map<string, string>();
    for (let at = 0; at < argv.length; at += 1) {
      const word = argv[at];
      if (word === undefined || !TARGET_FLAGS.includes(word)) continue;
      const value = argv[at + 1];
      if (value !== undefined && !value.startsWith("-") && !found.has(word)) found.set(word, value);
    }
    for (const flag of ["--spec", "--plan"]) {
      const value = found.get(flag);
      if (value !== undefined) return { flag, value };
    }
    return null;
  }

  /** The `--harness` value an argv names, read before `Env` is constructed because the
   *  process host answer is memoised at construction: `--harness <value>` and
   *  `--harness=<value>` both count, the last occurrence wins, and only a value in
   *  `HOST_IDS` becomes a pin — an unknown value is left to the parse-time enum refusal. */
  static #harnessPinOf(argv: readonly string[]): HostId | undefined {
    const flag = ARGV_CHANNEL.harness.flag;
    let value: string | undefined;
    for (let at = 0; at < argv.length; at += 1) {
      const word = argv[at];
      if (word === undefined || word === ARGV_SEPARATOR) break;
      if (word === flag) {
        const next = argv[at + 1];
        if (next !== undefined) {
          value = next;
          at += 1;
        }
      } else if (word.startsWith(`${flag}=`)) {
        value = word.slice(flag.length + 1);
      }
    }
    return value !== undefined && isHostId(value) ? value : undefined;
  }

  /** Whether one invocation reads the phase graph — derived from the declaration: any node
   *  along the invocation's node path marked `needsRun` (the work members, `inspect board`
   *  and `base` with its leaves). `schema` and `init` carry no such mark. */
  static needsRun(argv: readonly string[]): boolean {
    return Boot.#nodeChainOf(argv).some((node) => (node as CliCommandSpec).needsRun === true);
  }

  /** The declared node chain an argv's command words name, longest match first. Program-scope
   *  flags are accepted at any position, so a legal argv may put one between command words;
   *  each declared program row (and a value it would carry, whether as the next word or after
   *  `=`) is skipped wherever it appears while the node match walks argv. */
  static #nodeChainOf(argv: readonly string[]): readonly (CliCommandSpec | CliLeafSpec)[] {
    const chain: (CliCommandSpec | CliLeafSpec)[] = [];
    let level: readonly (CliCommandSpec | CliLeafSpec)[] = CLI_COMMANDS;
    let at = 0;
    while (at < argv.length) {
      const word = argv[at];
      if (word === undefined || word === ARGV_SEPARATOR) break;
      const row = Object.values(ARGV_CHANNEL).find(
        (candidate) =>
          candidate.scope === "program" &&
          (candidate.flag === word ||
            candidate.alias === word ||
            word.startsWith(`${candidate.flag}=`)),
      );
      if (row !== undefined) {
        const inline = word.startsWith(`${row.flag}=`);
        at += inline || row.type === "bool" ? 1 : 2;
        continue;
      }
      const spec = level.find((candidate) => candidate.name === word);
      if (spec === undefined) break;
      chain.push(spec);
      const command = spec as CliCommandSpec;
      level = [...(command.members ?? []), ...(command.leaves ?? [])];
      if (level.length === 0) break;
      at += 1;
    }
    return chain;
  }

  /** The retired-first-word redirect line, or null when the first word is not retired. Only
   *  the first word is judged: flag values, positionals and operands after `--` never
   *  trigger a redirect. */
  static #retiredRedirectOf(first: string | undefined, translate: Translate): string | null {
    if (first === undefined) return null;
    if (!Object.hasOwn(RETIRED_SPELLINGS, first)) return null;
    const movedTo = RETIRED_SPELLINGS[first];
    if (movedTo === undefined) return null;
    return translate("cli.error.commandMoved", { old: first, new: movedTo });
  }
}

/** The brief's name suffix — the `-brief.md` family the reserved set excludes from the orphan
 *  judgment (a brief is the dispatch's read input, never a carrier). */
const BRIEF_SUFFIX = "-brief.md";

/** The CLI entry — argv in, exit code out. `seams` substitutes the boundary faces only: the
 *  four slices are still constructed in one place. */
export const main = async (argv: readonly string[], seams: BootSeams = {}): Promise<number> =>
  Boot.main(argv, seams);

/** Whether this module IS the process entry (a suite importing `main` never boots). */
const isEntry = isThisProcess(import.meta.url);

/** The boot — one call per process, its failures mapped to the engine's one exit-1 face. */
if (isEntry) {
  try {
    process.exit(await main(process.argv.slice(2)));
  } catch (raw) {
    process.stderr.write(`cdd: ${raw instanceof Error ? raw.message : String(raw)}\n`);
    process.exit(1);
  }
}
