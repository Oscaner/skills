// packages/cdd-engine/src/surface/index.ts
// `surface/` — the consumer surface: the one word table and the renderers that connect it.
//
// INVARIANT (the slice's one sentence, from the phase spec): one fact, one word table, one
// rendering — every byte a consumer reads of a fact the engine states is declared once, and
// a renderer only connects the table.
//
// This entrance is the surface's ONE door. It exposes the declared words (the table, the
// guard-ban vocabulary), the render classes, and ONE entry per render
// step, so a command shell never reaches into the render folder: it hands a value in and
// prints what comes back.
//
// The render entries, by the value they take:
//   · `report` / `confirm` — the usage face: a declared misuse or failure value, or a
//     successful command's echoed path;
//   · `capsuleRows` — one round's capsule;
//   · `boardRows` — one tree's board (node or program, with the two display switches);
//   · `previewPass` / `previewHeld` / `previewBlocked` — the dry-run face's three blocks;
//   · `briefName` / `briefBody` / `briefBytes` — the wave brief's three products;
//   · `initPreview` / `initProgress` / `initGreen` / `initFailure` — the bootstrap face's
//     four exits, each carrying its own stream;
//   · `checkedBlock` / `refusalBody` / `refusalDetails` / `lineRefusal` — the route face's
//     shared assemblies, so a shell prints one refusal with one spelling;
//   · `prompt` / `review` — the two dispatch prompt bands, so the dispatch face reads a
//     band through this door like every other consumer byte.
//
// The collaborators are constructed HERE and nowhere else — one word table, one route
// renderer, every renderer over them — so the capsule and the board cannot read two tables.
//
// Module-level exports are types, the derived row vocabulary, and the class — zero
// behaviour-carrying bare functions.

import { writeSync } from "node:fs";
import { type Command, CommanderError } from "commander";
import type { TaskBlocks } from "../docs/grammar/task-blocks.ts";
import { retiredDocTypeSpellingOf } from "../docs/identity/declared-type.ts";
import type { DeclaredTypeMiss, Documents, Finding, Translate } from "../docs/index.ts";
import { JudgingLine, skipReasonOf } from "../docs/index.ts";
import { Clock } from "../env/process/clock.ts";
import type { Provisioner } from "../env/provision/init.ts";
import type { LineRowRefusal } from "../run/advance/drift-station.ts";
import type { FrameFacts, FrameRequest } from "../run/advance/frame.ts";
import { Lifecycle } from "../run/advance/lifecycle.ts";
import type { NextHop } from "../run/advance/next.ts";
import { TargetFaces } from "../run/advance/target-faces.ts";
import type { WaveVerdict } from "../run/advance/wave.ts";
import type { InFlightState, TargetFact } from "../run/dispatch/inflight.ts";
import {
  type CheckedRow,
  type InFlightReading,
  PLAN_FREEZE_ROW,
  PRE_FLIGHT_GATE_NAMES,
  type PreFlightGateName,
  type PreFlightVerdict,
} from "../run/gate/preflight.ts";
import type {
  AdvanceOutcome,
  BoardOutcome,
  PreviewOutcome,
  PruneEntry,
  Run,
} from "../run/index.ts";
import type { DecisionLedger } from "../run/ledger/decisions.ts";
import { BaseCommand, type BaseResolution } from "./commands/base.ts";
import { BoardCommand, type TargetTypeRead } from "./commands/board.ts";
import { CheckCommand, type CheckValue } from "./commands/check.ts";
import {
  type DecisionBoardValue,
  DecisionCommand,
  type DecisionLandValue,
} from "./commands/decision.ts";
import {
  type ChecksDisplay,
  CLI_COMMANDS,
  type CliCommandSpec,
  type CliLeafName,
  type CliOutcome,
  type CommandReporter,
  GROUP_PATHS,
  type ParsedCommand,
  type TextStreams,
} from "./commands/declare.ts";
import { FixCommand } from "./commands/fix.ts";
import { ImplementCommand } from "./commands/implement.ts";
import { InitCommand } from "./commands/init.ts";
import { CommandTreeBuilder, ScopeGuard } from "./commands/projection.ts";
import { PruneCommand, type PruneRead } from "./commands/prune.ts";
import { ReviewCommand } from "./commands/review.ts";
import { type RelativePath, SchemaCommand } from "./commands/schema.ts";
import type { BoardDisplay, BoardValue } from "./render/board.ts";
import { BoardView, FOLDED_BOARD } from "./render/board.ts";
import { BriefRenderer } from "./render/brief.ts";
import type { CapsuleFacts } from "./render/capsule.ts";
import { Capsule } from "./render/capsule.ts";
import type { GraphTree } from "./render/graph.ts";
import { GraphView } from "./render/graph.ts";
import type { InitLine } from "./render/init.ts";
import { InitRenderer } from "./render/init.ts";
import type { PreviewPass, PreviewRefusal } from "./render/preview.ts";
import { Preview } from "./render/preview.ts";
import type { CheckedDisplay, RefusalVerdict } from "./render/route.ts";
import { RouteRenderer } from "./render/route.ts";
import {
  PromptBandsRenderer,
  type ReviewVariantRow,
  type WorkModeRowKey,
} from "./render/templates.ts";
import type { UsageInput, UsageReport } from "./render/usage.ts";
import { UsageFace } from "./render/usage.ts";
import { Messages } from "./words/messages.ts";
import { Words } from "./words/words.ts";

export {
  type TransportAnswer,
  VersionCheck,
  type VersionProbe,
  type VersionVerdict,
} from "./commands/version-check.ts";
export { VersionSource } from "./commands/version-source.ts";
export {
  type BoardDisplay,
  type BoardValue,
  BoardView,
  FOLDED_BOARD,
} from "./render/board.ts";
export { BriefRenderer } from "./render/brief.ts";
export { Capsule, type CapsuleFacts } from "./render/capsule.ts";
export { type GraphTree, GraphView } from "./render/graph.ts";
export { type InitFacts, type InitLine, InitRenderer } from "./render/init.ts";
export { Preview, type PreviewPass, type PreviewRefusal } from "./render/preview.ts";
export type { RefusalVerdict } from "./render/route.ts";
export { type RouteChannelRow, type RouteChannels, RouteRenderer } from "./render/route.ts";
export {
  type BandRow,
  type PromptBands,
  PromptBandsRenderer,
  REVIEW_VARIANTS,
  type ReviewVariantRow,
  TEMPLATE_PROMPT,
  WORK_MODES,
  type WorkModeRowKey,
} from "./render/templates.ts";
export {
  FAILURE_REASONS,
  type FailureValue,
  USAGE_BYTES,
  type UsageByteRow,
  type UsageContext,
  UsageFace,
  type UsageInput,
  type UsageReport,
} from "./render/usage.ts";
export {
  type ArtifactReportWords,
  type ArtifactWords,
  type BoardFactOrphanWords,
  type BoardFactRowWords,
  type BoardFactWords,
  type BoardWords,
  type CapsuleKey,
  type CapsuleSlot,
  type CapsuleWords,
  type CheckedWords,
  FIX_DISPOSITIONS_SUMMARY,
  GUARD_BAN_WORDS,
  type GuardBanWord,
  type GuardFamily,
  type InFlightWords,
  type ProgressWords,
  type RefusalWords,
  type RouteWordKind,
  type StationKind,
  type TargetGoneWords,
  WORDS,
  Words,
} from "./words/words.ts";

