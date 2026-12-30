// packages/cdd-engine/src/surface/commands/declare.ts
// The CLI declaration — the ONE surface where a flag, a value domain and a command row exist.
//
// INVARIANT — a flag is declared once: its spelling, its value shape, its domain and the
// commands that take it all live in this file, and every other module (the projection, the
// route renderer, the channel guard) READS these rows instead of spelling a second copy. A
// second spelling is how two faces start disagreeing about one option.
//
// The declaration DECLARES and does not fill. Three consequences that shape the rows:
//   · a flag row carries the parse-time facts `commander` needs (spelling, value token,
//     enum domain, help line) and nothing about a round. The bytes a *body-layer* refusal
//     prints are not here: those come from the value the command's own entry returned, and
//     the byte table that renders them lives in `surface/render/usage.ts`. Binding a reason
//     onto a flag row would be a field no reader can reach — the parse layer and the
//     conditional-required layer answer at parse time, through `commander`'s own bytes, and
//     never through the usage union;
//   · a required flag is a `required: true` cell the projection turns into
//     `.requiredOption()`; its refusal is `commander`'s, so the row says nothing about why;
//   · a command row names its SCOPE — `dispatch` (a work round), `preview` (a command that
//     accepts `--dry-run` as a forecast) or `pure` (a command `--dry-run` does not apply
//     to). The third is what `SCOPE_ROWS` is derived from: the scope rejection is a
//     DECLARED row, never `commander`'s default `unknown option` byte.
//
// Two spellings are derived rather than typed, because a typed copy drifts:
//   · the `--type` domain is the two node faces followed by the two document faces in
//     their canonical order — one order, read off the two declarations that already hold
//     the value sets;
//   · `SCOPE_ROWS` is the `pure` command set, with the program flag's own spelling.
//
// Module-level exports are types and declared constant data — zero behaviour-carrying bare
// functions (the projection algorithm lives in the one builder class beside this file).

import { retiredDocTypeSpellingOf } from "../../docs/identity/declared-type.ts";
import { TARGET_TYPE_VALUES } from "../../docs/identity/types.ts";
import type { ProjectionResult, SkeletonWrite } from "../../docs/index.ts";
import { HOST_IDS } from "../../env/process/host.ts";
import type { BaseRead, BaseWrite } from "../../env/workspace/base-artifact.ts";
import type { FrameRequest } from "../../run/advance/frame.ts";
import type { AdvanceOutcome, BoardOutcome, PreviewOutcome, PruneEntry } from "../../run/index.ts";
import type { BoardDisplay } from "../render/board.ts";
import type { InitLine } from "../render/init.ts";
import type { CheckedDisplay } from "../render/route.ts";
import type { UsageInput } from "../render/usage.ts";
import type { CheckValue } from "./check.ts";
import type { DecisionLandValue } from "./decision.ts";

/** The component-value types of the argv channel (the CLI parse validates by these). */
export type ChannelValueType = "string" | "path" | "int-list" | "enum" | "int" | "bool";

/** One argv-channel row — one flag's declaration. */
export interface ChannelArgRow {
  /** The `--flag` spelling. */
  readonly flag: string;
  /** The complement alias (help's `-h`), when the channel declares one. */
  readonly alias?: string;
  /** The component-value type the CLI parse validates by. */
  readonly type: ChannelValueType;
  /** The enum domain, when the type is enum. */
  readonly values: readonly string[];
  /** The program-scope marker — registered on every command node. */
  readonly scope?: "program";
  /** The flag-level help line's catalog key, single-sourced here. */
  readonly help: string;
}

/** The `--type` domain: the two node faces, then the document faces in canonical order. The
 *  order is the value token's own rendering, so it is read off the declaration that holds the
 *  set rather than typed a second time. */
const TYPE_VALUES: readonly string[] = [
  "wave",
  "branch",
  ...TARGET_TYPE_VALUES.filter((value) => value !== "wave" && value !== "branch"),
];

