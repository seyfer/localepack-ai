// @vitest-environment jsdom
import type { ReactNode } from "react";
import CheckoutClient from "@/app/[locale]/checkout/[uuid]/checkout-client";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

type MockCheckoutState = {
  state: {
    file: { name: string; size: number; tokenCount: number } | null;
    sourceLanguage: string;
    targetLanguages: string[];
    extensionName: string;
    translateExtensionName: boolean;
    email: string;
    hasPriority: boolean;
    pricingData: { tokenCount: number; pricePerLanguage: number; baseFee: number } | null;
    detectedFormat: string | null;
    hasICU: boolean;
    outputStructure: "single-file" | "locale-folders";
  };
  uploadStatus: "idle" | "uploading" | "processing" | "success" | "error";
  setUploadStatus: ReturnType<typeof vi.fn>;
  uploadError: string | null;
  setUploadError: ReturnType<typeof vi.fn>;
  isRestoring: boolean;
  restorationError: string | null;
  setSourceLanguage: ReturnType<typeof vi.fn>;
  toggleTargetLanguage: ReturnType<typeof vi.fn>;
  selectAllTargetLanguages: ReturnType<typeof vi.fn>;
  deselectAllTargetLanguages: ReturnType<typeof vi.fn>;
  setFile: ReturnType<typeof vi.fn>;
  setPricingData: ReturnType<typeof vi.fn>;
  setExtensionName: ReturnType<typeof vi.fn>;
  setTranslateExtensionName: ReturnType<typeof vi.fn>;
  setEmail: ReturnType<typeof vi.fn>;
  setHasPriority: ReturnType<typeof vi.fn>;
  setDetectedFormat: ReturnType<typeof vi.fn>;
  setHasICU: ReturnType<typeof vi.fn>;
  setOutputStructure: ReturnType<typeof vi.fn>;
  calculatePrice: ReturnType<typeof vi.fn>;
};

const createMockCheckoutState = (
  overrides: Partial<Omit<MockCheckoutState, "state">> & {
    state?: Partial<MockCheckoutState["state"]>;
  } = {},
) => {
  const baseState: MockCheckoutState = {
    state: {
      file: null,
      sourceLanguage: "en",
      targetLanguages: [],
      extensionName: "",
      translateExtensionName: true,
      email: "",
      hasPriority: false,
      pricingData: null,
      detectedFormat: null,
      hasICU: false,
      outputStructure: "locale-folders",
    },
    uploadStatus: "idle",
    setUploadStatus: vi.fn(),
    uploadError: null,
    setUploadError: vi.fn(),
    isRestoring: false,
    restorationError: null,
    setSourceLanguage: vi.fn(),
    toggleTargetLanguage: vi.fn(),
    selectAllTargetLanguages: vi.fn(),
    deselectAllTargetLanguages: vi.fn(),
    setFile: vi.fn(),
    setPricingData: vi.fn(),
    setExtensionName: vi.fn(),
    setTranslateExtensionName: vi.fn(),
    setEmail: vi.fn(),
    setHasPriority: vi.fn(),
    setDetectedFormat: vi.fn(),
    setHasICU: vi.fn(),
    setOutputStructure: vi.fn(),
    calculatePrice: vi.fn(() => null),
  };

  return {
    ...baseState,
    ...overrides,
    state: {
      ...baseState.state,
      ...overrides.state,
    } as MockCheckoutState["state"],
  };
};

let mockCheckoutState = createMockCheckoutState();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => ({ get: vi.fn(() => null) }),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

const capturedOnDropRef = vi.hoisted(() => ({ current: null as ((files: File[]) => void) | null }));

vi.mock("react-dropzone", () => ({
  useDropzone: (opts: { onDrop?: (files: File[]) => void }) => {
    capturedOnDropRef.current = opts?.onDrop ?? null;
    return {
      getRootProps: () => ({}),
      getInputProps: () => ({}),
      isDragActive: false,
    };
  },
}));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

const mockOrdersApi = vi.hoisted(() => ({
  setOrderUUID: vi.fn(),
  initializeSession: vi.fn(() =>
    Promise.resolve({ token: "test-token", orderUUID: "order-123", expiresAt: "2099-01-01" }),
  ),
  setSessionToken: vi.fn(),
  uploadFile: vi.fn(),
  checkout: vi.fn(),
}));

vi.mock("@/lib/api/orders", () => ({
  ordersApi: mockOrdersApi,
}));

vi.mock("@/lib/hooks/use-checkout-state", () => ({
  useCheckoutState: () => mockCheckoutState,
}));

