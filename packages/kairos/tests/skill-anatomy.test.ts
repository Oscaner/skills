// packages/kairos/tests/skill-anatomy.test.ts
// P5 — the kairos-side skill-anatomy check, colocated after the D17 six-premise
// ownership-migration (the root guard's checkAnatomy assertion face re-homed into the kairos
// test plane — kairos owns its shipped SKILL.md products). The judging
// implementation consumes the engine's exported skill-anatomy contract
// (`docs/identity/skill-anatomy.ts` — the section registry, the node
// elements, the growth boundary, the consumer-purity rule and the roster: every
// heading/pattern/limit is that contract's data, never a literal restate in this
// body); the walker (analyzeSkill — the digraph/section extraction) is the ported
// test-helper layer the guard §2.2 named.
//
// Zero module-level bare functions — the walker + checker are `const` arrows and
// class methods (the P5 zero-`function`-declaration discipline applies to this
// migrated surface too).

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { parse as parseYaml } from "yaml";

import {
  SKILL_ANATOMY,
  type SkillAnatomyContract,
  type SkillRosterRow,
} from "../../cdd-engine/src/docs/identity/skill-anatomy.ts";
import { CatalogLoader } from "../../cdd-engine/src/locale/index.ts";
import { PRE_FLIGHT_GATE_NAMES } from "../../cdd-engine/src/run/gate/preflight.ts";
import { CLI_COMMANDS } from "../../cdd-engine/src/surface/commands/declare.ts";
import { WORDS } from "../../cdd-engine/src/surface/words/words.ts";
import { EXPECTED } from "./helpers.ts";

/** The kairos skills root — every cdd skill's SKILL.md (the check's scan set). */
const SKILLS_ROOT = path.join(fileURLToPath(new URL("..", import.meta.url)), "skills");
/** A skill directory — the dirs carrying SKILL.md under the skills root. */
const SKILL_DIRS = readdirSync(SKILLS_ROOT, { withFileTypes: true })
  .filter((ent) => ent.isDirectory())
  .map((ent) => ent.name);

/** The engine's render face — the whole slice, read file-agnostically: every label a render
 *  file prints is derived from what it hands a row-construction call, never from a list of the
 *  files that happen to print one today. One of the declaration faces the `Authority` `words:`
 *  member class is derived from (see `renderRowTexts`). */
const RENDER_FACE_DIR = path.join(
  fileURLToPath(new URL("..", import.meta.url)),
  "..",
  "cdd-engine",
  "src",
  "surface",
  "render",
);

/** One parsed digraph node — the subgraph ownership plus whether it is a compound subgraph
 *  node itself. Ownership follows the declaration position inside a `subgraph` block; an edge
 *  written outside the block never changes it. */
interface DigraphNode {
  id: string;
  type: "rect" | "diamond" | "terminal";
  label: string;
  subgraph: string | null;
  compound: boolean;
}

/** One parsed digraph edge — `subgraph` names the block that declared the edge, `null` when the
 *  edge sits outside every subgraph block (a cross-boundary edge keeps its declaring block). */
interface DigraphEdge {
  from: string;
  label: string;
  to: string;
  subgraph: string | null;
}

/** An analyzed SKILL.md — the parse record the anatomy assertions read. */
interface AnalyzedSkill {
  name: string;
  src: string;
  headings: { h2: string[] };
  digraph: { mermaid: string | null; trailing: string };
  nodes: DigraphNode[];
  edges: DigraphEdge[];
  sections: string[];
  blocks: Array<{ name: string; block: string }>;
}

/** One finding of the anatomy check — the label + the skill attribution. */
interface AnatomyFinding {
  label: string;
  skill: string;
}

/** One discipline block inside `## Disciplines` — its `### ` title text and the four field
 *  values keyed by display name (`null` = the label line is absent, `""` = the label line is
 *  there and its value is empty). One record, shared by the presence judgment and, later, the
 *  family equation. */
interface DisciplineBlock {
  title: string;
  values: Record<string, string | null>;
}

/** One partition row — a discipline's family (derived by `check()` from `disciplineFamilies`),
 *  its `Applies to` reading and the three field values arm (c) compares. `applies` is carried
 *  so the exemption is a difference a fixture can feed, never compared as part of the
 *  equation. */
interface DisciplineRow {
  skill: string;
  family: string;
  applies: string;
  rule: string;
  reason: string;
  authority: string;
}

/** RegExp-escape a literal (the schema-contract patterns are quoted verbatim). */
const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Strip every ``` fence block to blank lines (so fenced content cannot
 *  masquerade as headings in the structural scan). */
const stripFences = (src: string): string =>
  src.replace(/^```[^\n]*\n[\s\S]*?^```[^\n]*\n?/gm, (m) => m.replace(/[^\n]/g, ""));

/** The leading `---` front-matter block, read once (see `readFrontmatter`). `open`/`close` are
 *  line indices — `-1` means no leading block (`open`) or an unclosed one (`close`); `block`
 *  holds the fenced bytes and `body` the source after the close fence. */
interface FrontmatterRead {
  open: number;
  close: number;
  block: string | null;
  body: string;
}

/** The leading front-matter block as ONE read. Its two consumers want different halves — the
 *  front-matter gate reports "absent" and "unclosed" separately (so it needs `open` and
 *  `close`), the `# ` title window counts from the line after the close fence (so it needs
 *  `body`) — and neither may re-derive the drop on its own, or a widened front-matter read in
 *  one judgment would leave the other counting a YAML `# ` comment as a second title. */
const readFrontmatter = (src: string, fence: string): FrontmatterRead => {
  const lines = src.split("\n");
  if (lines[0]?.trim() !== fence) return { open: -1, close: -1, block: null, body: src };
  const close = lines.indexOf(fence, 1);
  if (close === -1) return { open: 0, close: -1, block: null, body: src };
  return {
    open: 0,
    close,
    block: lines.slice(1, close).join("\n"),
    body: lines.slice(close + 1).join("\n"),
  };
};

/** One `## ` heading line with its offset in the fence-stripped body — the heading set and the
 *  section readers share this read, so a heading carrying trailing whitespace (a space, a tab, a
 *  CRLF `\r`) is one section to both and neither can locate a section the other declares absent. */
interface H2Line {
  heading: string;
  start: number;
  end: number;
}

/** The structural reading base every heading and section read starts from — ONE helper, so the
 *  section-presence check, the discipline slice, the `# ` title window and the `### ` scan cannot
 *  drift onto different bases. Two steps, in this order: drop the leading `---` block (its `## ` /
 *  `### ` / `# ` lines are YAML comments, never headings), then blank the ``` fences (a fenced
 *  line never masquerades as a heading). */
const structureBody = (src: string, anatomy: SkillAnatomyContract): string =>
  stripFences(readFrontmatter(src, anatomy.frontmatter.fence).body);

/** The `## ` heading lines of an already fence-stripped body, each heading trimmed. */
const h2LinesOf = (body: string): H2Line[] =>
  [...body.matchAll(/^## [^\n]*$/gm)].map((m) => ({
    heading: m[0].trim(),
    start: m.index,
    end: m.index + m[0].length,
  }));

/** The `## ` headings of a SKILL.md — one read shared by the parse record's `headings.h2`
 *  and the registry judgments that read the same `## ` set (the section presence check), so a
 *  widened or narrowed heading read cannot leave one judgment seeing a heading the other
 *  does not. Read on `structureBody`, the base every sibling judgment uses. */
const h2Headings = (src: string, anatomy: SkillAnatomyContract): string[] =>
  h2LinesOf(structureBody(src, anatomy)).map((l) => l.heading);

/** One `## ` section's text — the bytes between its heading line's end and the next `## `
 *  heading's start (the body's end when it is last). The ONE section slice the discipline read
 *  and the node-definition read share, so neither can locate a section the other declares
 *  absent. `null` when no `## ` line carries the heading. */
const sectionText = (body: string, heading: string): string | null => {
  const lines = h2LinesOf(body);
  const at = lines.findIndex((line) => line.heading === heading);
  if (at === -1) return null;
  return body.slice(lines[at]!.end, lines[at + 1]?.start ?? body.length);
};

/** The digraph parse — operator []/decision {}/terminal (()) nodes + `-->` edges, plus the
 *  skeleton v3 subgraph scope: `subgraph ID[Label]` opens a compound node whose block declares
 *  inner nodes, `end` closes it, and edges may cross the boundary. Ownership is the node's
 *  declaration position, never an edge written outside the block. */
const parseDigraph = (src: string): Pick<AnalyzedSkill, "nodes" | "edges"> => {
  const m = src.match(/```mermaid\n([\s\S]*?)```/);
  if (m === null) return { nodes: [], edges: [] };
  const block = m[1]!;
  const subgraph = SKILL_ANATOMY.digraph.subgraph;
  const headerRe = new RegExp(subgraph.headerPattern);
  const nodes: DigraphNode[] = [];
  const seen = new Set<string>();
  const edges: DigraphEdge[] = [];
  const nodeRe = /(\w+)\[([^\]]+)\]|(\w+)\{([^}]+)\}|(\w+)\(\(([^)]+)\)\)/g;
  const edgeRe = /(\w+)(?:\[[^\]]*\]|\{[^}]*\}|\(\([^)]*\)\))?\s*-->\s*(?:\|([^|]*)\|)?\s*(\w+)/g;
  let owner: string | null = null;
  for (const line of block.split("\n")) {
    const header = headerRe.exec(line);
    if (header !== null) {
      const id = header[1]!;
      const label = header[2]!.trim();
      if (!seen.has(id)) {
        seen.add(id);
        nodes.push({ id, type: "rect", label, subgraph: null, compound: true });
      }
      owner = id;
      continue;
    }
    if (owner !== null && line.trim() === subgraph.endKeyword) {
      owner = null;
      continue;
    }
    for (let mm = nodeRe.exec(line); mm !== null; mm = nodeRe.exec(line)) {
      const id = mm[1] ?? mm[3] ?? mm[5];
      const label = (mm[2] ?? mm[4] ?? mm[6] ?? "").trim();
      const type = mm[2] !== undefined ? "rect" : mm[4] !== undefined ? "diamond" : "terminal";
      if (id === undefined || seen.has(id)) continue;
      seen.add(id);
      nodes.push({ id, type, label, subgraph: owner, compound: false });
    }
    for (let em = edgeRe.exec(line); em !== null; em = edgeRe.exec(line)) {
      edges.push({
        from: em[1]!,
        label: (em[2] ?? "").trim(),
        to: em[3]!,
        subgraph: owner,
      });
    }
  }
  return { nodes, edges };
};

/** The `### `node`` section headers — the node-definitions' parsing record. Narrowed to the
 *  `## Node Definitions` section: a backticked `### ` line outside it is not a node definition,
 *  so the orphan judgment reads the section rather than the whole document. On today's tree the
 *  narrowing is behaviour-neutral (every live backticked `### ` line sits in that section) and
 *  it keeps a discipline title — which carries no backticks — outside the orphan judgment by
 *  construction rather than by convention. */
