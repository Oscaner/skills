// packages/cdd-engine/src/docs/skeleton/__tests__/skeleton.test.ts
// The skeleton's pins.
//
// Five groups: the three families (one case each, and the type set is the same constant the
// switch branches on) · the landing (the bytes are `skeletonOf` plus exactly one newline, the
// writer is called once, and its failure is a value, never a throw) · the missing target (a
// declared refusal BEFORE any write) · the injected date (the same day twice is the same
// bytes; no day is a throw, never the system clock) · and the slice's filesystem boundary.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { RepoPath } from "../../../env/paths/root.ts";
import { strictTranslateOf } from "../../__tests__/strict-translator.ts";
import { TaskBlocks } from "../../grammar/task-blocks.ts";
import { Projector } from "../../identity/project.ts";
import { declaredRegistries } from "../../identity/registry.ts";
import { DOC_TYPE_VALUES, type DocType } from "../../identity/types.ts";
import { Documents, type DocumentsOptions } from "../../index.ts";
import { FileDeclarations } from "../../judging/invariants.ts";
import { SkeletonAssembler } from "../assembler.ts";

/** The docs slice's root — the filesystem-boundary scan's basis. */
const DOCS_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** The corpus's frozen day — one date for every case that renders. */
const FROZEN_DAY = "2026-11-25";

/** The strict translator fixture — a catalog lookup whose missing key throws. */
const enTranslate = strictTranslateOf("en");

/** A reader that never has a file to read — the skeleton faces read nothing. */
const noReader = (target: RepoPath) => ({ kind: "read-failure" as const, target });

/** One `Documents` over a counting writer, plus the log it fills. */
const documentsWith = (opts: Partial<DocumentsOptions> = {}) => {
  const writes: { target: RepoPath; text: string }[] = [];
  const documents = new Documents({
    readText: noReader,
    today: FROZEN_DAY,
    textWriter: (target, text) => {
      writes.push({ target, text });
      return { kind: "written", target };
    },
    ...opts,
    translate: opts.translate ?? enTranslate,
  });
  return { documents, writes };
};

/** The document world the spec skeleton's `driven-by: d1` resolves against — one indexed
 *  decision document, and a reader that answers no text. */
const emptyWorld = () => ({
  documents: () => [
    { rel: "docs/kairos/decisions/d1.md" as RepoPath, slug: "d1", docType: "decision" },
  ],
  read: () => null,
  exists: () => false,
  list: () => [],
  roots: () => ({
    decisions: "docs/kairos/decisions" as RepoPath,
    specs: "docs/kairos/specs" as RepoPath,
    plans: "docs/kairos/plans" as RepoPath,
  }),
  complete: () => true,
});

describe("the three families", () => {
  it("composes every declared document type — the type set IS the switch's branch set", () => {
    const projection = new Projector(declaredRegistries).skeleton();
    const assembler = new SkeletonAssembler({
      projection,
      today: FROZEN_DAY,
      textWriter: (target) => ({ kind: "written", target }),
    });
    // Both sides derive from the vocabulary's tuple: no literal list of families here.
    expect(SkeletonAssembler.types()).toEqual([...DOC_TYPE_VALUES]);
    for (const type of DOC_TYPE_VALUES) {
      const bytes = assembler.compose(type);
      expect(bytes.length).toBeGreaterThan(0);
      // The head's `doc-type:` truth is the type itself — the branch that answered was the
      // right one, not a fallback.
      expect(bytes).toContain(`doc-type: ${type}`);
      // No trailing newline: the writer adds the one.
      expect(bytes.endsWith("\n")).toBe(false);
      expect(bytes.endsWith("\n\n")).toBe(false);
    }
  });

  it("keeps the front-matter day and the history row on the injected day", () => {
    const { documents } = documentsWith();
    for (const type of DOC_TYPE_VALUES) {
      const bytes = documents.skeletonOf(type);
      expect(bytes).toContain(`date: ${FROZEN_DAY}`);
      if (type === "decision") {
        // A landed decision is frozen: the skeleton emits no change register.
        expect(bytes).not.toContain("## Change history");
        continue;
      }
      expect(bytes).toContain(`| v0.1 | ${FROZEN_DAY} | :::fill summary | :::fill author |`);
    }
  });
});

