"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ordersApi,
  type LanguageStatus as ApiLanguageStatus,
  type OrdersApiError,
} from "@/lib/api/orders";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";

// Map API order status to local type (include additional states)
export type OrderStatus = "CREATED" | "IN_PROCESS" | "COMPLETED" | "FAILED" | "CANCELED";
export type LanguageStatus = "pending" | "processing" | "completed" | "error";
export type PollingPhase = "translation" | "zip" | "done";

export interface LanguageProgress {
  code: string;
  name: string;
  nativeName: string;
  status: LanguageStatus;
}

export interface TranslationsState {
  orderStatus: OrderStatus;
  completedCount: number;
  totalCount: number;
  percentage: number;
  languages: LanguageProgress[];
  isZipReady: boolean;
  isPreparingZip: boolean;
  pollingPhase: PollingPhase;
  error: string | null;
  downloadError: string | null;
  isLoading: boolean;
  isDownloading: boolean;
}

const TRANSLATION_POLL_INTERVAL = 3000;
const ZIP_POLL_INTERVAL = 1000;
const MAX_ERRORS = 5;

/**
 * Map API language status to local status type
 */
function mapLanguageStatus(apiStatus: ApiLanguageStatus["status"]): LanguageStatus {
  switch (apiStatus) {
    case "completed":
      return "completed";
    case "processing":
      return "processing";
    case "error":
      return "error";
    case "pending":
    default:
      return "pending";
  }
}

/**
 * Get language details from SUPPORTED_LANGUAGES by code
 */
function getLanguageDetails(code: string): { name: string; nativeName: string } {
  const lang = SUPPORTED_LANGUAGES.find(l => l.code === code);
  return {
    name: lang?.name || code,
    nativeName: lang?.nativeName || code,
  };
}

