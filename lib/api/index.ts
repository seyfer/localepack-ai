/**
 * Centralized exports for API clients
 */

// Client-side API (use in 'use client' components)
export { apiClient, ApiClient } from "./client";
export {
  authApi,
  AuthApiClient,
  type User,
  type LoginResponse,
  type LoginCredentials,
  type RegisterData,
} from "./auth";
export { userApi, UserApiClient, type ActivityLog, type UpdateUserData } from "./users";
export {
  ordersApi,
  OrdersApiClient,
  type UploadResponse,
  type CheckoutRequest,
  type CheckoutResponse,
  type CheckoutErrorResponse,
  type LanguageStatus,
  type OrderStatus,
  type TranslationsStatusResponse,
  type ZipStatusResponse,
  type DownloadResponse,
  type OrderResponse,
  type OrdersApiError,
} from "./orders";

// Server-side API (use in Server Components, Server Actions, Route Handlers)
export { getCurrentUser, getActivityLogs, isAuthenticated, callApi } from "./server";

// Shared types
export * from "./types";
