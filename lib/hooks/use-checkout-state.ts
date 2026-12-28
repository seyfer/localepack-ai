"use client";

import { useCallback, useEffect, useState } from "react";
import { ordersApi, type OrderResponse, type OrdersApiError } from "@/lib/api/orders";
import {
  calculatePrice as calculateCheckoutPrice,
  getDefaultTargetLanguages,
} from "@/lib/checkout-utils";
import type { PricingData } from "@/lib/checkout-utils";
import { FormatType, type OutputStructureType } from "@/lib/format-type";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";

export interface UploadedFile {
  name: string;
  size: number;
  tokenCount: number;
}

export interface CheckoutState {
  file: UploadedFile | null;
  sourceLanguage: string;
  targetLanguages: string[];
  extensionName: string;
  translateExtensionName: boolean;
  email: string;
  hasPriority: boolean;
  pricingData: PricingData | null;
  detectedFormat: FormatType | null;
  hasICU: boolean;
  outputStructure: OutputStructureType;
}

const STORAGE_KEY = "localepack_checkout_state";
const SESSION_STORAGE_KEY = "localepack_checkout_state_session";
const ORDER_EXISTS_KEY = "localepack_order_exists";

const readStoredState = (storage: Storage, key: string): CheckoutState | null => {
  const saved = storage.getItem(key);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as CheckoutState;
  } catch {
    return null;
  }
};