/** The surface's construction facts — the injected clock the in-flight rows are computed
 *  through, the detected harness host both a routed skill reference and `init`'s fallback
 *  read, and the usage line face the command tree owns. */
export interface CliOptions {
  /** The clock a pinned run injects. */
  readonly clock?: Clock;
  /** The translation port the word table resolves every human-facing sentence through. */
  readonly translate?: Translate;
  /** The detected harness answer: the route face renders skill references for it and `init`
   *  adopts it as its fallback when `--harness` is absent (`""` = no harness). */
  readonly host?: string;
  /** Whether `init` may open its interactive harness menu — stdin and stdout both TTY by
   *  default. */
  readonly interactive?: boolean;
  /** The usage line face — the ONE derivation of a command node's first help line. The
   *  command tree injects it; an unwired surface answers the empty line, which the usage face
   *  renders as no line at all rather than a fabricated one. */
  readonly usageLine?: (commandPath: string) => string;
  /** The two writers every byte goes through — one pair, so the `init` face's progress rows
   *  and its first-failure report cannot be handed two different stdout spellings. */
  readonly io?: TextStreams;
  /** The round layer's ONE entrance — the work commands and the board read through it. */
  readonly run?: Run;
  /** The document slice's ONE entrance — the schema faces and the `check` gate. */
  readonly documents?: Documents;
  /** The base artifact's resolver: a plan path argument to a workspace artifact. Absent
   *  leaves the `plan base` leaves refusing with their own named error instead of guessing a
   *  workspace. */
  readonly base?: (planArg: string) => BaseResolution;
  /** The board's entry-document type read — the board's one non-argv cell. */
  readonly boardType?: TargetTypeRead;
  /** The one relativize landing the schema target takes. */
  readonly relative?: RelativePath;
  /** The harness provisioner the `init` face drives. */
  readonly provisioner?: Provisioner;
  /** The read-only prune scan the `prune` face drives. */
  readonly prune?: PruneRead;
  /** The decisions ledger the `decision land` face writes and the check face reads. */
  readonly decisionLedger?: DecisionLedger;
}

/**
 * Cli — the consumer surface's one door. Invariant: every byte a consumer reads comes from
 * the ONE word table this door holds, so a second table is unreachable by construction.
 *
 * Class size: the 200-line cap is exceeded because this class IS the declared output face —
 * the command shells' single handover, the two prompt bands, and the per-command exit code all
 * land in one place, and the render classes it holds are the STATE those bytes are composed
 * from. Splitting the accessors out would leave each half holding a copy of the same wiring;
 * the shells are the split (each one is a class of its own), so the door stays one class and
 * the boundary it defends is stated here rather than re-litigated per wave.
 */
export class Cli {
  /** The word table this surface renders through. */
  readonly words: Words;
  /** The route face — the one `next:` / `reason:` / `checked:` / refusal assembly. */
  readonly route: RouteRenderer;
  /** The usage face — every misuse and declared-failure byte. */
  readonly usage: UsageFace;
  /** The board — the tree's two layouts. */
  readonly board: BoardView;
  /** The capsule — one round's slot order. */
  readonly capsule: Capsule;
  /** The dry-run face's three blocks. */
  readonly preview: Preview;
  /** The wave brief's three products. */
  readonly brief: BriefRenderer;
  /** The bootstrap face's four exits. */
  readonly init: InitRenderer;
  /** The wave board's three sections. */
  readonly graph: GraphView;
  /** The two prompt bands — one renderer over the declared rows. */
  readonly prompts: PromptBandsRenderer;

  /** The two writers every byte goes through. */
  readonly #io: TextStreams;
  /** The detected harness answer handed to the `init` shell. */
  readonly #host: string;
  /** Whether the `init` shell may open its harness menu. */
  readonly #interactive: boolean;
  /** The declaration's ONE projection — the parse tree and the usage line's home. */
  readonly #builder: CommandTreeBuilder;
  /** The pure commands' scope rejection. */
  readonly #scope = new ScopeGuard();
  /** The entries the shells call; a missing one turns its command into a named refusal. */
  readonly #entries: CommandEntries;
  /** The per-invocation exit code the thin shells capture — `commander` discards an
   *  action's return value, so the shell writes the run's code here. */
  #exitCode = 0;

  constructor(opts: CliOptions = {}) {
    const translate = opts.translate ?? Messages.english().translate;
    this.words = new Words({ clock: opts.clock ?? new Clock(), translate });
    this.route = new RouteRenderer(this.words, {
      ...(opts.host === undefined ? {} : { host: opts.host }),
    });
    // The projection first: the usage face's line is that tree's own first help line, so the
    // default derivations point at the tree this surface just assembled. The tree carries the
    // same translator the word face holds, so help and usage never speak two languages.
    this.#builder = new CommandTreeBuilder(translate);
    this.usage = new UsageFace({
      words: this.words,
      usageLine: opts.usageLine ?? ((commandPath) => this.#builder.usageLineOf(commandPath)),
    });
    this.capsule = new Capsule(this.words, this.route);
    this.board = new BoardView(this.words, this.route);
    this.preview = new Preview(this.words, this.route);
    this.brief = new BriefRenderer();
    this.init = new InitRenderer(this.words);
    this.graph = new GraphView(this.words);
    this.prompts = new PromptBandsRenderer();
    this.#io = opts.io ?? Cli.#processWriters();
    this.#host = opts.host ?? "";
    this.#interactive =
      opts.interactive ?? (process.stdin.isTTY === true && process.stdout.isTTY === true);
    this.#entries = {
      run: opts.run,
      documents: opts.documents,
      base: opts.base,
      boardType: opts.boardType,
      relative: opts.relative,
      provisioner: opts.provisioner,
      prune: opts.prune,
      decisionLedger: opts.decisionLedger,
    };
    Cli.#wireOutput(this.#builder.program, this.#io);
    this.#wireActions();
  }

  /** One work mode's dispatch prompt band. */
  prompt(mode: WorkModeRowKey): string {
    return this.prompts.prompt(mode);
  }

  /** One target type's review prompt band. */
  review(type: ReviewVariantRow["key"]): string {
    return this.prompts.review(type);
  }

