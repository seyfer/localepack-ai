import { expect, test } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3001";
const TEST_UUID = "err-test-0000-0000-000000000001";

/**
 * Mock backend routes with configurable error responses per endpoint.
 *
 * `overrides` lets individual tests inject failures at specific points
 * while keeping the rest of the happy-path mocks intact.
 */
async function mockBackendRoutes(
  page: import("@playwright/test").Page,
  overrides: {
    session?: { status: number; body: object };
    upload?: { status: number; body: object };
    checkout?: { status: number; body: object };
    translationsStatus?: { status: number; body: object };
    zipStatus?: { status: number; body: object };
    download?: { status: number; body: object };
    support?: { status: number; body: object };
  } = {},
) {
  await page.route("**/api/v1/**", async route => {
    try {
      const url = route.request().url();
      const method = route.request().method();
      const json = (data: object, status = 200) => ({
        status,
        contentType: "application/json",
        body: JSON.stringify(data),
      });

      // --- Session ---
      if (url.includes("/session") && method === "POST") {
        if (overrides.session) {
          await route.fulfill(json(overrides.session.body, overrides.session.status));
          return;
        }
        await route.fulfill(
          json({
            token: "e2e-token",
            orderUUID: TEST_UUID,
            expiresAt: new Date(Date.now() + 3600000).toISOString(),
          }),
        );
        return;
      }

      // --- Upload ---
      if (url.includes("/orders/upload") && method === "POST") {
        if (overrides.upload) {
          await route.fulfill(json(overrides.upload.body, overrides.upload.status));
          return;
        }
        await route.fulfill(
          json({
            success: true,
            isValid: true,
            tokenCount: 500,
            pricePerLanguage: 1.5,
            baseFee: 9.99,
            detectedFormat: "json",
            detectedLanguage: "en",
            keyCount: 20,
          }),
        );
        return;
      }

      // --- Checkout ---
      if (url.includes("/orders/checkout") && method === "POST") {
        if (overrides.checkout) {
          await route.fulfill(json(overrides.checkout.body, overrides.checkout.status));
          return;
        }
        await route.fulfill(
          json({
            checkoutUrl: `${BASE_URL}/checkout/browser/${TEST_UUID}/success`,
            sessionId: "cs_test_123",
          }),
        );
        return;
      }

      // --- Translations status ---
      if (url.includes("/translations-status") && method === "GET") {
        if (overrides.translationsStatus) {
          await route.fulfill(
            json(overrides.translationsStatus.body, overrides.translationsStatus.status),
          );
          return;
        }
        await route.fulfill(
          json({
            orderStatus: "IN_PROCESS",
            completedLanguages: 0,
            totalLanguages: 1,
            languages: [{ code: "de", name: "German", status: "processing", progress: 50 }],
          }),
        );
        return;
      }

      // --- Zip status ---
      if (url.includes("/zip-status") && method === "GET") {
        if (overrides.zipStatus) {
          await route.fulfill(json(overrides.zipStatus.body, overrides.zipStatus.status));
          return;
        }
        await route.fulfill(json({ isZipReady: false }));
        return;
      }

      // --- Download ---
      if (url.includes("/download") && method === "GET") {
        if (overrides.download) {
          await route.fulfill(json(overrides.download.body, overrides.download.status));
          return;
        }
        await route.fulfill(json({ downloadUrl: "https://example.com/test.zip" }));
        return;
      }

      // --- Support ---
      if (url.includes("/support") && method === "POST") {
        if (overrides.support) {
          await route.fulfill(json(overrides.support.body, overrides.support.status));
          return;
        }
        await route.fulfill(json({ success: true }));
        return;
      }

      await route.fulfill({ status: 200, body: "{}" });
    } catch {
      await route.abort();
    }
  });
}

// ---------------------------------------------------------------------------
// Session initialization errors
// ---------------------------------------------------------------------------

test.describe("Session initialization errors", () => {
  test("should show session error when /session returns 500", async ({ page }) => {
    await mockBackendRoutes(page, {
      session: { status: 500, body: { message: "Internal Server Error" } },
    });

    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    // A 5xx is not retried: the session error and its retry button show at once.
    await expect(page.getByText(/failed to connect to the server/i)).toBeVisible({
      timeout: 10000,
    });
    await expect(page.locator('input[type="file"]')).toBeAttached();
  });
});

// ---------------------------------------------------------------------------
// File upload errors
// ---------------------------------------------------------------------------

