// packages/cdd-engine/src/env/process/host.ts
// The harness contract: how one dispatch host is spelled, invoked and detected.
//
// Four data faces and one probe:
//   · `HOST_IDS` — the host vocabulary, and the ONE source of it: `HostId` derives from
//     the tuple, the `HOSTS` key set closes over it, and the `--harness` value range
//     reads it. A second copy of the literal list anywhere is a drift.
//   · `HOSTS` — one row per harness (cli · invoke · prompt form · output · ship ·
//     the detect marker · capability columns · the dispatch env · the tool-deny data).
//     The detect rows are the ONLY copy of the host-marker environment keys: a
//     channel-closure guard derives its whitelist from them, never from a second table.
//   · `DISPATCH` — the skill-ref each dispatch face resolves to, and `SLOT_WORDS` the ONE
//     type-face spelling of its key domain (both of the table's faces derive from it; the
//     value side stays literal, because literal keys are what `satisfies DispatchTable` checks).
//   · `REFS` — the per-harness slash form of every cross-skill reference key. Both
//     forms are DERIVABLE from the key (`<namespace>:<skill>` → `/namespace:skill` on
//     claude, `/skill:<skill>` on pi), so the table is built from the key list instead
//     of being re-typed row by row: one source, two harness columns.
//
// `detectHost` is the probe itself — a pure reading of one env view. The process
// segment calls it at most ONCE per `Env`; nothing else may read the markers, because
// a second detection site is a second answer to "which harness is this?".
//
// Module-level exports are types and the declared constant data — zero
// behaviour-carrying bare functions (`detectHost` is a pure data reading).

/** The harness ids the contract adapts — the runtime companion of `HostId` and the
 *  single source of the host vocabulary. */
export const HOST_IDS = ["claude", "pi"] as const;

/** One harness id. */
export type HostId = (typeof HOST_IDS)[number];

/** One host-detect row — the marker env key and the value shape it matches. */
export interface HostDetectSpec {
  /** The marker environment key the detection reads. */
  env: string;
  /** The exact value the marker must carry (a presence-only marker omits it). */
  value?: string;
  /** The `AI_AGENT` prefix the detection accepts (`startsWith`). */
  aiAgentPrefix?: string;
}

/** How the skill-ref enters the child prompt: `ref-prefixed` prefixes the single prompt
 *  positional with the slash ref, `plain` hands the prompt over verbatim. */
export type PromptForm = "ref-prefixed" | "plain";

/** The capability columns of one harness — the tested dispatch faces, one data column
 *  per row: `true` the measured face, `"pending"` the declared-but-unproven face. */
export interface HostCapabilities {
  /** The parallel sub-agent dispatch face. */
  parallel: boolean | "pending";
}

/** How one current-session env key matches the running process's own transcript. */
export type SessionMatch = "absolute-path" | "filename-suffix" | "filename-stem";

/** One current-session identity env key and the transcript match it answers. */
export interface SessionIdentityKey {
  /** The environment key that names the current session. */
  readonly env: string;
  /** How the key's value matches a transcript file. */
  readonly match: SessionMatch;
}

/** One harness's current-session identity — the env keys, in matching precedence order. */
export interface HostSessionIdentity {
  readonly keys: readonly SessionIdentityKey[];
}

/** One harness's session store — the root a harness writes its dispatch transcripts
 *  under, and the cwd encoding that selects the directory for one repository. */
export interface HostSessionStore {
  /** The store root, `~`-prefixed relative to the user's home directory. */
  readonly root: string;
  /** Encode the git top-level absolute repository path into the store's directory name. */
  readonly encodeCwd: (cwd: string) => string;
}

/** How one host's argv carries a disabled-tool list — the flag token and the separator
 *  joining the names into one value token. */
export interface HostDisableFlag {
  /** The flag token placed before the joined value token. */
  readonly flag: string;
  /** The separator joining the disabled names into that single value token. */
  readonly separator: string;
}

/** One harness's adaptation facts. */
export interface HostRow {
  /** The harness CLI binary. */
  cli: string;
  /** The invoke flags prepended to the dispatch prompt. */
  invoke: string;
  /** How the skill-ref enters the child prompt. */
  promptForm: PromptForm;
  /** The harness output mode. */
  output: string;
  /** The ship status of the harness face. */
  ship: string;
  /** The detect row — the marker env key (+ its match semantics). */
  detect: HostDetectSpec;
  /** The capability facts. */
  capabilities: HostCapabilities;
  /** Tool names or `*` patterns the child must not receive; absent or empty adds nothing. */
  readonly disabledTools?: readonly string[];
  /** How the disabled list rides argv; absent adds no flag and no value token. */
  readonly disableFlag?: HostDisableFlag;
  /** The per-host dispatch env the engine layers over the inherited one. */
  env: Readonly<Record<string, string>>;
  /** The harness session store: where dispatch transcripts live and how the repo cwd
   *  encodes into its directory name. */
  readonly sessionStore: HostSessionStore;
  /** The env keys that name the session this process is running inside, in precedence order. */
  readonly sessionIdentity: HostSessionIdentity;
}