  /** One misuse or declared failure's bytes, as a VALUE — the rendering half of the one
   *  output face, kept apart from `report` (which writes and answers an exit code) so a pin
   *  can assert bytes without a stream. */
  usageReport(value: UsageInput, commandPath = ""): UsageReport {
    return this.usage.report(value, commandPath);
  }

  /** One successful command's bytes — the echoed path and its newline. */
  confirm(echo: string): UsageReport {
    return this.usage.confirm(echo);
  }

  /** One round's capsule rows. */
  capsuleRows(facts: CapsuleFacts): readonly string[] {
    return this.capsule.emit(facts);
  }

  /** One tree's board rows. */
  boardRows(value: BoardValue, display: BoardDisplay = FOLDED_BOARD): readonly string[] {
    return this.board.render(value, display);
  }

  /** The dry-run pass block. */
  previewPass(pass: PreviewPass): readonly string[] {
    return this.preview.passBlock(pass);
  }

  /** The dry-run held block. `takeover` is the requesting command's flag: the checked tail
   *  prints the step a row offers only while the request carried no such step. `display` picks
   *  the checked tail's fold — `failed` (the default) or `all`. */
  previewHeld(
    commandPath: string,
    state: InFlightState,
    checked: readonly CheckedRow[],
    takeover = false,
    display: CheckedDisplay = "failed",
  ): readonly string[] {
    return this.preview.heldBlock(commandPath, state, checked, takeover, display);
  }

  /** The dry-run blocked block. */
  previewBlocked(
    commandPath: string,
    refusal: PreviewRefusal,
    checked: readonly CheckedRow[],
    takeover = false,
    display: CheckedDisplay = "failed",
  ): readonly string[] {
    return this.preview.blockedBlock(commandPath, refusal, checked, takeover, display);
  }

  /** The `checked:` block — the row set the verdict carried, rendered for the request that
   *  produced it. `display` picks the fold — `failed` (the default) or `all`. */
  checkedBlock(
    checked: readonly CheckedRow[],
    takeover = false,
    display: CheckedDisplay = "failed",
  ): readonly string[] {
    return this.route.checkedBlock(checked, takeover, display);
  }

  /** One refusal's body line. */
  refusalBody(verdict: RefusalVerdict, holder?: string | null): string {
    return this.route.refusalBody(verdict, holder);
  }

  /** One refusal's detail rows. */
  refusalDetails(verdict: RefusalVerdict, tree: GraphTree | null = null): readonly string[] {
    return this.route.refusalDetails(verdict, tree);
  }

  /** The task face's refusal line. */
  lineRefusal(
    verb: string,
    phase: string,
    verdict: Parameters<RouteRenderer["lineRefusalText"]>[2],
    hop: NextHop | null = null,
  ): string {
    return this.route.lineRefusalText(verb, phase, verdict, hop);
  }

  /** The brief's workspace-relative name. */
  briefName(frame: FrameFacts): string {
    return this.brief.name(frame);
  }

  /** The brief's task-only projection — the digest a wave line binds. */
  briefBody(text: string, blocks: TaskBlocks, tasks: readonly number[]): string {
    return this.brief.taskBody(text, blocks, tasks);
  }

  /** The brief's landed bytes — the projection plus the plan's constraints and the notes. */
  briefBytes(
    text: string,
    blocks: TaskBlocks,
    tasks: readonly number[],
    notes: readonly string[] = [],
  ): string {
    return this.brief.render(text, blocks, tasks, notes);
  }

  // -------------------------------------------------------------------------
  // the command face — parse, dispatch to one shell, write through one pair
  // -------------------------------------------------------------------------

  /** The declaration's ONE projection, as the parse tree a process wrapper hands its argv. */
  get program(): Command {
    return this.#builder.program;
  }

  /** One command node's first help line — the usage byte's ONE derivation. */
  usageLineOf(commandPath: string): string {
    return this.#builder.usageLineOf(commandPath);
  }

  /** `run(argv)` — the command face: parse through the projection, dispatch the parsed
   *  command to its ONE shell, return that shell's exit code. A parse rejection is
   *  normalized into the declared exit-code table (0 help · 2 usage · 1 failure). */
  async run(argv: readonly string[]): Promise<number> {
    try {
      this.#exitCode = 0;
      await this.#builder.program.parseAsync([...argv], { from: "user" });
      return this.#exitCode;
    } catch (raw) {
      return this.#normalizeExit(raw);
    }
  }

  /** The ONE output face — a declared answer becomes bytes on its own stream and an exit
   *  code. Every shell hands its entry's return value here unchanged, so no shell picks a
   *  stream and none spells a byte. */
  /** The checked block's display from a work verb's raw `--checks` value — the ONE mapper
   *  behind every shell's display, so the flag renders identically on them all. */
  checksDisplayOf(checks: string | undefined): ChecksDisplay {
    return { checks: checks === "all" ? "all" : "failed" };
  }

