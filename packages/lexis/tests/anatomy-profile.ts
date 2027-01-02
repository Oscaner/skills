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
    "reader-brings-ordinary-language": {
      title: "The reader brings ordinary language",
      carriers: ["lexis-style"],
    },
    "rules-are-heuristics": { title: "Rules are heuristics", carriers: ["lexis-style"] },
    "one-home-for-the-rules": { title: "One home for the rules", carriers: ["lexis-style"] },
    "house-style-not-universal": {
      title: "House style is not a universal norm",
      carriers: ["lexis-style"],
    },
    "load-contract-first": {
      title: "Load the contract first",
      carriers: [
        "lexis-polish",
        "lexis-argument",
        "lexis-exposition",
        "lexis-copy",
        "lexis-narrative",
        "lexis-literary",
        "lexis-paper",
        "lexis-practical",
      ],
    },
    "report-missing-relation": {
      title: "Report the missing relation before the rewrite",
      carriers: ["lexis-polish"],
    },
    "keep-facts-certainty": {
      title: "Keep facts and certainty intact",
      carriers: ["lexis-polish"],
    },
    "argument-rules-one-home": {
      title: "Argument rules have one home",
      carriers: ["lexis-argument"],
    },
    "review-is-a-gate": { title: "Review is a gate", carriers: ["lexis-argument"] },
    "keep-author-material-intact": {
      title: "Keep the author's material intact",
      carriers: [
        "lexis-argument",
        "lexis-copy",
        "lexis-narrative",
        "lexis-literary",
        "lexis-paper",
        "lexis-practical",
      ],
    },
    "keep-author-material-intact-exposition": {
      title: "Keep the author's material intact",
      carriers: ["lexis-exposition"],
    },
    "exposition-rules-one-home": {
      title: "Explanation rules have one home",
      carriers: ["lexis-exposition"],
    },
    "exposition-review-is-a-gate": {
      title: "Explanation review is a gate",
      carriers: ["lexis-exposition"],
    },
    "copy-rules-one-home": { title: "Copy rules have one home", carriers: ["lexis-copy"] },
    "copy-review-is-a-gate": { title: "Copy review is a gate", carriers: ["lexis-copy"] },
    "no-fabricated-persuasion": { title: "No fabricated persuasion", carriers: ["lexis-copy"] },
    "narrative-rules-one-home": {
      title: "Narrative rules have one home",
      carriers: ["lexis-narrative"],
    },
    "narrative-review-is-a-gate": {
      title: "Narrative review is a gate",
      carriers: ["lexis-narrative"],
    },
    "no-fabricated-detail": { title: "No fabricated detail", carriers: ["lexis-narrative"] },
    "literary-rules-one-home": {
      title: "Literary rules have one home",
      carriers: ["lexis-literary"],
    },
    "literary-review-is-a-gate": {
      title: "Literary review is a gate",
      carriers: ["lexis-literary"],
    },
    "no-fabricated-fact": { title: "No fabricated fact", carriers: ["lexis-literary"] },
    "paper-rules-one-home": { title: "Paper rules have one home", carriers: ["lexis-paper"] },
    "paper-review-is-a-gate": { title: "Paper review is a gate", carriers: ["lexis-paper"] },
    "no-fabricated-source": { title: "No fabricated source", carriers: ["lexis-paper"] },
    "practical-rules-one-home": {
      title: "Practical rules have one home",
      carriers: ["lexis-practical"],
    },
    "practical-review-is-a-gate": {
      title: "Practical review is a gate",
      carriers: ["lexis-practical"],
    },
    "no-fabricated-authority": {
      title: "No fabricated authority",
      carriers: ["lexis-practical"],
    },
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
