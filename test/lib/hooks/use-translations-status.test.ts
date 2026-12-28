// @vitest-environment jsdom
import { useTranslationsStatus } from "@/lib/hooks/use-translations-status";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockOrdersApi = vi.hoisted(() => ({
  setOrderUUID: vi.fn(),
  setSessionToken: vi.fn(),
  getTranslationStatus: vi.fn(),
  getTranslationsStatus: vi.fn(),
  getZipStatus: vi.fn(),
  getDownloadUrl: vi.fn(),
  initializeSession: vi.fn().mockResolvedValue({
    token: "mock-token",
    orderUUID: "order-123",
    expiresAt: "2099-01-01T00:00:00.000Z",
  }),
}));

vi.mock("@/lib/api/orders", () => ({
  ordersApi: mockOrdersApi,
}));

describe("useTranslationsStatus", () => {
  const orderId = "order-123";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("polling — translation phase", () => {
    it("should poll translation status and update completedCount", async () => {
      vi.useRealTimers();
      mockOrdersApi.getTranslationsStatus.mockResolvedValueOnce({
        orderStatus: "COMPLETED",
        languages: [
          { code: "fr", name: "French", status: "completed" },
          { code: "de", name: "German", status: "completed" },
        ],
        completedCount: 2,
        totalCount: 2,
        completionPercentage: 100,
      });

      const { result } = renderHook(() => useTranslationsStatus(orderId));

      await waitFor(
        () => {
          expect(result.current.completedCount).toBe(2);
          expect(result.current.percentage).toBe(100);
        },
        { timeout: 2000 },
      );
      expect(mockOrdersApi.getTranslationsStatus).toHaveBeenCalledWith(orderId);
      vi.useFakeTimers();
    });

    it("should transition to zip phase when all translations complete", async () => {
      mockOrdersApi.getTranslationsStatus.mockResolvedValueOnce({
        orderStatus: "COMPLETED",
        languages: [{ code: "fr", name: "French", status: "completed" }],
        completedCount: 1,
        totalCount: 1,
        completionPercentage: 100,
      });

      const { result } = renderHook(() => useTranslationsStatus(orderId));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });

      expect(result.current.pollingPhase).toBe("zip");
      expect(result.current.isPreparingZip).toBe(true);
    });

    it("should transition to zip phase when counts are complete but order is still IN_PROCESS", async () => {
      mockOrdersApi.getTranslationsStatus.mockResolvedValueOnce({
        orderStatus: "IN_PROCESS",
        languages: [{ code: "fr", name: "French", status: "completed" }],
        completedCount: 1,
        totalCount: 1,
        completionPercentage: 100,
      });

      const { result } = renderHook(() => useTranslationsStatus(orderId));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });

      expect(result.current.pollingPhase).toBe("zip");
      expect(result.current.isPreparingZip).toBe(true);
      expect(result.current.isZipReady).toBe(false);
    });
  });

  describe("polling — zip phase", () => {
    it("should set isZipReady when zip generation finishes", async () => {
      mockOrdersApi.getTranslationsStatus.mockResolvedValueOnce({
        orderStatus: "COMPLETED",
        languages: [],
        completedCount: 1,
        totalCount: 1,
        completionPercentage: 100,
      });
      mockOrdersApi.getZipStatus.mockResolvedValueOnce({ isZipReady: true });

      const { result } = renderHook(() => useTranslationsStatus(orderId));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1500);
      });

      expect(result.current.isZipReady).toBe(true);
      expect(result.current.pollingPhase).toBe("done");
    });
  });

  describe("language status mapping", () => {
    it("should map backend status to frontend LanguageProgress", async () => {
      mockOrdersApi.getTranslationsStatus.mockResolvedValueOnce({
        orderStatus: "COMPLETED",
        languages: [
          { code: "fr", name: "French", status: "completed" },
          { code: "de", name: "German", status: "completed" },
        ],
        completedCount: 2,
        totalCount: 2,
        completionPercentage: 100,
      });

      const { result } = renderHook(() => useTranslationsStatus(orderId));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });

      expect(result.current.languages.length).toBe(2);
      expect(result.current.languages[0].code).toBe("fr");
      expect(result.current.languages[0].status).toBe("completed");
    });
  });

  describe("download", () => {
    it("should call getDownloadUrl and trigger download when zip ready", async () => {
      mockOrdersApi.getTranslationsStatus.mockResolvedValueOnce({
        orderStatus: "COMPLETED",
        languages: [],
        completedCount: 1,
        totalCount: 1,
        completionPercentage: 100,
      });
      mockOrdersApi.getZipStatus.mockResolvedValueOnce({ isZipReady: true });
      mockOrdersApi.getDownloadUrl.mockResolvedValueOnce({
        signedUrl: "https://example.com/dl",
        expiresAt: "2099-01-01",
        fileName: "out.zip",
      });

      const { result } = renderHook(() => useTranslationsStatus(orderId));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1500);
      });

      expect(result.current.isZipReady).toBe(true);

      await act(async () => {
        result.current.downloadZip();
      });

      expect(mockOrdersApi.getDownloadUrl).toHaveBeenCalledWith(orderId);
    });

    it("should set downloadError on failure", async () => {
      mockOrdersApi.getTranslationsStatus.mockResolvedValueOnce({
        orderStatus: "COMPLETED",
        languages: [],
        completedCount: 1,
        totalCount: 1,
        completionPercentage: 100,
      });
      mockOrdersApi.getZipStatus.mockResolvedValueOnce({ isZipReady: true });
      mockOrdersApi.getDownloadUrl.mockRejectedValueOnce(new Error("Download failed"));

      const { result } = renderHook(() => useTranslationsStatus(orderId));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1500);
      });

      await act(async () => {
        result.current.downloadZip();
      });

      expect(result.current.downloadError).toBeTruthy();
    });
  });

  describe("order status", () => {
    it("should reflect FAILED status from backend", async () => {
      mockOrdersApi.getTranslationsStatus.mockResolvedValueOnce({
        orderStatus: "FAILED",
        languages: [],
        completedCount: 0,
        totalCount: 1,
        completionPercentage: 0,
      });

      const { result } = renderHook(() => useTranslationsStatus(orderId));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });

      expect(result.current.orderStatus).toBe("FAILED");
      expect(result.current.pollingPhase).toBe("done");
    });
  });

  describe("polling errors", () => {
    it("should show a 404 on the first response and stop polling", async () => {
      mockOrdersApi.getTranslationsStatus.mockRejectedValue({
        message: "ORDER_NOT_FOUND",
        statusCode: 404,
      });

      const { result } = renderHook(() => useTranslationsStatus(orderId));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });

      expect(result.current.error).toBe("ORDER_NOT_FOUND");
      expect(result.current.isLoading).toBe(false);
      expect(mockOrdersApi.getTranslationsStatus).toHaveBeenCalledTimes(1);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(30000);
      });

      expect(mockOrdersApi.getTranslationsStatus).toHaveBeenCalledTimes(1);
    });

    it("should tolerate transient errors and show one only after 5 failed polls", async () => {
      mockOrdersApi.getTranslationsStatus.mockRejectedValue({
        message: "Internal Server Error",
        statusCode: 500,
      });

      const { result } = renderHook(() => useTranslationsStatus(orderId));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });

      expect(result.current.error).toBeNull();

      // Polls every 3s: the 5th consecutive failure lands at ~12s.
      await act(async () => {
        await vi.advanceTimersByTimeAsync(12000);
      });

      expect(mockOrdersApi.getTranslationsStatus).toHaveBeenCalledTimes(5);
      expect(result.current.error).toBeTruthy();
    });
  });
});