  report(outcome: CliOutcome, commandPath: string): number {
    switch (outcome.kind) {
      case "advance-entry":
        return this.#reportAdvance(
          outcome.value,
          outcome.request,
          outcome.display.checks,
          commandPath,
        );
      case "preview-entry":
        return this.#reportPreview(
          outcome.value,
          outcome.request,
          outcome.display.checks,
          commandPath,
        );
      case "board-entry":
        return this.#reportBoard(outcome.value, outcome.display, commandPath);
      case "base-read":
        return outcome.value.kind === "artifact"
          ? this.#write("stdout", `${JSON.stringify(outcome.value.value, null, 2)}\n`)
          : this.#reportUsage(outcome.value, commandPath);
      case "base-write":
        return outcome.value.kind === "written"
          ? this.#write("stdout", `${outcome.value.target}\n`)
          : this.#reportUsage(
              { kind: "base-conflict", existing: outcome.value.existing.base },
              commandPath,
            );
      case "projection":
        return outcome.value.kind === "projection"
          ? this.#write("stdout", outcome.value.text)
          : this.#reportUsage(outcome.value, commandPath);
      case "skeleton":
        if (outcome.value.kind === "written") {
          return this.#write("stdout", `${outcome.value.target}\n`);
        }
        return this.#reportUsage(outcome.value, commandPath);
      case "init":
        this.progress(outcome.lines);
        return outcome.exitCode;
      case "check":
        return this.#reportCheck(outcome.value);
      case "prune":
        return this.#reportPrune(outcome.value);
      case "decision-land":
        return this.#reportDecisionLand(outcome.value);
      case "decision-board":
        return this.#reportDecisionBoard(outcome.value);
      default:
        return this.#reportUsage(outcome, commandPath);
    }
  }

  /** Lines a long-running step produced before its next action — the `init` progress row,
   *  which must land ahead of the spawn it announces. Each line carries its own stream, so
   *  this routes through the same pair `report` writes through. */
  progress(lines: readonly InitLine[]): void {
    for (const line of lines) {
      this.#io[line.stream](line.text.endsWith("\n") ? line.text : `${line.text}\n`);
    }
  }

  /**
   * One `check` invocation — the definition domain's refusals first (the command's OWN lines,
   * never a row of the closed usage table), then the severity groups, the yield rows, the plan
   * face's graph issues and the conclusion.
   *
   * A group prints its title only where it carries a row: a heading over nothing reads as a
   * finding. A yield prints one row per exempted or layer-less rule, so a skipped judgment is
   * never read as a pass. Every finding row is `JudgingLine.of`, the ONE author the gate's
   * refusal `details` also print through, so the two byte strings are equal by construction
   * rather than by a second spelling.
   */
  #reportCheck(value: CheckValue): number {
    // The definition domain's three refusals are USAGE bytes — the same stream every other
    // command's misuse lands on, so a `check` with no target and an undeclared option answer
    // one stream.
    if (value.kind === "usage") {
      return this.#writeLines("stderr", [this.words.checkUsage("missingTarget")], 2);
    }
    if (value.kind === "read-failure") {
      return this.#writeLines(
        "stderr",
        [this.words.checkUsage("unreadableTarget", String(value.target))],
        2,
      );
    }
    if (value.kind === "declared-type-miss") {
      return this.#writeLines(
        "stderr",
        [Cli.#checkTypeMissLine(value.reason, this.words, value.raw)],
        2,
      );
    }
    const blocking = value.findings.filter((finding) => finding.severity === "block");
    const warnings = value.findings.filter((finding) => finding.severity !== "block");
    const lines: string[] = [...value.graphIssues];
    lines.push(...Cli.#checkGroupLines("block", blocking, this.words));
    lines.push(...Cli.#checkGroupLines("warn", warnings, this.words));
    lines.push(...this.#checkYieldLines(value));
    lines.push(...value.readings);
    // A plan's graph issues refuse the document exactly as a blocking finding does: the
    // pre-dispatch `graph` row runs ahead of `doc-contract`, so an exit 0 here would read as
    // a pass the very next dispatch refuses.
    const failed = blocking.length > 0 || value.graphIssues.length > 0;
    lines.push(this.words.checkConclusion(failed ? "fail" : "pass", value.docKey));
    return this.#writeLines("stdout", lines, failed ? 1 : 0);
  }

  /** One severity group — its title and one row per finding, or nothing at all when the group
   *  carries none. */
  static #checkGroupLines(
    kind: "block" | "warn",
    findings: readonly Finding[],
    words: Words,
  ): readonly string[] {
    if (findings.length === 0) return [];
    return [words.checkGroup(kind), ...findings.map((finding) => JudgingLine.of(finding))];
  }

  /** The rows that did NOT judge — the document slice's ONE yield judgment over every doc-scope
   *  rule row, so a yielded row is stated rather than read as a green one (and the gate's
   *  `checked:` face reaches the same answer from the same facts). */
  #checkYieldLines(value: Extract<CheckValue, { kind: "judged" }>): readonly string[] {
    const lines: string[] = [];
    for (const row of this.#need("documents").ruleRows()) {
      if (row.scope !== "doc") continue;
      const reason = skipReasonOf(row, {
        layersAvailable: value.layersAvailable,
      });
      if (reason === null) continue;
      lines.push(`${row.id}: ${this.words.checkedSkip(reason)}`);
    }
    return lines;
  }

  /** One `decision land` answer — the success rows on stdout, every refusal named on stderr. */
  #reportDecisionLand(value: DecisionLandValue): number {
    if (value.kind === "landed") {
      return this.#writeLines(
        "stdout",
        [this.words.decisionMessage("landed", { slug: value.slug, digest: value.digest })],
        0,
      );
    }
    if (value.kind === "unchanged") {
      return this.#writeLines(
        "stdout",
        [this.words.decisionMessage("unchanged", { slug: value.slug, digest: value.digest })],
        0,
      );
    }
    if (value.kind === "conflict") {
      return this.#writeLines(
        "stderr",
        [
          this.words.decisionMessage("conflict", {
            slug: value.slug,
            recorded: value.recorded,
            current: value.current,
          }),
        ],
        1,
      );
    }
    if (value.reason === "doc-contract") {
      const lines = [
        this.words.decisionMessage("docContract", { target: value.target }),
        ...(value.findings ?? []).map((finding) => JudgingLine.of(finding)),
      ];
      return this.#writeLines("stderr", lines, 1);
    }
    const kind =
      value.reason === "unreadable"
        ? "unreadable"
        : value.reason === "not-decision"
          ? "notDecision"
          : value.reason === "ledger-unreadable"
            ? "ledgerUnreadable"
            : "writeFailure";
    return this.#writeLines(
      "stderr",
      [this.words.decisionMessage(kind, { target: value.target })],
      1,
    );
  }

  /** One decision's freeze face — the slug, the freeze findings the ledger comparison
   *  answered, the two independent readings and the supersedes / related relations. No rule
   *  row runs here, so a decision whose contract fails still prints its freeze state; an
   *  unreadable target answers the same usage line `check` does, and a head that does not
   *  parse, declares a doc-type other than `decision`, or declares no slug answers its own
   *  refusal — the face is keyed by that slug. */
  #reportDecisionBoard(value: DecisionBoardValue): number {
    if (value.kind === "unreadable") {
      return this.#writeLines(
        "stderr",
        [this.words.checkUsage("unreadableTarget", String(value.target))],
        2,
      );
    }
    if (value.kind === "unusable-head") {
      if (value.reason === "not-decision") {
        return this.#writeLines(
          "stderr",
          [this.words.decisionMessage("boardNotDecision", { target: String(value.target) })],
          2,
        );
      }
      const line =
        value.reason === "unparsable-front-matter"
          ? this.words.checkUsage("unparsableFrontMatter")
          : this.words.slugRefusal({ kind: "missing" });
      return this.#writeLines("stderr", [line], 2);
    }
    const lines: string[] = [`slug: ${value.slug}`];
    lines.push(...value.findings.map((finding) => JudgingLine.of(finding)));
    lines.push(...value.readings);
    if (value.supersedes.length > 0) lines.push(`supersedes: ${value.supersedes.join(", ")}`);
    if (value.related.length > 0) lines.push(`related: ${value.related.join(", ")}`);
    return this.#writeLines("stdout", lines, 0);
  }

  /** One prune scan — every entry printed as one JSON line of the uniform entry shape
   *  `{ id, class, status, basis, blocked? }`; `blocked` appears only on a blocked entry and
   *  carries exactly one word. */
  #reportPrune(entries: readonly PruneEntry[]): number {
    for (const entry of entries) {
      const row = {
        id: entry.id,
        class: entry.class,
        status: entry.status,
        basis: entry.basis,
        ...(entry.blocked === undefined ? {} : { blocked: entry.blocked }),
      };
      this.#io.stdout(`${JSON.stringify(row)}\n`);
    }
    return 0;
  }

  /** One declared-type refusal's line — each reason names the value or the key the head failed
   *  on, never a generic "no type". */
  static #checkTypeMissLine(reason: DeclaredTypeMiss, words: Words, raw?: string): string {
    if (reason === "unknown-value") {
      const retired = raw === undefined ? undefined : retiredDocTypeSpellingOf(raw);
      if (retired === null) return words.checkUsage("retiredDocTypeNoSuccessor", raw ?? "");
      return retired === undefined
        ? words.checkUsage("unknownDocType", raw ?? "")
        : words.checkUsage("retiredDocType", raw ?? "");
    }
    if (reason === "unparsable-front-matter") return words.checkUsage("unparsableFrontMatter");
    return words.checkUsage("absentDocType");
  }

  /** One misuse or declared failure, written — the usage face's report on its own stream. */
  #reportUsage(value: UsageInput, commandPath: string): number {
    const report = this.usage.report(value, commandPath);
    return this.#write(report.stream, report.text, report.exitCode);
  }

  /** One board read — the rows on stdout, or the declared usage value.
   *
   *  ONE face the old board carried is absent here, stated rather than left to be re-derived:
   *  a document line whose slug is missing, illegal or duplicated, or whose `doc-type:` is
   *  unset, prints as an ordinary row and this read answers 0. That identity judgment lives on
   *  the dispatch side (the doc-contract row a ROUND is refused on) and reaches no cell this
   *  face reads — the board's document value carries header cells only — so the marker and its
   *  exit 2 are a run-segment decision, not a render one. */
  #reportBoard(outcome: BoardOutcome, display: BoardDisplay, commandPath: string): number {
    if (outcome.kind !== "board") return this.#reportUsage(outcome, commandPath);
    for (const line of this.boardRows(outcome, display)) this.#io.stdout(`${line}\n`);
    return 0;
  }

  /**
   * One dispatch step's declared answer — its capsule on the standard stream and the
   * `checked:` rows on the diagnostic one, in the order a real dispatch reports them: the
   * status line with its summary, the target document's growth and its route rows, then the
   * rows that ran.
   *
   * The cells are the step's OWN (`AdvanceOutcome#face`), so this face spells no status word
   * and no route: the conclusion is the carrier's, the hop is the pipeline's, and the fix
   * round's summary is the word table's template filled with the counts the criterion judged.
   * The exit code follows the same value: `Lifecycle#failedOf` reads the round's ending, its
   * conclusion word and its plane, and a failed round exits 1 while a succeeded one exits 0.
   */
  #reportAdvance(
    outcome: AdvanceOutcome,
    request: FrameRequest,
    display: CheckedDisplay,
    commandPath: string,
  ): number {
    const takeover = request.cutover === true;
    if (outcome.kind === "dispatch") return this.#reportCapsule(outcome, takeover, display);
    if (outcome.kind === "held") {
      return this.#reportHeld(outcome.state, outcome.checked, takeover, display);
    }
    if (outcome.kind === "blocked") {
      return outcome.leg === "line"
        ? this.#reportBlocked(
            outcome.verdict,
            "line",
            request,
            outcome.checked,
            display,
            commandPath,
            outcome.tree,
            outcome.hop,
          )
        : this.#reportBlocked(
            outcome.verdict,
            "structure",
            request,
            outcome.checked,
            display,
            commandPath,
          );
    }
    return this.#reportUsage(outcome, commandPath);
  }

  /** One round's capsule — the step's own cells, the ONE summary composition and the rows it
   *  ran, then its exit code. `failed` is computed FIRST and short-circuits everything a
   *  succeeded round owns: its summary row and the two wiring invariants below. */
  #reportCapsule(
    outcome: Extract<AdvanceOutcome, { kind: "dispatch" }>,
    takeover: boolean,
    display: CheckedDisplay,
  ): number {
    const face = outcome.face;
    const failed = Lifecycle.failedOf(face);
    // The two wires a SUCCEEDED round's capsule cannot do without. The hop cell is
    // plane-independent — a succeeded round with no hop is an unwired read on either plane —
    // while the carrier cell is the JUDGE plane's alone: a work round's carrier coordinate is
    // derived from the round's own identity, so an empty one there is the declared absence of
    // a file the round never wrote, and printing it is the honest byte. The plane comes from
    // the booked record's `op` (already folded: `branch-review` books as `review`), never from
    // the status word — a word would have to be classified a second time to answer it.
    if (!failed) {
      if (face.hop === null || (outcome.result.round.op === "review" && face.handoff === "")) {
        throw new Error(CAPSULE_READS_ABSENT);
      }
    }
    // A failing round states its conclusion alone: the summary slot describes a round that
    // DID something, and no `op` overrides that — a work carrier that concluded and was then
    // cut short is still a failure here.
    const summary = failed ? undefined : this.#summaryOf(outcome.capsule);
    // The failure face's two cells, the record's growth, the round-state row's one fact and
    // the ending's own coordinate are MOVED here and derived nowhere: the stop word and the
    // ending sentence arrive as one value, the growth key's presence is the measurement, the
    // round-state cell's presence is the trigger, and the log path is the ending's address.
    // The capsule therefore reaches all four through `facts` alone.
    const rows = this.capsuleRows({
      status: face.status,
      handoff: face.handoff,
      ...(summary === undefined ? {} : { summary }),
      ...(face.crashRecord ? { crashRecord: true } : {}),
      ...(face.stop === undefined ? {} : { stop: face.stop }),
      ...(face.doc === undefined ? {} : { doc: face.doc }),
      ...(face.committedWithoutReport === true ? { committedWithoutReport: true } : {}),
      logPath: face.end.logPath,
      hop: face.hop,
    });
    this.#writeLines("stdout", rows, 0);
    this.#writeChecked(outcome.checked, takeover, display);
    return failed ? 1 : 0;
  }

  /** The capsule's summary row — the ONE cell the round's own facts fill, in the order the
   *  step states them: the composed note, else the fix round's two counts through the word
   *  table's own template. Absent when the round contributed neither. */
  #summaryOf(capsule: StepCapsule): string | undefined {
    if (capsule.summary !== undefined) return capsule.summary;
    const counts = capsule.dispositionCounts;
    if (counts === undefined) return undefined;
    return this.words.dispositionsSummary(counts.fixed, counts.rejected);
  }

  /** The in-flight gate's hold — the `CDD_BLOCKED` anchor, the holder's own report, then the
   *  rows that ran. */
  #reportHeld(
    state: InFlightState,
    checked: readonly CheckedRow[],
    takeover: boolean,
    display: CheckedDisplay,
  ): number {
    const message = this.#heldReport(state, takeover);
    // The hold IS the `in-flight` row's refusal, printed through the same channel shape the
    // structure leg uses: anchor, row, join, then the holder's own report.
    this.#io.stderr(
      `${this.words.station("blocked")} ${this.words.refusalRow("in-flight")}${this.words.refusalWords().join}${message}\n`,
    );
    this.#writeChecked(checked, takeover, display);
    return 1;
  }

  /** The dead holder's sentence — the fourth state's naked line when a target fact read out
   *  missing, else the stale word. ONE selector for both hold faces, so a state the tree reports
   *  twice (the occupancy's hold and the structure leg's) cannot print two sentences. */
  #deadHolderReport(pid: number, targetGone: readonly string[]): string {
    if (targetGone.length > 0) {
      return this.words.inFlightTargetGone(targetGone as readonly TargetFact[]);
    }
    return this.words.inFlightStale(pid);
  }

  /** The held sentence of one gate reading — the record's cells through the one filler, and the
   *  stale word when the record reads DEAD: the identity sentence names a holder, and a dead
   *  record has none. */
  #heldReportOf(holding: Extract<InFlightReading, { kind: "held" }>): string {
    if (!holding.alive) return this.#deadHolderReport(holding.pid, holding.targetGone);
    return this.words.inFlightHeld({
      pid: holding.pid,
      command: holding.command,
      startedAt: holding.startedAt,
      wave: holding.wave,
      cycle: holding.cycle,
      attempt: holding.attempt,
      slug: holding.slug,
    });
  }

  /** The held sentence of one occupancy — the holder's own report with the word table's
   *  slots filled, the stale word for a record that reads DEAD (the fourth state's line when a
   *  target fact is gone), the corrupt-lock row when the record could not be read, the
   *  `carrier-only` word when the record is absent while its carrier still stands (something
   *  claims the tree, so it is not free), or the free sentence when nothing claims it. The
   *  absence word is the table's one selector, handed the request's own takeover fact: a face
   *  reached by a request that already carried the flag never prescribes it back. */
  #heldReport(state: InFlightState, takeover: boolean): string {
    if (state.kind === "held") {
      const record = state.record;
      if (!state.alive) return this.#deadHolderReport(record.pid, state.targetGone);
      return this.words.inFlightHeld({
        pid: record.pid,
        command: record.command,
        startedAt: record.startedAt,
        wave: record.wave,
        cycle: record.cycle,
        attempt: record.attempt,
        slug: record.slug,
      });
    }
    if (state.kind === "corrupt") return this.words.refusalReason("corrupt-record");
    return this.words.inFlightAbsence(state.locked, takeover);
  }

  /** A refused dispatch — the structure leg's own channel or the line leg's one line, its
   *  detail rows, then the rows that ran. */
  #reportBlocked(
    verdict: PreFlightVerdict | WaveVerdict | LineRowRefusal,
    leg: "structure" | "line",
    request: FrameRequest,
    checked: readonly CheckedRow[],
    display: CheckedDisplay,
    commandPath: string,
    tree: GraphTree | null = null,
    hop: NextHop | null = null,
  ): number {
    if (leg === "line") {
      const phase = CDD_PHASE_OF.of(request.command, request.type);
      const line = verdict as WaveVerdict | LineRowRefusal;
      this.#io.stderr(`${this.route.lineRefusalText(commandPath, phase, line, hop)}\n`);
      for (const detail of this.route.refusalDetails(line, tree)) {
        this.#io.stderr(`${detail}\n`);
      }
    } else {
      this.#writeStructureBlocked(commandPath, verdict as PreFlightVerdict);
    }
    this.#writeChecked(checked, request.cutover === true, display);
    return 1;
  }

  /** The structure leg's line — the `CDD_BLOCKED` anchor for the rows that own that channel,
   *  the command channel for the two that keep their own face, then the detail rows. */
  #writeStructureBlocked(commandPath: string, verdict: PreFlightVerdict): void {
    // The held row's own report is the record's cells filled through the word table — the
    // gate hands the reading over, and the FILL belongs to this face (one sentence, one
    // spelling, the same one `#reportHeld` prints).
    const body =
      verdict.reason === "held" && verdict.holding?.kind === "held"
        ? this.route.refusalBody(verdict, this.#heldReportOf(verdict.holding))
        : this.route.refusalBody(verdict);
    const anchor = CDD_BLOCKED_GATES.includes(verdict.gate ?? "")
      ? `${this.words.station("blocked")} ${body}`
      : `cdd ${commandPath}: ${body}`;
    this.#io.stderr(`${anchor}\n`);
    for (const detail of this.route.refusalDetails(verdict)) this.#io.stderr(`${detail}\n`);
  }

  /** The `checked:` block, on the diagnostic stream the real dispatch reports it through. */
  #writeChecked(checked: readonly CheckedRow[], takeover: boolean, display: CheckedDisplay): void {
    for (const line of this.checkedBlock(checked, takeover, display)) this.#io.stderr(`${line}\n`);
  }

  /** One dry-run forecast — the passing block (its `checked:` rows on the diagnostic stream,
   *  exactly where the real dispatch reports them), the held block, the blocked block or the
   *  line-leg refusal, and the declared usage value on the usage face. */
  #reportPreview(
    outcome: PreviewOutcome,
    request: FrameRequest,
    display: CheckedDisplay,
    commandPath: string,
  ): number {
    if (outcome.kind === "usage" || outcome.kind === "read-failure") {
      return this.#reportUsage(outcome, commandPath);
    }
    if (outcome.kind === "refused") {
      return this.#reportBlocked(
        outcome.verdict,
        "line",
        request,
        outcome.checked,
        display,
        commandPath,
        outcome.tree,
        outcome.hop,
      );
    }
    if (outcome.kind === "held") {
      return this.#writeLines(
        "stdout",
        this.previewHeld(
          commandPath,
          outcome.state,
          outcome.checked,
          request.cutover === true,
          display,
        ),
        1,
      );
    }
    if (outcome.kind === "blocked") {
      return this.#writeLines(
        "stdout",
        this.previewBlocked(
          commandPath,
          {
            body: this.route.refusalBody(outcome.verdict),
            details: this.route.refusalDetails(outcome.verdict),
          },
          outcome.checked,
          request.cutover === true,
          display,
        ),
        1,
      );
    }
    this.#writeChecked(outcome.checked, request.cutover === true, display);
    return this.#writeLines(
      "stdout",
      this.preview.passBlock({
        frame: outcome.frame,
        commandPath,
        host: outcome.host,
        brief: outcome.brief,
        writes: outcome.writes,
        ledger: outcome.ledger,
        orphans: outcome.orphans,
        refs: outcome.refs,
      }),
      0,
    );
  }

  /** Lines and an exit code — the one writer both blocks use. */
  #writeLines(stream: "stdout" | "stderr", lines: readonly string[], exitCode: number): number {
    for (const line of lines) this.#io[stream](`${line}\n`);
    return exitCode;
  }

  /** One byte write, answering the caller's exit code (0 when it carries none). */
  #write(stream: "stdout" | "stderr", text: string, exitCode = 0): number {
    this.#io[stream](text);
    return exitCode;
  }

  // -------------------------------------------------------------------------
  // the actions — one thin shell per command node
  // -------------------------------------------------------------------------

  /** Attach one action per action-bearing declaration node, derived from the one
   *  command-tree declaration: the group nodes themselves, every member, every leaf, and
   *  the leaf-less top-level nodes. `commander` discards an action's return value, so each
   *  shell writes the run's code into `#exitCode`. */
  #wireActions(): void {
    const attach = (node: Command, leaf: CliLeafName | null): void => {
      node.action(async (...args: unknown[]) => {
        const command = args[args.length - 1] as Command;
        this.#exitCode = await this.#dispatch(leaf, command);
      });
    };
    const wire = (parent: Command, spec: CliCommandSpec): void => {
      const node = parent.commands.find((candidate) => candidate.name() === spec.name);
      if (node === undefined) throw new Error(`cdd: no command node "${spec.name}"`);
      if (spec.leaves !== undefined) {
        for (const leaf of spec.leaves) {
          const leafNode = node.commands.find((candidate) => candidate.name() === leaf.name);
          if (leafNode === undefined) {
            throw new Error(`cdd: no leaf node "${spec.name} ${leaf.name}"`);
          }
          attach(leafNode, leaf.name);
        }
        return;
      }
      attach(node, null);
      for (const member of spec.members ?? []) wire(node, member);
    };
    for (const spec of CLI_COMMANDS) wire(this.#builder.program, spec);
  }

  /** One invocation: read the parsed cells, run the scope guard, hand them to the ONE shell. */
  async #dispatch(leaf: CliLeafName | null, command: Command): Promise<number> {
    // A group node's action serves its bare call and its declared scope rejection. The action
    // also makes commander skip its own unknown-command classification for an unmatched
    // operand, so the word is handed to that same refusal here — the group node and its
    // leaf-less neighbours answer one unknown-command byte, not the excess-argument row.
    if (leaf === null && command.commands.length > 0 && command.args.length > 0) {
      return Cli.#unknownGroupWord(command);
    }
    const parsed = this.#parsedOf(leaf, command);
    this.#reportOutsidePaths(parsed);
    const rejection = this.#scope.rejectionOf({
      commandPath: parsed.commandPath,
      dryRun: parsed.dryRun,
    });
    if (rejection !== null) return this.report(rejection, parsed.commandPath);
    if (GROUP_PATHS.includes(parsed.commandPath)) {
      this.#io.stderr(this.#groupHelpText(command));
      return 2;
    }
    const report = this.#reporter;
    switch (parsed.commandPath) {
      case "wave implement":
        return new ImplementCommand({ run: this.#need("run"), report }).run(parsed);
      case "wave review":
      case "branch review":
      case "spec review":
      case "plan review":
        return new ReviewCommand({ run: this.#need("run"), report }).run(parsed);
      case "wave fix":
      case "branch fix":
      case "spec fix":
      case "plan fix":
        return new FixCommand({ run: this.#need("run"), report }).run(parsed);
      case "spec check":
      case "plan check":
      case "decision check":
        return new CheckCommand({
          documents: this.#need("documents"),
          relative: (raw) => this.#need("relative")(raw),
          report,
        }).run(parsed);
      case "spec board":
      case "plan board":
        return await new BoardCommand({
          run: this.#need("run"),
          typeOf: (request) => this.#need("boardType")(request),
          report,
        }).run(parsed);
      case "prune":
        return await new PruneCommand({ scan: this.#need("prune"), report }).run(parsed);
      case "decision land":
      case "decision board": {
        const shell = new DecisionCommand({
          documents: this.#need("documents"),
          ledger: this.#need("decisionLedger"),
          relative: (raw) => this.#need("relative")(raw),
          report,
        });
        return parsed.commandPath === "decision board" ? shell.board(parsed) : shell.run(parsed);
      }
      case "plan base set":
      case "plan base get":
        return new BaseCommand({
          resolve: (plan) => this.#need("base")(plan),
          report,
        }).run(parsed);
      case "spec schema":
      case "plan schema":
      case "decision schema":
        return new SchemaCommand({
          documents: this.#need("documents"),
          relative: (raw) => this.#need("relative")(raw),
          report,
        }).run(parsed);
      case "init":
        return await new InitCommand({
          provisioner: this.#need("provisioner"),
          renderer: this.init,
          report,
          interactive: this.#interactive,
          detectedHost: this.#host,
        }).run(parsed);
      default:
        return 2;
    }
  }

  /** The group node's unmatched operand answered through commander's own unknown-command
   *  refusal — its message, suggestion and error code, never a second spelling of any of the
   *  three. Commander exposes the classifier only when no action handler is attached, which the
   *  group node needs for its bare call, so the word is handed to that refusal directly. */
  static #unknownGroupWord(command: Command): never {
    return (command as unknown as { unknownCommand(): never }).unknownCommand();
  }

  /** One group node's help bytes, captured from the node's own `outputHelp()` so the bare
   *  group call prints the same block its `--help` prints (including the program afterAll
   *  line). The node's writers are swapped for the capture and restored before returning. */
  #groupHelpText(command: Command): string {
    const previous = command.configureOutput();
    const written: string[] = [];
    command.configureOutput({
      writeOut: (text) => written.push(text),
      writeErr: (text) => written.push(text),
    });
    try {
      command.outputHelp();
    } finally {
      command.configureOutput(previous);
    }
    return written.join("");
  }

  /** The argv paths this surface reads for their REPORT alone — a flag whose VALUE another
   *  face resolves for itself (the fix face reads its carrier off the ledger) still leaves the
   *  repository when the caller spells it that way, and the engine says so once. The
   *  normalization lands on the ONE seam (the composition root's own basis, `RelativePath`), so
   *  no command family owns a second spelling of the warning. */
  #reportOutsidePaths(parsed: ParsedCommand): void {
    const reviews = parsed.args.reviews;
    if (reviews === undefined) return;
    this.#entries.relative?.(reviews);
  }

  /** The reporter this surface hands every shell — the same instance for each, so no
   *  shell can hold a second output face. */
  get #reporter(): CommandReporter {
    return {
      report: (outcome, commandPath) => this.report(outcome, commandPath),
      progress: (lines) => this.progress(lines),
      checksDisplayOf: (checks) => this.checksDisplayOf(checks),
    };
  }

  /** One injected entry, refusing by NAME when the surface was constructed without it. */
  #need<K extends keyof CommandEntries>(key: K): NonNullable<CommandEntries[K]> {
    const value = this.#entries[key];
    if (value === undefined) throw new Error(`cdd: ${String(key)} is not wired on this surface`);
    return value as NonNullable<CommandEntries[K]>;
  }

  /** The parsed cells — `commander`'s own opts widened to the shell's reading: booleans as
   *  `"true"` / `"false"`, everything else as its string form, plus the positionals and the
   *  program flag. */
  #parsedOf(leaf: CliLeafName | null, command: Command): ParsedCommand {
    const globals = command.optsWithGlobals() as Record<string, unknown>;
    const args: Record<string, string> = {};
    for (const [key, value] of Object.entries(globals)) {
      if (value === undefined) continue;
      args[key] = typeof value === "boolean" ? (value ? "true" : "false") : String(value);
    }
    const segments: string[] = [];
    for (
      let node: Command | null = command;
      node !== null && node.parent !== null;
      node = node.parent
    ) {
      segments.unshift(node.name());
    }
    const commandPath = segments.join(" ");
    return {
      commandPath,
      leaf,
      args,
      // A declared-but-absent optional positional arrives as `undefined`; it is absent, never
      // the string "undefined" (a shell that read it as a value would echo one).
      positionals: (command.processedArgs as readonly unknown[])
        .filter((arg) => arg !== undefined)
        .map(String),
      dryRun: globals.dryRun === true,
    };
  }

  /** The exit-code discriminator — the declared table: the explicit help faces exit 0, the
   *  help face's non-zero entries and every usage-class code exit 2, a run failure exits 1. */
  #normalizeExit(raw: unknown): number {
    if (raw instanceof CommanderError) {
      if (raw.code === "commander.help") return raw.exitCode === 0 ? 0 : 2;
      if (raw.code === "commander.helpDisplayed") return 0;
      // `commander`'s native `.version()` exits through its own code, and the version it
      // wrote is an answer rather than a misuse: the declared table (0 help · 2 usage ·
      // 1 failure) grows this one entry and leaves the rest untouched.
      if (raw.code === "commander.version") return 0;
      if (!raw.message.startsWith("error: ")) this.#io.stderr(`error: ${raw.message}\n`);
      return 2;
    }
    this.#io.stderr(`cdd: ${raw instanceof Error ? raw.message : String(raw)}\n`);
    return 1;
  }

  /** The living process's two writers — the default the composition root may override.
   *
   *  The standard stream is written SYNCHRONOUSLY, and that is load-bearing: the `init`
   *  progress row must be on the pipe before the step it announces spawns, because the step's
   *  child inherits this same descriptor. A buffered `process.stdout.write` can land after the
   *  child's own bytes, which reorders a piped log below the output it introduces — the
   *  callbacks' order is pinned and would still be right while the flush order was not.
   *
   *  A FULL pipe is the one case that overrides it. `writeSync` answers `EAGAIN` when the
   *  reader drains slower than this process writes, and that errno is the READER's pace, not
   *  this command's verdict: the shipped engine buffered through the same pipe and kept its
   *  exit code, so the writer latches onto the stream's own queue instead of failing the run.
   *  The latch is a cell of this closure, never module state: once buffered, every later byte
   *  rides the same queue, so the two paths can never interleave and the ordering above still
   *  holds for everything the synchronous path delivered. */
  static #processWriters(): TextStreams {
    let buffered = false;
    return {
      stdout: (text) => {
        if (!buffered) {
          try {
            writeSync(1, text);
            return;
          } catch (raw) {
            if ((raw as NodeJS.ErrnoException).code !== "EAGAIN") throw raw;
            buffered = true;
          }
        }
        process.stdout.write(text);
      },
      stderr: (text) => process.stderr.write(text),
    };
  }

  /** Wire ONE node's output into the injected pair. A subcommand's help is written through
   *  the subcommand's own configuration, so the whole tree is wired, never just the program. */
  static #wireOutput(node: Command, io: TextStreams): void {
    node.configureOutput({ writeOut: io.stdout, writeErr: io.stderr });
    for (const child of node.commands) Cli.#wireOutput(child, io);
  }
}

