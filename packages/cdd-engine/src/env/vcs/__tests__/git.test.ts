// packages/cdd-engine/src/env/vcs/__tests__/git.test.ts
// The vcs segment's pins:
//   · the three git reads — the status, the HEAD and the commit range — each answers on a
//     real repository, and the status read is pinned on both a clean and a dirty tree;
//   · every read is fail-open: outside a repository the status counts dirty and HEAD is
//     null, never a throw; an absent base or unreadable repository is the empty commit list;
//   · the plan source answers a plan's BYTES by the identity its document declares, an
//     ambiguous set when two documents declare it, and absence otherwise — never a
//     derived file name. The retired git helpers (top-level, path range, diff, file read)
//     are absent from the face: only the three reads above remain.

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DOC_ROOT_SEGMENTS, docRootsOf } from "../../paths/doc-roots.ts";
import { type RepoPath, RepoRoot } from "../../paths/root.ts";
import { NodeDirectoryListing, SlugIndex } from "../../paths/slug-index.ts";
import { GitClient } from "../git.ts";
import { planSourceOf } from "../plan-source.ts";

/** The temp roots this file made, removed after every case. */
const created: string[] = [];

/** Run git in one directory, failing loudly when the fixture setup broke. */
const git = (cwd: string, args: readonly string[]): void => {
  const result = spawnSync(
    "git",
    ["-c", "user.email=pin@example.com", "-c", "user.name=pin", ...args],
    { cwd, encoding: "utf8" },
  );
  if (result.status !== 0) throw new Error(`git ${args.join(" ")}: ${result.stderr}`);
};

/** A fresh temp directory. */
const tempDir = (prefix: string): string => {
  const directory = realpathSync(mkdtempSync(path.join(tmpdir(), prefix)));
  created.push(directory);
  return directory;
};

/** A temp directory initialised as a git working tree. */
const tempRepo = (prefix: string): string => {
  const directory = tempDir(prefix);
  git(directory, ["init", "-q"]);
  return directory;
};

/** One committed file — the fixture that makes a repository non-empty. */
const seed = (repo: string, name: string, text: string): void => {
  writeFileSync(path.join(repo, name), text, "utf8");
  git(repo, ["add", name]);
  git(repo, ["commit", "-q", "-m", `add ${name}`]);
};

/** Write one plan document (a `slug:`-declaring head, enough for the path index). */
const writePlan = (repo: string, name: string, slug: string): void => {
  const directory = path.join(repo, DOC_ROOT_SEGMENTS.plans);
  mkdirSync(directory, { recursive: true });
  writeFileSync(path.join(directory, name), `---\nslug: ${slug}\n---\n\n# plan\n`, "utf8");
};

/** The declared-slug reader the index is scanned with. */
const slugOf = (text: string): string | null => {
  for (const line of text.split("\n")) {
    if (line.startsWith("slug:")) return line.slice("slug:".length).trim();
  }
  return null;
};

/** The plan source of one repository, over its own scanned index. */
const plansOf = (repo: string) => {
  const root = RepoRoot.of(repo);
  const docs = docRootsOf(root);
  return planSourceOf({
    root,
    docs,
    index: SlugIndex.scan(root, docs, slugOf, new NodeDirectoryListing(root)),
  });
};