const extractSections = (src: string, nodeDefinitionsHeading: string): string[] => {
  const section = sectionText(stripFences(src), nodeDefinitionsHeading);
  if (section === null) return [];
  return [...section.matchAll(/^### `([^`]+)`/gm)].map((m) => m[1]!);
};

/** The digraph section's mermaid block + the trailing prose after its close fence. */
const digraphSection = (
  src: string,
  flowDigraphHeading: string,
): { mermaid: string | null; trailing: string } => {
  const start = src.indexOf(flowDigraphHeading);
  if (start === -1) return { mermaid: null, trailing: "" };
  const afterHeading = src.slice(start + flowDigraphHeading.length);
  const relEnd = afterHeading.search(/\n#{1,3} /);
  const sectionText = relEnd === -1 ? afterHeading : afterHeading.slice(0, relEnd);
  const open = sectionText.indexOf("```mermaid");
  const close = open === -1 ? -1 : sectionText.indexOf("```", open + "```mermaid".length);
  const mermaid = open !== -1 && close !== -1 ? sectionText.slice(open, close + 3) : null;
  const trailing = close === -1 ? sectionText : sectionText.slice(close + 3);
  return { mermaid, trailing };
};

/** The per-node definition blocks — the prose following each `### `node`` header. */
const nodeBlocks = (src: string): AnalyzedSkill["blocks"] => {
  const blocks: AnalyzedSkill["blocks"] = [];
  for (const m of src.matchAll(/^### `([^`]+)`/gm)) {
    const rest = src.slice(m.index + m[0].length);
    const relEnd = rest.search(/\n(?=#{1,3} )/);
    blocks.push({ name: m[1]!, block: relEnd === -1 ? rest : rest.slice(0, relEnd) });
  }
  return blocks;
};

/** The full SKILL.md analysis — the parse record the anatomy assertions read. */
const analyzeSkill = (name: string, src: string): AnalyzedSkill => {
  const flowDigraphHeading = SKILL_ANATOMY.sectionRegistry.sections.flowDigraph.heading;
  const nodeDefinitionsHeading = SKILL_ANATOMY.sectionRegistry.sections.nodeDefinitions.heading;
  return {
    name,
    src,
    headings: { h2: h2Headings(src, SKILL_ANATOMY) },
    digraph: digraphSection(src, flowDigraphHeading),
    ...parseDigraph(src),
    sections: extractSections(src, nodeDefinitionsHeading),
    blocks: nodeBlocks(src),
  };
};

/** Every string leaf of a nested declaration — the walk the word table's own labels are read
 *  with (a leaf is a word the table declares, never a shape this file knows). */
const leafStrings = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  const leaves: string[] = [];
  for (const item of Object.values(value as Record<string, unknown>)) {
    leaves.push(...leafStrings(item));
  }
  return leaves;
};

/** One leaf's leading label (`block:` · `log: ` → `block:` · `log:`) — the shape of a word the
 *  engine prints at the head of a cell. A word-table leaf is prose, so only a ONE-token head is
 *  a label here; the render face's row heads are read by `ROW_LABEL_HEAD` instead. */
const LEADING_LABEL = /^([A-Za-z][\w-]*):(?: |$)/;

/** A printed row's head — the bytes before the row literal's first colon, when they read as a
 *  label (letters, digits, `-`, single spaces) and not as a sentence. Unlike `LEADING_LABEL`
 *  this one admits a multi-word head (`would write:`) because a literal at a print site IS a
 *  row head by construction, whereas a word-table leaf is prose that may spell a sentence. */
const ROW_LABEL_HEAD = /^([A-Za-z][\w-]*(?: [A-Za-z][\w-]*)*):/;

/** A row/cell construction call — the shapes a render file hands printed bytes to: a row list's
 *  `push`, a cell list's `push`, and the static `#line`. */
const ROW_BUILD_CALL = /(?:\b(?:rows|lines|cells)\.push|#line)\(/g;

/** A labelled row tuple — `["<label>:", value]` — the pair form a renderer hands its row heads to
 *  the line it composes (the preview face's five heads). Its first element is a label by
 *  construction: the tuple pairs a head with the value printed beside it. */
const ROW_PAIR_LITERAL = /\[\s*"([A-Za-z][\w -]*:)"/g;

/** A row builder's string literal — the row's own bytes, a template's `${…}` holes included. */
const ROW_LITERAL = /["`]([^"`\n]*)["`]/g;

/** A module-level row-text const — `const NAME = "row text"`. A push argument naming one prints
 *  the same bytes a literal at the call site would, so the derived class follows that ONE
 *  identifier step (`BOARD_NEXT` in `route.ts` is one such module-level row-text const). */
const ROW_TEXT_CONST = /const ([A-Za-z_$][\w$]*) = ["`]([^"`\n]*)["`];/g;

/** One call's argument text — from just after its open paren to its balanced close, so a nested
 *  call (`rows.push(this.#crashRows(value, "died"))`) keeps its own arguments whole. */
const callArguments = (src: string, from: number): string => {
  let depth = 0;
  for (let at = from; at < src.length; at += 1) {
    const ch = src[at];
    if (ch === "(") depth += 1;
    else if (ch === ")") {
      if (depth === 0) return src.slice(from, at);
      depth -= 1;
    }
  }
  return "";
};

/** The engine-call shape a `Do` block carries when its node is a dispatch-face node. The shape
 *  itself excludes a `/`-prefixed skill reference (`/kairos:cdd-docs-review`) and a bare verb
 *  in negative prose (`no review self-loop`), so no second exclusion list exists. */
const ENGINE_CALL = /cdd-engine@latest\s+(?:implement|review|fix)\b/;

/** The row texts the render slice prints — for EVERY `.ts` file in the slice: the string literals
 *  of its row-construction arguments (plus an identifier argument resolved to its module-level
 *  row-text const) and its labelled row pairs. The read is ANCHORED at those print shapes, never
 *  over a file's bytes: an error message's `templates: ` prefix is written in a `throw` and a
 *  class name's `RouteRenderer: ` prefix in a message, so neither reaches here. A comment
 *  spelling a label is no label the face prints, so every comment form is dropped first —
 *  whole-line, block and trailing `//`. Deriving over the DIRECTORY, not over a file list, keeps
 *  a render file that starts printing a label inside the class with no edit here. */
const renderRowTexts = (): string[] => {
  const texts: string[] = [];
  for (const file of readdirSync(RENDER_FACE_DIR)
    .filter((name) => name.endsWith(".ts"))
    .sort()) {
    const src = readFileSync(path.join(RENDER_FACE_DIR, file), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|\s)\/\/[^\n]*$/gm, "$1");
    const consts = new Map([...src.matchAll(ROW_TEXT_CONST)].map((m) => [m[1]!, m[2]!] as const));
    for (const pair of src.matchAll(ROW_PAIR_LITERAL)) texts.push(pair[1]!);
    for (const call of src.matchAll(ROW_BUILD_CALL)) {
      const args = callArguments(src, (call.index ?? 0) + call[0].length);
      for (const literal of args.matchAll(ROW_LITERAL)) texts.push(literal[1]!);
      for (const name of args.matchAll(/[A-Za-z_$][\w$]*/g)) {
        const text = consts.get(name[0]!);
        if (text !== undefined) texts.push(text);
      }
    }
  }
  return texts;
};

/** The labels the engine prints at the head of a row — the render face's half of the member
 *  class. A row text that OPENS with `<label>: ` names one, and the row's own indentation is not
 *  part of the label (`  lock: <holder>` prints `lock:`); a value cell, an error message and a
 *  class name name none, so the class stays a subset of the words a reader resolves. */
const rowPrintedLabels = (): Set<string> => {
  const labels = new Set<string>();
  for (const text of renderRowTexts()) {
    const head = text.trim().match(ROW_LABEL_HEAD);
    if (head !== null) labels.add(`${head[1]}:`);
  }
  return labels;
};

/** The printed labels the catalog carries — the translation face's leading-label words, the
 *  fourth declaration face after the catalog migration moved the render row heads there. */
const catalogPrintedLabels = (): Set<string> => {
  const labels = new Set<string>();
  const read = new CatalogLoader().read("en");
  if (read.kind !== "ok") return labels;
  for (const leaf of Object.values(read.entries)) {
    const leading = leaf.match(LEADING_LABEL);
    if (leading !== null) labels.add(`${leading[1]}:`);
  }
  return labels;
};

/** The labels the engine prints to the reader — the `Authority` `words:` member class, DERIVED
 *  from its three declaration faces and never listed: the word table's own label leaves plus
 *  the capsule keys its renderer suffixes with `: `, the labels the render slice writes at the
 *  head of a row (`rowPrintedLabels`), and the dispatch face's declared flags. A label the
 *  engine starts printing joins the class without an edit here; `summary` is outside it by
 *  derivation (the capsule prints it as a bare content cell — no label, no colon). */
const printedWordLabels = (
  words: typeof WORDS,
  commands: readonly {
    readonly scope: string;
    readonly keys: readonly { readonly key: string }[];
  }[],
): Set<string> => {
  const labels = new Set<string>();
  for (const leaf of leafStrings(words)) {
    const leading = leaf.match(LEADING_LABEL);
    if (leading !== null) labels.add(`${leading[1]}:`);
  }
  for (const label of catalogPrintedLabels()) labels.add(label);
  for (const key of words.capsule.keys.success) labels.add(`${key}:`);
  for (const key of words.capsule.keys.failure) labels.add(`${key}:`);
  for (const label of rowPrintedLabels()) labels.add(label);
  // The gate's own row names. A `checked:` row prints its name from the VALUE it carries, so
  // the render slice holds no literal for `plan-freeze:` and a derivation over that slice alone
  // would call a name the engine prints "never printed". The declaration face is the gate's row
  // table, and reading it here keeps the class DERIVED — one home, no list beside it.
  for (const row of PRE_FLIGHT_GATE_NAMES) labels.add(`${row}:`);
  for (const spec of commands) {
    if (spec.scope !== "dispatch") continue;
    for (const { key } of spec.keys) labels.add(`--${key}`);
  }
  return labels;
};

/**
 * SkillAnatomyCheck — the kairos-side anatomy judging (the ported checkAnatomy
 * assertion face, driven entirely by the typed skill-anatomy contract). The
 * constructor discovers the live skills; check() returns the aggregated findings
 * (empty = pass).
 */
class SkillAnatomyCheck {
  readonly #findings: AnatomyFinding[] = [];

  /** Run the whole anatomy judgment over the live skills — the aggregated findings. */
  check(): AnatomyFinding[] {
    const anatomy = SKILL_ANATOMY;
    const reg = anatomy.sectionRegistry;
    const SECTION_HEADINGS = Object.fromEntries(
      Object.entries(reg.sections).map(([key, node]) => [key, node.heading]),
    ) as Record<string, string>;
    const GROWTH_NODE_LIMIT = anatomy.growthBoundary.nodeLimit;
    const GROWTH_EDGE_LIMIT = anatomy.growthBoundary.edgeLimit;
    const REGISTERED_CROSSINGS = Object.keys(anatomy.growthBoundary.registry.crossings);
    const FORBIDDEN_HEADS = anatomy.consumerPurity.forbiddenNarrativeHeads.map(
      (h) => new RegExp(`^${escapeRegExp(h)}$`, "m"),
    );
    const ELEMENT_PATTERNS = Object.fromEntries(
      Object.entries(anatomy.nodeElements).map(([field, node]) => [
        field,
        new RegExp(node.pattern, "m"),
      ]),
    ) as Record<string, RegExp>;

    // The partition rows the family equation reads — derived here, filled per skill below.
    const rows: DisciplineRow[] = [];
    // The same rows keyed by the skill that contributed them — the carrier arm's input, so its
    // outer iteration is the declaration rather than this scan.
    const rowsBySkill = new Map<string, DisciplineRow[]>();

    for (const name of SKILL_DIRS) {
      const skillPath = path.join(SKILLS_ROOT, name, "SKILL.md");
      const an = analyzeSkill(name, readFileSync(skillPath, "utf8"));

      // The strict section-heading allowlist (h2 + the h3 grammar).
      const known = new Set(Object.values(SECTION_HEADINGS));
      for (const h of an.headings.h2.filter((h) => !known.has(h))) {
        this.#findings.push({ label: `unregistered \`## \` heading(s): "${h}"`, skill: name });
      }
      for (const label of SkillAnatomyCheck.publicSectionProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.titleProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.disciplinePresenceProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.disciplineFamilyProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.appliesToProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.authorityMemberProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      for (const label of SkillAnatomyCheck.headingKindProblem(an.src, anatomy)) {
        this.#findings.push({ label, skill: name });
      }
      const ownRows = SkillAnatomyCheck.#partitionRows(name, an.src, anatomy);
      rowsBySkill.set(name, ownRows);
      rows.push(...ownRows);

      // The digraph section content — mermaid-only + zero trailing prose.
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

      // Assertion 1 — the bidirectional operator-node ↔ definition completeness, covering
      // outer nodes, the compound subgraph node and its inner nodes from the one parse record.
      for (const label of SkillAnatomyCheck.nodeCompletenessProblem(an)) {
        this.#findings.push({ label, skill: name });
      }

      // The per-node four-element contract.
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

      // The skeleton-discipline heuristic — no standalone Rules / Red Flags headings.
      if (/^#{1,2} Rules$/m.test(an.src)) {
        this.#findings.push({ label: 'found standalone "## Rules" heading', skill: name });
      }
      if (/^#{1,2} Red Flags$/m.test(an.src)) {
        this.#findings.push({ label: 'found standalone "## Red Flags" heading', skill: name });
      }

      // The unified-skeleton family shape — the loop hub / the no-self-loop
      // exceptions (Assertion 2, §4.2: shared node names never drift across the
      // five chains).
      const row = anatomy.skills.registry[name];
      if (row !== undefined) {
        this.#familyShapeFindings(name, an, row.family, anatomy);
      }

      // The edge-condition contract (v1.20 — the label-free rule reversed) + the
      // next: route-fact consumption scan.
      this.#edgeConditionFindings(name, an, anatomy, row);
      for (const line of an.src.split("\n")) {
        const station = line.indexOf("next:");
        if (station === -1) continue;
        if (/cdd (implement|review|fix|base|schema|issue)(\s|[`"])/.test(line.slice(station))) {
          this.#findings.push({
            label: "a full command string follows the next: token on the line",
            skill: name,
          });
        }
      }

      // The author-entry bootstrap pin (§10 · the D29-regression guard): every
      // registered content-authoring entry node carries its skeleton bootstrap
      // literal — a shape-keyed strip must never remove the entry command silently.
      this.#authorBootstrapFindings(name, an, anatomy);

      // The frontmatter-validity rule (spec §4 · D42): the SKILL.md frontmatter
      // block must parse under a real YAML parser (a bare `: ` in a scalar breaks
      // it and the harness silently drops the skill — an ungated declaration).
      this.#frontmatterFindings(name, an.src, anatomy);
    }

    // The closed-set guard — the directory scan must equal the roster exactly.
    const registered = Object.keys(anatomy.skills.registry).sort();
    const discovered = [...SKILL_DIRS].sort();
    for (const name of registered.filter((name) => !discovered.includes(name))) {
      this.#findings.push({ label: `missing registered skill: ${name}`, skill: name });
    }
    for (const name of discovered.filter((name) => !registered.includes(name))) {
      this.#findings.push({ label: `unregistered skill directory: ${name}`, skill: name });
    }

    // Assertion 3 — the growth signal + the consumer-purity zero-trace rule.
    for (const name of SKILL_DIRS) {
      const skillPath = path.join(SKILLS_ROOT, name, "SKILL.md");
      const an = analyzeSkill(name, readFileSync(skillPath, "utf8"));
      const edgeKeys = new Set(an.edges.map((e) => `${e.from}|${e.label}|${e.to}`));
      const nodeCount = an.nodes.length;
      const edgeCount = edgeKeys.size;
      if (
        (nodeCount > GROWTH_NODE_LIMIT || edgeCount > GROWTH_EDGE_LIMIT) &&
        !REGISTERED_CROSSINGS.includes(name)
      ) {
        this.#findings.push({
          label: `digraph (${nodeCount} nodes · ${edgeCount} edges) crosses the growth boundary`,
          skill: name,
        });
      }
      for (const re of FORBIDDEN_HEADS) {
        if (re.test(an.src)) {
          this.#findings.push({
            label: `consumer-surface purity — the SKILL.md carries a growth/refactor narrative heading "${re.source}"`,
            skill: name,
          });
        }
      }
    }

    // The carrier arm — it iterates the declaration, so it runs once over every skill rather
    // than inside the per-skill traversal: a declared carrier naming no skill has no iteration
    // of its own to be found in.
    this.#findings.push(...SkillAnatomyCheck.carrierPresenceProblem(rowsBySkill, anatomy));

    // The cross-skill partition arm — the rows were derived inside the traversal above, so
    // this aggregation adds no second derivation and no judgment of its own.
    this.#findings.push(...SkillAnatomyCheck.familyEquality(rows));

    return this.#findings;
  }

  /** The unified-skeleton family-shape findings (§4.2) — the loop family carries
   *  the shared NEXT-LOOP hub + its single self-loop and NO handoff-* terminal (the
   *  closure routes through the engine's next face, D33); the close/onepass families
   *  are the explicit no-self-loop exceptions (cdd-close ends at the finish semantic
   *  gate + terminal · cdd-docs-review one-shot review procedure · cdd-design forked-routing
   *  one-pass flow). */
  #familyShapeFindings(
    name: string,
    an: AnalyzedSkill,
    family: "loop" | "close" | "onepass",
    anatomy: SkillAnatomyContract,
  ): void {
    const hub = anatomy.digraph.loopHubNode.name;
    const hubNode = an.nodes.find((n) => n.label === hub);
    const hubSelfLoop =
      hubNode !== undefined && an.edges.some((e) => e.from === hubNode.id && e.to === hubNode.id);
    if (family === "loop") {
      if (hubNode === undefined) {
        this.#findings.push({ label: `missing the shared ${hub} hub`, skill: name });
      } else {
        if (!hubNode.compound) {
          this.#findings.push({
            label: `the ${hub} hub is not a compound subgraph node`,
            skill: name,
          });
        }
        if (!hubSelfLoop) {
          this.#findings.push({ label: `the ${hub} hub carries no single self-loop`, skill: name });
        }
      }
    } else {
      if (hubSelfLoop) {
        this.#findings.push({
          label: `the no-self-loop family carries a ${hub} self-loop`,
          skill: name,
        });
      }
      if (
        family === "close" &&
        !an.nodes.some((n) => n.type === "diamond" && n.label.startsWith("finish"))
      ) {
        this.#findings.push({
          label: "the close family is missing its finish semantic gate",
          skill: name,
        });
      }
    }
  }

  /** The edge-condition contract findings (v1.20 — the label-free rule reversed;
   *  D33/D35): every edge out of a decision node carries an explicit condition label;
   *  the loop family's NEXT-LOOP hub carries EXACTLY TWO out-edges (the `until next
   *  is terminal` self-loop · the `no next` BLOCKED face; no closure exit — the
   *  closure routes through the engine's next face), each label an engine-lexicon
   *  pinned phrase (edgeConditionWords — the contract's DECLARED allowlist: no runtime
   *  constant carries these phrases and nothing derives the set, so a word move edits
   *  that array in the same change). */
  #edgeConditionFindings(
    name: string,
    an: AnalyzedSkill,
    anatomy: SkillAnatomyContract,
    row: SkillRosterRow | undefined,
  ): void {
    for (const label of SkillAnatomyCheck.edgeConditionProblem(an, anatomy, row)) {
      this.#findings.push({ label, skill: name });
    }
  }

  /** The bidirectional node ↔ definition completeness — every rect node (outer, compound or
   *  inner) owes a backticked `### ` definition, and every backticked section names a digraph
   *  node. One judgment over the parse record, so the subgraph scope is covered by construction. */
  static nodeCompletenessProblem(an: AnalyzedSkill): string[] {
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
  }

  /** The edge-condition contract findings (v1.20 — the label-free rule reversed; D33/D35;
   *  skeleton v3 subgraph): every edge out of a decision node carries an explicit condition
   *  label; the loop hub compound node carries EXACTLY TWO pinned out-edges whose labels are
   *  engine-lexicon pinned phrases, and the allowlist also governs the labeled edges touching
   *  an inner subgraph node (the inner review/fix/backfill/next-wave edges) — scoped by the
   *  edge's endpoints, never by the line's declaring block, so an inner edge written after
   *  `end` is governed too. Outer-only edges — `tracked` / `untracked` and other skills'
   *  local labels — sit outside the allowlist. */
  static edgeConditionProblem(
    an: AnalyzedSkill,
    anatomy: SkillAnatomyContract,
    row: SkillRosterRow | undefined,
  ): string[] {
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

    // The decision-edge condition mandate — every edge out of a decision node
    // carries an explicit condition.
    for (const edge of an.edges) {
      if (diamondIds.has(edge.from) && edge.label === "") {
        labels.push(`unlabeled decision edge ${edge.from} → ${edge.to}`);
      }
    }

    if (row === undefined || row.family !== "loop") return labels;

    const hub = anatomy.digraph.loopHubNode.name;
    const hubId = labelId.get(hub);
    if (hubId === undefined) return labels; // the missing-hub finding is the family shape's row
    const conditions = anatomy.edgeConditionWords;
    const out = an.edges.filter((e) => e.from === hubId);

    // The pinned out-edge shape + word-table pin — the loop hub's exactly the two
    // pinned out-edges.
    const selfLoop = an.edges.find((e) => e.from === hubId && e.to === hubId);
    const noNext = out.find((e) => e.label === "no next");
    if (selfLoop === undefined || selfLoop.label !== "until next is terminal") {
      labels.push(
        `the ${hub} self-loop must carry the pinned condition label "until next is terminal"`,
      );
    }
    if (noNext === undefined || !(idLabel.get(noNext.to) ?? "").startsWith("BLOCKED")) {
      labels.push(`the ${hub} failure face must be the "no next" edge into the BLOCKED terminal`);
    }
    const expectedOut = 2;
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
    // The inner subgraph edges with a label are governed by the same allowlist; an unlabeled
    // non-decision inner edge is not a condition edge, and outer-only edges stay outside. The
    // scope is the edge's endpoints (either end an inner node), never the declaring block — a
    // block-outside edge between inner nodes is still an inner edge. Hub out-edges were judged
    // above and are not reported twice.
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
  }

  /** The author-entry bootstrap findings (§10 · the D29-regression guard): for each
   *  registered content-authoring entry (this skill's own entries only), the node's
   *  definition block must carry its skeleton bootstrap literal — the `schema get
   *  <type> --output skeleton <target>` entry command D29's own exception protects.
   *  A shape-keyed strip that removes the entry command from an author node fires
   *  here, never silently. */
  #authorBootstrapFindings(name: string, an: AnalyzedSkill, anatomy: SkillAnatomyContract): void {
    const re = new RegExp(anatomy.authorBootstrap.skeletonCommandPattern);
    for (const entry of anatomy.authorBootstrap.entries) {
      if (entry.skill !== name) continue;
      const block = an.blocks.find((b) => b.name === entry.node);
      if (block === undefined) {
        this.#findings.push({
          label: `the registered author-entry node \`${entry.node}\` has no definition block`,
          skill: name,
        });
      } else if (!re.test(block.block)) {
        this.#findings.push({
          label: `the author-entry node \`${entry.node}\` is missing its skeleton bootstrap literal (\`${anatomy.authorBootstrap.skeletonCommandPattern}\`)`,
          skill: name,
        });
      }
    }
  }

  /** The frontmatter-validity findings (spec §4 · D42): extract the leading
   *  `---`-fenced block and parse it with a real YAML parser; a parse failure — the
   *  `the engine's next: line` bare-colon class — is a finding (the harness would
   *  silently drop the skill). A SKILL.md with no frontmatter block is a finding
   *  too (the block is required). */
  #frontmatterFindings(name: string, src: string, anatomy: SkillAnatomyContract): void {
    const problem = SkillAnatomyCheck.frontmatterProblem(src, anatomy);
    if (problem !== null) this.#findings.push({ label: problem, skill: name });
  }

  /** The public-section presence judgment — the four registry sections are required at every
   *  stage, and `## Disciplines` joins them at the shipped `closed` stage: only the `seeded`
   *  half, which an in-memory variant reaches by override, leaves the section unrequired. Returns
   *  the missing-section labels — `skill` is the aggregation face's fact, filled by `check()`,
   *  not an input of this judgment. */
  static publicSectionProblem(src: string, anatomy: SkillAnatomyContract): string[] {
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
  }

  /** The `# ` title-domain judgment — TWO judgments over ONE window (after the front-matter
   *  fence, before the first `## ` line). The first counts the `# ` lines: exactly one, and its
   *  content non-empty. The second reads the preamble region: outside that one title line and the
   *  `### ` lines — whose labels `headingKindProblem` owns, so one line keeps one owner — the
   *  window carries no non-empty text. The second judgment reads `disciplineStage` and fires only
   *  at `closed`, the shipped stage; at the probe-only `seeded` stage it is silent.
   *
   *  The reading base is two steps: drop the leading `---` block first, then `stripFences` (so a
   *  front-matter `# ` comment cannot become a second title, and a fenced `# install …` line is
   *  neither a title nor preamble prose — a fenced line is a sample, and this judgment reads it
   *  as one). The declared `headingKinds.title` pattern judges CONTENT only — it never
   *  participates in the count — so it is tested against the line's trimmed content: a `# `
   *  followed only by whitespace is "exactly one, empty", not "zero" and not a pass (the
   *  pattern's `.` matches a space, so the raw line would slip through). The four labels are
   *  mutually exclusive — one per violation, in the order the window states them; `skill` is the
   *  aggregation face's fact, filled by `check()`. */
  static titleProblem(src: string, anatomy: SkillAnatomyContract): string[] {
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
  }

  /** The four-field presence judgment — every declared discipline field must carry a NON-EMPTY
   *  value in every discipline block. A missing label line and an empty value are two different
   *  labels (the fix differs: add the line vs. fill it); both name the discipline by its `### `
   *  title text, so the prefix and the discipline name are both in the reading. An empty
   *  `## Disciplines` section is silent: the presence judgment never presupposes that the
   *  section holds a discipline. `skill` is filled by `check()`. */
  static disciplinePresenceProblem(src: string, anatomy: SkillAnatomyContract): string[] {
    const labels: string[] = [];
    for (const { title, values } of SkillAnatomyCheck.#disciplineBlocks(src, anatomy)) {
      for (const [field, value] of Object.entries(values)) {
        if (value === null) labels.push(`discipline ${title}: missing its **${field}** field`);
        else if (value === "") labels.push(`discipline ${title}: empty **${field}**`);
      }
    }
    return labels;
  }

  /** Arm (a) — the discipline-title closure: every `### ` discipline title carries a row in
   *  `disciplineFamilies`. A row-less title is the one label this arm produces; `skill` is
   *  filled by `check()`, so the return shape is the label array. */
  static disciplineFamilyProblem(src: string, anatomy: SkillAnatomyContract): string[] {
    return SkillAnatomyCheck.#disciplineBlocks(src, anatomy)
      .filter(({ title }) => SkillAnatomyCheck.#familyOf(title, anatomy) === null)
      .map(
        ({ title }) =>
          `arm (a): discipline title "${title}" carries no row in the discipline family table`,
      );
  }

  /** The CARRIER arm — `disciplineCarriers` declares which skills owe which family, and this
   *  reads that declaration as the OUTER iteration rather than filtering the scanned skills
   *  through it: every declared carrier must resolve to a skill that was scanned, and every
   *  one that resolves must carry a discipline of that family. Iterating the declaration is
   *  what makes a name that resolves to nothing visible — a typo, or a renamed carrier's
   *  residue, is a red label instead of a pair no iteration visits. Two label shapes, one per
   *  layer; the row's `skill` is the carrier the declaration named. A family whose carrier set
   *  is empty is owed by nobody. */
  static carrierPresenceProblem(
    rowsBySkill: ReadonlyMap<string, readonly DisciplineRow[]>,
    anatomy: SkillAnatomyContract,
  ): AnatomyFinding[] {
    const findings: AnatomyFinding[] = [];
    for (const [family, carriers] of Object.entries(anatomy.disciplineCarriers)) {
      for (const carrier of carriers) {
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
  }

  /** Arm (b) — the two-way `Applies to` judgment. Existence: every named value names a node of
   *  this skill's digraph (the rect ∪ diamond label set); an empty value names none and is the
   *  presence judgment's `empty` label, so this arm lets it pass. Coverage: every node whose
   *  `Do` block carries the engine-call shape is named by at least one discipline. A skill
   *  carrying no `## Disciplines` section is not judged (see `#disciplineSection`). */
  static appliesToProblem(src: string, anatomy: SkillAnatomyContract): string[] {
    if (SkillAnatomyCheck.#disciplineSection(src, anatomy) === null) return [];
    const labels: string[] = [];
    const nodeLabels = new Set(
      parseDigraph(src)
        .nodes.filter((node) => node.type !== "terminal")
        .map((node) => node.label),
    );
    const blocks = SkillAnatomyCheck.#disciplineBlocks(src, anatomy);
    const named = new Set<string>();
    for (const { values } of blocks) {
      for (const name of SkillAnatomyCheck.#appliesToNames(values)) named.add(name);
    }
    for (const { title, values } of blocks) {
      for (const name of SkillAnatomyCheck.#appliesToNames(values)) {
        if (nodeLabels.has(name)) continue;
        labels.push(
          `arm (b) existence: discipline ${title}: Applies to value \`${name}\` names no node of this skill's digraph`,
        );
      }
    }
    for (const { name, block } of nodeBlocks(src)) {
      const doText = SkillAnatomyCheck.#doElementText(block, anatomy);
      if (doText === null || !ENGINE_CALL.test(doText)) continue;
      if (named.has(name)) continue;
      labels.push(
        `arm (b) coverage: dispatch node \`${name}\` is named by no discipline's Applies to`,
      );
    }
    return labels;
  }

  /** Arm (c) — the same-family equation. The rows are the DERIVED partition (`check()` fills
   *  each family from `disciplineFamilies`), and the comparison is the three carried field
   *  values only: `applies` is read into the row so the exemption is a difference a fixture can
   *  feed, never compared. Each row carries its own `skill`, hence the `AnatomyFinding[]`. */
  static familyEquality(rows: readonly DisciplineRow[]): AnatomyFinding[] {
    const findings: AnatomyFinding[] = [];
    const groups = new Map<string, DisciplineRow[]>();
    for (const row of rows) {
      // A title with no family row is arm (a)'s to report, never a family of its own.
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
  }

  /** Arm (d) — the `Authority` member judgment: a `words:` value's token must be a label the
   *  engine prints to the reader (the member set is derived from its declaration faces in
   *  `printedWordLabels`, never listed here), and a value without that prefix must be one of
   *  the typed literals. An empty value is the presence judgment's `empty` label, so this arm
   *  lets it pass. `skill` is filled by `check()`. */
  static authorityMemberProblem(src: string, anatomy: SkillAnatomyContract): string[] {
    const members = printedWordLabels(WORDS, CLI_COMMANDS);
    const labels: string[] = [];
    for (const { title, values } of SkillAnatomyCheck.#disciplineBlocks(src, anatomy)) {
      const value = SkillAnatomyCheck.#fieldValue(values, "authority") ?? "";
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
      if (!anatomy.authorityMembers.typed.includes(value)) {
        labels.push(
          `arm (d): discipline ${title}: \`${value}\` is neither a \`words:\` member nor a typed literal`,
        );
      }
    }
    return labels;
  }

  /** The `### ` kind judgment, narrowed per section — DERIVED from where each line sits, never
   *  from an enumerated section list. Inside `## Node Definitions` a `### ` line must be a
   *  backticked node-name heading; inside `## Disciplines` the titles are discipline titles and
   *  arm (a) judges them; every other placement — the preamble after the front-matter fence and
   *  before the first `## `, a line in `## Invariants` / `## Failure Modes` / `## Flow Digraph`,
   *  and any unregistered section — is registry-external and produces the label. The reading base
   *  is the two steps `titleProblem` uses: the front-matter block is outside the region (its
   *  `### ` line is a YAML comment, never a heading) and fences are blanked after that. */
  static headingKindProblem(src: string, anatomy: SkillAnatomyContract): string[] {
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
  }

  /** The `## Disciplines` section's text — `null` when the skill carries no such section. The
   *  four arms judge only a skill that carries it: at the shipped `closed` stage a missing section
   *  is the presence judgment's label rather than four arms' second report, and the `seeded`
   *  stage — reachable only by override — keeps them silent on a skill that carries none. */
  static #disciplineSection(src: string, anatomy: SkillAnatomyContract): string | null {
    const heading = anatomy.sectionRegistry.sections[anatomy.disciplineSection]?.heading;
    if (heading === undefined) return null;
    return sectionText(structureBody(src, anatomy), heading);
  }

  /** The disciplines of the `## Disciplines` section — each `### ` title with the four field
   *  values read once, here. This is the single value read (`null` = label line absent, `""` =
   *  empty value) the presence judgment, the three single-source arms and the family equation
   *  all consume. */
  static #disciplineBlocks(src: string, anatomy: SkillAnatomyContract): DisciplineBlock[] {
    const section = SkillAnatomyCheck.#disciplineSection(src, anatomy);
    if (section === null) return [];
    const heads = [...section.matchAll(/^### ([^\n]*)$/gm)].map((m) => ({
      title: m[1]!.trim(),
      start: m.index,
      end: m.index + m[0].length,
    }));
    return heads.map((head, i) => ({
      title: head.title,
      values: SkillAnatomyCheck.#fieldValues(section.slice(head.end, heads[i + 1]?.start), anatomy),
    }));
  }

  /** One discipline title's family — `null` when the table carries no row for it. The read is an
   *  OWN-key read: `disciplineFamilies` is a plain object, so a title naming an inherited member
   *  (`constructor`, `toString`, `__proto__`) would otherwise answer with `Object.prototype`'s
   *  member, silencing arm (a) and putting a function into the derived `family` column. ONE
   *  home for the lookup — arm (a) and the partition derivation both read it. */
  static #familyOf(title: string, anatomy: SkillAnatomyContract): string | null {
    return Object.hasOwn(anatomy.disciplineFamilies, title)
      ? (anatomy.disciplineFamilies[title] ?? null)
      : null;
  }

  /** The partition rows one skill contributes — the family DERIVED from `disciplineFamilies`
   *  (a title with no row contributes `""`, which arm (c) skips: arm (a) owns that title). */
  static #partitionRows(
    skill: string,
    src: string,
    anatomy: SkillAnatomyContract,
  ): DisciplineRow[] {
    return SkillAnatomyCheck.#disciplineBlocks(src, anatomy).map(({ title, values }) => ({
      skill,
      family: SkillAnatomyCheck.#familyOf(title, anatomy) ?? "",
      applies: SkillAnatomyCheck.#fieldValue(values, "applies") ?? "",
      rule: SkillAnatomyCheck.#fieldValue(values, "rule") ?? "",
      reason: SkillAnatomyCheck.#fieldValue(values, "reason") ?? "",
      authority: SkillAnatomyCheck.#fieldValue(values, "authority") ?? "",
    }));
  }

  /** One declared field's value from a block's value record — the field named by the row
   *  contract's own spelling (`applies` → `Applies to`), derived from the display name's first
   *  word, so no second display-name map exists. */
  static #fieldValue(values: Record<string, string | null>, field: string): string | null {
    const key = Object.keys(values).find((k) => k.split(/\s+/)[0]?.toLowerCase() === field);
    return key === undefined ? null : (values[key] ?? null);
  }

  /** One node's `Do` element text — the label line plus its continuation lines, up to the next
   *  DECLARED element. The quantifier judges the element, never one physical line: a wrapped
   *  `Do` whose engine call sits on a continuation line stays inside the domain, and no second
   *  element (`Read` · `Exit` · `Fail`) leaks in. `null` when the block carries no `Do` label. */
  static #doElementText(block: string, anatomy: SkillAnatomyContract): string | null {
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
  }

  /** The node names one `Applies to` value carries — a `·`-separated list, each name optionally
   *  backticks are the value's formatting, never part of a name. A plain `ghost` is a name the
   *  existence face judges, never a token the value read silently drops: the value's FORM is
   *  this read's business (names, `·`-joined), the presence judgment's is whether the value is
   *  written at all. An empty value carries none. */
  static #appliesToNames(values: Record<string, string | null>): string[] {
    const applies = SkillAnatomyCheck.#fieldValue(values, "applies") ?? "";
    return applies
      .split("·")
      .map((part) => part.replace(/`/g, "").trim())
      .filter((name) => name !== "");
  }

  /** The four field values of one discipline block — the bytes after the declared label
   *  prefix, trimmed. `null` when no line of the block carries the label. */
  static #fieldValues(block: string, anatomy: SkillAnatomyContract): Record<string, string | null> {
    const values: Record<string, string | null> = {};
    const lines = block.split("\n");
    for (const [field, element] of Object.entries(anatomy.disciplineElements)) {
      const re = new RegExp(element.pattern);
      const line = lines.find((l) => re.test(l));
      values[field] = line === undefined ? null : line.replace(re, "").trim();
    }
    return values;
  }

  /** The frontmatter judgment as a pure static — extracted so the gate can be
   *  exercised directly (a probe source) as well as over the live skills. Returns
   *  the finding label, or null when the frontmatter block parses. */
  static frontmatterProblem(src: string, anatomy: SkillAnatomyContract): string | null {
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
  }
}

test("the kairos skills are the closed roster set — directory scan equals the contract registry", () => {
  expect(SKILL_DIRS.length).toBe(EXPECTED);
  for (const name of SKILL_DIRS) {
    expect(SKILL_ANATOMY.skills.registry[name], `unregistered skill dir: ${name}`).toBeTruthy();
  }
});

test("the shipped SKILL.md products pass the skill-anatomy contract (the live green face)", () => {
  const findings = new SkillAnatomyCheck().check();
  const lines = findings.map((f) => `  ${f.skill}: ${f.label}`);
  expect(lines, `anatomy findings:\n${lines.join("\n")}`).toEqual([]);
});

test("the growth boundary stands where it always did — two limits and no crossing", () => {
  // The limits and the empty crossing registry are the frame every live digraph sits inside.
  // This pin outlived the obligation registry that used to be asserted beside it: a discipline
  // is instruction prose, and it now lives in the review procedure's own id block, which moved
  // no structure fact — not a node, not an edge, not a crossing.
  expect(SKILL_ANATOMY.growthBoundary.nodeLimit).toBe(15);
  expect(SKILL_ANATOMY.growthBoundary.edgeLimit).toBe(17);
  expect(Object.keys(SKILL_ANATOMY.growthBoundary.registry.crossings)).toEqual([]);
});

test("the frontmatter gate is non-vacuous — a bare-colon description is a real YAML break (D42)", () => {
  // The frontmatter defect class: a bare ASCII `: ` in an unquoted scalar makes the
  // block unparseable (the harness then silently drops the skill). The gate must fire
  // on exactly that shape — asserted through the checker's own frontmatter judgment,
  // so the live-green face is not a vacuous pass.
  const brokenSrc = [
    "---",
    "name: probe",
    "description: the engine's next: line carries the pipeline",
    "---",
    "",
    "# probe",
  ].join("\n");
  expect(SkillAnatomyCheck.frontmatterProblem(brokenSrc, SKILL_ANATOMY)).toContain(
    "fails real YAML parsing",
  );
  // The fix shape — the bare colon reworded — parses clean.
  const fixedSrc = brokenSrc.replace("the engine's next: line", "the engine's next face");
  expect(SkillAnatomyCheck.frontmatterProblem(fixedSrc, SKILL_ANATOMY)).toBeNull();
  // A SKILL.md with no frontmatter block is a finding too.
  expect(SkillAnatomyCheck.frontmatterProblem("# no frontmatter\n", SKILL_ANATOMY)).toContain(
    "no leading frontmatter",
  );
});

// The public-section presence judgment is stage-aware — `## Disciplines` is required at the
// shipped `closed` stage, while the four registry sections stay required at every stage. The
// `seeded` half is reached by overriding the stage key on an in-memory variant of the shipped
// constant, so neither half is reachable only by flipping the declaration.
const SEEDED_ANATOMY: SkillAnatomyContract = { ...SKILL_ANATOMY, disciplineStage: "seeded" };

const SECTIONS_WITHOUT_DISCIPLINES = [
  "# probe",
  "",
  "## Flow Digraph",
  "",
  "## Node Definitions",
  "",
  "## Invariants",
  "",
  "## Failure Modes",
  "",
].join("\n");

test("the public-section presence judgment is stage-aware — `## Disciplines` is required only at `closed`", () => {
  // `seeded` is reachable only as an in-memory variant, and there the source that misses only
  // that section is silent.
  expect(
    SkillAnatomyCheck.publicSectionProblem(SECTIONS_WITHOUT_DISCIPLINES, SEEDED_ANATOMY),
  ).toEqual([]);
  // `closed` requires the section — one label, naming it.
  expect(
    SkillAnatomyCheck.publicSectionProblem(SECTIONS_WITHOUT_DISCIPLINES, {
      ...SKILL_ANATOMY,
      disciplineStage: "closed",
    }),
  ).toEqual(["missing public section `## Disciplines`"]);
  // The neighbour — with the (empty) section in place the closed stage is silent too.
  expect(
    SkillAnatomyCheck.publicSectionProblem(`${SECTIONS_WITHOUT_DISCIPLINES}## Disciplines\n`, {
      ...SKILL_ANATOMY,
      disciplineStage: "closed",
    }),
  ).toEqual([]);
  // The stage gates one key, never the set: the four registry sections are required as before.
  expect(SkillAnatomyCheck.publicSectionProblem("# probe\n", SEEDED_ANATOMY)).toEqual([
    "missing public section `## Flow Digraph`",
    "missing public section `## Node Definitions`",
    "missing public section `## Invariants`",
    "missing public section `## Failure Modes`",
  ]);
  // The gated key is DERIVED: it is the declaration's own `disciplineSection`, and the three
  // judgments that need the section resolve it there. This pins the relation that makes that
  // single home work — the declared key names a registered PUBLIC section — so a rename on the
  // declaration face cannot leave the judgments pointing at a key no section row carries (which
  // would make the presence branch require nothing and the four arms judge an empty set).
  const gatedSection = SKILL_ANATOMY.disciplineSection;
  expect(
    SKILL_ANATOMY.sectionRegistry.sections[gatedSection],
    `the gated section key \`${gatedSection}\` names no section row`,
  ).toBeDefined();
  expect(SKILL_ANATOMY.sectionRegistry.public).toContain(gatedSection);
});

// The `# ` title-domain judgment — two judgments over one WINDOW (after the front-matter fence,
// before the first `## `), with four mutually exclusive labels. The fixtures are inline
// SKILL.md-shaped probes; the window neighbours each kill one wrong reading base.
const titleProbe = (lines: readonly string[]): string =>
  ["---", "name: probe", "---", ...lines].join("\n");

const TITLE_WITH_SECTIONS = ["", "# probe", "", "## Flow Digraph", ""];

test("the `# ` title domain counts one window — each label fires alone, four neighbours stay green", () => {
  // The three violations — one label each, mutually exclusive.
  expect(
    SkillAnatomyCheck.titleProblem(titleProbe(["", "## Flow Digraph", ""]), SKILL_ANATOMY),
  ).toEqual(['title: missing the "# " heading']);
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "# second", "", "## Flow Digraph"]),
      SKILL_ANATOMY,
    ),
  ).toEqual(['title: more than one "# " heading']);
  expect(
    SkillAnatomyCheck.titleProblem(titleProbe(["", "# ", "", "## Flow Digraph"]), SKILL_ANATOMY),
  ).toEqual(['title: empty "# " heading']);
  // The same empty-title violation one whitespace further — `# ` followed only by spaces still
  // carries no title text, so the content test must read the trimmed content, not the raw line
  // (the declared pattern's `.` matches a space).
  expect(
    SkillAnatomyCheck.titleProblem(titleProbe(["", "#   ", "", "## Flow Digraph"]), SKILL_ANATOMY),
  ).toEqual(['title: empty "# " heading']);
  // Neighbour 1 — exactly one title line.
  expect(SkillAnatomyCheck.titleProblem(titleProbe(TITLE_WITH_SECTIONS), SKILL_ANATOMY)).toEqual(
    [],
  );
  // Neighbour 2 — a fenced `# install …` line is content: the count runs over `stripFences`.
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "```", "# install the engine", "```", "", "## Flow Digraph"]),
      SKILL_ANATOMY,
    ),
  ).toEqual([]);
  // Neighbour 3 — a `# ` comment INSIDE the front-matter block is not a second title: the
  // reading base drops the leading `---` block before it counts. Both front-matter readers are
  // asserted on this one source, so the two cannot drift into reading the block differently.
  const withFrontmatterComment = [
    "---",
    "name: probe",
    "# a frontmatter comment",
    "---",
    "",
    "# probe",
    "",
    "## Flow Digraph",
  ].join("\n");
  expect(SkillAnatomyCheck.titleProblem(withFrontmatterComment, SKILL_ANATOMY)).toEqual([]);
  expect(SkillAnatomyCheck.frontmatterProblem(withFrontmatterComment, SKILL_ANATOMY)).toBeNull();
  // Neighbour 4 — the window: a `# note` line under `## Invariants` is outside it, so a count
  // over the whole body (which would see two `# ` lines) is red here.
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "## Invariants", "# note", ""]),
      SKILL_ANATOMY,
    ),
  ).toEqual([]);
});

