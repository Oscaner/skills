// packages/cdd-engine/src/env/workspace/prompt-record.ts
// The prompt-record LAYOUT: where one dispatched round's prompt bytes live. The write
// itself belongs to the workspace (`Workspace#writePromptRecord`); this file owns only
// the coordinate, so the writer and the reader never disagree about the layout.
//
// Invariant: one round stem and ordinal map to one repo-relative path under the
// workspace's own `prompts/` segment — `<stem>.md` for the base candidate, and
// `<stem>.<n>.md` (n >= 2) for a same-stem collision. Every query is pure: nothing here
// touches the filesystem or creates a directory.

import path from "node:path";
import type { RepoPath, RepoRoot } from "../paths/root.ts";

/** One prompt record's two spellings — the absolute open point and the repo-relative
 *  coordinate, both taken from the workspace that owns the layout. */
export interface PromptRecordCoordinate {
  /** The absolute file the prompt bytes land in. */
  readonly file: string;
  /** The same file's repo-relative coordinate. */
  readonly path: RepoPath;
}

/** The prompt-record coordinate over one workspace. */
export class PromptRecordLayout {
  /** The `prompts/` segment inside a workspace — one spelling. */
  static readonly SEGMENT = "prompts";

  /** The prompt record's suffix — one spelling. */
  static readonly SUFFIX = ".md";

  /** The base candidate's ordinal — the unsuffixed `<stem>.md`. */
  static readonly FIRST_ORDINAL = 1;

  readonly #workspacePath: string;
  readonly #basis: RepoRoot;

  constructor(workspacePath: string, basis: RepoRoot) {
    this.#workspacePath = workspacePath;
    this.#basis = basis;
  }

  /** The directory holding every prompt record of this workspace (never created here). */
  directory(): string {
    return path.join(this.#workspacePath, PromptRecordLayout.SEGMENT);
  }

  /** One candidate's file name: ordinal 1 answers `<stem>.md`, ordinal >= 2 answers
   *  `<stem>.<ordinal>.md`. */
  nameOf(stem: string, ordinal = PromptRecordLayout.FIRST_ORDINAL): string {
    if (ordinal <= PromptRecordLayout.FIRST_ORDINAL) {
      return `${stem}${PromptRecordLayout.SUFFIX}`;
    }
    return `${stem}.${ordinal}${PromptRecordLayout.SUFFIX}`;
  }

  /** The next collision candidate after one taken ordinal. */
  nextOrdinal(ordinal: number): number {
    return ordinal + 1;
  }

  /** One candidate's absolute path (pure: no directory is created). */
  absoluteOf(stem: string, ordinal = PromptRecordLayout.FIRST_ORDINAL): string {
    return path.join(this.directory(), this.nameOf(stem, ordinal));
  }

  /** One candidate's repo-relative coordinate (pure: no directory is created). */
  pathOf(stem: string, ordinal = PromptRecordLayout.FIRST_ORDINAL): RepoPath {
    return this.#basis.relativize(this.absoluteOf(stem, ordinal));
  }
}
