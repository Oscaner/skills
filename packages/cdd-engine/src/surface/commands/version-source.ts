// packages/cdd-engine/src/surface/commands/version-source.ts
// The version's ONE read — the package manifest, resolved at run time.
//
// INVARIANT — the printed version is `package.json#version` itself, read once per call from
// one URL, so no version literal lives under `src/` and no second copy can drift from the
// released package. The default URL climbs three directories from THIS file's home
// (`commands/` → `surface/` → `src/` → the package root); `tsconfig.build.json` mirrors
// `src/` at the same depth under `dist/`, so the one resolution answers the package root on
// either tree and the shipped binary reads the manifest beside it.
//
// A failed read is a failed read, never a blank answer: the error carries the resolved path,
// so the entry's own catch prints `cdd: <message>` and the reader sees WHICH manifest could
// not be read. The constructor takes the URL as an argument only so a fixture can hand it
// another manifest; nothing in the engine passes one.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** The manifest's default location — the package root, three directories above this file. */
const DEFAULT_MANIFEST_URL = new URL("../../../package.json", import.meta.url);

/**
 * VersionSource — the package manifest's version. Invariant: every answer is a string that
 * came out of the manifest this instance names, and a manifest it cannot read answers an
 * error naming that manifest's path rather than an empty or invented version.
 */
export class VersionSource {
  /** The manifest this source reads — resolved once, at construction. */
  readonly #manifestUrl: URL;

  constructor(manifestUrl: URL = DEFAULT_MANIFEST_URL) {
    this.#manifestUrl = manifestUrl;
  }

  /** The manifest's `version` field, read once per call. Throws when the file is unreadable,
   *  when its bytes are not JSON, or when it carries no non-empty `version` string. */
  current(): string {
    const manifestPath = fileURLToPath(this.#manifestUrl);
    const parsed = VersionSource.#parse(VersionSource.#read(manifestPath), manifestPath);
    const version = (parsed as { version?: unknown } | null)?.version;
    if (typeof version !== "string" || version === "") {
      throw new Error(`no version field in ${manifestPath}`);
    }
    return version;
  }

  /** One manifest's bytes, or an error naming the path that could not be read. */
  static #read(manifestPath: string): string {
    try {
      return readFileSync(manifestPath, "utf8");
    } catch (raw) {
      const reason = raw instanceof Error ? raw.message : String(raw);
      throw new Error(`cannot read ${manifestPath} (${reason})`);
    }
  }

  /** One manifest's parsed value, or an error naming the path whose bytes are not JSON. */
  static #parse(text: string, manifestPath: string): unknown {
    try {
      return JSON.parse(text);
    } catch (raw) {
      const reason = raw instanceof Error ? raw.message : String(raw);
      throw new Error(`cannot parse ${manifestPath} (${reason})`);
    }
  }
}
