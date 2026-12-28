// @vitest-environment jsdom
import Header from "@/components/landing/Header";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPush = vi.fn();

vi.mock("uuid", () => ({ v4: () => "mock-uuid-header" }));

vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  useRouter: () => ({ push: mockPush }),
  usePathname: () => "/",
}));

vi.mock("next-intl", () => ({
  useTranslations: (_ns: string) => (key: string) => key,
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({ theme: "light", setTheme: vi.fn() }),
}));

vi.mock("@/components/landing/LanguageSwitcher", () => ({
  LanguageSwitcher: () => <div data-testid="lang-switcher" />,
}));

vi.mock("@/components/ui/sheet", () => ({
  Sheet: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SheetContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sheet-content">{children}</div>
  ),
  SheetHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SheetTitle: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SheetTrigger: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe("Header", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("renders logo with brand name", () => {
    render(<Header />);
    expect(screen.getAllByText("brandName").length).toBeGreaterThan(0);
  });

  it("renders browser dropdown trigger", () => {
    render(<Header />);
    expect(screen.getAllByText("browserDropdown").length).toBeGreaterThan(0);
  });

  it("renders browser links inside dropdown", () => {
    render(<Header />);
    expect(screen.getAllByText("chromeLink").length).toBeGreaterThan(0);
    expect(screen.getAllByText("firefoxLink").length).toBeGreaterThan(0);
    expect(screen.getAllByText("edgeLink").length).toBeGreaterThan(0);
    expect(screen.getAllByText("cwsListingLink").length).toBeGreaterThan(0);
  });

  it("renders top-level navigation links", () => {
    render(<Header />);
    expect(screen.getAllByText("nextjsLink").length).toBeGreaterThan(0);
    expect(screen.getAllByText("i18nextLink").length).toBeGreaterThan(0);
    expect(screen.getAllByText("vueLink").length).toBeGreaterThan(0);
  });

  it("renders Try It Now CTA button", () => {
    render(<Header />);
    const cta = screen.getAllByText("tryItNow");
    expect(cta.length).toBeGreaterThan(0);
  });

  it("navigates to browser checkout on CTA click", () => {
    render(<Header />);
    const ctaButtons = screen.getAllByText("tryItNow");
    const desktopButton = ctaButtons.find(el => el.closest("button"));
    fireEvent.click(desktopButton!);
    expect(mockPush).toHaveBeenCalledWith("/checkout/browser/mock-uuid-header");
  });

  it("renders mobile menu with all navigation links", () => {
    render(<Header />);
    const sheetContent = screen.getByTestId("sheet-content");
    expect(sheetContent).toBeTruthy();
    expect(sheetContent.textContent).toContain("chromeLink");
    expect(sheetContent.textContent).toContain("nextjsLink");
    expect(sheetContent.textContent).toContain("vueLink");
    expect(sheetContent.textContent).toContain("blogLink");
  });
});