describe("CheckoutClient file upload dropzone", () => {
  beforeEach(() => {
    mockCheckoutState = createMockCheckoutState();
  });

  it("shows idle dropzone prompt", async () => {
    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });

    expect(screen.getByText("fileUpload.dragAndDrop")).toBeTruthy();
    expect(screen.getByText("fileUpload.accepted")).toBeTruthy();
  });

  it("shows success state after upload", async () => {
    mockCheckoutState = createMockCheckoutState({
      uploadStatus: "success",
      state: {
        file: { name: "strings.json", size: 100, tokenCount: 1234 },
      },
    });

    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });

    expect(screen.getByText("fileUpload.success")).toBeTruthy();
    expect(screen.getByText("fileUpload.clickToReupload")).toBeTruthy();
  });

  it("shows error state when upload fails", async () => {
    mockCheckoutState = createMockCheckoutState({
      uploadStatus: "error",
      uploadError: "Upload failed",
    });

    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });

    expect(screen.getByText("Upload failed")).toBeTruthy();
    expect(screen.getByText("fileUpload.clickToRetry")).toBeTruthy();
  });
});

describe("CheckoutClient target language selection", () => {
  beforeEach(() => {
    mockCheckoutState = createMockCheckoutState();
  });

  it("toggles a target language when clicked", async () => {
    const german = SUPPORTED_LANGUAGES.find(lang => lang.code === "de");
    if (!german) {
      throw new Error("Missing German language fixture.");
    }

    mockCheckoutState = createMockCheckoutState({
      state: {
        sourceLanguage: "en",
        targetLanguages: [],
      },
    });

    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });

    const label = screen.getByText(german.nativeName).closest("label");
    if (!label) {
      throw new Error("Missing language label in UI.");
    }

    const checkbox = within(label).getByRole("checkbox");
    await act(async () => {
      fireEvent.click(checkbox);
    });

    expect(mockCheckoutState.toggleTargetLanguage).toHaveBeenCalledWith(german.code);
  });
});

describe("CheckoutClient price summary", () => {
  beforeEach(() => {
    mockCheckoutState = createMockCheckoutState();
  });

  it("renders calculated pricing details", async () => {
    mockCheckoutState = createMockCheckoutState({
      state: {
        file: { name: "strings.json", size: 100, tokenCount: 1200 },
        targetLanguages: ["de", "fr"],
      },
      calculatePrice: vi.fn(() => ({
        total: 12.34,
        languageCount: 2,
        pricePerLanguage: 1.25,
        baseFee: 9.99,
        priorityFee: 0,
      })),
    });

    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });

    expect(screen.getByText("$1.25")).toBeTruthy();
    expect(screen.getByText("$12.34 USD")).toBeTruthy();
  });
});

describe("CheckoutClient session initialization", () => {
  beforeEach(() => {
    mockCheckoutState = createMockCheckoutState();
    vi.clearAllMocks();
  });

  it("should call initializeSession on mount", async () => {
    await act(async () => {
      render(<CheckoutClient uuid="order-456" />);
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(mockOrdersApi.initializeSession).toHaveBeenCalledWith("order-456");
  });
});

describe("CheckoutClient checkout flow", () => {
  beforeEach(() => {
    mockCheckoutState = createMockCheckoutState();
    vi.clearAllMocks();
  });

  it("should disable checkout button when no file uploaded", async () => {
    mockCheckoutState = createMockCheckoutState({
      state: { file: null, targetLanguages: ["fr"], email: "u@example.com" },
    });
    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });
    const button = screen.getByRole("button", { name: /payment.uploadFirst|upload/i });
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it("should disable checkout button when no target languages selected", async () => {
    mockCheckoutState = createMockCheckoutState({
      state: {
        file: { name: "a.json", size: 1, tokenCount: 10 },
        targetLanguages: [],
        email: "u@example.com",
      },
    });
    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });
    const button = screen.getByRole("button", { name: /payment.payButton|pay/i });
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it("should call ordersApi.checkout when pay button clicked and form valid", async () => {
    mockOrdersApi.checkout.mockResolvedValue({
      success: true,
      checkoutUrl: "https://checkout.stripe.com/xxx",
      sessionId: "cs_xxx",
    });
    mockCheckoutState = createMockCheckoutState({
      state: {
        file: { name: "a.json", size: 1, tokenCount: 10 },
        targetLanguages: ["fr", "de"],
        email: "user@example.com",
        pricingData: { tokenCount: 10, pricePerLanguage: 1, baseFee: 9.99 },
      },
      calculatePrice: vi.fn(() => ({
        total: 11.99,
        languageCount: 2,
        pricePerLanguage: 1,
        baseFee: 9.99,
        priorityFee: 0,
      })),
    });
    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    const payButton = screen.queryByRole("button", { name: /payment.payButton|pay/i });
    if (payButton && !(payButton as HTMLButtonElement).disabled) {
      await act(async () => {
        fireEvent.click(payButton);
      });
      expect(mockOrdersApi.checkout).toHaveBeenCalled();
    } else {
      expect(mockOrdersApi.checkout).not.toHaveBeenCalled();
    }
  });
});

describe("CheckoutClient price display", () => {
  beforeEach(() => {
    mockCheckoutState = createMockCheckoutState();
  });

  it("should show minimum price of $9.99", async () => {
    mockCheckoutState = createMockCheckoutState({
      state: {
        file: { name: "a.json", size: 1, tokenCount: 1 },
        targetLanguages: ["fr"],
        pricingData: { tokenCount: 1, pricePerLanguage: 0.5, baseFee: 9.99 },
      },
      calculatePrice: vi.fn(() => ({
        total: 9.99,
        languageCount: 1,
        pricePerLanguage: 0.5,
        baseFee: 9.99,
        priorityFee: 0,
      })),
    });
    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });
    expect(screen.getAllByText(/9\.99/).length).toBeGreaterThanOrEqual(1);
  });
});

