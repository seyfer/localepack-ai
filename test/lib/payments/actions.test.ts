import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetCurrentUser = vi.fn();
const mockCreateCheckoutSession = vi.fn();
class RedirectError extends Error {
  url: string;
  constructor(url: string) {
    super(`NEXT_REDIRECT:${url}`);
    this.url = url;
  }
}

const mockRedirect = vi.fn((url: string) => {
  throw new RedirectError(url);
});

vi.mock("@/lib/api/server", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

vi.mock("@/lib/payments/stripe", () => ({
  createCheckoutSession: (...args: unknown[]) => mockCreateCheckoutSession(...args),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => mockRedirect(url),
}));

describe("checkoutAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should call createCheckoutSession with user and priceId from FormData", async () => {
    const user = { id: 1, email: "u@example.com" };
    mockGetCurrentUser.mockResolvedValueOnce(user);
    mockCreateCheckoutSession.mockResolvedValueOnce(undefined);

    const { checkoutAction } = await import("@/lib/payments/actions");

    const formData = new FormData();
    formData.set("priceId", "price_123");

    await checkoutAction(formData);

    expect(mockCreateCheckoutSession).toHaveBeenCalledWith({
      user,
      priceId: "price_123",
    });
  });

  it("should redirect to sign-in when user is not authenticated", async () => {
    mockGetCurrentUser.mockResolvedValueOnce(null);

    const { checkoutAction } = await import("@/lib/payments/actions");

    const formData = new FormData();
    formData.set("priceId", "price_123");

    await expect(checkoutAction(formData)).rejects.toThrow("NEXT_REDIRECT:/sign-in");
    expect(mockRedirect).toHaveBeenCalledWith("/sign-in");
    expect(mockCreateCheckoutSession).not.toHaveBeenCalled();
  });
});
