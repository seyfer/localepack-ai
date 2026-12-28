import { isServerErrorCode, SERVER_ERROR_CODES, translateServerError } from "@/lib/server-errors";
import { describe, expect, it, vi } from "vitest";

describe("isServerErrorCode", () => {
  it("returns true for UPPER_SNAKE_CASE codes", () => {
    expect(isServerErrorCode("ORDER_NOT_FOUND")).toBe(true);
    expect(isServerErrorCode("FILE_REQUIRED")).toBe(true);
    expect(isServerErrorCode("PRICE_MISMATCH")).toBe(true);
  });

  it("returns true for all known SERVER_ERROR_CODES", () => {
    for (const code of SERVER_ERROR_CODES) {
      expect(isServerErrorCode(code)).toBe(true);
    }
  });

  it("returns false for lowercase or mixed-case strings", () => {
    expect(isServerErrorCode("order_not_found")).toBe(false);
    expect(isServerErrorCode("Order_Not_Found")).toBe(false);
    expect(isServerErrorCode("someErrorMessage")).toBe(false);
  });

  it("returns false for empty string and plain text", () => {
    expect(isServerErrorCode("")).toBe(false);
    expect(isServerErrorCode("Something went wrong")).toBe(false);
  });
});

describe("translateServerError", () => {
  const t = vi.fn((key: string) => `translated:${key}`);

  it("translates a known server error code via t()", () => {
    const result = translateServerError(t, "ORDER_NOT_FOUND");
    expect(t).toHaveBeenCalledWith("error.ORDER_NOT_FOUND");
    expect(result).toBe("translated:error.ORDER_NOT_FOUND");
  });

  it("returns fallback when t() throws for an unknown code", () => {
    const throwing = vi.fn(() => {
      throw new Error("missing key");
    });
    const result = translateServerError(throwing, "UNKNOWN_CODE", "fallback msg");
    expect(result).toBe("fallback msg");
  });

  it("returns the code itself when t() throws and no fallback provided", () => {
    const throwing = vi.fn(() => {
      throw new Error("missing key");
    });
    const result = translateServerError(throwing, "UNKNOWN_CODE");
    expect(result).toBe("UNKNOWN_CODE");
  });

  it("returns the raw message for non-code strings", () => {
    expect(translateServerError(t, "Something went wrong")).toBe("Something went wrong");
    expect(t).not.toHaveBeenCalledWith(expect.stringContaining("error.Something"));
  });

  it("returns fallback or t('error.UNKNOWN') for empty message", () => {
    expect(translateServerError(t, "", "custom fallback")).toBe("custom fallback");
    expect(translateServerError(t, "")).toBe("translated:error.UNKNOWN");
  });
});