const PREAMBLE_LABEL =
  'title: non-empty text between the front-matter fence and the first "## " heading';

// The fourth title label — the preamble region judged empty at the shipped `closed` stage. The
// region is the window the other three labels read: after the front-matter fence, before the first
// `## ` line.
test("the preamble region is judged empty — prose above the title and prose under it are both red, and a `### ` line keeps its one owner", () => {
  // ① Between the fence and the `# ` title — the region's left edge. A window written as "after
  //    the `# ` line" passes this cell, so the left edge is the one fact this case reads.
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "a prose line above the title", "", "# probe", "", "## Flow Digraph"]),
      SKILL_ANATOMY,
    ),
  ).toEqual([PREAMBLE_LABEL]);
  // ② Between the `# ` title and the first `## ` line.
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "a prose line under the title", "", "## Flow Digraph"]),
      SKILL_ANATOMY,
    ),
  ).toEqual([PREAMBLE_LABEL]);
  // ③ The neighbour — no prose at all, which is the live shape of every shipped skill.
  expect(SkillAnatomyCheck.titleProblem(titleProbe(TITLE_WITH_SECTIONS), SKILL_ANATOMY)).toEqual(
    [],
  );
  // ④ A `### ` line in the region keeps its one owner: `headingKindProblem` names it and this
  //    judgment stays silent, so one line is never reported twice.
  const headingKindOnly = titleProbe(["", "# probe", "", "### foo", "", "## Flow Digraph"]);
  expect(SkillAnatomyCheck.titleProblem(headingKindOnly, SKILL_ANATOMY)).toEqual([]);
  expect(SkillAnatomyCheck.headingKindProblem(headingKindOnly, SKILL_ANATOMY)).toEqual([
    'unregistered `### ` heading(s): "### foo"',
  ]);
  // ⑤ The stage read — the same red source is silent at `seeded`, the half an in-memory variant
  //    reaches: a `seeded` run must not judge a region it does not require to be empty.
  expect(
    SkillAnatomyCheck.titleProblem(
      titleProbe(["", "# probe", "", "a prose line under the title", "", "## Flow Digraph"]),
      SEEDED_ANATOMY,
    ),
  ).toEqual([]);
});

