import { expect, test } from "@playwright/test";

for (const theme of ["light", "dark"] as const) {
  test(`${theme} theme renders controls and graphics`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/en/docs/components/button");
    await page.getByRole("combobox", { name: "Color theme" }).selectOption(theme);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(page.locator("main .obs-stage").first()).toHaveScreenshot(`button-${theme}.png`);
    await page.goto("/en/docs/components/graphics/spectrogram");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(page.locator("svg image").first()).toHaveAttribute("href", /^data:image/);
    await expect(page.locator("main .obs-stage").first()).toHaveScreenshot(`spectrogram-${theme}.png`);
    await page.goto("/en/docs/components/graphics/point-cloud");
    await expect(page.locator("main canvas").first()).toBeVisible();
    await expect(page.locator("main .obs-stage").first()).toHaveScreenshot(`point-cloud-${theme}.png`);
    await page.reload();
    await expect(page.getByRole("combobox", { name: "Color theme" })).toHaveValue(theme);
    expect(errors).toEqual([]);
  });
}

test("system preference follows changes until explicitly overridden", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/en/docs");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("combobox", { name: "Color theme" }).selectOption("dark");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("sidebar survives component navigation and keeps its scroll position", async ({ page }) => {
  await page.goto("/en/docs/components/button");
  const nav = page.getByRole("navigation", { name: "Documentation", exact: true });
  const link = nav.getByRole("link", { name: "Spectrogram", exact: true });
  await link.scrollIntoViewIfNeeded();
  const before = await nav.evaluate((el) => {
    el.dataset.navigationMarker = "preserved";
    return el.parentElement!.scrollTop;
  });
  expect(before).toBeGreaterThan(0);
  await link.click();
  await expect(page).toHaveURL(/\/graphics\/spectrogram$/);
  await expect(nav).toHaveAttribute("data-navigation-marker", "preserved");
  expect(await nav.evaluate((el) => el.parentElement!.scrollTop)).toBeCloseTo(before, 0);
  await expect(page.getByRole("heading", { name: "Spectrogram", exact: true })).toBeVisible();
});

test("canvas raster updates when theme changes in place", async ({ page }) => {
  await page.goto("/en/docs/components/graphics/spectrogram");
  await page.getByRole("combobox", { name: "Color theme" }).selectOption("light");
  const raster = page.locator("svg image").first();
  await expect(raster).toHaveAttribute("href", /^data:image/);
  const before = await raster.getAttribute("href");
  await page.getByRole("combobox", { name: "Color theme" }).selectOption("dark");
  await expect.poll(() => raster.getAttribute("href")).not.toBe(before);
});
