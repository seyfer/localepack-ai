/**
 * E2E tests for the i18next translation flow.
 * Covers: landing page → checkout → multi-file upload → order status.
 * FE-only: all API calls are mocked via Playwright route interception.
 * Run: npm run test:e2e
 */

import { expect, test } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3001";
const TEST_UUID = "i18next-test-uuid";

/** Matches use-checkout-state + checkout-client localStorage/sessionStorage keys for this order. */
async function clearCheckoutBrowserStorage(
  page: import("@playwright/test").Page,
  orderUUID: string,
) {
  await page.addInitScript(
    ([existsKey, stateKey, sessionKey]) => {
      try {
        localStorage.removeItem(existsKey);
        localStorage.removeItem(stateKey);
        sessionStorage.removeItem(sessionKey);
      } catch {
        /* ignore */
      }
    },
    [
      `localepack_order_exists_${orderUUID}`,
      `localepack_checkout_state_${orderUUID}`,
      `localepack_checkout_state_session_${orderUUID}`,
    ],
  );
}

async function mockBackendRoutes(
  page: import("@playwright/test").Page,
  storageOrderUUID: string = TEST_UUID,
) {
  await clearCheckoutBrowserStorage(page, storageOrderUUID);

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
        let sessionOrderUUID = storageOrderUUID;
        try {
          const raw = route.request().postData();
          if (raw) {
            const parsed = JSON.parse(raw) as { orderUUID?: string };
            if (parsed.orderUUID) sessionOrderUUID = parsed.orderUUID;
          }
        } catch {
          /* ignore */
        }
        await route.fulfill(
          json({
            token: "e2e-i18next-token",
            orderUUID: sessionOrderUUID,
            expiresAt: "2099-01-01",
          }),
        );
        return;
      }
      if (url.includes("/orders/upload-files") && method === "POST") {
        await route.fulfill(
          json({
            success: true,
            isValid: true,
            tokenCount: 180,
            pricePerLanguage: 0.8,
            baseFee: 0,
            detectedFormat: "i18next",
            detectedLanguage: "en",
            keyCount: 12,
            namespaces: ["common", "auth"],
          }),
        );
        return;
      }
      if (url.includes("/orders/upload") && method === "POST") {
        await route.fulfill(
          json({
            success: true,
            isValid: true,
            tokenCount: 100,
            pricePerLanguage: 0.5,
            baseFee: 0,
            detectedFormat: "i18next",
            detectedLanguage: "en",
            keyCount: 6,
          }),
        );
        return;
      }
      if (url.includes("/orders/checkout") && method === "POST") {
        await route.fulfill(
          json({
            success: true,
            checkoutUrl: "https://checkout.stripe.com/c/pay/cs_test_i18next",
            sessionId: "cs_test_i18next",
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
        await route.fulfill(json({ downloadUrl: "https://example.com/i18next-zip.zip" }));
        return;
      }
      if (
        method === "GET" &&
        url.includes("/orders/") &&
        !url.includes("translations-status") &&
        !url.includes("zip-status") &&
        !url.includes("download")
      ) {
        const orderIdMatch = url.match(/\/api\/v1\/orders\/([^/]+)\/?$/);
        const orderUuid = orderIdMatch?.[1] ?? storageOrderUUID;
        await route.fulfill(
          json({
            uuid: orderUuid,
            orderStatus: "COMPLETED",
            sourceLanguage: "en",
            targetLanguages: ["de", "fr"],
            tokenCount: 180,
            formatType: "i18next",
            namespaces: ["common", "auth"],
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

test.describe("i18next Flow", () => {
  test.describe("Landing Page", () => {
    test("should display i18next landing page", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/i18next`);

      await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 10000 });
      await expect(page.getByText(/i18next/i).first()).toBeVisible();
    });

    test("should have CTA button on i18next landing page", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/i18next`);

      const ctaButton = page
        .getByRole("button", { name: /try it|get started|try localepack/i })
        .first();
      await expect(ctaButton).toBeVisible({ timeout: 10000 });
    });

    test("should navigate to i18next checkout from landing CTA", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/i18next`);

      const ctaButton = page
        .getByRole("button", { name: /try it|get started|try localepack/i })
        .first();
      await ctaButton.click();

      await page.waitForURL(/\/checkout\/i18next\/[a-f0-9-]+/, { timeout: 10000 });
    });

    test("should display FAQ section on i18next landing page", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/i18next`);

      await expect(page.getByText(/frequently asked questions/i)).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe("i18next Checkout", () => {
    test.describe.configure({ mode: "serial" });

    test("should load i18next checkout page with file input", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/i18next/${TEST_UUID}`);

      const fileInput = page.locator('input[type="file"]');
      await expect(fileInput).toBeAttached({ timeout: 10000 });
    });

    test("should not show store-listing tab on i18next checkout", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/i18next/${TEST_UUID}`);

      await expect(page.locator('input[type="file"]')).toBeAttached({ timeout: 10000 });
      await expect(page.getByRole("tab", { name: /store listing/i })).not.toBeVisible();
    });

    test("should accept multiple JSON files for namespace upload (POST /orders/upload-files)", async ({
      page,
    }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/i18next/${TEST_UUID}`);

      const fileInput = page.locator('input[type="file"]');
      await expect(fileInput).toBeAttached({ timeout: 10000 });
      await expect(fileInput).toBeEnabled({ timeout: 15000 });

      const files = [
        {
          name: "common.json",
          mimeType: "application/json",
          buffer: Buffer.from(JSON.stringify({ welcome: "Hello", goodbye: "Goodbye" })),
        },
        {
          name: "auth.json",
          mimeType: "application/json",
          buffer: Buffer.from(JSON.stringify({ login: "Log in", logout: "Log out" })),
        },
      ];

      // Programmatic file picks can race React hydration / session init; retry until the
      // multi-file mock response (180 tokens) appears — only POST /orders/upload-files returns that shape.
      await expect(async () => {
        await fileInput.setInputFiles(files);
        await expect(page.getByText(/2 namespace files - 180 tokens detected/i)).toBeVisible({
          timeout: 8000,
        });
      }).toPass({ timeout: 25000 });
    });

    test("should show uploaded namespace file names", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/i18next/${TEST_UUID}`);

      const fileInput = page.locator('input[type="file"]');
      await expect(fileInput).toBeAttached({ timeout: 10000 });

      await fileInput.setInputFiles([
        {
          name: "common.json",
          mimeType: "application/json",
          buffer: Buffer.from(JSON.stringify({ welcome: "Hello" })),
        },
        {
          name: "auth.json",
          mimeType: "application/json",
          buffer: Buffer.from(JSON.stringify({ login: "Log in" })),
        },
      ]);

      await expect(page.getByText(/tokens? detected/i)).toBeVisible({ timeout: 10000 });
      await expect(page.getByText("common.json")).toBeVisible({ timeout: 5000 });
      await expect(page.getByText("auth.json")).toBeVisible({ timeout: 5000 });
    });

    test("should show checkout button after file upload", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/i18next/${TEST_UUID}`);

      const fileInput = page.locator('input[type="file"]');
      await expect(fileInput).toBeAttached({ timeout: 10000 });

      await fileInput.setInputFiles({
        name: "common.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify({ welcome: "Hello" })),
      });

      await expect(page.getByText(/tokens? detected/i)).toBeVisible({ timeout: 10000 });
      await expect(page.getByRole("button", { name: /checkout|pay|continue/i })).toBeVisible({
        timeout: 5000,
      });
    });

    test("should select target languages on i18next checkout", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/i18next/${TEST_UUID}`);

      await page
        .getByRole("checkbox", { name: /deutsch|german/i })
        .first()
        .click();
      await expect(page.getByRole("heading", { name: /price summary/i })).toBeVisible({
        timeout: 5000,
      });
    });
  });

  test.describe("i18next Success and Cancel Pages", () => {
    test("should display success page for i18next checkout", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/i18next/${TEST_UUID}/success`);

      await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 10000 });
      await expect(page.getByText(/redirect|order/i).first()).toBeVisible();
    });

    test("should display cancel page for i18next checkout", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/i18next/${TEST_UUID}/cancel`);

      await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 10000 });
      await expect(page.getByRole("link", { name: /return|checkout|try again/i })).toBeVisible();
    });
  });

  test.describe("Order Status for i18next", () => {
    test("should view order progress for i18next order", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

      await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 10000 });
    });

    test("should show download button when i18next ZIP is ready", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

      const downloadButton = page.getByRole("button", { name: /download/i });
      await expect(downloadButton).toBeVisible({ timeout: 10000 });
    });
  });
});
