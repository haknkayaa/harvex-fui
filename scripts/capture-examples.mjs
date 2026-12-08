import { chromium } from "@playwright/test";
import fs from "node:fs/promises";

const base = process.env.PREVIEW_BASE_URL ?? "http://localhost:3141";
const slugs = process.env.PREVIEW_SLUGS?.split(",") ?? ["orbital-observatory", "sensor-fusion", "ops-center", "threat-intel", "fleet-telemetry", "scientific-analysis", "network-operations", "embedded-diagnostics", "engineering-console", "spatial-exploration"];
await fs.mkdir("public/previews", { recursive: true });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
try {
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce", deviceScaleFactor: 1 });
    await context.addInitScript((value) => localStorage.setItem("harvex-color-theme-v1", value), theme);
    const page = await context.newPage();
    for (const slug of slugs) {
      const response = await page.goto(`${base}/tr/examples/${slug}`);
      if (!response?.ok()) throw new Error(`${slug}: ${response?.status()}`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState("networkidle");
      await page.addStyleTag({ content: "header.sticky{visibility:hidden!important} .obs-stage{scroll-margin:0!important}" });
      const stage = page.locator(".obs-stage").first();
      await stage.evaluate((el) => { el.style.padding = "0"; el.style.borderRadius = "0"; });
      await stage.screenshot({ path: `public/previews/${slug}-${theme}.png`, animations: "disabled" });
      console.log(`${slug} / ${theme}`);
    }
    await context.close();
  }
} finally { await browser.close(); }
