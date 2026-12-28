import sitemap from "@/app/sitemap";
import { defaultLocale, locales } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo/site-url";
import { describe, expect, it } from "vitest";

describe("sitemap", () => {
  const entries = sitemap();

  it("should return a non-empty array", () => {
    expect(entries.length).toBeGreaterThan(0);
  });

  it("should include the homepage with priority 1.0 (English, no prefix)", () => {
    const home = entries.find(e => e.url === `${SITE_URL}/`);
    expect(home).toBeDefined();
    expect(home!.priority).toBe(1.0);
  });

  it("should include localized homepages for non-default locales", () => {
    for (const locale of ["de", "fr", "ja", "zh-CN"]) {
      const url = `${SITE_URL}/${locale}/`;
      const match = entries.find(e => e.url === url);
      expect(match, `Missing homepage for locale ${locale}`).toBeDefined();
    }
  });

  it("should include all browser landing pages for English", () => {
    const expectedPaths = ["/firefox", "/edge", "/safari", "/opera", "/nextjs"];
    for (const path of expectedPaths) {
      const entry = entries.find(e => e.url === `${SITE_URL}${path}`);
      expect(entry, `Missing sitemap entry for ${path}`).toBeDefined();
    }
  });

  it("should include localized versions of landing pages", () => {
    const page = "/nextjs";
    for (const locale of ["de", "ru", "pt-BR"]) {
      const url = `${SITE_URL}/${locale}${page}`;
      const match = entries.find(e => e.url === url);
      expect(match, `Missing ${page} for locale ${locale}`).toBeDefined();
    }
  });

  it("should generate entries for all supported locales", () => {
    const homepages = entries.filter(
      e => e.url === `${SITE_URL}/` || /localepack\.app\/[a-z]/.test(e.url ?? ""),
    );
    expect(homepages.length).toBeGreaterThanOrEqual(locales.length);
  });

  it("should include the guides index for English and localized locales", () => {
    expect(entries.find(e => e.url === `${SITE_URL}/guides`)).toBeDefined();
    expect(entries.find(e => e.url === `${SITE_URL}/de/guides`)).toBeDefined();
  });

  it("should include all guide articles for every locale", () => {
    const guideArticleUrls = entries.filter(e => e.url?.match(/\/guides\/[^/]+$/));
    expect(guideArticleUrls.length).toBeGreaterThanOrEqual(6 * locales.length);
  });

  it("should include localized guide URLs", () => {
    const localizedGuides = entries.filter(e => {
      if (!e.url) return false;
      const path = new URL(e.url).pathname;
      return locales.some(
        loc =>
          loc !== defaultLocale &&
          (path === `/${loc}/guides` || path.startsWith(`/${loc}/guides/`)),
      );
    });
    expect(localizedGuides.length).toBeGreaterThan(50);
  });

  it("should include support, privacy, and terms pages", () => {
    for (const path of ["/support", "/privacy", "/terms"]) {
      expect(entries.find(e => e.url === `${SITE_URL}${path}`)).toBeDefined();
    }
  });

  it("should NOT include auth/dashboard/checkout routes", () => {
    const urls = entries.map(e => e.url);
    const forbidden = ["/dashboard", "/sign-in", "/sign-up", "/checkout", "/order", "/api"];
    for (const pattern of forbidden) {
      const match = urls.find(u => u?.includes(pattern));
      expect(match, `Sitemap should not contain ${pattern}`).toBeUndefined();
    }
  });

  it("should have all entries with valid URLs and priorities", () => {
    for (const entry of entries) {
      expect(entry.url).toMatch(/^https:\/\/localepack\.app\//);
      expect(entry.priority).toBeGreaterThanOrEqual(0);
      expect(entry.priority).toBeLessThanOrEqual(1);
      expect(entry.changeFrequency).toBeDefined();
    }
  });
});
