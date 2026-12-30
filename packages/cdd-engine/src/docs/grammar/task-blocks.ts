// packages/cdd-engine/src/docs/grammar/task-blocks.ts
// The task-block grammar: the `### Task N:` blocks of a plan and their `DependsOn`
// lines.
//
// Two shapes normalize into ONE record, because the repository's plans still carry
// both: the current shape declares its fields as `#### Key` headings inside the block,
// the legacy shape declares them as `- **Key**: …` bullets. A second parse per shape
// would duplicate the boundary logic, and the boundary is the hard part — a block ends
// at the next heading of rank 3 or shallower, never at its first `####` child.
//
// `DependsOn` is read as the union of its value lines: a value line — one whose value, before
// its own parenthetical prose and a leading list marker aside, is NOTHING BUT ids, comma- or
// space-separated, each id spelled bare or behind the `Task ` head a plan's own sentences use —
// contributes those ids; `none` and an empty value mean "no edges". A line
// whose value is not an id list is prose, not a value line, and contributes no id: neither a
// line that opens with prose nor a line that merely OPENS with an id and then continues as
// prose (`2 的接口先改）`, a reason's tail wrapped onto the next line) turns a number it
// mentions into an edge. That judgment is per LINE — the reader carries no parenthetical state
// across a line break — so a continuation line whose OWN value is nothing but ids is a value
// line and declares those ids: `1（理由：等 3 落地` followed by `2` answers `[1, 2]`, because the
// second line is a declared value line, not because any reason's number was read. This is the
// surface's ONE reader —
// the crosslink judgment and both graph legs take their edges from here. Cycles
// are read out rather than rejected here — whether a cycle blocks a wave is the gate's
// judgment, not the grammar's. A reserved section declared TWICE inside one block IS
// rejected here — but only in the `plan` scope: the reserved set is the PLAN's grammar, so a
// spec or decision that carries a task-shaped appendix is judged by its own rule rows, never
// refused for a grammar it does not own. The rejection is a typed `DocSyntaxError` the
// judgment materializes as one finding.

import { DocSyntaxError } from "./doc-syntax.ts";
import { MarkdownDocument } from "./markdown-document.ts";
import type { MarkdownTree } from "./markdown-tree.ts";
import type { MdNode, TaskBlock, TaskSection, TaskValueEntry } from "./types.ts";

/** The task-block structural constants — they live with the ONE block parse, so the
 *  grammar has exactly one home. */
// biome-ignore lint/complexity/noStaticOnlyClass: the declared constant surface of the block grammar — a class is the one place a zero-bare-function tree admits them.
export class TaskBlockGrammar {
  /** The reserved section keys, in the canonical document order. */
  static readonly RESERVED: readonly string[] = [
    "Objective",
    "Files",
    "Consumes",
    "Produces",
    "Steps",
    "Acceptance",
    "DependsOn",
  ];

  /** The task-block heading — `### Task N: <title>` (the title stays optional). */
  static readonly HEADING = /^Task (\d+):(.*)$/;

  /** The legacy field marker — `- **Key**: <value>`. */
  static readonly LEGACY_FIELD = /^- \*\*(.+?)\*\*:(.*)$/;

  /** A dependency id token — the declared `DependsOn` value domain. */
  static readonly ID_TOKEN = /^\d+$/;

  /** The `Task ` head an id may carry — `Task 1, Task 2` names the same two ids `1, 2` does, and
   *  a plan in this repository spells them that way. The head is a word, not a sigil, so its case
   *  is not semantic; it is stripped BEFORE the line is split, so it never becomes a token of its
   *  own and never puts a value line outside the id-list shape. */
  static readonly ID_HEAD = /\btask\s+/gi;

  /** The list marker a value line may carry — `- 3` spells the same value as `3`. Markdown's
   *  bullet is punctuation in front of a value, never part of it. */
  static readonly LIST_MARKER = /^[-*+]$/;

  /** The no-edge spellings — an empty value and the bare `none`. */
  static readonly NO_EDGE = "none";

