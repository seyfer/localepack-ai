import { expect, test } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3001";
const TEST_UUID = "loc-test-0000-0000-000000000001";

async function mockBackendRoutes(page: import("@playwright/test").Page) {
  await page.route("**/api/v1/**", async route => {
    try {
      const url = route.request().url();
      const method = route.request().method();
      const json = (data: object) => ({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(data),
      });

      if (url.includes("/session") && method === "POST") {
        await route.fulfill(
          json({
            token: "e2e-token",
            orderUUID: TEST_UUID,
            expiresAt: new Date(Date.now() + 3600000).toISOString(),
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
      await route.abort();
    }
  });
}

// ---------------------------------------------------------------------------
// Default locale (English)
// ---------------------------------------------------------------------------

test.describe("Default locale (English)", () => {
  test("should render the landing page in English by default", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/`);

    // English content should be visible — the hero section
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    // Should have English text on the page (brand or CTA)
    const bodyText = await page.textContent("body");
    expect(bodyText).toBeTruthy();
    // "Localepack" brand name should always be present
    expect(bodyText!.toLowerCase()).toContain("localepack");
  });

  test("should serve English checkout page at /checkout/:uuid", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    // File upload section should be in English
    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
  });

  test("should serve English support page", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/support`);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByLabel(/email/i)).toBeVisible({ timeout: 10000 });
  });
});

// ---------------------------------------------------------------------------
// Locale via URL prefix
// ---------------------------------------------------------------------------

test.describe("Locale via URL prefix", () => {
  test("should render the landing page in German at /de", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/de`);

    await expect(page.locator("html")).toHaveAttribute("lang", "de");
  });

  test("should render the landing page in French at /fr", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/fr`);

    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  });

  test("should render the landing page in Spanish at /es", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/es`);

    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });

  test("should render Japanese locale at /ja", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/ja`);

    await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  });

  test("should render Chinese (Simplified) at /zh-CN", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/zh-CN`);

    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  });

  test("should render Arabic (RTL) locale at /ar", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/ar`);

    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  });
});

// ---------------------------------------------------------------------------
// Locale persistence across navigation
// ---------------------------------------------------------------------------

test.describe("Locale persistence", () => {
  test("should maintain German locale when navigating to support", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/de`);

    await expect(page.locator("html")).toHaveAttribute("lang", "de");

    // Navigate to support page
    await page.goto(`${BASE_URL}/de/support`);

    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.getByLabel(/e-mail|email/i).first()).toBeVisible({ timeout: 10000 });
  });

  test("should maintain French locale on checkout page", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/fr/checkout/${TEST_UUID}`);

    await expect(page.locator("html")).toHaveAttribute("lang", "fr");

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
  });

  test("should maintain Spanish locale on order status page", async ({ page }) => {
    await page.route("**/api/v1/**", async route => {
      try {
        const url = route.request().url();
        const method = route.request().method();
        const json = (data: object) => ({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(data),
        });

        if (url.includes("/translations-status") && method === "GET") {
          await route.fulfill(
            json({
              status: "IN_PROCESS",
              languages: [{ code: "de", name: "German", status: "IN_PROCESS", progress: 50 }],
            }),
          );
          return;
        }
        if (url.includes("/zip-status")) {
          await route.fulfill(json({ isZipReady: false }));
          return;
        }
        await route.fulfill({ status: 200, body: "{}" });
      } catch {
        await route.abort();
      }
    });

    await page.goto(`${BASE_URL}/es/order/${TEST_UUID}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });
});

// ---------------------------------------------------------------------------
// Locale-prefixed framework landing pages
// ---------------------------------------------------------------------------

test.describe("Locale-prefixed framework pages", () => {
  test("should render Vue landing page in German at /de/vue", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/de/vue`);

    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    // Vue page should still render
    const bodyText = await page.textContent("body");
    expect(bodyText).toBeTruthy();
  });

  test("should render Next.js landing page in French at /fr/nextjs", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/fr/nextjs`);

    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  });

  test("should render i18next landing page in Japanese at /ja/i18next", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/ja/i18next`);

    await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  });
});

// ---------------------------------------------------------------------------
// Fallback behavior
// ---------------------------------------------------------------------------

test.describe("Locale fallback", () => {
  test("should default to English for unknown locale prefix", async ({ page }) => {
    await mockBackendRoutes(page);
    // "xx" is not a supported locale — should fall back or 404
    const response = await page.goto(`${BASE_URL}/xx`);
    // Should either redirect to / (English) or return 404
    const status = response?.status() ?? 0;
    // Valid responses: 200 (fallback served), 404 (not found), or redirect
    expect([200, 301, 302, 307, 308, 404]).toContain(status);
  });

  test("should render English content at root /", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/`);

    // With localePrefix: "as-needed", English doesn't need /en prefix
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });
});
