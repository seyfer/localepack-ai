// @vitest-environment jsdom
import { AuthApiClient } from "@/lib/api/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPost = vi.fn();
const mockGet = vi.fn();
const mockPatch = vi.fn();
const mockDelete = vi.fn();

vi.mock("@/lib/api/client", () => ({
  apiClient: {
    post: (...args: unknown[]) => mockPost(...args),
    get: (...args: unknown[]) => mockGet(...args),
    patch: (...args: unknown[]) => mockPatch(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
  },
}));

const localStorageMock = (() => {
  const store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(k => delete store[k]);
    }),
  };
})();

Object.defineProperty(globalThis, "localStorage", {
  value: localStorageMock,
  writable: true,
});

describe("AuthApiClient", () => {
  let client: AuthApiClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new AuthApiClient();
  });

  describe("login", () => {
    it("should POST credentials and store token in localStorage", async () => {
      const response = {
        token: "access-123",
        refreshToken: "refresh-456",
        tokenExpires: Date.now() + 3600000,
        user: { id: 1, email: "u@example.com", name: "User" },
      };
      mockPost.mockResolvedValueOnce(response);

      const result = await client.login({ email: "u@example.com", password: "secret123" });

      expect(mockPost).toHaveBeenCalledWith("/api/v1/auth/email/login", {
        email: "u@example.com",
        password: "secret123",
      });
      expect(result).toEqual(response);
      expect(localStorageMock.setItem).toHaveBeenCalledWith("accessToken", "access-123");
      expect(localStorageMock.setItem).toHaveBeenCalledWith("refreshToken", "refresh-456");
    });

    it("should store user data in localStorage cache when login returns user", async () => {
      const user = {
        id: 1,
        email: "u@example.com",
        name: "User",
        role: { id: 1, name: "user" },
        status: { id: 1, name: "active" },
        provider: "email",
        socialId: null,
        firstName: null,
        lastName: null,
        photo: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      };
      mockPost.mockResolvedValueOnce({
        token: "t",
        refreshToken: "r",
        tokenExpires: 1,
        user,
      });

      await client.login({ email: "u@example.com", password: "p" });

      expect(localStorageMock.setItem).toHaveBeenCalledWith("accessToken", "t");
    });

    it("should return LoginResponse with user and token", async () => {
      const loginResponse = {
        token: "jwt",
        refreshToken: "ref",
        tokenExpires: 12345,
        user: { id: 1, email: "a@b.com" },
      };
      mockPost.mockResolvedValueOnce(loginResponse);

      const result = await client.login({ email: "a@b.com", password: "pass" });

      expect(result).toEqual(loginResponse);
    });

    it("should throw on invalid credentials (401)", async () => {
      mockPost.mockRejectedValueOnce(new Error("Invalid email or password"));

      await expect(client.login({ email: "bad@example.com", password: "wrong" })).rejects.toThrow(
        "Invalid email or password",
      );
    });
  });

  describe("register", () => {
    it("should POST registration data", async () => {
      mockPost.mockResolvedValueOnce(undefined);

      await client.register({
        email: "new@example.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
      });

      expect(mockPost).toHaveBeenCalledWith("/api/v1/auth/email/register", {
        email: "new@example.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
      });
    });

    it("should throw on duplicate email (409)", async () => {
      mockPost.mockRejectedValueOnce(new Error("User already exists"));

      await expect(
        client.register({ email: "existing@example.com", password: "pass123" }),
      ).rejects.toThrow("User already exists");
    });
  });

  describe("logout", () => {
    it("should clear token from localStorage", async () => {
      mockPost.mockResolvedValueOnce(undefined);

      await client.logout();

      expect(localStorageMock.removeItem).toHaveBeenCalledWith("accessToken");
      expect(localStorageMock.removeItem).toHaveBeenCalledWith("refreshToken");
      expect(localStorageMock.removeItem).toHaveBeenCalledWith("tokenExpires");
    });

    it("should clear cached user data", async () => {
      mockPost.mockResolvedValueOnce(undefined);
      (localStorageMock as unknown as { store: Record<string, string> }).store = {
        user: "{}",
      };

      await client.logout();

      expect(localStorageMock.removeItem).toHaveBeenCalled();
    });

    it("should call logout endpoint", async () => {
      mockPost.mockResolvedValueOnce(undefined);

      await client.logout();

      expect(mockPost).toHaveBeenCalledWith("/api/v1/auth/logout", {});
    });
  });

  describe("isAuthenticated", () => {
    it("should return true when valid token exists", () => {
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockImplementation((key: string) => {
        if (key === "accessToken") return "some-jwt";
        if (key === "tokenExpires") return String(Date.now() + 3600000);
        return null;
      });

      expect(client.isAuthenticated()).toBe(true);
    });

    it("should return false when no token exists", () => {
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);

      expect(client.isAuthenticated()).toBe(false);
    });

    it("should return false when token is expired", () => {
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockImplementation((key: string) => {
        if (key === "accessToken") return "expired-jwt";
        if (key === "tokenExpires") return String(Date.now() - 1000);
        return null;
      });

      expect(client.isAuthenticated()).toBe(false);
    });
  });

  describe("getCachedUser", () => {
    it("should return cached user from localStorage when available", () => {
      const user = { id: 1, email: "u@example.com", name: "User" };
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockImplementation((key: string) => {
        if (key === "user") return JSON.stringify(user);
        return null;
      });

      expect(client.getCachedUser()).toEqual(user);
    });

    it("should return null when cache is empty", () => {
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);

      expect(client.getCachedUser()).toBeNull();
    });
  });

  describe("me", () => {
    it("should fetch user from API", async () => {
      const user = { id: 1, email: "u@example.com" };
      mockGet.mockResolvedValueOnce(user);

      const result = await client.me();

      expect(mockGet).toHaveBeenCalledWith("/api/v1/auth/me");
      expect(result).toEqual(user);
    });
  });

  describe("refreshToken", () => {
    it("should exchange refresh token for new access token", async () => {
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockImplementation((key: string) => {
        if (key === "refreshToken") return "old-refresh";
        return null;
      });
      mockPost.mockResolvedValueOnce({
        token: "new-access",
        refreshToken: "new-refresh",
        tokenExpires: Date.now() + 3600,
      });

      const result = await client.refresh();

      expect(mockPost).toHaveBeenCalledWith(
        "/api/v1/auth/refresh",
        {},
        expect.objectContaining({
          headers: { Authorization: "Bearer old-refresh" },
        }),
      );
      expect(result.token).toBe("new-access");
      expect(localStorageMock.setItem).toHaveBeenCalledWith("accessToken", "new-access");
    });

    it("should throw when no refresh token available", async () => {
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);

      await expect(client.refresh()).rejects.toThrow("No refresh token available");
    });
  });

  describe("confirmEmail", () => {
    it("should POST confirm email with hash", async () => {
      mockPost.mockResolvedValueOnce(undefined);

      await client.confirmEmail("confirm-hash-123");

      expect(mockPost).toHaveBeenCalledWith("/api/v1/auth/email/confirm", {
        hash: "confirm-hash-123",
      });
    });
  });

  describe("confirmNewEmail", () => {
    it("should POST confirm new email with hash", async () => {
      mockPost.mockResolvedValueOnce(undefined);

      await client.confirmNewEmail("new-email-hash-456");

      expect(mockPost).toHaveBeenCalledWith("/api/v1/auth/email/confirm/new", {
        hash: "new-email-hash-456",
      });
    });
  });

  describe("forgotPassword", () => {
    it("should POST forgot password with email", async () => {
      mockPost.mockResolvedValueOnce(undefined);

      await client.forgotPassword("user@example.com");

      expect(mockPost).toHaveBeenCalledWith("/api/v1/auth/forgot/password", {
        email: "user@example.com",
      });
    });
  });

  describe("resetPassword", () => {
    it("should POST reset password with hash and new password", async () => {
      mockPost.mockResolvedValueOnce(undefined);

      await client.resetPassword({ hash: "reset-hash", password: "newpass123" });

      expect(mockPost).toHaveBeenCalledWith("/api/v1/auth/reset/password", {
        hash: "reset-hash",
        password: "newpass123",
      });
    });
  });

  describe("updatePassword", () => {
    it("should PATCH user password", async () => {
      mockPatch.mockResolvedValueOnce(undefined);

      await client.updatePassword({ password: "new123", oldPassword: "old123" });

      expect(mockPatch).toHaveBeenCalledWith("/api/v1/auth/me", {
        password: "new123",
        oldPassword: "old123",
      });
    });
  });

  describe("updateProfile", () => {
    it("should PATCH user profile and return updated user", async () => {
      const updatedUser = { id: 1, email: "u@example.com", firstName: "Updated" };
      mockPatch.mockResolvedValueOnce(updatedUser);

      const result = await client.updateProfile({ firstName: "Updated" } as never);

      expect(mockPatch).toHaveBeenCalledWith("/api/v1/auth/me", { firstName: "Updated" });
      expect(result).toEqual(updatedUser);
    });
  });

  describe("deleteAccount", () => {
    it("should DELETE user account", async () => {
      mockDelete.mockResolvedValueOnce(undefined);

      await client.deleteAccount();

      expect(mockDelete).toHaveBeenCalledWith("/api/v1/auth/me");
    });
  });

  describe("getCachedUser edge cases", () => {
    it("should return null when cached data is invalid JSON", () => {
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockImplementation((key: string) => {
        if (key === "user") return "not-valid-json{{{";
        return null;
      });

      expect(client.getCachedUser()).toBeNull();
    });
  });

  describe("cacheUser", () => {
    it("should store user as JSON in localStorage", () => {
      const user = {
        id: 1,
        email: "u@example.com",
        name: "Test User",
      } as never;

      client.cacheUser(user);

      expect(localStorageMock.setItem).toHaveBeenCalledWith("user", JSON.stringify(user));
    });
  });

  describe("clearCachedUser", () => {
    it("should remove user from localStorage", () => {
      client.clearCachedUser();

      expect(localStorageMock.removeItem).toHaveBeenCalledWith("user");
    });
  });
});
