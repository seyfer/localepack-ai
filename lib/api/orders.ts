/**
 * Orders API client for localepack-ai
 *
 * Handles all order-related API calls:
 * - File upload (creates order)
 * - Checkout (creates Stripe session)
 * - Order status polling
 * - ZIP status polling
 * - Download (signed URL)
 * - Order restoration
 */

import { FormatType } from "@/lib/format-type";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
const SESSION_TOKEN_PREFIX = "localepack_session_token";
const REQUEST_TIMEOUT_MS = 15000;
const RETRY_DELAYS_MS = [1000, 2000, 4000];

// ============================================================================
// Types
// ============================================================================

export interface OrdersApiError {
  message: string;
  statusCode: number;
  error?: string;
  code?: string;
}

export interface UploadResponse {
  success: boolean;
  fileId?: string;
  fileName?: string;
  fileSize?: number;
  keyCount?: number;
  tokenCount?: number;
  pricePerLanguage?: number;
  baseFee?: number;
  detectedLanguage?: string;
  detectedFormat?: FormatType;
  hasICU?: boolean;
  nestingDepth?: number;
  hasPluralisation?: boolean;
  isValid: boolean;
  orderCreated?: boolean;
  errors?: string[];
  namespaces?: string[];
}

export interface CheckoutRequest {
  orderUUID: string;
  email: string;
  targetLanguages: string[];
  displayPrice: number;
  hasPriority: boolean;
  formatType?: FormatType;
  outputStructure?: string;
  translateExtensionName?: boolean;
  successUrl?: string;
  cancelUrl?: string;
}

export interface CheckoutResponse {
  success: boolean;
  checkoutUrl: string;
  sessionId: string;
}

export interface CheckoutErrorResponse {
  error: string;
  code: "PRICE_MISMATCH" | "NO_ORDER" | "INVALID_ORDER" | "ALREADY_PAID";
  expectedPrice?: number;
}

export interface LanguageStatus {
  code: string;
  name: string;
  status: "pending" | "processing" | "completed" | "error";
  progress?: number;
}

export type OrderStatus = "CREATED" | "IN_PROCESS" | "COMPLETED" | "FAILED" | "CANCELED";

export interface TranslationsStatusResponse {
  orderStatus: OrderStatus;
  languages: LanguageStatus[];
  completedCount: number;
  totalCount: number;
  completionPercentage: number;
}

/** Raw BE response shape (before mapping) */
interface TranslationsStatusRawResponse {
  orderStatus: string;
  languages: LanguageStatus[];
  completedLanguages: number;
  totalLanguages: number;
}

export interface ZipStatusResponse {
  isZipReady: boolean;
}

export interface DownloadResponse {
  signedUrl: string;
  expiresAt: string;
  fileName: string;
  fileSize?: number;
}

/** Raw BE response shape (before mapping) */
interface DownloadRawResponse {
  downloadUrl: string;
  expiresAt: string;
  fileName: string;
  fileSize?: number;
}

export interface OrderResponse {
  id: number;
  uuid: string;
  status: OrderStatus;
  email: string;
  sourceLanguage: string;
  targetLanguages: string[] | null;
  extensionName: string | null;
  translateExtensionName: boolean;
  tokenCount: number | null;
  pricePerLanguage: number | null;
  totalPrice: number | null;
  hasPriority: boolean;
  stripeSessionId: string | null;
  paidAt: string | null;
  isZipReady: boolean;
  completedAt: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  fileInfo: { fileName: string; fileSize: number } | null;
}

// ============================================================================
// API Client
// ============================================================================

class OrdersApiClient {
  private baseUrl: string;
  private orderUUID: string | null = null;
  private refreshingSession: Promise<void> | null = null;
  private sessionTokens = new Map<string, string>();
  private initializingSessions = new Map<
    string,
    Promise<{ token: string; orderUUID: string; expiresAt: string }>
  >();

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Store the orderUUID for 401 recovery (session re-init)
   */
  setOrderUUID(uuid: string): void {
    this.orderUUID = uuid;
  }

  /**
   * Build per-order token key
   */
  private getTokenKey(): string {
    return this.orderUUID ? `${SESSION_TOKEN_PREFIX}_${this.orderUUID}` : SESSION_TOKEN_PREFIX;
  }

  /**
   * Get the session token for the current order (in-memory)
   */
  private getSessionToken(): string | null {
    return this.sessionTokens.get(this.getTokenKey()) ?? null;
  }

  /**
   * Set the session token (in-memory, not accessible via XSS)
   */
  setSessionToken(token: string): void {
    this.sessionTokens.set(this.getTokenKey(), token);
  }