describe("the landing", () => {
  it("writes `skeletonOf` plus exactly one newline, once, at the target it echoes", () => {
    const { documents, writes } = documentsWith();
    for (const type of DOC_TYPE_VALUES) {
      writes.length = 0;
      const target = `docs/kairos/skeletons/${type}.md` as RepoPath;
      const landed = documents.skeletonAt(type, target);
      expect(landed).toEqual({ kind: "written", target });
      expect(writes).toHaveLength(1);
      expect(writes[0]?.target).toBe(target);
      // Byte equality, not a line count: the document ends with exactly one newline.
      expect(writes[0]?.text).toBe(`${documents.skeletonOf(type)}\n`);
      expect((writes[0]?.text ?? "").endsWith("\n\n")).toBe(false);
    }
  });

  it("answers the writer's failure instead of throwing", () => {
    const { documents } = documentsWith({
      textWriter: (target) => ({ kind: "write-failure", target }),
    });
    const target = "docs/kairos/skeletons/plan.md" as RepoPath;
    expect(documents.skeletonAt("plan", target)).toEqual({ kind: "write-failure", target });
  });

  it("refuses a missing target BEFORE any write", () => {
    const { documents, writes } = documentsWith();
    // The refusal names a KIND of refusal only — `docs/` knows no command vocabulary.
    expect(documents.skeletonAt("decision", undefined)).toEqual({ kind: "missing-target" });
    expect(writes).toEqual([]);
  });
});

describe("the injected day", () => {
  it("renders the same bytes twice under one frozen day, and different bytes under another", () => {
    const first = documentsWith().documents.skeletonOf("plan");
    const second = documentsWith().documents.skeletonOf("plan");
    expect(second).toBe(first);
    const other = documentsWith({ today: "2001-02-03" }).documents.skeletonOf("plan");
    expect(other).not.toBe(first);
    expect(other).toContain("date: 2001-02-03");
  });

  it("throws at construction when no day is injected — it never reads a clock", () => {
    const projection = new Projector(declaredRegistries).skeleton();
    expect(
      () =>
        new SkeletonAssembler({
          projection,
          today: "" as string,
          textWriter: (target) => ({ kind: "written", target }),
        }),
    ).toThrow(/today.*required/);
  });
});

