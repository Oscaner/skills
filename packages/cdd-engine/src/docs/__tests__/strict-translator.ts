// packages/cdd-engine/src/docs/__tests__/strict-translator.ts
// The docs suites' shared strict translator fixture: a catalog lookup whose missing key
// throws instead of falling back to the key name, so an English sentence can never slip in
// as a key. One home for every docs suite so the lookup cannot drift between them.

import { CatalogLoader } from "../../locale/index.ts";
import { Messages } from "../../surface/words/messages.ts";
import type { Translate } from "../index.ts";

/** One strict translator for `locale` over the packaged catalogs: the locale's key set is
 *  read up front and any lookup outside it throws. */
export const strictTranslateOf = (
  locale: string,
  loader: CatalogLoader = new CatalogLoader(),
): Translate => {
  const read = loader.read(locale);
  if (read.kind !== "ok") throw new Error(`catalog ${locale} unreadable`);
  const keys = new Set(Object.keys(read.entries));
  const messages = Messages.of(locale, loader);
  return (key, params) => {
    if (!keys.has(key)) throw new Error(`missing catalog key: ${key}`);
    return messages.translate(key, params);
  };
};
