// packages/cdd-engine/src/surface/commands/version-check.ts
// The update hint's two layers: what one transport answered, and what that answer means.
//
// INVARIANT — this class is the ONLY owner of both judgments the hint makes: which answers are
// silence (a status that is not 200, a body that is not JSON, a missing or unparsable `version`,
// an answer that never arrived) and when one version is strictly later than another (a narrow
// three-segment comparison, never a version parser). The transport above it reports nothing but
// what it received — it does not know what 200 means, and it never rejects — so one failure
// cannot be classified in two places.
//
// The budget is held HERE and raced against the probe, so an answer that never arrives is
// abandoned at the deadline whatever the transport does; the raced-away result is discarded and
// nothing survives the call (the hint is asked once, never cached). One narrow rule answers the
// comparison: both sides must be exactly three numeric segments, so a prerelease or a
// build-metadata suffix on either side is silence rather than a guess — a hint is not worth a
// version-resolution dependency.

/** The answer one transport call came back with: a received HTTP response, whatever its
 *  status, or the fact that none arrived at all. The transport reports; it never judges. */
export type TransportAnswer =
  | { readonly kind: "response"; readonly status: number; readonly body: string }
  | { readonly kind: "unanswered"; readonly reason: "timeout" | "connection" };

/** One injected transport — a URL in, its raw answer out. It never rejects: a failed call is
 *  an `unanswered` value, so a rejection and the budget race cannot become two failure paths. */
export type VersionProbe = (url: string) => Promise<TransportAnswer>;

/** The checker's whole answer — one line for the reader, or nothing at all. */
export type VersionVerdict =
  | { readonly kind: "hint"; readonly newer: string }
  | { readonly kind: "silent" };

/** The URL one ask reads. The endpoint's own name is `latest`, and what it answers is the
 *  MANIFEST of the version that tag points at — a top-level `version`, no `dist-tags` (those
 *  live in the packument, which is far larger and says nothing more here). So the field read
 *  below is `version`, and reading `latest` here would swallow every real answer. This CLI
 *  reads the registry rather than the caller's `.npmrc`, because a hint that answered
 *  differently on every machine (a mirror, a scoped registry) would not be a hint about the
 *  package this binary is. A machine whose network cannot reach it gets silence. */
const LATEST_ENDPOINT = "https://registry.npmjs.org/@oscaner-skills%2fcdd-engine/latest";

/** Three numeric segments, in order — the only version shape this module compares. */
type Segments = readonly [number, number, number];

/** The one answer that prints nothing. */
const SILENT: VersionVerdict = { kind: "silent" };

/**
 * VersionCheck — one bounded ask and its judgment. Invariant: every answer this class gives is
 * either silence or a `newer` string that came out of the asked document AND parses under the
 * same narrow rule the local side is judged by, so a hint never names a version the comparison
 * did not read.
 */
export class VersionCheck {
  /** The transport this checker asks — injected, never constructed here. */
  readonly #probe: VersionProbe;

  /** The unconditional upper bound on one ask, in milliseconds. */
  readonly #budgetMs: number;

  constructor(opts: { readonly probe: VersionProbe; readonly budgetMs: number }) {
    this.#probe = opts.probe;
    this.#budgetMs = opts.budgetMs;
  }

  /** Ask the transport ONCE under the budget, then judge its answer. */
  async ask(local: string): Promise<VersionVerdict> {
    return this.decide(local, await this.#answered());
  }

  /** Judge one local version and one transport answer — the ONE classification site of the
   *  failure face: a status that is not 200, a body that is not JSON, a missing `version`, a
   *  `version` the narrow rule cannot read, and an answer that never arrived are all silence. */
  decide(local: string, answer: TransportAnswer): VersionVerdict {
    if (answer.kind !== "response" || answer.status !== 200) return SILENT;
    const published = VersionCheck.#publishedVersionOf(answer.body);
    if (published === null) return SILENT;
    const mine = VersionCheck.#segmentsOf(local);
    const theirs = VersionCheck.#segmentsOf(published);
    if (mine === null || theirs === null) return SILENT;
    return VersionCheck.#isNewer(theirs, mine) ? { kind: "hint", newer: published } : SILENT;
  }

  /** The transport's answer, bounded by this checker's budget. The race is the final fallback:
   *  whatever the transport does, the deadline answers. A probe that rejects anyway is an answer
   *  that never arrived, so this layer keeps its own promise not to reject a caller. */
  async #answered(): Promise<TransportAnswer> {
    let expiry: ReturnType<typeof setTimeout> | undefined;
    const deadline = new Promise<TransportAnswer>((resolve) => {
      expiry = setTimeout(() => resolve({ kind: "unanswered", reason: "timeout" }), this.#budgetMs);
    });
    try {
      return await Promise.race([this.#probe(LATEST_ENDPOINT), deadline]);
    } catch {
      return { kind: "unanswered", reason: "connection" };
    } finally {
      if (expiry !== undefined) clearTimeout(expiry);
    }
  }

  /** One body's `version` string, or null when the body is not JSON, is not an object, or
   *  carries no non-empty string there. `version` is the field the asked manifest answers
   *  with; a packument's `dist-tags.latest` is a different document and is not this shape. */
  static #publishedVersionOf(body: string): string | null {
    let parsed: unknown;
    try {
      parsed = JSON.parse(body);
    } catch {
      return null;
    }
    const published = (parsed as { version?: unknown } | null)?.version;
    return typeof published === "string" && published !== "" ? published : null;
  }

  /** One version's three numeric segments, or null when it is not exactly `x.y.z` — which is
   *  what makes a prerelease suffix, a build-metadata suffix and an unparsable local version
   *  the same silent case. */
  static #segmentsOf(text: string): Segments | null {
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(text.trim());
    if (match === null) return null;
    return [Number(match[1]), Number(match[2]), Number(match[3])];
  }

  /** Whether `theirs` is STRICTLY later than `mine`: the FIRST segment they disagree on
   *  decides, and only a larger one there is later. Order, not dominance — `9.0.0` is later
   *  than `8.99.0`, so a release that resets the lower segments is still a release. */
  static #isNewer(theirs: Segments, mine: Segments): boolean {
    for (let at = 0; at < theirs.length; at += 1) {
      const later = theirs[at] as number;
      const known = mine[at] as number;
      if (later !== known) return later > known;
    }
    return false;
  }
}
