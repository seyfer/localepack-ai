// @vitest-environment jsdom
import CancelClient from "@/app/[locale]/checkout/[uuid]/cancel/cancel-client";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({
    children,
    asChild: _asChild,
    ...props
  }: {
    children: React.ReactNode;
    asChild?: boolean;
    [key: string]: unknown;
  }) => <button {...props}>{children}</button>,
}));

vi.mock("@/components/ui/logo", () => ({
  Logo: ({ size }: { size: string }) => <span data-testid="logo">{size}</span>,
}));

describe("CancelClient", () => {
  it("should render cancellation heading and description", () => {
    render(<CancelClient uuid="cancel-uuid-456" />);
    expect(screen.getByText("heading")).toBeDefined();
    expect(screen.getByText("description")).toBeDefined();
  });

  it("should inform user that settings are preserved", () => {
    render(<CancelClient uuid="cancel-uuid-456" />);
    expect(screen.getByText("settingsPreserved")).toBeDefined();
  });

  it("should render a return-to-checkout link with the correct uuid", () => {
    render(<CancelClient uuid="cancel-uuid-456" />);
    const link = screen.getByText("returnToCheckout").closest("a");
    expect(link?.getAttribute("href")).toBe("/checkout/cancel-uuid-456");
  });

  it("should render the logo", () => {
    render(<CancelClient uuid="cancel-uuid-456" />);
    expect(screen.getByTestId("logo")).toBeDefined();
  });
});