// The four-field presence judgment — non-empty values, two labels per shape, and an empty
// `## Disciplines` section that is silent (an empty section is legal; no placeholder row). The
// section line is a parameter so the heading shape itself can be varied: the presence check reads
// every `## ` heading trimmed, so a heading carrying trailing whitespace is the same registered
// section to it — the discipline read must locate it the same way.
const disciplineProbeAt = (heading: string, block: string): string =>
  ["# probe", "", heading, "", block, ""].join("\n");

const disciplineProbe = (block: string): string => disciplineProbeAt("## Disciplines", block);

const DISCIPLINE_HEADING = "### Invocation discipline";

const DISCIPLINE_WITHOUT_AUTHORITY = [
  DISCIPLINE_HEADING,
  "- **Applies to**: `finish?`",
  "- **Rule**: one rule",
  "- **Reason**: one reason",
].join("\n");

const DISCIPLINE_COMPLETE = [
  DISCIPLINE_HEADING,
  "- **Applies to**: `finish?`",
  "- **Rule**: one rule",
  "- **Reason**: one reason",
  "- **Authority**: human-gate",
].join("\n");

test("the discipline four-field presence judgment reads non-empty values — a missing label and an empty value are two labels", () => {
  // The violation — the exact string, so both the prefix and the discipline title are read.
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(
      disciplineProbe(DISCIPLINE_WITHOUT_AUTHORITY),
      SKILL_ANATOMY,
    ),
  ).toEqual(["discipline Invocation discipline: missing its **Authority** field"]);
  // The neighbour — all four fields carry a value.
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(
      disciplineProbe(DISCIPLINE_COMPLETE),
      SKILL_ANATOMY,
    ),
  ).toEqual([]);
  // The empty-value violation — the label line is there, its value is not.
  const emptyAppliesTo = DISCIPLINE_COMPLETE.replace("`finish?`", "   ");
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(disciplineProbe(emptyAppliesTo), SKILL_ANATOMY),
  ).toEqual(["discipline Invocation discipline: empty **Applies to**"]);
  // An empty `## Disciplines` section is legal — the judgment never presupposes a discipline.
  expect(SkillAnatomyCheck.disciplinePresenceProblem(disciplineProbe(""), SKILL_ANATOMY)).toEqual(
    [],
  );
});

