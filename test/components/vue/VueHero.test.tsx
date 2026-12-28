// @vitest-environment jsdom
import VueHero from "@/components/vue/VueHero";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPush = vi.fn();

vi.mock("uuid", () => ({ v4: () => "mock-uuid-vue-hero" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

vi.mock("next-intl", () => ({
  useTranslations: (_ns: string) => (key: string, opts?: Record<string, number>) =>
    opts ? `${key} ${JSON.stringify(opts)}` : key,
}));

describe("VueHero", () => {
  const mockOnOpenExample = vi.fn();

  beforeEach(() => {
    mockPush.mockClear();
    mockOnOpenExample.mockClear();
  });

  it("renders hero section with title", () => {
    render(<VueHero onOpenExample={mockOnOpenExample} />);
    expect(screen.getByText("title")).toBeTruthy();
    expect(screen.getByText("titleHighlight")).toBeTruthy();
  });

  it("renders description text", () => {
    render(<VueHero onOpenExample={mockOnOpenExample} />);
    expect(screen.getByText("description")).toBeTruthy();
  });

  it("renders trust bullets", () => {
    render(<VueHero onOpenExample={mockOnOpenExample} />);
    expect(screen.getByText("trustBullets.icuSafe")).toBeTruthy();
    expect(screen.getByText("trustBullets.formats")).toBeTruthy();
    expect(screen.getByText("trustBullets.pricing")).toBeTruthy();
  });

  it("renders code preview with Vue i18n examples", () => {
    render(<VueHero onOpenExample={mockOnOpenExample} />);
    expect(screen.getByText("codePreview.source")).toBeTruthy();
    expect(screen.getByText("codePreview.output")).toBeTruthy();
  });

  it("navigates to vue checkout on CTA click", () => {
    render(<VueHero onOpenExample={mockOnOpenExample} />);
    const ctaButton = screen.getByText("tryItNow").closest("button");
    fireEvent.click(ctaButton!);
    expect(mockPush).toHaveBeenCalledWith("/checkout/vue/mock-uuid-vue-hero");
  });

  it("calls onOpenExample when See Example button is clicked", () => {
    render(<VueHero onOpenExample={mockOnOpenExample} />);
    const exampleButton = screen.getByText("seeExample").closest("button");
    fireEvent.click(exampleButton!);
    expect(mockOnOpenExample).toHaveBeenCalled();
  });
});
