import {
  generateBlogArticleBreadcrumbList,
  generateBrowserBreadcrumbList,
  generatePageBreadcrumbList,
} from "@/lib/seo/breadcrumbs";
import { describe, expect, it } from "vitest";

const SITE_URL = "https://localepack.app";

describe("generateBrowserBreadcrumbList", () => {
  it("should create a 2-item breadcrumb for known browser ids", () => {
    const result = generateBrowserBreadcrumbList("firefox");
    expect(result["@context"]).toBe("https://schema.org");
    expect(result["@type"]).toBe("BreadcrumbList");
    expect(result.itemListElement).toHaveLength(2);
    expect(result.itemListElement[0].position).toBe(1);
    expect(result.itemListElement[0].item.name).toBe("Home");
    expect(result.itemListElement[1].position).toBe(2);
    expect(result.itemListElement[1].item["@id"]).toBe(`${SITE_URL}/firefox`);
    expect(result.itemListElement[1].item.name).toBe("Firefox Add-ons Localization");
  });

  it("should use root path for chrome (homepage)", () => {
    const result = generateBrowserBreadcrumbList("chrome");
    expect(result.itemListElement[1].item["@id"]).toBe(SITE_URL);
    expect(result.itemListElement[1].item.name).toBe("Chrome Extensions Localization");
  });

  it("should fall back to 'Extensions' label for unknown browser id", () => {
    const result = generateBrowserBreadcrumbList("unknown-browser");
    expect(result.itemListElement[1].item.name).toBe("Extensions Localization");
    expect(result.itemListElement[1].item["@id"]).toBe(`${SITE_URL}/unknown-browser`);
  });

  it("should produce valid positions (1-based sequential)", () => {
    const result = generateBrowserBreadcrumbList("edge");
    const positions = result.itemListElement.map(el => el.position);
    expect(positions).toEqual([1, 2]);
  });

  it("should use 'Vue.js Apps Localization' label for vue id", () => {
    const result = generateBrowserBreadcrumbList("vue");
    expect(result.itemListElement[1].item.name).toBe("Vue.js Apps Localization");
    expect(result.itemListElement[1].item["@id"]).toBe(`${SITE_URL}/vue`);
  });
});

describe("generateBlogArticleBreadcrumbList", () => {
  it("should create a 3-item breadcrumb: Home > Guides > Article (default locale URLs)", () => {
    const result = generateBlogArticleBreadcrumbList("Test Article", "/guides/test-article");
    expect(result.itemListElement).toHaveLength(3);
    expect(result.itemListElement[0].item.name).toBe("Home");
    expect(result.itemListElement[0].item["@id"]).toBe(`${SITE_URL}/`);
    expect(result.itemListElement[1].item.name).toBe("Guides");
    expect(result.itemListElement[1].item["@id"]).toBe(`${SITE_URL}/guides`);
    expect(result.itemListElement[2].item.name).toBe("Test Article");
    expect(result.itemListElement[2].item["@id"]).toBe(`${SITE_URL}/guides/test-article`);
  });

  it("should prefix breadcrumb @id with locale when not default", () => {
    const result = generateBlogArticleBreadcrumbList(
      "Test Article",
      "/guides/test-article",
      undefined,
      "de",
    );
    expect(result.itemListElement[0].item["@id"]).toBe(`${SITE_URL}/de/`);
    expect(result.itemListElement[1].item["@id"]).toBe(`${SITE_URL}/de/guides`);
    expect(result.itemListElement[2].item["@id"]).toBe(`${SITE_URL}/de/guides/test-article`);
  });

  it("should produce sequential positions 1-2-3", () => {
    const result = generateBlogArticleBreadcrumbList("A", "/guides/a");
    expect(result.itemListElement.map(el => el.position)).toEqual([1, 2, 3]);
  });
});

describe("generatePageBreadcrumbList", () => {
  it("should create a 2-item breadcrumb: Home > Page", () => {
    const result = generatePageBreadcrumbList("Support", "/support");
    expect(result.itemListElement).toHaveLength(2);
    expect(result.itemListElement[0].item.name).toBe("Home");
    expect(result.itemListElement[1].item.name).toBe("Support");
    expect(result.itemListElement[1].item["@id"]).toBe(`${SITE_URL}/support`);
  });

  it("should produce valid schema.org structure", () => {
    const result = generatePageBreadcrumbList("Privacy", "/privacy");
    expect(result["@context"]).toBe("https://schema.org");
    expect(result["@type"]).toBe("BreadcrumbList");
    expect(result.itemListElement.every(el => el["@type"] === "ListItem")).toBe(true);
  });
});
