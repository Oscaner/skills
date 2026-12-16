// packages/cdd-engine/src/docs/judging/completion.ts
// "Is this round done?" — one criterion per verb, behind one registry.
//
// A round's completion is a judgment about facts the dispatch side already holds, never a
// second look at the disk: the implement criterion reads the commits the round produced,
// the review criterion reads the findings its carrier carries. So the input is a small
// record of facts and the answer is a declared value — `done` with the round's bookkeeping
// observations, or one violation carrying the sentence a refusal prints.
//
// The two arms the phase pins:
//   · `implement` is done when the group produced at least one commit — a zero-commit
//     implement round is a violation, whatever its draft says — OR when the round is a
//     VERIFICATION wave with green evidence (P30 §2.4): a wave whose every task declares an
//     empty `Files` changes no file by design, so its green evidence IS its completion and a
//     `committed nothing` refusal there would be a cross-attempt false negative;
//   · `review` is done when its carrier handed over a conclusion in the shape it declared —
//     the `concluded` cell — and that conclusion is a `findings` ARRAY. An EMPTY array is a
//     valid APPROVED conclusion, so emptiness is never a violation while a carrier that
//     declared no conclusion at all is.
//
// The registry's three rows are the three verbs. `fix` is done when the round's own
// DISPOSITIONS cover every finding the requesting review carrier carries — the input set is
// the review round of the same line and cycle, and its carrier read is the dispatch side's
// (`run/advance`), because `docs/` never reads a carrier itself.
//
// A completed round may also book OBSERVATIONS instead of a refusal — the soft family: an
// implement round that wrote no draft, a verification wave that concluded on its declaration
// and green evidence. They never gate the round; the ledger's `soft` row is where they land.
//
// Module-level exports are types, the declared sentences and the registry — zero
// behaviour-carrying bare functions.

/** One finding's disposition status — the two declared values, spelled as the frozen dispatch
 *  prompt spells the cell. */
export type FixDecision = "fixed" | "rejected";

/** One finding's disposition: what the fix round did with it, and why. The cell is `status` —
 *  the wire word the dispatch prompt the child reads declares; a table written under any other
 *  spelling is refused by shape, never counted as neither value. */
export interface FixDisposition {
  /** The status. */
  readonly status: FixDecision;
  /** The stated reason — required by a `rejected` status (a reasonless rejection is a
   *  shape the table refuses, not a disposition). */
  readonly reason?: string;
}

/** One requested finding, as the requesting review's carrier declares it: the summary a
 *  disposition may pair on (the carrier's own row order is the other pairing key, and it lives
 *  in the array, never on the finding). */
export interface RequestedFinding {
  /** The finding's summary — one of the two pairing keys. */
  readonly summary?: string;
}

/** The disposition counts — the round's bookkeeping face, counts only. */
export interface FixSummary {
  /** How many findings the round fixed. */
  readonly fixed: number;
  /** How many it rejected. */
  readonly rejected: number;
}

/** The dispatch verbs a completion judgment exists for. */
export type CompletionVerb = "implement" | "review" | "fix";

/** The facts a completion judgment reads — never the round's own verdict (a verdict must
 *  never be an input to the judgment that produces it). */
