# @oscaner-skills/skill-anatomy

The shared test-utility package consumed by the plugin suites to judge skill anatomy. It provides the parsing and judgment mechanisms and the injectable contract/profile types; it carries no repository-specific skill rules and no concrete contract.

## What it provides

- **`SkillAnatomyContract`** — the structure grammar (sections, node elements, discipline fields, digraph syntax, front-matter rule, host-command patterns, diagnostic wording).
- **`SkillProfile`** — the consumer's plugin-specific data: roster, discipline family records (`{ title, carriers }` per family id, the carriers naming the skills that owe that family), authority members, author bootstrap entries, edge-condition words, and `growthBoundary`.
- **`SkillAnatomyCheck`** — the orchestrating check: discovers the live skills under a skills root, runs every judgment over each skill, and returns the aggregated findings (empty means pass).

`src/index.ts` is a pure public gate over the mechanism modules:

| Module | Responsibility |
|---|---|
| `contract.ts` | Contract, profile and result types |
| `source.ts` | Front-matter, section, digraph and node parsing |
| `document.ts` | Document-level judgments (titles, headings, sections, front matter, consumer purity) |
| `disciplines.ts` | Discipline, family, carrier, authority and family-equality judgments |
| `digraph.ts` | Node completeness, family shape and edge-condition judgments |
| `growth.ts` | Growth-boundary findings driven by `SkillProfile.growthBoundary` |
| `check.ts` | `SkillAnatomyCheck` orchestration and static predicate facades |

## Repository contract

`packages/skill-anatomy` is a reusable test toolkit, not the home of this repository's skill conventions. The concrete `SkillAnatomyContract` constants are held by each consumer package inside its local test tree, beside the consumer profiles:

- [`packages/kairos/tests/anatomy-contract.ts`](../kairos/tests/anatomy-contract.ts) (`KAIROS_ANATOMY`) and [`packages/kairos/tests/anatomy-profile.ts`](../kairos/tests/anatomy-profile.ts)
- [`packages/lexis/tests/anatomy-contract.ts`](../lexis/tests/anatomy-contract.ts) (`LEXIS_ANATOMY`) and [`packages/lexis/tests/anatomy-profile.ts`](../lexis/tests/anatomy-profile.ts)

Every parser, predicate and `SkillAnatomyCheck` constructor takes the concrete `SkillAnatomyContract` explicitly; the package exports no default contract and no concrete contract value such as `KAIROS_ANATOMY` or `LEXIS_ANATOMY`. `growthBoundary` (`nodeLimit`, `edgeLimit`, optional `crossings`) belongs to `SkillProfile`, so the repository's limits and crossing rationales live on the owning profile rather than in the package.

A discipline family record is keyed by its family id and carries `{ title, carriers }`: the title is the `### ` discipline text verbatim and the carriers are the skills that owe that family. A discipline's identity is therefore the `(skill, title)` pair, so one title may belong to two families whose carriers are disjoint; a title resolving to no family record or to more than one for the same skill is a finding.

## Usage

```ts
new SkillAnatomyCheck(profile, skillsRoot, anatomy).check();
```

The package tests use a generic probe contract, so the mechanism is tested independently of any consumer's names or paths. The repository-level invariants (one contract home, package purity, explicit contract parameters) live in [`scripts/__tests__/skill-anatomy-invariants.test.ts`](../../scripts/__tests__/skill-anatomy-invariants.test.ts).

## Development

```bash
pnpm -C packages/skill-anatomy test
pnpm exec vitest run scripts/__tests__/skill-anatomy-invariants.test.ts
```

Package-specific agent rules live in [`AGENTS.md`](AGENTS.md).

## License

MIT
