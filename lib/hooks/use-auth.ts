/**
 * React hooks for authentication
 * Uses SWR for data fetching and caching
 */

"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { authApi, type LoginCredentials, type RegisterData, type User } from "@/lib/api/auth";
import useSWR from "swr";

/**
 * Hook to get current authenticated user
 */
export function useUser() {
  const { data, error, isLoading, mutate } = useSWR<User | null>(
    "/api/user",
    async () => {
      try {
        if (!authApi.isAuthenticated()) {
          return null;
        }
        const user = await authApi.me();
        authApi.cacheUser(user);
        return user;
      } catch (_error) {
        authApi.clearCachedUser();
        return null;
      }
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  return {
    user: data,
    isLoading,
    isError: error,
    mutate,
  };
}

/**
 * Hook for authentication actions
 */
export function useAuth() {
  const router = useRouter();
  const { mutate } = useUser();

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      try {
        const response = await authApi.login(credentials);
        authApi.cacheUser(response.user);
        await mutate(response.user);
        return { success: true, user: response.user };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Login failed",
        };
      }
    },
    [mutate],
  );

  const register = useCallback(async (data: RegisterData) => {
    try {
      await authApi.register(data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Registration failed",
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
      authApi.clearCachedUser();
      await mutate(null);
      router.push("/sign-in");
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Logout failed",
      };
    }
  }, [mutate, router]);

  const updatePassword = useCallback(async (oldPassword: string, newPassword: string) => {
    try {
      await authApi.updatePassword({
        password: newPassword,
        oldPassword,
      });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Password update failed",
      };
    }
  }, []);

  const deleteAccount = useCallback(async () => {
    try {
      await authApi.deleteAccount();
      authApi.clearCachedUser();
      await mutate(null);
      router.push("/");
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Account deletion failed",
      };
    }
  }, [mutate, router]);

  return {
    login,
    register,
    logout,
    updatePassword,
    deleteAccount,
    isAuthenticated: authApi.isAuthenticated(),
  };
}

/**
 * Hook to require authentication
 * Redirects to sign-in if not authenticated
 */
export function useRequireAuth() {
  const { user, isLoading } = useUser();
  const router = useRouter();

  if (!isLoading && !user) {
    router.push("/sign-in");
  }

  return { user, isLoading };
}