export interface CompletionFacts {
  /** The commits the round's group produced since `groupBase`, or null when nothing was
   *  measured: a DOCUMENT line never reads commits (its completion is not a commit judgment),
   *  and a group with no baseline measured none. Null is NEVER read as zero commits — a
   *  criterion that needs the count refuses on the unmeasured fact instead. */
  readonly commits: number | null;
  /** The group's dispatch baseline — the EARLIEST record's `dispatchBase` on the group, and
   *  the HEAD a zero-commit refusal names. Null when the group carries none (a legacy fold,
   *  a non-git tree) or on a document line, which reads no commit coordinate at all: the
   *  judgment then refuses on that fact rather than reading an unmeasurable round as an
   *  empty one. */
  readonly groupBase: string | null;
  /** Whether the round persisted a carrier at all. An implement round is judged by its
   *  COMMITS, so an absent carrier is an observation, never a refusal. */
  readonly carrierWritten: boolean;
  /** Whether the round HANDED OVER a conclusion in the shape it declared. A judge round's
   *  carrier must declare its `findings` slot for anything to roll up: a carrier that parsed
   *  but declared no conclusion (or never parsed, or never resolved) handed nothing over. The
   *  cell is computed beside `carrierWritten`, from the dispatch side's own read — `docs/`
   *  never imports `run/`, so the plane stays on the reading face and this one boolean is what
   *  the criterion sees. */
  readonly concluded: boolean;
  /** The round's carrier `findings` array, or null when the round persisted no carrier. */
  readonly findings: readonly unknown[] | null;
  /** The task ids the round's line declares — the wave's members. Empty for a line that
   *  groups no task (a branch round), which is never a verification wave. */
  readonly waveTasks: readonly number[];
  /** The plan tasks whose `Files` declaration names no path. FACTS ONLY: the plan read that
   *  fills this set belongs to the caller, which also owns the wave-key read that gives
   *  `waveTasks` its members. */
  readonly emptyFileTasks: ReadonlySet<number>;
  /** Whether this round's test evidence already passed its own schema check — the gate that
   *  judged it is the caller's, so the criterion never re-reads an evidence file. */
  readonly evidenceOk: boolean;
  /** The fix round's own disposition table, keyed by the requested finding's ordinal in the
   *  requesting carrier or by its summary text; null when the round wrote no working carrier.
   *  Read by the `fix` criterion only. */
  readonly dispositions?: Readonly<Record<string, FixDisposition>> | null;
  /** The findings the REQUESTING review carrier holds — the set a fix round owes one
   *  disposition each. Absent → the round owes nothing. */
  readonly requested?: readonly RequestedFinding[];
  /** Whether at least one requested finding was paired by its summary rather than by its
   *  ordinal — a bookkeeping observation about the table's spelling, never a gate. */
  readonly matchedBySummary?: boolean;
}

/** One bookkeeping observation a completed round carries — a hygiene fact the criterion
 *  books, never a gate. The structural twin of the ledger's soft row (`run/ledger`'s
 *  `RoundViolation` at grade `soft`), spelled here because `docs/` never imports `run/`; the
 *  lifecycle that books the round maps the two. */
export interface CompletionObservation {
  readonly grade: "soft";
  readonly message: string;
}

/** The implement round's absent-carrier observation — an implement round is judged by its
 *  COMMITS, so a round that committed its work but wrote no handoff draft still concludes;
 *  the missing carrier is booked, never gated. */
export const IMPLEMENT_CARRIER_ABSENT =
  "the implement round wrote no handoff carrier — the round is judged by its commits, not by its draft";

/** The verification-wave observation — the wave's every task declares an empty `Files`, so
 *  its empty diff IS the plan's declaration and its green evidence is the round's
 *  completion. Booked soft: the round concluded on the declaration rather than on a diff. */
export const IMPLEMENT_VERIFICATION_WAVE =
  "the implement round committed nothing — every task of this wave declares an empty `Files`, so the round concluded on its green evidence as a verification wave";

/** A group with no baseline has no HEAD to measure against — the old module's refusal, kept
 *  byte for byte, so the sentence a blocked round prints never drifts from the one operators
 *  already read. */
const NO_GROUP_BASELINE =
  "the round's group carries no dispatch baseline — a completion judgment needs the HEAD the group started from";

/** The verification wave's own refusal: a wave that declares no file changes on every task
 *  still owes green evidence. */
const VERIFICATION_NEEDS_EVIDENCE =
  "the wave declares no file changes on every task, but this round's test evidence is not green — a verification wave still owes green evidence";

/** One criterion's verdict: done with the round's observations (none is an empty list), or
 *  the violation a refusal prints. */
export type CompletionVerdict =
  | { readonly kind: "done"; readonly observations: readonly CompletionObservation[] }
  | { readonly kind: "violation"; readonly message: string };

/** The completion contract — one verb's "is this round done?" answer. */
export interface CompletionCriterion {
  judge(facts: CompletionFacts): CompletionVerdict;
}

/** The implement criterion — a round is done when its group committed something, or when a
 *  VERIFICATION wave's evidence is green. A verification wave is one whose EVERY member
 *  declares an empty `Files`; a member set that is merely a subset of the wave does not
 *  qualify (the wave would still have changed files), and neither does a line that declares
 *  no member at all ("every member" is vacuously true over an empty set, so the empty set is
 *  refused first). */
export class CommitsCriterion implements CompletionCriterion {
  /** Whether this round is a verification wave: it declares at least one member and every
   *  member's `Files` declaration names no path. */
  static isVerificationWave(facts: CompletionFacts): boolean {
    if (facts.waveTasks.length === 0) return false;
    return facts.waveTasks.every((id) => facts.emptyFileTasks.has(id));
  }

