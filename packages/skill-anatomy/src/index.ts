// packages/skill-anatomy/src/index.ts
// The package's public gate: re-exports only, no logic. The modules behind it are the contract
// types, the source readers, the document / discipline / digraph / growth judgments and the
// check orchestrator.

export { SkillAnatomyCheck } from "./check.ts";
export type {
  AnalyzedSkill,
  AnatomyAuthorBootstrap,
  AnatomyAuthorityMembers,
  AnatomyConsumerPurity,
  AnatomyDigraph,
  AnatomyDisciplineCarriers,
  AnatomyDisciplineElements,
  AnatomyDisciplineFamilies,
  AnatomyFinding,
  AnatomyFrontmatter,
  AnatomyGrowthBoundary,
  AnatomyHostCommands,
  AnatomyNodeDefinitions,
  AnatomyNodeElements,
  AnatomySectionRegistry,
  AnatomySectionRow,
  DigraphEdge,
  DigraphNode,
  DisciplineBlock,
  DisciplineRow,
  SkillAnatomyContract,
  SkillLabelProvider,
  SkillProfile,
  SkillRosterRow,
} from "./contract.ts";
export {
  analyzeSkill,
  digraphSection,
  extractSections,
  h2Headings,
  h2LinesOf,
  leafStrings,
  nodeBlocks,
  parseDigraph,
  readFrontmatter,
  sectionText,
  structureBody,
} from "./source.ts";
