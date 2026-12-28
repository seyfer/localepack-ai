// @vitest-environment jsdom
import { OrdersApiClient } from "@/lib/api/orders";
import { beforeEach, describe, expect, it, vi } from "vitest";

const BASE = "http://test-api";

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(globalThis, "localStorage", {
  value: localStorageMock,
  writable: true,
});

describe("OrdersApiClient", () => {
  let mockFetch: ReturnType<typeof vi.fn>;
  let client: OrdersApiClient;

  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch = vi.fn();
    (globalThis as unknown as { fetch: typeof fetch }).fetch = mockFetch as typeof fetch;
    client = new OrdersApiClient(BASE);
  });

  describe("initializeSession", () => {
    it("should POST to /api/v1/session and return token + orderUUID", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            token: "jwt-123",
            orderUUID: "ord-456",
            expiresAt: "2099-01-01T00:00:00Z",
          }),
        headers: new Headers(),
      });

      const result = await client.initializeSession("ord-456");

      expect(result).toEqual({
        token: "jwt-123",
        orderUUID: "ord-456",
        expiresAt: "2099-01-01T00:00:00Z",
      });
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/api/v1/session`,
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ orderUUID: "ord-456" }),
        }),
      );
    });

    it("should store session token in memory via setSessionToken", async () => {
      client.setOrderUUID("ord-456");
      const headers = new Headers();
      headers.set("X-Session-Token", "stored-token");
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            token: "stored-token",
            orderUUID: "ord-456",
            expiresAt: "2099-01-01",
          }),
        headers,
      });

      await client.initializeSession("ord-456");

      // Verify token is stored in memory by making a follow-up request
      // that should include the Authorization header with the stored token
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ id: 1, uuid: "ord-456", status: "CREATED" }),
        headers: new Headers(),
      });

      await client.getOrder("ord-456");

      const [, fetchOptions] = mockFetch.mock.calls[1];
      expect(fetchOptions.headers["Authorization"]).toBe("Bearer stored-token");
    });

    it("should throw on network failure", async () => {
      mockFetch
        .mockRejectedValueOnce(new Error("Network error"))
        .mockRejectedValueOnce(new Error("Network error"))
        .mockRejectedValueOnce(new Error("Network error"));
      vi.useFakeTimers();
      let err: unknown;
      const promise = client.initializeSession("ord-456");
      promise.catch(e => {
        err = e;
      });
      await vi.advanceTimersByTimeAsync(1000);
      await vi.advanceTimersByTimeAsync(2000);
      await vi.advanceTimersByTimeAsync(4000);
      await vi.runAllTimersAsync();
      await promise.catch(() => {});
      vi.useRealTimers();
      expect(err).toMatchObject({
        message: "Network error. Please try again.",
        code: "NETWORK_ERROR",
      });
    });
  });

  describe("uploadFile", () => {
    beforeEach(() => {
      client.setOrderUUID("ord-1");
      client.setSessionToken("token-xyz");
    });

    it("should POST FormData with file to /api/v1/orders/upload", async () => {
      const file = new File(['{"key":"value"}'], "strings.json", { type: "application/json" });
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            success: true,
            tokenCount: 10,
            pricePerLanguage: 1.5,
            isValid: true,
          }),
        headers: new Headers(),
      });

      await client.uploadFile(file, "ord-1");

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/api/v1/orders/upload`,
        expect.objectContaining({
          method: "POST",
        }),
      );
      const call = mockFetch.mock.calls[0][1];
      expect(call.body).toBeInstanceOf(FormData);
      expect(call.headers).not.toHaveProperty("Content-Type");
    });

    it("should include Authorization header with session token", async () => {
      const file = new File([], "f.json", { type: "application/json" });
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({ success: true, isValid: true, tokenCount: 1, pricePerLanguage: 1 }),
        headers: new Headers(),
      });

      await client.uploadFile(file, "ord-1");

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer token-xyz",
          }),
        }),
      );
    });

    it("should return UploadResponse with tokenCount and pricePerLanguage", async () => {
      const file = new File([], "f.json", { type: "application/json" });
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            success: true,
            tokenCount: 100,
            pricePerLanguage: 2.5,
            isValid: true,
          }),
        headers: new Headers(),
      });

      const result = await client.uploadFile(file, "ord-1");

      expect(result.tokenCount).toBe(100);
      expect(result.pricePerLanguage).toBe(2.5);
    });
  });

  describe("checkout", () => {
    beforeEach(() => {
      client.setOrderUUID("ord-1");
      client.setSessionToken("token-xyz");
    });

    it("should POST checkout request with languages, email, priority flag", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            success: true,
            checkoutUrl: "https://checkout.stripe.com/xxx",
            sessionId: "cs_xxx",
          }),
        headers: new Headers(),
      });

      await client.checkout({
        orderUUID: "ord-1",
        email: "u@example.com",
        targetLanguages: ["fr", "de"],
        displayPrice: 12.99,
        hasPriority: true,
      });

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/api/v1/orders/checkout`,
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({
            orderUUID: "ord-1",
            email: "u@example.com",
            targetLanguages: ["fr", "de"],
            displayPrice: 12.99,
            hasPriority: true,
          }),
        }),
      );
    });

    it("should return checkoutUrl from response", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            success: true,
            checkoutUrl: "https://stripe.com/checkout/abc",
            sessionId: "cs_abc",
          }),
        headers: new Headers(),
      });

      const result = await client.checkout({
        orderUUID: "ord-1",
        email: "u@example.com",
        targetLanguages: ["fr"],
        displayPrice: 9.99,
        hasPriority: false,
      });

      expect(result.checkoutUrl).toBe("https://stripe.com/checkout/abc");
    });
  });

  describe("getTranslationStatus", () => {
    beforeEach(() => {
      client.setOrderUUID("ord-1");
      client.setSessionToken("token-xyz");
    });

    it("should GET translation status with session token", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            orderStatus: "IN_PROCESS",
            languages: [{ code: "fr", name: "French", status: "completed" }],
            completedLanguages: 1,
            totalLanguages: 3,
          }),
        headers: new Headers(),
      });

      await client.getTranslationsStatus("ord-1");

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/api/v1/orders/ord-1/translations-status`,
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer token-xyz",
          }),
        }),
      );
    });

    it("should return completion counts and language progress", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            orderStatus: "IN_PROCESS",
            languages: [
              { code: "fr", name: "French", status: "completed" },
              { code: "de", name: "German", status: "processing" },
            ],
            completedLanguages: 1,
            totalLanguages: 2,
          }),
        headers: new Headers(),
      });

      const result = await client.getTranslationsStatus("ord-1");

      expect(result.completedCount).toBe(1);
      expect(result.totalCount).toBe(2);
      expect(result.completionPercentage).toBe(50);
      expect(result.languages).toHaveLength(2);
    });
  });

  describe("request timeout", () => {
    it("should abort requests after 15s timeout", async () => {
      client.setOrderUUID("ord-1");
      let abortSignal: AbortSignal | null = null;
      mockFetch.mockImplementation((_url: string, opts: RequestInit) => {
        const signal = opts.signal as AbortSignal;
        abortSignal = signal;
        return new Promise<Response>((_, reject) => {
          const onAbort = () => {
            const err = new Error("Aborted");
            err.name = "AbortError";
            reject(err);
          };
          if (signal?.aborted) {
            onAbort();
            return;
          }
          signal?.addEventListener?.("abort", onAbort);
        });
      });

      vi.useFakeTimers();
      let err: unknown;
      const promise = client.initializeSession("ord-1");
      promise.catch(e => {
        err = e;
      });
      vi.advanceTimersByTime(15000);
      await vi.runAllTimersAsync();
      await promise.catch(() => {});
      vi.useRealTimers();
      expect(err).toMatchObject({
        code: "TIMEOUT",
        message: expect.stringContaining("timed out"),
      });
      expect((abortSignal as AbortSignal | null)?.aborted).toBe(true);
    }, 10000);
  });

  describe("401 refresh flow", () => {
    it("should refresh session token on 401 and retry original request", async () => {
      client.setOrderUUID("ord-1");
      client.setSessionToken("old-token");

      mockFetch
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ message: "Unauthorized" }),
          headers: new Headers(),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              token: "new-token",
              orderUUID: "ord-1",
              expiresAt: "2099-01-01",
            }),
          headers: new Headers(),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              orderStatus: "IN_PROCESS",
              languages: [],
              completedLanguages: 0,
              totalLanguages: 0,
            }),
          headers: new Headers(),
        });

      const result = await client.getTranslationsStatus("ord-1");

      expect(mockFetch).toHaveBeenCalledTimes(3);
      expect(result.orderStatus).toBe("IN_PROCESS");
    });

    it("should fail after refresh (re-init) is also rejected", async () => {
      client.setOrderUUID("ord-1");
      client.setSessionToken("old-token");
      mockFetch
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ message: "Unauthorized" }),
          headers: new Headers(),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ message: "Unauthorized" }),
          headers: new Headers(),
        });
      await expect(client.getTranslationsStatus("ord-1")).rejects.toMatchObject({
        statusCode: 401,
      });
    });

    it("should clear session token on refresh failure", async () => {
      client.setOrderUUID("ord-1");
      client.setSessionToken("old-token");
      mockFetch
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ message: "Unauthorized" }),
          headers: new Headers(),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ message: "Unauthorized" }),
          headers: new Headers(),
        });
      await expect(client.getTranslationsStatus("ord-1")).rejects.toMatchObject({
        statusCode: 401,
      });

      // After refresh failure, the session token should be cleared.
      // Verify by making a new request — it should NOT include the old Authorization header.
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ token: "new", orderUUID: "ord-1", expiresAt: "2099-01-01" }),
        headers: new Headers(),
      });
      await client.initializeSession("ord-1");
      const lastCallHeaders = mockFetch.mock.calls[mockFetch.mock.calls.length - 1][1].headers;
      expect(lastCallHeaders.Authorization).toBeUndefined();
    });
  });

  describe("retry with backoff", () => {
    it("should retry on network errors up to 3 times", async () => {
      client.setOrderUUID("ord-1");
      mockFetch
        .mockRejectedValueOnce(new Error("fetch failed"))
        .mockRejectedValueOnce(new Error("fetch failed"))
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              token: "t",
              orderUUID: "ord-1",
              expiresAt: "2099-01-01",
            }),
          headers: new Headers(),
        });

      vi.useFakeTimers();
      const promise = client.initializeSession("ord-1");
      await vi.advanceTimersByTimeAsync(1000);
      await vi.advanceTimersByTimeAsync(2000);
      const result = await promise;
      vi.useRealTimers();

      expect(result.token).toBe("t");
      expect(mockFetch).toHaveBeenCalledTimes(3);
    });

    it("should NOT retry on 4xx errors other than 401", async () => {
      client.setOrderUUID("ord-1");
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ message: "Bad request" }),
        headers: new Headers(),
      });

      await expect(client.initializeSession("ord-1")).rejects.toMatchObject({
        statusCode: 400,
      });
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it("should NOT retry on 5xx (only NETWORK_ERROR and TIMEOUT are retried)", async () => {
      client.setOrderUUID("ord-1");
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.resolve({ message: "Server error" }),
        headers: new Headers(),
      });

      await expect(client.initializeSession("ord-1")).rejects.toMatchObject({
        statusCode: 500,
      });
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  describe("getDownloadUrl", () => {
    beforeEach(() => {
      client.setOrderUUID("ord-1");
      client.setSessionToken("token-xyz");
    });

    it("should return signed download URL", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            downloadUrl: "https://storage.example.com/signed?token=abc",
            expiresAt: "2099-01-01",
            fileName: "localepack.zip",
          }),
        headers: new Headers(),
      });

      const result = await client.getDownloadUrl("ord-1");

      expect(result.signedUrl).toBe("https://storage.example.com/signed?token=abc");
      expect(result.fileName).toBe("localepack.zip");
    });

    it("should include session token in request", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            downloadUrl: "https://example.com/dl",
            expiresAt: "2099-01-01",
            fileName: "out.zip",
          }),
        headers: new Headers(),
      });

      await client.getDownloadUrl("ord-1");

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/api/v1/orders/ord-1/download`,
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer token-xyz",
          }),
        }),
      );
    });
  });

  describe("getZipStatus", () => {
    beforeEach(() => {
      client.setOrderUUID("ord-1");
      client.setSessionToken("token-xyz");
    });

    it("should return isZipReady and zipUrl when ready", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ isZipReady: true }),
        headers: new Headers(),
      });

      const result = await client.getZipStatus("ord-1");

      expect(result.isZipReady).toBe(true);
    });
  });

  describe("getOrder", () => {
    beforeEach(() => {
      client.setOrderUUID("ord-1");
      client.setSessionToken("token-xyz");
    });

    it("should GET order details for restoration", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            id: 1,
            uuid: "ord-1",
            status: "CREATED",
            email: "u@example.com",
            sourceLanguage: "en",
            targetLanguages: ["fr", "de"],
            extensionName: "My Ext",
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
            createdAt: "2025-01-01T00:00:00Z",
            updatedAt: "2025-01-01T00:00:00Z",
            fileInfo: { fileName: "strings.json", fileSize: 1024 },
          }),
        headers: new Headers(),
      });

      const result = await client.getOrder("ord-1");

      expect(result.uuid).toBe("ord-1");
      expect(result.email).toBe("u@example.com");
      expect(result.fileInfo?.fileName).toBe("strings.json");
    });
  });
});
