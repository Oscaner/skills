# @oscaner-skills/cdd-engine

[English](README.md) | [中文](README.zh-CN.md)

The `cdd` CLI — the task runner, document and branch reviewer, and harness dispatcher behind the kairos `cdd-dev` skill. Published standalone, so the engine can be installed and driven on its own.

## What this package is

The engine owns the mechanics a phase cannot be trusted to remember. It runs the implement / review / fix rounds of the CDD workflow against a plan, dispatches each round to the host harness CLI through its embedded harness registry, judges the round's terminal verdict, records it, and derives the next hop from the evidence rather than from the child's exit code. It also reads and writes the `base` artifact and renders the progress board. Consumed by the [kairos plugin](https://www.npmjs.com/package/@oscaner-skills/kairos)'s `cdd-dev` skill, and usable straight from a terminal.

## Installation

Requires Node.js `>= 24` (the CLI runs its TypeScript entry through native type stripping).

```bash
# global CLI (provides the `cdd` binary)
npm install -g @oscaner-skills/cdd-engine

# or as a dependency
npm install @oscaner-skills/cdd-engine
```

## CLI

Global option: `--dry-run` — preview the next dispatch step and the artifacts it expects, with zero repo writes and no round consumed (the wave · branch · spec · plan work commands and init).

| Subcommand | Usage | Purpose |
|------------|-------|---------|
| `spec` | `cdd spec check <path>` · `cdd spec review <path>` · `cdd spec fix <path> [--reviews <path>]` · `cdd spec board <path>` · `cdd spec schema [target]` | Judge, review, fix, board or scaffold one spec document |
| `plan` | `cdd plan check <path>` · `cdd plan review <path>` · `cdd plan fix <path> [--reviews <path>]` · `cdd plan board <path>` · `cdd plan schema [target]` · `cdd plan base get <path>` · `cdd plan base set <path> --base <branch> --source <source> [--force]` | Judge, review, fix, board or scaffold one plan document, and read or write its `base.json` artifact |
| `decision` | `cdd decision land <path>` · `cdd decision check <path>` · `cdd decision board <path>` · `cdd decision schema [target]` | Land one decision record — judge it, then freeze its whole-file digest in `.kairos/decisions.json` — and read its check, board or schema face |
| `wave` | `cdd wave implement --tasks <ids> --plan <path>` · `cdd wave review [--tasks <ids>] --plan <path>` · `cdd wave fix [--tasks <ids>] --plan <path> [--reviews <path>]` | Run one work round on a wave group — implement, review or fix |
| `branch` | `cdd branch review --plan <path>` · `cdd branch fix --plan <path> --reviews <path>` | Run one work round on the branch tree — review or fix |
| `prune` | `cdd prune` | Scan expired documents and phase workspaces for retirement (a read: no round, no lock, no record, no deletion option) |
| `init` | `cdd init --harness=<claude\|pi> [--update] [--include-recommends]` | Install or update the kairos plugin set for a harness (repo-independent, streams inherited) |

Use `cdd <group> <leaf> --help` for a command's full option list (for example `cdd wave review --help` names `--tasks` / `--plan` / `--cutover`). `cdd --version` prints the version of the installed engine — like `cdd --help`, it answers before any command runs, in any directory, including one that is not a repository. In a terminal, when a newer version has been published, it also prints one line to stderr after the version line, naming that version. Set `CDD_NO_UPDATE_CHECK=1` to switch that hint off.

### Review criteria

The two code faces and the two document faces each read the branch file their group selects, which ships with the `kairos` plugin: the code faces read `kairos:cdd-code-review` (its entry plus `branches/wave.md` · `branches/branch.md`), the document faces read `kairos:cdd-docs-review`.

| Group | Where its criteria live |
|-------------------|-------------------------|
| `wave`, `branch` (the node shapes) | `branches/wave.md` · `branches/branch.md`, in the installed `kairos:cdd-code-review` |
| `plan` (the plan document) | `branches/plan.md`, in the installed `kairos:cdd-docs-review` |
| `spec` (the spec document) | `branches/spec.md` |

Every review prompt carries the target type and the pointer to its criteria home, never that type's criteria prose, its calibration, its node order or its lens words — those live in the branch file of whichever procedure the round dispatches to (`kairos:cdd-code-review` for the code faces, `kairos:cdd-docs-review` for the document faces), and the name is the whole selector: the round context's `TARGET_TYPE` cell, the branch file's name and the procedure's branch are the same string, so there is no mapping table to keep in step. Each branch file opens by naming the type it serves, so a mismatched pair reads as a missing branch rather than as a document that passed. Upgrade this package and `@oscaner-skills/kairos` in the same batch: an engine newer than the installed plugin dispatches a review face with the procedure pointer and the branch name, and nothing else to judge against.

### Decision records

`cdd decision land <path>` judges a `decision` document and writes its whole-file digest to `.kairos/decisions.json`; `cdd decision check <path>` compares a landed record against that ledger, and `cdd decision board <path>` renders the record's freeze face. A decision record is a doc-type with its own schema and skeleton (`cdd decision schema --output skeleton <target>`) and carries no review or fix round — the `decision` group has no `review` or `fix` leaf. The document root `docs/kairos/` and `.kairos/` are not tracked in git, so the freeze protects against accidental edits inside the same working copy — it is not tamper-proof; on the tracked arm, git itself is the endorsement.

### Fix dispositions

A fix round answers the requesting review handoff finding by finding: one disposition per finding, keyed by the finding's one-based ordinal in the requesting carrier's `findings` array (`"1"`, `"2"`, …) or by its `summary` text verbatim, and valued `{ "status": "fixed" | "rejected", "reason"?: "…" }` (`rejected` requires the reason). The map rides the round's own work carrier under `dispositions`. One row answers one finding: when two findings resolve to the same key — the same summary, or a summary that spells another finding's ordinal — neither is covered and the refusal names the pair. A missing slot, a key set that differs from the input set, a key outside it, an unreadable review handoff, or a `rejected` without a reason fails the round. The review handoff stays read-only apart from appending a ruling line to its `notes`; its `findings` are never rewritten.

### Wave width

A wave carries at most three tasks (`MAX_TASKS_PER_WAVE`), enforced as a hard gate with two named refusals: `wave-too-wide` when the derived open wave is wider than the ceiling, and `too-many-tasks` when `--tasks` names more than the ceiling. Both name the offending task ids. The engine never splits, truncates or reorders a wave — the repair is the plan's shape: chain the extra tasks through `DependsOn` so the dependency layers narrow. A plan review reports the same shape as `wave-width-at-most-three`, so the defect is visible before the first dispatch. A partially closed batch can widen the derived frontier across two layers; that shape meets the same `wave-too-wide` refusal, never a silent trim.

### Round logs

Every dispatched round (`implement` / `review` / `fix`) pipes the child's stdout and stderr into one append-only log file per round — `.kairos/cdd/<slug>/logs/<stem>.log` — and never echoes that output on the engine's own face. The name is the round's report stem, so a re-dispatch carries its `-a{attempt}` suffix and never overwrites the first attempt's log. `--dry-run` dispatches nothing, so it writes no log. When the round itself is rejected or cut short, its `CDD_BLOCKED` line on stderr names that round's log path: diagnosing one round is one file away instead of an outside `ps` read. A pre-flight refusal (dirty tree · in-flight · doc contract) names no log — no round was ever dispatched.

An actually dispatched round also records the prompt bytes handed to the child at `.kairos/cdd/<slug>/prompts/<stem>.md`, under the same report stem as its `logs/<stem>.log`. The file holds exactly the prompt positional the child received — no title, metadata or extra newline. When a record with that stem already exists, the existing file keeps its bytes and the new record lands at `<stem>.<n>.md` (the smallest integer n ≥ 2). Only a real dispatch writes a prompt record: `--dry-run`, an empty prompt, a host-less tree, a gate refusal and an in-flight `held` write nothing and create no `prompts/` directory. A write failure is fail-open: dispatch proceeds, the exit code, round record and capsule route stay unchanged, no extra stderr line is printed, and a missing prompt file does not distinguish an older round from a failed write. The dispatch command carries the host's session-suppression flag — `--no-session-persistence` on claude and `--no-session` on pi — so a dispatched session leaves no transcript in the host session store.

### Review convergence

Convergence is decided by the findings' grades alone — any blocker sends the line back to fix and then to a re-review, warn-only findings are fixed and close without a re-review, and a review with zero findings approves.


### Round judgment

The engine, not the orchestrator, decides what happens next, and it decides from evidence:

- **Every dispatch closes with a verdict.** A round books a record even when it is blocked or times out, so "the round did nothing" is never a silent absence.
- **Completion is a criterion per verb, never the child's exit code.** `implement` must leave a commit, `review` must leave a findings carrier that validates, and `fix` must answer every finding of the request.
- **The next hop is derived, then printed with its reason.** Each run ends with its `next:` line and the reason line that follows it, and `cdd plan board <path>` renders that same judgment as a progress board.

## Migration

Document identity is the front-matter `slug:` key. This retired the file-name-derived identity: a **major breaking** change with **zero dual-read** — the retired keys are simply not read, and the retired entry form is not accepted.

- **Board entry is a document path.** `cdd spec board <path>` / `cdd plan board <path>` / `cdd decision board <path>` take the document's own path positionally, and each group renders the board of its own document.
- **Groups are named by what they take.** The retired `round` · `inspect` · `base` · `schema` group words are gone and every old form is an unknown command: implement / review / fix live under `wave` and `branch` (the two work-scope groups) and under `spec` / `plan` (the document groups), `check` / `board` / `schema` under each of the three document groups, and `base` under `plan`.
- **Identity is declared, not derived.** A document is keyed by the `slug:` its front matter carries — the file name carries no identity meaning at all. The retired path keys are no longer read (leaving one in place is inert, not an error); a plan resolves through the identity document sharing its `slug:` — the spec it plans — while a spec or a decision record is its own chain root.
- **Per-run workspaces follow the key.** The `.kairos/cdd/<slug>/` directory is keyed by the plan document's `slug:`. A directory left under a retired file-name-derived key is **not reused** by any run — no run resumes or migrates it. A reporting session's ledger scan still reads its records, so delete it by hand once you no longer need that history.

### Rulings sidecars written before this release

A fix dispatch reads the orchestrator's rulings from one sidecar whose name carries the reviewed round's cycle: `<line>-<op>-<n>.c<N>.rulings.md`, in the directory of the review carrier it answers. The sidecar is prose: the engine answers whether it exists and what its path is, and holds no opinion about what it says — no key set, no schema, no finding membership.

A sidecar written under a retired spelling — `<line>-<op>-<n>.rulings.json`, or the `<line>-<op>-<n>.c<N>.rulings.json` the release immediately before this one rendered — belongs to no artifact kind at all: the `.json` branch of the name grammar reads it as a draft stem with no round coordinate, so it attributes to nothing. Nothing stops: the file shows up as one unattributed observation, and the fix dispatch prints `INPUT_RULINGS: none`. A sidecar left unrenamed is therefore never read again — the round runs without it. The engine never moves and never rewrites an artifact, so the rename is a one-time action you run by hand:

```sh
# Move every sidecar in either retired spelling onto the prose name
# <line>-<op>-<n>.c<N>.rulings.md — taking <N> from the name's own tag when it carries one,
# and from the final carrier <line>-<op>-<n>.c<N>.json beside it otherwise.
find .kairos/cdd -mindepth 2 -maxdepth 2 -name '*.rulings.json' -type f | sort |
while IFS= read -r side; do
  target=""
  stem=${side%.rulings.json}
  case "$stem" in
    *.c[0-9]*) target="${stem}.rulings.md" ;;      # the previous engine's own spelling
    *) dir=$(dirname "$stem"); base=$(basename "$stem")
       carrier=$(find "$dir" -maxdepth 1 -name "$base.c[0-9]*.json" \
         ! -name '*.rulings.json' | sort | head -n 1)
       [ -n "$carrier" ] && target="${carrier%.json}.rulings.md" ;;
  esac
  [ -n "$target" ] || continue
  [ -e "$target" ] && continue                    # never clobber an already-renamed sidecar
  mv -n "$side" "$target"
done
```

Both listings come from `find` rather than from a shell glob, because the two shells disagree about an unmatched one: `bash` and `sh` keep it as a literal, while `zsh` — the default shell on macOS — aborts the enclosing loop on it. The glob form would therefore rename nothing from the first sidecar that has a retired spelling and no final carrier beside it, and print no more than one line that scrolls away.

**Re-judge after the rename.** The engine no longer compares the sidecar against anything, so nothing downstream will tell you whether what it says is still true. Run the same dispatch with `--dry-run`, confirm `INPUT_RULINGS` names the renamed file rather than `none`, and read the prose against the findings it answers: repairing what it says is the orchestrator's work, and the engine only reports the path.

## Development

The package lives in the [Oscaner/skills](https://github.com/Oscaner/skills) monorepo at `packages/cdd-engine` (TypeScript, emitted with `tsc -p tsconfig.build.json`, tested with vitest; tests are colocated at `src/**/__tests__/**/*.test.ts`).

```bash
node packages/cdd-engine/src/bin.ts plan schema # invoke the engine source-direct from the working tree (Node ≥22.18 native type stripping)
pnpm --filter @oscaner-skills/cdd-engine test       # run the engine test suite
pnpm --filter @oscaner-skills/cdd-engine build      # tsc-emit the published dist/bin.js
```

During repository development the engine is invoked straight on the source entry (`node packages/cdd-engine/src/bin.ts`) — never through a global install or link, which can go stale. The repository's own conventions (gates, generated files, commit discipline) are in [`AGENTS.md`](../../AGENTS.md).

### i18n

Interactive messages are loaded from JSON catalogs at `locales/<locale>.json` in the published package, beside `dist/` — one file per locale, each a JSON object mapping a message key to an ICU message string. The loader resolves the root from its own module URL (`../../locales/`), which lands on the same package-root directory from both `src/` and `dist/`.

Candidate order: the package's own `locales/` root (a single candidate today). When the root is missing or unreadable, the loader reports every candidate path it tried.

## License

MIT
