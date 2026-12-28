/**
 * E2E tests for the landing page → checkout entry flow.
 * Verifies that CTAs on the homepage navigate to the checkout page.
 * FE-only: all API calls are mocked via Playwright route interception.
 */

import { expect, test } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3001";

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
          json({ token: "e2e-token", orderUUID: "landing-uuid", expiresAt: "2099-01-01" }),
        );
        return;
      }
      await route.fulfill({ status: 200, body: "{}" });
    } catch {
      await route.fulfill({ status: 200, body: "{}" });
    }
  });
}

test.describe("Landing → Checkout", () => {
  test("should display hero CTA on homepage", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(BASE_URL);

    const ctaButton = page.getByRole("button", { name: /try it|get started|localize/i }).first();
    await expect(ctaButton).toBeVisible({ timeout: 10000 });
  });

  test("should navigate to checkout page when CTA is clicked", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(BASE_URL);

    const ctaButton = page.getByRole("button", { name: /try it|get started|localize/i }).first();
    await ctaButton.click();

    await page.waitForURL(/\/checkout\/(browser|nextjs)\/[a-f0-9-]+/, { timeout: 10000 });

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
  });
});
