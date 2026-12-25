// packages/skill-anatomy/src/__tests__/digraph.test.ts
// The digraph judgments' tests — the bidirectional node ↔ definition completeness, the
// edge-condition contract around the compound loop hub and the inner-subgraph label allowlist.
// Every fixture is a generic probe that owns its names; the shared predicate contract and base
// profile fixtures live in the helper, the case-specific words stay here.

import { describe, expect, it } from "vitest";
import {
  analyzeSkill,
  SkillAnatomyCheck,
  type SkillProfile,
  type SkillRosterRow,
} from "../index.ts";
import { PROBE_PROFILE as BASE_PROBE_PROFILE, PROBE_ANATOMY } from "./probe-anatomy.ts";

/** The probe profile — the base profile plus the edge-condition words the digraph judgment reads. */
const PROBE_PROFILE: SkillProfile = {
  ...BASE_PROBE_PROFILE,
  edgeConditionWords: [
    "until next is terminal",
    "no next",
    "APPROVED",
    "CHANGES_REQUESTED",
    "REVIEW_FIX",
    "done",
    "next-wave",
    "review",
    "fix",
    "backfill?",
  ],
};

const PROBE_SLUG = "2026-01-01-demo-p39-design";

const probeSkill = (options: {
  mermaid?: readonly string[];
  nodes?: ReadonlyArray<{ name: string; lines: readonly string[] }>;
}): string => {
  const lines = [
    "---",
    `name: ${PROBE_SLUG}`,
    "description: an inline probe",
    "---",
    "",
    `# ${PROBE_SLUG}`,
    "",
    "## Flow Digraph",
    "",
    "```mermaid",
    ...(options.mermaid ?? ["flowchart TD", "  run[run] --> finish{finish?}"]),
    "```",
    "",
    "## Node Definitions",
    "",
  ];
  for (const node of options.nodes ?? []) {
    lines.push(`### \`${node.name}\``, "", ...node.lines, "");
  }
  lines.push("## Invariants", "", "## Failure Modes", "", "## Disciplines", "", "");
  return lines.join("\n");
};

const LOOP_ROW: SkillRosterRow = { role: "orchestrator", family: "loop" };

describe("the node ↔ definition completeness judgment", () => {
  it("reds an inner subgraph node without a definition and keeps the defined neighbour green", () => {
    const mermaid = [
      "flowchart TD",
      "  A[entry] --> L",
      "  subgraph L[NEXT-LOOP]",
      "    R[review-round] -->|fix| L",
      "  end",
      "  L -->|until next is terminal| L",
      "  L -->|no next| Z((BLOCKED))",
    ];
    const quad = ["- **Do**: one", "- **Read**: two", "- **Exit**: three", "- **Fail**: four"];
    const red = analyzeSkill(
      "probe-red-inner",
      probeSkill({
        mermaid,
        nodes: [
          { name: "entry", lines: quad },
          { name: "NEXT-LOOP", lines: quad },
        ],
      }),
      PROBE_ANATOMY,
    );
    expect(SkillAnatomyCheck.nodeCompletenessProblem(red)).toEqual([
      'dangling node without a `### `node`` definition: "review-round" (id=R)',
    ]);
    const green = analyzeSkill(
      "probe-green-inner",
      probeSkill({
        mermaid,
        nodes: [
          { name: "entry", lines: quad },
          { name: "NEXT-LOOP", lines: quad },
          { name: "review-round", lines: quad },
        ],
      }),
      PROBE_ANATOMY,
    );
    expect(SkillAnatomyCheck.nodeCompletenessProblem(green)).toEqual([]);
  });

  it("reds a definition heading naming no digraph node — the matched neighbour is green", () => {
    const quad = ["- **Do**: one", "- **Read**: two", "- **Exit**: three", "- **Fail**: four"];
    const red = analyzeSkill(
      "probe-orphan",
      probeSkill({
        nodes: [
          { name: "run", lines: quad },
          { name: "finish?", lines: quad },
          { name: "ghost", lines: quad },
        ],
      }),
      PROBE_ANATOMY,
    );
    expect(SkillAnatomyCheck.nodeCompletenessProblem(red)).toEqual([
      "orphan `### ` section with no digraph node: `ghost`",
    ]);
  });
});

