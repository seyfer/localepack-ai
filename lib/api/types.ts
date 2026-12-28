/**
 * Shared TypeScript types for API communication
 */

// Re-export from auth for convenience
export type { User, LoginResponse, LoginCredentials, RegisterData } from "./auth";
export type { ActivityLog, UpdateUserData } from "./users";

// Activity types matching backend enum
export enum ActivityType {
  SIGN_UP = "SIGN_UP",
  SIGN_IN = "SIGN_IN",
  SIGN_OUT = "SIGN_OUT",
  UPDATE_PASSWORD = "UPDATE_PASSWORD",
  DELETE_ACCOUNT = "DELETE_ACCOUNT",
  UPDATE_ACCOUNT = "UPDATE_ACCOUNT",
}

// Role enum matching backend
export enum RoleEnum {
  admin = 1,
  user = 2,
}

// Status enum matching backend
export enum StatusEnum {
  inactive = 1,
  active = 2,
}

// API Error response
export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
  errors?: Record<string, string | string[]>;
}

// Action state for form handling (Next.js server actions)
export type ActionState = {
  error?: string;
  success?: string;
  [key: string]: unknown;
};
