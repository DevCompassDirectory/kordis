import { defineConfig, devices } from "@playwright/test";

// The main flow as a test in the browser (step 2.19, ARCHITECTUUR 3.81). It runs the app on the laptop
// against the real project, with test accounts on the test domain. Not in npm run check and not on
// GitHub: it needs the secret key of Supabase from .env.local. Start it with npm run e2e.
export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 5 * 60_000,
  expect: { timeout: 20_000 },
  reporter: [["list"]],
  outputDir: "e2e/.results",
  use: {
    baseURL: "http://localhost:5173",
    locale: "nl-NL",
    timezoneId: "Europe/Amsterdam",
    // One step that waits longer than this has gone wrong: say so soon, not at the end of the five minutes.
    actionTimeout: 30_000,
    navigationTimeout: 30_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev -- --port 5173 --strictPort",
    url: "http://localhost:5173",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