/** The two cells a SUCCEEDED round's capsule cannot do without, as the surface would otherwise
 *  print them empty: the line's hop (`LifecycleReads#hopOf`, on both planes) and — on the
 *  judge plane only — the carrier coordinate (`LifecycleLedger#handoffOf`). Both are the
 *  advance segment's readings, so a surface wired without them names the absence instead of
 *  printing a capsule with a missing slot. */
const CAPSULE_READS_ABSENT =
  "cdd: the dispatch step's capsule has no carrier coordinate or no hop — the run's handoff " +
  "read and its hop read are not wired on this surface";

/** One dispatch step's summary cells, as the step hands them over — the round's composed note
 *  and, on the fix face, the two counts its criterion judged. */
type StepCapsule = Extract<AdvanceOutcome, { kind: "dispatch" }>["capsule"];

/** The work verbs' expected phase — the verb's own word, or the target row's review lead. */
const CDD_PHASE_OF = {
  of(command: string, type: FrameRequest["type"]): string {
    if (command === "implement" || command === "fix") return command;
    return TargetFaces.reviewLeadOf(type);
  },
};

/** The refusing rows that keep their own `cdd <verb>:` face instead of the `CDD_BLOCKED`
 *  channel — the two structural legs whose verdict reads as a command anchor. */