describe("the slice's boundary", () => {
  it("imports no `node:fs` anywhere under `docs/skeleton/` or in `docs/index.ts`", () => {
    // `env/` stays the only slice that imports `node:fs`: every read and every write here is
    // an injected face.
    const files = [
      "index.ts",
      ...["assembler.ts"].map((name) => `skeleton/${name}`),
      ...[
        "judging/criteria.ts",
        "judging/completion.ts",
        "judging/wave-width.ts",
        "judging/task-graph.ts",
      ],
    ];
    expect(files.length).toBeGreaterThan(4);
    for (const file of files) {
      expect(readFileSync(path.join(DOCS_ROOT, file), "utf8")).not.toContain('"node:fs"');
    }
  });

  it("composes each family without a filesystem — the assembler holds the writer, not fs", () => {
    const type: DocType = "spec";
    const { documents } = documentsWith();
    expect(documents.skeletonOf(type).length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// the fill slots carry their shape
// ---------------------------------------------------------------------------

/** The coordinate a filled spec is judged under. */
const SPEC_TARGET = "docs/kairos/specs/filled.md" as RepoPath;

/** The legal value each spec fill slot takes — the "fill by slot" act, never a sample
 *  document. */
const FILLS: Readonly<Record<string, string>> = {
  title: "Filled spec",
  slug: "2026-01-15-filled-spec",
  author: "author",
  issues: "#802",
  "background-root-cause": "The reason the spec exists.",
  "design-ruling": "The one ruling.",
  acceptance: "it passes",
  "rejected-approaches": "Rejected: the second author — it competes with the generated shape.",
  constraints: "one rule",
  constraint: "one rule",
  summary: "first",
};

/** Fill one skeleton's slots — every placeholder replaced by its legal value, the longest slot
 *  name first so `step-action` never eats the front of `step-action-2`. */
const fillSlots = (bytes: string, fills: Readonly<Record<string, string>>): string => {
  let text = bytes;
  for (const [slot, value] of Object.entries(fills).sort(
    ([one], [two]) => two.length - one.length,
  )) {
    text = text.split(`:::fill ${slot}`).join(value);
  }
  return text;
};

/** Fill one spec skeleton's slots — every placeholder replaced by its legal value, the
 *  slug-list placeholder replaced by one legal slug. */
const filledOf = (bytes: string): string => fillSlots(bytes.replaceAll("<d-slug>", "d1"), FILLS);

describe("the fill slots carry their shape", () => {
  const judgeFilled = (bytes: string) =>
    documentsWith({ world: emptyWorld() }).documents.judge({
      docKey: "spec",
      path: SPEC_TARGET,
      content: filledOf(bytes),
    });

  it("fills by slot into a spec that passes the whole contract", () => {
    const skeleton = documentsWith().documents.skeletonOf("spec");
    // The fill is a real fill: no placeholder survives, so the zero-finding answer below is
    // about the filled document and not about the holder exemption.
    expect(filledOf(skeleton)).not.toContain(":::fill");
    expect(filledOf(skeleton)).not.toContain("<d-slug>");
    expect(judgeFilled(skeleton)).toEqual([]);
  });

  it("is refused once one slot's shape is broken — the pair", () => {
    // The list shape is declared on `driven-by`: a head value that is neither a string nor a
    // sequence of strings is named by the domain face.
    const skeleton = documentsWith().documents.skeletonOf("spec");
    const broken = filledOf(skeleton).replace("driven-by: d1", "driven-by:\n  owner: d1");
    expect(broken).not.toBe(filledOf(skeleton));
    expect(judgeFilled(broken).map((finding) => finding.field)).toContain("driven-by");
  });

  it("names both Files forms in the slot's NAME — one slot line, nothing beside it", () => {
    const lines = documentsWith().documents.skeletonOf("plan").split("\n");
    const at = lines.indexOf("#### Files");
    expect(at).toBeGreaterThan(-1);
    const body: string[] = [];
    for (const line of lines.slice(at + 1)) {
      if (line.startsWith("#")) break;
      if (line.trim() === "") continue;
      body.push(line);
    }
    // One slot, no sample row, and NOTHING beside the slot: the fill replaces the whole line,
    // so prose in the value position could only be kept as the content it describes. The `/`
    // sits INSIDE the placeholder — the form that makes a token a slice is part of what the
    // author replaces, so the slot teaches it without a sentence to delete.
    expect(body).toHaveLength(1);
    expect(body[0]).toBe(":::fill file-path-or-slice-dir/");
  });
});

// ---------------------------------------------------------------------------
// a filled decision still passes its contract
// ---------------------------------------------------------------------------

/** The coordinate a filled decision is judged under. */
const DECISION_TARGET = "docs/kairos/decisions/d1-filled.md" as RepoPath;

/** The legal value each decision fill slot takes. */
const DECISION_FILLS: Readonly<Record<string, string>> = {
  title: "Filled decision",
  slug: "d1-filled-decision",
  author: "author",
  decision: "The one ruling this record freezes.",
  context: "The force that produced the ruling.",
  "rejected-approaches": "Rejected: the second option — it duplicates the first.",
  consequences: "What the ruling obliges afterwards.",
};

describe("a filled decision still passes its contract", () => {
  const judgeDecision = (bytes: string) =>
    documentsWith({ world: emptyWorld() }).documents.judge({
      docKey: "decision",
      path: DECISION_TARGET,
      content: fillSlots(bytes.replace(/<d-slug>/g, "d1"), DECISION_FILLS),
    });

  it("fills every slot into a decision the whole contract judges to zero findings", () => {
    const skeleton = documentsWith().documents.skeletonOf("decision");
    const filled = fillSlots(skeleton.replace(/<d-slug>/g, "d1"), DECISION_FILLS);
    // A real fill: no placeholder survives, so the zero below is about the filled document and
    // not about a holder exemption swallowing the slots.
    expect(filled).not.toContain(":::fill");
    expect(filled).not.toContain("<d-slug>");
    expect(judgeDecision(skeleton)).toEqual([]);
  });

  it("reds the domain face when a list key breaks its declared shape", () => {
    const skeleton = documentsWith().documents.skeletonOf("decision");
    const broken = fillSlots(skeleton.replace(/<d-slug>/g, "d1"), DECISION_FILLS).replace(
      "supersedes: d1",
      "supersedes: 3",
    );
    expect(broken).not.toBe(skeleton);
    expect(judgeDecision(broken).map((finding) => finding.field)).toContain("supersedes");
  });
});

// ---------------------------------------------------------------------------
// a filled plan still declares its files
// ---------------------------------------------------------------------------

/** The plan's own fill values — the same "fill by slot" act over the plan skeleton's slots. */
const PLAN_FILLS: Readonly<Record<string, string>> = {
  base: "main",
  "task-title": "One task",
  objective: "Prose objective.",
  consumes: "the reader",
  produces: "the value",
  "step-action": "do one thing",
  "step-checkable": "it shows",
  "step-action-2": "do another thing",
  "step-checkable-2": "it shows too",
  acceptance: "- it holds",
};

/** The `#### Files` slot exactly as the skeleton emits it. */
const FILES_SLOT = ":::fill file-path-or-slice-dir/";

/** The plan's one task block, duplicated into two — the shape `single-create` judges. */
const twoTaskPlan = (): string => {
  const lines = documentsWith().documents.skeletonOf("plan").split("\n");
  const start = lines.findIndex((line) => line.startsWith("### Task "));
  const end = lines.indexOf("## Change history");
  const block = lines.slice(start, end - 1);
  const second = block.map((line, at) =>
    at === 0 ? line.replace("### Task 1:", "### Task 2:") : line,
  );
  return [...lines.slice(0, start), ...block, "", ...second, ...lines.slice(end - 1)].join("\n");
};

/** Fill every plan slot, one `#### Files` value per task block in document order. */
const filledPlanWith = (...files: readonly string[]): string => {
  const queue = [...files];
  return fillSlots(twoTaskPlan(), { ...FILLS, ...PLAN_FILLS })
    .split("\n")
    .map((line) => (line.trim() === FILES_SLOT ? (queue.shift() ?? line) : line))
    .join("\n");
};

describe("a filled plan still declares its files", () => {
  const PLAN_TARGET = "docs/kairos/plans/filled.md" as RepoPath;

  const judgePlan = (bytes: string) =>
    documentsWith({ world: emptyWorld() }).documents.judge({
      docKey: "plan",
      path: PLAN_TARGET,
      content: bytes,
    });

  const declaredOf = (bytes: string): readonly string[] =>
    TaskBlocks.parse(bytes, "plan")
      .blocks()
      .flatMap((block) => FileDeclarations.of(block).map((declaration) => declaration.path));

  it("keeps the path a filled `#### Files` slot names — the declaration is not swallowed", () => {
    const bytes = filledPlanWith("- Create: `a.ts`", "- Modify: `a.ts`");
    expect(bytes).not.toContain(":::fill");
    // One declaration per task block, each read as a path: `single-create` reads THIS set, so a
    // fill that produced no token would turn the rule green without judging anything.
    expect(declaredOf(bytes)).toEqual(["a.ts", "a.ts"]);
    // The compliant pair — one creation, one increment — is silent on that rule.
    expect(judgePlan(bytes).filter((finding) => finding.kind === "single-create")).toEqual([]);
  });

  it("reds `single-create` when both filled task blocks create the same path", () => {
    const bytes = filledPlanWith("- Create: `a.ts`", "- Create: `a.ts`");
    const reds = judgePlan(bytes).filter((finding) => finding.kind === "single-create");
    expect(reds.length).toBeGreaterThan(0);
  });
});
