import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL: "http://127.0.0.1:3105", browserName: "chromium" },
  webServer: { command: "pnpm dev --hostname 127.0.0.1 --port 3105", url: "http://127.0.0.1:3105", reuseExistingServer: false, env: { APP_ENV: "test" }, timeout: 120_000 },
});