const OWN_FACE_ROWS: readonly PreFlightGateName[] = ["graph", "plan-ledger"];

/** The DECLARE-ONLY rows — the gate rows that print no pre-dispatch anchor at all. They
 *  declare a fact the dispatch narrows to (`plan-freeze` names the frozen blocks the round
 *  may not touch) and refuse nothing at the door: their judgment is the round's own output
 *  check, under the existing `contract-violation` word. Excluded from the channel so the
 *  shipped roster's sentence — every row in it carries the anchor — stays true. */
const DECLARE_ONLY_ROWS: readonly PreFlightGateName[] = [PLAN_FREEZE_ROW];

/** The pre-flight rows that own the `CDD_BLOCKED` channel — the gate's closed row set minus
 *  the two own-face rows and the declare-only family, derived here at module load so a
 *  station the gate gains joins this channel without a second typed copy, while a declaration
 *  row never silently joins a sentence about refusals. */
export const CDD_BLOCKED_GATES: readonly string[] = PRE_FLIGHT_GATE_NAMES.filter(
  (row) => !OWN_FACE_ROWS.includes(row) && !DECLARE_ONLY_ROWS.includes(row),
);

/** The entries a shell calls — every one injected by the composition root, none constructed
 *  here. A surface built without one refuses that command by name instead of guessing. */
interface CommandEntries {
  readonly run?: Run;
  readonly documents?: Documents;
  readonly base?: (planArg: string) => BaseResolution;
  readonly boardType?: TargetTypeRead;
  readonly relative?: RelativePath;
  readonly provisioner?: Provisioner;
  readonly prune?: PruneRead;
  readonly decisionLedger?: DecisionLedger;
}
