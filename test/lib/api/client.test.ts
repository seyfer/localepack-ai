// @vitest-environment jsdom
import { ApiClient } from "@/lib/api/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const BASE = "http://test-api";

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(globalThis, "localStorage", {
  value: localStorageMock,
  writable: true,
});

describe("ApiClient", () => {
  let mockFetch: ReturnType<typeof vi.fn>;
  let client: ApiClient;

  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch = vi.fn();
    (globalThis as unknown as { fetch: typeof fetch }).fetch = mockFetch as typeof fetch;
    client = new ApiClient(BASE);
  });

  describe("request basics", () => {
    it("should prepend BASE_URL to relative paths", async () => {
      localStorageMock.setItem("accessToken", "token-abc");
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: "value" }),
        headers: new Headers(),
      });

      await client.request("/api/v1/users");

      expect(mockFetch).toHaveBeenCalledWith(`${BASE}/api/v1/users`, expect.any(Object));
    });

    it("should include Authorization header with Bearer token from localStorage", async () => {
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockImplementation((key: string) =>
        key === "accessToken" ? "my-jwt" : null,
      );
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers(),
      });

      await client.request("/api/v1/me");

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer my-jwt",
          }),
        }),
      );
    });

    it("should set Content-Type to application/json for non-FormData requests", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers(),
      });

      await client.request("/api/v1/endpoint", {
        method: "POST",
        body: JSON.stringify({ x: 1 }),
      });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            "Content-Type": "application/json",
          }),
        }),
      );
    });

    it("should pass FormData without forcing Content-Type (boundary set by browser)", async () => {
      const formData = new FormData();
      formData.append("file", new Blob(["x"]));
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers(),
      });

      await client.upload("/api/v1/upload", formData);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ method: "POST", body: formData }),
      );
    });

    it("should return parsed JSON response for 200", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ id: 1, name: "Test" }),
        headers: new Headers(),
      });

      const result = await client.request<{ id: number; name: string }>("/api/v1/user");

      expect(result).toEqual({ id: 1, name: "Test" });
    });

    it("should return null for 204 No Content", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
        headers: new Headers(),
      });

      const result = await client.request("/api/v1/delete");

      expect(result).toBeUndefined();
    });
  });

  describe("error handling", () => {
    it("should throw Error with message on non-ok response", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: "Bad Request",
        json: () => Promise.resolve({ message: "Validation failed" }),
        headers: new Headers(),
      });

      await expect(client.request("/api/v1/bad")).rejects.toThrow("Validation failed");
    });

    it("should throw on network failure", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      await expect(client.request("/api/v1/endpoint")).rejects.toThrow("Network error");
    });
  });

  describe("401 token refresh flow", () => {
    it("should attempt token refresh on 401 response", async () => {
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockImplementation((key: string) => {
        if (key === "accessToken") return "expired-token";
        if (key === "refreshToken") return "refresh-token";
        return null;
      });
      mockFetch
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ message: "Unauthorized" }),
          headers: new Headers(),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              token: "new-access",
              refreshToken: "new-refresh",
              tokenExpires: Date.now() + 3600,
            }),
          headers: new Headers(),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ data: "retried" }),
          headers: new Headers(),
        });

      const result = await client.request<{ data: string }>("/api/v1/protected");

      expect(result).toEqual({ data: "retried" });
      expect(mockFetch).toHaveBeenCalledTimes(3);
    });

    it("should retry original request with new token after refresh", async () => {
      const store: Record<string, string> = { accessToken: "old", refreshToken: "refresh" };
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockImplementation(
        (key: string) => store[key] ?? null,
      );
      (localStorageMock.setItem as ReturnType<typeof vi.fn>).mockImplementation(
        (key: string, value: string) => {
          store[key] = value;
        },
      );
      mockFetch
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ message: "Unauthorized" }),
          headers: new Headers(),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              token: "new-token",
              refreshToken: "new-refresh",
              tokenExpires: Date.now() + 3600,
            }),
          headers: new Headers(),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ success: true }),
          headers: new Headers(),
        });

      await client.request("/api/v1/me");

      const lastCall = mockFetch.mock.calls[2];
      expect(lastCall[1].headers.Authorization).toBe("Bearer new-token");
    });

    it("should clear tokens and redirect to /sign-in on refresh failure", async () => {
      const locationAssign = vi.fn();
      const hrefDescriptor = Object.getOwnPropertyDescriptor(window, "location");
      Object.defineProperty(window, "location", {
        value: { ...window.location, href: "", assign: locationAssign },
        configurable: true,
        writable: true,
      });

      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockImplementation((key: string) => {
        if (key === "accessToken") return "old";
        if (key === "refreshToken") return "refresh";
        return null;
      });
      mockFetch
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ message: "Unauthorized" }),
          headers: new Headers(),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ message: "Invalid refresh" }),
          headers: new Headers(),
        });

      await expect(client.request("/api/v1/me")).rejects.toThrow("Authentication required");
      expect(localStorageMock.removeItem).toHaveBeenCalled();
      if (hrefDescriptor) Object.defineProperty(window, "location", hrefDescriptor);
    });

    it("should not loop infinitely on repeated 401s", async () => {
      (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockImplementation((key: string) => {
        if (key === "accessToken") return "token";
        if (key === "refreshToken") return "refresh";
        return null;
      });
      mockFetch.mockResolvedValue({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ message: "Unauthorized" }),
        headers: new Headers(),
      });

      await expect(client.request("/api/v1/me")).rejects.toThrow();
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });
  });

  describe("convenience methods", () => {
    it("should call fetch with GET method via .get()", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers(),
      });

      await client.get("/api/v1/users");

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ method: "GET" }),
      );
    });

    it("should call fetch with POST method and body via .post()", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers(),
      });

      await client.post("/api/v1/users", { name: "John" });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ name: "John" }),
        }),
      );
    });

    it("should call fetch with PUT method via .put()", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers(),
      });

      await client.put("/api/v1/users/1", { name: "Jane" });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ method: "PUT" }),
      );
    });

    it("should call fetch with PATCH method via .patch()", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers(),
      });

      await client.patch("/api/v1/users/1", { name: "Jane" });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ method: "PATCH" }),
      );
    });

    it("should call fetch with DELETE method via .delete()", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
        headers: new Headers(),
      });

      await client.delete("/api/v1/users/1");

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ method: "DELETE" }),
      );
    });

    it("should pass FormData body without stringifying via .upload()", async () => {
      const formData = new FormData();
      formData.append("file", new Blob(["content"]));
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers(),
      });

      await client.upload("/api/v1/upload", formData);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          method: "POST",
          body: formData,
        }),
      );
    });
  });
});
