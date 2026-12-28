import { expect, test } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3001";
const TEST_UUID = "val-test-0000-0000-000000000001";

/**
 * Mocks the backend with a configurable upload response.
 * By default returns a successful upload — override `upload` to simulate
 * server-side validation failures.
 */
async function mockBackendRoutes(
  page: import("@playwright/test").Page,
  overrides: {
    upload?: { status: number; body: object };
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

      await route.fulfill({ status: 200, body: "{}" });
    } catch {
      await route.abort();
    }
  });
}

// ---------------------------------------------------------------------------
// Client-side file validation (runs before the API call)
// ---------------------------------------------------------------------------

test.describe("Client-side file validation", () => {
  test("should reject a non-JSON/YAML file extension", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");

    await fileInput.setInputFiles({
      name: "document.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("This is plain text, not JSON"),
    });

    // Client-side validation should show an error about invalid format
    await expect(page.getByText(/invalid|\.json|not supported|format/i).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("should reject an HTML file", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");

    await fileInput.setInputFiles({
      name: "page.html",
      mimeType: "text/html",
      buffer: Buffer.from("<html><body>Not JSON</body></html>"),
    });

    await expect(page.getByText(/invalid|\.json|not supported|format/i).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("should reject an XML file", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");

    await fileInput.setInputFiles({
      name: "data.xml",
      mimeType: "application/xml",
      buffer: Buffer.from('<?xml version="1.0"?><root/>'),
    });

    await expect(page.getByText(/invalid|\.json|not supported|format/i).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("should reject a CSV file", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");

    await fileInput.setInputFiles({
      name: "translations.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("key,value\nhello,world"),
    });

    await expect(page.getByText(/invalid|\.json|not supported|format/i).first()).toBeVisible({
      timeout: 10000,
    });
  });
});

// ---------------------------------------------------------------------------
// Invalid JSON content
// ---------------------------------------------------------------------------

test.describe("Invalid JSON content", () => {
  test("should reject a JSON file with invalid syntax", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");

    await fileInput.setInputFiles({
      name: "broken.json",
      mimeType: "application/json",
      buffer: Buffer.from('{ "key": "missing closing brace"'),
    });

    // Should show JSON parse error
    await expect(page.getByText(/invalid|json|format|parse|error/i).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("should reject an empty JSON file", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");

    await fileInput.setInputFiles({
      name: "empty.json",
      mimeType: "application/json",
      buffer: Buffer.from(""),
    });

    await expect(page.getByText(/invalid|empty|json|format|error/i).first()).toBeVisible({
      timeout: 10000,
    });
  });
});

// ---------------------------------------------------------------------------
// Server-side upload validation errors
// ---------------------------------------------------------------------------

test.describe("Server-side upload validation", () => {
  test("should show error when server returns FILE_UPLOAD_FAILED", async ({ page }) => {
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

    await expect(page.getByText(/failed|error|upload|try again/i).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("should show error when server returns invalid token count", async ({ page }) => {
    await mockBackendRoutes(page, {
      upload: {
        status: 200,
        body: {
          success: false,
          isValid: false,
          errors: ["File contains no translatable content"],
        },
      },
    });

    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");

    await fileInput.setInputFiles({
      name: "empty-keys.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({})),
    });

    // The server's validation message is shown and the upload does not succeed.
    // ("Tokens detected" is a static Price Summary label, so it can't signal success.)
    await expect(page.getByText(/no translatable content/i).first()).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByText("empty-keys.json")).toHaveCount(0);
  });
});

// ---------------------------------------------------------------------------
// Valid file acceptance
// ---------------------------------------------------------------------------

test.describe("Valid file acceptance", () => {
  test("should accept a well-formed JSON file", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/checkout/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");

    await fileInput.setInputFiles({
      name: "messages.json",
      mimeType: "application/json",
      buffer: Buffer.from(
        JSON.stringify({
          greeting: "Hello",
          farewell: "Goodbye",
          welcome: "Welcome to our app",
        }),
      ),
    });

    await expect(page.getByText(/tokens? detected/i)).toBeVisible({ timeout: 10000 });
  });

  test("should accept a YAML file on Vue checkout", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/checkout/vue/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");

    await fileInput.setInputFiles({
      name: "locale.yaml",
      mimeType: "application/x-yaml",
      buffer: Buffer.from("greeting: Hello\nfarewell: Goodbye\n"),
    });

    await expect(page.getByText(/tokens? detected/i)).toBeVisible({ timeout: 10000 });
  });

  test("should accept a YML file on Vue checkout", async ({ page }) => {
    await mockBackendRoutes(page);
    await page.goto(`${BASE_URL}/checkout/vue/${TEST_UUID}`);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 10000 });
    // The SSR input is attached before React hydrates; a file set earlier is lost.
    await page.waitForLoadState("networkidle");

    await fileInput.setInputFiles({
      name: "locale.yml",
      mimeType: "application/x-yaml",
      buffer: Buffer.from("key: value\n"),
    });

    await expect(page.getByText(/tokens? detected/i)).toBeVisible({ timeout: 10000 });
  });
});