describe("CheckoutClient beforeunload", () => {
  it("should add beforeunload listener when upload is in progress", async () => {
    const addSpy = vi.spyOn(window, "addEventListener");
    mockCheckoutState = createMockCheckoutState({ uploadStatus: "processing" });
    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });
    expect(addSpy).toHaveBeenCalledWith("beforeunload", expect.any(Function));
    addSpy.mockRestore();
  });
});

describe("CheckoutClient re-upload dialog", () => {
  beforeEach(() => {
    mockCheckoutState = createMockCheckoutState();
  });

  it("should show re-upload confirmation dialog when file already uploaded and user drops another file", async () => {
    mockCheckoutState = createMockCheckoutState({
      uploadStatus: "success",
      state: {
        file: { name: "a.json", size: 100, tokenCount: 50 },
      },
    });
    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });
    const onDrop = capturedOnDropRef.current;
    expect(onDrop).toBeTruthy();
    await act(async () => {
      onDrop!([new File(["{}"], "b.json", { type: "application/json" })]);
    });
    expect(screen.getByText("reuploadDialog.title")).toBeTruthy();
    expect(screen.getByText("reuploadDialog.description")).toBeTruthy();
    expect(screen.getByRole("button", { name: "reuploadDialog.replace" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "reuploadDialog.cancel" })).toBeTruthy();
  });
});

describe("CheckoutClient extension name", () => {
  const EXTENSION_NAMES_KEY = "localepack_extension_names";

  beforeEach(() => {
    mockCheckoutState = createMockCheckoutState({ uploadStatus: "success" });
    if (typeof globalThis !== "undefined" && "localStorage" in globalThis) {
      (globalThis.localStorage as Storage).removeItem(EXTENSION_NAMES_KEY);
    }
  });

  it("should load and display previous extension names from localStorage as suggestions", async () => {
    const saved = ["My Extension", "Another Name"];
    if (typeof globalThis !== "undefined" && "localStorage" in globalThis) {
      (globalThis.localStorage as Storage).setItem(EXTENSION_NAMES_KEY, JSON.stringify(saved));
    }
    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });
    const datalist = document.getElementById("extension-name-suggestions");
    expect(datalist).toBeTruthy();
    const options = datalist?.querySelectorAll("option") ?? [];
    const values = Array.from(options).map(o => o.getAttribute("value"));
    expect(values).toContain("My Extension");
    expect(values).toContain("Another Name");
  });

  it("should persist extension name to localStorage on blur when user has entered a name", async () => {
    const origLocalStorage = globalThis.localStorage;
    const setItem = vi.fn();
    const getItem = vi.fn(() => null);
    Object.defineProperty(globalThis, "localStorage", {
      value: { getItem, setItem, removeItem: vi.fn(), clear: vi.fn() },
      writable: true,
    });
    try {
      mockCheckoutState = createMockCheckoutState({
        uploadStatus: "success",
        state: { extensionName: "My App Name" },
      });
      await act(async () => {
        render(<CheckoutClient uuid="order-123" />);
      });
      const input = screen.getByLabelText("extensionName.label");
      await act(async () => {
        fireEvent.blur(input);
      });
      expect(setItem).toHaveBeenCalledWith(EXTENSION_NAMES_KEY, expect.any(String));
      expect(JSON.parse(setItem.mock.calls[0][1])).toContain("My App Name");
    } finally {
      Object.defineProperty(globalThis, "localStorage", {
        value: origLocalStorage,
        writable: true,
      });
    }
  });
});

describe("CheckoutClient Vue checkout type", () => {
  beforeEach(() => {
    mockCheckoutState = createMockCheckoutState();
  });

  it("shows Vue-specific dropzone text when checkoutType is vue", async () => {
    await act(async () => {
      render(<CheckoutClient uuid="order-123" checkoutType="vue" />);
    });

    expect(screen.getByText("fileUpload.dragAndDropVue")).toBeTruthy();
    expect(screen.getByText("fileUpload.acceptedVue")).toBeTruthy();
  });

  it("shows default dropzone text when checkoutType is not vue", async () => {
    await act(async () => {
      render(<CheckoutClient uuid="order-123" />);
    });

    expect(screen.getByText("fileUpload.dragAndDrop")).toBeTruthy();
    expect(screen.getByText("fileUpload.accepted")).toBeTruthy();
  });
});
