// packages/kairos/tests/helpers.ts — shared helpers for behavior/integration tests (Node port
// of test-lib.sh `harness_free_path`).
//
// Distinct layer from the engine module unit tests (their helpers are inline): this file serves
// the behavior/integration test tree under packages/kairos/tests/ (bash boundary tests).
//
// Zero module-level bare functions — the helpers are `const` arrows (the P5 zero-
// `function`-declaration discipline applies to this migrated surface too).
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { SKILL_ANATOMY } from "../../cdd-engine/src/docs/identity/skill-anatomy.ts";
import { HOSTS } from "../../cdd-engine/src/env/process/host.ts";

// ---------------------------------------------------------------------------
// the kairos skills-count single truth (the P5 validation-domicile closure
// re-homed this from the root guard plane — the pi-package consumers own it)
// ---------------------------------------------------------------------------

/** "A skill = a directory containing SKILL.md" — the shared count definition the
 *  pi-package tests (pi-package.test.ts · pi-install-smoke.test.ts) consume; a
 *  definition change needs this one edit only. */
export const countSkillsWithMarkdown = (dir: string): number => {
  return readdirSync(dir, { withFileTypes: true }).filter(
    (e) => e.isDirectory() && existsSync(path.join(dir, e.name, "SKILL.md")),
  ).length;
};

/** The authoritative kairos skills count — the roster's cardinality, read off the typed
 *  skill-anatomy contract (never a local literal); shared by the pi-package tests (a
 *  definition change is a roster edit). */
export const EXPECTED = Object.keys(SKILL_ANATOMY.skills.registry).length;

// T21: the harness data lives in the engine's typed host contract (env/process/host.ts) — the
// row `cli` fields are what the free-path filter must drop from PATH (the new data plane's home;
// the old config-dir JSON is retired from this plane).

// harness_free_path — drop every PATH directory that contains a registry CLI binary, so the
// host's real CLIs (claude/pi) cannot leak through a mock-PATH scenario.
// Reads the real registry + process.env.PATH by default; pathValue / cliOverride
// overrides match the inline versions' semantics.
export const harnessFreePath = ({
  cliValues = Object.values(HOSTS).map((row) => row.cli),
  pathValue = process.env.PATH,
}: {
  cliValues?: readonly string[];
  pathValue?: string;
} = {}) => {
  const clis = cliValues.filter((b): b is string => Boolean(b));
  // PATH is always set under Node; the guard mirrors the old `.split` crash if it is not.
  if (pathValue === undefined) throw new Error("PATH is not set");
  return pathValue
    .split(path.delimiter)
    .filter((d) => {
      if (!d) return false;
      return !clis.some((b) => {
        try {
          const st = statSync(path.join(d, b));
          return st.isFile() && (st.mode & 0o111) !== 0;
        } catch {
          return false;
        }
      });
    })
    .join(path.delimiter);
};

// ---------------------------------------------------------------------------
// shipped-markdown reading — ONE slicer for one rule
// ---------------------------------------------------------------------------

/** One `### ` subsection's body: its heading excluded, the window ending at the first of the
 *  next `### ` title and the next `## ` heading, so a clause read here belongs to the
 *  subsection it sits in and never to a neighbour or to the section that follows it. `head` is
 *  the title's own bytes, with or without the leading `### ` (`### Dispatch round` ·
 *  `Write boundary`); the trailing newline is the slice's, never the caller's. `""` when the
 *  title is absent, so a renamed heading reddens the arm that reads it instead of throwing.
 *
 *  ONE implementation for ONE rule: the three readers this replaces sliced the same window
 *  their own way — two byte-identical, one also ending at `## ` — so a change to the rule
 *  (a CRLF fixture, a heading that keeps reading past its section) landed in one copy and left
 *  the others reading a different window while every arm stayed green. */
export const subsectionBodyOf = (text: string, head: string): string => {
  const title = head.startsWith("### ") ? head : `### ${head}`;
  const start = text.startsWith(`${title}\n`) ? 0 : text.indexOf(`\n${title}\n`);
  if (start === -1) return "";
  const rest = text.slice(start + (start === 0 ? 0 : 1) + title.length + 1);
  const next = rest.search(/\n### |\n## /);
  return next === -1 ? rest : rest.slice(0, next);
};

/** One `## ` section's body: its heading line excluded, the window ending at the next `## `
 *  heading or at the file's end, whichever comes first. `head` is the heading's own bytes, with
 *  or without the leading `## ` (`Invariants` · `## Disciplines`); `""` when the heading is
 *  absent, so a renamed section reddens the arm that reads it instead of letting that arm match
 *  rows in a neighbour.
 *
 *  The section-level sibling of `subsectionBodyOf` above, and one implementation for one rule
 *  for the same reason: the three readers this replaces spelled the same `\n## <heading>\n`
 *  marker, the same slice past it and the same `\n## ` right bound in three places, two of them
 *  reading the same shipped file (`cdd-docs-review/SKILL.md`) through different windows. */
export const sectionBodyOf = (text: string, head: string): string => {
  const heading = head.startsWith("## ") ? head : `## ${head}`;
  const start = text.startsWith(`${heading}\n`) ? 0 : text.indexOf(`\n${heading}\n`);
  if (start === -1) return "";
  const rest = text.slice(start + (start === 0 ? 0 : 1) + heading.length + 1);
  const next = rest.indexOf("\n## ");
  return next === -1 ? rest : rest.slice(0, next);
};
