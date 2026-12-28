import path from "path";

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["test/**/*.test.{ts,tsx}"],
    exclude: ["node_modules", ".next", "tmp/**", "e2e/**"],
    env: {
      STRIPE_SECRET_KEY: "sk_test_mock_key",
      BASE_URL: "http://localhost:3001",
    },
    coverage: {
      reporter: ["text", "json", "html"],
      exclude: [
        "node_modules/",
        ".next/",
        "tmp/",
        "test/**",
        "**/*.test.{ts,tsx}",
        "**/*.config.*",
        "**/setup.ts",
        "**/seed.ts",
      ],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
});