  /**
   * Clear the session token
   */
  clearSessionToken(): void {
    this.sessionTokens.delete(this.getTokenKey());
  }

  /**
   * Build headers with session token
   */
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    const token = this.getSessionToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Handle API error responses
   */
  private async handleError(response: Response): Promise<OrdersApiError> {
    let error: OrdersApiError = {
      message: "An error occurred",
      statusCode: response.status,
    };

    try {
      const data = await response.json();
      error = {
        message: data.message || error.message,
        statusCode: response.status,
        error: data.error,
        code: data.code,
      };
    } catch {
      error.message = response.statusText || error.message;
    }

    return error;
  }

  /**
   * Make a request to the API
   */
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    return this.requestWithRetry<T>(endpoint, options, false);
  }

  private async requestWithRetry<T>(
    endpoint: string,
    options: RequestInit,
    isRetryAfter401: boolean,
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const buildHeaders = () => {
      const headers = {
        ...this.getHeaders(),
        ...(options.headers as Record<string, string>),
      };
      if (options.body instanceof FormData) {
        delete headers["Content-Type"];
      }
      return headers;
    };

    const attemptRequest = async (): Promise<T> => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      try {
        const response = await fetch(url, {
          ...options,
          headers: buildHeaders(),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw await this.handleError(response);
        }

        if (response.status === 204) {
          return undefined as T;
        }

        const newToken = response.headers.get("X-Session-Token");
        if (newToken) {
          this.setSessionToken(newToken);
        }

        return response.json();
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          const timeoutError: OrdersApiError = {
            message: "Request timed out. Please try again.",
            statusCode: 0,
            code: "TIMEOUT",
          };
          throw timeoutError;
        }

        if (this.isOrdersApiError(error)) {
          throw error;
        }

        const networkError: OrdersApiError = {
          message: "Network error. Please try again.",
          statusCode: 0,
          code: "NETWORK_ERROR",
        };
        throw networkError;
      } finally {
        clearTimeout(timeoutId);
      }
    };

    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
      try {
        return await attemptRequest();
      } catch (error) {
        const apiError = error as OrdersApiError;

        // On 401, try refreshing the session and retry once
        if (apiError.statusCode === 401 && !isRetryAfter401) {
          try {
            await this.refreshSession();
            return this.requestWithRetry<T>(endpoint, options, true);
          } catch {
            throw apiError;
          }
        }

        if (!this.shouldRetry(apiError, attempt)) {
          throw apiError;
        }
        await this.delay(RETRY_DELAYS_MS[attempt]);
      }
    }

    const networkError: OrdersApiError = {
      message: "Network error. Please try again.",
      statusCode: 0,
      code: "NETWORK_ERROR",
    };
    throw networkError;
  }

  private isOrdersApiError(error: unknown): error is OrdersApiError {
    return (
      typeof error === "object" && error !== null && "statusCode" in error && "message" in error
    );
  }

  /**
   * Refresh the session token by re-initializing with stored orderUUID.
   * Deduplicates concurrent refresh attempts.
   */
  private async refreshSession(): Promise<void> {
    if (!this.orderUUID) {
      throw {
        message: "Session expired. Please refresh the page.",
        statusCode: 401,
      } as OrdersApiError;
    }

    if (this.refreshingSession) {
      return this.refreshingSession;
    }

    this.refreshingSession = (async () => {
      try {
        this.clearSessionToken();
        const response = await this.requestWithRetry<{
          token: string;
          orderUUID: string;
          expiresAt: string;
        }>(
          "/api/v1/session",
          { method: "POST", body: JSON.stringify({ orderUUID: this.orderUUID }) },
          true,
        );
        this.setSessionToken(response.token);
      } finally {
        this.refreshingSession = null;
      }
    })();

    return this.refreshingSession;
  }

  private shouldRetry(error: OrdersApiError, attempt: number): boolean {
    if (attempt >= RETRY_DELAYS_MS.length) {
      return false;
    }

    // Don't retry 401 here — handled separately via refreshSession
    if (error.statusCode >= 400 && error.statusCode < 500) {
      return false;
    }

    return error.code === "NETWORK_ERROR" || error.code === "TIMEOUT";
  }

  private async delay(ms: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, ms));
  }

  // ==========================================================================
  // API Methods
  // ==========================================================================

  /**
   * Upload a file to create an order
   * POST /api/v1/orders/upload
   *
   * Creates an order in the backend and returns token count and pricing info
   */
  async uploadFile(
    file: File,
    orderUUID: string,
    options?: { extensionName?: string; formatType?: string },
  ): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("orderUUID", orderUUID);
    if (options?.extensionName) {
      formData.append("extensionName", options.extensionName);
    }
    if (options?.formatType) {
      formData.append("formatType", options.formatType);
    }

    return this.request<UploadResponse>("/api/v1/orders/upload", {
      method: "POST",
      body: formData,
    });
  }

  /**
   * Upload multiple namespace files for i18next format
   * POST /api/v1/orders/upload-files
   */
  async uploadFiles(
    files: File[],
    orderUUID: string,
    options?: { extensionName?: string; formatType?: string },
  ): Promise<UploadResponse> {
    const formData = new FormData();
    for (const file of files) {
      formData.append("files", file);
    }
    formData.append("orderUUID", orderUUID);
    if (options?.extensionName) {
      formData.append("extensionName", options.extensionName);
    }
    if (options?.formatType) {
      formData.append("formatType", options.formatType);
    }

    return this.request<UploadResponse>("/api/v1/orders/upload-files", {
      method: "POST",
      body: formData,
    });
  }

  /**
   * Create a Stripe checkout session for the order
   * POST /api/v1/orders/checkout
   *
   * Validates price and creates Stripe checkout session
   */
  async checkout(data: CheckoutRequest): Promise<CheckoutResponse> {
    return this.request<CheckoutResponse>("/api/v1/orders/checkout", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  /**
   * Get translations status for an order (Phase 1 polling)
   * GET /api/v1/orders/:uuid/translations-status
   *
   * Heavy endpoint - poll every 3s during IN_PROCESS
   */
  async getTranslationsStatus(orderId: string): Promise<TranslationsStatusResponse> {
    const raw = await this.request<TranslationsStatusRawResponse>(
      `/api/v1/orders/${orderId}/translations-status`,
    );

    const completedCount = raw.completedLanguages;
    const totalCount = raw.totalLanguages;
    const completionPercentage =
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
      orderStatus: raw.orderStatus as OrderStatus,
      languages: raw.languages,
      completedCount,
      totalCount,
      completionPercentage,
    };
  }

  /**
   * Get ZIP status for an order (Phase 2 polling)
   * GET /api/v1/orders/:uuid/zip-status
   *
   * Lightweight endpoint - poll every 1s when order is COMPLETED
   */
  async getZipStatus(orderId: string): Promise<ZipStatusResponse> {
    return this.request<ZipStatusResponse>(`/api/v1/orders/${orderId}/zip-status`);
  }

  /**
   * Get signed download URL for the ZIP file
   * GET /api/v1/orders/:uuid/download
   *
   * Returns a signed URL with 1-hour expiry
   */
  async getDownloadUrl(orderId: string): Promise<DownloadResponse> {
    const raw = await this.request<DownloadRawResponse>(`/api/v1/orders/${orderId}/download`);

    return {
      signedUrl: raw.downloadUrl,
      expiresAt: raw.expiresAt,
      fileName: raw.fileName,
      fileSize: raw.fileSize,
    };
  }

  /**
   * Retry a failed order
   * POST /api/v1/orders/:uuid/retry
   *
   * Re-queues a FAILED order for processing
   */
  async retryOrder(orderId: string): Promise<{ success: boolean; message: string }> {
    return this.request<{ success: boolean; message: string }>(`/api/v1/orders/${orderId}/retry`, {
      method: "POST",
    });
  }

  /**
   * Get order details (for restoration)
   * GET /api/v1/orders/:uuid
   *
   * Fetch full order details for returning users
   */
  async getOrder(orderId: string): Promise<OrderResponse> {
    return this.request<OrderResponse>(`/api/v1/orders/${orderId}`);
  }

  /**
   * Initialize a new session
   * POST /api/v1/session
   *
   * Creates a new session and returns JWT token
   */
  async initializeSession(
    orderUUID: string,
  ): Promise<{ token: string; orderUUID: string; expiresAt: string }> {
    // Deduplicate concurrent inits for the same order (e.g. React StrictMode
    // double-invokes effects in dev). Without this, a single mount can fire
    // multiple POST /api/v1/session requests and trip the BE rate limiter.
    const inflight = this.initializingSessions.get(orderUUID);
    if (inflight) {
      return inflight;
    }

    const promise = this.request<{ token: string; orderUUID: string; expiresAt: string }>(
      "/api/v1/session",
      {
        method: "POST",
        body: JSON.stringify({ orderUUID }),
      },
    ).finally(() => {
      this.initializingSessions.delete(orderUUID);
    });

    this.initializingSessions.set(orderUUID, promise);
    return promise;
  }
}

// Export singleton instance
export const ordersApi = new OrdersApiClient();

// Export class for testing or custom instances
export { OrdersApiClient };
