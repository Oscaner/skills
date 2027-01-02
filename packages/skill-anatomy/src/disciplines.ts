// packages/skill-anatomy/src/disciplines.ts
// The discipline judgments: the four-field presence, the family closure, the carrier presence,
// the two-way `Applies to` reading, the same-family equation and the `Authority` member check,
// with the discipline-slice readers they share. Every judgment takes the concrete contract
// explicitly — no default.

import type {
  AnatomyFinding,
  DisciplineBlock,
  DisciplineRow,
  SkillAnatomyContract,
  SkillProfile,
} from "./contract.ts";
import { nodeBlocks, parseDigraph, sectionText, structureBody } from "./source.ts";

/** One declared field's value from a block's value record — the field named by the row
 *  contract's own spelling (`applies` → `Applies to`). */
const fieldValue = (values: Record<string, string | null>, field: string): string | null => {
  const key = Object.keys(values).find((k) => k.split(/\s+/)[0]?.toLowerCase() === field);
  return key === undefined ? null : (values[key] ?? null);
};

/** The four field values of one discipline block — the bytes after the declared label
 *  prefix, trimmed. `null` when no line of the block carries the label. */
const fieldValues = (
  block: string,
  anatomy: SkillAnatomyContract,
): Record<string, string | null> => {
  const values: Record<string, string | null> = {};
  const lines = block.split("\n");
  for (const [field, element] of Object.entries(anatomy.disciplineElements)) {
    const re = new RegExp(element.pattern);
    const line = lines.find((l) => re.test(l));
    values[field] = line === undefined ? null : line.replace(re, "").trim();
  }
  return values;
};

/** The discipline section's text — `null` when the skill carries no such section. */
const disciplineSection = (src: string, anatomy: SkillAnatomyContract): string | null => {
  const heading = anatomy.sectionRegistry.sections[anatomy.disciplineSection]?.heading;
  if (heading === undefined) return null;
  return sectionText(structureBody(src, anatomy), heading);
};

/** The disciplines of the discipline section — each `### ` title with the four field values
 *  read once. */
const disciplineBlocks = (src: string, anatomy: SkillAnatomyContract): DisciplineBlock[] => {
  const section = disciplineSection(src, anatomy);
  if (section === null) return [];
  const heads = [...section.matchAll(/^### ([^\n]*)$/gm)].map((m) => ({
    title: m[1]!.trim(),
    start: m.index,
    end: m.index + m[0].length,
  }));
  return heads.map((head, i) => ({
    title: head.title,
    values: fieldValues(section.slice(head.end, heads[i + 1]?.start), anatomy),
  }));
};

/** One discipline's family resolution — the family id its `(skill, title)` row lands in, and how
 *  many family records that pair matched. `family` is the id only on a single match, so a zero
 *  match and an ambiguous match both read `null` while `matches` tells them apart. */
type FamilyResolution = { family: string | null; matches: number };

/** One discipline's family — the family record whose `title` equals the block title and whose
 *  `carriers` names the skill. A title alone identifies nothing: the same title may belong to
 *  two families whose carriers are disjoint. */
const familyOf = (skill: string, title: string, profile: SkillProfile): FamilyResolution => {
  const matched = Object.entries(profile.disciplineFamilies)
    .filter(([, record]) => record.title === title && record.carriers.includes(skill))
    .map(([family]) => family);
  return { family: matched.length === 1 ? matched[0]! : null, matches: matched.length };
};