export const useTranslationsStatus = (orderId: string) => {
  const [state, setState] = useState<TranslationsState>({
    orderStatus: "IN_PROCESS",
    completedCount: 0,
    totalCount: 52,
    percentage: 0,
    languages: [],
    isZipReady: false,
    isPreparingZip: false,
    pollingPhase: "translation",
    error: null,
    downloadError: null,
    isLoading: true,
    isDownloading: false,
  });

  const errorCountRef = useRef(0);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedCountRef = useRef(0);
  const [sessionReady, setSessionReady] = useState(false);

  // Pre-initialize session before any API calls to avoid 401 on first load
  // (after Stripe redirect, in-memory token is lost)
  useEffect(() => {
    if (!orderId) return;

    let cancelled = false;

    const initSession = async () => {
      ordersApi.setOrderUUID(orderId);
      try {
        const response = await ordersApi.initializeSession(orderId);
        if (!cancelled) {
          ordersApi.setSessionToken(response.token);
          setSessionReady(true);
        }
      } catch {
        // Even if session init fails, allow polling to proceed
        // (the 401 retry mechanism will handle it)
        if (!cancelled) {
          setSessionReady(true);
        }
      }
    };

    initSession();

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  /**
   * Fetch translation status from BE
   * GET /api/v1/orders/:uuid/translations-status
   */
  const fetchTranslationStatus = useCallback(async () => {
    ordersApi.setOrderUUID(orderId);
    try {
      const response = await ordersApi.getTranslationsStatus(orderId);

      // Map API response to local state
      const languages: LanguageProgress[] = response.languages.map(lang => {
        const details = getLanguageDetails(lang.code);
        return {
          code: lang.code,
          name: details.name,
          nativeName: details.nativeName,
          status: mapLanguageStatus(lang.status),
        };
      });

      const isComplete = response.orderStatus === "COMPLETED";
      const isFailed = response.orderStatus === "FAILED";
      const isCanceled = response.orderStatus === "CANCELED";
      const allTranslationsComplete =
        response.totalCount > 0 && response.completedCount >= response.totalCount;

      setState(prev => ({
        ...prev,
        orderStatus: response.orderStatus as OrderStatus,
        completedCount: response.completedCount,
        totalCount: response.totalCount,
        percentage: response.completionPercentage,
        languages,
        isPreparingZip:
          !isFailed && !isCanceled && !prev.isZipReady && (isComplete || allTranslationsComplete),
        pollingPhase: prev.isZipReady
          ? "done"
          : isFailed || isCanceled
            ? "done"
            : isComplete || allTranslationsComplete
              ? "zip"
              : "translation",
        isLoading: false,
        error: null,
      }));

      errorCountRef.current = 0;
    } catch (err) {
      const apiError = err as OrdersApiError;
      // Only set error if we've hit max errors, otherwise let polling continue
      if (errorCountRef.current >= MAX_ERRORS - 1) {
        setState(prev => ({
          ...prev,
          error: apiError.message || "UNKNOWN",
          isLoading: false,
        }));
      }
      throw err; // Re-throw to trigger error handling in poll()
    }
  }, [orderId]);

  /**
   * Fetch ZIP status from BE (Phase 2 polling)
   * GET /api/v1/orders/:uuid/zip-status
   *
   * Lightweight endpoint - polls every 1s when order is COMPLETED
   */
  const fetchZipStatus = useCallback(async () => {
    ordersApi.setOrderUUID(orderId);
    try {
      const response = await ordersApi.getZipStatus(orderId);

      if (response.isZipReady) {
        setState(prev => ({
          ...prev,
          isZipReady: true,
          isPreparingZip: false,
          pollingPhase: "done",
        }));
      }

      errorCountRef.current = 0;
    } catch (err) {
      const apiError = err as OrdersApiError;
      // Only set error if we've hit max errors, otherwise let polling continue
      if (errorCountRef.current >= MAX_ERRORS - 1) {
        setState(prev => ({
          ...prev,
          error: apiError.message || "UNKNOWN",
          isLoading: false,
        }));
      }
      throw err; // Re-throw to trigger error handling in poll()
    }
  }, [orderId]);

  // Handle polling errors
  const handlePollingError = useCallback((err: unknown) => {
    errorCountRef.current += 1;

    // A 404 means the order does not exist: retrying cannot help, so surface it
    // on the first response instead of after MAX_ERRORS polls (~12s).
    const apiError = err as OrdersApiError | undefined;
    if (apiError?.statusCode === 404) {
      setState(prev => ({
        ...prev,
        error: apiError.message || "ORDER_NOT_FOUND",
        isLoading: false,
      }));
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
      return;
    }

    if (errorCountRef.current >= MAX_ERRORS) {
      setState(prev => ({
        ...prev,
        error: "UNKNOWN",
        isLoading: false,
      }));
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    }
  }, []);

  // Start polling based on phase (only after session is ready)
  useEffect(() => {
    if (!orderId || !sessionReady) return;

    const poll = async () => {
      try {
        if (state.pollingPhase === "translation") {
          await fetchTranslationStatus();
        } else if (state.pollingPhase === "zip") {
          await fetchZipStatus();
        }
      } catch (err) {
        handlePollingError(err);
      }
    };

    // Initial fetch
    poll();

    // Set up polling interval
    const interval =
      state.pollingPhase === "translation"
        ? TRANSLATION_POLL_INTERVAL
        : state.pollingPhase === "zip"
          ? ZIP_POLL_INTERVAL
          : null;

    if (interval && state.pollingPhase !== "done") {
      pollingRef.current = setInterval(poll, interval);
    }

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
  }, [
    orderId,
    sessionReady,
    state.pollingPhase,
    fetchTranslationStatus,
    fetchZipStatus,
    handlePollingError,
  ]);

  // Download function - fetches signed URL from BE and triggers browser download
  const downloadZip = useCallback(async () => {
    if (!state.isZipReady) return;

    ordersApi.setOrderUUID(orderId);

    // Clear any previous download error
    setState(prev => ({ ...prev, downloadError: null, isDownloading: true }));

    try {
      const response = await ordersApi.getDownloadUrl(orderId);

      // Trigger browser download with signed URL
      // Create a temporary anchor element to trigger download
      const link = document.createElement("a");
      link.href = response.signedUrl;
      link.download = response.fileName || "localepack.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setState(prev => ({ ...prev, isDownloading: false }));
    } catch (err) {
      const apiError = err as OrdersApiError;
      setState(prev => ({
        ...prev,
        downloadError: apiError.message || "UNKNOWN",
        isDownloading: false,
      }));
    }
  }, [state.isZipReady, orderId]);

  // Refresh function
  const refresh = useCallback(() => {
    errorCountRef.current = 0;
    completedCountRef.current = 0;
    setState(prev => ({
      ...prev,
      error: null,
      isLoading: true,
      pollingPhase: "translation",
    }));
  }, []);

  // Sort languages: completed first, then processing, then pending
  const sortedLanguages = [...state.languages].sort((a, b) => {
    const order = { completed: 0, processing: 1, pending: 2, error: 3 };
    return order[a.status] - order[b.status];
  });

  return {
    ...state,
    languages: sortedLanguages,
    downloadZip,
    refresh,
  };
};
