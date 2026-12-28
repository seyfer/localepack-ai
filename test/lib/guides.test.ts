import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { getGuides, getRelatedGuides, GUIDES, RELATED_GUIDES_BY_PAGE } from "@/lib/guides";
import { describe, expect, it } from "vitest";

/**
 * Guards the guide registry and the landing-page -> guide link graph.
 *
 * Two failure modes here are silent at runtime and invisible in review:
 *   1. A slug typo in RELATED_GUIDES_BY_PAGE. `getGuides` drops unknown slugs by
 *      design (one missing card beats a crashed landing page), so a typo shows up
 *      only as a quietly shorter list.
 *   2. A newly added guide that nothing links to. That is exactly the orphan
 *      problem this map was introduced to fix, and it re-appears every time a
 *      guide is added without touching the map.
 */
const GUIDES_DIR = join(process.cwd(), "app", "[locale]", "guides");

const guideDirs = readdirSync(GUIDES_DIR).filter(entry => {
  if (entry.startsWith(".") || entry.startsWith("_")) return false;
  return statSync(join(GUIDES_DIR, entry)).isDirectory();
});

/** Landing routes that render <RelatedGuides />. Kept in sync by the test below. */
const LANDING_ROUTES = [
  "/",
  "/firefox",
  "/edge",
  "/opera",
  "/safari",
  "/webextension-localization",
  "/messages-json-translator",
  "/store-listing",
  "/nextjs",
  "/i18next",
  "/react-i18next",
  "/vue",
  "/react-native",
];

describe("guide registry", () => {
  it("has an entry for every guide directory on disk", () => {
    const registered = new Set(GUIDES.map(g => g.slug));
    expect(guideDirs.filter(dir => !registered.has(dir))).toEqual([]);
  });

  it("has no entry pointing at a directory that does not exist", () => {
    const onDisk = new Set(guideDirs);
    expect(GUIDES.map(g => g.slug).filter(slug => !onDisk.has(slug))).toEqual([]);
  });

  it("has no duplicate slugs", () => {
    const seen = new Set<string>();
    const dupes = GUIDES.map(g => g.slug).filter(slug => !seen.add(slug));
    expect(dupes).toEqual([]);
  });
});

describe("landing page -> guide links", () => {
  it("covers every landing route", () => {
    const mapped = Object.keys(RELATED_GUIDES_BY_PAGE);
    expect(LANDING_ROUTES.filter(route => !mapped.includes(route))).toEqual([]);
  });

  it("has no route in the map that is not a known landing route", () => {
    const known = new Set(LANDING_ROUTES);
    expect(Object.keys(RELATED_GUIDES_BY_PAGE).filter(r => !known.has(r))).toEqual([]);
  });

  // A typo would be silently dropped by getGuides, so compare counts.
  it.each(Object.entries(RELATED_GUIDES_BY_PAGE))(
    "%s resolves every slug it declares",
    (path, slugs) => {
      expect(getGuides(slugs).length, `${path} has an unknown or unpublished slug`).toBe(
        slugs.length,
      );
    },
  );

  it.each(LANDING_ROUTES)("%s renders at least three guides", route => {
    expect(getRelatedGuides(route).length).toBeGreaterThanOrEqual(3);
  });

  /**
   * The point of the whole exercise: a guide nothing links to gets no internal
   * authority. Landing pages are the strongest internal linkers we have, so every
   * guide must be reachable from at least one of them.
   */
  it("leaves no guide orphaned", () => {
    const linked = new Set(Object.values(RELATED_GUIDES_BY_PAGE).flat());
    const orphans = GUIDES.filter(g => g.published && !linked.has(g.slug)).map(g => g.slug);
    expect(orphans, "add these to RELATED_GUIDES_BY_PAGE in lib/guides.ts").toEqual([]);
  });
});

describe("RelatedGuides wiring", () => {
  const componentFor: Record<string, string> = {
    "/nextjs": "components/nextjs/NextjsLandingPage.tsx",
    "/i18next": "components/i18next/I18nextLandingPage.tsx",
    "/vue": "components/vue/VueLandingPage.tsx",
    "/react-i18next": "components/react-i18next/ReactI18nextLandingPage.tsx",
    "/react-native": "components/react-native/ReactNativeLandingPage.tsx",
    "/store-listing": "components/landing/store-listing/StoreListingLandingPage.tsx",
  };

  it.each(Object.entries(componentFor))("%s actually renders <RelatedGuides>", (path, file) => {
    const src = readFileSync(join(process.cwd(), file), "utf8");
    expect(src).toContain(`<RelatedGuides path="${path}" />`);
  });

  // The other seven routes share BrowserLandingPage, which passes config.path through.
  it("BrowserLandingPage renders RelatedGuides from the config path", () => {
    const src = readFileSync(
      join(process.cwd(), "components/landing/BrowserLandingPage.tsx"),
      "utf8",
    );
    expect(src).toContain("<RelatedGuides path={config.path} />");
  });
});
