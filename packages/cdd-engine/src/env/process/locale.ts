// packages/cdd-engine/src/env/process/locale.ts
// Locale detection — a pure reading of one environment view.
//
// Requested order: `CDD_LOCALE` → `LC_ALL` → `LC_MESSAGES` → `LANG`. Unset or empty values
// are skipped; the first non-empty value decides the requested locale, with no fallback to a
// lower-priority variable once a value is chosen. The POSIX spelling is normalized
// (`zh_CN.UTF-8` → `zh-CN`) and matched against the available catalogs: exact, then base
// language (code-unit first when several catalogs share it), then `en`. Unsupported or
// malformed values answer `en`; no error is thrown and no exit code changes.

import type { HostEnv } from "./host.ts";

const LOCALE_ENV_KEYS = ["CDD_LOCALE", "LC_ALL", "LC_MESSAGES", "LANG"] as const;

const FALLBACK_LOCALE = "en";

const POSIX_LOCALE = /^([A-Za-z]{2,3})(?:[_-]([A-Za-z0-9]+))?$/;

/** One POSIX locale spelling normalized to the catalog shape, or `null` when malformed. */
const normalizeLocale = (raw: string): string | null => {
  const body = raw.split(/[.@]/, 1)[0] ?? "";
  const match = POSIX_LOCALE.exec(body);
  if (match === null) return null;
  const language = (match[1] ?? "").toLowerCase();
  const region = match[2];
  return region === undefined ? language : `${language}-${region.toUpperCase()}`;
};

/** One locale's base language — the segment before the first `-`, lowercased. */
const baseLanguageOf = (locale: string): string => {
  const dash = locale.indexOf("-");
  return (dash === -1 ? locale : locale.slice(0, dash)).toLowerCase();
};

/** The catalog a normalized request resolves to, or `null` when none matches. */
const matchCatalog = (requested: string, catalogs: readonly string[]): string | null => {
  for (const catalog of catalogs) {
    if (catalog === requested) return catalog;
  }
  const base = baseLanguageOf(requested);
  const shared = catalogs.filter((catalog) => baseLanguageOf(catalog) === base);
  if (shared.length === 0) return null;
  return [...shared].sort((left, right) => (left < right ? -1 : left > right ? 1 : 0))[0] ?? null;
};

/** The locale probe — reads one injected env view and answers a catalog name or `en`. */
export const localeOf = (env: HostEnv, catalogs: readonly string[]): string => {
  for (const key of LOCALE_ENV_KEYS) {
    const raw = env[key];
    if (raw === undefined || raw === "") continue;
    const requested = normalizeLocale(raw);
    if (requested === null) return FALLBACK_LOCALE;
    return matchCatalog(requested, catalogs) ?? FALLBACK_LOCALE;
  }
  return FALLBACK_LOCALE;
};