/** The argv channel — the flag / type / domain single source. */
export const ARGV_CHANNEL: Readonly<Record<string, ChannelArgRow>> = {
  plan: { flag: "--plan", type: "path", values: [], help: "cli.arg.plan.help" },
  spec: {
    flag: "--spec",
    type: "path",
    values: [],
    help: "cli.arg.spec.help",
  },
  reviews: {
    flag: "--reviews",
    type: "path",
    values: [],
    help: "cli.arg.reviews.help",
  },
  tasks: {
    flag: "--tasks",
    type: "int-list",
    values: [],
    help: "cli.arg.tasks.help",
  },
  type: {
    flag: "--type",
    type: "enum",
    values: TYPE_VALUES,
    help: "cli.arg.type.help",
  },
  base: { flag: "--base", type: "string", values: [], help: "cli.arg.base.help" },
  source: {
    flag: "--source",
    type: "enum",
    values: ["plan-field", "branch-upstream", "conversation-context", "user-confirmed"],
    help: "cli.arg.source.help",
  },
  force: { flag: "--force", type: "bool", values: [], help: "cli.arg.force.help" },
  cutover: {
    flag: "--cutover",
    type: "bool",
    values: [],
    help: "cli.arg.cutover.help",
  },
  harness: {
    flag: "--harness",
    type: "enum",
    values: HOST_IDS,
    scope: "program",
    help: "cli.arg.harness.help",
  },
  update: {
    flag: "--update",
    type: "bool",
    values: [],
    help: "cli.arg.update.help",
  },
  includeRecommends: {
    flag: "--include-recommends",
    type: "bool",
    values: [],
    help: "cli.arg.includeRecommends.help",
  },
  dryRun: {
    flag: "--dry-run",
    type: "bool",
    values: [],
    scope: "program",
    help: "cli.arg.dryRun.help",
  },
  help: {
    flag: "--help",
    alias: "-h",
    type: "bool",
    values: [],
    scope: "program",
    help: "cli.arg.help.help",
  },
  version: {
    flag: "--version",
    alias: "-V",
    type: "bool",
    values: [],
    scope: "program",
    help: "cli.arg.version.help",
  },
  detail: {
    flag: "--detail",
    type: "enum",
    values: ["brief", "standard", "full"],
    help: "cli.arg.detail.help",
  },
  output: {
    flag: "--output",
    type: "enum",
    values: ["json", "skeleton"],
    help: "cli.arg.output.help",
  },
  face: {
    flag: "--face",
    type: "enum",
    values: ["docs", "sessions"],
    help: "cli.arg.face.help",
  },
  checks: {
    flag: "--checks",
    type: "enum",
    values: ["failed", "all"],
    help: "cli.arg.checks.help",
  },
};

/** The shaped channel types — the ones whose raw value has a domain to check. A `string`,
 *  a `path` and a `bool` carry no parser, so their absence is the registered face. */
export type ShapedChannelValueType = "enum" | "int-list" | "int";

/** One shaped row's executor — the parsed raw's check and normalization. */
export interface ShapeRule {
  /** Validate the raw against the row's declared domain and answer the normalized value; a
   *  non-conforming raw throws the projection's `InvalidArgumentError`. */
  parse(raw: string, row: ChannelArgRow): string;
}

/** The value-domain shapes — the ONE executor table, keyed by the row's declared type. Data
 *  rows, never bare functions: the projection reads a row and calls its `parse`. */
export const VALUE_SHAPES: Readonly<Record<ShapedChannelValueType, ShapeRule>> = {
  enum: {
    parse(raw, row) {
      if (row.values.includes(raw)) return raw;
      const retired = retiredDocTypeSpellingOf(raw);
      if (retired === null && row.flag === ARGV_CHANNEL.type.flag) {
        throw new InvalidArgumentValue("cli.error.retiredDocTypeNoSuccessor", { raw });
      }
      if (retired !== undefined && retired !== null && row.values.includes(retired)) {
        throw new InvalidArgumentValue("cli.error.retiredDocType", { raw, type: retired });
      }
      throw new InvalidArgumentValue("cli.error.enumMustBeOneOf", {
        values: row.values.join(" | "),
      });
    },
  },
  "int-list": {
    parse(raw) {
      const parts = raw.split(",").map((part) => part.trim());
      const invalid = parts.find((part) => !/^\d+$/.test(part));
      if (invalid !== undefined) {
        throw new InvalidArgumentValue("cli.error.intListMustBeIntegers", { invalid });
      }
      return [...new Set(parts.map(Number))].sort((left, right) => left - right).join(",");
    },
  },
  int: {
    parse(raw) {
      if (!/^\d+$/.test(raw)) throw new InvalidArgumentValue("cli.error.mustBeInteger");
      return raw;
    },
  },
};

