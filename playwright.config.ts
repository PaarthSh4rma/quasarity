import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:4177", trace: "retain-on-failure" },
  projects: [
    {
      name: "desktop-chromium",
      testIgnore: /voyager.cross.spec.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chromium",
      testIgnore: /voyager.cross.spec.ts/,
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "small-mobile",
      testIgnore: /voyager.cross.spec.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 320, height: 720 },
      },
    },
    ...(process.env.QUASARITY_CROSS_BROWSERS === "1"
      ? [
          {
            name: "desktop-firefox",
            testMatch: /(?:voyager.cross|horizon).spec.ts/,
            use: { ...devices["Desktop Firefox"] },
          },
          {
            name: "mobile-webkit",
            testMatch: /(?:voyager.cross|horizon).spec.ts/,
            use: { ...devices["iPhone 13"] },
          },
        ]
      : []),
  ],
  webServer: {
    command: "npm run preview",
    url: "http://127.0.0.1:4177",
    reuseExistingServer: false,
    timeout: 30000,
  },
});
