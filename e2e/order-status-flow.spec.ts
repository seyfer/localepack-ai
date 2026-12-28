/**
 * E2E tests for the order status page lifecycle.
 * Covers: in-progress, completed + download, and failed states.
 * FE-only: all API calls are mocked via Playwright route interception.
 */

import { expect, test } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3001";
const TEST_UUID = "order-status-uuid";

function mockBackendRoutes(
  page: import("@playwright/test").Page,
  overrides: {
    orderStatus?: string;
    isZipReady?: boolean;
    completedLanguages?: number;
  } = {},
) {
  const { orderStatus = "IN_PROCESS", isZipReady = false, completedLanguages = 1 } = overrides;

  return page.route("**/api/v1/**", async route => {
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
          json({ token: "e2e-token", orderUUID: TEST_UUID, expiresAt: "2099-01-01" }),
        );
        return;
      }
      if (url.includes("/translations-status") && method === "GET") {
        await route.fulfill(
          json({
            orderStatus,
            completedLanguages,
            totalLanguages: 3,
            languages: [
              {
                code: "fr",
                name: "French",
                nativeName: "Français",
                status: completedLanguages >= 1 ? "completed" : "processing",
              },
              {
                code: "de",
                name: "German",
                nativeName: "Deutsch",
                status: completedLanguages >= 2 ? "completed" : "processing",
              },
              {
                code: "es",
                name: "Spanish",
                nativeName: "Español",
                status: completedLanguages >= 3 ? "completed" : "pending",
              },
            ],
          }),
        );
        return;
      }
      if (url.includes("/zip-status") && method === "GET") {
        await route.fulfill(json({ isZipReady }));
        return;
      }
      if (url.includes("/download") && method === "GET") {
        await route.fulfill(
          json({
            signedUrl: "https://example.com/fake.zip",
            expiresAt: "2099-01-01",
            fileName: "translations.zip",
          }),
        );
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
            orderStatus,
            sourceLanguage: "en",
            targetLanguages: ["fr", "de", "es"],
            tokenCount: 100,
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

test.describe("Order Status Flow", () => {
  test("should show translation in progress with language progress", async ({ page }) => {
    await mockBackendRoutes(page, { orderStatus: "IN_PROCESS", completedLanguages: 1 });
    await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

    await expect(page.getByRole("heading", { name: /translation in progress/i })).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByText("Français")).toBeVisible();
  });

  test("should show download button when translations complete and ZIP is ready", async ({
    page,
  }) => {
    await mockBackendRoutes(page, {
      orderStatus: "COMPLETED",
      isZipReady: true,
      completedLanguages: 3,
    });
    await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

    const downloadButton = page.getByRole("button", { name: /download/i });
    await expect(downloadButton).toBeVisible({ timeout: 10000 });
  });

  test("should show error state for FAILED order with retry button", async ({ page }) => {
    await mockBackendRoutes(page, { orderStatus: "FAILED", completedLanguages: 0 });
    await page.goto(`${BASE_URL}/order/${TEST_UUID}`);

    await expect(page.getByRole("heading", { name: /translation failed/i })).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByRole("button", { name: /retry/i })).toBeVisible();
  });
});