describe("the edge-condition contract", () => {
  it("reds a hub third out-edge — the two pinned out-edges are green", () => {
    const base = [
      "flowchart TD",
      "  A[entry] --> L",
      "  subgraph L[NEXT-LOOP]",
      "    R[review-round] -->|fix| F[fix-round]",
      "    F -->|review| R",
      "  end",
      "  L -->|until next is terminal| L",
      "  L -->|no next| Z((BLOCKED))",
    ];
    const green = analyzeSkill("probe-green-hub", probeSkill({ mermaid: base }), PROBE_ANATOMY);
    expect(
      SkillAnatomyCheck.edgeConditionProblem(green, PROBE_PROFILE, PROBE_ANATOMY, LOOP_ROW),
    ).toEqual([]);
    const red = analyzeSkill(
      "probe-red-hub",
      probeSkill({
        mermaid: [...base.slice(0, -1), "  L -->|review| A", base[base.length - 1]!],
      }),
      PROBE_ANATOMY,
    );
    expect(
      SkillAnatomyCheck.edgeConditionProblem(red, PROBE_PROFILE, PROBE_ANATOMY, LOOP_ROW),
    ).toEqual(["the NEXT-LOOP hub carries 3 out-edge(s), expected exactly the 2 pinned"]);
  });

  it("governs inner labeled edges only — an inner bogus label is red, outer local labels and backfill? are green", () => {
    const green = analyzeSkill(
      "probe-inner-green",
      probeSkill({
        mermaid: [
          "flowchart TD",
          "  D{doc-tracked?} -->|tracked| A[entry]",
          "  D -->|untracked| L",
          "  subgraph L[NEXT-LOOP]",
          "    R[review-round] -->|backfill?| B[backfill-document]",
          "    B -->|review| R",
          "  end",
          "  L -->|until next is terminal| L",
          "  L -->|no next| Z((BLOCKED))",
        ],
      }),
      PROBE_ANATOMY,
    );
    expect(
      SkillAnatomyCheck.edgeConditionProblem(green, PROBE_PROFILE, PROBE_ANATOMY, LOOP_ROW),
    ).toEqual([]);
    const red = analyzeSkill(
      "probe-inner-red",
      probeSkill({
        mermaid: [
          "flowchart TD",
          "  A[entry] --> L",
          "  subgraph L[NEXT-LOOP]",
          "    R[review-round] -->|stale| F[fix-round]",
          "  end",
          "  L -->|until next is terminal| L",
          "  L -->|no next| Z((BLOCKED))",
        ],
      }),
      PROBE_ANATOMY,
    );
    expect(
      SkillAnatomyCheck.edgeConditionProblem(red, PROBE_PROFILE, PROBE_ANATOMY, LOOP_ROW),
    ).toEqual([
      'the inner subgraph edge label "stale" is outside the engine-lexicon pinned phrases',
    ]);
  });

  it("scopes the allowlist by endpoints — an inner-to-inner edge declared after `end` is governed, its pinned neighbour is green", () => {
    const base = [
      "flowchart TD",
      "  A[entry] --> L",
      "  subgraph L[NEXT-LOOP]",
      "    R[review-round] -->|fix| F[fix-round]",
      "  end",
      "  R -->|%LABEL%| F",
      "  L -->|until next is terminal| L",
      "  L -->|no next| Z((BLOCKED))",
    ];
    const red = analyzeSkill(
      "probe-inner-outside-red",
      probeSkill({ mermaid: base.map((line) => line.replace("%LABEL%", "bogus")) }),
      PROBE_ANATOMY,
    );
    expect(
      SkillAnatomyCheck.edgeConditionProblem(red, PROBE_PROFILE, PROBE_ANATOMY, LOOP_ROW),
    ).toEqual([
      'the inner subgraph edge label "bogus" is outside the engine-lexicon pinned phrases',
    ]);
    const green = analyzeSkill(
      "probe-inner-outside-green",
      probeSkill({ mermaid: base.map((line) => line.replace("%LABEL%", "review")) }),
      PROBE_ANATOMY,
    );
    expect(
      SkillAnatomyCheck.edgeConditionProblem(green, PROBE_PROFILE, PROBE_ANATOMY, LOOP_ROW),
    ).toEqual([]);
  });

  it("reds an unlabeled edge out of a decision node — a labeled neighbour is green", () => {
    const quad = ["- **Do**: one", "- **Read**: two", "- **Exit**: three", "- **Fail**: four"];
    const red = analyzeSkill(
      "probe-unlabeled",
      probeSkill({
        mermaid: ["flowchart TD", "  run[run] --> ready{ready?}", "  ready --> done((DONE))"],
        nodes: [{ name: "run", lines: quad }],
      }),
      PROBE_ANATOMY,
    );
    expect(SkillAnatomyCheck.edgeConditionProblem(red, PROBE_PROFILE, PROBE_ANATOMY)).toEqual([
      "unlabeled decision edge ready → done",
    ]);
    const green = analyzeSkill(
      "probe-labeled",
      probeSkill({
        mermaid: ["flowchart TD", "  run[run] --> ready{ready?}", "  ready -->|yes| done((DONE))"],
        nodes: [{ name: "run", lines: quad }],
      }),
      PROBE_ANATOMY,
    );
    expect(SkillAnatomyCheck.edgeConditionProblem(green, PROBE_PROFILE, PROBE_ANATOMY)).toEqual([]);
  });
});
