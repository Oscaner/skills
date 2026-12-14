// packages/kairos/tests/skill-surface-consistency.test.ts
// P9 T15 (spec §3.5 ⑭/⑮ · gate domicile §3.6: engine ⇄ consumer cross-surface →
// kairos suite) — the SKILL-prose ⇄ engine-contract consistency gates. These are
// EXTERNAL comparison gates only (D29 black-box boundary held): they read the
// shipped SKILL.md prose and pin its ref strings against the engine's `REFS`, and
// its doc-root/workspace path literals against the engine's declared doc-root segments
// and workspace segment — the SKILL.md
// text itself carries ZERO changes (the gate observes, never injects implementation
// into the shipped prose).
//
//   ⑭ SKILL ref string ↔ REFS — every `/repo:skill` + `pi：/skill:bare` reference
//      a SKILL authoring surface names must exist in the engine's `REFS` table with
//      the exact per-host spelling (a ref the SKILL names but the engine cannot
//      resolve, or a host-form drift, fails here).
//   ⑮ SKILL path literal ↔ the declared segments — the `docs/kairos/…` and `.kairos/cdd`
//      literals a SKILL names must match the engine's declared doc roots / workspace
//      segment (a renamed root fails here, never silently drifting).
//   ⑯ ruling landing sentence — the three orchestrators that dispatch a fix round each
//      carry the landing instruction at their own invariant table tail, and the sentence
//      is ONE sentence: the three land at the same engineered path, so three slightly
//      different instructions would be three different contracts.
//   ⑰ sidecar file-name literal — the landing instruction points at the path the engine
//      prints, never at a file name the orchestrator would have to derive; a literal
//      spelling in shipped prose teaches the second expression we retired.
//   ⑱ retired self-review claim — the writer skills' `run-cdd-docs-review-session` tail
//      carries the obligation (zero leftover `:::fill` markers) but never the claim that the
//      doc-contract gate flags the leftovers: the gate's boundary is shape, not fill,
//      and a freshly generated skeleton proves the claim false. The pinned bytes are
//      that parenthetical's own words, one arm per skill file — never the token
//      `doc-contract`, which `cdd-spec-writer`'s `author-spec` node names legitimately.
//   ⑲ refusal-channel roster (retired, guarded by a zero-hit arm) — `cdd-dev` used to read
//      the `CDD_BLOCKED_GATES` rows out one by one; the engine prints that set, so the
//      instruction points at the channel instead. The arm now reads the `## Disciplines`
//      section and reddens if the roster comes back: the anchor sentence is zero-hit there,
//      and no `### ` discipline block names two or more different rows, whatever joins them.
//   ⑳ design-flow write boundary + the ledger failure face + the discipline sentences —
//      the write boundary is stated ONCE, in the `Write boundary` discipline of the
//      `## Disciplines` section, and `I1` points at it; the boundary's members are each read at
//      its own post — the product sentence, the pointer, the boundary sentence's characteristic
//      fragments (one arm per fragment), the position sentence, the `[node] verdict:` format
//      sentence, and the retired half-sentence's absence from `I1` — while the ledger failure
//      face is ONE token at its two posts (`explore-context`'s `Fail` and the `Failure Modes`
//      behavior column) with the withdrawn `missing request` branch absent, and the grilling
//      node's irreplaceability sentence stands at its own post; the request-kind axis is retired
//      outright (its tokens read zero across the file, one by one); the `mode?` gate opens
//      exactly two labelled routes, each resolving through the digraph's node definitions to a
//      named node, with no route landing on a terminal whose body opens with `BLOCKED`; and the
//      description hands the request to the writer rather than dispatching it.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { DOC_ROOT_SEGMENTS } from "../../cdd-engine/src/env/paths/doc-roots.ts";
import { REFS } from "../../cdd-engine/src/env/process/host.ts";
import { WorkspaceRoot } from "../../cdd-engine/src/env/workspace/workspace.ts";
import { CDD_BLOCKED_GATES } from "../../cdd-engine/src/surface/index.ts";

const SKILLS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../skills");

