/**
 * E2E tests for the Store Listing translation flow.
 * Covers: fill store-listing inputs -> checkout -> download ZIP.
 * FE-only: all API calls are mocked via Playwright route interception.
 * Run: npm run test:e2e
 */

import { expect, test } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3001";
const TEST_UUID = "sl-test-uuid";

async function mockBackendRoutes(page: import("@playwright/test").Page) {
  let uploadCalled = false;
  let checkoutCalled = false;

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
          json({ token: "e2e-sl-token", orderUUID: TEST_UUID, expiresAt: "2099-01-01" }),
        );
        return;
      }
      if (url.includes("/orders/upload") && method === "POST") {
        uploadCalled = true;
        await route.fulfill(
          json({
            success: true,
            isValid: true,
            tokenCount: 250,
            pricePerLanguage: 1.2,
            baseFee: 0,
            detectedFormat: "chrome",
            keyCount: 3,
          }),
        );
        return;
      }
      if (url.includes("/orders/checkout") && method === "POST") {
        checkoutCalled = true;
        await route.fulfill(
          json({
            success: true,
            checkoutUrl: "https://checkout.stripe.com/c/pay/cs_test_store_listing",
            sessionId: "cs_test_store_listing",
          }),
        );
        return;
      }
      if (url.includes("/translations-status") && method === "GET") {
        await route.fulfill(
          json({
            orderStatus: "COMPLETED",
            completedLanguages: 3,
            totalLanguages: 3,
            languages: [
              { code: "fr", name: "French", nativeName: "Français", status: "completed" },
              { code: "de", name: "German", nativeName: "Deutsch", status: "completed" },
              { code: "es", name: "Spanish", nativeName: "Español", status: "completed" },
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
        await route.fulfill(json({ downloadUrl: "https://example.com/fake-zip.zip" }));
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
            targetLanguages: ["fr", "de", "es"],
            tokenCount: 250,
            formatType: "store_listing",
          }),
        );
        return;
      }
      await route.fulfill({ status: 200, body: "{}" });
    } catch {
      await route.fulfill({ status: 200, body: "{}" });
    }
  });

  return { wasUploadCalled: () => uploadCalled, wasCheckoutCalled: () => checkoutCalled };
}

