import { defineConfig } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3123);

/**
 * Visual regression + interaction tests. Runs against the installed Chrome
 * (no browser download). Motion is disabled via reduced-motion emulation so
 * every graphic renders its complete static frame deterministically.
 */
export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.015, animations: "disabled" } },
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...(process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : { channel: "chrome" }),
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
    deviceScaleFactor: 1,
  },
  webServer: {
    command: `npx next dev --turbopack -H 127.0.0.1 -p ${PORT}`,
    url: `http://localhost:${PORT}/en/atlas`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
