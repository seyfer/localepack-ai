/**
 * Authentication API client
 * Handles login, registration, logout, and token management
 */

import { apiClient } from "./client";

export interface User {
  id: number;
  email: string | null;
  name: string | null;
  role: {
    id: number;
    name: string;
  };
  status: {
    id: number;
    name: string;
  };
  provider: string;
  socialId: string | null;
  firstName: string | null;
  lastName: string | null;
  photo: {
    id: string;
    path: string;
  } | null;
  // Stripe subscription fields
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  stripeProductId?: string | null;
  planName?: string | null;
  subscriptionStatus?: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  tokenExpires: number;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface UpdatePasswordData {
  password: string;
  oldPassword: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  hash: string;
  password: string;
}

export interface ConfirmEmailData {
  hash: string;
}

class AuthApiClient {
  /**
   * Login with email and password
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>("/api/v1/auth/email/login", credentials);

    // Store tokens in localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("accessToken", response.token);
      localStorage.setItem("refreshToken", response.refreshToken);
      localStorage.setItem("tokenExpires", response.tokenExpires.toString());
    }

    return response;
  }

  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<void> {
    await apiClient.post("/api/v1/auth/email/register", data);
  }

  /**
   * Confirm email with hash
   */
  async confirmEmail(hash: string): Promise<void> {
    await apiClient.post("/api/v1/auth/email/confirm", { hash });
  }

  /**
   * Confirm new email with hash
   */
  async confirmNewEmail(hash: string): Promise<void> {
    await apiClient.post("/api/v1/auth/email/confirm/new", { hash });
  }

  /**
   * Request password reset email
   */
  async forgotPassword(email: string): Promise<void> {
    await apiClient.post("/api/v1/auth/forgot/password", { email });
  }

  /**
   * Reset password with hash
   */
  async resetPassword(data: ResetPasswordData): Promise<void> {
    await apiClient.post("/api/v1/auth/reset/password", data);
  }

  /**
   * Get current authenticated user
   */
  async me(): Promise<User> {
    return apiClient.get<User>("/api/v1/auth/me");
  }

  /**
   * Refresh access token
   */
  async refresh(): Promise<LoginResponse> {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await apiClient.post<LoginResponse>(
      "/api/v1/auth/refresh",
      {},
      {
        headers: {
          Authorization: `Bearer ${refreshToken}`,
        },
      },
    );

    // Update stored tokens
    if (typeof window !== "undefined") {
      localStorage.setItem("accessToken", response.token);
      localStorage.setItem("refreshToken", response.refreshToken);
      localStorage.setItem("tokenExpires", response.tokenExpires.toString());
    }

    return response;
  }

  /**
   * Logout current user
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post("/api/v1/auth/logout", {});
    } finally {
      // Clear tokens even if API call fails
      if (typeof window !== "undefined") {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("tokenExpires");
      }
    }
  }

  /**
   * Update user password
   */
  async updatePassword(data: UpdatePasswordData): Promise<void> {
    await apiClient.patch("/api/v1/auth/me", data);
  }

  /**
   * Update user profile
   */
  async updateProfile(data: Partial<User>): Promise<User> {
    return apiClient.patch<User>("/api/v1/auth/me", data);
  }

  /**
   * Delete user account
   */
  async deleteAccount(): Promise<void> {
    await apiClient.delete("/api/v1/auth/me");
  }

  /**
   * Check if user is authenticated (has valid token)
   */
  isAuthenticated(): boolean {
    if (typeof window === "undefined") {
      return false;
    }

    const token = localStorage.getItem("accessToken");
    const expires = localStorage.getItem("tokenExpires");

    if (!token || !expires) {
      return false;
    }

    // Check if token is expired
    const expiresDate = new Date(parseInt(expires));
    return expiresDate > new Date();
  }

  /**
   * Get stored user data (cached)
   * Note: This returns cached data. Use me() for fresh data.
   */
  getCachedUser(): User | null {
    if (typeof window === "undefined") {
      return null;
    }

    const userData = localStorage.getItem("user");
    if (!userData) {
      return null;
    }

    try {
      return JSON.parse(userData);
    } catch {
      return null;
    }
  }

  /**
   * Cache user data in localStorage
   */
  cacheUser(user: User): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(user));
    }
  }

  /**
   * Clear cached user data
   */
  clearCachedUser(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("user");
    }
  }
}

// Export singleton instance
export const authApi = new AuthApiClient();

// Export class for testing
export { AuthApiClient };
