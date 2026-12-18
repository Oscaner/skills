// packages/cdd-engine/src/docs/identity/skill-anatomy.ts
// The `SKILL.md` anatomy contract: what a node-anchored skill document must look like,
// declared once, as data.
//
// The contract covers the section-heading allowlist (a STRICT registry), the
// `## Flow Digraph` mermaid section, the `### `node`` node-definition grammar, the
// per-node four-element contract, the `## Invariants` / `## Failure Modes` tables, the
// BLOCKED terminal convention, the growth boundary (with its registered-crossing
// rationale), the consumer-surface purity rule, the author-entry bootstrap literals, the
// real-YAML front-matter rule and the pinned condition-word set.
//
// The kairos guard and the repository's scripts consume THIS export — a heading, a
// pattern or a limit is never restated at the guard, and the anatomy is never re-declared
// beside it. One constant, one home: the flip of the dispatch face points its import here,
// which is why the value has to exist in the new tree as data rather than as prose.
//
// What this contract does NOT carry: a discipline's question. A heading table, a pattern and
// a limit are structure; the sentence an authoring flow answers is instruction prose, and it
// lives where the flow reads it — the review procedure's own id block.
//
// Module-level exports are the type declarations and the declared constant — zero
// behaviour-carrying bare functions.

/** The section-registry keys — the strict `## ` allowlist (public + conditional)
 *  plus the heading grammar: the node-name `### ` kind and the `# ` title kind. */
export interface AnatomySectionRegistry {
  public: readonly string[];
  conditional: readonly string[];
  sections: Readonly<Record<string, AnatomySectionRow>>;
  headingKinds: { nodeName: { pattern: string }; title: { pattern: string } };
}

/** One section registry row — the canonical heading (+ the conditional carriers). */
export interface AnatomySectionRow {
  heading: string;
  requiredCarriers?: readonly string[];
}

/** The `## Flow Digraph` content rule — mermaid-only, zero trailing prose. */
export interface AnatomyDigraph {
  sectionHeading: string;
  mermaidOnly: boolean;
  mermaidFence: string;
  nodeTypes: Readonly<Record<string, { pattern: string }>>;
  terminalStates: Readonly<Record<string, string>>;
  /** The unified-skeleton hub name — the shared NEXT-LOOP hub the loop-family
   *  shapes assert (every loop-family skill is a pipeline scope: the hub carries
   *  the two-edge shape and no handoff-* terminal — the closure routes through the
   *  engine's next face, the dissolved handoff, D33). */
  loopHubNode: {
    name: string;
  };
  /** The loop-condition phrases the loop-family NEXT-LOOP hub's out-edges may
   *  carry (the `until next is terminal` self-loop · the `no next` failure face).
   *  This slot IS the authoritative home for the family (P9 branch-review-1 F9):
   *  the phrases are the SKILL-digraph EDGE-LABEL vocabulary — a consumer-surface
   *  prose face the runtime `next:` never emits — so the value is DECLARED here and
   *  nothing derives it: no engine runtime constant carries these phrases, and no
   *  gate pins this slot to the word table. A moved phrase set is edited here. */
  nextLoopConditions: readonly string[];
  /** The skeleton v3 subgraph grammar — a `subgraph ID[Label] … end` block declares ONE
   *  compound node whose id is the subgraph id and whose label is the bracketed Label;
   *  nodes declared inside the block are its inner nodes (the same operator / decision /
   *  terminal shapes), and edges may cross the boundary in either direction or target the
   *  compound id from outside. A node's subgraph ownership is its declaration position
   *  inside the block — an edge written outside the block never changes that ownership. */
  subgraph: {
    /** The block-opener keyword. */
    keyword: string;
    /** The block-closer keyword. */
    endKeyword: string;
    /** The compound-node header shape: opener keyword + id + bracketed label. */
    headerPattern: string;
    /** Whether inner nodes are declared in the block and belong to the compound node. */
    innerNodes: boolean;
    /** Whether edges may cross the boundary (outer↔inner) or enter/leave via the compound id. */
    crossBoundaryEdges: boolean;
    /** The section key whose unique mermaid block alone may carry a subgraph block. */
    scope: string;
  };
}

/** The per-node four-element contract — the `### `node`` definitions' bullet fields. */
export interface AnatomyNodeElements {
  [field: string]: { pattern: string };
}

/** The per-discipline four-field contract — the `### ` discipline titles' bullet fields,
 *  keyed by the display name each label prints. */
