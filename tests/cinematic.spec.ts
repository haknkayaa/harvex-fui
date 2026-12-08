import { expect, test } from "@playwright/test";

test("live hero switches geometry and pauses", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  await page.goto("/");
  const hero = page.locator("[data-graphics-hero]");
  await expect(hero).toBeVisible();
  await hero.getByRole("button", { name: "helix" }).click();
  await expect(hero.getByText("HELIX / MORPH")).toBeVisible();
  await hero.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(hero.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  await expect(hero.locator("canvas")).toBeVisible();
  await ctx.close();
});

test("observatory selects a station and changes gain", async ({ page }) => {
  await page.goto("/en/examples/orbital-observatory");
  const stage = page.locator('[data-showcase="orbital-observatory"]');
  await stage.getByRole("button", { name: /LONDON/ }).click();
  await expect(stage.getByRole("button", { name: /LONDON/ })).toHaveAttribute("aria-pressed", "true");
  const gain = stage.getByRole("slider", { name: "Receiver gain" });
  await gain.fill("90");
  await expect(gain).toHaveValue("90");
  await expect(stage.getByText("90%", {exact:true})).toBeVisible();
});

test("sensor station blends selected shape and supports manual gain", async ({ page }) => {
  await page.goto("/en/examples/sensor-fusion");
  const stage = page.locator('[data-showcase="sensor-fusion"]');
  await stage.getByRole("button", { name: "knot", exact: true }).click();
  await expect(stage.getByText("KNOT / MORPH")).toBeVisible();
  await stage.getByRole("checkbox", {name:"Manual blend"}).check();
  const blend = stage.getByRole("slider", {name:"Morph blend"});
  await blend.fill("85");
  await expect(stage.getByText("BLEND 85%")).toBeVisible();
  await expect(stage.locator("canvas")).toBeVisible();
});

test("icon explorer filters and reduced motion suppresses animation", async ({ page }) => {
  await page.goto("/en/icons");
  await page.getByRole("textbox", { name: "Search" }).fill("RadarIcon");
  await expect(page.getByRole("button", { name: /RadarIcon/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /AntennaIcon/ })).toHaveCount(0);
  await expect(page.locator("svg animateTransform")).toHaveCount(0);
  await page.getByRole("combobox", { name: "State" }).selectOption("offline");
  await expect(page.getByRole("button", { name: /RadarIcon/ })).toBeVisible();
});