  /** The prose tail separator of a `DependsOn` line (either parenthetical form). */
  static readonly PROSE_TAIL = /[（(]/;
}

/**
 * The scope one block read runs in. `"structure"` is the bare structure read any document
 * type may ask (blocks, sections, edges); `"plan"` adds the reserved-section identity, which
 * only a plan's own parse owns.
 */
export type TaskBlockScope = "structure" | "plan";

/** One block's frozen face — the bytes a closed task set protects. The face is the block's
 *  WHOLE slice, from its `### Task N:` heading line through its last line: a face cut section by
 *  section would leave the span between the heading and the first `####` unread (a line
 *  inserted there would change the block with nothing to notice it), and §5.2 freezes a closed
 *  block against appends too, so an extension section is a change like any other. The block's
 *  line range rides along as its own fact (the caller reports WHERE the block sits, never
 *  compares it). */
export type FrozenFace =
  | {
      readonly kind: "block";
      /** The block's inclusive line range, both ends 1-based. */
      readonly range: { readonly start: number; readonly end: number };
      /** The block's own lines — its heading line followed by every line through the block's
       *  end, exactly as the document spells them. Never normalised and never split: the bytes
       *  are the comparison cell. */
      readonly bytes: readonly string[];
    }
  | { readonly kind: "absent" };

/**
 * TaskBlocks — the task-block read face. Invariant: one document's blocks are parsed once, in
 * document order, every read answers the same records, and the reserved-section identity is
 * asserted only in the `plan` scope.
 */
export class TaskBlocks {
  readonly #blocks: readonly TaskBlock[];
  /** The document the blocks were read out of — the frozen face answers RAW bytes, and a
   *  section record keeps coordinates, not text. */
  readonly #document: MarkdownDocument;

  private constructor(document: MarkdownDocument, blocks: readonly TaskBlock[]) {
    this.#blocks = blocks;
    this.#document = document;
  }

  /** The reserved section keys — read off the grammar, never re-spelled here. */
  static get RESERVED(): readonly string[] {
    return TaskBlockGrammar.RESERVED;
  }

