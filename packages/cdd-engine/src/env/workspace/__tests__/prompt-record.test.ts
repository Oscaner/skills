// packages/cdd-engine/src/env/workspace/__tests__/prompt-record.test.ts
// The prompt-record pins:
//   · the layout is pure: coordinate queries create no directory and touch no file;
//   · the base candidate is `<stem>.md` and a same-stem collision rotates through
//     `<stem>.<n>.md` (smallest n >= 2), never overwriting existing bytes;
//   · `writePromptRecord` creates `prompts/` only when it actually writes, writes the
//     prompt bytes verbatim, and declares a write failure without throwing.

import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { RepoRoot } from "../../paths/root.ts";
import { PromptRecordLayout } from "../prompt-record.ts";
import { WorkspaceRoot } from "../workspace.ts";

/** The temp roots this file made, removed after every case. */
const created: string[] = [];

/** A temp repository root. */
const tempRepo = (prefix: string): string => {
  const directory = realpathSync(mkdtempSync(path.join(tmpdir(), prefix)));
  created.push(directory);
  spawnSync("git", ["init", "-q"], { cwd: directory });
  return directory;
};

/** A workspace family over one temp repo. */
const familyOf = (repo: string): WorkspaceRoot =>
  new WorkspaceRoot({
    basis: RepoRoot.of(repo),
    now: () => 1_700_000_000_000,
    baseName: "base.json",
  });

afterEach(() => {
  for (const directory of created.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("the prompt-record layout", () => {
  it("names the base candidate and its conflict ordinals purely", () => {
    const repo = tempRepo("prompt-record-coords-");
    const workspace = familyOf(repo).at("slug-a");
    const layout = new PromptRecordLayout(workspace.path, RepoRoot.of(repo));

    expect(PromptRecordLayout.SEGMENT).toBe("prompts");
    expect(PromptRecordLayout.SUFFIX).toBe(".md");
    expect(layout.nameOf("implement-1")).toBe("implement-1.md");
    expect(layout.nameOf("implement-1", 1)).toBe("implement-1.md");
    expect(layout.nameOf("implement-1", 2)).toBe("implement-1.2.md");
    expect(layout.pathOf("implement-1")).toBe(".kairos/cdd/slug-a/prompts/implement-1.md");
    expect(layout.pathOf("implement-1", 3)).toBe(".kairos/cdd/slug-a/prompts/implement-1.3.md");
    expect(layout.absoluteOf("implement-1", 2)).toBe(
      path.join(workspace.path, "prompts", "implement-1.2.md"),
    );
  });

  it("creates no prompts directory on coordinate queries", () => {
    const repo = tempRepo("prompt-record-pure-");
    const workspace = familyOf(repo).at("slug-b");
    expect(existsSync(workspace.path)).toBe(false);

    expect(workspace.promptRecordOf("implement-1")).toEqual({
      file: path.join(workspace.path, "prompts", "implement-1.md"),
      path: ".kairos/cdd/slug-b/prompts/implement-1.md",
    });
    expect(existsSync(workspace.path)).toBe(false);
    expect(existsSync(path.join(workspace.path, "prompts"))).toBe(false);
  });
});

describe("the prompt-record write", () => {
  it("creates prompts/ only when writing and records the prompt bytes verbatim", () => {
    const repo = tempRepo("prompt-record-write-");
    const workspace = familyOf(repo).at("slug-c");
    const text = "/kairos:cdd-dev draft\nsecond line without trailing newline";

    const outcome = workspace.writePromptRecord("implement-1", text);
    expect(outcome).toEqual({
      kind: "written",
      target: ".kairos/cdd/slug-c/prompts/implement-1.md",
    });
    expect(readFileSync(path.join(workspace.path, "prompts", "implement-1.md"), "utf8")).toBe(text);
    expect(existsSync(path.join(repo, ".kairos", ".gitignore"))).toBe(true);
  });

  it("keeps an existing record and rotates same-stem writes through .2.md and .3.md", () => {
    const repo = tempRepo("prompt-record-conflict-");
    const workspace = familyOf(repo).at("slug-d");

    expect(workspace.writePromptRecord("fix-1", "first bytes").kind).toBe("written");
    expect(workspace.writePromptRecord("fix-1", "second bytes")).toEqual({
      kind: "written",
      target: ".kairos/cdd/slug-d/prompts/fix-1.2.md",
    });
    expect(workspace.writePromptRecord("fix-1", "third bytes")).toEqual({
      kind: "written",
      target: ".kairos/cdd/slug-d/prompts/fix-1.3.md",
    });

    const directory = path.join(workspace.path, "prompts");
    expect(readFileSync(path.join(directory, "fix-1.md"), "utf8")).toBe("first bytes");
    expect(readFileSync(path.join(directory, "fix-1.2.md"), "utf8")).toBe("second bytes");
    expect(readFileSync(path.join(directory, "fix-1.3.md"), "utf8")).toBe("third bytes");
  });

  it("declares a write failure without throwing when prompts/ cannot be created", () => {
    const repo = tempRepo("prompt-record-failure-");
    const workspace = familyOf(repo).at("slug-e");
    mkdirSync(path.dirname(workspace.path), { recursive: true });
    writeFileSync(workspace.path, "not a directory", "utf8");

    const outcome = workspace.writePromptRecord("implement-1", "prompt bytes");
    expect(outcome).toEqual({
      kind: "write-failure",
      target: ".kairos/cdd/slug-e/prompts/implement-1.md",
    });
    expect(existsSync(path.join(workspace.path, "prompts"))).toBe(false);
    expect(readFileSync(workspace.path, "utf8")).toBe("not a directory");
  });

  it("declares a write failure without throwing when the prompt file cannot be created", () => {
    const repo = tempRepo("prompt-record-unwritable-");
    const workspace = familyOf(repo).at("slug-f");
    const directory = path.join(workspace.path, "prompts");
    mkdirSync(directory, { recursive: true });
    chmodSync(directory, 0o555);
    try {
      const outcome = workspace.writePromptRecord("implement-1", "prompt bytes");
      expect(outcome).toEqual({
        kind: "write-failure",
        target: ".kairos/cdd/slug-f/prompts/implement-1.md",
      });
      expect(readdirSync(directory)).toEqual([]);
    } finally {
      chmodSync(directory, 0o755);
    }
  });
});
