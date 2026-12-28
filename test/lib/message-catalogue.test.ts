import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { locales } from "@/i18n/routing";
import { browserConfigs } from "@/lib/browserConfig";
import { describe, expect, it } from "vitest";

/**
 * Guards the message catalogue against the failure modes that are silent at
 * runtime: `i18n/request.ts` deep-merges each locale over `en.json`, so a
 * missing key renders English instead of throwing, and it *replaces* arrays
 * wholesale, so a locale shipping an empty `platformNotes.items` makes that
 * whole section vanish with no error anywhere.
 */
interface PlatformNotesShape {
  title: string;
  intro: string;
  items: { heading: string; body: string }[];
  gotcha: string;
}

interface Catalogue {
  metadata?: { pages?: Record<string, Record<string, string>> };
  browserConfig?: Record<string, { platformNotes?: PlatformNotesShape }>;
}

const MESSAGES_DIR = join(process.cwd(), "messages");

const readCatalogue = (file: string) =>
  JSON.parse(readFileSync(join(MESSAGES_DIR, file), "utf8")) as Catalogue;

const en = readCatalogue("en.json");
const enPages = en.metadata?.pages ?? {};
const enBrowsers = en.browserConfig ?? {};

const localeFiles = readdirSync(MESSAGES_DIR).filter(
  file => file.endsWith(".json") && file !== "en.json" && !file.startsWith("_"),
);

/** Route locale -> message filename, mirroring `localeToMessageFile` in i18n/request.ts. */
const FILE_BY_LOCALE: Record<string, string> = {
  "es-419": "es_419",
  "pt-BR": "pt_BR",
  "pt-PT": "pt_PT",
  "zh-CN": "zh_CN",
  "zh-TW": "zh_TW",
};

const TITLE_SUFFIX = " | LocalePack";

describe("message catalogue", () => {
  it("ships a message file for every configured locale", () => {
    const missing = locales
      .filter(locale => locale !== "en")
      .filter(locale => !localeFiles.includes(`${FILE_BY_LOCALE[locale] ?? locale}.json`));
    expect(missing).toEqual([]);
  });

  describe("metadata.pages", () => {
    it("exists with an entry per landing page", () => {
      expect(Object.keys(enPages).length).toBeGreaterThan(0);
    });

    it.each(Object.keys(enPages))("%s defines all four metadata fields", key => {
      const entry = enPages[key];
      for (const field of ["title", "description", "ogTitle", "ogDescription"]) {
        expect(typeof entry[field], `${key}.${field}`).toBe("string");
        expect(entry[field].length, `${key}.${field} must not be empty`).toBeGreaterThan(0);
      }
    });

    // Titles get "| LocalePack" appended by the root layout's title.template.
    // Non-English copy typically runs 20-35% longer, so English needs headroom.
    it.each(Object.keys(enPages))("%s stays within SERP snippet limits", key => {
      const entry = enPages[key];
      expect(entry.title.length + TITLE_SUFFIX.length, `${key}.title`).toBeLessThanOrEqual(60);
      expect(entry.description.length, `${key}.description`).toBeLessThanOrEqual(160);
    });

    it("titles do not repeat the brand suffix the layout template appends", () => {
      const offenders = Object.entries(enPages)
        .filter(([, entry]) => entry.title.includes("| LocalePack"))
        .map(([key]) => key);
      expect(offenders).toEqual([]);
    });
  });

  describe("browserConfig.platformNotes", () => {
    const ids = Object.keys(enBrowsers).filter(id => enBrowsers[id].platformNotes);

    it("covers every browser landing page", () => {
      const withNotes = new Set(ids);
      const landingIds = Object.keys(browserConfigs).filter(id => id !== "nextjs");
      expect(landingIds.filter(id => !withNotes.has(id))).toEqual([]);
    });

    it.each(ids)("%s has a well-formed items array in en.json", id => {
      const notes = enBrowsers[id].platformNotes!;
      expect(Array.isArray(notes.items), `${id}.items must be an array`).toBe(true);
      expect(notes.items.length).toBeGreaterThan(0);
      for (const item of notes.items) {
        expect(typeof item.heading).toBe("string");
        expect(typeof item.body).toBe("string");
      }
    });

    // A locale that overrides items with a shorter or empty array silently
    // truncates the rendered section, because deepMerge replaces arrays.
    it.each(localeFiles)("%s does not truncate any platformNotes.items array", file => {
      const localeBrowsers = readCatalogue(file).browserConfig;
      if (!localeBrowsers) return;

      for (const id of ids) {
        const items = localeBrowsers[id]?.platformNotes?.items;
        if (items === undefined) continue; // absent -> English fallback, which is fine
        expect(Array.isArray(items), `${file} ${id}.items must be an array`).toBe(true);
        expect(items.length, `${file} ${id}.items length`).toBe(
          enBrowsers[id].platformNotes!.items.length,
        );
      }
    });
  });
});
