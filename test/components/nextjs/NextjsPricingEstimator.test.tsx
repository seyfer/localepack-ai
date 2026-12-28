// @vitest-environment jsdom
import NextjsPricingEstimator from "@/components/nextjs/NextjsPricingEstimator";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPush = vi.fn();

vi.mock("uuid", () => ({ v4: () => "mock-uuid-nextjs" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

vi.mock("next-intl", () => ({
  useTranslations: (_ns: string) => (key: string, opts?: Record<string, number>) =>
    opts ? `${key} ${JSON.stringify(opts)}` : key,
}));

describe("NextjsPricingEstimator", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("renders language selection with search input", () => {
    render(<NextjsPricingEstimator />);
    expect(screen.getByText("languageStep.title")).toBeTruthy();
    expect(screen.getByPlaceholderText("searchLanguages")).toBeTruthy();
  });

  it("filters languages by search query", () => {
    render(<NextjsPricingEstimator />);
    const input = screen.getByPlaceholderText("searchLanguages");
    fireEvent.change(input, { target: { value: "japanese" } });
    expect(screen.getByText("Japanese")).toBeTruthy();
    expect(screen.queryByText("French")).toBeFalsy();
  });

  it("selects all languages via all button", () => {
    render(<NextjsPricingEstimator />);
    fireEvent.click(screen.getByText("all"));
    expect(screen.getByText(/selectedCount/)).toBeTruthy();
  });

  it("disables continue button when no languages selected", () => {
    render(<NextjsPricingEstimator />);
    fireEvent.click(screen.getByText("clear"));
    const continueBtn = screen.getByRole("button", {
      name: /continueToCheckout/,
    }) as HTMLButtonElement;
    expect(continueBtn.disabled).toBe(true);
  });

  it("navigates to nextjs checkout with UUID and selected langs", () => {
    render(<NextjsPricingEstimator />);
    const continueBtn = screen.getByRole("button", { name: /continueToCheckout/ });
    fireEvent.click(continueBtn);
    expect(mockPush).toHaveBeenCalledWith(
      expect.stringMatching(/\/checkout\/nextjs\/mock-uuid-nextjs\?langs=/),
    );
  });

  it("toggles a single language on and off", () => {
    render(<NextjsPricingEstimator />);
    // German is selected by default (de, fr, es)
    const germanLabel = screen.getByText("German").closest("label")!;
    const checkbox = germanLabel.querySelector('[role="checkbox"]')!;
    // uncheck German
    fireEvent.click(checkbox);
    // check Japanese (not selected by default)
    const japaneseLabel = screen.getByText("Japanese").closest("label")!;
    const japaneseCheckbox = japaneseLabel.querySelector('[role="checkbox"]')!;
    fireEvent.click(japaneseCheckbox);
    expect(screen.getByText(/selectedCount/)).toBeTruthy();
  });

  it("handles drag events on dropzone", () => {
    render(<NextjsPricingEstimator />);
    const dropzone = screen.getByText("uploadStep.dropzone").closest('[role="button"]')!;
    fireEvent.dragOver(dropzone);
    fireEvent.dragLeave(dropzone);
    fireEvent.drop(dropzone);
    expect(screen.getByText("uploadStep.dropzone")).toBeTruthy();
  });

  it("handles keyboard events on dropzone", () => {
    render(<NextjsPricingEstimator />);
    const dropzone = screen.getByText("uploadStep.dropzone").closest('[role="button"]')!;
    fireEvent.keyDown(dropzone, { key: "Enter" });
    fireEvent.keyDown(dropzone, { key: " " });
    expect(screen.getByText("uploadStep.dropzone")).toBeTruthy();
  });

  it("clears all languages and re-enables continue after selecting", () => {
    render(<NextjsPricingEstimator />);
    fireEvent.click(screen.getByText("clear"));
    const continueBtn = screen.getByRole("button", {
      name: /continueToCheckout/,
    }) as HTMLButtonElement;
    expect(continueBtn.disabled).toBe(true);

    fireEvent.click(screen.getByText("all"));
    expect(continueBtn.disabled).toBe(false);
  });

  it("filters languages by code", () => {
    render(<NextjsPricingEstimator />);
    const input = screen.getByPlaceholderText("searchLanguages");
    fireEvent.change(input, { target: { value: "de" } });
    expect(screen.getByText("German")).toBeTruthy();
  });
});
