import { expect, test, type Page } from "@playwright/test";

/** Collects console errors (hydration mismatches surface here). */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  // Fonts + canvas first frames.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
}

const SHOWCASES = ["engineering-console", "scientific-analysis", "network-operations", "embedded-diagnostics", "spatial-exploration"];

test.describe("visual regression", () => {
  test("atlas contact sheet — radial", async ({ page }) => {
    await page.goto("/en/atlas");
    await settle(page);
    await expect(page.locator("#radial")).toHaveScreenshot("atlas-radial.png");
  });

  test("atlas contact sheet — composites", async ({ page }) => {
    await page.goto("/en/atlas");
    await settle(page);
    await expect(page.locator("#composites")).toHaveScreenshot("atlas-composites.png");
  });

  for (const slug of SHOWCASES) {
    test(`showcase ${slug}`, async ({ page }) => {
      const res = await page.goto(`/en/examples/${slug}`);
      expect(res?.status()).toBe(200);
      await settle(page);
      await expect(page.locator(".obs-stage").first()).toHaveScreenshot(`showcase-${slug}.png`);
    });
  }
});

test.describe("behaviour", () => {
  test("pages hydrate without console errors", async ({ page }) => {
    const errors = watchErrors(page);
    for (const url of ["/", "/en/atlas", "/tr/atlas/diagnostic-rings", "/en/examples/engineering-console", "/en/atlas/geographic-globe", "/en/atlas/flat-world-map", "/en/atlas/elevation-contour"]) {
      await page.goto(url);
      await settle(page);
    }
    expect(errors).toEqual([]);
  });

  test("reduced motion leaves no running graphic animations", async ({ page }) => {
    await page.goto("/en/atlas/system-health");
    await settle(page);
    const running = await page.evaluate(
      () => document.getAnimations().filter((a) => (a.effect as KeyframeEffect | null)?.target instanceof SVGElement && a.playState === "running").length
    );
    expect(running).toBe(0);
  });

  test("motion runs when allowed and stops with the FX toggle", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "no-preference" });
    const page = await ctx.newPage();
    await page.goto("/en/atlas/polar-distribution-map");
    await settle(page);
    const count = () =>
      page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect | null)?.target instanceof SVGElement && a.playState === "running").length);
    expect(await count()).toBeGreaterThan(0);
    await page.evaluate(() => (document.documentElement.dataset.obsMotion = "off"));
    await page.waitForTimeout(300);
    expect(await count()).toBe(0);
    await ctx.close();
  });

  test("atlas parameter control updates the graphic", async ({ page }) => {
    await page.goto("/en/atlas/system-health");
    await settle(page);
    const stage = page.locator("svg[aria-label]").first();
    const before = await stage.innerHTML();
    const slider = page.locator('input[type="range"]').last();
    await slider.fill("12");
    await page.waitForTimeout(200);
    expect(await stage.innerHTML()).not.toEqual(before);
    await expect(page.getByText("12.0").first()).toBeVisible();
  });

  test("monochrome toggle neutralises the accent", async ({ page }) => {
    await page.goto("/en/atlas/diagnostic-rings");
    await settle(page);
    await page.getByRole("button", { name: "Mono", exact: true }).click();
    const [accent, ink] = await page.locator("svg.hx-graphic").first().evaluate((el) => {
      const cs = getComputedStyle(el);
      return [cs.getPropertyValue("--hx-accent").trim(), cs.getPropertyValue("--hx-ink").trim() || "#e6e9ee"];
    });
    // Monochrome rebinds the accent to the ink colour (falls back to #E6E9EE).
    expect(accent.toLowerCase()).toBe(ink.toLowerCase());
  });
});
