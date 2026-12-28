// @vitest-environment jsdom
import SuccessClient from "@/app/[locale]/checkout/[uuid]/success/success-client";
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("@/components/ui/logo", () => ({
  Logo: ({ size }: { size: string }) => <span data-testid="logo">{size}</span>,
}));

describe("SuccessClient", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockReplace.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should render success heading and countdown", () => {
    render(<SuccessClient uuid="test-uuid-123" />);
    expect(screen.getByText("heading")).toBeDefined();
    expect(screen.getByText("description")).toBeDefined();
    expect(screen.getByText(/redirectingTo/)).toBeDefined();
  });

  it("should render a manual redirect link to the order page", () => {
    render(<SuccessClient uuid="test-uuid-123" />);
    const link = screen.getByText("manualRedirect");
    expect(link.closest("a")?.getAttribute("href")).toBe("/order/test-uuid-123");
  });

  it("should redirect to order page after countdown reaches 0", () => {
    render(<SuccessClient uuid="abc-123" />);

    // Initial countdown is 3 — tick 3 times (3 seconds)
    act(() => vi.advanceTimersByTime(1000));
    act(() => vi.advanceTimersByTime(1000));
    act(() => vi.advanceTimersByTime(1000));
    // After 3s countdown hits 0, next effect triggers redirect
    act(() => vi.advanceTimersByTime(100));

    expect(mockReplace).toHaveBeenCalledWith("/order/abc-123");
  });

  it("should not redirect before countdown finishes", () => {
    render(<SuccessClient uuid="no-redirect" />);
    act(() => vi.advanceTimersByTime(2000));
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
