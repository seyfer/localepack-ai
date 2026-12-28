import { UserApiClient } from "@/lib/api/users";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGet = vi.fn();
const mockPatch = vi.fn();
const mockDelete = vi.fn();

vi.mock("@/lib/api/client", () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
    patch: (...args: unknown[]) => mockPatch(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
  },
}));

describe("UserApiClient", () => {
  let client: UserApiClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new UserApiClient();
  });

  describe("getProfile", () => {
    it("should GET /api/v1/auth/me", async () => {
      const user = { id: 1, email: "u@example.com" };
      mockGet.mockResolvedValueOnce(user);

      const result = await client.getProfile();

      expect(mockGet).toHaveBeenCalledWith("/api/v1/auth/me");
      expect(result).toEqual(user);
    });
  });

  describe("updateProfile", () => {
    it("should PATCH /api/v1/auth/me with profile data", async () => {
      const updated = { id: 1, email: "u@example.com", firstName: "John" };
      mockPatch.mockResolvedValueOnce(updated);

      const result = await client.updateProfile({ firstName: "John", lastName: "Doe" });

      expect(mockPatch).toHaveBeenCalledWith("/api/v1/auth/me", {
        firstName: "John",
        lastName: "Doe",
      });
      expect(result).toEqual(updated);
    });
  });

  describe("getActivityLogs", () => {
    it("should GET /api/v1/users/activity", async () => {
      const logs = [{ id: 1, action: "login", timestamp: new Date(), ipAddress: "127.0.0.1" }];
      mockGet.mockResolvedValueOnce(logs);

      const result = await client.getActivityLogs();

      expect(mockGet).toHaveBeenCalledWith("/api/v1/users/activity");
      expect(result).toEqual(logs);
    });
  });

  describe("deleteAccount", () => {
    it("should DELETE /api/v1/auth/me", async () => {
      mockDelete.mockResolvedValueOnce(undefined);

      await client.deleteAccount();

      expect(mockDelete).toHaveBeenCalledWith("/api/v1/auth/me");
    });
  });

  describe("updateEmail", () => {
    it("should PATCH /api/v1/auth/me with email", async () => {
      mockPatch.mockResolvedValueOnce(undefined);

      await client.updateEmail("new@example.com");

      expect(mockPatch).toHaveBeenCalledWith("/api/v1/auth/me", { email: "new@example.com" });
    });
  });

  describe("updatePassword", () => {
    it("should PATCH /api/v1/auth/me with old and new password", async () => {
      mockPatch.mockResolvedValueOnce(undefined);

      await client.updatePassword("oldpass", "newpass");

      expect(mockPatch).toHaveBeenCalledWith("/api/v1/auth/me", {
        password: "newpass",
        oldPassword: "oldpass",
      });
    });
  });
});
