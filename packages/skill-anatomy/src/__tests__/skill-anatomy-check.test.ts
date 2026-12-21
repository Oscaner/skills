// packages/skill-anatomy/src/__tests__/skill-anatomy-check.test.ts
// Contract assertions for the shared skill-anatomy syntax: the section registry is
// the strict allowlist, and the digraph section heading is read from that registry
// rather than restated.

import { describe, expect, it } from "vitest";
import { SKILL_ANATOMY } from "../index.ts";

describe("the shared skill-anatomy contract", () => {
  it("declares the section allowlist as readable data, in one place", () => {
    const registry = SKILL_ANATOMY.sectionRegistry;
    const declared = [...registry.public, ...registry.conditional].sort();
    expect(declared).toEqual(Object.keys(registry.sections).sort());
    for (const [key, row] of Object.entries(registry.sections)) {
      expect(row.heading.startsWith("## ")).toBe(true);
      expect(`${key}`.length).toBeGreaterThan(0);
    }
    expect(SKILL_ANATOMY.digraph.sectionHeading).toBe(
      SKILL_ANATOMY.sectionRegistry.sections.flowDigraph.heading,
    );
    expect(SKILL_ANATOMY.nodeDefinitions.sectionHeading).toBe(
      SKILL_ANATOMY.sectionRegistry.sections.nodeDefinitions.heading,
    );
    expect(SKILL_ANATOMY.sectionRegistry.public).toContain("disciplines");
  });

  it("remains plugin-independent — plugin data lives on a profile", () => {
    expect(Object.hasOwn(SKILL_ANATOMY, "skills")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "disciplineFamilies")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "disciplineCarriers")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "authorityMembers")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "authorBootstrap")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "edgeConditionWords")).toBe(false);
    expect(Object.hasOwn(SKILL_ANATOMY, "labelProvider")).toBe(false);
  });
});
