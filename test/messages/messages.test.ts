import fs from "fs";
import path from "path";

import { IntlMessageFormat } from "intl-messageformat";
import { describe, expect, it } from "vitest";

/**
 * Validates that all leaf strings in messages/en.json are valid ICU
 * message syntax parseable by next-intl (which uses intl-messageformat).
 *
 * This catches issues like unescaped curly braces that would cause
 * FORMATTING_ERROR or MALFORMED_ARGUMENT at runtime.
 */
describe("messages/en.json", () => {
  const messagesPath = path.resolve(process.cwd(), "messages/en.json");
  const raw = fs.readFileSync(messagesPath, "utf-8");

  it("should be valid JSON", () => {
    expect(() => JSON.parse(raw)).not.toThrow();
  });

  const messages = JSON.parse(raw);

  /**
   * Recursively collect all leaf string values with their dot-notation key path.
   */
  function collectLeafStrings(
    obj: Record<string, unknown>,
    prefix = "",
  ): Array<{ key: string; value: string }> {
    const results: Array<{ key: string; value: string }> = [];
    for (const [k, v] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}.${k}` : k;
      if (typeof v === "string") {
        results.push({ key: fullKey, value: v });
      } else if (typeof v === "object" && v !== null && !Array.isArray(v)) {
        results.push(...collectLeafStrings(v as Record<string, unknown>, fullKey));
      }
    }
    return results;
  }

  const leafStrings = collectLeafStrings(messages);

  it("should have leaf strings to validate", () => {
    expect(leafStrings.length).toBeGreaterThan(0);
  });

  /**
   * Known ICU variables used in messages, mapped by key pattern.
   * Provides dummy values so IntlMessageFormat can fully format the string.
   */
  function getDummyValues(key: string, value: string): Record<string, unknown> {
    const dummyMap: Record<string, Record<string, unknown>> = {
      "common.localesCount": { count: 52 },
      "common.copyright": { year: 2026 },
      "pricing.languageStep.selectedCount": { selected: 5, total: 52 },
      "checkout.fileUpload.success": {
        fileName: "messages.json",
        tokenCount: 100,
      },
      "checkout.targetLanguages.selectedCount": { selected: 5, total: 52 },
      "checkout.payment.payButtonWithPrice": { price: "9.99" },
      "checkout.outputStructure.singleFileDesc": { locale: "de" },
      "checkout.outputStructure.localeFoldersDesc": { locale: "de" },
      "order.progress.count": { completed: 10, total: 52 },
      "order.download.zipContains.files": { count: 52 },
      "exampleModal.moreFolders": { count: 48 },
      "nextjs.pricing.languageStep.selectedCount": { selected: 5, total: 52 },
      "nextjs.howItWorks.steps.downloadTranslations.description": {
        lang: "de",
      },
    };

    if (dummyMap[key]) return dummyMap[key];

    // Auto-extract simple {varName} placeholders and provide dummy string values
    const autoValues: Record<string, unknown> = {};
    for (const [, name] of value.matchAll(/\{(\w+)\}/g)) {
      autoValues[name] = "dummy";
    }
    return autoValues;
  }

  describe("all leaf strings should be valid ICU message syntax", () => {
    it.each(leafStrings)("$key", ({ key, value }) => {
      let msg: IntlMessageFormat;
      try {
        msg = new IntlMessageFormat(value, "en");
      } catch (e) {
        throw new Error(
          `Invalid ICU syntax for "${key}":\n  Value: ${value}\n  Error: ${(e as Error).message}`,
        );
      }

      // Also verify it can be formatted without runtime errors
      const dummyValues = getDummyValues(key, value);
      try {
        msg.format(dummyValues);
      } catch (e) {
        throw new Error(
          `Formatting error for "${key}" (missing variable?):\n  Value: ${value}\n  Error: ${(e as Error).message}`,
        );
      }
    });
  });
});

/**
 * Every locale file must parse too. Translators sometimes wrap a literal
 * placeholder like `{name}` in "…" or ''…'' instead of ICU's '…' escape, which
 * breaks the message at runtime for that locale only.
 */
describe("messages/<locale>.json ICU syntax", () => {
  const messagesDir = path.resolve(process.cwd(), "messages");
  const localeFiles = fs
    .readdirSync(messagesDir)
    .filter(file => file.endsWith(".json") && !file.startsWith("_"));

  function collectStrings(obj: Record<string, unknown>, prefix = ""): Array<[string, string]> {
    return Object.entries(obj).flatMap(([k, v]): Array<[string, string]> => {
      const key = prefix ? `${prefix}.${k}` : k;
      if (typeof v === "string") return [[key, v]];
      if (typeof v === "object" && v !== null && !Array.isArray(v)) {
        return collectStrings(v as Record<string, unknown>, key);
      }
      return [];
    });
  }

  it.each(localeFiles)("%s", file => {
    const messages = JSON.parse(fs.readFileSync(path.join(messagesDir, file), "utf-8"));
    const invalid = collectStrings(messages).flatMap(([key, value]) => {
      try {
        new IntlMessageFormat(value, "en");
        return [];
      } catch (e) {
        return [`${key}: ${(e as Error).message}`];
      }
    });
    expect(invalid).toEqual([]);
  });
});
