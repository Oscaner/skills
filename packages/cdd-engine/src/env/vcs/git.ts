// packages/cdd-engine/src/env/vcs/git.ts
// The git read face: the two judgments the engine needs from the repository (where it
// is, and whether it is clean), the commit facts a dispatch records, and the one range
// filtered to one path that a round's own growth is measured by.
//
// Every read is FAIL-OPEN on the boundary the engine cares about: a non-repo, a missing
// branch or an unreadable git answers the declared empty value (null / false / []) and
// never throws across the seam. The two "cannot tell" shapes stay distinct from the
// "nothing there" shapes — a readable range with no change is `[]`, an absent base is
// `null` — because collapsing them would let a round claim it touched nothing when the
// engine in fact could not read.
//
// The class is stateless: construction is cheap and collaborators receive it injected.

import { simpleGit } from "simple-git";

/** One range's diff filtered to ONE path — the shape a round's own edit is read through.
 *  `changedLines` are the 1-based line numbers in the path's CURRENT version that a hunk
 *  covers; a pure deletion reports the line the hole sits at, because that is where a reader
 *  looks for what left. */
export interface PathDiff {
  readonly added: number;
  readonly removed: number;
  readonly changedLines: readonly number[];
}

/** One commit as the engine records it — the sha and the subject line. */
export interface GitCommit {
  /** The commit sha. */
  readonly sha: string;
  /** The commit subject line. */
  readonly subject: string;
}

/** One file as a REVISION holds it — three answers, and the two absences stay apart: a path
 *  the revision does not carry is `absent` (there is no byte to compare), while a repository
 *  the read could not open is `unreadable` (nothing was learned). Collapsing them would let a
 *  frozen block read as "unchanged" on a repository the engine could not see. */
export type RevisionFile =
  | { readonly kind: "text"; readonly value: string }
  | { readonly kind: "absent" }
  | { readonly kind: "unreadable" };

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

  /** The repo root (`git rev-parse --show-toplevel`); null outside a repo. */
  async topLevel(cwd: string = this.#cwd): Promise<string | null> {
    try {
      return (await this.#git(cwd).revparse(["--show-toplevel"])).trim() || null;
    } catch {
      return null;
    }
  }

  /** Whether the working tree is clean — `git status --porcelain` = "". The workspace
   *  publishes its own keep-out marker, so the engine's run artifacts never read as
   *  uncommitted user work; the gate refuses genuinely dirty USER changes only. A
   *  non-repo counts dirty (the CDD flow needs git). */
  async isClean(cwd: string = this.#cwd): Promise<boolean> {
    try {
      return (await this.#git(cwd).status()).isClean();
    } catch {
      return false;
    }
  }

  /** The current HEAD sha; null outside a repo or on a branch with no commit yet (a
   *  present fact only, never a fabricated ref). */
  async head(cwd: string = this.#cwd): Promise<string | null> {
    try {
      return (await this.#git(cwd).revparse(["HEAD"])).trim() || null;
    } catch {
      return null;
    }
  }

  /** The paths the commits after `base` touched — deduped and blank-free. Three facts,
   *  never two: a readable range with no change is `[]`; an absent base, a non-repo or an
   *  unreadable git is `null`. */
  async pathsSince(
    base: string | null,
    cwd: string = this.#cwd,
  ): Promise<readonly string[] | null> {
    if (base === null) return null;
    try {
      const raw = await this.#git(cwd).raw([
        "log",
        "--name-only",
        "--pretty=format:",
        `${base}..HEAD`,
      ]);
      const paths = raw
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line !== "");
      return [...new Set(paths)];
    } catch {
      return null;
    }
  }

  /** One range's diff, filtered to ONE path — the read a round's growth is measured by. THREE
   *  answers and they stay apart: a readable range answers its counts (zero included); an
   *  unreadable repo or an absent base answers null; and a path that is not in version control
   *  at HEAD answers null too, because an untracked file has no range to be measured over and
   *  a zero diff there would report it as unchanged. */
  async diffOf(base: string, target: string, cwd: string = this.#cwd): Promise<PathDiff | null> {
    try {
      const tracked = await this.#git(cwd).raw([
        "ls-tree",
        "-r",
        "--name-only",
        "HEAD",
        "--",
        target,
      ]);
      if (tracked.trim() === "") return null;
      const raw = await this.#git(cwd).raw(["diff", "--unified=0", `${base}..HEAD`, "--", target]);
      return GitClient.#diffOf(raw);
    } catch {
      return null;
    }
  }

  /** One file's bytes at one revision — the read a frozen block's two faces are compared
   *  through. THREE answers and the two absences stay apart: a readable revision answers the
   *  file's bytes; a path the revision does not carry answers `absent`; an absent revision, a
   *  non-repo or an unreadable git answers `unreadable`. Never throws across the seam. */
  async fileAt(rev: string, target: string, cwd: string = this.#cwd): Promise<RevisionFile> {
    try {
      const tracked = await this.#git(cwd).raw(["ls-tree", "-r", "--name-only", rev, "--", target]);
      if (tracked.trim() === "") return { kind: "absent" };
      const raw = await this.#git(cwd).raw(["show", `${rev}:${target}`]);
      return { kind: "text", value: raw };
    } catch {
      return { kind: "unreadable" };
    }
  }

  /** A hunk header — `@@ -a,b +c,d @@`. The NEW side's start and count are the only cells the
   *  line numbers are read from; the old side answers nothing a caller here asks. */
  static readonly HUNK = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/;

  /** The counts and the covered line numbers of one `--unified=0` diff. The body walk starts at
   *  the FIRST hunk, so the `+++` / `---` file headers above it never read as a changed line. */
  static #diffOf(raw: string): PathDiff {
    let added = 0;
    let removed = 0;
    let inHunk = false;
    const changed = new Set<number>();
    for (const line of raw.split("\n")) {
      const hunk = GitClient.HUNK.exec(line);
      if (hunk !== null) {
        inHunk = true;
        const start = Number(hunk[1]);
        const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
        // A hunk that only REMOVES new lines (count 0) still points at the line the hole sits
        // at, so the reader of that region is told where the document moved.
        for (let offset = 0; offset < Math.max(count, 1); offset += 1) changed.add(start + offset);
        continue;
      }
      if (!inHunk) continue;
      if (line.startsWith("+")) added += 1;
      else if (line.startsWith("-")) removed += 1;
    }
    return {
      added,
      removed,
      changedLines: [...changed].sort((left, right) => left - right),
    };
  }

  /** The commits added after `base`, oldest first. An absent base or an unreadable repo
   *  answers the empty list (fail-open: a diagnostic fact never breaks a record). */
  async commitsSince(base: string | null, cwd: string = this.#cwd): Promise<readonly GitCommit[]> {
    if (base === null) return [];
    try {
      const log = await this.#git(cwd).log({ from: base, to: "HEAD" });
      return log.all.map((entry) => ({ sha: entry.hash, subject: entry.message }));
    } catch {
      return [];
    }
  }

  /** The git handle of one directory — the single construction point. */
  #git(cwd: string) {
    return simpleGit({ baseDir: cwd });
  }
}
