// @vitest-environment jsdom
import { type ReactNode } from "react";
import { useAuth, useUser } from "@/lib/hooks/use-auth";
import { act, renderHook, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockAuthApi = vi.hoisted(() => ({
  isAuthenticated: vi.fn(),
  me: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  updatePassword: vi.fn(),
  deleteAccount: vi.fn(),
  cacheUser: vi.fn(),
  clearCachedUser: vi.fn(),
}));

vi.mock("@/lib/api/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/auth")>("@/lib/api/auth");
  return {
    ...actual,
    authApi: mockAuthApi,
  };
});

function wrapper({ children }: { children: ReactNode }) {
  return (
    <SWRConfig value={{ dedupingInterval: 0, provider: () => new Map() }}>{children}</SWRConfig>
  );
}

describe("useUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when not authenticated", async () => {
    mockAuthApi.isAuthenticated.mockReturnValue(false);

    const { result } = renderHook(() => useUser(), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user).toBeNull();
    expect(mockAuthApi.me).not.toHaveBeenCalled();
  });

  it("returns user when authenticated", async () => {
    const user = { id: 1, email: "u@example.com" };
    mockAuthApi.isAuthenticated.mockReturnValue(true);
    mockAuthApi.me.mockResolvedValueOnce(user);

    const { result } = renderHook(() => useUser(), { wrapper });

    await waitFor(() => {
      expect(result.current.user).toEqual(user);
    });

    expect(mockAuthApi.me).toHaveBeenCalled();
    expect(mockAuthApi.cacheUser).toHaveBeenCalledWith(user);
  });

  it("clears cached user and returns null when me() throws", async () => {
    mockAuthApi.isAuthenticated.mockReturnValue(true);
    mockAuthApi.me.mockRejectedValueOnce(new Error("Unauthorized"));

    const { result } = renderHook(() => useUser(), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user).toBeNull();
    expect(mockAuthApi.clearCachedUser).toHaveBeenCalled();
  });
});

describe("useAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthApi.isAuthenticated.mockReturnValue(false);
  });

  describe("login", () => {
    it("caches user and returns success on successful login", async () => {
      const user = { id: 1, email: "u@example.com" };
      mockAuthApi.login.mockResolvedValueOnce({ user, token: "t", refreshToken: "r" });

      const { result } = renderHook(() => useAuth(), { wrapper });

      let loginResult: { success: boolean; user?: unknown };
      await act(async () => {
        loginResult = await result.current.login({ email: "u@example.com", password: "pass" });
      });

      expect(loginResult!.success).toBe(true);
      expect(loginResult!.user).toEqual(user);
      expect(mockAuthApi.cacheUser).toHaveBeenCalledWith(user);
    });

    it("returns error on login failure", async () => {
      mockAuthApi.login.mockRejectedValueOnce(new Error("Invalid credentials"));

      const { result } = renderHook(() => useAuth(), { wrapper });

      let loginResult: { success: boolean; error?: string };
      await act(async () => {
        loginResult = await result.current.login({ email: "u@example.com", password: "wrong" });
      });

      expect(loginResult!.success).toBe(false);
      expect(loginResult!.error).toBe("Invalid credentials");
    });
  });

  describe("register", () => {
    it("returns success on successful registration", async () => {
      mockAuthApi.register.mockResolvedValueOnce(undefined);

      const { result } = renderHook(() => useAuth(), { wrapper });

      let registerResult: { success: boolean };
      await act(async () => {
        registerResult = await result.current.register({
          email: "new@example.com",
          password: "pass123",
        });
      });

      expect(registerResult!.success).toBe(true);
    });

    it("returns error on registration failure", async () => {
      mockAuthApi.register.mockRejectedValueOnce(new Error("User already exists"));

      const { result } = renderHook(() => useAuth(), { wrapper });

      let registerResult: { success: boolean; error?: string };
      await act(async () => {
        registerResult = await result.current.register({
          email: "existing@example.com",
          password: "pass",
        });
      });

      expect(registerResult!.success).toBe(false);
      expect(registerResult!.error).toBe("User already exists");
    });
  });

  describe("logout", () => {
    it("clears cache and redirects to /sign-in on success", async () => {
      mockAuthApi.logout.mockResolvedValueOnce(undefined);

      const { result } = renderHook(() => useAuth(), { wrapper });

      let logoutResult: { success: boolean };
      await act(async () => {
        logoutResult = await result.current.logout();
      });

      expect(logoutResult!.success).toBe(true);
      expect(mockAuthApi.clearCachedUser).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/sign-in");
    });

    it("returns error on logout failure", async () => {
      mockAuthApi.logout.mockRejectedValueOnce(new Error("Network error"));

      const { result } = renderHook(() => useAuth(), { wrapper });

      let logoutResult: { success: boolean; error?: string };
      await act(async () => {
        logoutResult = await result.current.logout();
      });

      expect(logoutResult!.success).toBe(false);
      expect(logoutResult!.error).toBe("Network error");
    });
  });

  describe("updatePassword", () => {
    it("returns success on successful password update", async () => {
      mockAuthApi.updatePassword.mockResolvedValueOnce(undefined);

      const { result } = renderHook(() => useAuth(), { wrapper });

      let updateResult: { success: boolean };
      await act(async () => {
        updateResult = await result.current.updatePassword("old", "new");
      });

      expect(updateResult!.success).toBe(true);
      expect(mockAuthApi.updatePassword).toHaveBeenCalledWith({
        password: "new",
        oldPassword: "old",
      });
    });

    it("returns error on password update failure", async () => {
      mockAuthApi.updatePassword.mockRejectedValueOnce(new Error("Wrong password"));

      const { result } = renderHook(() => useAuth(), { wrapper });

      let updateResult: { success: boolean; error?: string };
      await act(async () => {
        updateResult = await result.current.updatePassword("wrong", "new");
      });

      expect(updateResult!.success).toBe(false);
      expect(updateResult!.error).toBe("Wrong password");
    });
  });

  describe("deleteAccount", () => {
    it("clears cache and redirects to / on success", async () => {
      mockAuthApi.deleteAccount.mockResolvedValueOnce(undefined);

      const { result } = renderHook(() => useAuth(), { wrapper });

      let deleteResult: { success: boolean };
      await act(async () => {
        deleteResult = await result.current.deleteAccount();
      });

      expect(deleteResult!.success).toBe(true);
      expect(mockAuthApi.clearCachedUser).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/");
    });

    it("returns error on deleteAccount failure", async () => {
      mockAuthApi.deleteAccount.mockRejectedValueOnce(new Error("Server error"));

      const { result } = renderHook(() => useAuth(), { wrapper });

      let deleteResult: { success: boolean; error?: string };
      await act(async () => {
        deleteResult = await result.current.deleteAccount();
      });

      expect(deleteResult!.success).toBe(false);
      expect(deleteResult!.error).toBe("Server error");
    });
  });
});