afterEach(() => {
  for (const directory of created.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("the git reads", () => {
  it("reads the status of a clean tree, a dirty one and a non-repository", async () => {
    const repo = tempRepo("vcs-status-");
    seed(repo, "a.txt", "a\n");
    expect(await new GitClient(repo).isClean()).toBe(true);
    writeFileSync(path.join(repo, "b.txt"), "b\n", "utf8");
    expect(await new GitClient(repo).isClean()).toBe(false);
    expect(await new GitClient(tempDir("vcs-nogit-status-")).isClean()).toBe(false);
  });

  it("answers the current HEAD sha, null outside a repository and null on an unborn branch", async () => {
    const repo = tempRepo("vcs-head-");
    const client = new GitClient(repo);
    // A repository with no commit yet has no HEAD to name: the read answers null, never a
    // fabricated ref.
    expect(await client.head()).toBeNull();
    seed(repo, "a.txt", "a\n");
    const first = await client.head();
    expect(first).toMatch(/^[0-9a-f]{40}$/);
    seed(repo, "b.txt", "b\n");
    const second = await client.head();
    expect(second).toMatch(/^[0-9a-f]{40}$/);
    expect(second).not.toBe(first);
    expect(await new GitClient(tempDir("vcs-head-nogit-")).head()).toBeNull();
  });

  it("answers the commits a range added, and the empty list on every unreadable boundary", async () => {
    const repo = tempRepo("vcs-commits-");
    seed(repo, "a.txt", "a\n");
    const client = new GitClient(repo);
    const base = await client.head();
    if (base === null) throw new Error("the fixture's seed commit has no head");
    seed(repo, "b.txt", "b\n");
    const head = await client.head();
    if (head === null) throw new Error("the fixture's edit commit has no head");
    expect(await client.commitsSince(base)).toEqual([{ sha: head, subject: "add b.txt" }]);
    // A readable range with no commit after the head is the empty list.
    expect(await client.commitsSince(head)).toEqual([]);
    // An absent base, a base that names no commit and a non-repository all answer the empty
    // list — fail-open never throws across the seam.
    expect(await client.commitsSince(null)).toEqual([]);
    expect(await client.commitsSince("no-such-sha")).toEqual([]);
    expect(await new GitClient(tempDir("vcs-commits-nogit-")).commitsSince(base)).toEqual([]);
  });
});

describe("the plan source", () => {
  it("answers a plan's bytes by the slug its document declares", () => {
    const repo = tempRepo("vcs-plan-");
    writePlan(repo, "unknown-name.md", "p1");
    const read = plansOf(repo).readFor("p1");
    expect(read.kind).toBe("text");
    if (read.kind !== "text") throw new Error("unreachable");
    expect(read.target).toBe(`${DOC_ROOT_SEGMENTS.plans}/unknown-name.md` as RepoPath);
    expect(read.value).toContain("slug: p1");
  });

  it("answers the found set when two plans declare the same slug, and absence otherwise", () => {
    const repo = tempRepo("vcs-plan-dup-");
    writePlan(repo, "a.md", "p2");
    writePlan(repo, "b.md", "p2");
    const ambiguous = plansOf(repo).readFor("p2");
    expect(ambiguous.kind).toBe("ambiguous");
    if (ambiguous.kind !== "ambiguous") throw new Error("unreachable");
    expect(ambiguous.found).toEqual([
      `${DOC_ROOT_SEGMENTS.plans}/a.md`,
      `${DOC_ROOT_SEGMENTS.plans}/b.md`,
    ]);
    expect(plansOf(repo).readFor("nobody")).toEqual({ kind: "absent", slug: "nobody" });
  });

  it("reads an argv coordinate at its repo-relative form, for both spellings", () => {
    const repo = tempRepo("vcs-plan-path-");
    seed(repo, "notes.md", "hello\n");
    const source = plansOf(repo);
    expect(source.readPath("notes.md")).toEqual({
      kind: "text",
      target: "notes.md",
      value: "hello\n",
    });
    // An absolute argv path denotes the SAME coordinate — the root's conversion pair is
    // the one read-in point, so the printed failure coordinate never goes absolute.
    expect(source.readPath(path.join(repo, "notes.md"))).toEqual({
      kind: "text",
      target: "notes.md",
      value: "hello\n",
    });
    expect(source.readPath("ghost.md")).toEqual({
      kind: "read-failure",
      target: "ghost.md",
    });
    expect(source.readPath(path.join(repo, "ghost.md"))).toEqual({
      kind: "read-failure",
      target: "ghost.md",
    });
  });
});
