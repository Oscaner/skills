// packages/cdd-engine/src/run/advance/doc-text-diff.ts
// The document text diff: two projected bodies in, one growth reading out.
//
// The two inputs are ALREADY projected (`docs/grammar/doc-body.ts#docBodyProjectionOf`); this
// module never projects, because `docBodyOf` is not idempotent — a body whose first line is
// `---` would be read as front matter a second time. Counts and changed lines live on the
// projected body's new side (1-based); the caller maps them back to the original document's
// lines through the projection's own `lineOf`.
//
// Repeated lines admit more than one valid alignment (a duplicated list item can be read as
// added at any of its copies). Where that happens this implementation's alignment is the
// authority — the retired `git diff` alignment is not — and the A6 fixtures pin it with
// literal expectations on a repeated-line pair.

import { diffLines } from "diff";

/** One text diff's growth shape — owned here rather than imported from the git adapter. */
export interface DocTextDiff {
  readonly added: number;
  readonly removed: number;
  /** 1-based lines on the new projected body; a pure deletion names the hole it sits at. */
  readonly changedLines: readonly number[];
}

/** Diff two already-projected document bodies. Where a repeated line admits several valid
 *  alignments, this implementation's alignment is the reading. */
export const docTextDiffOf = (beforeBody: string, afterBody: string): DocTextDiff => {
  let added = 0;
  let removed = 0;
  const changed = new Set<number>();
  let newLine = 1;
  let hunk = false;
  let hunkAdded: number[] = [];
  let hunkHole = 1;

  const flush = (): void => {
    if (!hunk) return;
    if (hunkAdded.length > 0) {
      for (const line of hunkAdded) changed.add(line);
    } else {
      changed.add(Math.max(1, hunkHole));
    }
    hunk = false;
    hunkAdded = [];
    hunkHole = 1;
  };

  for (const change of diffLines(beforeBody, afterBody)) {
    const count = change.count;
    if (!change.added && !change.removed) {
      flush();
      newLine += count;
      continue;
    }
    if (change.removed) {
      removed += count;
      if (!hunk) {
        hunk = true;
        hunkHole = newLine - 1;
      }
      continue;
    }
    added += count;
    if (!hunk) hunk = true;
    for (let offset = 0; offset < count; offset += 1) hunkAdded.push(newLine + offset);
    newLine += count;
  }
  flush();
  return {
    added,
    removed,
    changedLines: [...changed].sort((left, right) => left - right),
  };
};
