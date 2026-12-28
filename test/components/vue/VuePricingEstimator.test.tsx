// @vitest-environment jsdom
import VuePricingEstimator from "@/components/vue/VuePricingEstimator";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPush = vi.fn();

vi.mock("uuid", () => ({ v4: () => "mock-uuid-vue-pricing" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

vi.mock("next-intl", () => ({
  useTranslations: (_ns: string) => (key: string, opts?: Record<string, number>) =>
    opts ? `${key} ${JSON.stringify(opts)}` : key,
}));

describe("VuePricingEstimator", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("renders language selection with search input", () => {
    render(<VuePricingEstimator />);
    expect(screen.getByText("languageStep.title")).toBeTruthy();
    expect(screen.getByPlaceholderText("searchLanguages")).toBeTruthy();
  });

  it("filters languages by search query", () => {
    render(<VuePricingEstimator />);
    const input = screen.getByPlaceholderText("searchLanguages");
    fireEvent.change(input, { target: { value: "japanese" } });
    expect(screen.getByText("Japanese")).toBeTruthy();
    expect(screen.queryByText("French")).toBeFalsy();
  });

  it("selects all languages via all button", () => {
    render(<VuePricingEstimator />);
    fireEvent.click(screen.getByText("all"));
    expect(screen.getByText(/selectedCount/)).toBeTruthy();
  });

  it("disables continue button when no languages selected", () => {
    render(<VuePricingEstimator />);
    fireEvent.click(screen.getByText("clear"));
    const continueBtn = screen.getByRole("button", {
      name: /continueToCheckout/,
    }) as HTMLButtonElement;
    expect(continueBtn.disabled).toBe(true);
  });

  it("navigates to vue checkout with UUID and selected langs", () => {
    render(<VuePricingEstimator />);
    const continueBtn = screen.getByRole("button", { name: /continueToCheckout/ });
    fireEvent.click(continueBtn);
    expect(mockPush).toHaveBeenCalledWith(
      expect.stringMatching(/\/checkout\/vue\/mock-uuid-vue-pricing\?langs=/),
    );
  });

  it("toggles a single language on and off", () => {
    render(<VuePricingEstimator />);
    const germanLabel = screen.getByText("German").closest("label")!;
    const checkbox = germanLabel.querySelector('[role="checkbox"]')!;
    fireEvent.click(checkbox);
    const japaneseLabel = screen.getByText("Japanese").closest("label")!;
    const japaneseCheckbox = japaneseLabel.querySelector('[role="checkbox"]')!;
    fireEvent.click(japaneseCheckbox);
    expect(screen.getByText(/selectedCount/)).toBeTruthy();
  });

  it("handles drag events on dropzone", () => {
    render(<VuePricingEstimator />);
    const dropzone = screen.getByText("uploadStep.dropzone").closest('[role="button"]')!;
    fireEvent.dragOver(dropzone);
    fireEvent.dragLeave(dropzone);
    fireEvent.drop(dropzone);
    expect(screen.getByText("uploadStep.dropzone")).toBeTruthy();
  });

  it("handles keyboard events on dropzone", () => {
    render(<VuePricingEstimator />);
    const dropzone = screen.getByText("uploadStep.dropzone").closest('[role="button"]')!;
    fireEvent.keyDown(dropzone, { key: "Enter" });
    fireEvent.keyDown(dropzone, { key: " " });
    expect(screen.getByText("uploadStep.dropzone")).toBeTruthy();
  });

  it("clears all and then selects all", () => {
    render(<VuePricingEstimator />);
    fireEvent.click(screen.getByText("clear"));
    const continueBtn = screen.getByRole("button", {
      name: /continueToCheckout/,
    }) as HTMLButtonElement;
    expect(continueBtn.disabled).toBe(true);
    fireEvent.click(screen.getByText("all"));
    expect(continueBtn.disabled).toBe(false);
  });

  it("filters languages by code", () => {
    render(<VuePricingEstimator />);
    const input = screen.getByPlaceholderText("searchLanguages");
    fireEvent.change(input, { target: { value: "ja" } });
    expect(screen.getByText("Japanese")).toBeTruthy();
  });
});
