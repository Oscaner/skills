// packages/skill-anatomy/src/growth.ts
// The growth-boundary judgment — a skill's digraph is over the boundary when its node count or
// distinct edge count exceeds the limits the profile declares, unless the skill is registered
// as a crossing with a rationale. A profile that declares no growth boundary skips the check.

import type { AnalyzedSkill, AnatomyFinding, SkillProfile } from "./contract.ts";

/** The growth-boundary findings for one skill — empty when the profile declares no boundary,
 *  when the digraph sits inside both limits, or when the skill is a registered crossing. */
export const growthBoundaryFindings = (
  name: string,
  an: AnalyzedSkill,
  profile: SkillProfile,
): AnatomyFinding[] => {
  const boundary = profile.growthBoundary;
  if (boundary === undefined) return [];
  const edgeKeys = new Set(an.edges.map((e) => `${e.from}|${e.label}|${e.to}`));
  const nodeCount = an.nodes.length;
  const edgeCount = edgeKeys.size;
  const crossings = boundary.crossings ?? {};
  if (
    (nodeCount > boundary.nodeLimit || edgeCount > boundary.edgeLimit) &&
    !Object.hasOwn(crossings, name)
  ) {
    return [
      {
        label: `digraph (${nodeCount} nodes · ${edgeCount} edges) crosses the growth boundary`,
        skill: name,
      },
    ];
  }
  return [];
};
