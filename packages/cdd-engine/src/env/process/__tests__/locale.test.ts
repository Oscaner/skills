// packages/cdd-engine/src/env/process/__tests__/locale.test.ts
// The locale probe's pins: one injected env view answers the requested catalog, in the
// declared order, with POSIX normalization and exact → base-language → `en` matching.

import { afterEach, describe, expect, it, vi } from "vitest";
import { localeOf } from "../locale.ts";

const CATALOGS = ["en", "zh-CN", "zh-TW", "ja"] as const;

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("the locale probe", () => {
  it("reads CDD_LOCALE → LC_ALL → LC_MESSAGES → LANG, the first non-empty winning", () => {
    expect(
      localeOf(
        {
          CDD_LOCALE: "ja",
          LC_ALL: "zh_CN.UTF-8",
          LC_MESSAGES: "zh_TW.UTF-8",
          LANG: "en_US.UTF-8",
        },
        CATALOGS,
      ),
    ).toBe("ja");
    expect(
      localeOf(
        {
          LC_ALL: "zh_CN.UTF-8",
          LC_MESSAGES: "zh_TW.UTF-8",
          LANG: "en_US.UTF-8",
        },
        CATALOGS,
      ),
    ).toBe("zh-CN");
    expect(
      localeOf(
        {
          LC_MESSAGES: "zh_TW.UTF-8",
          LANG: "en_US.UTF-8",
        },
        CATALOGS,
      ),
    ).toBe("zh-TW");
    expect(localeOf({ LANG: "zh_CN.UTF-8" }, CATALOGS)).toBe("zh-CN");
  });

  it("skips unset and empty values and keeps going down the order", () => {
    expect(
      localeOf({ CDD_LOCALE: "", LC_ALL: "", LC_MESSAGES: "", LANG: "zh_CN.UTF-8" }, CATALOGS),
    ).toBe("zh-CN");
    expect(localeOf({ CDD_LOCALE: "", LANG: "zh_TW.UTF-8" }, CATALOGS)).toBe("zh-TW");
  });

  it("normalizes POSIX spellings (underscore → hyphen, encoding dropped, case folded)", () => {
    expect(localeOf({ LANG: "zh_CN.UTF-8" }, CATALOGS)).toBe("zh-CN");
    expect(localeOf({ LANG: "ZH_cn.UTF-8" }, CATALOGS)).toBe("zh-CN");
    expect(localeOf({ LANG: "zh-TW" }, CATALOGS)).toBe("zh-TW");
    expect(localeOf({ LANG: "en_US.UTF-8" }, CATALOGS)).toBe("en");
    expect(localeOf({ LANG: "ja_JP.UTF-8@euro" }, CATALOGS)).toBe("ja");
  });

  it("prefers an exact region, then the code-unit-first catalog sharing the base language", () => {
    const catalogs = ["zh-TW", "zh-CN", "en"] as const;
    expect(localeOf({ LANG: "zh_TW.UTF-8" }, catalogs)).toBe("zh-TW");
    expect(localeOf({ LANG: "zh_CN.UTF-8" }, catalogs)).toBe("zh-CN");
    expect(localeOf({ LANG: "zh" }, catalogs)).toBe("zh-CN");
    expect(localeOf({ LANG: "zh_HK.UTF-8" }, catalogs)).toBe("zh-CN");
    expect(localeOf({ LANG: "zh" }, ["zh-TW", "zh-CN", "en"])).toBe("zh-CN");
  });

  it("answers en for unsupported, malformed or unset locales without falling back", () => {
    expect(localeOf({}, CATALOGS)).toBe("en");
    expect(localeOf({ LANG: "fr_FR.UTF-8" }, CATALOGS)).toBe("en");
    expect(localeOf({ LANG: "C" }, CATALOGS)).toBe("en");
    expect(localeOf({ LANG: "POSIX" }, CATALOGS)).toBe("en");
    expect(localeOf({ LANG: "zh_CN_X.UTF-8" }, CATALOGS)).toBe("en");
    expect(localeOf({ LANG: "!!!" }, CATALOGS)).toBe("en");
    // No fallback to a lower-priority variable once a value is chosen.
    expect(localeOf({ CDD_LOCALE: "fr", LANG: "zh_CN.UTF-8" }, CATALOGS)).toBe("en");
    expect(localeOf({ LC_ALL: "C", LANG: "zh_CN.UTF-8" }, CATALOGS)).toBe("en");
    expect(localeOf({ CDD_LOCALE: "!!!", LANG: "zh_CN.UTF-8" }, CATALOGS)).toBe("en");
  });

  it("reads only the injected env view, never the real process environment", () => {
    vi.stubEnv("LANG", "zh_CN.UTF-8");
    vi.stubEnv("LC_ALL", "zh_CN.UTF-8");
    vi.stubEnv("CDD_LOCALE", "zh-CN");
    expect(localeOf({}, CATALOGS)).toBe("en");
    expect(localeOf({ LANG: "ja_JP.UTF-8" }, CATALOGS)).toBe("ja");
  });
});
