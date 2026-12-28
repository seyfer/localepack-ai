import { calculatePrice, getDefaultTargetLanguages } from "@/lib/checkout-utils";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { describe, expect, it } from "vitest";

describe("checkout utils", () => {
  it("excludes the source language from defaults", () => {
    const result = getDefaultTargetLanguages("en");
    expect(result).not.toContain("en");
    expect(result.length).toBe(SUPPORTED_LANGUAGES.length - 1);
  });

  it("uses url languages and filters out the source language", () => {
    expect(getDefaultTargetLanguages("en", "fr,es,en")).toEqual(["fr", "es"]);
  });

  it("returns null when price cannot be calculated", () => {
    expect(calculatePrice(null, ["fr"], false)).toBeNull();
    expect(
      calculatePrice({ tokenCount: 1, pricePerLanguage: 2, baseFee: 1 }, [], false),
    ).toBeNull();
  });

  it("applies minimum price and priority fee", () => {
    const base = calculatePrice({ tokenCount: 1, pricePerLanguage: 1, baseFee: 1 }, ["fr"], false);
    expect(base?.total).toBeCloseTo(9.99, 2);
    expect(base?.icuFee).toBe(0);

    const priority = calculatePrice(
      { tokenCount: 1, pricePerLanguage: 5, baseFee: 10 },
      ["fr", "es"],
      true,
    );
    expect(priority?.total).toBeCloseTo(25, 2);
    expect(priority?.priorityFee).toBeCloseTo(5, 2);
    expect(priority?.languageCount).toBe(2);
    expect(priority?.icuFee).toBe(0);
  });

  it("adds ICU complexity fee when hasICU is true", () => {
    const withICU = calculatePrice(
      { tokenCount: 1, pricePerLanguage: 5, baseFee: 10 },
      ["fr", "es"],
      false,
      true,
    );
    // baseFee(10) + pricePerLanguage(5)*2 + icuFee(5) = 25
    expect(withICU?.total).toBeCloseTo(25, 2);
    expect(withICU?.icuFee).toBe(5);
  });

  it("adds both ICU and priority fees", () => {
    const withBoth = calculatePrice(
      { tokenCount: 1, pricePerLanguage: 5, baseFee: 10 },
      ["fr", "es"],
      true,
      true,
    );
    // baseFee(10) + pricePerLanguage(5)*2 + priorityFee(5) + icuFee(5) = 30
    expect(withBoth?.total).toBeCloseTo(30, 2);
    expect(withBoth?.priorityFee).toBe(5);
    expect(withBoth?.icuFee).toBe(5);
  });

  it("applies ICU fee on top of minimum price", () => {
    const result = calculatePrice(
      { tokenCount: 1, pricePerLanguage: 1, baseFee: 1 },
      ["fr"],
      false,
      true,
    );
    // min(9.99) + icuFee(5) = 14.99
    expect(result?.total).toBeCloseTo(14.99, 2);
    expect(result?.icuFee).toBe(5);
  });
});
