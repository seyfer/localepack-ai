import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { SITE_URL } from "@/lib/seo/site-url";
import { describe, expect, it } from "vitest";

describe("buildGuideArticleJsonLd", () => {
  it("sets @id and url to the locale-specific article URL", () => {
    const ld = buildGuideArticleJsonLd({
      locale: "ko",
      articlePath: "/guides/test-article",
      headline: "Test",
      datePublished: "2026-01-01",
      dateModified: "2026-01-02",
    });
    expect(ld["@id"]).toBe(`${SITE_URL}/ko/guides/test-article`);
    expect(ld.url).toBe(`${SITE_URL}/ko/guides/test-article`);
    expect(ld.headline).toBe("Test");
  });

  it("uses unprefixed path for default locale", () => {
    const ld = buildGuideArticleJsonLd({
      locale: "en",
      articlePath: "/guides/foo",
      headline: "Foo",
      datePublished: "2026-01-01",
      dateModified: "2026-01-01",
    });
    expect(ld.url).toBe(`${SITE_URL}/guides/foo`);
  });
});
