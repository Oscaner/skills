// packages/lexis/tests/anatomy-profile.ts
// The lexis skill-anatomy profile: the plugin-specific data the shared
// `SkillAnatomyCheck` consumes beside the plugin-independent contract.
//
// Both lexis skills are utility one-pass flows. Their discipline families are the
// rulebook's cross-node disciplines and the polishing workflow's cross-node
// disciplines; the authority values are typed literals only, and the profile carries
// empty author-bootstrap and edge-condition sets with no rendered-label provider.

import type { SkillProfile } from "../../skill-anatomy/src/index.ts";

/** The lexis skill-anatomy profile. */
export const LEXIS_PROFILE: SkillProfile = {
  roster: {
    "lexis-style": { role: "utility", family: "onepass" },
    "lexis-polish": { role: "utility", family: "onepass" },
  },
  disciplineFamilies: {
    "The reader brings ordinary language": "reader-brings-ordinary-language",
    "Rules are heuristics": "rules-are-heuristics",
    "One home for the rules": "one-home-for-the-rules",
    "House style is not a universal norm": "house-style-not-universal",
    "Load the contract first": "load-contract-first",
    "Report the missing relation before the rewrite": "report-missing-relation",
    "Keep facts and certainty intact": "keep-facts-certainty",
  },
  disciplineCarriers: {
    "reader-brings-ordinary-language": ["lexis-style"],
    "rules-are-heuristics": ["lexis-style"],
    "one-home-for-the-rules": ["lexis-style"],
    "house-style-not-universal": ["lexis-style"],
    "load-contract-first": ["lexis-polish"],
    "report-missing-relation": ["lexis-polish"],
    "keep-facts-certainty": ["lexis-polish"],
  },
  authorityMembers: {
    words: { kind: "rendered-label" },
    typed: ["procedure:self", "human-gate"],
  },
  authorBootstrap: { entries: [] },
  edgeConditionWords: [],
};