test("the discipline read locates the section the same way its presence check does — trailing whitespace and CRLF are that section", () => {
  const MISSING_AUTHORITY = ["discipline Invocation discipline: missing its **Authority** field"];
  // Trailing space / tab on the heading line: the presence check already calls the section
  // present (it trims each `## ` heading), so the discipline inside must still be judged.
  for (const heading of ["## Disciplines ", "## Disciplines\t"]) {
    const src = disciplineProbeAt(heading, DISCIPLINE_WITHOUT_AUTHORITY);
    expect(
      SkillAnatomyCheck.publicSectionProblem(src, SKILL_ANATOMY),
      `the presence check must treat ${JSON.stringify(heading)} as the registered section`,
    ).not.toContain("missing public section `## Disciplines`");
    expect(SkillAnatomyCheck.disciplinePresenceProblem(src, SKILL_ANATOMY)).toEqual(
      MISSING_AUTHORITY,
    );
  }
  // A CRLF source carries a `\r` in front of every line ending — the same heading bytes once
  // trimmed, so the omitted field is still red.
  const crlf = disciplineProbe(DISCIPLINE_WITHOUT_AUTHORITY).replace(/\n/g, "\r\n");
  expect(SkillAnatomyCheck.disciplinePresenceProblem(crlf, SKILL_ANATOMY)).toEqual(
    MISSING_AUTHORITY,
  );
});