/**
 * InvalidArgumentValue — the value-domain refusal's own error. It is raised HERE (this file
 * owns the domains) and re-shaped by the projection into `commander`'s own error, so the
 * parse layer's byte stays `commander`'s and this file imports no CLI library.
 */
export class InvalidArgumentValue extends Error {
  /** The catalog key the projection resolves before handing the refusal to `commander`. */
  readonly key: string;
  /** The key's named interpolation parameters. */
  readonly params: Readonly<Record<string, string | number>>;

  constructor(key: string, params: Readonly<Record<string, string | number>> = {}) {
    super(key);
    this.name = "InvalidArgumentValue";
    this.key = key;
    this.params = params;
  }
}

/** The command-node words — the top-level commands, the group members and the leaf
 *  commands. */
export type CliVerb =
  | "round"
  | "inspect"
  | "decision"
  | "implement"
  | "review"
  | "fix"
  | "check"
  | "board"
  | "prune"
  | "base"
  | "schema"
  | "init";

/** The nested leaf words — the sub-command surfaces of the pure commands. */
export type CliLeafName = "get" | "set" | "land";

/** The program-help section identifiers — one heading per top-level role group. */
export type CliSectionName = "workRounds" | "readFaces" | "artifacts" | "bootstrap";

/** One program-help section — its identifier and the catalog key of its heading. */
export interface CliSectionSpec {
  readonly id: CliSectionName;
  /** The heading's catalog key (both locales carry it). */
  readonly title: string;
}

/** The four program-help sections, in the order the help face prints them. */
export const CLI_SECTIONS: readonly CliSectionSpec[] = [
  { id: "workRounds", title: "cli.help.sections.workRounds" },
  { id: "readFaces", title: "cli.help.sections.readFaces" },
  { id: "artifacts", title: "cli.help.sections.artifacts" },
  { id: "bootstrap", title: "cli.help.sections.bootstrap" },
];

/** A per-command value-type override — the one declared key whose value shape differs from
 *  the channel's global typing (`base set`'s `--base` carries a branch name). */
export type CliValueOverride = "branch";

/** One declared arg of a command. */
export interface CliArgSpec {
  /** The canonical argv-channel key. */
  readonly key: string;
  /** Whether the parse requires the value. */
  readonly required?: boolean;
  /** The value-type override, where the command's use differs from the channel. */
  readonly valueType?: CliValueOverride;
}

/** One nested leaf command (`base set|get` · `schema get`). */
export interface CliLeafSpec {
  readonly name: CliLeafName;
  readonly description: string;
  readonly keys: readonly CliArgSpec[];
  readonly positionals?: readonly CliArgSpec[];
}

/** A command's `--dry-run` relation — the one cell `SCOPE_ROWS` reads. */
export type CommandScope =
  /** A work round: `--dry-run` forecasts its next dispatch. */
  | "dispatch"
  /** A preview-capable command that dispatches nothing: `--dry-run` renders its step plan. */
  | "preview"
  /** A pure command: `--dry-run` does not apply, so it is a usage rejection. */
  | "pure";

/** One command declaration — a top-level node, a group member or (through `members`) a
 *  nested node. */
export interface CliCommandSpec {
  readonly name: CliVerb;
  readonly description: string;
  /** The `--dry-run` relation — see `CommandScope`. */
  readonly scope: CommandScope;
  readonly keys: readonly CliArgSpec[];
  readonly positionals?: readonly CliArgSpec[];
  readonly leaves?: readonly CliLeafSpec[];
  /** The group's member commands, in declaration order. */
  readonly members?: readonly CliCommandSpec[];
  /** One minimal runnable example (the help face's Examples section). */
  readonly example?: string;
  /** The program-help section this top-level command is listed under. */
  readonly section?: CliSectionName;
  /** Whether one invocation of this node composes the phase graph (`Boot#needsRun`). */
  readonly needsRun?: boolean;
  /** Whether this node is a read face the identity gate never blocks (`Boot#main`). */
  readonly readFace?: boolean;
}