/** Every shipped SKILL.md path, sorted (the roster on disk). */
const skillFiles = (): string[] =>
  readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(SKILLS_DIR, entry.name, "SKILL.md"))
    .filter((file) => {
      try {
        readFileSync(file);
        return true;
      } catch {
        return false;
      }
    })
    .sort();

/** The ref rows the engine's REFS table carries, keyed by their per-host slash
 *  spellings — the reverse index the SKILL prose is pinned against (every host
 *  form of a declared ref key maps back to that key). */
const refFormsBySpelling = (): Map<string, string> => {
  const bySpelling = new Map<string, string>();
  for (const [key, forms] of Object.entries(REFS)) {
    for (const form of Object.values(forms)) bySpelling.set(form, key);
  }
  return bySpelling;
};

/** The full-slash ref tokens a SKILL body names (`/namespace:skill`). */
const refTokensOf = (text: string): string[] => {
  const tokens = new Set<string>();
  for (const match of text.matchAll(/\/[A-Za-z0-9_-]+:[A-Za-z0-9_-]+/g)) {
    tokens.add(match[0]);
  }
  return [...tokens].sort();
};

test("⑭ every SKILL ref string resolves to a declared engine REFS entry", () => {
  const bySpelling = refFormsBySpelling();
  for (const file of skillFiles()) {
    const text = readFileSync(file, "utf8");
    for (const token of refTokensOf(text)) {
      expect(
        bySpelling.has(token),
        `${path.relative(SKILLS_DIR, file)} names ${token}, which the engine's REFS table does not declare`,
      ).toBe(true);
    }
  }
});

test("⑭ the `pi：/skill:bare` companion form matches the ref's declared pi spelling", () => {
  const bySpelling = refFormsBySpelling();
  for (const file of skillFiles()) {
    const text = readFileSync(file, "utf8");
    // The prose pairs a slash ref with its pi flat form: `<ref>（pi：/<pi-form>）`.
    for (const match of text.matchAll(
      /(\/[A-Za-z0-9_-]+:[A-Za-z0-9_-]+)（pi：(\/skill:[A-Za-z0-9_-]+)）/g,
    )) {
      const [, primary, piForm] = match;
      const key = bySpelling.get(primary!);
      expect(
        key,
        `${path.relative(SKILLS_DIR, file)} pairs ${primary} with ${piForm}, but the engine declares no ref ${primary}`,
      ).toBeDefined();
      // The pi companion must be the SAME ref's declared pi spelling (never a
      // mismatched pairing: `/superpowers:brainstorming（pi：/skill:writing-plans）`).
      expect(
        REFS[key as keyof typeof REFS]?.pi,
        `${path.relative(SKILLS_DIR, file)} pairs ${primary} with ${piForm}, but that ref's declared pi form differs`,
      ).toBe(piForm);
    }
  }
});

test("⑮ every SKILL doc-root / workspace literal matches the engine's declared segments", () => {
  // The declared engine path facts: the doc roots + the workspace segment. Every
  // `docs/kairos/...` or `.kairos/cdd` literal a SKILL names must name one of these.
  const declared = [...Object.values(DOC_ROOT_SEGMENTS), WorkspaceRoot.DEFAULT_SEGMENT];
  for (const file of skillFiles()) {
    const text = readFileSync(file, "utf8");
    // The doc-root namespace (the common parent — `docs/kairos`) + the workspace
    // segment are the two literal families the SKILL prose may name.
    const docRootNamespace = path.dirname(DOC_ROOT_SEGMENTS.specs);
    for (const match of text.matchAll(
      /(?:docs\/kairos\/[A-Za-z0-9_*{}/-]*|\.kairos\/[A-Za-z0-9_*{}/-]*)/g,
    )) {
      const literal = match[0].replace(/\/$/, "");
      const matchesDeclared = declared.some(
        (d) => literal === d || literal.startsWith(`${d}/`) || literal === docRootNamespace,
      );
      expect(
        matchesDeclared,
        `${path.relative(SKILLS_DIR, file)} names the path literal ${literal}, which no declared doc root / workspace segment covers`,
      ).toBe(true);
    }
  }
});

/** Every `.md` file in one skill's optional `docs/` directory (absent ⇒ no files). */
const docsOf = (docsDir: string): string[] => {
  try {
    return readdirSync(docsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => path.join(docsDir, entry.name));
  } catch {
    return [];
  }
};

