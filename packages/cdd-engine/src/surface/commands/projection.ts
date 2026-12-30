// packages/cdd-engine/src/surface/commands/projection.ts
// The declaration's ONE projection: the command tree, its value-domain checks, its
// conditional-required hook, its help injections, and the TWO faces derived from it.
//
// INVARIANT — the commander tree, the usage line and the scope rejection are all read off
// the SAME declaration (`declare.ts`), so a flag's help byte, the usage line a refusal
// prefixes and the node a caller parses through can never be three different trees. The
// class assembles the whole tree in its constructor; `program` is the one exit.
//
// Two derived faces, and why they live here:
//   · `usageLineOf(commandPath)` — the first line of THAT node's `helpInformation()`. The
//     usage face injects this function, so the `error:` prefix a body-layer refusal prints
//     and the node's own `--help` first line are the same assembly and not two spellings.
//     It is the ONE derivation point: a table that spelled the line would only ever assert
//     itself;
//   · `ScopeGuard` — a command the declaration marks `pure`, handed the program flag, is a
//     usage rejection. The row set is `SCOPE_ROWS` (derived from the declaration), and every
//     row translates into the SAME usage member, so the rejection is a declared fact rather
//     than `commander`'s default `unknown option` byte.
//
// And one captured block rather than a face: `programHelpText()` is where the program's help
// is assembled once. A caller that needs the bytes instead of the write (the pre-graph short
// circuit, a suite) reads it there, so the block a parse-face help request prints and the
// block such a caller holds are the same assembly rather than two copies of it.
//
// The value-domain rules are declaration DATA (`VALUE_SHAPES`); this file only reads them.
// A malformed value is re-shaped into `commander`'s own `InvalidArgumentError`, so the parse
// layer's byte stays the library's and the exit code stays the run face's normalization.
//
// Module-level exports are types and classes — zero behaviour-carrying bare functions.

import { Command, InvalidArgumentError } from "commander";
import { retiredDocTypeSpellingOf } from "../../docs/identity/declared-type.ts";
import type { Translate } from "../../docs/index.ts";
import { MAX_TASKS_PER_WAVE } from "../../docs/judging/wave-width.ts";
import type { Usage, UsageReason } from "../../run/advance/frame.ts";
import { Messages } from "../words/messages.ts";
import {
  ARGV_CHANNEL,
  type ChannelArgRow,
  CLI_COMMANDS,
  CLI_SECTIONS,
  type CliArgSpec,
  type CliCommandSpec,
  type CliLeafSpec,
  type CliValueOverride,
  InvalidArgumentValue,
  keyOfFlag,
  REQUIRED_GROUPS,
  SCHEMA_PRIMARY_KEYS,
  SCHEMA_TYPE_KEYS,
  SCOPE_ROWS,
  type ScopeRow,
  VALUE_SHAPES,
} from "./declare.ts";
import { VersionSource } from "./version-source.ts";

/** The channel table widened to its lookup face — the declared literal stays the data
 *  source; the builder indexes it by a row's key at run time. */
const CHANNEL_TABLE: Readonly<Record<string, ChannelArgRow>> = ARGV_CHANNEL;

/**
 * CommandTreeBuilder — the declaration → commander projection. Invariant: the constructor
 * performs the whole assembly, so `program` is complete (parse, help, value checks and the
 * conditional-required hook) and no caller can hold half a tree.
 */
export class CommandTreeBuilder {
  /** The channel keys `commander` registers natively on the program node — `help`'s
   *  `-h, --help` and `version`'s `-V, --version`. Re-registering either would double the flag. */
  static readonly #NATIVE_PROGRAM_KEYS: readonly string[] = ["help", "version"];

  /** The assembled program — the composition root's parse and help face. */
  readonly program: Command;

  /** The translation port every human-facing help and usage sentence resolves through. */
  readonly #translate: Translate;

  constructor(translate: Translate = Messages.english().translate) {
    this.#translate = translate;
    this.program = new Command("cdd");
    // The exit override is wired FIRST: every `.command()` copies the inherited settings,
    // so a rejection anywhere in the tree throws instead of exiting the process.
    this.program.exitOverride();
    // The four role sections are the only command groups the program face prints: the
    // library's implicit `help` command still dispatches (`cdd help <node>`) but is not a
    // declared command and never earns a heading of its own.
    this.program.configureHelp({
      visibleCommands: (cmd: Command): Command[] =>
        cmd.commands.filter((candidate) => candidate.name() !== "help"),
    });
    this.program.description(this.#translate("cli.program.description"));
    // `commander`'s native `.version()`: it registers the flags on the program and writes the
    // answer itself, so the bytes and the exit code stay the library's. All three arguments
    // come from the two sources this fact owns — the value from the package manifest, the
    // spelling, alias and help line from the `version` row — so no cell of that row is a
    // mirror the consumer face never reads.
    const versionRow = CHANNEL_TABLE.version;
    this.program.version(
      new VersionSource().current(),
      CommandTreeBuilder.#declaredFlags(versionRow),
      this.#translate(versionRow.help),
    );
    this.program.addHelpText(
      "afterAll",
      this.#translate("cli.help.programFlags", {
        members: CommandTreeBuilder.#programFlagMembers(),
      }),
    );
    this.#bindProgramScopes(this.program);
    this.#injectProgramExamples();
    for (const spec of CLI_COMMANDS) this.#projectCommand(this.program, spec);
    this.program.hook("preAction", (_parent, action) => this.#assertRequiredGroups(action));
  }