  /** Parse one tree's task blocks in the declared scope. A structure read asserts nothing:
   *  the reserved set belongs to the plan, so a task-shaped appendix in a non-plan document
   *  parses like any other heading run and is judged by that document's own rule rows. */
  static of(tree: MarkdownTree, scope: TaskBlockScope = "structure"): TaskBlocks {
    return new TaskBlocks(tree.document, TaskBlocks.#parse(tree.document, scope));
  }

  /** Parse one document's text directly — the convenience entry a reader with no tree
   *  yet uses; it builds the index it needs and nothing else. */
  static parse(content: string, scope: TaskBlockScope = "structure"): TaskBlocks {
    const document = MarkdownDocument.parse(content);
    return new TaskBlocks(document, TaskBlocks.#parse(document, scope));
  }

  /** The blocks, in document order. */
  blocks(): readonly TaskBlock[] {
    return this.#blocks;
  }

  /** The block carrying one task id, or null. */
  blockOf(id: number): TaskBlock | null {
    return this.#blocks.find((block) => block.id === id) ?? null;
  }

  /** One block's declared dependency ids, sorted and deduplicated. The declared value domain
   *  is the `DependsOn id` value line — a value line being one whose value is NOTHING BUT ids,
   *  a leading list marker and an id's `Task ` head aside — so each such line is read and the
   *  union answers: a line
   *  declaring one id is as much an edge as a comma set. A line whose value is not an id list is
   *  prose and declares nothing, whether it opens with prose or merely opens with an id and then
   *  continues as prose: a reason continued onto the following line names ids without declaring
   *  them WHENEVER that line's own value is not an id list. The judgment is per line, so the
   *  reader carries no parenthetical state over a line break: a continuation line whose whole
   *  value is ids is itself a value line and declares them. An absent section, an empty value and
   *  the bare `none` all answer the empty set; the parenthetical tail after `(` / `（` is prose,
   *  never a dependency — per line, so a reason naming `#42` adds no id. */
  dependsOnOf(block: TaskBlock): readonly number[] {
    const section = block.sections.find((entry) => entry.key === "DependsOn");
    if (section === undefined) return [];
    const ids = section.lines.flatMap((line) => TaskBlocks.#valueIds(line));
    return [...new Set(ids)].sort((left, right) => left - right);
  }

  /** One line's declared ids — empty for a line that is not a value line. The value is EVERY
   *  token of the line, a leading list marker and an id's `Task ` head aside: one token that is
   *  not an id makes the whole line prose, which is what keeps a reason's continuation line out
   *  of the edge set however it happens to open. The prose tail is cut BEFORE the tokens are
   *  read, so a parenthetical reason's numbers never reach the id test — and the cut is per line,
   *  so a line break is not a state this reader carries: a line whose whole value is ids is a
   *  value line, however it was meant. */
  static #valueIds(line: string): readonly number[] {
    const prefix = line.split(TaskBlockGrammar.PROSE_TAIL)[0] ?? "";
    const tokens = prefix
      .replace(TaskBlockGrammar.ID_HEAD, "")
      .split(/[,\s]+/)
      .filter((token) => token !== "");
    const values =
      tokens[0] !== undefined && TaskBlockGrammar.LIST_MARKER.test(tokens[0])
        ? tokens.slice(1)
        : tokens;
    if (values.length === 0) return [];
    const ids = values.filter((token) => TaskBlockGrammar.ID_TOKEN.test(token));
    return ids.length === values.length ? ids.map((token) => Number(token)) : [];
  }

  /** One task's frozen face — its line range and its own bytes, verbatim. The face is one
   *  continuous slice rather than a per-section collection: the heading line, the gap under it
   *  and every section (reserved or extension) are all part of the block's bytes, so an
   *  insertion anywhere inside the range changes the face. A block id the document does not
   *  declare answers the `absent` discriminant rather than an empty face, so a caller that
   *  re-locates a block by its number never mistakes a missing block for a block whose every
   *  line was deleted. */
  frozenFaceOf(id: number): FrozenFace {
    const block = this.blockOf(id);
    if (block === null) return { kind: "absent" };
    return {
      kind: "block",
      range: { start: block.range.start, end: block.range.end },
      bytes: TaskBlocks.#rawLines(this.#document, block.range.start, block.range.end),
    };
  }

  /** One task's declared dependency ids. */
  dependsOn(id: number): readonly number[] {
    const block = this.blockOf(id);
    return block === null ? [] : this.dependsOnOf(block);
  }

  /** Every dependency cycle, each as the ids it runs through, canonicalized so the
   *  smallest id comes first and one cycle is reported once. A dependency on an id the
   *  document does not declare is not part of any cycle read here — it is a dangling
   *  edge, which the graph judgment owns. */
  cycles(): readonly (readonly number[])[] {
    const graph = new Map<number, readonly number[]>();
    for (const block of this.#blocks) {
      graph.set(
        block.id,
        this.dependsOnOf(block).filter((id) => id !== block.id),
      );
    }
    const found = new Map<string, readonly number[]>();
    const state = new Map<number, "open" | "done">();
    const path: number[] = [];
    const visit = (id: number): void => {
      if (state.get(id) === "done") return;
      state.set(id, "open");
      path.push(id);
      for (const dependency of graph.get(id) ?? []) {
        if (!graph.has(dependency)) continue;
        if (state.get(dependency) === "open") {
          const cycle = TaskBlocks.#canonical(path.slice(path.indexOf(dependency)));
          found.set(cycle.join(","), cycle);
          continue;
        }
        visit(dependency);
      }
      path.pop();
      state.set(id, "done");
    };
    for (const id of [...graph.keys()].sort((left, right) => left - right)) {
      if (state.get(id) !== undefined) continue;
      visit(id);
    }
    return [...found.values()];
  }

  /** One cycle rotated so its smallest id leads — one spelling per cycle. */
  static #canonical(cycle: readonly number[]): readonly number[] {
    if (cycle.length === 0) return cycle;
    let pivot = 0;
    for (const [index, id] of cycle.entries()) {
      if (id < cycle[pivot]!) pivot = index;
    }
    return [...cycle.slice(pivot), ...cycle.slice(0, pivot)];
  }

  /** The ONE block parse over one index. The reserved-section assertion runs only in the
   *  `plan` scope: the reserved keys are the plan's grammar, and a document of another type
   *  writes its own headings. */
  static #parse(document: MarkdownDocument, scope: TaskBlockScope): readonly TaskBlock[] {
    const nodes = document.topNodes();
    const blocks: TaskBlock[] = [];
    for (const [index, node] of nodes.entries()) {
      if (node.type !== "heading" || node.depth !== 3) continue;
      const match = TaskBlockGrammar.HEADING.exec(document.textOf(node).trim());
      if (match === null) continue;
      const start = node.position?.start?.line ?? 0;
      if (start === 0) continue;
      const boundary = TaskBlocks.#boundary(nodes, index, document.lineCount());
      const inner = nodes.slice(index + 1, boundary.index);
      const headingShape = inner.some((node) => node.type === "heading" && node.depth === 4);
      const sections = headingShape
        ? TaskBlocks.#headingSections(document, inner, boundary.line - 1)
        : TaskBlocks.#legacySections(document, start + 1, boundary.line - 1);
      if (scope === "plan") TaskBlocks.#assertReservedUnique(Number(match[1]), sections);
      blocks.push({
        id: Number(match[1]),
        heading: document.line(start),
        sections,
        range: { start, end: boundary.line - 1 },
        shape: headingShape ? "heading" : "legacy",
      });
    }
    return blocks;
  }

