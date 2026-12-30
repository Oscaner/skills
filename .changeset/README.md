# Changesets

We use [changesets](https://github.com/changesets/changesets) to manage releases for the first-party packages **`@oscaner-skills/kairos`**, **`@oscaner-skills/cdd-engine`**, **`@oscaner-skills/lexis`** and **`@oscaner-skills/skill-anatomy`** (independent semver per package). `@oscaner-skills/kairos` and `@oscaner-skills/cdd-engine` ship as one release batch; `@oscaner-skills/lexis` and `@oscaner-skills/skill-anatomy` each follow their own independent version line. They are workspace packages under `packages/`; a package releases when a changeset names it.

**Integration branch:** `develop` — feature PRs merge here and accumulate `.changeset/*.md` files.

**Release branch:** `main` — configured as `baseBranch` in [config.json](config.json). Version PRs, tags, and GitHub Releases happen only on `main`.

## When to add a changeset

Run `pnpm changeset` when you change behavior or wiring under `packages/kairos/`, `packages/cdd-engine/`, `packages/lexis/` or `packages/skill-anatomy/`. Version bumps are computed by the native `changeset version`, run by the changesets/action on the Version PR:

- `@oscaner-skills/kairos` → plain semver bump (patch / minor / major per the changeset's declared type)
- `@oscaner-skills/cdd-engine` → plain semver bump (patch / minor / major per the changeset's declared type)
- `@oscaner-skills/lexis` → plain semver bump on its independent version line (patch / minor / major per the changeset's declared type)
- `@oscaner-skills/skill-anatomy` → plain semver bump on its independent version line (patch / minor / major per the changeset's declared type)

## Version scheme

Every first-party package — `@oscaner-skills/kairos`, `@oscaner-skills/cdd-engine`, `@oscaner-skills/lexis` and `@oscaner-skills/skill-anatomy` — follows plain semver, bumped independently of each other:

- `0.1.0` → `0.1.1` for a `patch` changeset
- `0.1.1` → `0.2.0` for a `minor` changeset

**Bump-type criterion (2026-11-03 · D74, revised 2026-12-30):** the version tracks the **methodology contract**, not byte-level CLI compatibility. While the CDD flow itself is unchanged (design → spec → plan → dev → close, severity-graded convergence, the gate and `next:` faces), even a consumer-visible breaking byte change — a flag, a `--type` word, a rendered literal — is a **minor**. `major` is for a change to the methodology itself and must carry a `Methodology:` body line naming that change. A breaking byte change still owes the pin re-anchoring and the consumer-surface sweep; that is change discipline, not a version level. The criterion is machine-guarded: `scripts/__tests__/changeset-levels.test.ts` fails the root suite if any `.changeset/*.md` declares no level at all, or declares `major` without a `Methodology:` line, so a major cannot slip into a release without its declaration.
- cdd-engine (`0.1.0` baseline + accumulated majors) → **`1.0.0` first stable release** — modern changesets do not fold a 0.x major into a minor, so `semver.inc("0.1.0", "major") = "1.0.0"` (no 2.0.0 jump)

`package.json` is the version single source of truth (SOT) for each package; kairos's version is re-stamped into its per-harness emit products (`.claude-plugin/plugin.json`, `marketplace/source.json`, and the emitted marketplace manifests) by `pnpm run emit`. cdd-engine has no emit products; its version lives in its own `package.json` (with `CHANGELOG.md` once first released).

## Release flow

1. Add a changeset in your PR (if needed) and merge to **`develop`**
2. Open a PR **`develop → main`**
3. Merge to **`main`** → [release.yml](.github/workflows/release.yml) opens a Version PR targeting **`main`**: changesets/action runs `pnpm exec changeset version && pnpm run emit` — the native version consumes the changesets, bumps the affected packages' `package.json` versions and writes their CHANGELOGs, and `emit` re-stamps the kairos emit products so version-sync stays green on the Version PR
4. Merge the Version PR on **`main`** → push again, now in publish mode (`hasChangesets=false`): `changeset publish` builds and publishes the first-party packages with bumped versions to npm; then the `release-plugin` matrix job pushes a git tag + GitHub Release for each package whose current version is newer than its latest git tag (`kairos@{version}` / `cdd-engine@{version}` / `lexis@{version}` / `skill-anatomy@{version}`, judged by git-tag vs package.json semver; an empty tag list = first release → versioned)
5. When `main` is ahead of `develop`, an automated **`main → develop`** sync PR opens — merge it manually to align `develop` with the released version

Version mode (merging to `main` while opening a Version PR — `hasChangesets=true`): `release-plugin` and `sync-develop` do not run; publish, tags, and GitHub Releases are deferred to the next publish-mode push after the Version PR merges.

## Release wiring essentials (P4.2 first release, 2026-09-27)

Ten hard-won wiring constraints for anyone touching [release.yml](.github/workflows/release.yml) / the npm auth surface:

- **changesets/action v2 inputs are renamed** — use `version-script`, `publish-script`, `commit-message`, `pr-title`, `create-github-releases`. The old `version:`/`publish:`/`commit:`/`title:` names hard-fail in v2 ("The following inputs have been renamed").
- **No `&&` inside `version-script`** — the action tokenizes the script by spaces and feeds the tail to `changeset version` as unused args (`CACError: Unused args`). Wrap compounds in a root npm script (`ci:version` = `changeset version && pnpm run emit`).
- **npm auth = `actions/setup-node`, not a committed `.npmrc`** — give setup-node a `registry-url` and set `NODE_AUTH_TOKEN`; it writes a job-scoped, untracked `.npmrc` with the literal token. A committed project `.npmrc` with `${NPM_TOKEN}` interpolation is refused by pnpm (hardened against secret leakage) — the publish dies anonymously with `E404 PUT /@scope/package - Not found` for a new scoped package, indistinguishable from a permission error (this blocked P4.2's first release across several token swaps).
- **The action's output is `has-changesets`** (kebab-case, v2) — the downstream `release-plugin` / `sync-develop` `if:` conditions read the job output wired to it; using the old `hasChangesets` name silently SKIPS tags/Releases/sync while the publish itself succeeds (packages land on npm, the release tail is missing).
- **No hand-pinned versions in shipped docs** — the root README plugin table must not carry a literal version: it drifts on the versioned tree and red-lights a consistency probe on every Version PR. Version single source = `package.json` → emit products → npm.
- **`changeset publish` must carry `--no-git-tag`** (2026-10-16) — `changeset publish` tags by default (`options?.gitTag ?? true`), emitting a **scoped** tag `<pkg-name>@<version>` (`@oscaner-skills/kairos@1.0.0`). The `release-plugin` matrix is the sole tag owner and emits the **bare** form (`kairos@<version>` / `cdd-engine@<version>` / `lexis@<version>` / `skill-anatomy@<version>`), so leaving both on yields **two tags per package** on every release. `release.yml`'s `publish-script` therefore reads `pnpm exec changeset publish --no-git-tag` — the action whitespace-tokenizes the string (`@actions/exec` `argStringToArray`), so the trailing flag reaches the CLI. If a scoped tag ever reappears, this flag has been dropped.
- **npm 11 may stage a publish instead of completing it** (2026-11-05) — with a 2FA-gated account npm can put the version in a staging area, so the run prints `Successfully published` while `npm view <pkg>@<version>` still 404s. **Registry propagation lag looks identical and is far more common** (P30, 2026-11-09: `cdd-engine@4.8.0` resolved in about a minute while `kairos@1.6.0` stayed 404 for four more before resolving on its own) — so poll `registry.npmjs.org` for a few minutes and only suspect staging when the version is still absent after that; approving a stage that never existed is the cost of guessing wrong; a second attempt then fails with `409 Conflict · Cannot publish over previously staged version`. Do not re-run the release blindly: check `npm stage list`, approve the staged version (or just wait for it to land) and only re-run once the version resolves — a re-run after it lands succeeds, because `changeset publish` then reports the package as already published. Note the red run stays attached to `main`'s commit and will block the automated `main → develop` sync PR until it is green.
- **`format: false` is load-bearing in `.changeset/config.json`** (2026-12-07) — `@changesets/cli` 3.1 formats CHANGELOGs through `@changesets/format`, which shells out to `pnpm exec @biomejs/biome …` while that package's bin is named `biome`, so `changeset version` dies with `ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL` and the release never reaches publish. `format: false` is the supported switch (the config schema lists it); re-enable it only when the formatter's bin resolves.
- **`cdd-engine` and `kairos` release in lockstep** (2026-12-07) — the dispatch frame's cell tokens are a wire format between the two packages: the engine writes them and the installed plugin's procedures read them. A newer engine beside an older plugin does not fail loudly — the round is handed a cell its procedure does not name and guesses from context, which is the one silent failure this project can ship. Both `@oscaner-skills/cdd-engine` and `@oscaner-skills/kairos` are published from the same Release PR and upgraded to the same version in one batch; never ship one without the other.
- **The bot-created PRs need their checks approved** — `changeset/action` and `sync-develop` both open their PRs with `GITHUB_TOKEN`, so `pull_request` runs arrive as `action_required` (or, for the sync branch, as a 0-job failure); approve the run and the seven required checks run normally. Nothing about this needs a token change.

See [CLAUDE.md](../CLAUDE.md) and [README.md](../README.md) for full details.
