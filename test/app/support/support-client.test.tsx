// @vitest-environment jsdom
import SupportClient from "@/app/[locale]/support/support-client";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockFetch = vi.fn();
const searchParamsGet = vi.fn((_key?: string): string | null => null);

vi.mock("next/navigation", () => ({
  useSearchParams: () => ({ get: searchParamsGet }),
}));

vi.mock("react-google-recaptcha", () => ({
  default: ({ onChange }: { onChange: (token: string | null) => void }) => (
    <button data-testid="recaptcha" type="button" onClick={() => onChange("mock-token")}>
      reCAPTCHA
    </button>
  ),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

/** next-intl mock returns message keys as visible text */
const emailPlaceholderKey = "emailPlaceholder";
const messagePlaceholderKey = "messagePlaceholder";
const sendButtonKey = "sendButton";
const emailErrorKey = "emailError";
const messageSentKey = "messageSent";

describe("SupportClient form rendering", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    searchParamsGet.mockImplementation(() => null);
  });

  it("should render email, name, orderId, and message fields", () => {
    render(<SupportClient />);
    expect(screen.getByLabelText(/nameLabel/i)).toBeTruthy();
    expect(screen.getByLabelText(/emailLabel/i)).toBeTruthy();
    expect(screen.getByLabelText(/orderIdLabel/i)).toBeTruthy();
    expect(screen.getByLabelText(/messageLabel/i)).toBeTruthy();
  });

  it("should pre-fill email from URL params", () => {
    searchParamsGet.mockImplementation((key?: string) =>
      key === "email" ? "prefill@test.com" : key === "orderId" ? "ord-123" : null,
    );
    render(<SupportClient />);
    const emailInput = screen.getByPlaceholderText(emailPlaceholderKey) as HTMLInputElement;
    expect(emailInput.value).toBe("prefill@test.com");
  });
});

describe("SupportClient form validation", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    searchParamsGet.mockImplementation(() => null);
    globalThis.fetch = mockFetch;
  });

  it("should show error for invalid email", () => {
    render(<SupportClient />);
    const emailInput = screen.getByPlaceholderText(emailPlaceholderKey);
    fireEvent.change(emailInput, { target: { value: "invalid" } });
    fireEvent.blur(emailInput);
    expect(screen.getByText(emailErrorKey)).toBeTruthy();
  });

  it("should disable submit when message is empty", () => {
    render(<SupportClient />);
    const emailInput = screen.getByPlaceholderText(emailPlaceholderKey);
    fireEvent.change(emailInput, { target: { value: "valid@test.com" } });
    const submit = screen.getByRole("button", { name: sendButtonKey }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
  });
});

describe("SupportClient form submission", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    searchParamsGet.mockImplementation(() => null);
    globalThis.fetch = mockFetch;
  });

  it("should submit form data to support endpoint", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true });
    render(<SupportClient />);
    fireEvent.change(screen.getByPlaceholderText(emailPlaceholderKey), {
      target: { value: "user@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(messagePlaceholderKey), {
      target: { value: "Help me please" },
    });
    fireEvent.click(screen.getByRole("button", { name: sendButtonKey }));

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/support"),
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: expect.stringContaining("user@test.com"),
        }),
      );
    });
  });

  it("should show success message after submission", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true });
    render(<SupportClient />);
    fireEvent.change(screen.getByPlaceholderText(emailPlaceholderKey), {
      target: { value: "user@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(messagePlaceholderKey), {
      target: { value: "Help me" },
    });
    fireEvent.click(screen.getByRole("button", { name: sendButtonKey }));

    await waitFor(() => {
      expect(screen.getByText(messageSentKey)).toBeTruthy();
    });
  });

  it("should show error message on submission failure", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ message: "Server error" }),
    });
    render(<SupportClient />);
    fireEvent.change(screen.getByPlaceholderText(emailPlaceholderKey), {
      target: { value: "user@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(messagePlaceholderKey), {
      target: { value: "Help me" },
    });
    fireEvent.click(screen.getByRole("button", { name: sendButtonKey }));

    await waitFor(() => {
      expect(screen.getByText(/server error/i)).toBeTruthy();
    });
  });

  it("should handle error when response.json() fails", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: () => Promise.reject(new Error("parse error")),
    });
    render(<SupportClient />);
    fireEvent.change(screen.getByPlaceholderText(emailPlaceholderKey), {
      target: { value: "user@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(messagePlaceholderKey), {
      target: { value: "Help me" },
    });
    fireEvent.click(screen.getByRole("button", { name: sendButtonKey }));

    await waitFor(() => {
      expect(screen.getByText(/UNKNOWN/)).toBeTruthy();
    });
  });

  it("should allow sending another message after success", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true });
    render(<SupportClient />);
    fireEvent.change(screen.getByPlaceholderText(emailPlaceholderKey), {
      target: { value: "user@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(messagePlaceholderKey), {
      target: { value: "Help me" },
    });
    fireEvent.click(screen.getByRole("button", { name: sendButtonKey }));

    await waitFor(() => {
      expect(screen.getByText(messageSentKey)).toBeTruthy();
    });

    // Click "send another" to go back to the form
    fireEvent.click(screen.getByRole("button", { name: "sendAnother" }));
    expect(screen.getByPlaceholderText(emailPlaceholderKey)).toBeTruthy();
  });

  it("should pre-fill orderId from URL params", () => {
    searchParamsGet.mockImplementation((key?: string) => (key === "orderId" ? "ord-456" : null));
    render(<SupportClient />);
    const orderInput = screen.getByPlaceholderText("orderIdPlaceholder") as HTMLInputElement;
    expect(orderInput.value).toBe("ord-456");
  });
});
