// packages/lexis/tests/anatomy-profile.ts
// The lexis skill-anatomy profile: the plugin-specific data the shared
// `SkillAnatomyCheck` consumes beside the plugin-independent contract.
//
// The lexis skills are one-pass flows: the two utility skills and the seven genre
// orchestrators. Their discipline families are the rulebook's cross-node disciplines,
// the polishing workflow's cross-node disciplines, the argument, exposition, copy,
// narrative, literary, paper and practical layers' cross-node disciplines; the authority values are typed literals
// only, and the profile carries empty author-bootstrap and edge-condition sets with no
// rendered-label provider.

import type { SkillProfile } from "@oscaner-skills/skill-anatomy";

/** The lexis skill-anatomy profile. */
export const LEXIS_PROFILE: SkillProfile = {
  roster: {
    "lexis-style": { role: "utility", family: "onepass" },
    "lexis-polish": { role: "utility", family: "onepass" },
    "lexis-argument": { role: "orchestrator", family: "onepass" },
    "lexis-exposition": { role: "orchestrator", family: "onepass" },
    "lexis-copy": { role: "orchestrator", family: "onepass" },
    "lexis-narrative": { role: "orchestrator", family: "onepass" },
    "lexis-literary": { role: "orchestrator", family: "onepass" },
    "lexis-paper": { role: "orchestrator", family: "onepass" },
    "lexis-practical": { role: "orchestrator", family: "onepass" },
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
    "Copy rules have one home": "copy-rules-one-home",
    "Copy review is a gate": "copy-review-is-a-gate",
    "No fabricated persuasion": "no-fabricated-persuasion",
    "Narrative rules have one home": "narrative-rules-one-home",
    "Narrative review is a gate": "narrative-review-is-a-gate",
    "No fabricated detail": "no-fabricated-detail",
    "Literary rules have one home": "literary-rules-one-home",
    "Literary review is a gate": "literary-review-is-a-gate",
    "No fabricated fact": "no-fabricated-fact",
    "Paper rules have one home": "paper-rules-one-home",
    "Paper review is a gate": "paper-review-is-a-gate",
    "No fabricated source": "no-fabricated-source",
    "Practical rules have one home": "practical-rules-one-home",
    "Practical review is a gate": "practical-review-is-a-gate",
    "No fabricated authority": "no-fabricated-authority",
  },
  disciplineCarriers: {
    "reader-brings-ordinary-language": ["lexis-style"],
    "rules-are-heuristics": ["lexis-style"],
    "one-home-for-the-rules": ["lexis-style"],
    "house-style-not-universal": ["lexis-style"],
    "load-contract-first": [
      "lexis-polish",
      "lexis-argument",
      "lexis-exposition",
      "lexis-copy",
      "lexis-narrative",
      "lexis-literary",
      "lexis-paper",
      "lexis-practical",
    ],
    "report-missing-relation": ["lexis-polish"],
    "keep-facts-certainty": ["lexis-polish"],
    "argument-rules-one-home": ["lexis-argument"],
    "review-is-a-gate": ["lexis-argument"],
    "exposition-rules-one-home": ["lexis-exposition"],
    "exposition-review-is-a-gate": ["lexis-exposition"],
    "copy-rules-one-home": ["lexis-copy"],
    "copy-review-is-a-gate": ["lexis-copy"],
    "no-fabricated-persuasion": ["lexis-copy"],
    "narrative-rules-one-home": ["lexis-narrative"],
    "narrative-review-is-a-gate": ["lexis-narrative"],
    "no-fabricated-detail": ["lexis-narrative"],
    "keep-author-material-intact": [
      "lexis-argument",
      "lexis-exposition",
      "lexis-copy",
      "lexis-narrative",
      "lexis-literary",
      "lexis-paper",
      "lexis-practical",
    ],
    "literary-rules-one-home": ["lexis-literary"],
    "literary-review-is-a-gate": ["lexis-literary"],
    "no-fabricated-fact": ["lexis-literary"],
    "paper-rules-one-home": ["lexis-paper"],
    "paper-review-is-a-gate": ["lexis-paper"],
    "no-fabricated-source": ["lexis-paper"],
    "practical-rules-one-home": ["lexis-practical"],
    "practical-review-is-a-gate": ["lexis-practical"],
    "no-fabricated-authority": ["lexis-practical"],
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
        "the seven argument-planning nodes and seven audit nodes plus the upstream drafting and polishing calls carry more edges than the shared limit — each step is one action, registered rather than folded",
      "lexis-exposition":
        "the seven explanation-planning nodes and seven audit nodes plus the upstream drafting and polishing calls carry more edges than the shared limit — each step is one action, registered rather than folded",
      "lexis-copy":
        "the seven copy-planning nodes and seven audit nodes plus the upstream writing-fragments, writing-beats and lexis-polish calls carry more edges than the shared limit — each step is one action, registered rather than folded",
      "lexis-narrative":
        "the six narrative-planning nodes and six audit nodes plus the upstream writing-fragments, writing-shape and lexis-polish calls carry more edges than the shared limit — each step is one action, registered rather than folded",
      "lexis-literary":
        "the six literary-planning nodes and six audit nodes plus the upstream writing-fragments, writing-shape and lexis-polish calls carry more edges than the shared limit — each step is one action, registered rather than folded",
      "lexis-paper":
        "the six paper-planning nodes, paper-review and six audit nodes plus the upstream writing-fragments, writing-shape and lexis-polish calls carry more edges than the shared limit — each step is one action, registered rather than folded",
      "lexis-practical":
        "the six practical-planning nodes, practical-review and six audit nodes plus the upstream writing-fragments, writing-shape and lexis-polish calls carry more edges than the shared limit — each step is one action, registered rather than folded",
    },
  },
};