export const useCheckoutState = (
  orderId: string,
  urlLangs?: string | null,
  sessionReady = false,
) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [state, setState] = useState<CheckoutState>(() => {
    const defaultSource = "en";
    return {
      file: null,
      sourceLanguage: defaultSource,
      targetLanguages: getDefaultTargetLanguages(defaultSource, urlLangs),
      extensionName: "",
      translateExtensionName: true,
      email: "",
      hasPriority: false,
      pricingData: null,
      detectedFormat: null,
      hasICU: false,
      outputStructure: "locale-folders",
    };
  });

  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "uploading" | "processing" | "success" | "error"
  >("idle");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restorationError, setRestorationError] = useState<string | null>(null);

  // Initialize from sessionStorage/localStorage on mount (client-side only)
  useEffect(() => {
    if (typeof window === "undefined" || isInitialized) return;

    const sessionState = readStoredState(sessionStorage, `${SESSION_STORAGE_KEY}_${orderId}`);
    if (sessionState) {
      setState(sessionState);
      // If file info was persisted, restore upload status to match
      if (sessionState.file) {
        setUploadStatus("success");
      }
    } else {
      const storedState = readStoredState(localStorage, `${STORAGE_KEY}_${orderId}`);
      if (storedState) {
        setState(storedState);
        if (storedState.file) {
          setUploadStatus("success");
        }
      }
    }
    setIsInitialized(true);
  }, [orderId, isInitialized]);

  // Save to localStorage when state changes (before file upload)
  useEffect(() => {
    if (typeof window === "undefined" || !isInitialized) return;
    if (!state.file) {
      localStorage.setItem(`${STORAGE_KEY}_${orderId}`, JSON.stringify(state));
    }
  }, [state, orderId, isInitialized]);

  // Persist state in sessionStorage to restore on back/forward navigation
  useEffect(() => {
    if (typeof window === "undefined" || !isInitialized) return;
    sessionStorage.setItem(`${SESSION_STORAGE_KEY}_${orderId}`, JSON.stringify(state));
  }, [state, orderId, isInitialized]);

  // Restore order from BE for returning users
  useEffect(() => {
    if (typeof window === "undefined" || !isInitialized || !sessionReady) return;
    // Only restore if: order_exists flag is set for THIS order AND no file is currently loaded
    const orderExists = localStorage.getItem(`${ORDER_EXISTS_KEY}_${orderId}`);
    if (!orderExists || state.file) return;

    const restoreOrder = async () => {
      setIsRestoring(true);
      setRestorationError(null);

      try {
        const order: OrderResponse = await ordersApi.getOrder(orderId);

        // Restore order metadata
        setState(prev => ({
          ...prev,
          sourceLanguage: order.sourceLanguage,
          targetLanguages: order.targetLanguages || prev.targetLanguages,
          email: order.email || prev.email,
          hasPriority: order.hasPriority,
          extensionName: order.extensionName || "",
          translateExtensionName: order.translateExtensionName ?? true,
          pricingData:
            order.pricePerLanguage != null
              ? {
                  tokenCount: Number(order.tokenCount) || 0,
                  pricePerLanguage: Number(order.pricePerLanguage),
                  baseFee: prev.pricingData?.baseFee || 9.99,
                }
              : prev.pricingData,
          // Restore file info from Supabase if available
          file: order.fileInfo
            ? {
                name: order.fileInfo.fileName,
                size: order.fileInfo.fileSize,
                tokenCount: Number(order.tokenCount) || 0,
              }
            : prev.file,
        }));

        // If file info was restored, mark upload as success
        if (order.fileInfo) {
          setUploadStatus("success");
        }
      } catch (error) {
        const apiError = error as OrdersApiError;

        // Handle 404: order was deleted - clear localStorage flag
        if (apiError.statusCode === 404) {
          localStorage.removeItem(`${ORDER_EXISTS_KEY}_${orderId}`);
          // Also clear the saved checkout state since order is gone
          localStorage.removeItem(`${STORAGE_KEY}_${orderId}`);
          sessionStorage.removeItem(`${SESSION_STORAGE_KEY}_${orderId}`);
        } else {
          // For other errors, set error state but don't block the user
          setRestorationError(apiError.message || "Failed to restore order");
        }
      } finally {
        setIsRestoring(false);
      }
    };

    restoreOrder();
  }, [isInitialized, sessionReady, orderId, state.file]);

  // Update target languages when source language changes
  const setSourceLanguage = useCallback((lang: string) => {
    setState(prev => ({
      ...prev,
      sourceLanguage: lang,
      targetLanguages: prev.targetLanguages.filter(l => l !== lang),
    }));
  }, []);

  const toggleTargetLanguage = useCallback((code: string) => {
    setState(prev => {
      if (code === prev.sourceLanguage) return prev;

      const isSelected = prev.targetLanguages.includes(code);
      return {
        ...prev,
        targetLanguages: isSelected
          ? prev.targetLanguages.filter(l => l !== code)
          : [...prev.targetLanguages, code],
      };
    });
  }, []);

  const selectAllTargetLanguages = useCallback(() => {
    setState(prev => ({
      ...prev,
      targetLanguages: SUPPORTED_LANGUAGES.map(l => l.code).filter(
        code => code !== prev.sourceLanguage,
      ),
    }));
  }, []);

  const deselectAllTargetLanguages = useCallback(() => {
    setState(prev => ({
      ...prev,
      targetLanguages: [],
    }));
  }, []);

  const setFile = useCallback((file: UploadedFile | null) => {
    setState(prev => ({ ...prev, file }));
  }, []);

  const setPricingData = useCallback((pricingData: PricingData | null) => {
    setState(prev => ({ ...prev, pricingData }));
  }, []);

  const setExtensionName = useCallback((name: string) => {
    setState(prev => ({ ...prev, extensionName: name }));
  }, []);

  const setTranslateExtensionName = useCallback((translate: boolean) => {
    setState(prev => ({ ...prev, translateExtensionName: translate }));
  }, []);

  const setEmail = useCallback((email: string) => {
    setState(prev => ({ ...prev, email }));
  }, []);

  const setHasPriority = useCallback((hasPriority: boolean) => {
    setState(prev => ({ ...prev, hasPriority }));
  }, []);

  const setDetectedFormat = useCallback((detectedFormat: FormatType | null) => {
    setState(prev => ({ ...prev, detectedFormat }));
  }, []);

  const setHasICU = useCallback((hasICU: boolean) => {
    setState(prev => ({ ...prev, hasICU }));
  }, []);

  const setOutputStructure = useCallback((outputStructure: OutputStructureType) => {
    setState(prev => ({ ...prev, outputStructure }));
  }, []);

  // Calculate price - minimum $9.99, no maximum cap, +$5 for priority, +$5 for ICU
  const calculatePrice = useCallback(() => {
    return calculateCheckoutPrice(
      state.pricingData,
      state.targetLanguages,
      state.hasPriority,
      state.hasICU,
    );
  }, [state.pricingData, state.targetLanguages, state.hasPriority, state.hasICU]);

  return {
    state,
    uploadStatus,
    setUploadStatus,
    uploadError,
    setUploadError,
    isRestoring,
    restorationError,
    setSourceLanguage,
    toggleTargetLanguage,
    selectAllTargetLanguages,
    deselectAllTargetLanguages,
    setFile,
    setPricingData,
    setExtensionName,
    setTranslateExtensionName,
    setEmail,
    setHasPriority,
    setDetectedFormat,
    setHasICU,
    setOutputStructure,
    calculatePrice,
  };
};

export type { PricingData } from "@/lib/checkout-utils";