  /** Reject a duplicated reserved key inside one block — the section identity is the plan
   *  parse face's own invariant, loud at parse time. The anchored field is the section
   *  heading (`#### Key`), the same anchor both shapes write. */
  static #assertReservedUnique(id: number, sections: readonly TaskSection[]): void {
    const seen = new Set<string>();
    for (const section of sections) {
      if (!TaskBlockGrammar.RESERVED.includes(section.key)) continue;
      const anchor = `#### ${section.key}`;
      if (seen.has(section.key)) {
        throw new DocSyntaxError(
          anchor,
          "judging.docSyntax.reservedSectionRepeated",
          { id, anchor },
          `keep one "${anchor}" section per task block — merge the duplicate bodies into the first one`,
        );
      }
      seen.add(section.key);
    }
  }

  /** The node index and line at which one block ends — the next top-level heading of
   *  rank 3 or shallower, or one past the document's last line. */
  static #boundary(
    nodes: readonly MdNode[],
    index: number,
    lineCount: number,
  ): { readonly index: number; readonly line: number } {
    for (let next = index + 1; next < nodes.length; next += 1) {
      const node = nodes[next];
      if (node?.type !== "heading" || (node.depth ?? 0) > 3) continue;
      return { index: next, line: node.position?.start?.line ?? lineCount + 1 };
    }
    return { index: nodes.length, line: lineCount + 1 };
  }

  /** The `#### Key` sections of a block — every depth-4 heading partitions it, and a
   *  heading with no body still registers (the author's empty value). */
  static #headingSections(
    document: MarkdownDocument,
    inner: readonly MdNode[],
    blockEnd: number,
  ): readonly TaskSection[] {
    const sections: TaskSection[] = [];
    for (const [index, node] of inner.entries()) {
      if (node?.type !== "heading" || node.depth !== 4) continue;
      const line = node.position?.start?.line;
      if (line === undefined) continue;
      let end = blockEnd;
      for (const next of inner.slice(index + 1)) {
        const nextLine = next?.position?.start?.line;
        if (next?.type === "heading" && nextLine !== undefined) {
          end = nextLine - 1;
          break;
        }
      }
      const entries = TaskBlocks.#entries(document, line + 1, end);
      sections.push({
        key: document.textOf(node).trim(),
        start: line,
        end,
        lines: entries.map((entry) => entry.text),
        entries,
      });
    }
    return sections;
  }

  /** The legacy `- **Key**: value` sections of a compatibility-shape block. */
  static #legacySections(
    document: MarkdownDocument,
    from: number,
    to: number,
  ): readonly TaskSection[] {
    const sections: TaskSection[] = [];
    for (let line = from; line <= to; line += 1) {
      const match = TaskBlockGrammar.LEGACY_FIELD.exec(document.line(line));
      if (match === null) continue;
      let end = to;
      for (let next = line + 1; next <= to; next += 1) {
        if (TaskBlockGrammar.LEGACY_FIELD.test(document.line(next))) {
          end = next - 1;
          break;
        }
      }
      const rest = TaskBlocks.#entries(document, line + 1, end);
      const inline = (match[2] ?? "").trim();
      const entries: readonly TaskValueEntry[] =
        inline === "" ? rest : [{ text: inline, line }, ...rest];
      sections.push({
        key: (match[1] ?? "").trim(),
        start: line,
        end,
        lines: entries.map((entry) => entry.text),
        entries,
      });
    }
    return sections;
  }

  /** The VERBATIM lines of one inclusive 1-based span — no trim, no blank dropped. The
   *  frozen face reads this slice and never `#entries`: an indent or a removed blank line is a
   *  change to the block's bytes. */
  static #rawLines(document: MarkdownDocument, from: number, to: number): readonly string[] {
    const out: string[] = [];
    for (let line = from; line <= to; line += 1) out.push(document.line(line));
    return out;
  }

  /** The trimmed, blank-dropping raw lines of one inclusive 1-based span, each carrying
   *  its document line number. */
  static #entries(document: MarkdownDocument, from: number, to: number): readonly TaskValueEntry[] {
    const out: TaskValueEntry[] = [];
    for (let line = from; line <= to; line += 1) {
      const text = document.line(line).trim();
      if (text !== "") out.push({ text, line });
    }
    return out;
  }
}
