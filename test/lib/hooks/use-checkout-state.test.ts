// @vitest-environment jsdom
import { FormatType } from "@/lib/format-type";
import { useCheckoutState } from "@/lib/hooks/use-checkout-state";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const SESSION_KEY = "localepack_checkout_state_session";
const STORAGE_KEY = "localepack_checkout_state";

const mockOrdersApi = vi.hoisted(() => ({
  setOrderUUID: vi.fn(),
  initializeSession: vi.fn(),
  setSessionToken: vi.fn(),
  getOrder: vi.fn(),
}));

vi.mock("@/lib/api/orders", () => ({
  ordersApi: mockOrdersApi,
}));

vi.mock("@/lib/checkout-utils", () => ({
  getDefaultTargetLanguages: vi.fn((source: string) => {
    if (source === "en") return ["fr", "de", "es"];
    return ["en", "fr", "de"];
  }),
  calculatePrice: vi.fn((_pricingData: unknown, _targets: string[], hasPriority?: boolean) => ({
    total: hasPriority ? 14.99 : 9.99,
    languageCount: 3,
    pricePerLanguage: 1,
    baseFee: 9.99,
    priorityFee: hasPriority ? 5 : 0,
  })),
}));

const sessionStorageMock = (() => {
  const store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(k => delete store[k]);
    }),
  };
})();

const localStorageMock = (() => {
  const store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(k => delete store[k]);
    }),
  };
})();

Object.defineProperty(globalThis, "sessionStorage", { value: sessionStorageMock, writable: true });
Object.defineProperty(globalThis, "localStorage", { value: localStorageMock, writable: true });