/** Every shipped skill `docs/*.md` companion, sorted (`docs/` is optional per skill). */
const skillDocsFiles = (): string[] => {
  const files: string[] = [];
  for (const dir of readdirSync(SKILLS_DIR, { withFileTypes: true })) {
    if (dir.isDirectory()) files.push(...docsOf(path.join(SKILLS_DIR, dir.name, "docs")));
  }
  return files.sort();
};

/** Every shipped skill prose file — the SKILL.md roster plus its doc companions. */
const skillProseFiles = (): string[] => [...skillFiles(), ...skillDocsFiles()].sort();

/** The invariant row the ruling landing instruction sits at, per skill. The row id is
 *  fixed where the instruction became a contract; it is the table's tail there, so only a
 *  renumbering of that table can lose it. */
const RULING_LANDING_ROWS: Record<string, string> = {
  "cdd-dev": "I6",
  "cdd-plan": "I5",
  "cdd-spec-writer": "I4",
};

/** The `| I<n> | body |` rows of a document, keyed by row id (the invariant table shape). */
const invariantRowsOf = (text: string): Map<string, string> => {
  const rows = new Map<string, string>();
  for (const match of text.matchAll(/^\|\s*(I\d+)\s*\|(.+)\|\s*$/gm)) {
    rows.set(match[1]!, match[2]!.trim());
  }
  return rows;
};

test("⑯ the ruling landing instruction is ONE sentence across the three orchestrators", () => {
  const bodies = new Map<string, string>();
  for (const [skill, row] of Object.entries(RULING_LANDING_ROWS)) {
    const rows = invariantRowsOf(readFileSync(path.join(SKILLS_DIR, skill, "SKILL.md"), "utf8"));
    const body = rows.get(row);
    expect(
      body,
      `${skill}/SKILL.md carries no ${row} invariant row — the ruling landing instruction is missing`,
    ).toBeTruthy();
    bodies.set(skill, body!);
  }
  const [leadSkill, leadBody] = [...bodies.entries()][0]!;
  for (const [skill, body] of bodies) {
    expect(
      body,
      `${skill}/SKILL.md's ${RULING_LANDING_ROWS[skill]} sentence drifted from ${leadSkill}/SKILL.md's — one landing path, one sentence`,
    ).toBe(leadBody);
  }
});

test("⑰ shipped skill prose carries zero sidecar file-name literal", () => {
  // The instruction says WHERE the ruling goes by naming the path the engine prints in
  // `next:` — a file-name literal here would restore the derivation the engine retired. Both
  // spellings are covered: the tree's own `.rulings.md` and the retired `.rulings.json` a
  // stale sentence would copy back in.
  for (const file of skillProseFiles()) {
    const text = readFileSync(file, "utf8");
    expect(
      /\.rulings\.(?:md|json)/.test(text),
      `${path.relative(SKILLS_DIR, file)} spells the sidecar artifact file name — the landing instruction points at the printed path, never at a name to derive`,
    ).toBe(false);
  }
});

/** The retired self-review claim, one arm per writer skill. The claim said the
 *  doc-contract gate flags leftover markers; the gate judges shape, not fill (D106), so
 *  the obligation stays and the claim goes. Each skill is its own object, so restoring
 *  the sentence in one file reddens that side alone. */
const RETIRED_SELF_REVIEW_CLAIMS: readonly { skill: string; claim: string }[] = [
  { skill: "cdd-plan", claim: "cheap hygiene the doc-contract gate would otherwise flag" },
  { skill: "cdd-spec-writer", claim: "cheap hygiene the doc-contract gate would otherwise flag" },
];

test.each(RETIRED_SELF_REVIEW_CLAIMS)(
  "⑱ $skill's self-review carries no retired doc-contract flagging claim",
  ({ skill, claim }) => {
    const text = readFileSync(path.join(SKILLS_DIR, skill, "SKILL.md"), "utf8");
    expect(
      text.includes(claim),
      `${skill}/SKILL.md still claims the doc-contract gate flags leftover markers — the zero-\`:::fill\` obligation stays, the claim goes (D106)`,
    ).toBe(false);
  },
);

