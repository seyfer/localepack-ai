import {
  FORMAT_UI_CONFIG,
  FormatType,
  getFormatUIConfig,
  isChromeLikeFormat,
} from "@/lib/format-type";
import { describe, expect, it } from "vitest";

describe("FORMAT_UI_CONFIG", () => {
  it("has an entry for every FormatType enum value", () => {
    const enumValues = Object.values(FormatType);
    for (const val of enumValues) {
      expect(FORMAT_UI_CONFIG[val]).toBeDefined();
    }
  });

  it("chrome and store_listing use message shape with locale-folders", () => {
    expect(FORMAT_UI_CONFIG[FormatType.CHROME]).toEqual({
      usesMessageShape: true,
      defaultOutputStructure: "locale-folders",
    });
    expect(FORMAT_UI_CONFIG[FormatType.STORE_LISTING]).toEqual({
      usesMessageShape: true,
      defaultOutputStructure: "locale-folders",
    });
  });

  it("next-intl, react-i18next, i18next, simple-json use single-file without message shape", () => {
    const singleFileFormats = [
      FormatType.NEXT_INTL,
      FormatType.REACT_I18NEXT,
      FormatType.I18NEXT,
      FormatType.SIMPLE_JSON,
    ];
    for (const fmt of singleFileFormats) {
      expect(FORMAT_UI_CONFIG[fmt].usesMessageShape).toBe(false);
      expect(FORMAT_UI_CONFIG[fmt].defaultOutputStructure).toBe("single-file");
    }
  });

  it("vue-i18n uses single-file without message shape", () => {
    expect(FORMAT_UI_CONFIG[FormatType.VUE_I18N].usesMessageShape).toBe(false);
    expect(FORMAT_UI_CONFIG[FormatType.VUE_I18N].defaultOutputStructure).toBe("single-file");
  });
});

describe("getFormatUIConfig", () => {
  it("returns correct config for each known format type", () => {
    expect(getFormatUIConfig(FormatType.CHROME).usesMessageShape).toBe(true);
    expect(getFormatUIConfig(FormatType.NEXT_INTL).usesMessageShape).toBe(false);
    expect(getFormatUIConfig(FormatType.NEXT_INTL).defaultOutputStructure).toBe("single-file");
  });

  it("falls back to CHROME config for null", () => {
    expect(getFormatUIConfig(null)).toEqual(FORMAT_UI_CONFIG[FormatType.CHROME]);
  });

  it("falls back to CHROME config for undefined", () => {
    expect(getFormatUIConfig(undefined)).toEqual(FORMAT_UI_CONFIG[FormatType.CHROME]);
  });

  it("falls back to CHROME config for unknown string", () => {
    expect(getFormatUIConfig("unknown-format")).toEqual(FORMAT_UI_CONFIG[FormatType.CHROME]);
  });

  it("accepts raw string values matching enum", () => {
    expect(getFormatUIConfig("next-intl")).toEqual(FORMAT_UI_CONFIG[FormatType.NEXT_INTL]);
    expect(getFormatUIConfig("chrome")).toEqual(FORMAT_UI_CONFIG[FormatType.CHROME]);
  });

  it("returns correct config for vue-i18n", () => {
    expect(getFormatUIConfig(FormatType.VUE_I18N).usesMessageShape).toBe(false);
    expect(getFormatUIConfig(FormatType.VUE_I18N).defaultOutputStructure).toBe("single-file");
    expect(getFormatUIConfig("vue-i18n")).toEqual(FORMAT_UI_CONFIG[FormatType.VUE_I18N]);
  });
});

describe("isChromeLikeFormat", () => {
  it("returns true for chrome and store_listing", () => {
    expect(isChromeLikeFormat(FormatType.CHROME)).toBe(true);
    expect(isChromeLikeFormat(FormatType.STORE_LISTING)).toBe(true);
    expect(isChromeLikeFormat("chrome")).toBe(true);
  });

  it("returns false for non-chrome formats", () => {
    expect(isChromeLikeFormat(FormatType.NEXT_INTL)).toBe(false);
    expect(isChromeLikeFormat(FormatType.REACT_I18NEXT)).toBe(false);
    expect(isChromeLikeFormat(FormatType.I18NEXT)).toBe(false);
    expect(isChromeLikeFormat(FormatType.SIMPLE_JSON)).toBe(false);
    expect(isChromeLikeFormat(FormatType.VUE_I18N)).toBe(false);
  });

  it("returns true (chrome fallback) for null/undefined/unknown", () => {
    expect(isChromeLikeFormat(null)).toBe(true);
    expect(isChromeLikeFormat(undefined)).toBe(true);
    expect(isChromeLikeFormat("bogus")).toBe(true);
  });
});
