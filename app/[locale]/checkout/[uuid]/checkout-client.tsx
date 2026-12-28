"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ordersApi, type OrdersApiError } from "@/lib/api/orders";
import { FormatType, getFormatUIConfig } from "@/lib/format-type";
import { useCheckoutState } from "@/lib/hooks/use-checkout-state";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { translateServerError } from "@/lib/server-errors";
import {
  validateFileContent,
  validateFileExtension,
  validateFileSize,
  type UploadValidationError,
} from "@/lib/upload-validation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Download,
  FileJson,
  FileText,
  Info,
  Loader2,
  Package,
  ScrollText,
  Type,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useDropzone } from "react-dropzone";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

const emailSchema = z.string().email();
const isRetryableApiError = (error: OrdersApiError | null) =>
  error?.code === "NETWORK_ERROR" || error?.code === "TIMEOUT";

type CheckoutFlowType = "browser" | "nextjs" | "i18next" | "vue";

function isJsonFrameworkCheckout(checkoutType?: CheckoutFlowType): boolean {
  return checkoutType === "nextjs" || checkoutType === "i18next" || checkoutType === "vue";
}

function getFormatTypeForCheckout(
  checkoutType?: CheckoutFlowType,
  activeTab?: string,
): FormatType | undefined {
  if (!checkoutType) return undefined;
  switch (checkoutType) {
    case "browser":
      return activeTab === "store-listing" ? FormatType.STORE_LISTING : FormatType.CHROME;
    case "nextjs":
      return FormatType.NEXT_INTL;
    case "i18next":
      return FormatType.I18NEXT;
    case "vue":
      return FormatType.VUE_I18N;
    default:
      return undefined;
  }
}

const ORDER_TYPE_OPTIONS: CheckoutFlowType[] = ["browser", "nextjs", "i18next", "vue"];

interface CheckoutClientProps {
  uuid: string;
  checkoutType?: CheckoutFlowType;
}

export default function CheckoutClient({ uuid, checkoutType }: CheckoutClientProps) {
  return (
    <Suspense fallback={<CheckoutFormSkeleton />}>
      <CheckoutForm uuid={uuid} checkoutType={checkoutType} />
    </Suspense>
  );
}

function CheckoutFormSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto max-w-2xl px-4 py-4">
          <div className="h-8 w-32 animate-pulse rounded bg-muted" />
        </div>
      </header>
      <main className="mx-auto max-w-2xl space-y-8 px-4 py-8">
        <div className="h-8 w-32 animate-pulse rounded bg-muted" />
        <div className="h-48 animate-pulse rounded-xl border-2 border-dashed border-border bg-muted" />
      </main>
    </div>
  );
}

const ORDER_EXISTS_KEY = "localepack_order_exists";
const EXTENSION_NAMES_STORAGE_KEY = "localepack_extension_names";
const MAX_EXTENSION_NAMES_SUGGESTIONS = 20;
const STORE_FIELD_LIMITS = { appName: 75, shortDesc: 132, storeDesc: 16000 };
const STORE_ESTIMATE_DEBOUNCE_MS = 1000;

function CharCounter({ current, max }: { current: number; max: number }) {
  const isOver = current > max;
  return (
    <span className={`font-mono text-xs ${isOver ? "text-destructive" : "text-muted-foreground"}`}>
      {current}/{max}
    </span>
  );
}

function loadPreviousExtensionNames(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(EXTENSION_NAMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? (parsed as string[])
          .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
          .slice(0, MAX_EXTENSION_NAMES_SUGGESTIONS)
      : [];
  } catch {
    return [];
  }
}