/** The command declarations, in the order the help face prints them — the two role groups
 *  (`round` and `inspect`), then the artifacts (`base` · `schema`) and the bootstrap face
 *  (`init`). */
export const CLI_COMMANDS: readonly CliCommandSpec[] = [
  {
    name: "round",
    description: "cli.command.round.description",
    scope: "pure",
    section: "workRounds",
    keys: [],
    members: [
      {
        name: "implement",
        description: "cli.command.implement.description",
        scope: "dispatch",
        example: "cli.command.implement.example",
        needsRun: true,
        keys: [
          { key: "tasks", required: true },
          { key: "plan", required: true },
          { key: "cutover" },
          { key: "checks" },
        ],
      },
      {
        name: "review",
        description: "cli.command.review.description",
        scope: "dispatch",
        example: "cli.command.review.example",
        needsRun: true,
        keys: [
          { key: "type", required: true },
          { key: "tasks" },
          { key: "plan" },
          { key: "spec" },
          { key: "cutover" },
          { key: "checks" },
        ],
      },
      {
        name: "fix",
        description: "cli.command.fix.description",
        scope: "dispatch",
        example: "cli.command.fix.example",
        needsRun: true,
        keys: [
          { key: "type", required: true },
          { key: "tasks" },
          { key: "reviews" },
          { key: "spec" },
          { key: "plan" },
          { key: "cutover" },
          { key: "checks" },
        ],
      },
    ],
  },
  {
    name: "inspect",
    description: "cli.command.inspect.description",
    scope: "pure",
    section: "readFaces",
    keys: [],
    members: [
      {
        name: "check",
        description: "cli.command.check.description",
        scope: "pure",
        example: "cli.command.check.example",
        readFace: true,
        keys: [{ key: "spec" }, { key: "plan" }],
      },
      {
        name: "board",
        description: "cli.command.board.description",
        scope: "pure",
        example: "cli.command.board.example",
        needsRun: true,
        readFace: true,
        keys: [{ key: "plan" }, { key: "spec" }, { key: "detail" }],
      },
      {
        name: "prune",
        description: "cli.command.prune.description",
        scope: "pure",
        example: "cli.command.prune.example",
        readFace: true,
        keys: [{ key: "face" }],
      },
    ],
  },
  {
    name: "decision",
    description: "cli.command.decision.description",
    scope: "pure",
    section: "artifacts",
    example: "cli.command.decision.example",
    keys: [],
    leaves: [
      {
        name: "land",
        description: "cli.command.decision.land.description",
        keys: [{ key: "spec", required: true }],
      },
    ],
  },
  {
    name: "base",
    description: "cli.command.base.description",
    scope: "pure",
    section: "artifacts",
    example: "cli.command.base.example",
    needsRun: true,
    keys: [],
    leaves: [
      {
        name: "set",
        description: "cli.command.base.set.description",
        keys: [
          { key: "plan", required: true },
          { key: "base", required: true, valueType: "branch" },
          { key: "source", required: true },
          { key: "force" },
        ],
      },
      {
        name: "get",
        description: "cli.command.base.get.description",
        keys: [{ key: "plan", required: true }],
      },
    ],
  },
  {
    name: "schema",
    description: "cli.command.schema.description",
    scope: "pure",
    section: "artifacts",
    example: "cli.command.schema.example",
    keys: [{ key: "plan" }],
    leaves: [
      {
        name: "get",
        description: "cli.command.schema.get.description",
        keys: [{ key: "plan" }, { key: "output" }],
        positionals: [{ key: "type", required: true }, { key: "target" }],
      },
    ],
  },
  {
    name: "init",
    description: "cli.command.init.description",
    scope: "preview",
    section: "bootstrap",
    example: "cli.command.init.example",
    keys: [{ key: "update" }, { key: "includeRecommends" }],
  },
];

/** One scope row — a pure node's full path and the program flag its parse accepts but its
 *  body refuses. Derived from the command declarations, never typed. */
export interface ScopeRow {
  /** The node path whose `--dry-run` is a usage rejection. */
  readonly commandPath: string;
  /** The program flag's spelling, as the channel declares it. */
  readonly flag: string;
}

