// packages/lexis/tests/anatomy-profile.ts
// The lexis skill-anatomy profile: the plugin-specific data the shared
// `SkillAnatomyCheck` consumes beside the plugin-independent contract.
//
// The lexis skills are one-pass flows: the two utility skills and the genre
// orchestrator. Their discipline families are the rulebook's cross-node disciplines,
// the polishing workflow's cross-node disciplines and the essay argument layer's
// cross-node disciplines; the authority values are typed literals only, and the
// profile carries empty author-bootstrap and edge-condition sets with no
// rendered-label provider.

import type { SkillProfile } from "@oscaner-skills/skill-anatomy";

/** The lexis skill-anatomy profile. */
export const LEXIS_PROFILE: SkillProfile = {
  roster: {
    "lexis-style": { role: "utility", family: "onepass" },
    "lexis-polish": { role: "utility", family: "onepass" },
    "lexis-essay": { role: "orchestrator", family: "onepass" },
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
  },
  disciplineCarriers: {
    "reader-brings-ordinary-language": ["lexis-style"],
    "rules-are-heuristics": ["lexis-style"],
    "one-home-for-the-rules": ["lexis-style"],
    "house-style-not-universal": ["lexis-style"],
    "load-contract-first": ["lexis-polish", "lexis-essay"],
    "report-missing-relation": ["lexis-polish"],
    "keep-facts-certainty": ["lexis-polish"],
    "argument-rules-one-home": ["lexis-essay"],
    "review-is-a-gate": ["lexis-essay"],
    "keep-author-material-intact": ["lexis-essay"],
  },
  authorityMembers: {
    typed: ["procedure:self", "human-gate"],
  },
  authorBootstrap: { entries: [] },
  edgeConditionWords: [],
};
