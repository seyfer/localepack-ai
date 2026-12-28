// @vitest-environment jsdom
import FAQ from "@/components/landing/FAQ";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl", () => ({
  useTranslations: (_ns: string) => (key: string, _opts?: Record<string, string>) => key,
}));

// FAQ links through `@/i18n/navigation` so its hrefs stay locale-prefixed. That
// module pulls in next-intl's createNavigation, which cannot resolve
// `next/navigation` under jsdom — so it must be mocked, not merely stubbed.
// Mirrors the mock in Header.test.tsx.
vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@/contexts/BrowserContext", () => ({
  useBrowser: () => ({
    name: "Chrome",
    extensionTermSingular: "extension",
    storeName: "Chrome Web Store",
    otherBrowsers: [
      { name: "Firefox", path: "/firefox" },
      { name: "Edge", path: "/edge" },
    ],
  }),
}));

describe("FAQ", () => {
  it("renders section title and description", () => {
    render(<FAQ />);
    expect(screen.getByText("title")).toBeTruthy();
    expect(screen.getByText("description")).toBeTruthy();
  });

  it("renders all FAQ question triggers", () => {
    render(<FAQ />);
    expect(screen.getByText("items.fileFormat.question")).toBeTruthy();
    expect(screen.getByText("items.pricing.question")).toBeTruthy();
    expect(screen.getByText("items.translationTime.question")).toBeTruthy();
    expect(screen.getByText("items.supportedLanguages.question")).toBeTruthy();
    expect(screen.getByText("items.otherBrowsers.question")).toBeTruthy();
  });

  it("expands accordion item on click and shows answer", () => {
    render(<FAQ />);
    const trigger = screen.getByText("items.fileFormat.question");
    fireEvent.click(trigger);
    expect(screen.getByText("items.fileFormat.answer")).toBeTruthy();
  });
});