// A YAML comment is not a heading. The leading `---` block is outside every structural region
// (spec §1.1 puts the preamble region after it), so a `## Disciplines` comment line must not make
// the section present and a `### ` comment line must not become a discipline. This document is
// legal — its front matter parses clean — and carries no such section anywhere.
test("the discipline read starts after the front-matter block — a `## Disciplines` comment is not that section", () => {
  expect(
    SkillAnatomyCheck.frontmatterProblem(FRONTMATTER_SECTION_COMMENTS, SKILL_ANATOMY),
  ).toBeNull();
  // No section, so no discipline: the comment line is no `### ` title and produces neither a
  // presence label nor an arm (a) label.
  expect(
    SkillAnatomyCheck.disciplinePresenceProblem(FRONTMATTER_SECTION_COMMENTS, SKILL_ANATOMY),
  ).toEqual([]);
  expect(
    SkillAnatomyCheck.disciplineFamilyProblem(FRONTMATTER_SECTION_COMMENTS, SKILL_ANATOMY),
  ).toEqual([]);
  // The section gate must see the same absence the four arms see: at `closed` the missing
  // `## Disciplines` is the presence judgment's label — a heading read over the raw source finds
  // the comment line and passes the gate over a section that does not exist.
  expect(
    SkillAnatomyCheck.publicSectionProblem(FRONTMATTER_SECTION_COMMENTS, {
      ...SKILL_ANATOMY,
      disciplineStage: "closed",
    }),
  ).toEqual(["missing public section `## Disciplines`"]);
  // The `### ` comment line is outside the judged region for the kind judgment too.
  expect(SkillAnatomyCheck.headingKindProblem(FRONTMATTER_SECTION_COMMENTS, SKILL_ANATOMY)).toEqual(
    [],
  );
});

// The four discipline arms and the section-narrowed `### ` kind judgment. Every fixture is an
// inline SKILL.md-shaped probe built here — the fixture owns its name (a neutral slug), nothing
// points at a repository document, and no case touches `SKILL_DIRS`: each judgment is called
// directly with its source.
const PROBE_SLUG = "2026-01-01-demo-p39-design";

/** One `### ` discipline block — its title and its four field lines. Field ORDER is the
 *  caller's; every judgment reads presence, never order. */
const disciplineLines = (title: string, over: Readonly<Record<string, string>> = {}): string[] => {
  const fields: Record<string, string> = {
    "Applies to": "`run`",
    Rule: "one rule",
    Reason: "one reason",
    Authority: "human-gate",
    ...over,
  };
  return [
    `### ${title}`,
    ...Object.entries(fields).map(([field, value]) => `- **${field}**: ${value}`),
    "",
  ];
};

/** An inline SKILL.md-shaped probe — front-matter, a `# ` title, the mermaid digraph, the node
 *  definitions, the two tables and the discipline blocks one case judges. */
const probeSkill = (options: {
  preamble?: readonly string[];
  mermaid?: readonly string[];
  afterDigraph?: readonly string[];
  nodes?: ReadonlyArray<{ name: string; lines: readonly string[] }>;
  invariants?: readonly string[];
  disciplines?: readonly string[];
}): string => {
  const lines = [
    "---",
    `name: ${PROBE_SLUG}`,
    "description: an inline skill-anatomy probe",
    "---",
    "",
    `# ${PROBE_SLUG}`,
    "",
    ...(options.preamble ?? []),
    "",
    "## Flow Digraph",
    "",
    "```mermaid",
    ...(options.mermaid ?? ["flowchart TD", "  run[run] --> finish{finish?}"]),
    "```",
    "",
    ...(options.afterDigraph ?? []),
    "## Node Definitions",
    "",
  ];
  for (const node of options.nodes ?? []) {
    lines.push(`### \`${node.name}\``, "", ...node.lines, "");
  }
  lines.push(
    "## Invariants",
    "",
    "| id | fact |",
    "| --- | --- |",
    "| I1 | one invariant |",
    "",
    ...(options.invariants ?? []),
    "",
    "## Failure Modes",
    "",
    "| mode | face |",
    "| --- | --- |",
    "| F1 | one failure |",
    "",
    "## Disciplines",
    "",
    ...(options.disciplines ?? []),
    "",
  );
  return lines.join("\n");
};