function saveExtensionNameToHistory(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return;
  const prev = loadPreviousExtensionNames();
  const next = [trimmed, ...prev.filter(v => v !== trimmed)].slice(
    0,
    MAX_EXTENSION_NAMES_SUGGESTIONS,
  );
  try {
    localStorage.setItem(EXTENSION_NAMES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

function CheckoutForm({ uuid, checkoutType }: { uuid: string; checkoutType?: CheckoutFlowType }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlLangs = searchParams.get("langs");
  const defaultTab =
    !isJsonFrameworkCheckout(checkoutType) && searchParams.get("tab") === "store-listing"
      ? "store-listing"
      : "extension";

  const t = useTranslations("checkout");
  const tCommon = useTranslations("common");
  const tServer = useTranslations("server");

  // Order type shown in the header dropdown. The base /checkout/[uuid] route
  // (no type segment) behaves like the browser flow, so default to "browser".
  const currentOrderType: CheckoutFlowType = checkoutType ?? "browser";
  const handleOrderTypeChange = useCallback(
    (newType: string) => {
      if (newType === currentOrderType) return;
      // Each order type is a fresh flow; start a new order with a new UUID.
      router.push(`/checkout/${newType}/${uuidv4()}`);
    },
    [currentOrderType, router],
  );

  const [sessionReady, setSessionReady] = useState(false);
  const [sessionInitError, setSessionInitError] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);
  const [showReuploadDialog, setShowReuploadDialog] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingFiles, setPendingFiles] = useState<File[] | null>(null);
  const [uploadRetryFile, setUploadRetryFile] = useState<File | null>(null);
  const [uploadRetryFiles, setUploadRetryFiles] = useState<File[] | null>(null);
  const [namespaceFiles, setNamespaceFiles] = useState<File[]>([]);
  const [isUploadRetryable, setIsUploadRetryable] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isCheckoutRetryable, setIsCheckoutRetryable] = useState(false);
  const [previousExtensionNames, setPreviousExtensionNames] = useState<string[]>([]);
  const skipBeforeUnloadRef = useRef(false);

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [storeAppName, setStoreAppName] = useState("");
  const [storeShortDesc, setStoreShortDesc] = useState("");
  const [storeStoreDesc, setStoreStoreDesc] = useState("");
  const [storeEstimating, setStoreEstimating] = useState(false);
  const storeDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const storeFieldsValid =
    storeAppName.trim().length > 0 &&
    storeShortDesc.trim().length > 0 &&
    storeStoreDesc.trim().length > 0 &&
    storeAppName.length <= STORE_FIELD_LIMITS.appName &&
    storeShortDesc.length <= STORE_FIELD_LIMITS.shortDesc &&
    storeStoreDesc.length <= STORE_FIELD_LIMITS.storeDesc;

  useEffect(() => {
    setPreviousExtensionNames(loadPreviousExtensionNames());
  }, []);

  const {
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
  } = useCheckoutState(uuid, urlLangs, sessionReady);

  const saveExtensionNameToSuggestions = useCallback(() => {
    if (!state.extensionName.trim()) return;
    saveExtensionNameToHistory(state.extensionName);
    setPreviousExtensionNames(loadPreviousExtensionNames());
  }, [state.extensionName]);

  const priceInfo = calculatePrice();

  const detectedFormatLabel: Record<string, string> = {
    [FormatType.CHROME]: t("detectedFormat.chrome"),
    [FormatType.STORE_LISTING]: t("detectedFormat.chrome"),
    [FormatType.NEXT_INTL]: t("detectedFormat.next-intl"),
    [FormatType.REACT_I18NEXT]: t("detectedFormat.react-i18next"),
    [FormatType.I18NEXT]: t("detectedFormat.i18next"),
    [FormatType.SIMPLE_JSON]: t("detectedFormat.simple-json"),
  };

  const isNextjsFormat =
    isJsonFrameworkCheckout(checkoutType) ||
    (state.detectedFormat !== null && !getFormatUIConfig(state.detectedFormat).usesMessageShape);
  const shouldWarnOnUnload =
    uploadStatus === "uploading" || uploadStatus === "processing" || isPaymentLoading;

  useEffect(() => {
    if (typeof window === "undefined" || !shouldWarnOnUnload) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (skipBeforeUnloadRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [shouldWarnOnUnload]);

  useEffect(() => {
    if (!shouldWarnOnUnload) {
      skipBeforeUnloadRef.current = false;
    }
  }, [shouldWarnOnUnload]);

  // Initialize session with BE to get JWT token
  useEffect(() => {
    if (sessionReady) return;

    ordersApi.setOrderUUID(uuid);

    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const describeError = (error: unknown): string => {
      const apiError = error as OrdersApiError | null;
      return `status ${apiError?.statusCode ?? "?"}, code ${apiError?.code ?? "?"}: ${
        apiError?.message ?? "Unknown error"
      }`;
    };

    const tryInit = async () => {
      const response = await ordersApi.initializeSession(uuid);
      if (cancelled) return;
      ordersApi.setSessionToken(response.token);
      setSessionReady(true);
      setSessionInitError(false);
    };

    const initSession = async () => {
      try {
        await tryInit();
      } catch (error) {
        if (cancelled) return;
        console.error(`Failed to initialize session (${describeError(error)})`);
        // Only retry transient failures (network/timeout). A 429 rate-limit or
        // other 4xx won't clear within 2s, and retrying just burns more quota.
        if (!isRetryableApiError(error as OrdersApiError)) {
          setSessionInitError(true);
          return;
        }
        retryTimer = setTimeout(async () => {
          try {
            await tryInit();
          } catch (retryError) {
            if (cancelled) return;
            console.error(
              `Session initialization failed after retry (${describeError(retryError)})`,
            );
            setSessionInitError(true);
          }
        }, 2000);
      }
    };

    initSession();

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [uuid, sessionReady]);

  const processFile = useCallback(
    async (file: File) => {
      setUploadStatus("uploading");
      setUploadError(null);
      setValidationErrors([]);
      setUploadRetryFile(file);
      setIsUploadRetryable(false);

      const handleValidationError = (errorCode: UploadValidationError) => {
        if (errorCode === "INVALID_EXTENSION") {
          setUploadError(t("fileUpload.errorInvalidJson"));
        } else if (errorCode === "FILE_TOO_LARGE") {
          setUploadError(t("fileUpload.errorFileTooLarge"));
        } else {
          setUploadError(t("fileUpload.errorInvalidFormat"));
        }
        setUploadStatus("error");
        setUploadRetryFile(null);
      };

      // Validate file extension
      const allowYaml = checkoutType === "vue";
      const extensionError = validateFileExtension(file.name, allowYaml);
      if (extensionError) {
        handleValidationError(extensionError);
        return;
      }

      // Validate file size (50MB)
      const sizeError = validateFileSize(file.size);
      if (sizeError) {
        handleValidationError(sizeError);
        return;
      }

      // Validate file content (JSON or YAML)
      let text: string;
      try {
        text = await file.text();
      } catch {
        handleValidationError("INVALID_JSON");
        return;
      }
      const contentError = validateFileContent(text, file.name);
      if (contentError) {
        handleValidationError(contentError);
        return;
      }

      setUploadStatus("processing");

      try {
        const declaredFormat = getFormatTypeForCheckout(checkoutType, activeTab);
        const response = await ordersApi.uploadFile(file, uuid, {
          formatType: declaredFormat,
        });

        if (!response.success || !response.isValid) {
          const errors = response.errors || [];
          if (errors.length > 1) {
            setUploadError(t("fileUpload.errorValidationFailed"));
            setValidationErrors(errors);
          } else {
            setUploadError(errors[0] || t("fileUpload.errorUploadFailed"));
            setValidationErrors([]);
          }
          setUploadStatus("error");
          return;
        }

        // Update state with response data
        setFile({
          name: response.fileName || file.name,
          size: response.fileSize || file.size,
          tokenCount: response.tokenCount || 0,
        });

        setPricingData({
          tokenCount: response.tokenCount || 0,
          pricePerLanguage: response.pricePerLanguage || 0,
          baseFee: response.baseFee || 9.99,
        });

        // Auto-set detected source language
        if (response.detectedLanguage) {
          setSourceLanguage(response.detectedLanguage);
        }

        // Store detected format metadata
        if (response.detectedFormat) {
          setDetectedFormat(response.detectedFormat);
          setHasICU(response.hasICU ?? false);
          // Default output structure: single-file for next-intl formats, locale-folders for Chrome
          setOutputStructure(getFormatUIConfig(response.detectedFormat).defaultOutputStructure);
        }

        // Set order_exists flag in localStorage for returning users (scoped to this order)
        if (typeof window !== "undefined") {
          localStorage.setItem(`${ORDER_EXISTS_KEY}_${uuid}`, "true");
        }

        setUploadStatus("success");
        setUploadRetryFile(null);
        setIsUploadRetryable(false);
      } catch (error) {
        const apiError = error as OrdersApiError;
        setUploadError(
          translateServerError(tServer, apiError.message, t("fileUpload.errorUploadFailed")),
        );
        setIsUploadRetryable(isRetryableApiError(apiError));
        setUploadStatus("error");
      }
    },
    [
      setUploadStatus,
      setUploadError,
      setFile,
      setPricingData,
      setSourceLanguage,
      setDetectedFormat,
      setHasICU,
      setOutputStructure,
      uuid,
      t,
      tServer,
      checkoutType,
      activeTab,
    ],
  );

  const isMultiFileCheckout = checkoutType === "i18next";

  const processFiles = useCallback(
    async (files: File[]) => {
      setUploadStatus("uploading");
      setUploadError(null);
      setValidationErrors([]);
      setUploadRetryFiles(files);
      setIsUploadRetryable(false);

      for (const file of files) {
        const extensionError = validateFileExtension(file.name, checkoutType === "vue");
        if (extensionError) {
          setUploadError(`${file.name}: ${t("fileUpload.errorInvalidJson")}`);
          setUploadStatus("error");
          setUploadRetryFiles(null);
          return;
        }
        const sizeError = validateFileSize(file.size);
        if (sizeError) {
          setUploadError(`${file.name}: ${t("fileUpload.errorFileTooLarge")}`);
          setUploadStatus("error");
          setUploadRetryFiles(null);
          return;
        }
      }

      setUploadStatus("processing");

      try {
        const declaredFormat = getFormatTypeForCheckout(checkoutType, activeTab);
        const response = await ordersApi.uploadFiles(files, uuid, {
          formatType: declaredFormat,
        });

        if (!response.success || !response.isValid) {
          const errors = response.errors || [];
          if (errors.length > 1) {
            setUploadError(t("fileUpload.errorValidationFailed"));
            setValidationErrors(errors);
          } else {
            setUploadError(errors[0] || t("fileUpload.errorUploadFailed"));
            setValidationErrors([]);
          }
          setUploadStatus("error");
          return;
        }

        setNamespaceFiles(files);
        setFile({
          name: `${files.length} namespace files`,
          size: files.reduce((sum, f) => sum + f.size, 0),
          tokenCount: response.tokenCount || 0,
        });

        setPricingData({
          tokenCount: response.tokenCount || 0,
          pricePerLanguage: response.pricePerLanguage || 0,
          baseFee: response.baseFee || 9.99,
        });

        if (response.detectedLanguage) {
          setSourceLanguage(response.detectedLanguage);
        }

        if (response.detectedFormat) {
          setDetectedFormat(response.detectedFormat);
          setHasICU(response.hasICU ?? false);
          setOutputStructure(files.length > 1 ? "namespace-files" : "single-file");
        }

        if (typeof window !== "undefined") {
          localStorage.setItem(`${ORDER_EXISTS_KEY}_${uuid}`, "true");
        }

        setUploadStatus("success");
        setUploadRetryFiles(null);
        setIsUploadRetryable(false);
      } catch (error) {
        const apiError = error as OrdersApiError;
        setUploadError(
          translateServerError(tServer, apiError.message, t("fileUpload.errorUploadFailed")),
        );
        setIsUploadRetryable(isRetryableApiError(apiError));
        setUploadStatus("error");
      }
    },
    [
      setUploadStatus,
      setUploadError,
      setFile,
      setPricingData,
      setSourceLanguage,
      setDetectedFormat,
      setHasICU,
      setOutputStructure,
      uuid,
      t,
      tServer,
      checkoutType,
      activeTab,
    ],
  );

  const handleUploadRetry = useCallback(() => {
    if (isMultiFileCheckout && uploadRetryFiles) {
      processFiles(uploadRetryFiles);
    } else if (uploadRetryFile) {
      processFile(uploadRetryFile);
    }
  }, [processFile, processFiles, uploadRetryFile, uploadRetryFiles, isMultiFileCheckout]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;

      if (isMultiFileCheckout) {
        if (state.file) {
          setPendingFiles(acceptedFiles);
          setShowReuploadDialog(true);
          return;
        }
        processFiles(acceptedFiles);
        return;
      }

      const file = acceptedFiles[0];

      if (state.file) {
        setPendingFile(file);
        setShowReuploadDialog(true);
        return;
      }

      processFile(file);
    },
    [state.file, processFile, processFiles, isMultiFileCheckout],
  );

  const handleReuploadConfirm = () => {
    if (isMultiFileCheckout && pendingFiles) {
      processFiles(pendingFiles);
      setPendingFiles(null);
    } else if (pendingFile) {
      processFile(pendingFile);
      setPendingFile(null);
    }
    setShowReuploadDialog(false);
  };

  const isVueCheckout = checkoutType === "vue";
  const dropzoneAccept: Record<string, string[]> = isVueCheckout
    ? {
        "application/json": [".json"],
        "application/x-yaml": [".yaml", ".yml"],
        "text/yaml": [".yaml", ".yml"],
      }
    : { "application/json": [".json"] };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: dropzoneAccept,
    maxFiles: isMultiFileCheckout ? 50 : 1,
    multiple: isMultiFileCheckout,
    disabled: !sessionReady || sessionInitError,
  });

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    setEmailError(null);
  };

  const validateEmail = (): boolean => {
    const result = emailSchema.safeParse(state.email);
    if (!result.success) {
      setEmailError(t("payment.emailError"));
      return false;
    }
    setEmailError(null);
    return true;
  };

  const handlePayment = async () => {
    if (!validateEmail()) return;
    if (!state.file || state.targetLanguages.length === 0) return;
    if (!priceInfo) return;

    setIsPaymentLoading(true);
    setCheckoutError(null);
    setIsCheckoutRetryable(false);

    try {
      const effectiveFormatType =
        getFormatTypeForCheckout(checkoutType, activeTab) ?? state.detectedFormat ?? undefined;

      const response = await ordersApi.checkout({
        orderUUID: uuid,
        email: state.email,
        targetLanguages: state.targetLanguages,
        displayPrice: priceInfo.total,
        hasPriority: state.hasPriority,
        formatType: effectiveFormatType,
        outputStructure:
          effectiveFormatType && !getFormatUIConfig(effectiveFormatType).usesMessageShape
            ? state.outputStructure
            : undefined,
        translateExtensionName: state.translateExtensionName,
        successUrl: `${window.location.origin}${window.location.pathname}/success`,
        cancelUrl: `${window.location.origin}${window.location.pathname}`,
      });

      // Redirect to Stripe checkout
      skipBeforeUnloadRef.current = true;
      window.setTimeout(() => {
        skipBeforeUnloadRef.current = false;
      }, 4000);
      router.replace(response.checkoutUrl);
    } catch (error) {
      const apiError = error as OrdersApiError;
      setIsPaymentLoading(false);

      // Translate server error code to user-friendly message
      setCheckoutError(
        translateServerError(tServer, apiError.message, t("payment.errorCheckoutFailed")),
      );

      setIsCheckoutRetryable(isRetryableApiError(apiError));
    }
  };

  const availableTargetLanguages = SUPPORTED_LANGUAGES.filter(
    lang => lang.code !== state.sourceLanguage,
  );

  const processStoreListing = useCallback(
    async (name: string, short: string, desc: string) => {
      ordersApi.setOrderUUID(uuid);
      setStoreEstimating(true);

      const json = {
        appName: { message: name, description: "Extension name (max 75 characters)" },
        shortDesc: { message: short, description: "Short description (max 132 characters)" },
        storeDesc: { message: desc, description: "Store description (max 16000 characters)" },
      };

      const blob = new Blob([JSON.stringify(json, null, 2)], { type: "application/json" });
      const constructed = new File([blob], "store-listing.json", { type: "application/json" });
      await processFile(constructed);
      setStoreEstimating(false);
    },
    [uuid, processFile],
  );

  useEffect(() => {
    if (storeDebounceRef.current) clearTimeout(storeDebounceRef.current);
    if (activeTab !== "store-listing" || !storeFieldsValid) return;

    storeDebounceRef.current = setTimeout(() => {
      processStoreListing(storeAppName, storeShortDesc, storeStoreDesc);
    }, STORE_ESTIMATE_DEBOUNCE_MS);

    return () => {
      if (storeDebounceRef.current) clearTimeout(storeDebounceRef.current);
    };
  }, [
    storeAppName,
    storeShortDesc,
    storeStoreDesc,
    activeTab,
    storeFieldsValid,
    processStoreListing,
  ]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const params = new URLSearchParams(searchParams.toString());
    if (value === "store-listing") {
      params.set("tab", "store-listing");
    } else {
      params.delete("tab");
    }
    const newQuery = params.toString();
    if (newQuery !== searchParams.toString()) {
      router.replace(`?${newQuery}`, { scroll: false });
    }
  };

  const getDropzoneStyles = () => {
    const baseStyles =
      "border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer";

    if (uploadStatus === "success") {
      return `${baseStyles} border-green-500 bg-green-500/5`;
    }
    if (uploadStatus === "error") {
      return `${baseStyles} border-destructive bg-destructive/5`;
    }
    if (isDragActive) {
      return `${baseStyles} border-primary bg-primary/10`;
    }
    return `${baseStyles} border-border hover:border-primary/50 hover:bg-secondary/50`;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-4 sm:grid sm:grid-cols-3 sm:items-center">
          <Link href="/" className="group flex items-center gap-2 sm:justify-self-start">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground transition-colors group-hover:bg-primary">
              <Package className="h-4 w-4 text-background" />
            </div>
            <span className="text-lg font-semibold tracking-tight">{tCommon("brandName")}</span>
          </Link>
          <div className="flex items-center sm:justify-self-center">
            <Select value={currentOrderType} onValueChange={handleOrderTypeChange}>
              <SelectTrigger className="h-9 w-[190px]" aria-label={t("orderType.label")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ORDER_TYPE_OPTIONS.map(type => (
                  <SelectItem key={type} value={type}>
                    {t(`orderType.${type}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Link
            href="/"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground sm:justify-self-end"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("backToHome")}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          {!isJsonFrameworkCheckout(checkoutType) && (
            <TabsList className="mb-6 w-full">
              <TabsTrigger value="extension" className="flex-1">
                {t("tabExtension")}
              </TabsTrigger>
              <TabsTrigger value="store-listing" className="flex-1">
                {t("tabStoreListing")}
              </TabsTrigger>
            </TabsList>
          )}

          <TabsContent value="extension">
            <section className="pt-4">
              <div {...getRootProps()} className={getDropzoneStyles()}>
                <input {...getInputProps()} />

                {isRestoring && (
                  <>
                    <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-primary" />
                    <p className="text-lg font-medium">{t("fileUpload.restoring")}</p>
                  </>
                )}

                {!isRestoring && uploadStatus === "idle" && (
                  <>
                    <FileJson className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                    <p className="mb-2 text-lg font-medium">
                      {isDragActive
                        ? t("fileUpload.dropHere")
                        : isMultiFileCheckout
                          ? t("fileUpload.dragAndDropMultiple")
                          : isVueCheckout
                            ? t("fileUpload.dragAndDropVue")
                            : t("fileUpload.dragAndDrop")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {isMultiFileCheckout
                        ? t("fileUpload.acceptedMultiple")
                        : isVueCheckout
                          ? t("fileUpload.acceptedVue")
                          : t("fileUpload.accepted")}
                    </p>
                  </>
                )}

                {uploadStatus === "uploading" && (
                  <>
                    <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-primary" />
                    <p className="text-lg font-medium">{t("fileUpload.uploading")}</p>
                  </>
                )}

                {uploadStatus === "processing" && (
                  <>
                    <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-primary" />
                    <p className="text-lg font-medium">{t("fileUpload.processing")}</p>
                  </>
                )}

                {uploadStatus === "success" && state.file && (
                  <>
                    <Check className="mx-auto mb-4 h-12 w-12 text-green-500" />
                    <p className="text-lg font-medium text-green-700">
                      {t("fileUpload.success", {
                        fileName: state.file.name,
                        tokenCount: state.file.tokenCount.toLocaleString(),
                      })}
                    </p>
                    {isMultiFileCheckout && namespaceFiles.length > 0 && (
                      <div className="mt-3 flex flex-wrap justify-center gap-2">
                        {namespaceFiles.map(f => (
                          <span
                            key={f.name}
                            className="inline-flex items-center rounded-md bg-secondary px-2.5 py-1 text-xs font-medium"
                          >
                            <FileJson className="mr-1 h-3 w-3" />
                            {f.name}
                          </span>
                        ))}
                      </div>
                    )}
                    {state.detectedFormat && (
                      <span className="mt-2 inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                        {t("detectedFormat.label")}:{" "}
                        {detectedFormatLabel[state.detectedFormat] ?? state.detectedFormat}
                      </span>
                    )}
                    <p className="mt-2 text-sm text-muted-foreground">
                      {t("fileUpload.clickToReupload")}
                    </p>
                  </>
                )}

                {!isRestoring && uploadStatus === "error" && (
                  <>
                    <AlertCircle className="mx-auto mb-4 h-12 w-12 text-destructive" />
                    <p className="text-lg font-medium text-destructive">{uploadError}</p>
                    {validationErrors.length > 0 && (
                      <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto text-left text-sm text-destructive">
                        {validationErrors.map((err, i) => (
                          <li key={i} className="flex gap-1.5">
                            <span className="shrink-0">&bull;</span>
                            <span>{err}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-2 text-sm text-muted-foreground">
                      {t("fileUpload.clickToRetry")}
                    </p>
                    {isUploadRetryable && (uploadRetryFile || uploadRetryFiles) && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        onClick={event => {
                          event.stopPropagation();
                          handleUploadRetry();
                        }}
                      >
                        {t("fileUpload.retry")}
                      </Button>
                    )}
                  </>
                )}
              </div>

              {sessionInitError && (
                <div className="mt-3 rounded-lg border border-destructive bg-destructive/10 p-3">
                  <p className="flex items-center gap-2 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    {t("fileUpload.sessionError")}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => {
                      setSessionInitError(false);
                      setSessionReady(false);
                    }}
                  >
                    {t("fileUpload.retry")}
                  </Button>
                </div>
              )}

              {restorationError && !state.file && (
                <div className="mt-3 rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-3">
                  <p className="flex items-center gap-2 text-sm text-yellow-600 dark:text-yellow-400">
                    <AlertCircle className="h-4 w-4" />
                    {t("fileUpload.restorationFailed")}
                  </p>
                </div>
              )}
            </section>
          </TabsContent>

          {!isJsonFrameworkCheckout(checkoutType) && (
            <TabsContent value="store-listing">
              <section className="space-y-6 pt-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <Type className="h-4 w-4 text-muted-foreground" />
                      {t("storeListing.extensionNameLabel")}
                    </label>
                    <CharCounter current={storeAppName.length} max={STORE_FIELD_LIMITS.appName} />
                  </div>
                  <Input
                    placeholder={t("storeListing.extensionNamePlaceholder")}
                    value={storeAppName}
                    onChange={e => setStoreAppName(e.target.value)}
                    maxLength={STORE_FIELD_LIMITS.appName + 10}
                    className={
                      storeAppName.length > STORE_FIELD_LIMITS.appName ? "border-destructive" : ""
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {t("storeListing.extensionNameHelper")}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      {t("storeListing.shortDescLabel")}
                    </label>
                    <CharCounter
                      current={storeShortDesc.length}
                      max={STORE_FIELD_LIMITS.shortDesc}
                    />
                  </div>
                  <Textarea
                    placeholder={t("storeListing.shortDescPlaceholder")}
                    value={storeShortDesc}
                    onChange={e => setStoreShortDesc(e.target.value)}
                    rows={2}
                    className={
                      storeShortDesc.length > STORE_FIELD_LIMITS.shortDesc
                        ? "border-destructive"
                        : ""
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {t("storeListing.shortDescHelper")}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <ScrollText className="h-4 w-4 text-muted-foreground" />
                      {t("storeListing.storeDescLabel")}
                    </label>
                    <CharCounter
                      current={storeStoreDesc.length}
                      max={STORE_FIELD_LIMITS.storeDesc}
                    />
                  </div>
                  <Textarea
                    placeholder={t("storeListing.storeDescPlaceholder")}
                    value={storeStoreDesc}
                    onChange={e => setStoreStoreDesc(e.target.value)}
                    rows={12}
                    className={`min-h-72 ${storeStoreDesc.length > STORE_FIELD_LIMITS.storeDesc ? "border-destructive" : ""}`}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t("storeListing.storeDescHelper")}
                  </p>
                  <p className="text-xs">
                    <a
                      href="/api/download/cws-localization-script"
                      download
                      className="text-primary hover:underline"
                    >
                      <Download className="mb-0.5 inline h-3 w-3" />{" "}
                      {t("storeListing.downloadScriptText")}
                    </a>{" "}
                    {t("storeListing.readHowToUsePrefix")}{" "}
                    <a href="#cws-info" className="text-primary hover:underline">
                      {t("storeListing.readHowToUseLinkText")}
                    </a>
                    .
                  </p>
                </div>

                {storeEstimating && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("storeListing.estimatingPrice")}
                  </div>
                )}

                {activeTab === "store-listing" && uploadStatus === "error" && uploadError && (
                  <div className="rounded-lg border border-destructive bg-destructive/10 p-3">
                    <p className="flex items-center gap-2 text-sm text-destructive">
                      <AlertCircle className="h-4 w-4" />
                      {uploadError}
                    </p>
                  </div>
                )}
              </section>
            </TabsContent>
          )}
        </Tabs>

        <div className="mt-8 space-y-8">
          {/* ICU Warning */}
          {uploadStatus === "success" && state.hasICU && (
            <div className="rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
                <div>
                  <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
                    {t("icuWarning.title")}
                  </p>
                  <p className="mt-0.5 text-xs text-yellow-600 dark:text-yellow-400">
                    {t("icuWarning.description")}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Output Structure */}
          {uploadStatus === "success" && isNextjsFormat && (
            <section className="space-y-3">
              <h2 className="text-sm font-medium">{t("outputStructure.title")}</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    state.outputStructure === "single-file"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="outputStructure"
                    value="single-file"
                    checked={state.outputStructure === "single-file"}
                    onChange={() => setOutputStructure("single-file")}
                    className="mt-0.5 accent-primary"
                  />
                  <div>
                    <p className="text-sm font-medium">{t("outputStructure.singleFile")}</p>
                    <p className="text-xs text-muted-foreground">
                      {t("outputStructure.singleFileDesc", { locale: "de" })}
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    state.outputStructure === "locale-folders"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="outputStructure"
                    value="locale-folders"
                    checked={state.outputStructure === "locale-folders"}
                    onChange={() => setOutputStructure("locale-folders")}
                    className="mt-0.5 accent-primary"
                  />
                  <div>
                    <p className="text-sm font-medium">{t("outputStructure.localeFolders")}</p>
                    <p className="text-xs text-muted-foreground">
                      {t("outputStructure.localeFoldersDesc", { locale: "de" })}
                    </p>
                  </div>
                </label>
              </div>
            </section>
          )}

          {/* Source Language & Extension Name */}
          {(uploadStatus === "success" ||
            checkoutType != null ||
            activeTab === "store-listing") && (
            <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("sourceLanguage.label")}</label>
                <Select
                  value={state.sourceLanguage}
                  onValueChange={setSourceLanguage}
                  disabled={!state.file && checkoutType == null && activeTab !== "store-listing"}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("sourceLanguage.placeholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_LANGUAGES.map(lang => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.name} ({lang.nativeName})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {state.file && (
                  <p className="text-xs text-muted-foreground">
                    {t("sourceLanguage.autoDetected")}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="extensionName">
                  {t(isNextjsFormat ? "extensionName.projectLabel" : "extensionName.label")}
                </label>
                <Input
                  id="extensionName"
                  name="extensionName"
                  autoComplete="on"
                  list="extension-name-suggestions"
                  placeholder={t(
                    isNextjsFormat
                      ? "extensionName.projectPlaceholder"
                      : "extensionName.placeholder",
                  )}
                  value={state.extensionName}
                  onChange={e => setExtensionName(e.target.value)}
                  onBlur={saveExtensionNameToSuggestions}
                />
                <datalist id="extension-name-suggestions">
                  {previousExtensionNames.map(name => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
                <div className="mt-2 flex items-center gap-2">
                  <Checkbox
                    id="translate-name"
                    checked={state.translateExtensionName}
                    onCheckedChange={checked => setTranslateExtensionName(checked === true)}
                  />
                  <label htmlFor="translate-name" className="text-sm text-muted-foreground">
                    {t(
                      isNextjsFormat
                        ? "extensionName.projectTranslateCheckbox"
                        : "extensionName.translateCheckbox",
                    )}
                  </label>
                </div>
              </div>
            </section>
          )}

          {/* Target Languages */}
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">{t("targetLanguages.title")}</h2>
                <p className="text-sm text-muted-foreground">
                  {t("targetLanguages.selectedCount", {
                    selected: state.targetLanguages.length,
                    total: availableTargetLanguages.length,
                  })}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-10 w-full sm:h-9 sm:w-auto"
                  onClick={selectAllTargetLanguages}
                >
                  {t("targetLanguages.selectAll")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-10 w-full sm:h-9 sm:w-auto"
                  onClick={deselectAllTargetLanguages}
                >
                  {t("targetLanguages.deselectAll")}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {availableTargetLanguages.map(lang => (
                <label
                  key={lang.code}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 transition-colors sm:p-2 ${
                    state.targetLanguages.includes(lang.code)
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <Checkbox
                    checked={state.targetLanguages.includes(lang.code)}
                    onCheckedChange={() => toggleTargetLanguage(lang.code)}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{lang.nativeName}</p>
                    <p className="truncate text-xs text-muted-foreground">{lang.name}</p>
                  </div>
                </label>
              ))}
            </div>

            {state.targetLanguages.length === 0 && (
              <p className="text-sm text-destructive">{t("targetLanguages.minRequired")}</p>
            )}
          </section>

          {/* Priority Processing */}
          <section className="space-y-2">
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                state.hasPriority
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <Checkbox
                checked={state.hasPriority}
                onCheckedChange={checked => setHasPriority(checked === true)}
              />
              <Zap
                className={`h-5 w-5 ${state.hasPriority ? "text-primary" : "text-muted-foreground"}`}
              />
              <div className="flex-1">
                <p className="font-medium">{t("priority.label")}</p>
                <p className="text-sm text-muted-foreground">{t("priority.description")}</p>
              </div>
            </label>
          </section>

          {/* Price Summary */}
          <Card className="bg-secondary/50">
            <CardContent className="p-6">
              <h2 className="mb-4 text-lg font-semibold">{t("priceSummary.title")}</h2>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("priceSummary.tokensDetected")}</span>
                  <span className="font-mono">
                    {storeEstimating ? (
                      <Loader2 className="inline h-3 w-3 animate-spin" />
                    ) : state.file ? (
                      state.file.tokenCount.toLocaleString()
                    ) : (
                      "—"
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t("priceSummary.languagesSelected")}
                  </span>
                  <span className="font-mono">{state.targetLanguages.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t("priceSummary.pricePerLanguage")}
                  </span>
                  <span className="font-mono">
                    {priceInfo ? `$${priceInfo.pricePerLanguage.toFixed(2)}` : "—"}
                  </span>
                </div>
                {state.hasICU && priceInfo && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("icuWarning.title")}</span>
                    <span className="font-mono">+${priceInfo.icuFee.toFixed(2)}</span>
                  </div>
                )}
                {state.hasPriority && priceInfo && (
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-primary">
                      {t("priceSummary.priorityProcessing")}
                    </span>
                    <span className="font-mono text-primary">
                      +${priceInfo.priorityFee.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="mt-3 border-t border-border pt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{t("priceSummary.total")}</span>
                    <span className="font-mono text-2xl font-bold">
                      {priceInfo ? `$${priceInfo.total.toFixed(2)} USD` : "—"}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Form */}
          <section className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="checkout-email" className="text-sm font-medium">
                {t("payment.emailLabel")}
              </label>
              <Input
                id="checkout-email"
                type="email"
                placeholder={t("payment.emailPlaceholder")}
                value={state.email}
                onChange={handleEmailChange}
                onBlur={validateEmail}
                className={emailError ? "border-destructive" : ""}
              />
              {emailError && <p className="text-sm text-destructive">{emailError}</p>}
              <p className="text-xs text-muted-foreground">{t("payment.emailHelp")}</p>
            </div>

            {checkoutError && (
              <div className="rounded-lg border border-destructive bg-destructive/10 p-3">
                <div className="flex flex-col gap-3 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    {checkoutError}
                  </p>
                  {isCheckoutRetryable && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handlePayment}
                      disabled={isPaymentLoading}
                    >
                      {t("payment.retry")}
                    </Button>
                  )}
                </div>
              </div>
            )}

            <Button
              className="w-full text-base font-semibold"
              size="lg"
              onClick={handlePayment}
              disabled={
                !state.file ||
                state.targetLanguages.length === 0 ||
                !state.email ||
                !!emailError ||
                isPaymentLoading
              }
            >
              {isPaymentLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("payment.redirecting")}
                </>
              ) : !state.file ? (
                t("payment.uploadFirst")
              ) : (
                <>
                  {t("payment.payButton")}
                  {priceInfo && ` - $${priceInfo.total.toFixed(2)}`}
                </>
              )}
            </Button>
          </section>

          {activeTab === "store-listing" && (
            <section
              id="cws-info"
              className="scroll-mt-8 rounded-lg border border-border bg-muted/50 p-6 space-y-4"
            >
              <h3 className="flex items-center gap-2 text-base font-semibold">
                <Info className="h-5 w-5 text-primary" />
                How to upload translations to Chrome Web Store
              </h3>

              <p className="text-sm text-muted-foreground">
                Chrome Web Store does not offer a bulk upload feature for store descriptions. With
                52 languages, manually copy-pasting each translation would take hours. Our
                automation script does it for you in under a minute &mdash; it runs directly in the
                CWS Developer Dashboard and fills in every language automatically. Extension name
                and short description are set via{" "}
                <code className="rounded bg-background px-1 py-0.5 text-xs font-mono">
                  manifest.json
                </code>{" "}
                and applied automatically from the{" "}
                <code className="rounded bg-background px-1 py-0.5 text-xs font-mono">
                  _locales
                </code>{" "}
                folder.
              </p>

              <div className="space-y-1">
                <p className="text-sm font-medium">Quick steps:</p>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                  <li>
                    Open your extension&apos;s <strong>Store Listing</strong> tab in the{" "}
                    <a
                      href="https://chrome.google.com/webstore/devconsole"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      CWS Developer Dashboard
                    </a>
                  </li>
                  <li>
                    Open DevTools (
                    <kbd className="rounded border border-border bg-background px-1 py-0.5 text-xs font-mono">
                      F12
                    </kbd>
                    ) and go to the <strong>Console</strong> tab
                  </li>
                  <li>
                    Type{" "}
                    <code className="rounded bg-background px-1 py-0.5 text-xs font-mono">
                      allow pasting
                    </code>{" "}
                    if Chrome blocks paste, then paste and run the script
                  </li>
                  <li>
                    A green file picker will appear &mdash; click it and select the{" "}
                    <code className="rounded bg-background px-1 py-0.5 text-xs font-mono">
                      _locales
                    </code>{" "}
                    folder from your downloaded ZIP
                  </li>
                  <li>
                    The script will automatically switch each language and fill in the store
                    description
                  </li>
                  <li>
                    Click <strong>Save draft</strong> when finished, then verify a few languages
                    manually
                  </li>
                </ol>
              </div>

              <p className="text-sm text-muted-foreground">
                The script reads every{" "}
                <code className="rounded bg-background px-1 py-0.5 text-xs font-mono">
                  messages.json
                </code>{" "}
                inside the{" "}
                <code className="rounded bg-background px-1 py-0.5 text-xs font-mono">
                  _locales
                </code>{" "}
                folder, extracts the{" "}
                <code className="rounded bg-background px-1 py-0.5 text-xs font-mono">
                  storeDesc
                </code>{" "}
                field for each locale, and fills them one by one. It automatically handles locale
                code differences (e.g.{" "}
                <code className="rounded bg-background px-1 py-0.5 text-xs font-mono">he</code>{" "}
                &rarr;{" "}
                <code className="rounded bg-background px-1 py-0.5 text-xs font-mono">iw</code> for
                Hebrew). If a locale cannot be found in the CWS dropdown, it is skipped with a
                console warning.
              </p>

              <div className="flex items-center gap-3 rounded-md border border-primary/20 bg-primary/5 px-4 py-3">
                <Download className="h-5 w-5 shrink-0 text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Download the CWS automation script</p>
                  <p className="text-xs text-muted-foreground">
                    Paste it into the Chrome DevTools console on the Store Listing page to bulk-fill
                    all languages at once.
                  </p>
                </div>
                <a
                  href="/api/download/cws-localization-script"
                  download
                  className="shrink-0 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  Download
                </a>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Re-upload Confirmation Dialog */}
      <AlertDialog open={showReuploadDialog} onOpenChange={setShowReuploadDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("reuploadDialog.title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("reuploadDialog.description")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingFile(null)}>
              {t("reuploadDialog.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleReuploadConfirm}>
              {t("reuploadDialog.replace")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
