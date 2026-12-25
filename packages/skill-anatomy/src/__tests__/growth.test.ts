// packages/skill-anatomy/src/__tests__/growth.test.ts
// The growth-boundary judgment's tests — the limits the profile declares, the crossing
// registry that exempts a registered skill from the boundary finding, and the absence of a
// configured boundary skipping the check. Every fixture is a generic probe that owns its
// names; the shared predicate contract and profile fixtures live in the helper.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { growthBoundaryFindings } from "../growth.ts";
import { analyzeSkill, SkillAnatomyCheck, type SkillProfile } from "../index.ts";
import {
  overEdgeLimitMermaid,
  overNodeLimitMermaid,
  PROBE_ANATOMY,
  PROBE_PROFILE,
} from "./probe-anatomy.ts";

const PROBE_SLUG = "2026-01-01-demo-p39-design";

const probeSkill = (mermaid: readonly string[]): string =>
  [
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
    ...mermaid,
    "```",
    "",
    "## Node Definitions",
    "",
    "## Invariants",
    "",
    "## Failure Modes",
    "",
    "## Disciplines",
    "",
  ].join("\n");

const analysisOf = (mermaid: readonly string[]) =>
  analyzeSkill("probe", probeSkill(mermaid), PROBE_ANATOMY);

describe("the growth-boundary judgment", () => {
  it("skips the check when the profile declares no growth boundary", () => {
    expect(
      growthBoundaryFindings("probe", analysisOf(overNodeLimitMermaid()), PROBE_PROFILE),
    ).toEqual([]);
  });

  it("reports an unregistered skill over the node limit", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      growthBoundary: { nodeLimit: 15, edgeLimit: 17 },
    };
    const findings = growthBoundaryFindings("probe", analysisOf(overNodeLimitMermaid()), profile);
    expect(findings.length).toBe(1);
    expect(findings[0]?.skill).toBe("probe");
    expect(findings[0]?.label).toContain("crosses the growth boundary");
  });

  it("reports an unregistered skill over the edge limit while its node count sits inside", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      growthBoundary: { nodeLimit: 15, edgeLimit: 17 },
    };
    const analysis = analysisOf(overEdgeLimitMermaid());
    expect(analysis.nodes.length).toBeLessThanOrEqual(15);
    const findings = growthBoundaryFindings("probe", analysis, profile);
    expect(findings.length).toBe(1);
    expect(findings[0]?.label).toContain("crosses the growth boundary");
  });

  it("keeps a skill inside both limits green", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      growthBoundary: { nodeLimit: 15, edgeLimit: 17 },
    };
    const inside = analysisOf(["flowchart TD", "  a[a] --> b[b]"]);
    expect(growthBoundaryFindings("probe", inside, profile)).toEqual([]);
  });

  it("exempts a crossing registered in the profile's growthBoundary.crossings", () => {
    const profile: SkillProfile = {
      ...PROBE_PROFILE,
      growthBoundary: {
        nodeLimit: 15,
        edgeLimit: 17,
        crossings: { probe: "a registered crossing with a rationale" },
      },
    };
    expect(growthBoundaryFindings("probe", analysisOf(overNodeLimitMermaid()), profile)).toEqual(
      [],
    );
  });

  it("runs the other structural judgments for a registered crossing", () => {
    const root = mkdtempSync(path.join(tmpdir(), "skill-anatomy-"));
    try {
      const skillDir = path.join(root, "probe-crossing");
      mkdirSync(skillDir, { recursive: true });
      writeFileSync(path.join(skillDir, "SKILL.md"), probeSkill(overNodeLimitMermaid()), "utf8");
      const profile: SkillProfile = {
        ...PROBE_PROFILE,
        roster: { "probe-crossing": { role: "utility", family: "onepass" } },
        growthBoundary: {
          nodeLimit: 15,
          edgeLimit: 17,
          crossings: { "probe-crossing": "a registered crossing with a rationale" },
        },
      };
      const labels = new SkillAnatomyCheck(profile, root, PROBE_ANATOMY)
        .check()
        .map((finding) => finding.label);
      expect(
        labels.some((label) => label.includes("crosses the growth boundary")),
        "a registered crossing must skip the growth boundary finding",
      ).toBe(false);
      expect(
        labels.some((label) => label.includes("dangling node without")),
        "the other structural judgments still run for a registered crossing",
      ).toBe(true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
