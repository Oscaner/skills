// packages/skill-anatomy/src/__tests__/check.test.ts
// The orchestrating check's tests — a valid probe over a skills root is green, and the
// catalogue-level findings (missing / unregistered skill, consumer-surface purity, a stray
// command after the route token) fire on the probe fixtures. Every fixture is a generic probe
// that owns its names; the shared predicate contract and profile fixtures live in the helper.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SkillAnatomyCheck, type SkillProfile } from "../index.ts";
import { overNodeLimitMermaid, PROBE_ANATOMY, PROBE_PROFILE } from "./probe-anatomy.ts";

const PROBE_SLUG = "2026-01-01-demo-p39-design";

const QUAD = ["- **Do**: run it", "- **Read**: src", "- **Exit**: done", "- **Fail**: blocked"];

const probeSkill = (options: {
  mermaid?: readonly string[];
  nodes?: ReadonlyArray<{ name: string; lines: readonly string[] }>;
  invariants?: readonly string[];
  afterDigraph?: readonly string[];
}): string => {
  const lines = [
    "---",
    `name: ${PROBE_SLUG}`,
    "description: an inline probe",
    "---",
    "",
    `# ${PROBE_SLUG}`,
    "",
    "## Flow Digraph",
    "",
    "```mermaid",
    ...(options.mermaid ?? ["flowchart TD", "  run[run] --> finish{finish?}"]),
    "```",
    "",
    ...(options.afterDigraph ?? []),
    "## Node Definitions",
    "",
  ];
  for (const node of options.nodes ?? []) {
    lines.push(`### \`${node.name}\``, "", ...node.lines, "");
  }
  lines.push(
    "## Invariants",
    "",
    "| id | fact |",
    "| --- | --- |",
    "| I1 | one invariant |",
    "",
    ...(options.invariants ?? []),
    "",
    "## Failure Modes",
    "",
    "| mode | face |",
    "| --- | --- |",
    "| F1 | one failure |",
    "",
    "## Disciplines",
    "",
  );
  return lines.join("\n");
};

const withSkillRoot = (skills: Readonly<Record<string, string>>, body: (root: string) => void) => {
  const root = mkdtempSync(path.join(tmpdir(), "skill-anatomy-"));
  try {
    for (const [name, source] of Object.entries(skills)) {
      const skillDir = path.join(root, name);
      mkdirSync(skillDir, { recursive: true });
      writeFileSync(path.join(skillDir, "SKILL.md"), source, "utf8");
    }
    body(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

const labelsFor = (profile: SkillProfile, skills: Readonly<Record<string, string>>): string[] => {
  let labels: string[] = [];
  withSkillRoot(skills, (root) => {
    labels = new SkillAnatomyCheck(profile, root, PROBE_ANATOMY)
      .check()
      .map((finding) => finding.label);
  });
  return labels;
};

describe("the orchestrating check", () => {
  it("runs over a skills root with a profile — a valid probe is green", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      roster: { probe: { role: "utility", family: "onepass" } },
    };
    const labels = labelsFor(profile, {
      probe: probeSkill({ nodes: [{ name: "run", lines: QUAD }] }),
    });
    expect(labels).toEqual([]);
  });

  it("reports a missing registered skill and an unregistered skill directory", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      roster: {
        probe: { role: "utility", family: "onepass" },
        ghost: { role: "utility", family: "onepass" },
      },
    };
    const labels = labelsFor(profile, {
      probe: probeSkill({ nodes: [{ name: "run", lines: QUAD }] }),
      stray: probeSkill({ nodes: [{ name: "run", lines: QUAD }] }),
    });
    expect(labels.sort()).toEqual([
      "missing registered skill: ghost",
      "unregistered skill directory: stray",
    ]);
  });

  it("reports the consumer-surface purity finding for a forbidden narrative heading", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      roster: { probe: { role: "utility", family: "onepass" } },
    };
    const labels = labelsFor(profile, {
      probe: probeSkill({
        nodes: [{ name: "run", lines: QUAD }],
        afterDigraph: ["## Flow size note", ""],
      }),
    });
    expect(
      labels.some((label) => label.includes("consumer-surface purity")),
      `no purity finding in ${JSON.stringify(labels)}`,
    ).toBe(true);
  });

  it("reports an unregistered skill over the growth boundary", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      roster: { probe: { role: "utility", family: "onepass" } },
      growthBoundary: { nodeLimit: 15, edgeLimit: 17 },
    };
    const nodes = Array.from({ length: 16 }, (_, i) => ({ name: `n${i}`, lines: QUAD }));
    const labels = labelsFor(profile, {
      probe: probeSkill({ mermaid: overNodeLimitMermaid(), nodes }),
    });
    expect(
      labels.some((label) => label.includes("crosses the growth boundary")),
      `no growth boundary finding in ${JSON.stringify(labels)}`,
    ).toBe(true);
  });

  it("reports a full command string after the route token on a line", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      roster: { probe: { role: "utility", family: "onepass" } },
    };
    const labels = labelsFor(profile, {
      probe: probeSkill({
        nodes: [{ name: "run", lines: QUAD }],
        invariants: ["next: probe implement --flags"],
      }),
    });
    expect(labels).toContain(PROBE_ANATOMY.hostCommands.nextLine.strayCommandFinding);
  });
});