  judge(facts: CompletionFacts): CompletionVerdict {
    const base = facts.groupBase;
    if (base === null || facts.commits === null) {
      return { kind: "violation", message: NO_GROUP_BASELINE };
    }
    if (facts.commits > 0) return CommitsCriterion.#complete(facts, []);
    if (!CommitsCriterion.isVerificationWave(facts)) {
      return {
        kind: "violation",
        message: `the group committed nothing since its baseline ${base}`,
      };
    }
    if (!facts.evidenceOk) {
      // The two refusals name DIFFERENT gaps: a wave that declares no file changes and owes
      // evidence is not the same defect as a wave that simply produced nothing.
      return { kind: "violation", message: VERIFICATION_NEEDS_EVIDENCE };
    }
    return CommitsCriterion.#complete(facts, [IMPLEMENT_VERIFICATION_WAVE]);
  }

  /** A completed round's verdict plus its observations — the criterion's own sentences, then
   *  the absent-carrier booking when the round wrote no draft. Both live in this one place, so
   *  no branch can book an observation under a second spelling. */
  static #complete(facts: CompletionFacts, observations: readonly string[]): CompletionVerdict {
    const booked = observations.map((message) => ({ grade: "soft" as const, message }));
    if (!facts.carrierWritten) booked.push({ grade: "soft", message: IMPLEMENT_CARRIER_ABSENT });
    return { kind: "done", observations: booked };
  }
}

/** The fix round's two bookkeeping observations — a round with nothing to dispose of, and a
 *  table that paired at least one finding by its summary instead of its ordinal. Both are
 *  facts about the input, never a defect. */
export const FIX_EMPTY_INPUT =
  "the requesting review carrier carries no finding — the fix round owed no disposition";

export const FIX_LEGACY_INPUT =
  "at least one disposition paired on the finding's summary — the direct form is the finding's ordinal in the requesting carrier";

export const FIX_ZERO_COMMITS =
  "the fix round committed nothing — the dispositions are its own statement";

/** The absent-carrier refusal — a fix round is judged by its dispositions, so a round with no
 *  table has not concluded. */
const NO_DISPOSITIONS =
  "the fix round persisted no dispositions — the round is judged by what it did with each finding";

/** The first sentence of a summary — the message's pairing form (a long summary would make
 *  the one message unreadable, and the finding's ordinal already identifies the row). */
const firstSentence = (text: string): string => {
  const [head] = text.split(/(?<=\.)\s/);
  return (head ?? text).trim();
};

/** One requested finding's resolved pairing: the table key each finding names, in the
 *  carrier's own row order, and the keys MORE THAN ONE finding resolved to. A shared key
 *  covers no single finding — one row cannot answer two requests — so the coverage judgment
 *  refuses it and the counts skip it, both off this one table. */
interface Pairing {
  readonly keys: readonly (string | null)[];
  readonly shared: ReadonlySet<string>;
}

/**
 * DispositionsCriterion — the fix round's completion. Invariant: the round is done when its
 * disposition table covers the requested finding set EXACTLY — a missing key, a key two
 * findings resolve to, and an unknown key are all refusals, and the differences ride ONE
 * message so the child receives the whole repair list at once. A finding is named by ONE of
 * two keys, decided by `pairOf`: its one-based ordinal in the requesting carrier, or its
 * summary text. Beyond coverage, a row must keep the table's shape: the cell is the wire word
 * the dispatch prompt declares, and a rejection states its reason.
 */
