/**
 * Server-side API utilities
 * For use in Server Components, Server Actions, and Route Handlers
 */

import { cookies } from "next/headers";

import { type User } from "./auth";
import { type ActivityLog } from "./users";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

/**
 * Get access token from cookies (server-side)
 */
async function getAccessToken(): Promise<string | null> {
  try {
    const token = (await cookies()).get("accessToken")?.value;
    return token || null;
  } catch (_error) {
    // During prerendering/build time, cookies() throws an error
    // This is expected and we should return null
    return null;
  }
}

/**
 * Make an authenticated API request from the server
 */
async function serverApiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T | null> {
  try {
    const token = await getAccessToken();

    // Skip fetch during prerendering if no token
    if (!token) {
      return null;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      cache: "no-store", // Always fetch fresh data for server components
    });

    if (!response.ok) {
      return null;
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return null;
    }

    return await response.json();
  } catch (_error) {
    // During prerendering, fetch() throws - this is expected
    // Return null to allow pages to prerender without user data
    return null;
    return null;
  }
}

/**
 * Get current authenticated user (server-side)
 */
export async function getCurrentUser(): Promise<User | null> {
  return serverApiRequest<User>("/api/v1/auth/me");
}

/**
 * Get user's activity logs (server-side)
 */
export async function getActivityLogs(): Promise<ActivityLog[]> {
  const logs = await serverApiRequest<ActivityLog[]>("/api/v1/users/activity");
  return logs || [];
}

/**
 * Check if user is authenticated (server-side)
 */
export async function isAuthenticated(): Promise<boolean> {
  const token = await getAccessToken();
  return token !== null;
}

/**
 * Generic server API call helper
 * Use this for custom endpoints
 */
export async function callApi<T>(endpoint: string, options?: RequestInit): Promise<T | null> {
  return serverApiRequest<T>(endpoint, options);
}