export interface AnatomyDisciplineElements {
  [field: string]: { pattern: string };
}

/** The discipline family table — the discipline title (the `### ` text, verbatim) as the key,
 *  the family it belongs to as the value. Titles therefore enter the family equation
 *  implicitly: one family, one title. Rows grow with each migration; a skill never fills a
 *  row itself. */
export interface AnatomyDisciplineFamilies {
  [title: string]: string;
}

/** The discipline CARRIERS — the family slug as the key, the skills that must carry that family
 *  as the value. The declaration face leads and the shipped prose follows: a family whose
 *  carrier set names a skill is a family that skill's document owes, and the arm reads this
 *  table rather than a list written beside it. An empty value declares a family no skill
 *  carries yet — the state a migration opens in. */
export interface AnatomyDisciplineCarriers {
  [family: string]: readonly string[];
}

/** The `Authority` members a discipline may name — the one class plus the three typed
 *  literals. `words` declares the CLASS (a label the engine renders to the reader), never a
 *  member set: the set is derived from the declaration faces that print labels, so a label
 *  the engine starts rendering joins the class without an edit here. */
export interface AnatomyAuthorityMembers {
  words: { kind: string };
  typed: readonly string[];
}

/** The node-definition grammar — the `### `node`` heading kind + the extension rule. */
export interface AnatomyNodeDefinitions {
  sectionHeading: string;
  headingKind: { pattern: string };
  extensionRule: string;
}

/** The growth boundary — limits + the registered-crossings rationale registry. */
export interface AnatomyGrowthBoundary {
  nodeLimit: number;
  edgeLimit: number;
  registry: { crossings: Record<string, unknown> };
}

/** The consumer-surface purity rule — the forbidden narrative-heading regression pins. */
export interface AnatomyConsumerPurity {
  forbiddenNarrativeHeads: readonly string[];
  zeroTraceRule: string;
}

/** The frontmatter-validity rule (spec §4 · D42) — every shipped SKILL.md's YAML
 *  frontmatter block must parse under a REAL YAML parser. A bare ASCII `: ` inside
 *  an unquoted scalar (e.g. `the engine's next: line`) makes the block unparseable,
 *  and the harness then silently drops the skill — an ungated declaration. */
export interface AnatomyFrontmatter {
  /** The frontmatter fence delimiter (the block between two `---` lines). */
  fence: string;
  /** The rule wording the check quotes when a frontmatter block fails to parse. */
  rule: string;
}

/** The author-entry bootstrap surface (§10 · the D29-regression pin) — the flow's
 *  content-authoring entry nodes and the skeleton bootstrap literal each one's Do
 *  must carry. D29's stripping rule keys on the ENTRY ROLE, not the surface shape:
 *  a node that authors a document (`author-spec` / `author-plan`) emits its target's
 *  `schema get … --output skeleton` bootstrap command (D29's own "entry-node bootstrap
 *  exception"), while the internal structure mirror (slot names / `:::fill`
 *  restatements) stays stripped. This fact pins the entry literals so a future
 *  shape-keyed strip cannot silently remove them again. */
export interface AnatomyAuthorBootstrap {
  /** The author-entry nodes — one (skill, node) pair per content-authoring entry. */
  entries: readonly { skill: string; node: string }[];
  /** The skeleton bootstrap command pattern each entry node's block must satisfy
   *  (the `schema get <type> --output skeleton <target>` render literal). */
  skeletonCommandPattern: string;
}

/** One roster row — a shipped kairos skill, named by its directory. */
export interface SkillRosterRow {
  /** The skill's role in the workflow normalization (§4.1). */
  role: "orchestrator" | "spec-writer" | "executor" | "utility";
  /** The flow family — the digraph-shape family the guard asserts:
   *  `loop` = the five-chain unified skeleton (NEXT-LOOP hub + self-loop + terminals);
   *  `close` = ends at the finish gate + terminal (no self-loop);
   *  `onepass` = one-pass · no self-loop (a one-shot toolchain or a forked-routing
   *  flow — covers both the linear cdd-docs-review procedure and the forked cdd-design
   *  routing; no self-loop either way). */
  family: "loop" | "close" | "onepass";
}