/** The node names one `Applies to` value carries — a `·`-separated list, backticks optional. */
const appliesToNames = (values: Record<string, string | null>): string[] => {
  const applies = fieldValue(values, "applies") ?? "";
  return applies
    .split("·")
    .map((part) => part.replace(/`/g, "").trim())
    .filter((name) => name !== "");
};

/** One node's `Do` element text — the label line plus its continuation lines, up to the next
 *  declared element. */
const doElementText = (block: string, anatomy: SkillAnatomyContract): string | null => {
  const lines = block.split("\n");
  const doPattern = new RegExp(anatomy.nodeElements.do.pattern);
  const at = lines.findIndex((line) => doPattern.test(line));
  if (at === -1) return null;
  const elementPatterns = Object.values(anatomy.nodeElements).map(
    (element) => new RegExp(element.pattern),
  );
  const tail = lines.slice(at + 1);
  const nextElement = tail.findIndex((line) => elementPatterns.some((re) => re.test(line)));
  return [lines[at]!, ...(nextElement === -1 ? tail : tail.slice(0, nextElement))].join("\n");
};

/** The partition rows one skill contributes — the family derived from the profile's
 *  `disciplineFamilies` for this skill's `(skill, title)` rows. */
export const partitionRows = (
  skill: string,
  src: string,
  profile: SkillProfile,
  anatomy: SkillAnatomyContract,
): DisciplineRow[] =>
  disciplineBlocks(src, anatomy).map(({ title, values }) => ({
    skill,
    family: familyOf(skill, title, profile).family ?? "",
    applies: fieldValue(values, "applies") ?? "",
    rule: fieldValue(values, "rule") ?? "",
    reason: fieldValue(values, "reason") ?? "",
    authority: fieldValue(values, "authority") ?? "",
  }));

/** The four-field presence judgment — every declared discipline field must carry a non-empty
 *  value in every discipline block. */
export const disciplinePresenceProblem = (src: string, anatomy: SkillAnatomyContract): string[] => {
  const labels: string[] = [];
  for (const { title, values } of disciplineBlocks(src, anatomy)) {
    for (const [field, value] of Object.entries(values)) {
      if (value === null) labels.push(`discipline ${title}: missing its **${field}** field`);
      else if (value === "") labels.push(`discipline ${title}: empty **${field}**`);
    }
  }
  return labels;
};

/** Arm (a) — the discipline-title closure: every `### ` discipline title resolves to exactly one
 *  family record for this skill's `(skill, title)` pair. Zero matches leaves the title outside the
 *  family table and more than one leaves the row in no single family; both are red. */
export const disciplineFamilyProblem = (
  skill: string,
  src: string,
  profile: SkillProfile,
  anatomy: SkillAnatomyContract,
): string[] => {
  const labels: string[] = [];
  for (const { title } of disciplineBlocks(src, anatomy)) {
    const { matches } = familyOf(skill, title, profile);
    if (matches === 0) {
      labels.push(
        `arm (a): discipline title "${title}" carries no row in the discipline family table`,
      );
    } else if (matches > 1) {
      labels.push(
        `arm (a): discipline title "${title}" matches ${matches} families in the discipline family table`,
      );
    }
  }
  return labels;
};

/** The CARRIER arm — each family record declares the skills that owe it, and this reads those
 *  declarations as the outer iteration. */
export const carrierPresenceProblem = (
  rowsBySkill: ReadonlyMap<string, readonly DisciplineRow[]>,
  profile: SkillProfile,
): AnatomyFinding[] => {
  const findings: AnatomyFinding[] = [];
  for (const [family, record] of Object.entries(profile.disciplineFamilies)) {
    for (const carrier of record.carriers) {
      const ownRows = rowsBySkill.get(carrier);
      if (ownRows === undefined) {
        findings.push({
          label: `carrier: ${carrier} is declared a carrier of family ${family} and names no skill`,
          skill: carrier,
        });
      } else if (!ownRows.some((row) => row.family === family)) {
        findings.push({
          label: `carrier: ${carrier} is a declared carrier of family ${family} and carries none of it`,
          skill: carrier,
        });
      }
    }
  }
  return findings;
};

/** Arm (b) — the two-way `Applies to` judgment: existence against the digraph's node labels
 *  and coverage of every dispatch node. */
export const appliesToProblem = (src: string, anatomy: SkillAnatomyContract): string[] => {
  if (disciplineSection(src, anatomy) === null) return [];
  const labels: string[] = [];
  const nodeLabels = new Set(
    parseDigraph(src, anatomy)
      .nodes.filter((node) => node.type !== "terminal")
      .map((node) => node.label),
  );
  const blocks = disciplineBlocks(src, anatomy);
  const named = new Set<string>();
  for (const { values } of blocks) {
    for (const name of appliesToNames(values)) named.add(name);
  }
  for (const { title, values } of blocks) {
    for (const name of appliesToNames(values)) {
      if (nodeLabels.has(name)) continue;
      labels.push(
        `arm (b) existence: discipline ${title}: Applies to value \`${name}\` names no node of this skill's digraph`,
      );
    }
  }
  const dispatchCall = new RegExp(anatomy.hostCommands.dispatchCall.pattern);
  for (const { name, block } of nodeBlocks(src)) {
    const doText = doElementText(block, anatomy);
    if (doText === null || !dispatchCall.test(doText)) continue;
    if (named.has(name)) continue;
    labels.push(
      `arm (b) coverage: dispatch node \`${name}\` is named by no discipline's Applies to`,
    );
  }
  return labels;
};

/** Arm (c) — the same-family equation over the derived partition rows; each row carries its
 *  own `skill`, and only rows resolved into the same family are compared. */
export const familyEquality = (rows: readonly DisciplineRow[]): AnatomyFinding[] => {
  const findings: AnatomyFinding[] = [];
  const groups = new Map<string, DisciplineRow[]>();
  for (const row of rows) {
    if (row.family === "") continue;
    const group = groups.get(row.family);
    if (group === undefined) groups.set(row.family, [row]);
    else group.push(row);
  }
  for (const [family, group] of groups) {
    const head = group[0]!;
    for (const row of group.slice(1)) {
      for (const field of ["rule", "reason", "authority"] as const) {
        if (head[field] === row[field]) continue;
        findings.push({
          label: `arm (c): family ${family}: **${field}** differs between ${head.skill} and ${row.skill}`,
          skill: row.skill,
        });
      }
    }
  }
  return findings;
};

/** Arm (d) — the `Authority` member judgment inside the profile: a `words:` value's token
 *  must be a label the profile's label provider prints, and a value without that prefix must
 *  be one of the profile's typed literals. */
export const authorityMemberProblem = (
  src: string,
  profile: SkillProfile,
  anatomy: SkillAnatomyContract,
): string[] => {
  const members = new Set(profile.labelProvider?.renderedLabels() ?? []);
  const labels: string[] = [];
  for (const { title, values } of disciplineBlocks(src, anatomy)) {
    const value = fieldValue(values, "authority") ?? "";
    if (value === "") continue;
    if (value.startsWith("words:")) {
      const token = value.slice("words:".length);
      if (!members.has(token)) {
        labels.push(
          `arm (d): discipline ${title}: \`${value}\` names no word the engine prints to the reader`,
        );
      }
      continue;
    }
    if (!profile.authorityMembers.typed.includes(value)) {
      labels.push(
        `arm (d): discipline ${title}: \`${value}\` is neither a \`words:\` member nor a typed literal`,
      );
    }
  }
  return labels;
};
