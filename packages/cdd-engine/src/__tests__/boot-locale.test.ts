// packages/cdd-engine/src/__tests__/boot-locale.test.ts
// The composition root's locale startup face — the catalog error arms and the silent fallback.
//
// Three facts, one group each:
//   · a fixture catalog root whose `en.json` is missing is a startup failure: exit 1 and a
//     `cdd: <message>` line on stderr naming the missing path;
//   · a fixture catalog root whose `en.json` is malformed is the same failure, naming the path
//     and the parse reason;
//   · an unsupported locale against the real root falls back to `en` with no extra stderr,
//     and the `--version` update hint line renders from the resolved catalog.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { Boot } from "../bin.ts";
import { Messages } from "../surface/words/messages.ts";

const created: string[] = [];

/** One temporary catalog root with the given files. */
const catalogRootOf = (files: Readonly<Record<string, string>>): string => {
  const root = mkdtempSync(path.join(tmpdir(), "cdd-boot-locale-"));
  created.push(root);
  for (const [name, text] of Object.entries(files)) {
    writeFileSync(path.join(root, name), text, "utf8");
  }
  return root;
};

/** One invocation's two captured streams. */
class Streams {
  readonly out: string[] = [];
  readonly err: string[] = [];

  get io(): { stdout: (text: string) => void; stderr: (text: string) => void } {
    return {
      stdout: (text) => this.out.push(text),
      stderr: (text) => this.err.push(text),
    };
  }

  get stdout(): string {
    return this.out.join("");
  }

  get stderr(): string {
    return this.err.join("");
  }
}

afterEach(() => {
  for (const root of created.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("the composition root's catalog startup failures", () => {
  it("exits 1 with `cdd: ` and the missing en.json path", async () => {
    const root = catalogRootOf({ "zh-CN.json": "{}" });
    const streams = new Streams();
    const code = await Boot.main(["--version"], {
      io: streams.io,
      catalogRoot: pathToFileURL(root),
      stderrIsTTY: false,
      localVersion: "1.0.0",
      registry: async () => ({ kind: "unanswered", reason: "connection" }),
    });
    expect(code).toBe(1);
    expect(streams.stdout).toBe("");
    expect(streams.stderr.startsWith("cdd: ")).toBe(true);
    expect(streams.stderr).toContain(path.join(root, "en.json"));
  });

  it("exits 1 with `cdd: ` when en.json is malformed", async () => {
    const root = catalogRootOf({ "en.json": "{ not json" });
    const streams = new Streams();
    const code = await Boot.main(["--version"], {
      io: streams.io,
      catalogRoot: pathToFileURL(root),
      stderrIsTTY: false,
      localVersion: "1.0.0",
      registry: async () => ({ kind: "unanswered", reason: "connection" }),
    });
    expect(code).toBe(1);
    expect(streams.stdout).toBe("");
    expect(streams.stderr.startsWith("cdd: ")).toBe(true);
    expect(streams.stderr).toContain(path.join(root, "en.json"));
    expect(streams.stderr).toContain("invalid JSON");
  });
});

describe("the unsupported-locale fallback and the version hint", () => {
  it("falls back silently to en for an unsupported locale", async () => {
    const streams = new Streams();
    const code = await Boot.main(["--version"], {
      io: streams.io,
      hostEnv: { CDD_LOCALE: "fr-FR" },
      stderrIsTTY: true,
      localVersion: "1.0.0",
      registry: async () => ({ kind: "unanswered", reason: "connection" }),
    });
    expect(code).toBe(0);
    expect(streams.stdout).toBe("1.0.0\n");
    expect(streams.stderr).toBe("");
  });

  it("renders the update hint line from the injected zh-CN catalog", async () => {
    const streams = new Streams();
    const code = await Boot.main(["--version"], {
      io: streams.io,
      hostEnv: { CDD_LOCALE: "zh-CN" },
      stderrIsTTY: true,
      localVersion: "1.0.0",
      registry: async () => ({
        kind: "response",
        status: 200,
        body: JSON.stringify({ version: "9.9.9" }),
      }),
    });
    expect(code).toBe(0);
    expect(streams.stdout).toBe("1.0.0\n");
    expect(streams.stderr).toBe(
      `${Messages.of("zh-CN").translate("surface.render.version.updateHint", {
        package: "@oscaner-skills/cdd-engine",
        newer: "9.9.9",
        local: "1.0.0",
      })}\n`,
    );
    expect(streams.stderr).toBe(
      "cdd: @oscaner-skills/cdd-engine@9.9.9 有可用更新（当前已安装：1.0.0）\n",
    );
  });
});