  /** One command node's first help line — the usage byte every body-layer refusal
   *  prefixes, derived from the node itself. `commandPath` is the space-joined node path
   *  (`board` · `base set` · `schema get`); an unknown path answers the empty line, which
   *  the usage face renders as no line at all rather than a fabricated one. */
  usageLineOf(commandPath: string): string {
    const line = this.#nodeOf(commandPath).helpInformation().split("\n")[0] ?? "";
    return line;
  }

  /** The program's own help block — the declaration's tree printing itself, captured instead
   *  of written so the caller picks the stream. This is the ONE assembly of that block: the
   *  parse face's help request and every caller that needs the bytes rather than the write
   *  both come here, so no second help text exists. `outputHelp` is what the parse face runs
   *  (the help information plus the declared afterAll texts), not a re-derivation of it.
   *  The capture is this instance's, so a caller that also parses builds the tree it parses
   *  with — the two uses are separate trees, never one tree wired twice. */
  programHelpText(): string {
    const written: string[] = [];
    this.program.configureOutput({
      writeOut: (text) => written.push(text),
      writeErr: (text) => written.push(text),
    });
    this.program.outputHelp();
    return written.join("");
  }

  /** The node one command path names — each segment a child of the one before it. An
   *  unresolvable path answers the program node, whose help line is the caller's business. */
  #nodeOf(commandPath: string): Command {
    let node = this.program;
    for (const segment of commandPath.split(" ")) {
      if (segment === "") continue;
      const child = node.commands.find((candidate) => candidate.name() === segment);
      if (child === undefined) return this.program;
      node = child;
    }
    return node;
  }

  /** One command node — description, option/argument binding, program scopes, the help
   *  section heading, the Examples injection, the nested leaves and the group members. */
  #projectCommand(parent: Command, spec: CliCommandSpec): void {
    const node = parent.command(spec.name);
    node.description(this.#commandText(spec.description));
    if (spec.section !== undefined) {
      const section = CLI_SECTIONS.find((row) => row.id === spec.section);
      if (section !== undefined) node.helpGroup(this.#translate(section.title));
    }
    this.#bindOptions(node, spec.keys);
    this.#bindArguments(node, spec.positionals);
    this.#bindProgramScopes(node);
    if (spec.example !== undefined) {
      const heading = this.#translate("cli.help.examplesHeading");
      node.addHelpText("after", `${heading}\n  ${this.#commandText(spec.example)}`);
    }
    for (const leaf of spec.leaves ?? []) this.#projectLeaf(node, leaf);
    for (const member of spec.members ?? []) this.#projectCommand(node, member);
    if (spec.members !== undefined) {
      // A group node carries an action for its bare call and its scope rejection. Commander
      // classifies a non-member word as an unknown command only when no action handler sits on
      // the node, and offers the implicit help word only then too, so the two cells that
      // depend on it are restored here: the excess word reaches the action (which answers it
      // with the library's unknown-command refusal) and `help` still dispatches to this node.
      node.allowExcessArguments(true);
      node.helpCommand(true);
    }
  }

  /** One leaf node — each leaf binds its OWN declared keys, so the did-you-mean candidate
   *  set follows the errored node and never a sibling's. */
  #projectLeaf(parent: Command, leaf: CliLeafSpec): void {
    const node = parent.command(leaf.name);
    node.description(this.#commandText(leaf.description));
    this.#bindOptions(node, leaf.keys);
    this.#bindArguments(node, leaf.positionals);
    this.#bindProgramScopes(node);
  }

  /** The option binding — declared keys → `.option()` / `.requiredOption()`. */
  #bindOptions(node: Command, keys: readonly CliArgSpec[]): void {
    for (const declared of keys) {
      const row = CHANNEL_TABLE[declared.key];
      // The channel guard closes every declared key; an absent row is structurally
      // unreachable and the guard, not this line, is the check.
      if (row === undefined) continue;
      this.#registerOption(node, declared, row);
    }
  }

  /** One option registration — the flags string with its value token, the channel help line
   *  (plus the required marker) and the value-domain parser when the row has a shape. */
  #registerOption(node: Command, declared: CliArgSpec, row: ChannelArgRow): void {
    const token = CommandTreeBuilder.#valueToken(row, declared.valueType);
    const flags = `${CommandTreeBuilder.#declaredFlags(row)}${token === "" ? "" : ` ${token}`}`;
    const help = `${this.#optionHelp(row, declared.valueType)}${
      declared.required === true ? this.#translate("cli.help.requiredMarker") : ""
    }`;
    const parseArg = this.#parseArgOf(row, declared.valueType);
    if (declared.required === true) {
      if (parseArg === undefined) node.requiredOption(flags, help);
      else node.requiredOption(flags, help, parseArg);
    } else if (parseArg === undefined) {
      node.option(flags, help);
    } else {
      node.option(flags, help, parseArg);
    }
  }

  /** The positional binding — `<name>` when required, `[name]` otherwise; the schema `type`
   *  argument validates through the one vocabulary. */
  #bindArguments(node: Command, positionals: readonly CliArgSpec[] | undefined): void {
    for (const positional of positionals ?? []) {
      const raw = positional.key;
      const bracket = positional.required === true ? `<${raw}>` : `[${raw}]`;
      const description = this.#argumentDescription(raw);
      if (raw === "type") {
        node.argument(bracket, description, (value: string) => this.#parseTypeKey(value));
      } else if (description === "") {
        node.argument(bracket);
      } else {
        node.argument(bracket, description);
      }
    }
  }

  /** One row's registered flags — the complement alias ahead of the flag when the row
   *  declares one (`-h, --help`), the bare flag otherwise. */
  static #declaredFlags(row: ChannelArgRow): string {
    return row.alias === undefined ? row.flag : `${row.alias}, ${row.flag}`;
  }

  /** The program-scope rows' members, in declaration order — the afterAll line's member
   *  list. Derived from `ARGV_CHANNEL`, so a program row the channel gains is named by the
   *  help face without a second typed copy. */
  static #programFlagMembers(): string {
    return Object.values(CHANNEL_TABLE)
      .filter((row) => row.scope === "program")
      .map((row) => row.flag)
      .join(", ");
  }

  /** The program-scope merge — every `program` row registers on the node, so a program flag
   *  is accepted at any position. The two rows `commander` already registers natively are
   *  skipped: `help`'s `-h, --help` and `version`'s `-V, --version` are the library's own
   *  options, and re-registering either would double the flag. */
  #bindProgramScopes(node: Command): void {
    for (const [key, row] of Object.entries(CHANNEL_TABLE)) {
      if (row.scope !== "program") continue;
      if (CommandTreeBuilder.#NATIVE_PROGRAM_KEYS.includes(key)) continue;
      this.#registerOption(node, { key }, row);
    }
  }

  /** One node's full path — every ancestor before the program, space-joined. */
  #pathOf(node: Command): string {
    const names: string[] = [];
    for (let current: Command | null = node; current !== null; current = current.parent) {
      if (current.parent === null) break;
      names.unshift(current.name());
    }
    return names.join(" ");
  }

  /** The conditional-required groups — the `round review` / `round fix` rows of
   *  `REQUIRED_GROUPS`: the target type's required face must be present. Non-exclusive, and
   *  a rejection is `commander`'s own error so the exit-code normalization needs no second
   *  branch. */
  #assertRequiredGroups(action: Command): void {
    const path = this.#pathOf(action);
    const rows = (
      REQUIRED_GROUPS as Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>
    )[path];
    if (rows === undefined) return;
    const opts = action.opts();
    const type = typeof opts.type === "string" ? opts.type : undefined;
    if (type === undefined) return;
    const group = rows[type];
    if (group === undefined) return;
    const missing = group.filter((flag) => opts[keyOfFlag(flag)] === undefined);
    if (missing.length > 0) {
      throw new InvalidArgumentError(
        this.#translate("cli.error.requiredWhenType", { missing: missing.join(" "), type }),
      );
    }
  }

  /** The program face's Examples section — every declared row's example line (top-level and
   *  group members alike), single-sourced from the command declarations. */
  #injectProgramExamples(): void {
    const collect = (specs: readonly CliCommandSpec[]): readonly string[] =>
      specs.flatMap((spec) => [
        ...(spec.example === undefined ? [] : [`  ${this.#commandText(spec.example)}`]),
        ...collect(spec.members ?? []),
      ]);
    const examples = collect(CLI_COMMANDS);
    if (examples.length > 0) {
      const heading = this.#translate("cli.help.examplesHeading");
      this.program.addHelpText("after", `${heading}\n${examples.join("\n")}`);
    }
  }

  /** The value token of one option — the display suffix `commander` prints in the flags
   *  string. The branch override carries its own domain; the bool and string faces carry
   *  none. */
  static #valueToken(row: ChannelArgRow, override: CliValueOverride | undefined): string {
    if (override === "branch") return "<branch>";
    if (row.type === "path") return "<path>";
    if (row.type === "int-list") return "<n|n,n,…>";
    if (row.type === "enum") return `<${row.values.join("|")}>`;
    if (row.type === "int") return "<n>";
    return "";
  }

  /** One option's help line — the channel row's own catalog entry, or the branch override's
   *  domain sentence (the same override family as its `<branch>` token). */
  #optionHelp(row: ChannelArgRow, override: CliValueOverride | undefined): string {
    return override === "branch"
      ? this.#translate("cli.help.baseBranch")
      : this.#translate(row.help, { max: MAX_TASKS_PER_WAVE });
  }

  /** One option's value-domain parser — table-driven, and absent for a row with no shape
   *  (or for the branch override, which registers none). */
  #parseArgOf(
    row: ChannelArgRow,
    override: CliValueOverride | undefined,
  ): ((value: string) => string) | undefined {
    if (override === "branch") return undefined;
    const shape = (VALUE_SHAPES as Readonly<Record<string, { parse: ShapeParse } | undefined>>)[
      row.type
    ];
    if (shape === undefined) return undefined;
    return (value: string): string => {
      try {
        return shape.parse(value, row);
      } catch (raw) {
        if (raw instanceof InvalidArgumentValue) {
          throw new InvalidArgumentError(this.#translate(raw.key, raw.params));
        }
        throw raw;
      }
    };
  }

  /** The schema `<type>` vocabulary check — a declared key answers itself, a retired doc-type
   *  spelling rejects naming its successor or its retirement, and an unknown type rejects with
   *  the one vocabulary list. */
  #parseTypeKey(raw: string): string {
    const key = SCHEMA_TYPE_KEYS[raw];
    if (key !== undefined) return key;
    const retired = retiredDocTypeSpellingOf(raw);
    if (retired === null) {
      throw new InvalidArgumentError(
        this.#translate("cli.error.retiredDocTypeNoSuccessor", { raw }),
      );
    }
    if (retired !== undefined) {
      throw new InvalidArgumentError(
        this.#translate("cli.error.retiredDocType", { raw, type: retired }),
      );
    }
    throw new InvalidArgumentError(
      this.#translate("cli.error.unknownSchemaType", {
        raw,
        available: SCHEMA_PRIMARY_KEYS.join(", "),
      }),
    );
  }

  /** The `type` argument's description — the primary vocabulary, single-sourced from the
   *  alias table. */
  #argumentDescription(raw: string): string {
    return raw === "type"
      ? this.#translate("cli.help.schemaTypeArgument", {
          types: SCHEMA_PRIMARY_KEYS.join(" | "),
        })
      : "";
  }

  /** One command or leaf declaration's catalog text — the declared key resolved with the one
   *  interpolation parameter the command rows carry. */
  #commandText(key: string): string {
    return this.#translate(key, { max: MAX_TASKS_PER_WAVE });
  }
}

