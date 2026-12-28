/**
 * E2E tests for the support contact form.
 * Covers: form submission, success message, and validation.
 * FE-only: all API calls are mocked via Playwright route interception.
 */

import { expect, test } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3001";

async function mockBackendRoutes(page: import("@playwright/test").Page) {
  await page.route("**/api/v1/**", async route => {
    const url = route.request().url();
    const method = route.request().method();

    try {
      if (url.includes("/support") && method === "POST") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true }),
        });
        return;
      }
      await route.fulfill({ status: 200, body: "{}" });
    } catch {
      await route.fulfill({ status: 200, body: "{}" });
    }
  });
}

test.describe("Support Flow", () => {
  test("should navigate to support page and see form", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/support`);

    await expect(page.getByLabel(/email/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByLabel(/message/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /send message/i })).toBeVisible();
  });

  test("should submit form and show success message", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/support`);

    await page.getByLabel(/email/i).fill("test@example.com");
    await page.getByLabel(/message/i).fill("This is an E2E test support message.");
    await page.getByRole("button", { name: /send message/i }).click();

    await expect(page.getByText(/message sent|thank|sent/i)).toBeVisible({ timeout: 10000 });
  });

  test("should disable submit button when required fields are empty", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/support`);

    const submitButton = page.getByRole("button", { name: /send message/i });
    await expect(submitButton).toBeVisible({ timeout: 10000 });
    await expect(submitButton).toBeDisabled();

    await page.getByLabel(/email/i).fill("test@example.com");
    await expect(submitButton).toBeDisabled();

    await page.getByLabel(/message/i).fill("Test message");
    await expect(submitButton).toBeEnabled();
  });
});