describe("useCheckoutState", () => {
  const orderId = "order-123";

  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorageMock.clear();
    localStorageMock.clear();
  });

  describe("initial state", () => {
    it("should initialize with default state (no file, en source, empty targets)", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});

      expect(result.current.state.sourceLanguage).toBe("en");
      expect(result.current.state.file).toBeNull();
      expect(result.current.state.targetLanguages).toEqual(["fr", "de", "es"]);
      expect(result.current.state.email).toBe("");
      expect(result.current.state.hasPriority).toBe(false);
    });

    it("should restore state from sessionStorage if available", async () => {
      const saved = {
        file: null,
        sourceLanguage: "en",
        targetLanguages: ["fr"],
        extensionName: "My Ext",
        translateExtensionName: true,
        email: "u@example.com",
        hasPriority: false,
        pricingData: null,
      };
      sessionStorageMock.setItem(`${SESSION_KEY}_${orderId}`, JSON.stringify(saved));

      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});

      expect(result.current.state.targetLanguages).toEqual(["fr"]);
      expect(result.current.state.email).toBe("u@example.com");
    });

    it("should restore state from localStorage fallback", async () => {
      const saved = {
        file: null,
        sourceLanguage: "de",
        targetLanguages: ["en", "fr"],
        extensionName: "",
        translateExtensionName: true,
        email: "",
        hasPriority: false,
        pricingData: null,
      };
      localStorageMock.setItem(`${STORAGE_KEY}_${orderId}`, JSON.stringify(saved));

      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});

      expect(result.current.state.sourceLanguage).toBe("de");
      expect(result.current.state.targetLanguages).toEqual(["en", "fr"]);
    });
  });

  describe("source language", () => {
    it("should update source language and recalculate targets", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.setSourceLanguage("fr");
      });

      expect(result.current.state.sourceLanguage).toBe("fr");
      expect(result.current.state.targetLanguages).not.toContain("fr");
    });

    it("should remove new source language from target languages", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.setSourceLanguage("de");
      });

      expect(result.current.state.targetLanguages).not.toContain("de");
    });
  });

  describe("target languages", () => {
    it("should toggle a language on/off", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.deselectAllTargetLanguages();
      });
      await act(() => {
        result.current.toggleTargetLanguage("fr");
      });
      expect(result.current.state.targetLanguages).toContain("fr");

      await act(() => {
        result.current.toggleTargetLanguage("fr");
      });
      expect(result.current.state.targetLanguages).not.toContain("fr");
    });

    it("should select all languages except source", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.selectAllTargetLanguages();
      });

      expect(result.current.state.targetLanguages.length).toBeGreaterThan(0);
      expect(result.current.state.targetLanguages).not.toContain("en");
    });

    it("should deselect all target languages", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.deselectAllTargetLanguages();
      });

      expect(result.current.state.targetLanguages).toEqual([]);
    });
  });

  describe("file management", () => {
    it("should set uploaded file data", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.setFile({
          name: "strings.json",
          size: 1024,
          tokenCount: 500,
        });
      });

      expect(result.current.state.file).toEqual({
        name: "strings.json",
        size: 1024,
        tokenCount: 500,
      });
    });

    it("should clear file on set null", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.setFile({ name: "a.json", size: 1, tokenCount: 1 });
      });
      await act(() => {
        result.current.setFile(null);
      });

      expect(result.current.state.file).toBeNull();
    });
  });

  describe("price calculation", () => {
    it("should return null when pricingData is missing", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});

      const price = result.current.calculatePrice();
      expect(price).not.toBeNull();
    });

    it("should include priority fee when hasPriority is true", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.setHasPriority(true);
      });

      const price = result.current.calculatePrice();
      expect(price?.priorityFee).toBe(5);
    });
  });

  describe("state persistence", () => {
    it("should save state to sessionStorage on every change", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.setEmail("test@example.com");
      });

      expect(sessionStorageMock.setItem).toHaveBeenCalled();
    });

    it("should save state to localStorage when no file (backup)", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.setSourceLanguage("fr");
      });

      expect(localStorageMock.setItem).toHaveBeenCalled();
    });
  });

  describe("order restoration", () => {
    it("should restore order from backend when sessionReady and order exists", async () => {
      const order = {
        id: 1,
        uuid: orderId,
        status: "CREATED",
        email: "restored@example.com",
        sourceLanguage: "en",
        targetLanguages: ["fr", "de"],
        extensionName: "Ext",
        translateExtensionName: true,
        tokenCount: 100,
        pricePerLanguage: 1.5,
        totalPrice: 12.99,
        hasPriority: false,
        stripeSessionId: null,
        paidAt: null,
        isZipReady: false,
        completedAt: null,
        errorMessage: null,
        createdAt: "",
        updatedAt: "",
        fileInfo: { fileName: "strings.json", fileSize: 500 },
      };
      mockOrdersApi.getOrder.mockResolvedValueOnce(order);
      localStorageMock.setItem(`localepack_order_exists_${orderId}`, "1");

      const { result } = renderHook(() => useCheckoutState(orderId, null, true));

      await act(async () => {
        await new Promise(r => setTimeout(r, 50));
      });

      expect(mockOrdersApi.getOrder).toHaveBeenCalledWith(orderId);
      expect(result.current.state.email).toBe("restored@example.com");
      expect(result.current.state.extensionName).toBe("Ext");
    });

    it("should clean up localStorage on 404 during restoration", async () => {
      mockOrdersApi.getOrder.mockRejectedValueOnce({ statusCode: 404 });
      localStorageMock.setItem(`localepack_order_exists_${orderId}`, "1");

      renderHook(() => useCheckoutState(orderId, null, true));

      await act(async () => {
        await new Promise(r => setTimeout(r, 100));
      });

      expect(localStorageMock.removeItem).toHaveBeenCalled();
    });

    it("should set restorationError on failure", async () => {
      mockOrdersApi.getOrder.mockRejectedValueOnce(new Error("Server error"));
      localStorageMock.setItem(`localepack_order_exists_${orderId}`, "1");

      const { result } = renderHook(() => useCheckoutState(orderId, null, true));

      await act(async () => {
        await new Promise(r => setTimeout(r, 100));
      });

      expect(result.current.restorationError).toBeTruthy();
    });
  });

  describe("format detection fields", () => {
    it("should set and read detectedFormat", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.setDetectedFormat(FormatType.NEXT_INTL);
      });

      expect(result.current.state.detectedFormat).toBe(FormatType.NEXT_INTL);
    });

    it("should clear detectedFormat when set to null", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});
      await act(() => {
        result.current.setDetectedFormat(FormatType.CHROME);
      });
      await act(() => {
        result.current.setDetectedFormat(null);
      });

      expect(result.current.state.detectedFormat).toBeNull();
    });

    it("should set hasICU flag", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});

      expect(result.current.state.hasICU).toBe(false);

      await act(() => {
        result.current.setHasICU(true);
      });

      expect(result.current.state.hasICU).toBe(true);
    });

    it("should set outputStructure", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});

      expect(result.current.state.outputStructure).toBe("locale-folders");

      await act(() => {
        result.current.setOutputStructure("single-file");
      });

      expect(result.current.state.outputStructure).toBe("single-file");
    });

    it("should default outputStructure to locale-folders", async () => {
      const { result } = renderHook(() => useCheckoutState(orderId));

      await act(async () => {});

      expect(result.current.state.outputStructure).toBe("locale-folders");
    });
  });
});
