import { beforeEach, describe, expect, it, vi } from "vitest";

const mockCookies = vi.fn();
const mockRedirect = vi.fn();
const mockGetCurrentUser = vi.fn();

vi.mock("next/headers", () => ({
  cookies: () => mockCookies(),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    mockRedirect(url);
    throw new Error("REDIRECT");
  },
}));

vi.mock("@/lib/api/server", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

vi.mock("@/lib/payments/stripe", () => ({
  createCheckoutSession: vi.fn(() => Promise.resolve()),
}));

// The real `getTranslations` needs a Next request context. Serve the English
// catalog through next-intl's own translator so assertions see real copy.
vi.mock("next-intl/server", async () => {
  const { createTranslator } = await import("next-intl");
  const messages = (await import("@/messages/en.json")).default;
  return {
    getTranslations: async (namespace?: string) =>
      createTranslator({ locale: "en", messages, namespace: namespace as never }),
  };
});

const mockSet = vi.fn();
const mockDelete = vi.fn();
const mockGet = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  mockCookies.mockResolvedValue({
    set: mockSet,
    delete: mockDelete,
    get: mockGet,
  });
});

describe("signIn", () => {
  it("should validate email and password with Zod", async () => {
    const { signIn } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("email", "invalid");
    formData.set("password", "short");

    const result = await signIn({}, formData);

    expect(result).toHaveProperty("error");
    expect((result as { error?: string }).error).toBeTruthy();
  });

  it("should return error on invalid credentials (401)", async () => {
    const { signIn } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("email", "user@example.com");
    formData.set("password", "password123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ message: "Invalid email or password" }),
    });

    const result = await signIn({}, formData);

    expect(result).toHaveProperty("error");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });
});

describe("signUp", () => {
  it("should validate registration fields with Zod", async () => {
    const { signUp } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("email", "bad-email");
    formData.set("password", "short");

    const result = await signUp({}, formData);

    expect(result).toHaveProperty("error");
  });

  it("should return error on duplicate email", async () => {
    const { signUp } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("email", "existing@example.com");
    formData.set("password", "password123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 409,
      json: () => Promise.resolve({ message: "User already exists" }),
    });

    const result = await signUp({}, formData);

    expect(result).toHaveProperty("error");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });
});

describe("signOut", () => {
  it("should delete auth cookie and redirect", async () => {
    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi
      .fn()
      .mockResolvedValue({ ok: true });

    const { signOut } = await import("@/app/[locale]/(login)/actions");

    await expect(signOut()).rejects.toThrow("REDIRECT");
    expect(mockDelete).toHaveBeenCalledWith("accessToken");
    expect(mockDelete).toHaveBeenCalledWith("refreshToken");
    expect(mockRedirect).toHaveBeenCalledWith("/sign-in");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });
});

describe("signIn success", () => {
  it("should set cookies on successful login", async () => {
    const { signIn } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("email", "user@example.com");
    formData.set("password", "password123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          token: "access-123",
          refreshToken: "refresh-456",
          user: { id: 1, email: "user@example.com" },
        }),
    });

    // redirect() mock throws inside try/catch so function returns error,
    // but we verify cookies were set before redirect was attempted
    await signIn({}, formData);
    expect(mockSet).toHaveBeenCalledWith("accessToken", "access-123", expect.any(Object));
    expect(mockSet).toHaveBeenCalledWith("refreshToken", "refresh-456", expect.any(Object));
    expect(mockRedirect).toHaveBeenCalledWith("/dashboard");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });

  it("should handle checkout redirect on signIn", async () => {
    const { signIn } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("email", "user@example.com");
    formData.set("password", "password123");
    formData.set("redirect", "checkout");
    formData.set("priceId", "price_123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          token: "t",
          refreshToken: "r",
          user: { id: 1 },
        }),
    });

    await signIn({}, formData);
    expect(mockSet).toHaveBeenCalledWith("accessToken", "t", expect.any(Object));
    expect(mockRedirect).toHaveBeenCalledWith("/dashboard");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });

  it("should return error when fetch response.json fails on error", async () => {
    const { signIn } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("email", "user@example.com");
    formData.set("password", "password123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.reject(new Error("parse error")),
    });

    const result = await signIn({}, formData);
    expect(result).toHaveProperty("error");
    expect((result as { error: string }).error).toContain("Invalid email or password");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });
});