export class DispositionsCriterion implements CompletionCriterion {
  judge(facts: CompletionFacts): CompletionVerdict {
    const dispositions = facts.dispositions ?? null;
    if (dispositions === null) return { kind: "violation", message: NO_DISPOSITIONS };
    const requested = facts.requested ?? [];
    const tableKeys = Object.keys(dispositions);
    const pairing = DispositionsCriterion.#pairingOf(requested, tableKeys);
    const pairs = pairing.keys;
    const paired = new Set(
      pairs.filter((key): key is string => key !== null && !pairing.shared.has(key)),
    );
    const unknown = tableKeys.filter((key) => !paired.has(key) && !pairing.shared.has(key));
    if (pairs.includes(null) || pairing.shared.size > 0 || unknown.length > 0) {
      return {
        kind: "violation",
        message: DispositionsCriterion.#coverageMessage(requested, pairs, unknown, pairing.shared),
      };
    }
    const shape = DispositionsCriterion.#shapeRefusal(dispositions);
    if (shape !== null) return { kind: "violation", message: shape };
    return { kind: "done", observations: DispositionsCriterion.#observations(facts, requested) };
  }

  /**
   * The ONE pairing predicate: which kind of key this finding's disposition sits under, or
   * null when the table names neither. The ordinal comes from the CALLER because a finding's
   * position in the requesting carrier's `findings` array is not a fact about the finding —
   * `(finding, keys)` alone cannot compute it. The judgment and the counts both read THIS
   * predicate, so a table can never be covered for one face and uncovered for the other.
   */
  static pairOf(
    index: number,
    finding: RequestedFinding,
    keys: readonly string[],
  ): "ordinal" | "summary" | null {
    if (keys.includes(DispositionsCriterion.#ordinalOf(index))) return "ordinal";
    const summary = DispositionsCriterion.#summaryKey(finding);
    return summary.length > 0 && keys.includes(summary) ? "summary" : null;
  }

  /** The two counts the round's summary line renders — counts only; the words are the word
   *  table's and the slots are the render face's. It reads the SAME occupancy table the
   *  judgment reads — the requested finding set intersected with the table through `pairOf`,
   *  minus the keys two findings claim — so a row no finding names is never counted on a round
   *  the criterion refused for naming it, a shared row counts on neither finding, and a covered
   *  table never prints zero.
   */
  static summaryOf(
    dispositions: Readonly<Record<string, FixDisposition>>,
    requested: readonly RequestedFinding[],
  ): FixSummary {
    const tableKeys = Object.keys(dispositions);
    const pairing = DispositionsCriterion.#pairingOf(requested, tableKeys);
    // The paired KEYS, then their rows. A key is kept only when exactly one finding resolved to
    // it, so the table and the counts agree about a row that answers nothing.
    const rows = pairing.keys
      .filter((key): key is string => key !== null && !pairing.shared.has(key))
      .map((key) => dispositions[key])
      .filter((row): row is FixDisposition => row !== undefined);
    return {
      fixed: rows.filter((row) => row.status === "fixed").length,
      rejected: rows.filter((row) => row.status === "rejected").length,
    };
  }

  /** The one-based ordinal a finding's position in the requesting carrier gives it — derived
   *  from the carrier's own row order, never written into the row, and the key a `"1"`…`"n"`
   *  table spells. */
  static #ordinalOf(index: number): string {
    return String(index + 1);
  }

  /** The summary a finding pairs by, trimmed; empty when the carrier declared none. */
  static #summaryKey(finding: RequestedFinding): string {
    return (finding.summary ?? "").trim();
  }

  /** The table key one requested finding paired on, or null — `pairOf`'s decision, resolved
   *  to the key the table actually carries. */
  static #keyOf(index: number, finding: RequestedFinding, keys: readonly string[]): string | null {
    const kind = DispositionsCriterion.pairOf(index, finding, keys);
    if (kind === null) return null;
    return kind === "ordinal"
      ? DispositionsCriterion.#ordinalOf(index)
      : DispositionsCriterion.#summaryKey(finding);
  }