test("⑮ the SKILL prose carries zero hard-coded absolute root prefix", () => {
  // The path literals are repoRoot-relative user-facing conventions (spec §2.13);
  // a SKILL must never name an absolute root (`/Users/...`) — the ONE shape is
  // relative. This pins the shipped prose to the relative convention.
  for (const file of skillFiles()) {
    const text = readFileSync(file, "utf8");
    expect(
      /(?:^|[\s`(])\/(?:Users|home|private|tmp|var)\//.test(text),
      `${path.relative(SKILLS_DIR, file)} carries an absolute root prefix — the ONE path shape is repoRoot-relative`,
    ).toBe(false);
  }
});

/** The body of one `## <heading>` section, up to the next `## ` heading — empty when the
 *  heading is absent, so a renamed section reddens the arm instead of throwing. */
const sectionOf = (text: string, heading: string): string => {
  const marker = `\n## ${heading}\n`;
  const start = text.indexOf(marker);
  if (start < 0) return "";
  const body = text.slice(start + marker.length);
  const next = body.indexOf("\n## ");
  return next < 0 ? body : body.slice(0, next);
};

/** The body of one `### `<node>`` node definition, up to the next `### ` heading. */
const nodeSectionOf = (section: string, node: string): string => {
  const marker = `\n### \`${node}\``;
  const start = section.indexOf(marker);
  if (start < 0) return "";
  const body = section.slice(start + 1);
  const next = body.indexOf("\n### ");
  return next < 0 ? body : body.slice(0, next);
};

/** The anchor sentence the retired roster arm read `cdd-dev`'s enumeration from — the sentence
 *  that turned the refusal channel into a copy of the engine's row set. Zero-hit in
 *  `## Disciplines`: the channel is the engine's to print. */
const ROSTER_ANCHOR = "the gate rows under `CDD_BLOCKED_GATES`";

/** The `### ` discipline blocks of a section body, in order — the regions a roster is judged
 *  in. The text before the first block is none of them: a discipline's rule sits in its block. */
const disciplineBlocksOf = (section: string): string[] => section.split(/^### /m).slice(1);

/** The gate row names a block carries, read off the declared set. A row name is a standalone
 *  token — an ordinary English word that merely contains one (`artifacts`, `carriers`) is not
 *  one of them — so the connector a roster uses never matters, and neither does its wrapping. */
const rowsNamedIn = (block: string): string[] => {
  const tokens = new Set(block.split(/[^A-Za-z0-9-]+/));
  return CDD_BLOCKED_GATES.filter((row) => tokens.has(row));
};

test("⑲ cdd-dev's Disciplines carry no roster of the CDD_BLOCKED channel's rows", () => {
  // The engine owns the set (`CDD_BLOCKED_GATES` derives from the gate's closed row
  // vocabulary), so the instruction names the channel and never its members. Two different
  // row names in one `### ` discipline block are a roster, whatever joins them; one alone is
  // a word the rule itself uses, so it is not judged.
  const text = readFileSync(path.join(SKILLS_DIR, "cdd-dev", "SKILL.md"), "utf8");
  const disciplines = sectionOf(text, "Disciplines");
  expect(
    disciplines.length,
    "cdd-dev/SKILL.md carries no `## Disciplines` section — the zero-hit reading has no window, so the arm reddens on its own name instead of passing over nothing",
  ).toBeGreaterThan(0);
  expect(
    disciplines.includes(ROSTER_ANCHOR),
    "cdd-dev/SKILL.md names the CDD_BLOCKED channel's rows as a list again — the engine prints them, so the instruction points at the channel and never spells the roster",
  ).toBe(false);
  for (const block of disciplineBlocksOf(disciplines)) {
    const named = rowsNamedIn(block);
    expect(
      named.length,
      `cdd-dev/SKILL.md's \`${block.split("\n")[0]}\` discipline names ${named.join(" · ")} — two different gate row names in one block are a roster, whatever joins them`,
    ).toBeLessThan(2);
  }
});

/** The one token a site yields. Each site reads its own window, so a site that stops
 *  yielding names itself instead of blaming a neighbour. */
const tokenAt = (window: string, pattern: RegExp, site: string): string => {
  const match = window.match(pattern);
  expect(match, `${site} yielded no token — the site's window no longer carries it`).toBeTruthy();
  return match?.[1] ?? "";
};

/** The `## Failure Modes` row whose `behavior` cell carries a backticked token — the row a
 *  refusal's behavior and recovery action live in. `null` when no row carries the token, so a
 *  blocked token the table never explains reddens on its own name. */
const failureRowOf = (
  text: string,
  token: string,
): { failure: string; behavior: string; reason: string } | null => {
  for (const match of sectionOf(text, "Failure Modes").matchAll(
    /^\|([^|\n]+)\|([^|\n]+)\|([^|\n]+)\|\s*$/gm,
  )) {
    const row = {
      failure: match[1]!.trim(),
      behavior: match[2]!.trim(),
      reason: match[3]!.trim(),
    };
    if (row.behavior.includes(`\`${token}\``)) return row;
  }
  return null;
};

/** `I1`'s product sentence — this flow's boundary stated as the artefact it hands over. */
const PRODUCT_SENTENCE = /this flow's only artefact is a verdict/;

/** `I1`'s pointer to the single place the write boundary is stated — the `Write boundary`
 *  discipline of the `## Disciplines` section. The row adds nothing to the boundary, so the
 *  pointer is the whole of what it carries; with the pointer gone the invariant names a rule no
 *  reader can find. */
const I1_WRITE_BOUNDARY_POINTER =
  "the write boundary is the one stated in the `Write boundary` discipline under `## Disciplines`";

/** The pointer the row carried before the boundary moved into that discipline. It is read as its
 *  own zero arm: asserting only that the new pointer is present would let both sentences stand,
 *  and the older one is the reading the move made false. */
const RETIRED_I1_WRITE_BOUNDARY_POINTER = "the write boundary is the one stated before the digraph";

/** The boundary sentence's own characteristic fragments, read one at a time: whose subject the
 *  boundary has (the agent, not the flow), where a destructive item in a request lands (never a
 *  step this session performs), and the three writes the boundary admits (nothing writes the
 *  tree outside the writer flow). */
const WRITE_BOUNDARY_FRAGMENTS: readonly string[] = [
  "the agent itself writes no file outside",
  "never as a step this session performs",
  "nothing writes the tree outside the writer flow",
];

/** The half-sentence the boundary row used to end on — a request that needs the tree changed is
 *  not this flow's — retired with the boundary's move into the `Write boundary` discipline: the
 *  row points at the boundary now, and that half-sentence was the reading that left the agent
 *  free outside it. */
const RETIRED_BOUNDARY_HALF_SENTENCE = "is not this flow's";

/** The verdict-line format the `Position discipline` discipline states — the shape a node's
 *  report takes, so a node that reported nothing is visible from the output instead of inferred
 *  by the reader. */
const VERDICT_LINE_FORMAT = "[node] verdict:";

/** The grilling node's irreplaceability sentence — an imported grilling is not a one-shot
 *  questionnaire, and a questionnaire's answer is an input to it, never its conclusion. */
const GRILLING_IRREPLACEABLE = "a one-shot questionnaire never stands in for it";

/** The retired request-kind tokens: the flow's input is a requirement, so the axis that sorted
 *  requests into design and not-design is gone — read one at a time, so a single token written
 *  back reddens on its own name. */
const RETIRED_REQUEST_KIND_TOKENS: readonly string[] = [
  "not-a-design-request",
  "request kind",
  "execution-only",
];

/** The `Position discipline` discipline's sentence — where a node that reported nothing leaves
 *  the flow. It lives in the `## Disciplines` section, the one place this flow states the rules
 *  that bind more than one node. */
const POSITION_DISCIPLINE_SENTENCE =
  /the flow's position is the last node whose verdict was reported/;

/** The four borrowed loop sentences retired from the preamble's `Round rhythm` cluster, each
 *  read as its own characteristic fragment: the design flow dispatches no round and enters no
 *  review, so every one of them described a window this flow's own session never enters. */
const RETIRED_LOOP_TOKENS: readonly string[] = [
  "one review pass per dispatch",
  "a fix round re-enters the review while the route is not done",
  "clean before entering review",
  "writes no tree during dispatch",
];

/** The retired `Do` opening phrase: ownership became one branch of a routing-mode gate, so the
 *  phrase that named it as the gate's whole question is gone with it. */
const RETIRED_OWNERSHIP_PHRASE = "Judge OWNERSHIP";

/** Every node definition a digraph carries, keyed by node id: the text between the node's
 *  delimiters, with that delimiter pair stripped once. A definition may open a line or sit
 *  inline on the edge that introduces the node (`M -->|…| G[run-grilling-session]`), so both
 *  forms are read here. A terminal's own text lives in its definition, never in its id:
 *  `Z2((BLOCKED: grilling plugin missing))` yields `(BLOCKED: grilling plugin missing)` — the
 *  inner paren stays, so the keyword is still readable as the body's first word. */
const digraphNodeBodies = (digraph: string): Map<string, string> => {
  const bodies = new Map<string, string>();
  for (const match of digraph.matchAll(/(\w+)[[({](.*?)[)\]}](?=[ \t]*(?:$|-->))/gm)) {
    if (!bodies.has(match[1]!)) bodies.set(match[1]!, match[2]!);
  }
  return bodies;
};

/** Whether a node body OPENS with the `BLOCKED` terminal keyword, after the delimiters and
 *  markdown emphasis a definition may wrap it in (`(BLOCKED: …)`, `**BLOCKED** — …`). The
 *  keyword's position is what makes a terminal a refusal: a node that only mentions `BLOCKED`
 *  further along its body is a node whose name says something else. */
const opensWithBlocked = (body: string): boolean => /^[\s([{*_`]*BLOCKED\b/.test(body);

/** One `### ` discipline's body — from its title to the next `### ` title, so a claim read here
 *  is that discipline's own and never a neighbour's. `""` when no such title exists, so a
 *  renamed discipline reddens the arm that reads it instead of throwing. */
const disciplineBodyOf = (text: string, title: string): string => {
  const start = text.indexOf(`\n### ${title}\n`);
  if (start < 0) return "";
  const body = text.slice(start + 1);
  const next = body.search(/\n### |\n## /);
  return next < 0 ? body : body.slice(0, next);
};

test("⑳ cdd-design states its write boundary once in its `Write boundary` discipline, points `I1` at it, retires the request-kind axis, and keeps its ledger failure face at one token", () => {
  const text = readFileSync(path.join(SKILLS_DIR, "cdd-design", "SKILL.md"), "utf8");

  // ② The boundary is stated once, in the `Write boundary` discipline, and the invariant row
  //    points at it. The members, each read at its own post: the product sentence, the `I1`
  //    pointer to the boundary, that pointer's retired form (its own zero arm), the boundary
  //    sentence's characteristic fragments (one arm per fragment), the position-discipline
  //    sentence, the verdict-line format, and the retired half-sentence's absence from `I1`.
  const productBody = invariantRowsOf(text).get("I1");
  expect(
    productBody,
    "cdd-design carries no I1 row — the product sentence has no post to stand on",
  ).toBeTruthy();
  expect(
    PRODUCT_SENTENCE.test(productBody ?? ""),
    "I1 carries no product sentence — the boundary is stated as this flow's own artefact, not as a list of bans",
  ).toBe(true);
  expect(
    productBody?.includes(I1_WRITE_BOUNDARY_POINTER) ?? false,
    "I1 carries no pointer to the write boundary — the row must send the reader to the one place the boundary is stated",
  ).toBe(true);
  expect(
    productBody?.includes(RETIRED_I1_WRITE_BOUNDARY_POINTER) ?? true,
    "I1 still points at the pre-digraph window the boundary left — asserting only that the new pointer is present would let both sentences stand, and the older one is the reading the move made false",
  ).toBe(false);
  expect(
    productBody?.includes(RETIRED_BOUNDARY_HALF_SENTENCE) ?? true,
    "I1 carries the retired half-sentence again — a request that needs the tree changed is not this flow's reads as licence to act outside the flow, which is the reading the pointer replaced",
  ).toBe(false);
  const writeBoundary = disciplineBodyOf(text, "Write boundary");
  expect(
    writeBoundary.length,
    "cdd-design carries no `Write boundary` discipline — the boundary is stated once, in that discipline, and each of its three claims must be readable there",
  ).toBeGreaterThan(0);
  for (const fragment of WRITE_BOUNDARY_FRAGMENTS) {
    expect(
      writeBoundary.includes(fragment),
      `the \`Write boundary\` discipline carries no \`${fragment}\` — each of the boundary's three claims must be readable there`,
    ).toBe(true);
  }
  const positionDiscipline = disciplineBodyOf(text, "Position discipline");
  expect(
    POSITION_DISCIPLINE_SENTENCE.test(positionDiscipline),
    "the `Position discipline` discipline carries no position sentence — a node that reported no verdict is re-entered, and that sentence lives once, in that discipline",
  ).toBe(true);
  expect(
    positionDiscipline.includes(VERDICT_LINE_FORMAT),
    "the `Position discipline` discipline carries no verdict-line format — the position rule needs a readable shape, so a node that reported nothing is visible from the output",
  ).toBe(true);

  // ③ The retirement is total: each retired sentence is absent from the whole file, read one
  //    by one so a single restored sentence reddens on its own name — and so does each token
  //    of the request-kind axis, which the flow no longer sorts its input by.
  for (const token of RETIRED_LOOP_TOKENS) {
    expect(
      text.includes(token),
      `cdd-design/SKILL.md carries \`${token}\` — this flow dispatches no round, so the sentence describes a window its own session never enters`,
    ).toBe(false);
  }
  for (const token of RETIRED_REQUEST_KIND_TOKENS) {
    expect(
      text.includes(token),
      `cdd-design/SKILL.md carries \`${token}\` — every request is a requirement to analyse, so the flow sorts its input by nothing before the analysis begins`,
    ).toBe(false);
  }
  expect(
    text.includes(RETIRED_OWNERSHIP_PHRASE),
    "cdd-design/SKILL.md carries the retired ownership opening phrase — ownership is one branch of the routing-mode gate, never its whole question",
  ).toBe(false);

  // ④ The ledger failure face is ONE token at ONE branch: the branch count is read off
  //    `explore-context`'s `Fail` first, then the token it carries must read byte-identically
  //    in that bullet and in the `Failure Modes` `behavior` column. Counting before matching
  //    is what makes a second blocked branch visible at all — a branch that carries its own
  //    table row satisfies every per-token assertion below, so a first-match reading stays
  //    green on the very shape this group exists to refuse. The blocking row's `behavior` cell
  //    names no `none` at all: that cell states the stop and the recovery action, while `none`
  //    is a verdict of the exit, defined there and never in the row that must not produce it.
  const exploreFail = nodeSectionOf(sectionOf(text, "Node Definitions"), "explore-context").match(
    /- \*\*Fail\*\*:([\s\S]*)/,
  )?.[1];
  expect(exploreFail, "cdd-design carries no `explore-context` `Fail` bullet").toBeTruthy();
  const blockedBranches = (exploreFail ?? "").match(/BLOCKED \(`[^`]+`\)/g) ?? [];
  expect(
    blockedBranches.length,
    `cdd-design's \`explore-context\` \`Fail\` carries ${blockedBranches.length} blocked branches (${blockedBranches.join(" · ") || "none"}) — the ledger failure face is exactly one token at one branch, so a second branch is a second failure mode this flow never declared`,
  ).toBe(1);
  const ledgerToken = tokenAt(
    exploreFail ?? "",
    /BLOCKED \(`([^`]+)`\)/,
    "`explore-context`'s `Fail` branch",
  );
  const ledgerRow = failureRowOf(text, ledgerToken);
  expect(
    ledgerRow,
    `cdd-design's \`Failure Modes\` table carries no row whose behavior cell names \`${ledgerToken}\` — a blocked token the table never explains leaves the operator with no declared recovery action`,
  ).toBeTruthy();
  expect(
    tokenAt(
      ledgerRow?.behavior ?? "",
      /BLOCKED \(`([^`]+)`\)/,
      "the ledger `Failure Modes` behavior column",
    ),
    `cdd-design's ledger failure token drifted: \`explore-context\`'s \`Fail\` reads \`${ledgerToken}\` while the \`Failure Modes\` behavior column reads another name — one token, two posts`,
  ).toBe(ledgerToken);
  expect(
    text.includes("missing request"),
    "cdd-design/SKILL.md names a `missing request` block — the request is always in hand, so that branch had neither a scenario nor a `Failure Modes` row",
  ).toBe(false);
  expect(
    ledgerRow?.behavior?.includes("`none`") ?? true,
    "the ledger blocking row's `behavior` cell names `none` — that cell states the stop and the recovery action; `none` is a verdict of the exit, defined there and never in the row that must not produce it",
  ).toBe(false);

  // ⑤ The gate's shape is a relation between rows, never a reading of the prose: `mode?` opens
  //    exactly two labelled routes, each of which resolves through the digraph's node
  //    definitions to a named node, lands on no blocking terminal, and the writer sentence says
  //    who takes over. Resolving the target is what keeps a re-added blocking edge visible
  //    without judging what any sentence means: a terminal's `BLOCKED` text lives in its
  //    definition, never in its id, so a check over the bare id would only catch an author who
  //    wrote the word into the edge label.
  const digraph = sectionOf(text, "Flow Digraph");
  const nodeBodies = digraphNodeBodies(digraph);
  const modeEdges = [...digraph.matchAll(/^ {2}M -->(.+)$/gm)].map((match) => match[1]!.trim());
  expect(
    modeEdges.length,
    `cdd-design's \`mode?\` carries ${modeEdges.length} out-edges — ownership is one question with two answers, so the gate opens exactly two routes`,
  ).toBe(2);
  const modeTargets = modeEdges.map((edge) => {
    const match = edge.match(/^\|([^|]+)\|\s*(\w+)/);
    expect(
      match,
      `a \`mode?\` out-edge reads \`${edge}\` with no label or no target — an unlabelled decision edge names no route`,
    ).toBeTruthy();
    return { label: (match?.[1] ?? "").trim(), target: match?.[2] ?? "" };
  });
  expect(
    new Set(modeTargets.map(({ target }) => target)).size,
    "both `mode?` out-edges land on the same node — two labelled routes that enter one node are one route with two names",
  ).toBe(2);
  const routeBodies = modeTargets.map(({ label, target }) => {
    const body = nodeBodies.get(target);
    expect(
      body,
      `a \`mode?\` out-edge targets \`${target}\`, which the digraph never defines (\`${label}\`) — an edge whose target carries no definition names no route`,
    ).toBeDefined();
    expect(
      opensWithBlocked(body ?? ""),
      `a \`mode?\` out-edge lands on the terminal \`${body ?? target}\` (\`${label}\` → \`${target}\`) — every request is analysed, so the gate has no route that refuses one`,
    ).toBe(false);
    return body ?? "";
  });
  expect(
    [...routeBodies].sort(),
    "the `mode?` routes do not land on `phase-registered?` and `run-grilling-session` — ownership's two answers are those two nodes, so an edge pointing anywhere else is a route this flow never declared",
  ).toEqual(["phase-registered?", "run-grilling-session"]);
  const routeWords = ["phase-within-program", "new-program"];
  for (const word of routeWords) {
    expect(
      modeTargets.some(({ label }) => label.includes(word)),
      `no \`mode?\` out-edge names \`${word}\` — the two routes are the ownership verdict's two answers, and each edge label carries its own`,
    ).toBe(true);
  }
  const grillingBody = nodeSectionOf(sectionOf(text, "Node Definitions"), "run-grilling-session");
  expect(
    grillingBody.includes(GRILLING_IRREPLACEABLE),
    "`run-grilling-session` carries no irreplaceability sentence — an imported grilling is never stood in for by a one-shot questionnaire",
  ).toBe(true);
  const description = text.match(/^description: (.+)$/m)?.[1] ?? "";
  expect(
    description.includes("hands the request to the parameterized spec-writer"),
    "cdd-design's description does not hand the request to the spec-writer — the writer runs in this session, so the flow hands the request over rather than dispatching a child",
  ).toBe(true);
  expect(
    description.includes("dispatches"),
    "cdd-design's description dispatches the spec-writer — the writer runs in this session, in the same agent, so a dispatch would name a child that never exists",
  ).toBe(false);
});
