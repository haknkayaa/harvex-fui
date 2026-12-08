import { expect, test } from "@playwright/test";

test("home graphics lead to component docs and installation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link").filter({ hasText: "WireframeGlobe" }).click();
  await expect(page).toHaveURL(/\/tr\/docs\/components\/graphics\/wireframe-globe$/);
  await expect(page.getByRole("heading", { name: "WireframeGlobe", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Kurulum", exact: true })).toBeVisible();
  await expect(page.locator("svg.hx-graphic").first()).toBeVisible();
});

test("component index and docs search include graphics alongside interface components", async ({ page }) => {
  await page.goto("/en/docs/components");
  await expect(page.getByRole("heading", { name: "Components", exact: true })).toBeVisible();
  const main = page.locator("main");
  await expect(main.getByRole("link").filter({ hasText: "TacticalButton" }).first()).toBeVisible();
  await expect(main.getByRole("link").filter({ hasText: "Spectrogram" }).first()).toHaveAttribute("href", "/en/docs/components/graphics/spectrogram");
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByPlaceholder(/Search/).fill("Spectrogram");
  await page.getByRole("button", { name: /^Spectrogram / }).click();
  await expect(page).toHaveURL(/\/en\/docs\/components\/graphics\/spectrogram$/);
  await expect(page.getByRole("heading", { name: "Spectrogram", exact: true })).toBeVisible();
});