/** The target-type words `DispatchTable` is keyed by — the ONE spelling of them as a TYPE, so
 *  the table's two faces share one key domain instead of each re-typing the union. A tuple
 *  rather than a type alias, so the derived union has a single literal source.
 *
 *  The value side (`DISPATCH.review` · `DISPATCH.fix`) still spells its keys as literals: an
 *  `as const` object needs literal keys, and those two rows are exactly what
 *  `satisfies DispatchTable` checks — deriving them from this tuple would leave that check
 *  with nothing to check. One source for the TYPE, one literal spelling per value row.
 *
 *  Module-local on purpose, and neither the tuple nor its union is exported: this is the KEY
 *  DOMAIN of `DISPATCH`, not the home of the target vocabulary — `docs/identity/types.ts#TargetType`
 *  is that home. An exported, ordered list of the same words would read as a second canonical
 *  table, and the reconciliation pins only catch the one direction (a word added to the
 *  vocabulary and missing from the table), never "two tables exist". The order here is the
 *  review band's reading order, which is NOT the identity vocabulary's canonical order; nobody
 *  outside this file keys off either name. */
const SLOT_WORDS = ["phase-spec", "standalone-spec", "plan", "charter", "wave", "branch"] as const;

/** One dispatch slot word — the key domain of both dispatch-table faces, module-local like the
 *  tuple it derives from. */
type SlotWord = (typeof SLOT_WORDS)[number];

/** One dispatch slot — the ref key the slot resolves to. Both faces answer with this one row
 *  type: every slot carries a reference of its own, so the review rows and the fix rows are the
 *  same shape and the assembler reads them through one reader. */
export interface DispatchRow {
  /** The reference key. */
  readonly ref: string;
}

/** The dispatch table — the phase/type → skill-ref resolution. */
export interface DispatchTable {
  /** The implement phase's reference key. */
  implement: string;
  /** The review phase rows, keyed by `SlotWord`. The key domain is not left open as a string
   *  map: the frame resolves `frame.type`, so a row hung on any other key (the review KIND
   *  `spec`, the natural slip) is a row no frame ever reads, and the closed domain turns that
   *  into a compile error at the table's own `satisfies` instead of a silent miss.
   *  `run/dispatch/frame-assembly.ts` re-pins the domain through the runtime vocabulary on the
   *  consumer side. */
  review: Readonly<Record<SlotWord, DispatchRow>>;
  /** The fix phase rows, keyed by `SlotWord` — the same closed domain as the review rows, so a
   *  row hung on any other word is a compile error at this table's own `satisfies` rather than
   *  a slot no frame reads; `run/dispatch/frame-assembly.ts` re-pins the domain through the
   *  runtime target vocabulary on the consumer side. The fix face splits into two groups and
   *  each group names its own program: the code-fix group the debugging discipline, the
   *  document group the repair procedure — one row shape, two references, neither group a
   *  pointer into the other. Which targets are documents is answered by the identity vocabulary
   *  (`run/dispatch/values.ts#DispatchValues.#roleOf` owns that grouping), never by a second
   *  split here. */
  fix: Readonly<Record<SlotWord, DispatchRow>>;
}

/** The per-harness slash forms of one reference key. */
export type HostReferenceForm = Readonly<Record<HostId, string>>;

/** Every reference key's per-harness slash form. */
export type HostReferenceTable = Readonly<Record<string, HostReferenceForm>>;

/** The harness contract — hosts + dispatch + refs (one typed constant, zero prose). */
export interface HostContract {
  hosts: Readonly<Record<HostId, HostRow>>;
  dispatch: DispatchTable;
  refs: HostReferenceTable;
}

/** The per-harness rows — the claude / pi adaptation facts. */
export const HOSTS = {
  claude: {
    promptForm: "ref-prefixed",
    cli: "claude",
    invoke:
      "-p --output-format text --dangerously-skip-permissions --exclude-dynamic-system-prompt-sections --no-session-persistence",
    output: "text",
    ship: "full",
    detect: { env: "CLAUDE_CODE_SESSION_ID", aiAgentPrefix: "claude-code" },
    capabilities: { parallel: true },
    env: {
      FORCE_PROMPT_CACHING_5M: "1",
      CLAUDE_CODE_DISABLE_BACKGROUND_TASKS: "1",
    },
    sessionStore: {
      root: "~/.claude/projects",
      encodeCwd: (cwd) => cwd.replace(/[^A-Za-z0-9]/g, "-"),
    },
    sessionIdentity: {
      keys: [{ env: "CLAUDE_CODE_SESSION_ID", match: "filename-stem" }],
    },
  },
  pi: {
    promptForm: "ref-prefixed",
    cli: "pi",
    invoke: "-p --mode text --no-session",
    output: "text",
    ship: "full",
    detect: { env: "AI_AGENT", value: "pi" },
    capabilities: { parallel: "pending" },
    disabledTools: ["bg_*"],
    disableFlag: { flag: "--exclude-tools", separator: "," },
    env: { PI_CACHE_RETENTION: "short" },
    sessionStore: {
      root: "~/.pi/agent/sessions",
      encodeCwd: (cwd) => `--${cwd.replace(/^[/\\]/, "").replace(/[/\\:]/g, "-")}--`,
    },
    sessionIdentity: {
      keys: [
        { env: "PI_SESSION_FILE", match: "absolute-path" },
        { env: "PI_SESSION_ID", match: "filename-suffix" },
      ],
    },
  },
} as const satisfies Readonly<Record<HostId, HostRow>>;