describe("signUp success", () => {
  it("should redirect to sign-in on successful registration", async () => {
    const { signUp } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("email", "new@example.com");
    formData.set("password", "password123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    });

    await signUp({}, formData);
    expect(mockRedirect).toHaveBeenCalledWith("/sign-in?registered=true");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });

  it("should auto-login and create checkout session when redirect=checkout", async () => {
    const { signUp } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("email", "new@example.com");
    formData.set("password", "password123");
    formData.set("redirect", "checkout");
    formData.set("priceId", "price_abc");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({}) })
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            token: "t",
            refreshToken: "r",
            user: { id: 1 },
          }),
      });

    await signUp({}, formData);
    expect(mockSet).toHaveBeenCalledWith("accessToken", "t", expect.any(Object));
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });

  it("should return error when signUp fetch response.json fails on error", async () => {
    const { signUp } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("email", "new@example.com");
    formData.set("password", "password123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.reject(new Error("parse error")),
    });

    const result = await signUp({}, formData);
    expect(result).toHaveProperty("error");
    expect((result as { error: string }).error).toContain("Failed to create account");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });
});

describe("googleSignIn", () => {
  it("should validate idToken is required", async () => {
    const { googleSignIn } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();

    const result = await googleSignIn({}, formData);
    expect(result).toHaveProperty("error");
  });

  it("should set cookies on successful Google login", async () => {
    const { googleSignIn } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("idToken", "google-token-123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          token: "access-g",
          refreshToken: "refresh-g",
          user: { id: 1 },
        }),
    });

    await googleSignIn({}, formData);
    expect(mockSet).toHaveBeenCalledWith("accessToken", "access-g", expect.any(Object));
    expect(mockSet).toHaveBeenCalledWith("refreshToken", "refresh-g", expect.any(Object));
    expect(mockRedirect).toHaveBeenCalledWith("/dashboard");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });

  it("should return error on failed Google login", async () => {
    const { googleSignIn } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("idToken", "invalid-token");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ message: "Invalid token" }),
    });

    const result = await googleSignIn({}, formData);
    expect(result).toHaveProperty("error");
    expect((result as { error: string }).error).toBe("Invalid token");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });

  it("should handle checkout redirect on Google login", async () => {
    const { googleSignIn } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("idToken", "google-token-123");
    formData.set("redirect", "checkout");
    formData.set("priceId", "price_xyz");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          token: "t",
          refreshToken: "r",
          user: { id: 1 },
        }),
    });

    await googleSignIn({}, formData);
    expect(mockSet).toHaveBeenCalledWith("accessToken", "t", expect.any(Object));
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });
});

describe("signOut error handling", () => {
  it("should clear cookies even when API call fails", async () => {
    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi
      .fn()
      .mockRejectedValue(new Error("Network error"));

    const { signOut } = await import("@/app/[locale]/(login)/actions");

    await expect(signOut()).rejects.toThrow("REDIRECT");
    expect(mockDelete).toHaveBeenCalledWith("accessToken");
    expect(mockDelete).toHaveBeenCalledWith("refreshToken");
    expect(mockRedirect).toHaveBeenCalledWith("/sign-in");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });
});

