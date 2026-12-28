// @vitest-environment jsdom
import type { ReactNode } from "react";
import OrderClient from "@/app/[locale]/order/[uuid]/order-client";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

type MockTranslationsStatus = {
  orderStatus: "IN_PROCESS" | "FAILED" | "COMPLETED";
  completedCount: number;
  totalCount: number;
  percentage: number;
  languages: Array<{
    code: string;
    name: string;
    nativeName: string;
    status: "pending" | "processing" | "completed" | "error";
  }>;
  isZipReady: boolean;
  isPreparingZip: boolean;
  pollingPhase: "translation" | "zip" | "done";
  error: string | null;
  downloadError: string | null;
  isLoading: boolean;
  isDownloading: boolean;
  downloadZip: ReturnType<typeof vi.fn>;
  refresh: ReturnType<typeof vi.fn>;
};

const createMockTranslationsStatus = (
  overrides: Partial<MockTranslationsStatus> = {},
): MockTranslationsStatus => {
  const baseState: MockTranslationsStatus = {
    orderStatus: "IN_PROCESS",
    completedCount: 0,
    totalCount: 0,
    percentage: 0,
    languages: [],
    isZipReady: false,
    isPreparingZip: false,
    pollingPhase: "translation",
    error: null,
    downloadError: null,
    isLoading: false,
    isDownloading: false,
    downloadZip: vi.fn(),
    refresh: vi.fn(),
  };

  return {
    ...baseState,
    ...overrides,
  };
};

let mockTranslationsStatus = createMockTranslationsStatus();

vi.mock("@/lib/hooks/use-translations-status", () => ({
  useTranslationsStatus: () => mockTranslationsStatus,
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("OrderClient download button", () => {
  beforeEach(() => {
    mockTranslationsStatus = createMockTranslationsStatus();
  });

  it("disables download when zip is not ready", () => {
    mockTranslationsStatus = createMockTranslationsStatus({
      isZipReady: false,
    });

    render(<OrderClient uuid="order-123" />);

    const button = screen.getByRole("button", { name: "download.button" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it("shows downloading state and disables button", () => {
    mockTranslationsStatus = createMockTranslationsStatus({
      isZipReady: true,
      isDownloading: true,
    });

    render(<OrderClient uuid="order-123" />);

    const button = screen.getByRole("button", {
      name: "download.downloading",
    }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it("shows download error and enables button when ready", () => {
    mockTranslationsStatus = createMockTranslationsStatus({
      isZipReady: true,
      downloadError: "Download failed",
    });

    render(<OrderClient uuid="order-123" />);

    expect(screen.getByText("Download failed")).toBeTruthy();
    const button = screen.getByRole("button", { name: "download.button" }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
  });
});

describe("OrderClient progress display", () => {
  beforeEach(() => {
    mockTranslationsStatus = createMockTranslationsStatus();
  });

  it("should show percentage progress bar", () => {
    mockTranslationsStatus = createMockTranslationsStatus({
      orderStatus: "IN_PROCESS",
      completedCount: 5,
      totalCount: 10,
      percentage: 50,
    });

    render(<OrderClient uuid="order-123" />);

    expect(screen.getByText("50%")).toBeTruthy();
  });

  it("should show preparing zip indicator after translations complete", () => {
    mockTranslationsStatus = createMockTranslationsStatus({
      orderStatus: "COMPLETED",
      isPreparingZip: true,
      isZipReady: false,
      completedCount: 3,
      totalCount: 3,
      percentage: 100,
    });

    render(<OrderClient uuid="order-123" />);

    expect(screen.getByText("status.preparingZip.title")).toBeTruthy();
  });
});

describe("OrderClient language grid", () => {
  beforeEach(() => {
    mockTranslationsStatus = createMockTranslationsStatus();
  });

  it("should render language cards with status", () => {
    mockTranslationsStatus = createMockTranslationsStatus({
      languages: [
        { code: "fr", name: "French", nativeName: "Français", status: "completed" },
        { code: "de", name: "German", nativeName: "Deutsch", status: "processing" },
      ],
      completedCount: 1,
      totalCount: 2,
    });

    render(<OrderClient uuid="order-123" />);

    expect(screen.getByText("Français")).toBeTruthy();
    expect(screen.getByText("Deutsch")).toBeTruthy();
  });
});

describe("OrderClient failed order", () => {
  beforeEach(() => {
    mockTranslationsStatus = createMockTranslationsStatus();
  });

  it("should display error message for FAILED orders", () => {
    mockTranslationsStatus = createMockTranslationsStatus({
      orderStatus: "FAILED",
      error: "Translation failed",
    });

    render(<OrderClient uuid="order-123" />);

    expect(screen.getByText("error.title")).toBeTruthy();
    expect(screen.getByText("Translation failed")).toBeTruthy();
    expect(screen.getByRole("button", { name: "error.retry" })).toBeTruthy();
  });
});

describe("OrderClient completed order", () => {
  beforeEach(() => {
    mockTranslationsStatus = createMockTranslationsStatus();
  });

  it("should enable download button when zip is ready", () => {
    mockTranslationsStatus = createMockTranslationsStatus({
      isZipReady: true,
      isDownloading: false,
    });

    render(<OrderClient uuid="order-123" />);

    const button = screen.getByRole("button", { name: "download.button" }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
  });

  it("should call downloadZip on button click", () => {
    mockTranslationsStatus = createMockTranslationsStatus({
      isZipReady: true,
      downloadZip: vi.fn(),
    });

    render(<OrderClient uuid="order-123" />);
    const button = screen.getByRole("button", { name: "download.button" });
    fireEvent.click(button);

    expect(mockTranslationsStatus.downloadZip).toHaveBeenCalled();
  });
});
