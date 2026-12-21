// packages/lexis/tests/pi-install-smoke.test.ts — end-to-end pi consumer path for lexis.
// npm pack (cwd = the package dir) → tar extract (strip the npm top-level package/ dir) →
// temp project cwd → `pi install <unpacked-abs-path> --local --approve` → assert the
// contract outcomes: the unpacked skills/ carries exactly the lexis roster's SKILL.md
// count, .pi/settings.json records the installed source, and a missing pi binary is a
// hard FAIL carrying the install command (zero silent skip). Zero network: local pack +
// local directory install only.

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

import { LEXIS_PROFILE } from "./anatomy-profile.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG_DIR = path.resolve(HERE, "..");
const PI_INSTALL_HINT = "npm i -g @earendil-works/pi-coding-agent";
const EXPECTED = Object.keys(LEXIS_PROFILE.roster).length;

/** "A skill = a directory containing SKILL.md" — the count definition the unpacked
 *  package's skills/ is measured with. */
const countSkillsWithMarkdown = (dir: string): number =>
  readdirSync(dir, { withFileTypes: true }).filter(
    (ent) => ent.isDirectory() && existsSync(path.join(dir, ent.name, "SKILL.md")),
  ).length;

// Spawn `pi`; a missing binary (ENOENT) becomes an assertion-failing Error whose message
// carries the install command — the zero silent skip contract.
const runPi = (
  args: string[],
  { cwd, env = process.env }: { cwd?: string; env?: NodeJS.ProcessEnv } = {},
) => {
  const result = spawnSync("pi", args, { cwd, env, encoding: "utf8" });
  if (result.error) {
    if ((result.error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new Error(
        `pi CLI not found on PATH — install it with: ${PI_INSTALL_HINT} (${result.error.message})`,
      );
    }
    throw result.error;
  }
  return result;
};

test("pi install smoke: pack → extract → pi install <dir> --local --approve", () => {
  const workspace = mkdtempSync(path.join(os.tmpdir(), "lexis-pi-install-smoke-"));
  try {
    const packDir = path.join(workspace, "pack");
    mkdirSync(packDir);
    execFileSync("npm", ["pack", "--pack-destination", packDir], {
      cwd: PKG_DIR,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    const tarballs = readdirSync(packDir).filter((f) => f.endsWith(".tgz"));
    expect(
      tarballs.length,
      `expected exactly one packed tarball, got: ${tarballs.join(", ")}`,
    ).toBe(1);
    const tarball = path.join(packDir, tarballs[0]!);

    const unpacked = path.join(workspace, "unpacked");
    mkdirSync(unpacked);
    execFileSync("tar", ["-xzf", tarball, "-C", unpacked, "--strip-components=1"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });

    const skillsDir = path.join(unpacked, "skills");
    expect(existsSync(skillsDir), "unpacked package must carry skills/").toBe(true);
    expect(
      countSkillsWithMarkdown(skillsDir),
      "unpacked package skills/ must carry exactly the lexis roster count of SKILL.md",
    ).toBe(EXPECTED);

    const project = path.join(workspace, "project");
    mkdirSync(project);
    const install = runPi(["install", unpacked, "--local", "--approve"], { cwd: project });
    expect(install.status, `pi install exited ${install.status}: ${install.stderr}`).toBe(0);

    const settingsPath = path.join(project, ".pi", "settings.json");
    expect(
      existsSync(settingsPath),
      "project .pi/settings.json must exist after a --local install",
    ).toBe(true);
    const settings = JSON.parse(readFileSync(settingsPath, "utf8")) as { packages?: unknown[] };
    const recorded = settings.packages ?? [];
    expect(
      recorded.some(
        (entry) =>
          typeof entry === "string" && path.resolve(path.dirname(settingsPath), entry) === unpacked,
      ),
      `settings.json packages must record the installed source, got: ${JSON.stringify(recorded)}`,
    ).toBe(true);
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
});

test("missing pi binary fails with the install command (zero silent skip)", () => {
  const strippedEnv = { ...process.env, PATH: "/nonexistent-pi-smoke-path" };
  expect(() => runPi(["--version"], { env: strippedEnv })).toThrow(PI_INSTALL_HINT);
});
