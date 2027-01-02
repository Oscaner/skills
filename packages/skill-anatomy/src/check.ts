// packages/skill-anatomy/src/check.ts
// The anatomy check — the orchestrating class that discovers the live skills, runs every
// judgment module over each skill and aggregates the findings. The public static predicates
// remain as thin facades delegating to their owning modules. Every judgment takes the concrete
// contract explicitly; the package carries no default.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type {
  AnalyzedSkill,
  AnatomyFinding,
  DisciplineRow,
  SkillAnatomyContract,
  SkillProfile,
  SkillRosterRow,
} from "./contract.ts";
import {
  edgeConditionProblem as edgeConditions,
  familyShapeFindings,
  nodeCompletenessProblem as nodeCompleteness,
} from "./digraph.ts";
import {
  appliesToProblem as appliesTo,
  authorityMemberProblem as authorityMember,
  carrierPresenceProblem as carrierPresence,
  disciplineFamilyProblem as disciplineFamily,
  disciplinePresenceProblem as disciplinePresence,
  partitionRows,
  familyEquality as sameFamilyEquality,
} from "./disciplines.ts";
import {
  consumerPurityProblem,
  frontmatterProblem,
  headingKindProblem,
  publicSectionProblem,
  standaloneHeadProblem,
  titleProblem,
} from "./document.ts";
import { growthBoundaryFindings } from "./growth.ts";
import { analyzeSkill } from "./source.ts";

/** SkillAnatomyCheck — the anatomy judging driven by a plugin profile, a skills root and a
 *  concrete anatomy contract. The generic structure grammar comes from the contract; the
 *  plugin-specific roster, discipline family records, authority members, author
 *  bootstrap entries, growth boundary, edge-condition words and the optional rendered-label
 *  provider come from the profile. The constructor discovers the live skills; check() returns
 *  the aggregated findings (empty = pass). */
export class SkillAnatomyCheck {
  readonly #profile: SkillProfile;
  readonly #skillsRoot: string;
  readonly #anatomy: SkillAnatomyContract;
  readonly #findings: AnatomyFinding[] = [];

  constructor(profile: SkillProfile, skillsRoot: string, anatomy: SkillAnatomyContract) {
    this.#profile = profile;
    this.#skillsRoot = skillsRoot;
    this.#anatomy = anatomy;
  }

