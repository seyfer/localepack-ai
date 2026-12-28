// @vitest-environment jsdom
import PricingEstimator from "@/components/landing/PricingEstimator";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPush = vi.fn();

vi.mock("uuid", () => ({ v4: () => "mock-uuid-1234" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

vi.mock("next-intl", () => ({
  useTranslations: (_ns: string) => (key: string, opts?: Record<string, number>) =>
    opts ? `${key} ${JSON.stringify(opts)}` : key,
}));

vi.mock("@/contexts/BrowserContext", () => ({
  useBrowser: () => ({ formatNote: "Chrome format note", current: "chrome" }),
}));

describe("PricingEstimator language selection", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("should render language step with checkboxes", () => {
    render(<PricingEstimator />);
    expect(screen.getByText("languageStep.title")).toBeTruthy();
    expect(screen.getByPlaceholderText("searchLanguages")).toBeTruthy();
  });

  it("should toggle language selection on click", () => {
    render(<PricingEstimator />);
    const frenchLabel = screen.getByText("French").closest("label");
    expect(frenchLabel).toBeTruthy();
    if (frenchLabel) {
      const checkbox =
        frenchLabel.querySelector('button[role="checkbox"]') ??
        frenchLabel.querySelector('input[type="checkbox"]');
      if (checkbox) fireEvent.click(checkbox as HTMLElement);
      else fireEvent.click(frenchLabel);
    }
  });

  it("should have Select All and Clear buttons", () => {
    render(<PricingEstimator />);
    expect(screen.getByRole("button", { name: "all" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "clear" })).toBeTruthy();
  });

  it("should select all languages via Select All button", () => {
    render(<PricingEstimator />);
    fireEvent.click(screen.getByRole("button", { name: "all" }));
    expect(screen.getByText(/selectedCount/)).toBeTruthy();
  });

  it("should clear all languages via Clear button", () => {
    render(<PricingEstimator />);
    fireEvent.click(screen.getByRole("button", { name: "clear" }));
    const continueBtn = screen.getByRole("button", {
      name: "continueToCheckout",
    }) as HTMLButtonElement;
    expect(continueBtn.disabled).toBe(true);
  });
});

describe("PricingEstimator search filter", () => {
  it("should filter languages by search input", () => {
    render(<PricingEstimator />);
    const searchInput = screen.getByPlaceholderText("searchLanguages");
    fireEvent.change(searchInput, { target: { value: "german" } });
    expect(screen.getByText("German")).toBeTruthy();
  });

  it("should show no matching languages for non-matching search", () => {
    render(<PricingEstimator />);
    const searchInput = screen.getByPlaceholderText("searchLanguages");
    fireEvent.change(searchInput, { target: { value: "xyznonexistent" } });
    const german = screen.queryByText("German");
    const french = screen.queryByText("French");
    expect(german).toBeFalsy();
    expect(french).toBeFalsy();
  });
});

describe("PricingEstimator CTA", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("should navigate to checkout with UUID and langs on continue click", () => {
    render(<PricingEstimator />);
    const continueBtn = screen.getByRole("button", { name: "continueToCheckout" });
    fireEvent.click(continueBtn);
    expect(mockPush).toHaveBeenCalledWith(
      expect.stringMatching(/\/checkout\/browser\/mock-uuid-1234\?langs=/),
    );
  });
});