/** The dispatch table — the phase/type → skill-ref resolution. Every face answers: the
 *  implement face its single key, the review rows split two ways (the two node faces onto
 *  the code review and the four document faces onto the document review), and the fix rows
 *  split on the same grouping — the code-fix group onto the debugging discipline, whose
 *  signal is a failing test or a reproduction, and the docs-fix group onto the document
 *  repair procedure, whose job is the structural gate's line already in hand. */
export const DISPATCH = {
  implement: "mattpocock-skills:implement",
  review: {
    wave: { ref: "mattpocock-skills:code-review" },
    branch: { ref: "mattpocock-skills:code-review" },
    "phase-spec": { ref: "kairos:cdd-docs-review" },
    "standalone-spec": { ref: "kairos:cdd-docs-review" },
    plan: { ref: "kairos:cdd-docs-review" },
    charter: { ref: "kairos:cdd-docs-review" },
  },
  fix: {
    wave: { ref: "mattpocock-skills:diagnosing-bugs" },
    branch: { ref: "mattpocock-skills:diagnosing-bugs" },
    "phase-spec": { ref: "kairos:cdd-docs-fix" },
    "standalone-spec": { ref: "kairos:cdd-docs-fix" },
    plan: { ref: "kairos:cdd-docs-fix" },
    charter: { ref: "kairos:cdd-docs-fix" },
  },
} as const satisfies DispatchTable;

/** Every cross-skill reference key the engine dispatches to or names in a prompt. Every key
 *  belongs to ONE install row of `env/provision/plugins.ts` — the key's namespace segment IS
 *  that row's `name`, which is what the pre-dispatch `skill-ref` station resolves. */
export const REF_KEYS = [
  "mattpocock-skills:implement",
  "mattpocock-skills:code-review",
  "mattpocock-skills:diagnosing-bugs",
  "mattpocock-skills:grilling",
  "mattpocock-skills:pr",
  "kairos:cdd-design",
  "kairos:cdd-spec-writer",
  "kairos:cdd-plan",
  "kairos:cdd-dev",
  "kairos:cdd-close",
  "kairos:cdd-docs-review",
  "kairos:cdd-docs-fix",
] as const;

/** One reference key. */
export type RefKey = (typeof REF_KEYS)[number];

/** The per-harness slash form of one reference key — the two harness dialects of the
 *  SAME key: claude keeps the namespace (`/namespace:skill`), pi addresses the bare
 *  skill name (`/skill:skill`, its flat namespace has no qualification syntax). */
export const refFormOf = (key: string): HostReferenceForm => {
  const skill = key.slice(key.indexOf(":") + 1);
  return { claude: `/${key}`, pi: `/skill:${skill}` };
};

/** The reference table — one row per key, both harness columns derived. */
export const REFS: HostReferenceTable = Object.fromEntries(
  REF_KEYS.map((key) => [key, refFormOf(key)]),
);

/** The harness contract — one constant: hosts + dispatch + refs. */
export const HOST_CONTRACT = {
  hosts: HOSTS,
  dispatch: DISPATCH,
  refs: REFS,
} as const satisfies HostContract;

/** The host probe's input — one environment view. */
export type HostEnv = Readonly<Record<string, string | undefined>>;

/** The host probe — the input shape a `Process` segment is constructed with, so a pin
 *  can count the probes a facade makes without a real harness around it. */
export type HostProbe = (env: HostEnv) => HostId | "";

/** The one host detection: the first detect row that matches, in the pinned `HOST_IDS`
 *  order (the specific markers first, the generic `AI_AGENT` last). One row detects by
 *  its primary marker (presence, or an exact value) or by its `AI_AGENT` prefix; no
 *  match answers `""`. */
export const detectHost: HostProbe = (env) => {
  for (const id of HOST_IDS) {
    const detect: HostDetectSpec = HOSTS[id].detect;
    if (detect.env !== undefined && detect.env !== "") {
      const marker = env[detect.env];
      if (marker !== undefined && marker.length > 0) {
        if (detect.value !== undefined && marker !== detect.value) continue;
        return id;
      }
    }
    if (detect.aiAgentPrefix !== undefined && detect.aiAgentPrefix.length > 0) {
      const agent = env.AI_AGENT;
      if (agent !== undefined && agent.length > 0 && agent.startsWith(detect.aiAgentPrefix)) {
        return id;
      }
    }
  }
  return "";
};

/** Whether one detected value names a declared host — the ONE narrowing from a detection's
 *  `HostId | ""` answer onto a row key, so a caller that needs the row never re-types the
 *  vocabulary or casts the empty string into it. */
export const isHostId = (value: string): value is HostId =>
  (HOST_IDS as readonly string[]).includes(value);
