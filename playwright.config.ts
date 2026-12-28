import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "list",
  use: {
    baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3001",
    trace: "on-first-retry",
    headless: true,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], headless: true } }],
  webServer: process.env.CI
    ? {
        command: "npm run start:e2e",
        url: "http://localhost:3001",
        reuseExistingServer: false,
        env: { ...process.env, E2E_TEST: "true" },
      }
    : {
        command: "npm run dev:e2e",
        url: "http://localhost:3001",
        reuseExistingServer: true,
        env: { ...process.env, E2E_TEST: "true" },
      },
});