test.describe("Store Listing Flow", () => {
  test.describe("Critical Path: Fill inputs → Checkout → Download", () => {
    test("should display store-listing tab on browser checkout page", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/browser/${TEST_UUID}?tab=store-listing`);

      const storeListingTab = page.getByRole("tab", { name: /store listing/i });
      await expect(storeListingTab).toBeVisible({ timeout: 10000 });
      await expect(storeListingTab).toHaveAttribute("data-state", "active");
    });

    test("should fill store-listing fields and trigger upload", async ({ page }) => {
      const mocks = await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/browser/${TEST_UUID}?tab=store-listing`);

      await expect(page.getByRole("tab", { name: /store listing/i })).toHaveAttribute(
        "data-state",
        "active",
        { timeout: 10000 },
      );

      await page.locator('input[placeholder="e.g. Dark Mode for Chrome"]').fill("Dark Mode");
      await page
        .locator('textarea[placeholder*="Turn on Dark Mode"]')
        .fill("Turn on Dark Mode for Chrome browser with a single click.");
      await page
        .getByPlaceholder(/full description/i)
        .fill(
          "Experience the ultimate visual comfort while browsing with the Dark Mode extension.",
        );

      // Upload is debounced after typing; poll until it fires.
      await expect.poll(() => mocks.wasUploadCalled(), { timeout: 10000 }).toBe(true);
    });

    test("should show token count after store-listing upload", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/browser/${TEST_UUID}?tab=store-listing`);

      await expect(page.getByRole("tab", { name: /store listing/i })).toHaveAttribute(
        "data-state",
        "active",
        { timeout: 10000 },
      );

      await page.locator('input[placeholder="e.g. Dark Mode for Chrome"]').fill("Dark Mode");
      await page
        .locator('textarea[placeholder*="Turn on Dark Mode"]')
        .fill("Turn on Dark Mode for Chrome browser.");
      await page
        .getByPlaceholder(/full description/i)
        .fill("Full store description for the extension listing page.");

      await expect(page.getByText(/tokens? detected/i)).toBeVisible({ timeout: 10000 });
    });

    test("should show character counters on store-listing fields", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/browser/${TEST_UUID}?tab=store-listing`);

      await expect(page.getByRole("tab", { name: /store listing/i })).toHaveAttribute(
        "data-state",
        "active",
        { timeout: 10000 },
      );

      await page.locator('input[placeholder="e.g. Dark Mode for Chrome"]').fill("Dark Mode");

      await expect(page.getByText(/9\s*\/\s*75/)).toBeVisible({ timeout: 5000 });
    });

    test("should show language selection after filling fields", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/browser/${TEST_UUID}?tab=store-listing`);

      await expect(page.getByRole("tab", { name: /store listing/i })).toHaveAttribute(
        "data-state",
        "active",
        { timeout: 10000 },
      );

      await page.locator('input[placeholder="e.g. Dark Mode for Chrome"]').fill("Dark Mode");
      await page
        .locator('textarea[placeholder*="Turn on Dark Mode"]')
        .fill("Turn on Dark Mode for Chrome browser.");
      await page.getByPlaceholder(/full description/i).fill("Full store description text.");

      await expect(page.getByText(/source language/i)).toBeVisible({ timeout: 5000 });
    });

    test("should proceed to Stripe checkout from store-listing", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/browser/${TEST_UUID}?tab=store-listing`);

      await expect(page.getByRole("tab", { name: /store listing/i })).toHaveAttribute(
        "data-state",
        "active",
        { timeout: 10000 },
      );

      await page.locator('input[placeholder="e.g. Dark Mode for Chrome"]').fill("Dark Mode");
      await page
        .locator('textarea[placeholder*="Turn on Dark Mode"]')
        .fill("Turn on Dark Mode for Chrome browser.");
      await page
        .getByPlaceholder(/full description/i)
        .fill("Full store description text for the extension.");

      const payButton = page.getByRole("button", { name: /checkout|pay|continue/i });
      await expect(payButton).toBeVisible({ timeout: 10000 });
    });

    test("should display CWS automation info box on store-listing tab", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/browser/${TEST_UUID}?tab=store-listing`);

      await expect(page.getByRole("tab", { name: /store listing/i })).toHaveAttribute(
        "data-state",
        "active",
        { timeout: 10000 },
      );

      const cwsInfoSection = page.locator("#cws-info");
      await expect(cwsInfoSection).toBeVisible({ timeout: 5000 });
      await expect(
        cwsInfoSection.getByText(/how to upload translations to chrome web store/i),
      ).toBeVisible();
    });

    test("should have download link for automation script", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/browser/${TEST_UUID}?tab=store-listing`);

      await expect(page.getByRole("tab", { name: /store listing/i })).toHaveAttribute(
        "data-state",
        "active",
        { timeout: 10000 },
      );

      const downloadLink = page.locator('a[href="/api/download/cws-localization-script"]').first();
      await expect(downloadLink).toBeVisible({ timeout: 5000 });
    });

    test("should view order progress page for store-listing order", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

      await expect(page.getByRole("heading", { level: 1 })).toBeVisible({
        timeout: 10000,
      });
    });

    test("should show download button when ZIP is ready", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

      const downloadButton = page.getByRole("button", { name: /download/i });
      await expect(downloadButton).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe("Tab Switching", () => {
    test("should switch between extension and store-listing tabs", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/browser/${TEST_UUID}`);

      const extensionTab = page.getByRole("tab", { name: /extension/i });
      const storeListingTab = page.getByRole("tab", { name: /store listing/i });

      await expect(extensionTab).toBeVisible({ timeout: 10000 });
      await expect(storeListingTab).toBeVisible();

      await expect(extensionTab).toHaveAttribute("data-state", "active");

      await storeListingTab.click();
      await expect(storeListingTab).toHaveAttribute("data-state", "active");

      await extensionTab.click();
      await expect(extensionTab).toHaveAttribute("data-state", "active");
    });

    test("should activate store-listing tab via URL param", async ({ page }) => {
      await mockBackendRoutes(page);
      await page.goto(`${BASE_URL}/checkout/browser/${TEST_UUID}?tab=store-listing`);

      const storeListingTab = page.getByRole("tab", { name: /store listing/i });
      await expect(storeListingTab).toHaveAttribute("data-state", "active", { timeout: 10000 });
    });
  });
});
