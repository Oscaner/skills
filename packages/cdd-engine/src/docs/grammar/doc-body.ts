// packages/cdd-engine/src/docs/grammar/doc-body.ts
// The doc-body projection: the ONE slice a document revision hashes.
//
// A reviewed document's identity is its BODY, never its bookkeeping. The front-matter
// head (`version:`, `date:`, …) and the `## Change history` register are closed-out
// registrations: a write to either must not reopen a reviewed line, while a substantive
// body edit still drifts.
//
// Exactly two faces are stripped and nothing else:
//   · the opening YAML block — the first `---` fence through the next one (the slice's
//     ONE fence walk, `headFenceOf`: recognition only, no YAML parse, and a `---`
//     deeper in the body is body);
//   · the rank-2 `## Change history` section — located through the tree's rank-2 read,
//     never a bare regex over the whole text, so a fenced sample of that heading inside
//     the body stays part of the body.
// Which heading counts as that section is `namesChangeHistory`, this module's own export:
// the lineage read (`lineage.ts`) calls the same predicate, so the projection's strip and
// the version read cannot disagree about where the register begins.
// With neither face present the projection returns its input verbatim — byte-identical
// by construction, never an empty document. Every line keeps the `\r` a CRLF text gave
// it (`lineSplitOf` / `lineJoinOf`), so the projection is the same byte slice the
// pre-rebuild tree produced.

import { headFenceOf, lineJoinOf, lineSplitOf } from "./frontmatter.ts";
import { MarkdownTree } from "./markdown-tree.ts";

/** The normalized rank-2 heading of the registration section — the one section name the
 *  projection strips and the lineage read locates. */
const CHANGE_HISTORY = "change history";

/** Whether a heading line names the registration section — markers and whitespace dropped,
 *  case folded. The ONE spelling of that comparison: this module strips the section and
 *  `Lineage` reads it, so a change to the literal is visible in one place. */
export const namesChangeHistory = (heading: string): boolean => {
  const name = heading
    .trim()
    .replace(/^#+\s*/, "")
    .trim()
    .toLowerCase();
  return name === CHANGE_HISTORY;
};

/** A projected document body with its line map back to the original 1-based line numbers. */
export interface DocBodyProjection {
  readonly body: string;
  /** Map one projected 1-based body line back to its 1-based line in the original document. */
  readonly lineOf: (bodyLine: number) => number;
}

/** Project a document onto its reviewed body and carry the line map back to the original. */
export const docBodyProjectionOf = (content: string): DocBodyProjection => {
  const lines = lineSplitOf(content);
  const closing = headFenceOf(lines);
  const bodyStart = closing === -1 ? 0 : closing + 1;
  const bodyLines = lines.slice(bodyStart);
  const dropped = DocBody.changeHistoryLines(bodyLines);
  const kept: string[] = [];
  const origins: number[] = [];
  for (let index = 0; index < bodyLines.length; index += 1) {
    if (dropped.has(index)) continue;
    kept.push(bodyLines[index] ?? "");
    origins.push(bodyStart + index + 1);
  }
  return {
    body: lineJoinOf(kept),
    lineOf: (bodyLine) => origins[bodyLine - 1] ?? bodyLine,
  };
};

/** Project a document onto its reviewed body. */
export const docBodyOf = (content: string): string => docBodyProjectionOf(content).body;

/** The body projection's line-dropping decision, kept beside the projection. Which section
 *  it drops is the module's shared `namesChangeHistory`, never a second comparison. */
// biome-ignore lint/complexity/noStaticOnlyClass: one pure judgment over one line array; there is no per-instance state to hold.
class DocBody {
  /** The body-relative line indices of every `## Change history` section — the heading
   *  line plus its section body, read from the tree's rank-2 sections. */
  static changeHistoryLines(body: readonly string[]): ReadonlySet<number> {
    const dropped = new Set<number>();
    for (const section of MarkdownTree.parse(lineJoinOf(body)).sections()) {
      if (!namesChangeHistory(section.text)) continue;
      for (let index = section.line - 1; index < section.line + section.lines.length; index += 1) {
        dropped.add(index);
      }
    }
    return dropped;
  }
}