/** The pure rows of one declaration level — each pure node's path (leaves inherit their
 *  parent's scope). */
const pureRowsOf = (
  specs: readonly CliCommandSpec[],
  prefix: readonly string[],
): readonly ScopeRow[] => {
  const rows: ScopeRow[] = [];
  for (const spec of specs) {
    const commandPath = [...prefix, spec.name].join(" ");
    if (spec.scope === "pure") {
      rows.push({ commandPath, flag: ARGV_CHANNEL.dryRun.flag });
      for (const leaf of spec.leaves ?? []) {
        rows.push({ commandPath: `${commandPath} ${leaf.name}`, flag: ARGV_CHANNEL.dryRun.flag });
      }
    }
    if (spec.members !== undefined) {
      rows.push(...pureRowsOf(spec.members, [...prefix, spec.name]));
    }
  }
  return rows;
};

/** The scope rejection's row set — the `pure` nodes keyed by full node path, with the
 *  program flag's own spelling. Every row translates into the SAME usage member (the scope
 *  rejection), so a command can never be refused on a scope row of its own invention. */
export const SCOPE_ROWS: readonly ScopeRow[] = pureRowsOf(CLI_COMMANDS, []);

/** The retired first-level spellings — old word → the node path that replaced it. Data,
 *  never a second command table: the CLI refuses a leading match and points at the new
 *  path. */
export const RETIRED_SPELLINGS: Readonly<Record<string, string>> = {
  implement: "round implement",
  review: "round review",
  fix: "round fix",
  check: "inspect check",
  board: "inspect board",
  prune: "inspect prune",
};

/** The schema `<type>` vocabulary — the `get` leaf's ONE table, one key per document type the
 *  schema face renders. */
export const SCHEMA_TYPE_KEYS: Readonly<Record<string, string>> = {
  decision: "decision",
  plan: "plan",
  spec: "spec",
};

/** The primary schema spellings — the alias-free rows, in the table's own order (the
 *  argument description's value list). */
export const SCHEMA_PRIMARY_KEYS: readonly string[] = Object.entries(SCHEMA_TYPE_KEYS)
  .filter(([spelling, key]) => spelling === key)
  .map(([spelling]) => spelling);

/** The conditional required group per work node path and target type — the preAction
 *  hook's data face. The document shapes carry `--spec`, the wave / plan / branch faces
 *  carry `--plan`, and the branch fix carries the requesting carrier too. Non-exclusive: a
 *  round declaring both `--plan` and `--spec` stays accepted. */
export const REQUIRED_GROUPS: Readonly<
  Record<"round review" | "round fix", Readonly<Record<string, readonly string[]>>>
> = {
  "round review": {
    wave: ["--plan"],
    branch: ["--plan"],
    spec: ["--spec"],
    plan: ["--plan"],
  },
  "round fix": {
    wave: ["--plan"],
    branch: ["--reviews", "--plan"],
    spec: ["--spec"],
    plan: ["--plan"],
  },
};

/** A declared flag's key by its spelling (`--plan` → `plan`), for the group hook's lookup. */
export const keyOfFlag = (flag: string): string => flag.replace(/^--/, "");

/** One parsed invocation, as a shell reads it — the command path the caller typed, the
 *  leaf word (null on a verb), every declared flag's value (booleans as `"true"` /
 *  `"false"`), the positionals and the program flag's own value. This is the whole of
 *  "取参": a shell maps these cells onto the ONE entry's request and calls it. */
export interface ParsedCommand {
  /** The space-joined node path (`round implement` · `inspect check` · `base set` ·
   *  `schema get` · `init`). */
  readonly commandPath: string;
  /** The nested leaf word; null on a verb. */
  readonly leaf: CliLeafName | null;
  /** The declared flags' values, keyed by channel key. */
  readonly args: Readonly<Record<string, string>>;
  /** The positional values, in declaration order. */
  readonly positionals: readonly string[];
  /** The program `--dry-run` flag. */
  readonly dryRun: boolean;
}

// ---------------------------------------------------------------------------
// the value vocabulary a shell hands its output face
// ---------------------------------------------------------------------------

/** What a work verb PRINTS of its checked block — the `--checks` display the output face
 *  mapped and the shell handed back with the outcome, the board `display` pattern.
 *  Presentation only: it never enters `FrameRequest`. */