/** The full skill-anatomy contract — the typed structure facts the guard consumes. */
export interface SkillAnatomyContract {
  sectionRegistry: AnatomySectionRegistry;
  /** The discipline stage — one switch, two states, and the shipped value is `closed`. `closed`:
   *  `## Disciplines` is required (it may be empty) and the preamble region is judged empty.
   *  `seeded`: the discipline arms judge only the skills carrying `## Disciplines`, the preamble
   *  region is not judged, and the public-section presence judgment does not require the
   *  section. The declared type is the union, never the literal `as const` would collect — a
   *  probe reaches the `seeded` half by overriding this one key on an in-memory variant of the
   *  shipped constant. */
  disciplineStage: "seeded" | "closed";
  /** The section key the discipline stage gates — a key of `sectionRegistry.sections`. Declared
   *  here so every judgment that needs the discipline section reads the key off this one home
   *  instead of restating the literal; a rename moves it once, in the declaration face. */
  disciplineSection: string;
  digraph: AnatomyDigraph;
  nodeDefinitions: AnatomyNodeDefinitions;
  nodeElements: AnatomyNodeElements;
  disciplineElements: AnatomyDisciplineElements;
  disciplineFamilies: AnatomyDisciplineFamilies;
  disciplineCarriers: AnatomyDisciplineCarriers;
  authorityMembers: AnatomyAuthorityMembers;
  blockedTerminal: { stateToken: string; requires: readonly string[] };
  growthBoundary: AnatomyGrowthBoundary;
  consumerPurity: AnatomyConsumerPurity;
  authorBootstrap: AnatomyAuthorBootstrap;
  /** The frontmatter-validity rule (spec §4 · D42) — the real-YAML-parse gate. */
  frontmatter: AnatomyFrontmatter;
  skills: { registry: Readonly<Record<string, SkillRosterRow>> };
  wording: Readonly<Record<string, string>>;
  /** The engine-lexicon pinned condition words (the v1.20 word-table pin) — the phrase set the
   *  digraph's loop/closure decision edges may carry (the NEXT-LOOP phrases + the
   *  decision status words + the Route-kind words). The static digraph truth and the
   *  runtime `next:` instance share this one list — the guard asserts every NEXT-LOOP
   *  out-edge label ∈ this set, and the wording test pins the set's derivation from
   *  the engine word table/Route lexicon (mechanical anti-drift, never a re-type). */
  edgeConditionWords: readonly string[];
}

/** The section-heading registry — the strict `## `/`### ` allowlist (public +
 *  conditional sections + the heading grammar: the node-name `### ` kind and the `# `
 *  title kind). */
const SECTION_REGISTRY = {
  public: ["flowDigraph", "nodeDefinitions", "invariants", "failureModes", "disciplines"],
  conditional: [],
  sections: {
    flowDigraph: { heading: "## Flow Digraph" },
    nodeDefinitions: { heading: "## Node Definitions" },
    invariants: { heading: "## Invariants" },
    failureModes: { heading: "## Failure Modes" },
    // The one discipline section (§1.1) — a public section, and the only key the discipline
    // stage gates: at the shipped `closed` stage the section is required, and `seeded` — a state
    // only an in-memory variant reaches — is the half that does not require it.
    disciplines: { heading: "## Disciplines" },
  },
  headingKinds: {
    // The backticked node-name `### ` heading the `## Node Definitions` section carries.
    nodeName: { pattern: "^### `[^`]+`$" },
    // The `# ` document title: one line after the front-matter, the only non-empty text
    // before the first `## `. The pattern judges content only — it never counts.
    title: { pattern: "^# .+$" },
  },
} as const;

/** The skill roster — exactly these members ship, and a directory scan may carry zero more
 *  and zero missing; the family facts drive the digraph-shape assertions (consistency over
 *  the five chains). */
const SKILL_ROSTER: Readonly<Record<string, SkillRosterRow>> = {
  "cdd-design": { role: "orchestrator", family: "onepass" },
  "cdd-spec-writer": { role: "spec-writer", family: "loop" },
  "cdd-plan": { role: "orchestrator", family: "loop" },
  "cdd-dev": { role: "executor", family: "loop" },
  "cdd-close": { role: "orchestrator", family: "close" },
  "cdd-docs-review": { role: "utility", family: "onepass" },
  "cdd-docs-fix": { role: "utility", family: "onepass" },
  "cdd-prune": { role: "utility", family: "onepass" },
};

/** The skill-anatomy contract — one typed constant: the structure facts + the
 *  diagnostic wording the checks quote (single source, never a guard literal). */