/** A legal SKILL.md whose front matter carries `## Disciplines` and a `### ` line as YAML comments
 *  — and which carries no such section anywhere. Deliberately not built through `probeSkill`:
 *  the comment lines ARE the fixture, so the block is written out rather than templated. */
const FRONTMATTER_SECTION_COMMENTS = [
  "---",
  `name: ${PROBE_SLUG}`,
  "description: an inline skill-anatomy probe",
  "## Disciplines",
  "### a yaml comment",
  "---",
  "",
  `# ${PROBE_SLUG}`,
  "",
  "## Flow Digraph",
  "",
  "## Node Definitions",
  "",
  "## Invariants",
  "",
  "## Failure Modes",
  "",
].join("\n");

test("arm (a): a discipline title outside the family table is red — the registered neighbour is green", () => {
  const unregistered = probeSkill({ disciplines: disciplineLines("Unregistered discipline") });
  expect(SkillAnatomyCheck.disciplineFamilyProblem(unregistered, SKILL_ANATOMY)).toEqual([
    'arm (a): discipline title "Unregistered discipline" carries no row in the discipline family table',
  ]);
  const registered = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
  expect(SkillAnatomyCheck.disciplineFamilyProblem(registered, SKILL_ANATOMY)).toEqual([]);
});

test("arm (a): a title naming an inherited object member carries no row — the family table is asked for its OWN keys", () => {
  // `disciplineFamilies` is a plain object, so an `in`-shaped read answers for `Object.prototype`
  // too. A discipline titled after an inherited member carries no row and must be red like any
  // other row-less title; a read that consults the prototype chain silences arm (a) here and puts
  // a function into the derived `family` column the family equation groups on.
  for (const title of ["constructor", "toString", "valueOf", "__proto__"]) {
    const inherited = probeSkill({ disciplines: disciplineLines(title) });
    expect(
      SkillAnatomyCheck.disciplineFamilyProblem(inherited, SKILL_ANATOMY),
      `\`${title}\` is no row of the discipline family table`,
    ).toEqual([
      `arm (a): discipline title "${title}" carries no row in the discipline family table`,
    ]);
  }
});

test("the carrier arm: the declaration is the iteration — a carrier carrying no discipline of the family is red, and so is a carrier naming no skill", () => {
  const row = (skill: string, family: string): DisciplineRow => ({
    skill,
    family,
    applies: "",
    rule: "",
    reason: "",
    authority: "",
  });
  const declaredPairs = Object.entries(SKILL_ANATOMY.disciplineCarriers).flatMap(
    ([family, carriers]) => carriers.map((carrier) => ({ carrier, family })),
  );
  const carried = (
    pairs: ReadonlyArray<{ carrier: string; family: string }>,
  ): Map<string, DisciplineRow[]> => {
    const rows = new Map<string, DisciplineRow[]>();
    for (const { carrier, family } of pairs) {
      rows.set(carrier, [...(rows.get(carrier) ?? []), row(carrier, family)]);
    }
    return rows;
  };

  // Every declared carrier, each carrying every family it owes: green.
  expect(SkillAnatomyCheck.carrierPresenceProblem(carried(declaredPairs), SKILL_ANATOMY)).toEqual(
    [],
  );

  // Rank the declared carriers by how many families they owe, so the two carrier-selection
  // cases below pick a carrier from the declaration rather than naming one.
  const familiesByCarrier = new Map<string, string[]>();
  for (const { carrier, family } of declaredPairs) {
    familiesByCarrier.set(carrier, [...(familiesByCarrier.get(carrier) ?? []), family]);
  }
  const rankedCarriers = [...familiesByCarrier.entries()].sort(
    ([, a], [, b]) => b.length - a.length,
  );
  const emptyCarrier = rankedCarriers[0]![0];
  const missingCarrier = rankedCarriers[1]![0];
  // A family name that is declared but carries no carrier row — the wrong family these rows
  // carry, derived so no declared carrier family is spelled here.
  const wrongFamily = Object.values(SKILL_ANATOMY.disciplineFamilies).find(
    (family) => !(family in SKILL_ANATOMY.disciplineCarriers),
  )!;

  // The same carriers with nothing of that family — every row carries a different family, so
  // the declaration is the only fact that makes each pair red.
  expect(
    SkillAnatomyCheck.carrierPresenceProblem(
      carried(declaredPairs.map((pair) => ({ ...pair, family: wrongFamily }))),
      SKILL_ANATOMY,
    ),
  ).toEqual(
    declaredPairs.map(({ carrier, family }) => ({
      label: `carrier: ${carrier} is a declared carrier of family ${family} and carries none of it`,
      skill: carrier,
    })),
  );

  // No discipline at all: the same inner-layer finding, so an empty section cannot pass unseen.
  const empty = carried(declaredPairs);
  empty.set(emptyCarrier, []);
  expect(SkillAnatomyCheck.carrierPresenceProblem(empty, SKILL_ANATOMY)).toEqual(
    declaredPairs
      .filter(({ carrier }) => carrier === emptyCarrier)
      .map(({ carrier, family }) => ({
        label: `carrier: ${carrier} is a declared carrier of family ${family} and carries none of it`,
        skill: carrier,
      })),
  );

  // The OUTER layer: a declared carrier the scan never saw resolves to nothing, and the name
  // itself is the finding — a typo or a rename's residue cannot be silently unvisited.
  const missing = carried(declaredPairs);
  missing.delete(missingCarrier);
  expect(SkillAnatomyCheck.carrierPresenceProblem(missing, SKILL_ANATOMY)).toEqual(
    declaredPairs
      .filter(({ carrier }) => carrier === missingCarrier)
      .map(({ carrier, family }) => ({
        label: `carrier: ${carrier} is declared a carrier of family ${family} and names no skill`,
        skill: carrier,
      })),
  );

  // A skill the table names as no carrier is not judged by this arm at any point.
  const named = new Set<string>(declaredPairs.map(({ carrier }) => carrier));
  const bystanders = carried(declaredPairs);
  for (const skill of SKILL_DIRS.filter((name) => !named.has(name))) {
    bystanders.set(skill, [row(skill, wrongFamily)]);
  }
  expect(SkillAnatomyCheck.carrierPresenceProblem(bystanders, SKILL_ANATOMY)).toEqual([]);

  // A family whose carrier set is empty is owed by nobody.
  const emptyFamily = Object.keys(SKILL_ANATOMY.disciplineCarriers)[0]!;
  expect(
    SkillAnatomyCheck.carrierPresenceProblem(new Map(), {
      ...SKILL_ANATOMY,
      disciplineCarriers: { [emptyFamily]: [] },
    }),
  ).toEqual([]);
});

test("arm (b) existence: an Applies to value naming no digraph node is red — a real node is green", () => {
  const ghost = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "`ghost`" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(ghost, SKILL_ANATOMY)).toEqual([
    "arm (b) existence: discipline Invocation discipline: Applies to value `ghost` names no node of this skill's digraph",
  ]);
  const real = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "`finish?` · `run`" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(real, SKILL_ANATOMY)).toEqual([]);
  // The same value in plain prose — no backticks. The value read is `·`-separated names with the
  // backticks optional, so `ghost` IS a name here and the existence face reds; a name the digraph
  // carries stays green in either spelling. A read that only recognises backticked tokens sees no
  // candidate in this source and passes it unseen.
  const plainGhost = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "run · ghost" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(plainGhost, SKILL_ANATOMY)).toEqual([
    "arm (b) existence: discipline Invocation discipline: Applies to value `ghost` names no node of this skill's digraph",
  ]);
  const plainReal = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "run · finish?" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(plainReal, SKILL_ANATOMY)).toEqual([]);
});

test("arm (b) coverage: a dispatch-face node no discipline names is red — naming it is green", () => {
  const mermaid = ["flowchart TD", "  dispatch[dispatch] --> finish{finish?}"];
  const nodes = [{ name: "dispatch", lines: ["- **Do**: dispatch `cdd-engine@latest implement`"] }];
  const unnamed = probeSkill({
    mermaid,
    nodes,
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "`finish?`" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(unnamed, SKILL_ANATOMY)).toEqual([
    "arm (b) coverage: dispatch node `dispatch` is named by no discipline's Applies to",
  ]);
  const named = probeSkill({
    mermaid,
    nodes,
    disciplines: disciplineLines("Invocation discipline", {
      "Applies to": "`dispatch` · `finish?`",
    }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(named, SKILL_ANATOMY)).toEqual([]);
  // A `Do` wrapped over two lines: the engine call sits on the continuation line, and the
  // quantifier's domain is the ELEMENT — a one-line read would let this node go unnamed unseen.
  const wrappedDo = ["- **Do**: dispatch the wave via", "  `cdd-engine@latest implement`"];
  const wrappedUnnamed = probeSkill({
    mermaid,
    nodes: [{ name: "dispatch", lines: wrappedDo }],
    disciplines: disciplineLines("Invocation discipline", { "Applies to": "`finish?`" }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(wrappedUnnamed, SKILL_ANATOMY)).toEqual([
    "arm (b) coverage: dispatch node `dispatch` is named by no discipline's Applies to",
  ]);
  const wrappedNamed = probeSkill({
    mermaid,
    nodes: [{ name: "dispatch", lines: wrappedDo }],
    disciplines: disciplineLines("Invocation discipline", {
      "Applies to": "`dispatch` · `finish?`",
    }),
  });
  expect(SkillAnatomyCheck.appliesToProblem(wrappedNamed, SKILL_ANATOMY)).toEqual([]);
});

const partitionRow = (over: Partial<DisciplineRow> = {}): DisciplineRow => ({
  skill: "probe-a",
  family: "invocation-discipline",
  applies: "`run`",
  rule: "one rule",
  reason: "one reason",
  authority: "human-gate",
  ...over,
});

test("arm (c): one family with a differing Rule is red — an Applies to difference is exempt", () => {
  expect(
    SkillAnatomyCheck.familyEquality([
      partitionRow(),
      partitionRow({ skill: "probe-b", rule: "one rulE" }),
    ]),
  ).toEqual([
    {
      label: "arm (c): family invocation-discipline: **rule** differs between probe-a and probe-b",
      skill: "probe-b",
    },
  ]);
  expect(
    SkillAnatomyCheck.familyEquality([
      partitionRow(),
      partitionRow({ skill: "probe-b", applies: "`finish?`" }),
    ]),
  ).toEqual([]);
});

test("arm (d) membership: a `words:` value naming no printed label is red — `words:status:` is green", () => {
  const summary = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:summary:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(summary, SKILL_ANATOMY)).toEqual([
    "arm (d): discipline Invocation discipline: `words:summary:` names no word the engine prints to the reader",
  ]);
  const nonsense = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:nonsense" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(nonsense, SKILL_ANATOMY)).toEqual([
    "arm (d): discipline Invocation discipline: `words:nonsense` names no word the engine prints to the reader",
  ]);
  const status = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:status:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(status, SKILL_ANATOMY)).toEqual([]);
  // The members the render slice prints at the head of a row are in the class; the labels a
  // render file writes in an ERROR MESSAGE are not — `templates: ` opens a thrown configuration
  // error, never a printed row, so a discipline citing it names a word the reader never
  // resolves.
  const capsuleRow = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:doc:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(capsuleRow, SKILL_ANATOMY)).toEqual([]);
  // The same class one render face over: `preview.ts` publishes its row heads as labelled
  // pairs and prints `lock:` on its held block, and `init.ts` prints `init:` — every one of
  // them a label the reader resolves, so every one a legal member. A derivation anchored to
  // two named files rejects all three, and its finding tells the author a word the engine
  // prints is not printed.
  for (const label of ["words:step:", "words:lock:", "words:init:", "words:reads:"]) {
    const printed = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: label }),
    });
    expect(
      SkillAnatomyCheck.authorityMemberProblem(printed, SKILL_ANATOMY),
      `\`${label}\` is a label a render face prints to the reader`,
    ).toEqual([]);
  }
  const reasonCell = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:log:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(reasonCell, SKILL_ANATOMY)).toEqual([]);
  const errorPrefix = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "words:templates:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(errorPrefix, SKILL_ANATOMY)).toEqual([
    "arm (d): discipline Invocation discipline: `words:templates:` names no word the engine prints to the reader",
  ]);
  // An empty Authority is the presence judgment's cell — arm (d) produces no label for it.
  const empty = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "   " }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(empty, SKILL_ANATOMY)).toEqual([]);
});

