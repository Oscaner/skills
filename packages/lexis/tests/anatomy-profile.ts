// packages/lexis/tests/anatomy-profile.ts
// The lexis skill-anatomy profile: the plugin-specific data the shared
// `SkillAnatomyCheck` consumes beside the plugin-independent contract.
//
// The lexis skills are one-pass flows: the two utility skills and the two genre
// orchestrators. Their discipline families are the rulebook's cross-node disciplines,
// the polishing workflow's cross-node disciplines and the argument and exposition
// layers' cross-node disciplines; the authority values are typed literals only, and
// the profile carries empty author-bootstrap and edge-condition sets with no
// rendered-label provider.

import type { SkillProfile } from "@oscaner-skills/skill-anatomy";

/** The lexis skill-anatomy profile. */
export const LEXIS_PROFILE: SkillProfile = {
  roster: {
    "lexis-style": { role: "utility", family: "onepass" },
    "lexis-polish": { role: "utility", family: "onepass" },
    "lexis-argument": { role: "orchestrator", family: "onepass" },
    "lexis-exposition": { role: "orchestrator", family: "onepass" },
  },
  disciplineFamilies: {
    "The reader brings ordinary language": "reader-brings-ordinary-language",
    "Rules are heuristics": "rules-are-heuristics",
    "One home for the rules": "one-home-for-the-rules",
    "House style is not a universal norm": "house-style-not-universal",
    "Load the contract first": "load-contract-first",
    "Report the missing relation before the rewrite": "report-missing-relation",
    "Keep facts and certainty intact": "keep-facts-certainty",
    "Argument rules have one home": "argument-rules-one-home",
    "Review is a gate": "review-is-a-gate",
    "Keep the author's material intact": "keep-author-material-intact",
    "Explanation rules have one home": "exposition-rules-one-home",
    "Explanation review is a gate": "exposition-review-is-a-gate",
  },
  disciplineCarriers: {
    "reader-brings-ordinary-language": ["lexis-style"],
    "rules-are-heuristics": ["lexis-style"],
    "one-home-for-the-rules": ["lexis-style"],
    "house-style-not-universal": ["lexis-style"],
    "load-contract-first": ["lexis-polish", "lexis-argument", "lexis-exposition"],
    "report-missing-relation": ["lexis-polish"],
    "keep-facts-certainty": ["lexis-polish"],
    "argument-rules-one-home": ["lexis-argument"],
    "review-is-a-gate": ["lexis-argument"],
    "exposition-rules-one-home": ["lexis-exposition"],
    "exposition-review-is-a-gate": ["lexis-exposition"],
    "keep-author-material-intact": ["lexis-argument", "lexis-exposition"],
  },
  authorityMembers: {
    typed: ["procedure:self", "human-gate"],
  },
  authorBootstrap: { entries: [] },
  edgeConditionWords: [],
  growthBoundary: {
    nodeLimit: 15,
    edgeLimit: 17,
    crossings: {
      "lexis-argument":
        "the six argument-planning nodes and six audit nodes plus the upstream drafting and polishing calls carry more edges than the shared limit — each step is one action, registered rather than folded",
      "lexis-exposition":
        "the six explanation-planning nodes and six audit nodes plus the upstream drafting and polishing calls carry more edges than the shared limit — each step is one action, registered rather than folded",
    },
  },
};
