// packages/skill-anatomy/src/document.ts
// The document judgments: the public-section presence, the `# ` title window, the `### ` heading
// kind, the front-matter validity and the consumer-surface purity rule. Every judgment takes
// the concrete contract explicitly — no default.

import { parse as parseYaml } from "yaml";
import type { SkillAnatomyContract } from "./contract.ts";
import { h2Headings, h2LinesOf, readFrontmatter, structureBody } from "./source.ts";

/** RegExp-escape a literal (the contract patterns and heading pins are quoted verbatim). */
const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The public-section presence judgment — the four registry sections are required at every
 *  stage, and the discipline section joins them at the shipped `closed` stage. */
export const publicSectionProblem = (src: string, anatomy: SkillAnatomyContract): string[] => {
  const reg = anatomy.sectionRegistry;
  const present = new Set(h2Headings(src, anatomy));
  const labels: string[] = [];
  for (const key of reg.public) {
    if (key === anatomy.disciplineSection && anatomy.disciplineStage !== "closed") continue;
    const heading = reg.sections[key]?.heading;
    if (heading !== undefined && !present.has(heading)) {
      labels.push(`missing public section \`${heading}\``);
    }
  }
  return labels;
};

/** The `# ` title-domain judgment — two judgments over one window (after the front-matter
 *  fence, before the first `## ` line): exactly one non-empty `# ` title, and no other
 *  non-empty preamble text at the `closed` stage. */
export const titleProblem = (src: string, anatomy: SkillAnatomyContract): string[] => {
  const body = structureBody(src, anatomy);
  const firstH2 = body.search(/^## /m);
  const window = firstH2 === -1 ? body : body.slice(0, firstH2);
  const lines = window.split("\n");
  const titles = lines.filter((line) => line.startsWith("# "));
  if (titles.length === 0) return ['title: missing the "# " heading'];
  if (titles.length > 1) return ['title: more than one "# " heading'];
  const titlePattern = new RegExp(anatomy.sectionRegistry.headingKinds.title.pattern);
  if (!titlePattern.test(titles[0]!.trim())) return ['title: empty "# " heading'];
  if (anatomy.disciplineStage !== "closed") return [];
  const stray = lines.filter(
    (line) => line.trim() !== "" && !line.startsWith("# ") && !line.startsWith("### "),
  );
  return stray.length === 0
    ? []
    : ['title: non-empty text between the front-matter fence and the first "## " heading'];
};

/** The `### ` kind judgment, narrowed per section — inside `## Node Definitions` a `### ` line
 *  must be a backticked node-name heading; inside the discipline section the titles are
 *  discipline titles; every other placement is registry-external. */
export const headingKindProblem = (src: string, anatomy: SkillAnatomyContract): string[] => {
  const body = structureBody(src, anatomy);
  const sections = h2LinesOf(body);
  const registry = anatomy.sectionRegistry;
  const nodeHeading = registry.sections.nodeDefinitions.heading;
  const disciplineHeading = registry.sections[anatomy.disciplineSection]?.heading;
  const nodeName = new RegExp(registry.headingKinds.nodeName.pattern);
  const labels: string[] = [];
  for (const match of body.matchAll(/^### [^\n]*$/gm)) {
    const at = match.index ?? 0;
    const owners = sections.filter((line) => line.start < at);
    const owner = owners[owners.length - 1]?.heading;
    if (owner === disciplineHeading) continue;
    const heading = match[0].trim();
    if (owner === nodeHeading && nodeName.test(heading)) continue;
    labels.push(`unregistered \`### \` heading(s): "${heading}"`);
  }
  return labels;
};

/** The frontmatter judgment — the leading fence block must exist, be closed and parse under a
 *  real YAML parser; returns the finding label, or null when the block parses. */
export const frontmatterProblem = (src: string, anatomy: SkillAnatomyContract): string | null => {
  const front = readFrontmatter(src, anatomy.frontmatter.fence);
  if (front.open === -1) return "the SKILL.md carries no leading frontmatter block";
  if (front.close === -1) return "the SKILL.md frontmatter block is not closed";
  try {
    parseYaml(front.block!);
    return null;
  } catch (err) {
    const detail = err instanceof Error ? err.message.split("\n")[0] : String(err);
    return `the SKILL.md frontmatter fails real YAML parsing — ${detail} (${anatomy.frontmatter.rule})`;
  }
};

/** The standalone legacy-heading judgment — the contract's forbidden standalone `## ` headings
 *  may not appear in the document. */
export const standaloneHeadProblem = (src: string, anatomy: SkillAnatomyContract): string[] => {
  const labels: string[] = [];
  for (const head of anatomy.consumerPurity.standaloneForbiddenHeads) {
    if (new RegExp(`^#{1,2} ${escapeRegExp(head)}$`, "m").test(src)) {
      labels.push(`found standalone "## ${head}" heading`);
    }
  }
  return labels;
};

/** The consumer-surface purity judgment — the growth/refactor narrative headings the contract
 *  forbids may not appear in the document. */
export const consumerPurityProblem = (src: string, anatomy: SkillAnatomyContract): string[] => {
  const labels: string[] = [];
  for (const heading of anatomy.consumerPurity.forbiddenNarrativeHeads) {
    const re = new RegExp(`^${escapeRegExp(heading)}$`, "m");
    if (re.test(src)) {
      labels.push(
        `consumer-surface purity — the SKILL.md carries a growth/refactor narrative heading "${re.source}"`,
      );
    }
  }
  return labels;
};
