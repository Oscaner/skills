// packages/cdd-engine/src/run/dispatch/__tests__/prompt-record.test.ts
// The dispatch-side prompt-record pins:
//   · the bytes written are `DispatchFrame.args`'s last positional verbatim — slash-ref prefix,
//     multi-line text and no added newline included;
//   · the write happens before the round log opens and before the runner is called, so an
//     abnormal ending still leaves the prompt file;
//   · a throwing writer or a failed workspace write is swallowed (fail-open): the spawn runs and
//     the outcome is unchanged;
//   · a same-stem collision rotates to `<stem>.2.md` and keeps the first file's bytes.

import {
  existsSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RepoRoot } from "../../../env/paths/root.ts";
import type { ChildOutcome, ChildRun, ChildRunner } from "../../../env/process/child-runner.ts";
import { Clock } from "../../../env/process/clock.ts";
import { WorkspaceRoot } from "../../../env/workspace/workspace.ts";
import { Child, type DispatchFrame } from "../child.ts";

const created: string[] = [];

const tempRepo = (): string => {
  const repo = realpathSync(mkdtempSync(path.join(tmpdir(), "prompt-record-dispatch-")));
  created.push(repo);
  return repo;
};

const childOutcome = (): ChildOutcome => ({
  code: 0,
  stdout: "",
  stderr: "",
  facts: { overBudget: false, stopped: false, signal: null },
});

class RecordingRunner implements ChildRunner {
  calls: ChildRun[] = [];
  onRun?: () => void;

  async run(run: ChildRun): Promise<ChildOutcome> {
    this.calls.push(run);
    this.onRun?.();
    return childOutcome();
  }
}

const flatReads = { sizeOf: () => 0, cpuOf: () => 0 };

const fixture = (
  stem = "tasks-1-implement-1",
  positional = "/kairos:cdd-dev the prompt\nsecond line",
) => {
  const repo = tempRepo();
  const basis = new RepoRoot(repo);
  const workspace = new WorkspaceRoot({
    basis,
    now: () => 0,
    baseName: "base.json",
  }).at("p9");
  const logPath = workspace.roundLogOf(stem);
  const prompt = workspace.promptRecordOf(stem);
  const frame: DispatchFrame = {
    command: "claude",
    args: ["--mode", "text", positional],
    cwd: repo,
    env: {},
    phase: "implement",
    log: { file: basis.resolve(logPath), path: logPath },
    promptRecord: {
      file: prompt.file,
      path: prompt.path,
      write: (text) => {
        workspace.writePromptRecord(stem, text);
      },
    },
  };
  return { repo, basis, workspace, frame, logPath, prompt, positional, stem };
};

afterEach(() => {
  for (const directory of created.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe("the dispatch-side prompt record", () => {
  it("writes the last positional before the round log opens and before the runner spawns", async () => {
    const fx = fixture();
    const seen: { logExistsAtWrite: boolean; atSpawn: string | null; logAtSpawn: boolean } = {
      logExistsAtWrite: true,
      atSpawn: null,
      logAtSpawn: false,
    };
    const runner = new RecordingRunner();
    runner.onRun = () => {
      seen.atSpawn = existsSync(fx.prompt.file) ? readFileSync(fx.prompt.file, "utf8") : null;
      seen.logAtSpawn = existsSync(fx.frame.log.file);
    };
    const child = new Child({ runner, clock: new Clock(() => 0), reads: flatReads });
    const frame: DispatchFrame = {
      ...fx.frame,
      promptRecord: {
        ...fx.frame.promptRecord,
        write: (text) => {
          seen.logExistsAtWrite = existsSync(fx.frame.log.file);
          fx.frame.promptRecord.write(text);
        },
      },
    };
    const outcome = await child.dispatch(frame);
    expect(outcome.code).toBe(0);
    expect(runner.calls.length).toBe(1);
    expect(seen.logExistsAtWrite).toBe(false);
    expect(seen.atSpawn).toBe(fx.positional);
    expect(seen.logAtSpawn).toBe(true);
    expect(readFileSync(fx.prompt.file, "utf8")).toBe(fx.positional);
  });

  it("keeps the positional bytes verbatim, including slash-ref and zh-CN text, with no added newline", async () => {
    const positional = "/kairos:cdd-dev 中文提示 — no trailing newline";
    const fx = fixture("tasks-1-implement-1", positional);
    const runner = new RecordingRunner();
    const child = new Child({ runner, clock: new Clock(() => 0), reads: flatReads });
    await child.dispatch(fx.frame);
    const bytes = readFileSync(fx.prompt.file, "utf8");
    expect(bytes).toBe(positional);
    expect(bytes.endsWith("\n")).toBe(false);
  });

  it("fails open when the write entry throws — spawn runs and the outcome is unchanged", async () => {
    const fx = fixture();
    const runner = new RecordingRunner();
    const child = new Child({ runner, clock: new Clock(() => 0), reads: flatReads });
    const stderr = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    try {
      const outcome = await child.dispatch({
        ...fx.frame,
        promptRecord: {
          ...fx.frame.promptRecord,
          write: () => {
            throw new Error("the prompt record could not be written");
          },
        },
      });
      expect(runner.calls.length).toBe(1);
      expect(outcome).toEqual({
        code: 0,
        log: fx.frame.log.path,
        termination: null,
      });
      expect(stderr).not.toHaveBeenCalled();
    } finally {
      stderr.mockRestore();
    }
  });

  it("fails open when the workspace write declares a failure — spawn still runs", async () => {
    const fx = fixture();
    writeFileSync(path.join(fx.workspace.path, "prompts"), "not a directory", "utf8");
    const runner = new RecordingRunner();
    const child = new Child({ runner, clock: new Clock(() => 0), reads: flatReads });
    const outcome = await child.dispatch(fx.frame);
    expect(runner.calls.length).toBe(1);
    expect(outcome.code).toBe(0);
    expect(existsSync(fx.prompt.file)).toBe(false);
    expect(readFileSync(path.join(fx.workspace.path, "prompts"), "utf8")).toBe("not a directory");
  });

  it("rotates a same-stem collision to <stem>.2.md and keeps the first file's bytes", async () => {
    const fx = fixture();
    const runner = new RecordingRunner();
    const child = new Child({ runner, clock: new Clock(() => 0), reads: flatReads });
    await child.dispatch(fx.frame);
    const secondPositional = "/kairos:cdd-dev the second prompt";
    await child.dispatch({
      ...fx.frame,
      args: ["--mode", "text", secondPositional],
    });
    const directory = path.join(fx.workspace.path, "prompts");
    expect(readFileSync(path.join(directory, `${fx.stem}.md`), "utf8")).toBe(fx.positional);
    expect(readFileSync(path.join(directory, `${fx.stem}.2.md`), "utf8")).toBe(secondPositional);
  });
});