test("arm (d) shape: a value with no `words:` prefix outside the typed literals is red — each typed literal is green", () => {
  const shape = probeSkill({
    disciplines: disciplineLines("Invocation discipline", { Authority: "status:" }),
  });
  expect(SkillAnatomyCheck.authorityMemberProblem(shape, SKILL_ANATOMY)).toEqual([
    "arm (d): discipline Invocation discipline: `status:` is neither a `words:` member nor a typed literal",
  ]);
  for (const literal of SKILL_ANATOMY.authorityMembers.typed) {
    const typed = probeSkill({
      disciplines: disciplineLines("Invocation discipline", { Authority: literal }),
    });
    expect(SkillAnatomyCheck.authorityMemberProblem(typed, SKILL_ANATOMY)).toEqual([]);
  }
});

test("the `### ` kind judgment is narrowed per section — a preamble or section line is red, a node title is green", () => {
  const preamble = probeSkill({ preamble: ["### foo"] });
  expect(SkillAnatomyCheck.headingKindProblem(preamble, SKILL_ANATOMY)).toEqual([
    'unregistered `### ` heading(s): "### foo"',
  ]);
  const invariants = probeSkill({ invariants: ["### foo"] });
  expect(SkillAnatomyCheck.headingKindProblem(invariants, SKILL_ANATOMY)).toEqual([
    'unregistered `### ` heading(s): "### foo"',
  ]);
  // A `### ` line after the mermaid block — the section is `## Flow Digraph`, which is not the
  // node-definitions section, so the line is registry-external on its own.
  const afterDigraph = probeSkill({ afterDigraph: ["### x"] });
  expect(SkillAnatomyCheck.headingKindProblem(afterDigraph, SKILL_ANATOMY)).toEqual([
    'unregistered `### ` heading(s): "### x"',
  ]);
  // Neighbours: a backticked node title inside `## Node Definitions`, and a discipline title
  // inside `## Disciplines` (arm (a)'s to judge by construction).
  const nodeTitle = probeSkill({ nodes: [{ name: "run", lines: ["- **Do**: run it"] }] });
  expect(SkillAnatomyCheck.headingKindProblem(nodeTitle, SKILL_ANATOMY)).toEqual([]);
  const disciplineTitle = probeSkill({ disciplines: disciplineLines("Invocation discipline") });
  expect(SkillAnatomyCheck.headingKindProblem(disciplineTitle, SKILL_ANATOMY)).toEqual([]);
  // Neighbour: a `### ` line at line start INSIDE the front-matter block — `### …` is a legal
  // YAML comment line there, and the frontmatter gate parses the block clean. It is outside the
  // region this judgment reads, exactly as `titleProblem` drops the block before counting `# `
  // lines. A read base that starts from the raw source reds a legal document and teaches the
  // author to edit valid prose to satisfy the judgment.
  const frontmatterH3 = [
    "---",
    `name: ${PROBE_SLUG}`,
    "### a front-matter comment",
    "---",
    "",
    `# ${PROBE_SLUG}`,
    "",
    "## Flow Digraph",
    "",
  ].join("\n");
  expect(SkillAnatomyCheck.frontmatterProblem(frontmatterH3, SKILL_ANATOMY)).toBeNull();
  expect(SkillAnatomyCheck.headingKindProblem(frontmatterH3, SKILL_ANATOMY)).toEqual([]);
});

// The contract's route-fact wording governs what a SKILL.md may say about `next:` — it is the
// stance the consumer surface is judged against, so it must speak the CURRENT contract. The
// instruction phrase is read from the word table (the single source), never re-typed here; the
// retired stances are banned outright so the row cannot drift back.
const RETIRED_ROUTE_FACTS: Array<[string, RegExp]> = [
  ["the literal-is-the-dispatch stance", /the literal IS the dispatch/],
  ["the kind→command mapping note", /kind→command mapping/],
  ["the dispatch-ready literal stance", /dispatch-ready literal/],
];

test("the contract's route-fact wording speaks the current `next:` contract, never a retired stance", () => {
  const row = SKILL_ANATOMY.wording.routeFactRule;
  expect(
    row,
    "the route-fact wording must quote the word table's pipeline instruction phrase",
  ).toContain(WORDS.route.handoffRef);
  for (const [label, re] of RETIRED_ROUTE_FACTS) {
    expect(row, `the route-fact wording carries ${label}`).not.toMatch(re);
  }
});

test("the subgraph parser assigns ownership by declaration position and keeps cross-boundary edges", () => {
  const source = probeSkill({
    mermaid: [
      "flowchart TD",
      "  A[entry] --> W[waiting-approval]",
      "  W --> R",
      "  subgraph L[NEXT-LOOP]",
      "    R[review-round] -->|fix| F[fix-round]",
      "    F -->|review| R",
      "    F -->|backfill?| W",
      "  end",
      "  L -->|until next is terminal| L",
      "  L -->|no next| Z((BLOCKED))",
    ],
  });
  const an = analyzeSkill("probe-subgraph", source);
  const nodeOfLabel = (label: string): DigraphNode => {
    const found = an.nodes.find((n) => n.label === label);
    expect(found, `no parsed node ${label}`).toBeDefined();
    return found!;
  };
  expect(nodeOfLabel("NEXT-LOOP").compound).toBe(true);
  expect(nodeOfLabel("NEXT-LOOP").subgraph).toBeNull();
  expect(nodeOfLabel("waiting-approval").subgraph).toBeNull();
  expect(nodeOfLabel("review-round").subgraph).toBe("L");
  expect(nodeOfLabel("fix-round").subgraph).toBe("L");
  const crossOut = an.edges.find(
    (e) => e.from === nodeOfLabel("fix-round").id && e.to === nodeOfLabel("waiting-approval").id,
  );
  expect(
    crossOut?.subgraph,
    "an inner-declared cross-boundary edge keeps its declaring block",
  ).toBe("L");
  const outer = an.edges.find(
    (e) => e.from === nodeOfLabel("waiting-approval").id && e.to === nodeOfLabel("review-round").id,
  );
  expect(outer?.subgraph).toBeNull();
  const hubLoop = an.edges.find(
    (e) => e.from === nodeOfLabel("NEXT-LOOP").id && e.to === nodeOfLabel("NEXT-LOOP").id,
  );
  expect(hubLoop?.label).toBe("until next is terminal");
  expect(hubLoop?.subgraph).toBeNull();
});

test("an inner subgraph node without a definition is red — the defined neighbour is green", () => {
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
  );
  expect(SkillAnatomyCheck.nodeCompletenessProblem(green)).toEqual([]);
});

const LOOP_ROW: SkillRosterRow = { role: "orchestrator", family: "loop" };

test("a hub third out-edge is red — the two pinned out-edges are green", () => {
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
  const green = analyzeSkill("probe-green-hub", probeSkill({ mermaid: base }));
  expect(SkillAnatomyCheck.edgeConditionProblem(green, SKILL_ANATOMY, LOOP_ROW)).toEqual([]);
  const red = analyzeSkill(
    "probe-red-hub",
    probeSkill({
      mermaid: [...base.slice(0, -1), "  L -->|review| A", base[base.length - 1]!],
    }),
  );
  expect(SkillAnatomyCheck.edgeConditionProblem(red, SKILL_ANATOMY, LOOP_ROW)).toEqual([
    "the NEXT-LOOP hub carries 3 out-edge(s), expected exactly the 2 pinned",
  ]);
});

test("the allowlist governs inner labeled edges only — an inner bogus label is red, outer local labels and backfill? are green", () => {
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
  );
  expect(SkillAnatomyCheck.edgeConditionProblem(green, SKILL_ANATOMY, LOOP_ROW)).toEqual([]);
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
  );
  expect(SkillAnatomyCheck.edgeConditionProblem(red, SKILL_ANATOMY, LOOP_ROW)).toEqual([
    'the inner subgraph edge label "stale" is outside the engine-lexicon pinned phrases',
  ]);
});

test("the allowlist is scoped by endpoints — an inner-to-inner edge declared after `end` is governed, its lexicon-labelled neighbour is green", () => {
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
  );
  expect(SkillAnatomyCheck.edgeConditionProblem(red, SKILL_ANATOMY, LOOP_ROW)).toEqual([
    'the inner subgraph edge label "bogus" is outside the engine-lexicon pinned phrases',
  ]);
  const green = analyzeSkill(
    "probe-inner-outside-green",
    probeSkill({ mermaid: base.map((line) => line.replace("%LABEL%", "review")) }),
  );
  expect(SkillAnatomyCheck.edgeConditionProblem(green, SKILL_ANATOMY, LOOP_ROW)).toEqual([]);
});

test("every skill carrying the Approval gate family has a waiting-approval node in its digraph", () => {
  const gateTitle = "### Approval gate";
  const carriers = SKILL_DIRS.filter((name) =>
    readFileSync(path.join(SKILLS_ROOT, name, "SKILL.md"), "utf8").includes(gateTitle),
  );
  expect(carriers.length, "no skill carries the Approval gate family").toBeGreaterThan(0);
  for (const name of carriers) {
    const an = analyzeSkill(name, readFileSync(path.join(SKILLS_ROOT, name, "SKILL.md"), "utf8"));
    expect(
      an.nodes.some((n) => n.label === "waiting-approval"),
      `${name} carries the Approval gate family but no waiting-approval node`,
    ).toBe(true);
  }
});
