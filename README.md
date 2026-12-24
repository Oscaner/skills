# oscaner-skills

[English](README.md) | [中文](README.zh-CN.md)

[![PR Validate](https://github.com/Oscaner/skills/actions/workflows/pr-validate.yml/badge.svg)](https://github.com/Oscaner/skills/actions/workflows/pr-validate.yml)
[![npm](https://img.shields.io/npm/v/@oscaner-skills/kairos?label=kairos)](https://www.npmjs.com/package/@oscaner-skills/kairos)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**A cdd-first methodology: continuously-discovered development as the core discipline, AI coding skills as the distribution vehicle.**

This repository is both the home of that methodology and the vehicle that distributes it. The discipline is encoded as skills, released as installable plugins, consumable across multiple AI coding harnesses (verified on **Claude Code** and **Pi**), and driven by the `cdd` engine.

## What this is

A marketplace that packages AI coding skills as installable plugins, plus the engine those skills run on. Each package README is the entry point for that package's surface:

- **[`packages/kairos/`](packages/kairos/README.md)** — the `cdd-*` skill family: the design → spec → plan → dev → close chain, `cdd-docs-review`, `cdd-docs-fix`, `cdd-prune`, and the installable plugin. The CDD philosophy and five-stage flow live there.
- **[`packages/lexis/`](packages/lexis/README.md)** — the `lexis-*` writing skill family: the shared prose rulebook and polishing workflow plus genre layers.
- **[`packages/cdd-engine/`](packages/cdd-engine/README.md)** — the standalone `cdd` CLI: round execution, document and branch review, harness dispatch, and progress inspection.
- **[`packages/skill-anatomy/`](packages/skill-anatomy/README.md)** — the shared skill-anatomy test-utility toolkit consumed by the plugin suites.

First-party plugins are built here and published by us; upstream plugins are installed from their own publishers and referenced by orchestrators as `/plugin:skill` (for example `/mattpocock-skills:grilling`).

## Get started

Requires Node ≥ 24 — the engine runs its TypeScript entry through native type stripping — and the harness CLI on `PATH`.

### What gets installed

`cdd init` installs the plugin set **in order**, through the harness's own command channel (`claude plugin *` / `pi *`):

| Plugin | Source |
|--------|--------|
| **kairos** | First-party — [`packages/kairos/`](packages/kairos/), published as [`@oscaner-skills/kairos`](https://www.npmjs.com/package/@oscaner-skills/kairos). The `cdd-*` skills plus the CDD engine |
| **mattpocock-skills** | Upstream — [mattpocock/skills](https://github.com/mattpocock/skills). Precision tools: `grilling`, `tdd` |

Package installation details, versioning and manual per-harness commands live in the [kairos README](packages/kairos/README.md#installation), the [cdd-engine README](packages/cdd-engine/README.md) and the [lexis README](packages/lexis/README.md).

### Standalone first-party plugins

`lexis` is a standalone first-party plugin and is **not** installed by `cdd init`. Install it separately:

| Plugin | Install |
|--------|---------|
| **lexis** | Claude Code: `claude plugin marketplace add oscaner/skills`, then `claude plugin install lexis@oscaner-skills` · Pi: `pi install npm:@oscaner-skills/lexis` |

### First run

```bash
npx -y @oscaner-skills/cdd-engine@latest init --harness=claude
npx -y @oscaner-skills/cdd-engine@latest init --harness=pi
```

Re-run with `--update` to refresh an existing install, or install `cdd` globally (`npm i -g @oscaner-skills/cdd-engine`) to drop the prefix. Then invoke the first orchestrator — `/kairos:cdd-design` — and follow the engine's `next:` line.

## How it is built

```
packages/
├── kairos/         # plugin: cdd-* skills
├── lexis/          # plugin: lexis-* writing skills
├── cdd-engine/     # @oscaner-skills/cdd-engine — the cdd CLI
└── skill-anatomy/  # @oscaner-skills/skill-anatomy — skill-anatomy test toolkit
templates/          # the issue-body template behind this repo's issue forms
```

Each package README owns its layout, installation and usage details; package-specific agent rules live beside each package in its `AGENTS.md`. The marketplace is **package-as-source**: metadata lives in each first-party `package.json#oscaner`, and one emit step derives every product, so a manifest can never disagree with the package it describes.

```
package.json#oscaner → pnpm run emit → marketplace/source.json
                                    → .claude-plugin/ manifests
                                    → .github/ISSUE_TEMPLATE/
```

Architecture and the developer/engine journey are maintained as bilingual, checked diagrams — open the [diagram index](docs/diagrams/index.html) and switch language in the header:

- [Architecture (EN)](docs/diagrams/architecture.en.html) · [架构（中文）](docs/diagrams/architecture.zh-CN.html)
- [Developer & engine journey (EN)](docs/diagrams/journey.en.html) · [开发者与引擎旅程（中文）](docs/diagrams/journey.zh-CN.html)
- [NEXT-loop & round judgment (EN)](docs/diagrams/next-loop.en.html) · [NEXT 循环与轮次判定（中文）](docs/diagrams/next-loop.zh-CN.html)

## Documentation

- [`packages/kairos/README.md`](packages/kairos/README.md) — skills, install, quick start, harness table
- [`packages/lexis/README.md`](packages/lexis/README.md) — writing skills, install, installation contract
- [`packages/cdd-engine/README.md`](packages/cdd-engine/README.md) — the `cdd` CLI reference and round judgment
- [`packages/skill-anatomy/README.md`](packages/skill-anatomy/README.md) — the skill-anatomy test toolkit and its repository contract
- [`.changeset/README.md`](.changeset/README.md) — versioning and release flow
- [`docs/diagrams/README.md`](docs/diagrams/README.md) — the diagrams and how to regenerate them
- [`AGENTS.md`](AGENTS.md) — repository conventions for coding agents (`CLAUDE.md` is a symlink to it)

## Contributing

Node 26 (`.nvmrc`) and pnpm 12.18.0 (`packageManager`) — run `fnm use` first if you use fnm.

```bash
pnpm install
pnpm run emit       # regenerate the derived products from package.json#oscaner
pnpm run validate   # the full gate
```

`pnpm run validate` holds the whole assertion surface: emit freshness, the package test suites, typecheck for every package, a built-`dist` smoke check, package version sync, and zero module-level bare functions. Changing behaviour in any first-party package also owes a changeset; the version tracks the methodology contract, so a consumer-visible byte change is still a minor, and `major` is machine-banned. Adding a first-party plugin means creating `packages/<name>/package.json` with an `oscaner` field, running `pnpm run emit`, and adding a changeset.

Engine work calls the local source rather than the published release: `node packages/cdd-engine/src/bin.ts <subcommand>`. Focused commands, the generated-file inventory and the commit conventions are in [`AGENTS.md`](AGENTS.md). `develop` is the integration branch; production releases flow `develop → main`.

## License

First-party code (`kairos`, marketplace tooling): [MIT](LICENSE).
