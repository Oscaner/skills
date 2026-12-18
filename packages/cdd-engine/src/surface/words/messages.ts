// packages/cdd-engine/src/surface/words/messages.ts
// Messages — the translation-port adapter over the locale catalogs.
//
// Invariant: one Messages instance holds the compiled catalogs for one locale over the ONE
// `en` baseline, so a key resolves target → en → the key name itself and no caller can
// reach an uncompiled string or a second catalog. The locale slice owns location; this
// adapter only reads through `CatalogLoader` and compiles every entry synchronously with
// `intl-messageformat`.
//
// Failure face: a missing / unreadable / unparseable `en` baseline is a startup error naming
// the path (every candidate path) and the reason; a missing / unreadable / unparseable target
// catalog is treated as absent and every key falls back to `en`.

import path from "node:path";
import { IntlMessageFormat } from "intl-messageformat";
import type { Translate } from "../../docs/index.ts";
import { CatalogLoader } from "../../locale/index.ts";

/** One compiled catalog — key → ICU formatter. */
type Compiled = ReadonlyMap<string, IntlMessageFormat>;

/** Messages — the translation-port adapter. Invariant: every answer resolves one key
 *  through the compiled target catalog, then the compiled `en` baseline, then the key name,
 *  and the `en` baseline is loaded once at construction. */
export class Messages {
  /** The one translator this instance exposes. */
  readonly translate: Translate;

  private constructor(translate: Translate) {
    this.translate = translate;
  }

  /** The `en`-only translator — the baseline catalog loaded and compiled, no target locale. */
  static english(loader: CatalogLoader = new CatalogLoader()): Messages {
    const baseline = Messages.#compileBaseline(loader);
    return new Messages(Messages.#translator(baseline, null));
  }

  /** One target locale over the `en` baseline. A target catalog that is missing, unreadable
   *  or carries an unparseable ICU message is treated as absent: every key falls back to `en`. */
  static of(locale: string, loader: CatalogLoader = new CatalogLoader()): Messages {
    const baseline = Messages.#compileBaseline(loader);
    if (locale === "en") return new Messages(Messages.#translator(baseline, null));
    const target = Messages.#compileTarget(loader, locale);
    return new Messages(Messages.#translator(baseline, target));
  }

  /** The locale names the loader's root carries. */
  static available(loader: CatalogLoader = new CatalogLoader()): readonly string[] {
    return loader.available();
  }

  /** Load and compile the `en` baseline — missing, unreadable or unparseable is a startup
   *  failure naming the path and the reason. */
  static #compileBaseline(loader: CatalogLoader): Compiled {
    const read = loader.read("en");
    const candidates = loader.candidates().map((root) => path.join(root, "en.json"));
    if (read.kind === "absent") {
      throw new Error(`en catalog missing: ${candidates.join(", ")} (absent)`);
    }
    if (read.kind === "unreadable") {
      throw new Error(`en catalog unreadable: ${read.path} (${read.reason})`);
    }
    const at = candidates[0] ?? "en.json";
    return Messages.#compile(read.entries, "en", at, "en catalog unreadable");
  }

  /** Load and compile one target locale — any failure (absence, read, JSON, ICU) answers
   *  null, meaning the whole target is treated as missing and every key falls back to `en`. */
  static #compileTarget(loader: CatalogLoader, locale: string): Compiled | null {
    const read = loader.read(locale);
    if (read.kind !== "ok") return null;
    const at = path.join(loader.candidates()[0] ?? "", `${locale}.json`);
    try {
      return Messages.#compile(read.entries, locale, at, "target catalog unreadable");
    } catch {
      return null;
    }
  }

  /** Compile one catalog's entries — one bad ICU message throws a path-bearing error. */
  static #compile(
    entries: Readonly<Record<string, string>>,
    locale: string,
    at: string,
    label: string,
  ): Compiled {
    const compiled = new Map<string, IntlMessageFormat>();
    for (const [key, value] of Object.entries(entries)) {
      try {
        compiled.set(key, new IntlMessageFormat(value, locale));
      } catch (raw) {
        const reason = raw instanceof Error ? raw.message : String(raw);
        throw new Error(`${label}: ${at} (key "${key}": ${reason})`);
      }
    }
    return compiled;
  }

  /** The one translator: target key → `en` same key → the key name itself. */
  static #translator(baseline: Compiled, target: Compiled | null): Translate {
    return (key: string, params?: Record<string, string | number>): string => {
      const message = target?.get(key) ?? baseline.get(key);
      if (message === undefined) return key;
      const rendered = message.format(params ?? {});
      return typeof rendered === "string" ? rendered : String(rendered);
    };
  }
}
