import { validatedAction, validatedActionWithUser, withUser } from "@/lib/auth/middleware";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const mockGetCurrentUser = vi.fn();
const mockRedirect = vi.fn();

vi.mock("@/lib/api/server", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    mockRedirect(url);
    throw new Error("NEXT_REDIRECT");
  },
}));

describe("validatedAction", () => {
  const schema = z.object({ email: z.string().email(), count: z.coerce.number() });
  const action = vi.fn(async (data: { email: string; count: number }) => ({ success: true, data }));

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should call action with validated data on valid input", async () => {
    const formData = new FormData();
    formData.set("email", "a@b.com");
    formData.set("count", "5");

    const fn = validatedAction(schema, action);
    const result = await fn({}, formData);

    expect(action).toHaveBeenCalledWith({ email: "a@b.com", count: 5 }, formData);
    expect(result).toEqual({ success: true, data: { email: "a@b.com", count: 5 } });
  });

  it("should return error string on invalid input", async () => {
    const formData = new FormData();
    formData.set("email", "not-an-email");
    formData.set("count", "5");

    const fn = validatedAction(schema, action);
    const result = await fn({}, formData);

    expect(action).not.toHaveBeenCalled();
    expect(result).toEqual({ error: expect.any(String) });
  });

  it("should support custom Zod schemas", async () => {
    const customSchema = z.object({ name: z.string().min(2) });
    const customAction = vi.fn(async (data: { name: string }) => data);

    const formData = new FormData();
    formData.set("name", "John");

    const fn = validatedAction(customSchema, customAction);
    await fn({}, formData);

    expect(customAction).toHaveBeenCalledWith({ name: "John" }, formData);
  });
});

describe("validatedActionWithUser", () => {
  const schema = z.object({ title: z.string() });
  const user = {
    id: 1,
    email: "u@example.com",
    name: "User",
  } as unknown as import("@/lib/api/auth").User;
  const action = vi.fn(async (data: { title: string }, _formData: FormData, u: typeof user) => ({
    ok: true,
    u,
  }));

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should call action with validated data and user", async () => {
    mockGetCurrentUser.mockResolvedValueOnce(user);
    const formData = new FormData();
    formData.set("title", "Hello");

    const fn = validatedActionWithUser(schema, action);
    const result = await fn({}, formData);

    expect(mockGetCurrentUser).toHaveBeenCalled();
    expect(action).toHaveBeenCalledWith({ title: "Hello" }, formData, user);
    expect(result).toEqual({ ok: true, u: user });
  });

  it("should throw when not authenticated", async () => {
    mockGetCurrentUser.mockResolvedValueOnce(null);
    const formData = new FormData();
    formData.set("title", "Hello");

    const fn = validatedActionWithUser(schema, action);

    await expect(fn({}, formData)).rejects.toThrow("User is not authenticated");
    expect(action).not.toHaveBeenCalled();
  });

  it("should return validation error when schema fails", async () => {
    const strictSchema = z.object({ title: z.string().min(1) });
    const strictAction = vi.fn();
    mockGetCurrentUser.mockResolvedValueOnce(user);
    const formData = new FormData();
    formData.set("title", "");

    const fn = validatedActionWithUser(strictSchema, strictAction);
    const result = await fn({}, formData);

    expect(result).toHaveProperty("error");
    expect(strictAction).not.toHaveBeenCalled();
  });
});

describe("withUser", () => {
  const user = { id: 1, email: "u@example.com" } as unknown as import("@/lib/api/auth").User;
  const action = vi.fn(async (_formData: FormData, u: typeof user) => ({ user: u }));

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return user when authenticated", async () => {
    mockGetCurrentUser.mockResolvedValueOnce(user);
    const formData = new FormData();

    const fn = withUser(action);
    const result = await fn(formData);

    expect(result).toEqual({ user });
    expect(action).toHaveBeenCalledWith(formData, user);
  });

  it("should redirect to /sign-in when not authenticated", async () => {
    mockGetCurrentUser.mockResolvedValueOnce(null);

    const fn = withUser(action);
    await expect(fn(new FormData())).rejects.toThrow("NEXT_REDIRECT");
    expect(mockRedirect).toHaveBeenCalledWith("/sign-in");
  });

  it("should handle getCurrentUser rejection gracefully", async () => {
    mockGetCurrentUser.mockRejectedValueOnce(new Error("Server error"));

    const fn = withUser(action);
    await expect(fn(new FormData())).rejects.toThrow();
  });
});