  /** The ONE occupancy table the judgment and the counts share: every requested finding's
   *  resolved key, plus the keys more than one finding resolved to. `pairOf` answers per
   *  finding, so it cannot see that two findings landed on one row — the carrier holds no
   *  uniqueness rule for a summary, and a summary may spell another finding's ordinal. A shared
   *  key therefore covers NEITHER finding: one row cannot answer two requests, and a round that
   *  accepted it would book a finding nobody disposed of. */
  static #pairingOf(requested: readonly RequestedFinding[], tableKeys: readonly string[]): Pairing {
    const keys = requested.map((finding, index) =>
      DispositionsCriterion.#keyOf(index, finding, tableKeys),
    );
    const claims = new Map<string, number>();
    for (const key of keys) {
      if (key !== null) claims.set(key, (claims.get(key) ?? 0) + 1);
    }
    const shared = new Set(
      [...claims.entries()].flatMap(([key, count]) => (count > 1 ? [key] : [])),
    );
    return { keys, shared };
  }

  /** The table's own SHAPE — the two refusals a row can carry beyond a missing key, each
   *  naming its row: a `status` outside the declared vocabulary, and a rejection with no reason.
   *  Read off the parsed carrier, so the cell is `unknown` here: the type states the declared
   *  vocabulary, never what a child wrote to disk. */
  static #shapeRefusal(dispositions: Readonly<Record<string, FixDisposition>>): string | null {
    for (const [key, row] of Object.entries(dispositions)) {
      const cell = row as { readonly status?: unknown; readonly reason?: unknown } | null;
      const status = cell?.status;
      if (status !== "fixed" && status !== "rejected") {
        return `disposition "${key}" declares status ${JSON.stringify(status)} — use \`fixed\` or \`rejected\``;
      }
      const reason = cell?.reason;
      if (status === "rejected" && (typeof reason !== "string" || reason.trim().length === 0)) {
        return `disposition "${key}" is rejected without a reason — a rejection must state why`;
      }
    }
    return null;
  }

  /** ONE message naming every side of the difference: the missing findings with their ordinal
   *  and their summary's first sentence, the pairs of findings that resolved to one key, and the
   *  unknown keys marked as such. */
  static #coverageMessage(
    requested: readonly RequestedFinding[],
    pairs: readonly (string | null)[],
    unknown: readonly string[],
    shared: ReadonlySet<string>,
  ): string {
    const parts: string[] = [];
    const missing = requested.flatMap((finding, index) =>
      pairs[index] === null ? [{ finding, ordinal: DispositionsCriterion.#ordinalOf(index) }] : [],
    );
    if (missing.length > 0) {
      const named = missing.map(({ finding, ordinal }) => {
        const summary = firstSentence(finding.summary ?? "");
        return summary.length === 0 ? ordinal : `${ordinal}: ${summary}`;
      });
      parts.push(`missing: ${named.join(" · ")}`);
    }
    if (shared.size > 0) {
      // The claimants are named by ordinal: the row's key alone would leave a child guessing
      // which of the two findings it answered.
      const conflicts = [...shared].map((key) => {
        const owners = pairs.flatMap((pair, index) =>
          pair === key ? [DispositionsCriterion.#ordinalOf(index)] : [],
        );
        return `${owners.join(" · ")} both name "${key}"`;
      });
      parts.push(`conflict: ${conflicts.join(" · ")}`);
    }
    if (unknown.length > 0)
      parts.push(`unknown: ${unknown.map((key) => `${key} unknown`).join(" · ")}`);
    return `the dispositions do not cover the review's findings — ${parts.join("; ")}`;
  }

  /** The completed round's bookkeeping observations — the three declared soft facts. They
   *  never gate the round. */
  static #observations(
    facts: CompletionFacts,
    requested: readonly RequestedFinding[],
  ): readonly CompletionObservation[] {
    const observations: CompletionObservation[] = [];
    if (requested.length === 0) observations.push({ grade: "soft", message: FIX_EMPTY_INPUT });
    if (facts.matchedBySummary === true) {
      observations.push({ grade: "soft", message: FIX_LEGACY_INPUT });
    }
    if (facts.commits !== null && facts.commits === 0) {
      observations.push({ grade: "soft", message: FIX_ZERO_COMMITS });
    }
    return observations;
  }
}

/** The review criterion's ONE refusal — the round handed over no conclusion in the shape it
 *  declared. Three ways reach it (no carrier coordinate, bytes that do not parse, a parsed
 *  carrier with no declared conclusion slot) and they are ONE fact to the operator: nothing
 *  was closed out, so nothing can be rolled up. The sentence that named the persisted carrier
 *  retired with the old read: the criterion no longer asks the disk, it asks the cell. */
export const REVIEW_NO_CONCLUSION = "the round handed over no conclusion in the shape it declared";

/** The review criterion — a round is done when its carrier handed over a conclusion in the
 *  shape it declared, and that conclusion carries a `findings` array. An empty array is a
 *  valid approval. */
export class FindingsCriterion implements CompletionCriterion {
  judge(facts: CompletionFacts): CompletionVerdict {
    if (facts.concluded && facts.findings !== null) return { kind: "done", observations: [] };
    return { kind: "violation", message: REVIEW_NO_CONCLUSION };
  }
}

/** The verb-keyed registry — one criterion per ported verb. An unported verb has no row. */
export const COMPLETION_CRITERIA: Readonly<Partial<Record<CompletionVerb, CompletionCriterion>>> = {
  implement: new CommitsCriterion(),
  review: new FindingsCriterion(),
  fix: new DispositionsCriterion(),
};

/**
 * CompletionCriteria — the registry's lookup face. Invariant: a verb is answered by its
 * own criterion or throws; there is no default "done".
 */
// biome-ignore lint/complexity/noStaticOnlyClass: the registry's one lookup face — the zero-bare-function discipline admits no standalone lookup.
export class CompletionCriteria {
  /** The criterion one verb is judged by — an unported verb throws at lookup. */
  static of(verb: CompletionVerb): CompletionCriterion {
    const criterion = COMPLETION_CRITERIA[verb];
    if (criterion === undefined) {
      throw new Error(`no completion criterion is registered for the "${verb}" verb`);
    }
    return criterion;
  }

  /** One round's completion verdict, through the verb's own criterion. */
  static judge(verb: CompletionVerb, facts: CompletionFacts): CompletionVerdict {
    return CompletionCriteria.of(verb).judge(facts);
  }
}
