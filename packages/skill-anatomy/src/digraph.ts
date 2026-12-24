// packages/skill-anatomy/src/digraph.ts
// The digraph judgments: the bidirectional node ↔ definition completeness, the edge-condition
// contract and the family-shape rule. The hub name, its pinned conditions and the blocked
// terminal token come from the contract; the edge-condition words come from the profile. Every
// judgment takes the concrete contract explicitly — no default.

import type {
  AnalyzedSkill,
  AnatomyFinding,
  SkillAnatomyContract,
  SkillProfile,
  SkillRosterRow,
} from "./contract.ts";

/** The bidirectional node ↔ definition completeness — every rect node owes a backticked
 *  `### ` definition, and every backticked section names a digraph node. */
export const nodeCompletenessProblem = (an: AnalyzedSkill): string[] => {
  const labels: string[] = [];
  const nodeLabels = new Set(an.nodes.filter((n) => n.type === "rect").map((n) => n.label));
  const diamonds = new Set(an.nodes.filter((n) => n.type === "diamond").map((n) => n.label));
  for (const n of an.nodes.filter((n) => n.type === "rect" && !an.sections.includes(n.label))) {
    labels.push(`dangling node without a \`### \`node\`\` definition: "${n.label}" (id=${n.id})`);
  }
  for (const s of an.sections.filter((s) => !nodeLabels.has(s) && !diamonds.has(s))) {
    labels.push(`orphan \`### \` section with no digraph node: \`${s}\``);
  }
  return labels;
};

/** The edge-condition contract findings — every edge out of a decision node carries an
 *  explicit condition label; the loop hub compound node carries exactly the pinned number of
 *  out-edges whose labels the contract pins and the profile's edge-condition word set carries,
 *  and the allowlist also governs the labeled edges touching an inner subgraph node. */
export const edgeConditionProblem = (
  an: AnalyzedSkill,
  profile: SkillProfile,
  anatomy: SkillAnatomyContract,
  row?: SkillRosterRow,
): string[] => {
  const labels: string[] = [];
  const labelId = new Map<string, string>();
  const idLabel = new Map<string, string>();
  const innerIds = new Set<string>();
  for (const node of an.nodes) {
    labelId.set(node.label, node.id);
    idLabel.set(node.id, node.label);
    if (node.subgraph !== null) innerIds.add(node.id);
  }
  const diamondIds = new Set(an.nodes.filter((n) => n.type === "diamond").map((n) => n.id));

  for (const edge of an.edges) {
    if (diamondIds.has(edge.from) && edge.label === "") {
      labels.push(`unlabeled decision edge ${edge.from} → ${edge.to}`);
    }
  }

  const familyRow = row ?? profile.roster[an.name];
  if (familyRow === undefined || familyRow.family !== "loop") return labels;

  const hubShape = anatomy.digraph.loopHubNode;
  const hub = hubShape.name;
  const hubId = labelId.get(hub);
  if (hubId === undefined) return labels;
  const conditions = profile.edgeConditionWords;
  const out = an.edges.filter((e) => e.from === hubId);

  const selfLoop = an.edges.find((e) => e.from === hubId && e.to === hubId);
  const failureFace = out.find((e) => e.label === hubShape.failureFaceCondition);
  if (selfLoop === undefined || selfLoop.label !== hubShape.selfLoopCondition) {
    labels.push(
      `the ${hub} self-loop must carry the pinned condition label "${hubShape.selfLoopCondition}"`,
    );
  }
  if (
    failureFace === undefined ||
    !(idLabel.get(failureFace.to) ?? "").startsWith(anatomy.blockedTerminal.stateToken)
  ) {
    labels.push(
      `the ${hub} failure face must be the "${hubShape.failureFaceCondition}" edge into the ${anatomy.blockedTerminal.stateToken} terminal`,
    );
  }
  const expectedOut = hubShape.expectedOutEdges;
  if (out.length !== expectedOut) {
    labels.push(
      `the ${hub} hub carries ${out.length} out-edge(s), expected exactly the ${expectedOut} pinned`,
    );
  }
  for (const edge of out) {
    if (!conditions.includes(edge.label)) {
      labels.push(
        `the ${hub} out-edge label "${edge.label}" is outside the engine-lexicon pinned phrases`,
      );
    }
  }
  for (const edge of an.edges) {
    if (edge.from === hubId) continue;
    if (edge.label === "") continue;
    if (!innerIds.has(edge.from) && !innerIds.has(edge.to)) continue;
    if (conditions.includes(edge.label)) continue;
    labels.push(
      `the inner subgraph edge label "${edge.label}" is outside the engine-lexicon pinned phrases`,
    );
  }
  return labels;
};

/** The unified-skeleton family-shape findings — the loop family carries the shared hub + its
 *  single self-loop; the close/onepass families are the explicit no-self-loop exceptions, and
 *  the close family carries its finish semantic gate. */
export const familyShapeFindings = (
  name: string,
  an: AnalyzedSkill,
  family: SkillRosterRow["family"],
  anatomy: SkillAnatomyContract,
): AnatomyFinding[] => {
  const findings: AnatomyFinding[] = [];
  const hub = anatomy.digraph.loopHubNode.name;
  const hubNode = an.nodes.find((n) => n.label === hub);
  const hubSelfLoop =
    hubNode !== undefined && an.edges.some((e) => e.from === hubNode.id && e.to === hubNode.id);
  if (family === "loop") {
    if (hubNode === undefined) {
      findings.push({ label: `missing the shared ${hub} hub`, skill: name });
    } else {
      if (!hubNode.compound) {
        findings.push({
          label: `the ${hub} hub is not a compound subgraph node`,
          skill: name,
        });
      }
      if (!hubSelfLoop) {
        findings.push({ label: `the ${hub} hub carries no single self-loop`, skill: name });
      }
    }
  } else {
    if (hubSelfLoop) {
      findings.push({
        label: `the no-self-loop family carries a ${hub} self-loop`,
        skill: name,
      });
    }
    if (
      family === "close" &&
      !an.nodes.some((n) => n.type === "diamond" && n.label.startsWith("finish"))
    ) {
      findings.push({
        label: "the close family is missing its finish semantic gate",
        skill: name,
      });
    }
  }
  return findings;
};