  /** Run the whole anatomy judgment over the live skills — the aggregated findings. */
  check(): AnatomyFinding[] {
    this.#findings.length = 0;
    const anatomy = this.#anatomy;
    const profile = this.#profile;
    const skillsRoot = this.#skillsRoot;
    const skillDirs = readdirSync(skillsRoot, { withFileTypes: true })
      .filter((ent) => ent.isDirectory())
      .map((ent) => ent.name);

    const reg = anatomy.sectionRegistry;
    const SECTION_HEADINGS = Object.fromEntries(
      Object.entries(reg.sections).map(([key, node]) => [key, node.heading]),
    ) as Record<string, string>;
    const ELEMENT_PATTERNS = Object.fromEntries(
      Object.entries(anatomy.nodeElements).map(([field, node]) => [
        field,
        new RegExp(node.pattern, "m"),
      ]),
    ) as Record<string, RegExp>;
    const nextToken = anatomy.hostCommands.nextLine.token;
    const nextCommand = new RegExp(anatomy.hostCommands.nextLine.commandPattern);

    const rows: DisciplineRow[] = [];
    const rowsBySkill = new Map<string, DisciplineRow[]>();

    for (const name of skillDirs) {
      const skillPath = path.join(skillsRoot, name, "SKILL.md");
      const an = analyzeSkill(name, readFileSync(skillPath, "utf8"), anatomy);

      const known = new Set(Object.values(SECTION_HEADINGS));
      for (const h of an.headings.h2.filter((h) => !known.has(h))) {
        this.#findings.push({ label: `unregistered \`## \` heading(s): "${h}"`, skill: name });
      }
      for (const label of publicSectionProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of titleProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of disciplinePresence(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of disciplineFamily(name, an.src, profile, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of appliesTo(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of authorityMember(an.src, profile, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of headingKindProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      const ownRows = partitionRows(name, an.src, profile, anatomy);
      rowsBySkill.set(name, ownRows);
      rows.push(...ownRows);

      if (an.digraph.mermaid === null) {
        this.#findings.push({
          label: "the Flow Digraph section carries no mermaid block",
          skill: name,
        });
      } else if (an.digraph.trailing.trim() !== "") {
        this.#findings.push({
          label: `prose after the mermaid block ("${an.digraph.trailing.trim().split("\n")[0]}")`,
          skill: name,
        });
      }

      for (const label of nodeCompleteness(an)) {
        this.#findings.push({ label, skill: name });
      }

      for (const { name: nodeName, block } of an.blocks) {
        for (const [field, re] of Object.entries(ELEMENT_PATTERNS)) {
          if (!re.test(block)) {
            this.#findings.push({
              label: `node \`${nodeName}\` missing its **${field}:** element`,
              skill: name,
            });
          }
        }
      }

      for (const label of standaloneHeadProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }

      const row = profile.roster[name];
      if (row !== undefined) {
        this.#findings.push(...familyShapeFindings(name, an, row.family, anatomy));
      }

      for (const label of edgeConditions(an, profile, anatomy, row)) {
        this.#findings.push({ label, skill: name });
      }
      for (const line of an.src.split("\n")) {
        const station = line.indexOf(nextToken);
        if (station === -1) continue;
        if (nextCommand.test(line.slice(station))) {
          this.#findings.push({
            label: anatomy.hostCommands.nextLine.strayCommandFinding,
            skill: name,
          });
        }
      }

      this.#authorBootstrapFindings(name, an, profile);

      const frontmatter = frontmatterProblem(an.src, anatomy);
      if (frontmatter !== null) this.#findings.push({ label: frontmatter, skill: name });
    }

    const registered = Object.keys(profile.roster).sort();
    const discovered = [...skillDirs].sort();
    for (const name of registered.filter((name) => !discovered.includes(name))) {
      this.#findings.push({ label: `missing registered skill: ${name}`, skill: name });
    }
    for (const name of discovered.filter((name) => !registered.includes(name))) {
      this.#findings.push({ label: `unregistered skill directory: ${name}`, skill: name });
    }

    for (const name of skillDirs) {
      const skillPath = path.join(skillsRoot, name, "SKILL.md");
      const an = analyzeSkill(name, readFileSync(skillPath, "utf8"), anatomy);
      this.#findings.push(...growthBoundaryFindings(name, an, profile));
      for (const label of consumerPurityProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
    }

    this.#findings.push(...carrierPresence(rowsBySkill, profile));
    this.#findings.push(...sameFamilyEquality(rows));

    return this.#findings;
  }

  /** The bidirectional node ↔ definition completeness — every rect node owes a backticked
   *  `### ` definition, and every backticked section names a digraph node. */
  static nodeCompletenessProblem(an: AnalyzedSkill): string[] {
    return nodeCompleteness(an);
  }

  /** The edge-condition contract findings — every edge out of a decision node carries an
   *  explicit condition label; the loop hub compound node carries exactly the pinned number of
   *  out-edges whose labels the contract pins and the profile's edge-condition word set
   *  carries, and the allowlist also governs the labeled edges touching an inner subgraph node. */
  static edgeConditionProblem(
    an: AnalyzedSkill,
    profile: SkillProfile,
    anatomy: SkillAnatomyContract,
    row?: SkillRosterRow,
  ): string[] {
    return edgeConditions(an, profile, anatomy, row);
  }

  /** The public-section presence judgment — the four registry sections are required at every
   *  stage, and the discipline section joins them at the shipped `closed` stage. */
  static publicSectionProblem(src: string, anatomy: SkillAnatomyContract): string[] {
    return publicSectionProblem(src, anatomy);
  }

  /** The `# ` title-domain judgment — two judgments over one window (after the front-matter
   *  fence, before the first `## ` line): exactly one non-empty `# ` title, and no other
   *  non-empty preamble text at the `closed` stage. */
  static titleProblem(src: string, anatomy: SkillAnatomyContract): string[] {
    return titleProblem(src, anatomy);
  }

  /** The four-field presence judgment — every declared discipline field must carry a non-empty
   *  value in every discipline block. */
  static disciplinePresenceProblem(src: string, anatomy: SkillAnatomyContract): string[] {
    return disciplinePresence(src, anatomy);
  }

  /** Arm (a) — the discipline-title closure: every `### ` discipline title resolves to exactly
   *  one family record for this skill's `(skill, title)` pair. */
  static disciplineFamilyProblem(
    skill: string,
    src: string,
    profile: SkillProfile,
    anatomy: SkillAnatomyContract,
  ): string[] {
    return disciplineFamily(skill, src, profile, anatomy);
  }

  /** The CARRIER arm — each family record declares the skills that owe it, and this reads those
   *  declarations as the outer iteration. */
  static carrierPresenceProblem(
    rowsBySkill: ReadonlyMap<string, readonly DisciplineRow[]>,
    profile: SkillProfile,
  ): AnatomyFinding[] {
    return carrierPresence(rowsBySkill, profile);
  }

  /** Arm (b) — the two-way `Applies to` judgment: existence against the digraph's node labels
   *  and coverage of every dispatch node. */
  static appliesToProblem(src: string, anatomy: SkillAnatomyContract): string[] {
    return appliesTo(src, anatomy);
  }

  /** Arm (c) — the same-family equation over the derived partition rows; each row carries its
   *  own `skill`. */
  static familyEquality(rows: readonly DisciplineRow[]): AnatomyFinding[] {
    return sameFamilyEquality(rows);
  }

  /** Arm (d) — the `Authority` member judgment inside the profile: a `words:` value's token
   *  must be a label the profile's label provider prints, and a value without that prefix must
   *  be one of the profile's typed literals. */
  static authorityMemberProblem(
    src: string,
    profile: SkillProfile,
    anatomy: SkillAnatomyContract,
  ): string[] {
    return authorityMember(src, profile, anatomy);
  }

  /** The `### ` kind judgment, narrowed per section — inside `## Node Definitions` a `### ` line
   *  must be a backticked node-name heading; inside the discipline section the titles are
   *  discipline titles; every other placement is registry-external. */
  static headingKindProblem(src: string, anatomy: SkillAnatomyContract): string[] {
    return headingKindProblem(src, anatomy);
  }

  /** The frontmatter judgment as a pure static — returns the finding label, or null when the
   *  frontmatter block parses. */
  static frontmatterProblem(src: string, anatomy: SkillAnatomyContract): string | null {
    return frontmatterProblem(src, anatomy);
  }

  /** The author-entry bootstrap findings: for each registered content-authoring entry (this
   *  skill's own entries only), the node's definition block must carry its skeleton bootstrap
   *  literal. */
  #authorBootstrapFindings(name: string, an: AnalyzedSkill, profile: SkillProfile): void {
    const pattern = profile.authorBootstrap.skeletonCommandPattern;
    const re = pattern === undefined ? null : new RegExp(pattern);
    for (const entry of profile.authorBootstrap.entries) {
      if (entry.skill !== name) continue;
      const block = an.blocks.find((b) => b.name === entry.node);
      if (block === undefined) {
        this.#findings.push({
          label: `the registered author-entry node \`${entry.node}\` has no definition block`,
          skill: name,
        });
      } else if (re !== null && !re.test(block.block)) {
        this.#findings.push({
          label: `the author-entry node \`${entry.node}\` is missing its skeleton bootstrap literal (\`${pattern}\`)`,
          skill: name,
        });
      }
    }
  }
}
