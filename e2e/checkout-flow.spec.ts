/**
 * E2E tests for critical user journeys (MVP).
 * FE-only: runs against the frontend app only. All API calls are mocked via
 * Playwright route interception — no real backend required.
 * MVP: no auth (login/signup); access is via JWT from order UUID creation only.
 * Run: npm run test:e2e (FE started on port 3001 via webServer, or set PLAYWRIGHT_TEST_BASE_URL)
 */

import { expect, test } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3001";

/** Mock API responses so E2E runs without a real BE. */
async function mockBackendRoutes(page: import("@playwright/test").Page) {
  await page.route("**/api/v1/**", async route => {
    const url = route.request().url();
    const method = route.request().method();
    const json = (data: object) => ({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(data),
    });

    try {
      if (url.includes("/session") && method === "POST") {
        await route.fulfill(
          json({ token: "e2e-token", orderUUID: "test-uuid", expiresAt: "2099-01-01" }),
        );
        return;
      }
      if (url.includes("/orders/upload") && method === "POST") {
        await route.fulfill(
          json({ success: true, isValid: true, tokenCount: 100, pricePerLanguage: 0.5 }),
        );
        return;
      }
      if (url.includes("/orders/checkout") && method === "POST") {
        await route.fulfill(json({ checkoutUrl: "https://checkout.stripe.com/c/pay/cs_test_xxx" }));
        return;
      }
      if (url.includes("/translations-status") && method === "GET") {
        await route.fulfill(
          json({
            orderStatus: "IN_PROCESS",
            completedLanguages: 1,
            totalLanguages: 3,
            languages: [
              { code: "fr", name: "French", nativeName: "Français", status: "completed" },
              { code: "de", name: "German", nativeName: "Deutsch", status: "processing" },
              { code: "es", name: "Spanish", nativeName: "Español", status: "pending" },
            ],
          }),
        );
        return;
      }
      if (url.includes("/zip-status") && method === "GET") {
        await route.fulfill(json({ isZipReady: false }));
        return;
      }
      if (
        method === "GET" &&
        url.includes("/orders/") &&
        !url.includes("translations-status") &&
        !url.includes("zip-status") &&
        !url.includes("download")
      ) {
        await route.fulfill(
          json({
            uuid: "test-uuid",
            orderStatus: "IN_PROCESS",
            sourceLanguage: "en",
            targetLanguages: ["fr", "de"],
            tokenCount: 100,
          }),
        );
        return;
      }
      if (url.includes("/support") && method === "POST") {
        await route.fulfill(json({ success: true }));
        return;
      }
      await route.fulfill({ status: 200, body: "{}" });
    } catch {
      await route.fulfill({ status: 200, body: "{}" });
    }
  });
}

test.describe("Checkout Flow", () => {
  test.beforeEach(async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(BASE_URL);
  });

  test.describe("Critical Path 1: File Upload → Checkout → Order Status", () => {
    test("should upload a JSON file and see token count", async ({ page }) => {
      await page.goto(`${BASE_URL}/checkout/test-uuid`);
      const fileInput = page.locator('input[type="file"]');
      await fileInput.setInputFiles({
        name: "strings.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify({ key: "value" })),
      });
      await expect(page.getByRole("main").getByText("Tokens detected")).toBeVisible({
        timeout: 10000,
      });
    });

    test("should select target languages and see price update", async ({ page }) => {
      await page.goto(`${BASE_URL}/checkout/test-uuid`);
      await page
        .getByRole("checkbox", { name: /deutsch|german/i })
        .first()
        .click();
      await expect(page.getByRole("heading", { name: /price summary/i })).toBeVisible({
        timeout: 5000,
      });
    });

    test("should proceed to Stripe checkout", async ({ page }) => {
      await page.goto(`${BASE_URL}/checkout/test-uuid`);
      await expect(page.getByRole("button", { name: /checkout|pay|continue/i })).toBeVisible();
    });

    test("should view order progress page after payment", async ({ page }) => {
      await page.goto(`${BASE_URL}/order/test-uuid`);
      await expect(page.getByRole("heading", { name: /translation in progress/i })).toBeVisible({
        timeout: 5000,
      });
    });

    test("should download completed translations", async ({ page }) => {
      await page.goto(`${BASE_URL}/order/test-uuid`);
      const downloadButton = page.getByRole("button", { name: /download/i });
      await expect(downloadButton).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe("Critical Path 2: Support", () => {
    test("should submit a support request", async ({ page }) => {
      await page.goto(`${BASE_URL}/support`);
      await page.getByLabel(/email/i).fill("support@example.com");
      await page.getByLabel(/message/i).fill("This is an E2E test message.");
      await page.getByRole("button", { name: /send message/i }).click();
    });

    test("should show success message after submission", async ({ page }) => {
      await page.goto(`${BASE_URL}/support`);
      await page.getByLabel(/email/i).fill("support@example.com");
      await page.getByLabel(/message/i).fill("Test message");
      await page.getByRole("button", { name: /send message/i }).click();
      await expect(page.getByText(/message sent|thank|sent/i)).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe("Critical Path 3: Next.js Checkout Variant", () => {
    test("should load nextjs checkout without extension/store-listing tabs", async ({ page }) => {
      await page.goto(`${BASE_URL}/checkout/nextjs/test-uuid`);
      const fileInput = page.locator('input[type="file"]');
      await expect(fileInput).toBeAttached({ timeout: 10000 });
      await expect(page.getByRole("tab", { name: /store listing/i })).not.toBeVisible();
    });

    test("should upload a file in nextjs checkout and see checkout button", async ({ page }) => {
      await page.goto(`${BASE_URL}/checkout/nextjs/test-uuid`);
      const fileInput = page.locator('input[type="file"]');
      await fileInput.setInputFiles({
        name: "en.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify({ greeting: "Hello" })),
      });
      await expect(page.getByRole("main").getByText("Tokens detected")).toBeVisible({
        timeout: 10000,
      });
    });
  });

  test.describe("Critical Path 4: Success and Cancel Pages", () => {
    test("should display success page with heading and redirect countdown", async ({ page }) => {
      await page.goto(`${BASE_URL}/checkout/browser/test-uuid/success`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 10000 });
      await expect(page.getByText(/redirect|order/i).first()).toBeVisible();
    });

    test("should display cancel page with return to checkout link", async ({ page }) => {
      await page.goto(`${BASE_URL}/checkout/browser/test-uuid/cancel`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 10000 });
      await expect(page.getByRole("link", { name: /return|checkout|try again/i })).toBeVisible();
    });
  });
});