export const SKILL_ANATOMY = {
  sectionRegistry: SECTION_REGISTRY,
  // The discipline stage (§1.2) — a top-level key, the peer of `sectionRegistry` (a section
  // row carries heading + requiredCarriers only). One switch, two states: `closed` requires
  // the section and judges the preamble region empty, `seeded` judges the four discipline arms
  // on the skills carrying `## Disciplines` and requires no such section. The shipped value is
  // `closed`; `seeded` stays declarable because it is the stage a probe reaches by override,
  // never a state the tree is in.
  disciplineStage: "closed",
  // The one section the discipline stage gates — the section where a skill's cross-node rules
  // live, named as the `sectionRegistry.sections` key it registers. One home: the probe's three
  // reads (the stage-aware presence judgment, the `### ` kind skip, the discipline block read)
  // resolve this key rather than carrying a copy of the literal.
  disciplineSection: "disciplines",
  digraph: {
    sectionHeading: "## Flow Digraph",
    mermaidOnly: true,
    mermaidFence: "```mermaid",
    nodeTypes: {
      operator: { pattern: "^\\w+\\[.*\\]$" },
      decision: { pattern: "^\\w+\\{.*\\}$" },
      terminal: { pattern: "^\\w+\\(\\(.*\\)\\)$" },
    },
    terminalStates: { blocked: "BLOCKED", approved: "APPROVED" },
    // The five-chain unified skeleton — one shared hub across the loop family; the
    // hub carries the two-edge pipeline shape (the closure routes through the engine's
    // next face, D33 — no closure exit, no handoff-* terminal). The close/onepass
    // families are the explicit no-self-loop exceptions.
    loopHubNode: { name: "NEXT-LOOP" },
    // The v1.20 restored loop conditions — the pinned word face of the NEXT-LOOP hub's
    // two out-edges (the digraph's static branch truth, one table with the runtime
    // `next:` instance: `until next is terminal` self-loop · the `no next` failure
    // face. Each label must be one of these — the guard asserts it).
    nextLoopConditions: ["until next is terminal", "no next"],
    // Skeleton v3 — the subgraph block shape: `subgraph ID[Label] … end`. The subgraph id is a
    // compound node (with its own `###` definition and four elements); nodes declared inside
    // the block are its inner nodes (the same operator / decision / terminal shapes); edges may
    // cross the boundary in either direction or target the compound id. Ownership follows the
    // declaration position inside the block, never an edge outside it. A subgraph is legal only
    // inside the one mermaid block of `## Flow Digraph`.
    subgraph: {
      keyword: "subgraph",
      endKeyword: "end",
      headerPattern: "^\\s*subgraph\\s+(\\w+)\\[([^\\]]+)\\]\\s*$",
      innerNodes: true,
      crossBoundaryEdges: true,
      scope: "flowDigraph",
    },
  },
  nodeDefinitions: {
    sectionHeading: "## Node Definitions",
    headingKind: { pattern: "^### `[^`]+`$" },
    extensionRule: "prose sections map one-to-one to graph nodes",
  },
  nodeElements: {
    do: { pattern: "^- \\*\\*Do\\*\\*:" },
    read: { pattern: "^- \\*\\*Read\\*\\*:" },
    exit: { pattern: "^- \\*\\*Exit\\*\\*:" },
    fail: { pattern: "^- \\*\\*Fail\\*\\*:" },
  },
  // The per-discipline four-field contract (§1.1) — the `### ` discipline titles' bullet
  // fields. The KEYS are the display names the labels print (`**Authority**`, not
  // `**authority:**`), so a label needs no hand-written key → display-name map; the key
  // prints into the bold label verbatim. A field's value is the bytes after its label
  // prefix, trimmed — one read, shared by the presence judgment and the family equation.
  disciplineElements: {
    "Applies to": { pattern: "^- \\*\\*Applies to\\*\\*:" },
    Rule: { pattern: "^- \\*\\*Rule\\*\\*:" },
    Reason: { pattern: "^- \\*\\*Reason\\*\\*:" },
    Authority: { pattern: "^- \\*\\*Authority\\*\\*:" },
  },
  // The discipline family table (§1.4) — the discipline title (the `### ` text, verbatim)
  // as the key, the family as the value. Titles therefore enter the family equation
  // implicitly: one family, one title. Rows grow with each migration and are never filled
  // by a skill itself; this table is the declared set, and its rows are the whole of it.
  disciplineFamilies: {
    "Invocation discipline": "invocation-discipline",
    "Dispatch boundary": "dispatch-boundary",
    "Failure face": "failure-face",
    "Finish is the terminal gate": "finish-gate",
    "The division with the dispatch band": "band-division",
    // The five families the orchestration migration opens (§2.1) — one title text, one family.
    // A title joins the table before any skill carries it: arm (a) asks for the row, so the
    // declaration face leads and the shipped prose follows.
    "Round rhythm": "round-rhythm",
    "Approval gate": "approval-gate",
    "Write authority": "write-authority",
    "Round logs": "round-logs",
    "Output contract": "output-contract",
    // The six families the closing migration opens (§5) — the last two skills' own titles. A
    // title joins the table before any skill carries it, exactly as the five above did.
    "Position discipline": "position-discipline",
    "Write boundary": "write-boundary",
    "Dispatch round": "dispatch-round",
    "Author-side self-check": "author-side-self-check",
    "Named by type, branched by type": "named-by-type",
    "The document face's calibration": "calibration",
    // The frozen-block family — the block a closed wave has frozen and what a round may do
    // with it. Declared here first: the two carriers' prose follows in the same change.
    "Frozen block": "frozen-block",
    // The five shared rule-table families — cross-skill rules that used to be copied into
    // each skill's invariant and failure-mode tables. One title text, one family.
    "Review convergence": "review-convergence",
    "Mid-flight backfill": "mid-flight-backfill",
    "Ruling landing": "ruling-landing",
    "Document commit discipline": "document-commit-discipline",
    "Round failure handling": "round-failure-handling",
    "Prune authorization": "prune-authorization",
  },
  // The carrier sets — which skills owe which family. A family named here is one its carriers'
  // documents must carry: the arm reads this table, so retiring a carrier is an edit here and
  // never a word the shipped prose loses silently.
  disciplineCarriers: {
    "frozen-block": ["cdd-plan", "cdd-dev"],
    "review-convergence": ["cdd-design", "cdd-dev", "cdd-plan", "cdd-spec-writer"],
    "mid-flight-backfill": ["cdd-design", "cdd-dev", "cdd-plan", "cdd-spec-writer"],
    "ruling-landing": ["cdd-dev", "cdd-plan", "cdd-spec-writer"],
    "document-commit-discipline": ["cdd-design", "cdd-plan", "cdd-spec-writer"],
    "round-failure-handling": ["cdd-design", "cdd-dev", "cdd-plan", "cdd-spec-writer"],
    "prune-authorization": ["cdd-prune"],
  },
  // The `Authority` members (§1.4) — the one class the discipline may name plus the three
  // typed literals. `words` declares the CLASS (a label the engine renders to the reader):
  // the member set is derived from the declaration faces that print labels, so it is never
  // hand-listed here, and a label the engine starts rendering joins the class unedited.
  authorityMembers: {
    words: { kind: "rendered-label" },
    typed: ["failure-modes:self", "human-gate", "procedure:self"],
  },
  blockedTerminal: {
    stateToken: "BLOCKED",
    requires: ["blocking reason", "recovery action", "no silent fallback"],
  },
  growthBoundary: {
    nodeLimit: 15,
    edgeLimit: 17,
    // The registered-growth rationale registry — a digraph crossing the boundary is
    // admitted here (never narrated inside the consumer SKILL.md). No crossing is
    // registered: every live digraph stays inside the node/edge limits.
    registry: {
      crossings: {} as Record<string, string>,
    },
  },
  consumerPurity: {
    forbiddenNarrativeHeads: ["## Flow size note", "## Full Flow Refactor Rationale"],
    zeroTraceRule: "zero trace in the consumer skill",
  },
  // The author-entry bootstrap surface (§10 · the D29-regression pin) — the
  // content-authoring entry nodes' skeleton bootstrap literals. D29 strips the
  // INTERNAL structure mirror (slot names / `:::fill` restatements), never the
  // entry node's bootstrap command (its own exception); this pins the literals so
  // a shape-keyed strip cannot silently remove them again.
  authorBootstrap: {
    entries: [
      { skill: "cdd-spec-writer", node: "author-spec" },
      { skill: "cdd-plan", node: "author-plan" },
    ],
    skeletonCommandPattern: "schema get \\S+ --output skeleton",
  },
  // The frontmatter-validity rule (spec §4 · D42) — every shipped SKILL.md's YAML
  // frontmatter block must parse under a REAL parser; a bare `: ` in an unquoted
  // scalar breaks the block and the harness silently drops the skill.
  frontmatter: {
    fence: "---",
    rule: "every SKILL.md frontmatter block must parse under a real YAML parser — an unquoted `: ` in a scalar makes the block unparseable and the harness silently drops the skill (D42)",
  },
  skills: { registry: SKILL_ROSTER },
  // The check-facing diagnostic wording — the prose the anatomy assertions quote
  // when a structure rule fires (the contract's self-describing face).
  wording: {
    registryRule:
      "the section-heading registry is a STRICT allowlist — a registry-external heading is a BLOCK because an undefined section is uncertainty on the consumer's real entry surface",
    headingKindRule:
      "every `### ` heading inside the `## Node Definitions` section is a backticked node-name heading (a node-definitions entry) — any other `### ` form there is registry-external → BLOCK; outside that section a `### ` heading is a discipline title, judged by the discipline family closure, and every other `### ` form is registry-external → BLOCK",
    digraphContentRule:
      "the Flow Digraph section carries EXACTLY ONE mermaid block and ZERO trailing prose — a flow intro line below the mermaid is redundant narration, forbidden on the consumer surface",
    nodeElementRule:
      "the per-node four-element contract — every node definition's prose carries Do / Read / Exit / Fail; a node missing any of the four elements is structurally incomplete",
    nodeDefinitionRule:
      "every digraph operator node has a definition heading and every definition heading names a digraph operator node (bidirectional completeness) — orphans and dangling nodes fail",
    growthRule:
      "crossing the growth boundary requires a rationale registered in this contract's growth registry — NEVER inside the consumer-shipped SKILL.md (consumer-surface purity)",
    purityRule:
      "SKILL.md is an instruction document — growth/refactor narrative headings are forbidden in ANY form; the rationale surface lives here, the consumer skill carries zero trace",
    closedSetRule:
      "the kairos skills are a CLOSED set registered in this contract's roster — the directory scan must carry exactly these members: an extra member is a new skill entering without registration, a missing member is a retired skill leaving without a plan entry",
    loopShapeRule:
      "the five-chain unified skeleton — every loop-family skill digraph carries the shared NEXT-LOOP hub; in skeleton v3 the hub is a COMPOUND subgraph node (`subgraph L[NEXT-LOOP] … end`) with inner dispatch-round nodes, and keeps TWO out-edges on the compound node itself (the `until next is terminal` self-loop · the `no next` BLOCKED face) and NO handoff-* terminal — its closure routes through the engine's next face (the dissolved handoff, D33); inner nodes are declared inside the block and belong to that compound node, cross-boundary edges are allowed, and an edge outside the block never changes ownership (digraph↔Node Definitions↔text-reference consistency, shared node names must never drift)",
    enderShapeRule:
      "the explicit no-self-loop exceptions — cdd-close ends at the finish semantic gate + terminal, cdd-docs-review is a one-shot review procedure, cdd-design is a forked-routing one-pass flow; a NEXT-LOOP self-loop in any of them is a shape violation",
    edgeConditionRule:
      "decision edges carry explicit condition labels — the NEXT-LOOP compound hub's two pinned out-edges ARE the loop conditions (`until next is terminal` → self-loop · `no next` → BLOCKED) and every edge out of a decision node is condition-labeled; the allowlist governs the compound hub's pinned out-edges and the inner subgraph edges (`review` · `fix` · `next-wave` · `backfill?`), while `tracked` / `untracked` and other skills' local labels sit outside it; an unlabeled decision edge, a bare NEXT-LOOP self-loop, a compound hub out-edge count/condition that deviates from the pinned shape, or a governed inner edge label outside the allowlist is a shape violation (the edge-zero-state-label rule retired v1.20)",
    routeFactRule:
      "the `next:` face renders through the word table's template rows — a pipeline `ref` renders the `route to {ref} skill` instruction phrase, a `literal` a cdd command string, a `done` the bare terminal word; a full cdd command string never follows the next: token on a line; BLOCKED/TIMEOUT carry no next line and are not consumed as next steps",
  },
  // The condition words a digraph decision edge may carry — the NEXT-LOOP phrases plus
  // the closure status words plus the `next:` route words. An allowlist DECLARED here:
  // nothing derives it and no gate pins it to the word table or the route lexicon, so a
  // changed engine word does NOT move this set — it is edited here, in the same change,
  // as the second half of that word move.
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
} as const satisfies SkillAnatomyContract;
