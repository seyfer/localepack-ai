import { defaultLocale, generateLocaleStaticParams, locales, routing } from "@/i18n/routing";
import { describe, expect, it } from "vitest";

describe("i18n routing", () => {
  it("sets NEXT_LOCALE cookie path to / so locale persists across paths", () => {
    expect(routing.localeCookie).toEqual(
      expect.objectContaining({
        path: "/",
      }),
    );
  });

  it("uses as-needed locale prefix", () => {
    expect(routing.localePrefix).toBe("as-needed");
  });

  it("exports en as the default locale", () => {
    expect(defaultLocale).toBe("en");
  });

  it("exports locales array with en first", () => {
    expect(locales[0]).toBe("en");
    expect(locales.length).toBeGreaterThan(10);
  });
});

describe("generateLocaleStaticParams", () => {
  it("returns an object per locale with { locale } shape", () => {
    const params = generateLocaleStaticParams();
    expect(params).toHaveLength(locales.length);
    expect(params[0]).toEqual({ locale: "en" });
  });

  it("includes all supported locales", () => {
    const params = generateLocaleStaticParams();
    const codes = params.map(p => p.locale);
    expect(codes).toContain("de");
    expect(codes).toContain("ja");
    expect(codes).toContain("zh-CN");
  });
});
