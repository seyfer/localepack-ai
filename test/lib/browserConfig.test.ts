import { browserConfigs, defaultBrowserConfig, type BrowserConfig } from "@/lib/browserConfig";
import { describe, expect, it } from "vitest";

const REQUIRED_FIELDS: (keyof BrowserConfig)[] = [
  "id",
  "name",
  "extensionTerm",
  "extensionTermSingular",
  "storeName",
  "path",
  "badge",
  "heroHighlight",
  "bestFor",
  "formatNote",
  "testimonialQuote",
  "otherBrowsers",
];

/** All browser IDs registered in allBrowsers array */
const ALL_BROWSER_IDS = ["chrome", "firefox", "edge", "opera", "safari", "nextjs"];

/** IDs that also have generic landing page configs */
const GENERIC_IDS = ["messages-json-translator", "webextension-localization"];

describe("browserConfigs", () => {
  it("should contain configs for chrome, firefox, safari, edge, opera", () => {
    expect(browserConfigs.chrome).toBeDefined();
    expect(browserConfigs.firefox).toBeDefined();
    expect(browserConfigs.safari).toBeDefined();
    expect(browserConfigs.edge).toBeDefined();
    expect(browserConfigs.opera).toBeDefined();
  });

  it("should contain configs for nextjs, messages-json-translator, webextension-localization", () => {
    expect(browserConfigs.nextjs).toBeDefined();
    expect(browserConfigs["messages-json-translator"]).toBeDefined();
    expect(browserConfigs["webextension-localization"]).toBeDefined();
  });

  it("should have unique ids", () => {
    const ids = Object.values(browserConfigs).map(c => c.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("should have required fields: name, id, path, otherBrowsers, etc.", () => {
    Object.values(browserConfigs).forEach(config => {
      REQUIRED_FIELDS.forEach(field => {
        expect(config).toHaveProperty(field);
        expect(config[field]).toBeDefined();
      });
      expect(Array.isArray(config.otherBrowsers)).toBe(true);
    });
  });

  it("every config should have a techSection with required fields", () => {
    Object.values(browserConfigs).forEach(config => {
      expect(config.techSection).toBeDefined();
      expect(config.techSection.i18nApi).toBeTruthy();
      expect(config.techSection.apiCall).toBeTruthy();
      expect(config.techSection.formatNote).toBeTruthy();
      expect(config.techSection.storeNote).toBeTruthy();
    });
  });

  it("nextjs config should reference next-intl in techSection", () => {
    const nextjs = browserConfigs.nextjs;
    expect(nextjs.techSection.i18nApi).toContain("next-intl");
    expect(nextjs.path).toBe("/nextjs");
  });
});

describe("defaultBrowserConfig", () => {
  it("should default to chrome config", () => {
    expect(defaultBrowserConfig).toBe(browserConfigs.chrome);
    expect(defaultBrowserConfig.id).toBe("chrome");
  });
});

describe("otherBrowsers", () => {
  it("should exclude current browser from results", () => {
    const chromeOthers = browserConfigs.chrome.otherBrowsers;
    const ids = chromeOthers.map(o => o.path);
    expect(ids).not.toContain("/");
    expect(chromeOthers.every(o => o.name && o.path)).toBe(true);
  });

  it("should return allBrowsers.length - 1 for each core browser", () => {
    const expectedCount = ALL_BROWSER_IDS.length - 1;
    ALL_BROWSER_IDS.forEach(id => {
      expect(browserConfigs[id].otherBrowsers.length).toBe(expectedCount);
    });
  });

  it("each config should have otherBrowsers with name and path", () => {
    Object.values(browserConfigs).forEach(config => {
      config.otherBrowsers.forEach(other => {
        expect(other).toHaveProperty("name");
        expect(other).toHaveProperty("path");
      });
    });
  });

  it("generic configs should also exclude themselves from otherBrowsers", () => {
    GENERIC_IDS.forEach(id => {
      const config = browserConfigs[id];
      const paths = config.otherBrowsers.map(o => o.path);
      expect(paths).not.toContain(config.path);
    });
  });
});
