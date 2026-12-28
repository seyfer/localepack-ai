import { defaultLocale } from "@/i18n/routing";
import {
  absoluteUrl,
  buildLocaleAlternates,
  buildLocaleSeo,
  localizedPath,
  toOpenGraphLocale,
} from "@/lib/seo/locale-alternates";
import { describe, expect, it } from "vitest";

describe("localizedPath", () => {
  it("uses no prefix for default locale", () => {
    expect(localizedPath(defaultLocale, "/")).toBe("/");
    expect(localizedPath(defaultLocale, "/privacy")).toBe("/privacy");
  });

  it("prefixes non-default locales", () => {
    expect(localizedPath("tr", "/")).toBe("/tr/");
    expect(localizedPath("tr", "/privacy")).toBe("/tr/privacy");
    expect(localizedPath("es-419", "/store-listing")).toBe("/es-419/store-listing");
  });
});

describe("buildLocaleAlternates", () => {
  it("sets self-referencing canonical and x-default to English URL", () => {
    const { canonical, languages } = buildLocaleAlternates("tr", "/privacy");
    expect(canonical).toBe("https://localepack.app/tr/privacy");
    expect(languages.tr).toBe("https://localepack.app/tr/privacy");
    expect(languages.en).toBe("https://localepack.app/privacy");
    expect(languages["x-default"]).toBe("https://localepack.app/privacy");
  });

  it("includes every configured locale in languages", () => {
    const { languages } = buildLocaleAlternates("en", "/guides");
    expect(Object.keys(languages).filter(k => k !== "x-default").length).toBeGreaterThan(50);
    expect(languages["x-default"]).toBe(absoluteUrl("/guides"));
  });
});

describe("buildLocaleSeo", () => {
  it("aligns openGraph url with canonical and sets og locale bundle", () => {
    const { alternates, openGraphHref } = buildLocaleSeo("de", "/guides/foo");
    expect(alternates.canonical).toBe("https://localepack.app/de/guides/foo");
    expect(openGraphHref.url).toBe(alternates.canonical);
    expect(openGraphHref.locale).toBe("de_DE");
    expect(openGraphHref.alternateLocale).toContain("en_US");
    expect(openGraphHref.alternateLocale).not.toContain("de_DE");
  });
});

describe("toOpenGraphLocale", () => {
  it("maps compound route locales to Open Graph tags", () => {
    expect(toOpenGraphLocale("pt-BR")).toBe("pt_BR");
    expect(toOpenGraphLocale("zh-CN")).toBe("zh_CN");
    expect(toOpenGraphLocale("es-419")).toBe("es_MX");
  });
});