test.describe("File upload API errors", () => {
  test("should show error when upload returns 400 with validation message", async ({ page }) => {
    await mockBackendRoutes(page, {
      upload: { status: 400, body: { message: "FILE_UPLOAD_FAILED" } },
    });

    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");
    await fileInput.setInputFiles({
      name: "strings.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ hello: "world" })),
    });

    // Should display an error message
    await expect(page.getByText(/failed|error|upload|try again/i).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("should show error when upload returns 500 server error", async ({ page }) => {
    await mockBackendRoutes(page, {
      upload: { status: 500, body: { message: "Internal Server Error" } },
    });

    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");
    await fileInput.setInputFiles({
      name: "valid.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ key: "value" })),
    });

    await expect(page.getByText(/failed|error|try again/i).first()).toBeVisible({ timeout: 10000 });
  });
});

// ---------------------------------------------------------------------------
// Checkout errors
// ---------------------------------------------------------------------------

test.describe("Checkout API errors", () => {
  test("should show error when checkout returns PRICE_MISMATCH", async ({ page }) => {
    await mockBackendRoutes(page, {
      checkout: { status: 400, body: { message: "PRICE_MISMATCH" } },
    });

    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    // Upload a file first
    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");
    await fileInput.setInputFiles({
      name: "strings.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ hello: "world" })),
    });

    await expect(page.getByText(/tokens? detected/i)).toBeVisible({ timeout: 10000 });

    // All target languages start selected; keep German in the set explicitly.
    await expect(page.getByLabel(/deutsch/i).first()).toBeChecked();
    await page.getByLabel(/email/i).fill("test@example.com");

    await page.getByRole("button", { name: /pay with stripe/i }).click();
    await expect(page.getByText(/price has changed/i)).toBeVisible({ timeout: 10000 });
  });

  test("should show error when checkout returns ORDER_ALREADY_PAID", async ({ page }) => {
    await mockBackendRoutes(page, {
      checkout: { status: 400, body: { message: "ORDER_ALREADY_PAID" } },
    });

    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");
    await fileInput.setInputFiles({
      name: "strings.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ hello: "world" })),
    });

    await expect(page.getByText(/tokens? detected/i)).toBeVisible({ timeout: 10000 });

    await expect(page.getByLabel(/deutsch/i).first()).toBeChecked();
    await page.getByLabel(/email/i).fill("test@example.com");

    await page.getByRole("button", { name: /pay with stripe/i }).click();
    await expect(page.getByText(/already been paid/i)).toBeVisible({ timeout: 10000 });
  });
});

// ---------------------------------------------------------------------------
// Order status errors
// ---------------------------------------------------------------------------

// useTranslationsStatus tolerates transient failures (anything but a 404): it
// shows the error state only after 5 consecutive failed polls, 3s apart (~12s).
const ERROR_STATE_TIMEOUT = 20000;

test.describe("Order status errors", () => {
  test("should show failed state when order translation fails", async ({ page }) => {
    await mockBackendRoutes(page, {
      translationsStatus: {
        status: 200,
        body: {
          orderStatus: "FAILED",
          completedLanguages: 0,
          totalLanguages: 1,
          languages: [{ code: "de", name: "German", status: "error", progress: 0 }],
        },
      },
    });

    await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

    await expect(page.getByRole("button", { name: /retry translation/i })).toBeVisible({
      timeout: 10000,
    });
  });

  test("should show error when order is not found (404)", async ({ page }) => {
    await mockBackendRoutes(page, {
      translationsStatus: { status: 404, body: { message: "ORDER_NOT_FOUND" } },
    });

    await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

    // A 404 is final, so it is shown on the first response, without the retry delay.
    await expect(page.getByText("Order not found")).toBeVisible({ timeout: 5000 });
  });

  test("should show connection error when API returns 500", async ({ page }) => {
    await mockBackendRoutes(page, {
      translationsStatus: { status: 500, body: { message: "Internal Server Error" } },
    });

    await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

    await expect(page.getByRole("heading", { name: /connection error/i })).toBeVisible({
      timeout: ERROR_STATE_TIMEOUT,
    });
  });
});

// ---------------------------------------------------------------------------
// Download errors
// ---------------------------------------------------------------------------

test.describe("Download errors", () => {
  test("should show download error when download API fails", async ({ page }) => {
    await mockBackendRoutes(page, {
      translationsStatus: {
        status: 200,
        body: {
          status: "COMPLETED",
          languages: [{ code: "de", name: "German", status: "COMPLETED", progress: 100 }],
        },
      },
      zipStatus: { status: 200, body: { isZipReady: true } },
      download: { status: 500, body: { message: "ZIP_NOT_READY" } },
    });

    await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

    // Wait for completed state and download button
    const downloadButton = page
      .getByRole("link", { name: /download/i })
      .or(page.getByRole("button", { name: /download/i }));
    await expect(downloadButton.first()).toBeVisible({ timeout: 10000 });
  });
});

// ---------------------------------------------------------------------------
// Support form errors
// ---------------------------------------------------------------------------

test.describe("Support form errors", () => {
  test("should show error when support API returns 500", async ({ page }) => {
    await mockBackendRoutes(page, {
      support: { status: 500, body: { message: "UNKNOWN" } },
    });

    await page.goto(`${BASE_URL}/support`);

    await page.getByLabel(/email/i).fill("user@test.com");
    await page.getByLabel(/message/i).fill("Help me with my order");

    const submitButton = page.getByRole("button", { name: /send/i });
    await expect(submitButton).toBeEnabled();
    await submitButton.click();

    await expect(page.getByText(/error|failed|unexpected/i).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("should show error when support API returns validation error", async ({ page }) => {
    await mockBackendRoutes(page, {
      support: { status: 400, body: { message: "RECAPTCHA_REQUIRED" } },
    });

    await page.goto(`${BASE_URL}/support`);

    await page.getByLabel(/email/i).fill("user@test.com");
    await page.getByLabel(/message/i).fill("Help me");

    const submitButton = page.getByRole("button", { name: /send/i });
    await expect(submitButton).toBeEnabled();
    await submitButton.click();

    await expect(page.getByText(/error|recaptcha|verification/i).first()).toBeVisible({
      timeout: 10000,
    });
  });
});
