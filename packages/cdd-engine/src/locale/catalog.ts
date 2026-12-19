// packages/cdd-engine/src/locale/catalog.ts
// Locale catalog loader — the slice's one owner of catalog location and reads.
// The locale data root, its candidate order and the published layout are documented in
// `packages/cdd-engine/README.md` (i18n); that section is the one home for the ops prose.

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT_URL = new URL("../../locales/", import.meta.url);

/** One catalog read's three-state answer. */
export type CatalogRead =
  | { kind: "ok"; entries: Readonly<Record<string, string>> }
  | { kind: "absent" }
  | { kind: "unreadable"; path: string; reason: string };

/** CatalogLoader — the locale roots' locator and reader. Invariant: every path answers from
 *  the one root this instance resolved, a missing root names every candidate path, and a
 *  catalog read is one of ok, absent or unreadable without throwing for a bad file. */
export class CatalogLoader {
  readonly #root: string;

  constructor(opts: { root?: URL } = {}) {
    this.#root = path.resolve(
      fileURLToPath(CatalogLoader.#directoryUrl(opts.root ?? DEFAULT_ROOT_URL)),
    );
  }

  /** The candidate roots this loader tries, in order. */
  candidates(): readonly string[] {
    return [this.#root];
  }

  /** The locale names available under the root (`<name>.json` files, sorted). */
  available(): readonly string[] {
    const root = CatalogLoader.#requireRoot(this.#root, this.candidates());
    try {
      return readdirSync(root, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
        .map((entry) => entry.name.slice(0, -".json".length))
        .sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
    } catch (raw) {
      throw new Error(CatalogLoader.#rootError(this.candidates(), CatalogLoader.#reasonOf(raw)));
    }
  }

  /** Read one locale's catalog, answering ok, absent or unreadable. */
  read(locale: string): CatalogRead {
    const root = CatalogLoader.#requireRoot(this.#root, this.candidates());
    const target = path.join(root, `${locale}.json`);
    let text: string;
    try {
      text = readFileSync(target, "utf8");
    } catch (raw) {
      if (CatalogLoader.#codeOf(raw) === "ENOENT") return { kind: "absent" };
      return { kind: "unreadable", path: target, reason: CatalogLoader.#reasonOf(raw) };
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch (raw) {
      return {
        kind: "unreadable",
        path: target,
        reason: `invalid JSON (${CatalogLoader.#reasonOf(raw)})`,
      };
    }
    if (!CatalogLoader.#isStringRecord(parsed)) {
      return {
        kind: "unreadable",
        path: target,
        reason: "expected a JSON object of string values",
      };
    }
    return { kind: "ok", entries: parsed };
  }

  /** Normalize a root URL to a directory URL (trailing slash) so relative reads stay inside it. */
  static #directoryUrl(root: URL): URL {
    return root.href.endsWith("/") ? root : new URL(`${root.href}/`);
  }

  /** One existing, readable root directory, or an error naming every candidate path. */
  static #requireRoot(root: string, candidates: readonly string[]): string {
    let isDirectory = false;
    let failure: unknown;
    try {
      isDirectory = statSync(root).isDirectory();
    } catch (raw) {
      failure = raw;
    }
    if (!isDirectory) {
      const detail = failure === undefined ? "not a directory" : CatalogLoader.#reasonOf(failure);
      throw new Error(CatalogLoader.#rootError(candidates, detail));
    }
    return root;
  }

  /** One root failure's message, naming every candidate path. */
  static #rootError(candidates: readonly string[], detail: string): string {
    return `locale data root unreadable: ${candidates.join(", ")} (${detail})`;
  }

  /** Whether one parsed catalog is a plain object whose values are all strings. */
  static #isStringRecord(value: unknown): value is Record<string, string> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
    return Object.values(value as Record<string, unknown>).every(
      (entry) => typeof entry === "string",
    );
  }

  /** One thrown value's error code, when it carries a string one. */
  static #codeOf(raw: unknown): string | undefined {
    if (typeof raw !== "object" || raw === null || !("code" in raw)) return undefined;
    const code = (raw as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }

  /** One thrown value's readable reason. */
  static #reasonOf(raw: unknown): string {
    return raw instanceof Error ? raw.message : String(raw);
  }
}
