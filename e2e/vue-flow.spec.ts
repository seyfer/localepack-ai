/**
 * E2E tests for the Vue i18n translation flow.
 * Covers: landing page → checkout → single file upload (JSON & YAML) → order status.
 * FE-only: all API calls are mocked via Playwright route interception.
 * Run: npm run test:e2e
 */

import { expect, test } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3001";
const TEST_UUID = "vue-test-uuid";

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
          json({ token: "e2e-vue-token", orderUUID: TEST_UUID, expiresAt: "2099-01-01" }),
        );
        return;
      }
      if (url.includes("/orders/upload") && method === "POST") {
        await route.fulfill(
          json({
            success: true,
            isValid: true,
            tokenCount: 120,
            pricePerLanguage: 0.6,
            baseFee: 0,
            detectedFormat: "vue-i18n",
            detectedLanguage: "en",
            keyCount: 8,
          }),
        );
        return;
      }
      if (url.includes("/orders/checkout") && method === "POST") {
        await route.fulfill(
          json({
            success: true,
            checkoutUrl: "https://checkout.stripe.com/c/pay/cs_test_vue",
            sessionId: "cs_test_vue",
          }),
        );
        return;
      }
      if (url.includes("/translations-status") && method === "GET") {
        await route.fulfill(
          json({
            orderStatus: "COMPLETED",
            completedLanguages: 2,
            totalLanguages: 2,
            languages: [
              { code: "de", name: "German", nativeName: "Deutsch", status: "completed" },
              { code: "fr", name: "French", nativeName: "Français", status: "completed" },
            ],
          }),
        );
        return;
      }
      if (url.includes("/zip-status") && method === "GET") {
        await route.fulfill(json({ isZipReady: true }));
        return;
      }
      if (url.includes("/download") && method === "GET") {
        await route.fulfill(json({ downloadUrl: "https://example.com/vue-zip.zip" }));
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
            uuid: TEST_UUID,
            orderStatus: "COMPLETED",
            sourceLanguage: "en",
            targetLanguages: ["de", "fr"],
            tokenCount: 120,
            formatType: "vue-i18n",
          }),
        );
        return;
      }
      await route.fulfill({ status: 200, body: "{}" });
    } catch {
      await route.fulfill({ status: 200, body: "{}" });
    }
  });
}

test.describe("Vue i18n Flow", () => {
  test.describe("Landing Page", () => {
    test("should display Vue landing page", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/vue`);

      // The first /vue/ text match in DOM order is a hidden header menu item, so
      // assert on the page heading itself.
      await expect(page.getByRole("heading", { level: 1, name: /vue/i })).toBeVisible({
        timeout: 10000,
      });
    });

    test("should have CTA button on Vue landing page", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/vue`);

      const ctaButton = page
        .getByRole("button", { name: /try it|get started|try localepack/i })
        .first();
      await expect(ctaButton).toBeVisible({ timeout: 10000 });
    });

    test("should navigate to Vue checkout from landing CTA", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/vue`);

      const ctaButton = page
        .getByRole("button", { name: /try it|get started|try localepack/i })
        .first();
      await ctaButton.click();

      await page.waitForURL(/\/checkout\/vue\/[a-f0-9-]+/, { timeout: 10000 });
    });
  });

  test.describe("Vue Checkout", () => {
    test("should load Vue checkout page with file input", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/vue/${TEST_UUID}`);

      const fileInput = page.locator('input[type="file"]');
      await expect(fileInput).toBeAttached({ timeout: 10000 });
    });

    test("should not show store-listing tab on Vue checkout", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/vue/${TEST_UUID}`);

      await expect(page.locator('input[type="file"]')).toBeAttached({ timeout: 10000 });
      await expect(page.getByRole("tab", { name: /store listing/i })).not.toBeVisible();
    });

    test("should accept a JSON file upload", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/vue/${TEST_UUID}`);

      const fileInput = page.locator('input[type="file"]');
      await expect(fileInput).toBeAttached({ timeout: 10000 });

      await fileInput.setInputFiles({
        name: "en.json",
        mimeType: "application/json",
        buffer: Buffer.from(
          JSON.stringify({
            message: { hello: "Hello, {name}!", car: "car | cars" },
          }),
        ),
      });

      await expect(page.getByText(/tokens? detected/i)).toBeVisible({ timeout: 10000 });
    });

    test("should accept a YAML file upload", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/vue/${TEST_UUID}`);

      const fileInput = page.locator('input[type="file"]');
      await expect(fileInput).toBeAttached({ timeout: 10000 });

      await fileInput.setInputFiles({
        name: "locale.yaml",
        mimeType: "application/x-yaml",
        buffer: Buffer.from('message:\n  hello: "Hello, {name}!"\n  car: "car | cars"\n'),
      });

      await expect(page.getByText(/tokens? detected/i)).toBeVisible({ timeout: 10000 });
    });

    test("should show checkout button after file upload", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/vue/${TEST_UUID}`);

      const fileInput = page.locator('input[type="file"]');
      await expect(fileInput).toBeAttached({ timeout: 10000 });

      await fileInput.setInputFiles({
        name: "en.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify({ hello: "Hello" })),
      });

      await expect(page.getByText(/tokens? detected/i)).toBeVisible({ timeout: 10000 });
      await expect(page.getByRole("button", { name: /checkout|pay|continue/i })).toBeVisible({
        timeout: 5000,
      });
    });

    test("should select target languages on Vue checkout", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/vue/${TEST_UUID}`);

      await page
        .getByRole("checkbox", { name: /deutsch|german/i })
        .first()
        .click();
      await expect(page.getByRole("heading", { name: /price summary/i })).toBeVisible({
        timeout: 5000,
      });
    });
  });

  test.describe("Vue Success and Cancel Pages", () => {
    test("should display success page for Vue checkout", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/vue/${TEST_UUID}/success`);

      await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 10000 });
      await expect(page.getByText(/redirect|order/i).first()).toBeVisible();
    });

    test("should display cancel page for Vue checkout", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/vue/${TEST_UUID}/cancel`);

      await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 10000 });
      await expect(page.getByRole("link", { name: /return|checkout|try again/i })).toBeVisible();
    });
  });

  test.describe("Order Status for Vue", () => {
    test("should view order progress for Vue order", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

      await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 10000 });
    });

    test("should show download button when Vue ZIP is ready", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

      const downloadButton = page.getByRole("button", { name: /download/i });
      await expect(downloadButton).toBeVisible({ timeout: 10000 });
    });
  });
});
