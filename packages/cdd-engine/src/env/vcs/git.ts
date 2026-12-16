// packages/cdd-engine/src/env/vcs/git.ts
// The git read face: the three judgments the engine needs from the repository — whether
// the working tree is clean, its current HEAD and the commits a range added.
//
// Every read is FAIL-OPEN on the boundary the engine cares about: a non-repo, a missing
// branch or an unreadable git answers the declared empty value (null / false / []) and
// never throws across the seam. The two "cannot tell" shapes stay distinct from the
// "nothing there" shapes — a readable range with no commit is `[]`, an absent base is
// `[]` too — because collapsing them would let a round claim it touched nothing when the
// engine in fact could not read.
//
// The class is stateless: construction is cheap and collaborators receive it injected.
// `RepoRoot.of` resolves the repository root through its own `git rev-parse` read and
// stays outside this class.

import { execa } from "execa";

/** One commit as the engine records it — the sha and the subject line. */
export interface GitCommit {
  /** The commit sha. */
  readonly sha: string;
  /** The commit subject line. */
  readonly subject: string;
}

/**
 * GitClient — the engine's git read adapter. Invariant: no method throws, and every
 * "cannot tell" answer stays distinguishable from an empty one.
 */
export class GitClient {
  /** The working directory the engine runs in — the default basis of every read. */
  readonly #cwd: string;

  constructor(cwd: string) {
    this.#cwd = cwd;
  }

  /** Whether the working tree is clean — `git status --porcelain` = "". The workspace
   *  publishes its own keep-out marker, so the engine's run artifacts never read as
   *  uncommitted user work; the gate refuses genuinely dirty USER changes only. A
   *  non-repo counts dirty (the CDD flow needs git). */
  async isClean(cwd: string = this.#cwd): Promise<boolean> {
    try {
      const { stdout } = await execa("git", ["status", "--porcelain"], { cwd });
      return stdout.trim() === "";
    } catch {
      return false;
    }
  }

  /** The current HEAD sha; null outside a repo or on a branch with no commit yet (a
   *  present fact only, never a fabricated ref). */
  async head(cwd: string = this.#cwd): Promise<string | null> {
    try {
      const { stdout } = await execa("git", ["rev-parse", "HEAD"], { cwd });
      return stdout.trim() || null;
    } catch {
      return null;
    }
  }

  /** The commits added after `base`, oldest first. An absent base or an unreadable repo
   *  answers the empty list (fail-open: a diagnostic fact never breaks a record). */
  async commitsSince(base: string | null, cwd: string = this.#cwd): Promise<readonly GitCommit[]> {
    if (base === null) return [];
    try {
      const { stdout } = await execa("git", ["log", "--format=%H%x00%s", `${base}..HEAD`], {
        cwd,
      });
      return stdout
        .split("\n")
        .filter((line) => line !== "")
        .map((line) => {
          const [sha = "", ...rest] = line.split("\0");
          return { sha, subject: rest.join("\0") };
        });
    } catch {
      return [];
    }
  }
}
