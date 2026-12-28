import { getLanguageByCode, getLanguageName, SUPPORTED_LANGUAGES } from "@/lib/languages";
import { describe, expect, it } from "vitest";

describe("SUPPORTED_LANGUAGES", () => {
  it("should contain expected number of languages", () => {
    expect(SUPPORTED_LANGUAGES.length).toBeGreaterThan(40);
    expect(SUPPORTED_LANGUAGES.length).toBeLessThan(70);
  });

  it("should have unique language codes", () => {
    const codes = SUPPORTED_LANGUAGES.map(l => l.code);
    const unique = new Set(codes);
    expect(unique.size).toBe(codes.length);
  });

  it("should have code, name, nativeName for every language", () => {
    SUPPORTED_LANGUAGES.forEach(lang => {
      expect(lang).toHaveProperty("code");
      expect(lang).toHaveProperty("name");
      expect(lang).toHaveProperty("nativeName");
      expect(typeof lang.code).toBe("string");
      expect(typeof lang.name).toBe("string");
      expect(typeof lang.nativeName).toBe("string");
    });
  });
});

describe("getLanguageByCode", () => {
  it("should return language object for valid code", () => {
    const lang = getLanguageByCode("en");
    expect(lang).toBeDefined();
    expect(lang?.code).toBe("en");
    expect(lang?.name).toBe("English");
    expect(lang?.nativeName).toBe("English");
  });

  it("should return undefined for unknown code", () => {
    expect(getLanguageByCode("xx")).toBeUndefined();
  });

  it("should be case-sensitive", () => {
    expect(getLanguageByCode("EN")).toBeUndefined();
    expect(getLanguageByCode("en")).toBeDefined();
  });
});

describe("getLanguageName", () => {
  it("should return name for known code", () => {
    expect(getLanguageName("de")).toBe("German");
    expect(getLanguageName("fr")).toBe("French");
  });

  it("should return code itself when language not found", () => {
    expect(getLanguageName("xx")).toBe("xx");
  });
});