/** The shape row's executor, as the builder reads it (a local alias so the cast above stays
 *  one line). */
type ShapeParse = (raw: string, row: ChannelArgRow) => string;

/** The program flag a `pure` command accepts at parse time — `ScopeGuard`'s request. */
export interface ScopeRequest {
  /** The command path the caller typed (`board` · `base set` · `schema get`). */
  readonly commandPath: string;
  /** Whether the program `--dry-run` flag was given. */
  readonly dryRun: boolean;
}

/**
 * ScopeGuard — the pure commands' `--dry-run` rejection. Invariant: the row set is
 * `SCOPE_ROWS` and every row answers the SAME usage member, so a refusal can never name a
 * reason of its own invention.
 */
export class ScopeGuard {
  readonly #rows: ReadonlyMap<string, string>;

  constructor(rows: readonly ScopeRow[] = SCOPE_ROWS) {
    this.#rows = new Map(rows.map((row) => [row.commandPath, row.flag]));
  }

  /** The rejection one request earns, or null when the command takes the flag. */
  rejectionOf(request: ScopeRequest): Usage | null {
    if (this.#rows.get(request.commandPath) === undefined) return null;
    if (!request.dryRun) return null;
    const reason: UsageReason = { kind: "dry-run-scope", command: request.commandPath };
    return { kind: "usage", reason };
  }
}