export interface ChecksDisplay {
  /** The checked block's display mode — `failed` (the default fold) or `all` (every row). */
  readonly checks: CheckedDisplay;
}

/** One command's declared answer, as a shell hands it back — the union of everything a
 *  `run/`, `docs/` or `env/` entry can return. A shell composes nothing: it calls one entry
 *  and hands the value over, and the surface's ONE output face decides which stream the
 *  bytes belong on. The three wrapped arms name WHICH entry produced the value, because two
 *  entries answer disjoint-but-overlapping kind sets (`held` · `blocked`) and the shell is
 *  the only place that knows which one it called. */
export type CliOutcome =
  /** A work command's dispatch step, with the request it was handed — the verb and the target
   *  type the refusal bytes and the capsule's step row are read from. The shell already holds
   *  this value, so handing it over spells nothing twice. `display` is the presentation value
   *  the shell mapped its `--checks` flag to. */
  | {
      readonly kind: "advance-entry";
      readonly value: AdvanceOutcome;
      readonly request: FrameRequest;
      readonly display: ChecksDisplay;
    }
  /** A work command's `--dry-run` forecast, with the request it was handed — the command
   *  word the forecast's header and its usage values name. */
  | {
      readonly kind: "preview-entry";
      readonly value: PreviewOutcome;
      readonly request: FrameRequest;
      readonly display: ChecksDisplay;
    }
  /** The board's read. `display` is the two display switches the caller typed — the shell
   *  passes the flag VALUES down and judges neither which family prints nor which round is
   *  anomalous. */
  | {
      readonly kind: "board-entry";
      readonly value: BoardOutcome;
      readonly display: BoardDisplay;
    }
  /** A declared misuse or declared failure, handed over unchanged. */
  | UsageInput
  /** The base artifact's read. */
  | { readonly kind: "base-read"; readonly value: BaseRead }
  /** The base artifact's write. */
  | { readonly kind: "base-write"; readonly value: BaseWrite }
  /** The json schema face. */
  | { readonly kind: "projection"; readonly value: ProjectionResult }
  /** The skeleton landing. */
  | { readonly kind: "skeleton"; readonly value: SkeletonWrite }
  /** One `init` render's lines, each carrying its own stream, and the run's exit code. */
  | { readonly kind: "init"; readonly lines: readonly InitLine[]; readonly exitCode: number }
  /** One `check` invocation's closed value — the document's judgment, or the invocation shape
   *  the command refused before any read. The surface door renders it, so the shell composes
   *  no byte and picks no stream. */
  | { readonly kind: "check"; readonly value: CheckValue }
  /** One `prune` scan's entries, in the uniform entry shape. */
  | { readonly kind: "prune"; readonly value: readonly PruneEntry[] }
  /** One `decision land` invocation's closed answer. */
  | { readonly kind: "decision-land"; readonly value: DecisionLandValue };

/** The ONE output face a shell holds — the surface door's report method, as a shell sees it.
 *  `commandPath` is the caller's own node path, handed over rather than re-derived so the
 *  bytes name the command the caller typed. */
export interface CommandReporter {
  /** Write one declared answer through its own stream and answer the exit code. */
  report(outcome: CliOutcome, commandPath: string): number;
  /** The checked block's display for one work verb's raw `--checks` flag value — the ONE
   *  mapper every shell asks, so the flag renders identically on them all. An absent flag is
   *  the declared default (`failed`). Presentation only: it never enters the request. */
  checksDisplayOf(checks: string | undefined): ChecksDisplay;
  /** Write lines a long-running step produced BEFORE its next action — the `init` face's
   *  progress row, which must land ahead of the spawn it announces. Each line carries its own
   *  stream, so this is the same pair writers `report` uses and not a second spellout. */
  progress(lines: readonly InitLine[]): void;
}

/** One text stream writer. */
export type TextWriter = (text: string) => void;

/** The two writers the surface writes through — one pair, so a shell that needs both (the
 *  `init` face's progress and failure lines) cannot be handed a second spelling of either. */
export interface TextStreams {
  readonly stdout: TextWriter;
  readonly stderr: TextWriter;
}