describe("updatePassword", () => {
  it("should validate current and new password", async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 1, email: "u@example.com" });
    const { updatePassword } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("currentPassword", "short");
    formData.set("newPassword", "newpass123");
    formData.set("confirmPassword", "newpass123");

    const result = await updatePassword({}, formData);

    expect(result).toHaveProperty("error");
  });

  it("should return error when not authenticated", async () => {
    mockGetCurrentUser.mockResolvedValue(null);
    const { updatePassword } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("currentPassword", "oldpass123");
    formData.set("newPassword", "newpass123");
    formData.set("confirmPassword", "newpass123");

    const result = await updatePassword({}, formData);
    expect((result as { error: string }).error).toBe("Authentication required");
  });

  it("should return error when new password same as current", async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 1, email: "u@example.com" });
    const { updatePassword } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("currentPassword", "samepass123");
    formData.set("newPassword", "samepass123");
    formData.set("confirmPassword", "samepass123");

    const result = await updatePassword({}, formData);
    expect((result as { error: string }).error).toContain("different");
  });

  it("should return error when passwords do not match", async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 1, email: "u@example.com" });
    const { updatePassword } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("currentPassword", "oldpass123");
    formData.set("newPassword", "newpass123");
    formData.set("confirmPassword", "different1");

    const result = await updatePassword({}, formData);
    expect((result as { error: string }).error).toContain("do not match");
  });

  it("should successfully update password", async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 1, email: "u@example.com" });
    mockGet.mockReturnValue("token-123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    });

    const { updatePassword } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("currentPassword", "oldpass123");
    formData.set("newPassword", "newpass456");
    formData.set("confirmPassword", "newpass456");

    const result = await updatePassword({}, formData);
    expect(result).toHaveProperty("success");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });

  it("should return error on API failure", async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 1, email: "u@example.com" });
    mockGet.mockReturnValue("token-123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ message: "Wrong password" }),
    });

    const { updatePassword } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("currentPassword", "oldpass123");
    formData.set("newPassword", "newpass456");
    formData.set("confirmPassword", "newpass456");

    const result = await updatePassword({}, formData);
    expect((result as { error: string }).error).toBe("Wrong password");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });
});

describe("deleteAccount", () => {
  it("should return error when not authenticated", async () => {
    mockGetCurrentUser.mockResolvedValue(null);
    const { deleteAccount } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("password", "password123");

    const result = await deleteAccount({}, formData);
    expect((result as { error: string }).error).toBe("Authentication required");
  });

  it("should return error when password verification fails", async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 1, email: "u@example.com" });

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({}),
    });

    const { deleteAccount } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("password", "wrongpass1");

    const result = await deleteAccount({}, formData);
    expect((result as { error: string }).error).toContain("Incorrect password");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });

  it("should delete account and redirect on success", async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 1, email: "u@example.com" });
    mockGet.mockReturnValue("token-123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({}) })
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({}) });

    const { deleteAccount } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("password", "password123");

    await deleteAccount({}, formData);
    expect(mockDelete).toHaveBeenCalledWith("accessToken");
    expect(mockDelete).toHaveBeenCalledWith("refreshToken");
    expect(mockRedirect).toHaveBeenCalledWith("/sign-in");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });

  it("should return error when delete API fails", async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 1, email: "u@example.com" });
    mockGet.mockReturnValue("token-123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({}) })
      .mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({}) });

    const { deleteAccount } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("password", "password123");

    const result = await deleteAccount({}, formData);
    expect((result as { error: string }).error).toContain("Failed to delete account");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });
});

describe("updateAccount", () => {
  it("should return error when not authenticated", async () => {
    mockGetCurrentUser.mockResolvedValue(null);
    const { updateAccount } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("firstName", "John");

    const result = await updateAccount({}, formData);
    expect((result as { error: string }).error).toBe("Authentication required");
  });

  it("should successfully update account", async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 1, email: "u@example.com" });
    mockGet.mockReturnValue("token-123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    });

    const { updateAccount } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("firstName", "John");
    formData.set("lastName", "Doe");

    const result = await updateAccount({}, formData);
    expect(result).toHaveProperty("success");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });

  it("should return error on API failure", async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 1, email: "u@example.com" });
    mockGet.mockReturnValue("token-123");

    const origFetch = globalThis.fetch;
    (globalThis as unknown as { fetch: typeof fetch }).fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ message: "Update failed" }),
    });

    const { updateAccount } = await import("@/app/[locale]/(login)/actions");
    const formData = new FormData();
    formData.set("firstName", "John");

    const result = await updateAccount({}, formData);
    expect((result as { error: string }).error).toBe("Update failed");
    (globalThis as unknown as { fetch: typeof fetch }).fetch = origFetch;
  });
});
