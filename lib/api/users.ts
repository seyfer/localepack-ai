/**
 * User API client
 * Handles user-related operations
 */

import { User } from "./auth";
import { apiClient } from "./client";

export interface ActivityLog {
  id: number;
  action: string;
  timestamp: Date;
  ipAddress: string | null;
}

export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  photo?: string;
}

class UserApiClient {
  /**
   * Get current user profile
   */
  async getProfile(): Promise<User> {
    return apiClient.get<User>("/api/v1/auth/me");
  }

  /**
   * Update user profile
   */
  async updateProfile(data: UpdateUserData): Promise<User> {
    return apiClient.patch<User>("/api/v1/auth/me", data);
  }

  /**
   * Get user's activity logs
   * Note: This endpoint might need to be created in the backend
   * or we can use the existing session history
   */
  async getActivityLogs(): Promise<ActivityLog[]> {
    // This endpoint would need to be created in the NestJS backend
    // For now, return empty array or implement via sessions
    return apiClient.get<ActivityLog[]>("/api/v1/users/activity");
  }

  /**
   * Delete user account
   */
  async deleteAccount(): Promise<void> {
    await apiClient.delete("/api/v1/auth/me");
  }

  /**
   * Update user email
   */
  async updateEmail(email: string): Promise<void> {
    await apiClient.patch("/api/v1/auth/me", { email });
  }

  /**
   * Update user password
   */
  async updatePassword(oldPassword: string, newPassword: string): Promise<void> {
    await apiClient.patch("/api/v1/auth/me", {
      password: newPassword,
      oldPassword,
    });
  }
}

// Export singleton instance
export const userApi = new UserApiClient();

// Export class for testing
export { UserApiClient };
