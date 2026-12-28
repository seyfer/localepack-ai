// @vitest-environment jsdom
import type { ReactNode } from "react";
import { Login } from "@/app/[locale]/(login)/login";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => ({
    get: vi.fn((key: string) => (key === "redirect" ? "/checkout/123" : null)),
  }),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    useActionState: () => [{ error: "" }, vi.fn(), false],
  };
});

vi.mock("@/app/[locale]/(login)/actions", () => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
  googleSignIn: vi.fn(),
}));

vi.mock("@/components/providers/google-oauth-provider", () => ({
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

vi.mock("@react-oauth/google", () => ({
  GoogleLogin: () => <button data-testid="google-login">Google</button>,
}));

describe("Login sign-in mode", () => {
  it("should render email and password fields", () => {
    render(<Login mode="signin" />);
    expect(screen.getByLabelText(/email/i)).toBeTruthy();
    expect(screen.getByLabelText(/password/i)).toBeTruthy();
  });

  it("should show Sign in button", () => {
    render(<Login mode="signin" />);
    expect(screen.getByRole("button", { name: "signInButton" })).toBeTruthy();
  });

  it("should show link to switch to sign-up mode", () => {
    render(<Login mode="signin" />);
    expect(screen.getByRole("link", { name: "createAccount" })).toBeTruthy();
  });
});

describe("Login sign-up mode", () => {
  it("should render email and password fields", () => {
    render(<Login mode="signup" />);
    expect(screen.getByLabelText(/email/i)).toBeTruthy();
    expect(screen.getByLabelText(/password/i)).toBeTruthy();
  });

  it("should show Sign up button", () => {
    render(<Login mode="signup" />);
    expect(screen.getByRole("button", { name: "signUpButton" })).toBeTruthy();
  });

  it("should show link to switch to sign-in mode", () => {
    render(<Login mode="signup" />);
    expect(screen.getByRole("link", { name: "signInToExisting" })).toBeTruthy();
  });
});

describe("Login hidden fields", () => {
  it("should include hidden redirect field from search params", () => {
    render(<Login mode="signin" />);
    const hiddenRedirect = document.querySelector(
      'input[name="redirect"]',
    ) as HTMLInputElement | null;
    expect(hiddenRedirect).toBeTruthy();
    expect(hiddenRedirect?.value).toBe("/checkout/123");
  });

  it("should include hidden priceId field", () => {
    render(<Login mode="signin" />);
    const hiddenPrice = document.querySelector('input[name="priceId"]') as HTMLInputElement | null;
    expect(hiddenPrice).toBeTruthy();
  });

  it("should include hidden inviteId field", () => {
    render(<Login mode="signin" />);
    const hiddenInvite = document.querySelector(
      'input[name="inviteId"]',
    ) as HTMLInputElement | null;
    expect(hiddenInvite).toBeTruthy();
  });
});

describe("Login mode switching links", () => {
  it("should include redirect param in switch-mode link", () => {
    render(<Login mode="signin" />);
    const link = screen.getByRole("link", { name: "createAccount" });
    expect(link.getAttribute("href")).toContain("redirect");
  });
});

describe("Login Google OAuth", () => {
  it("should not render Google sign-in when NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set (MVP)", () => {
    render(<Login mode="signin" />);
    expect(screen.queryByTestId("google-login")).toBeNull();
  });
});
