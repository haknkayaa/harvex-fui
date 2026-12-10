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

test("icon type, category and search combine and reset", async ({ page }) => {
  await page.goto("/en/icons");
  const catalog = page.locator("[data-icon-catalog]");
  const cards = catalog.locator("[data-icon-key]");
  const total = await cards.count();
  expect(total).toBeGreaterThan(70);
  await catalog.getByRole("button", { name: /^Sensors/ }).click();
  await expect(catalog.locator('[data-icon-category="sensor"]')).toHaveCount(11);
  await expect(cards).toHaveCount(11);
  await catalog.getByRole("button", { name: /^Animated/ }).click();
  await expect(cards).toHaveCount(3);
  await catalog.getByRole("textbox", { name: "Search" }).fill("radar");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAttribute("data-icon-key", "RadarIcon");
  await catalog.getByRole("textbox", { name: "Search" }).fill("nonexistent-icon");
  await expect(catalog.getByText("No matching icons")).toBeVisible();
  await catalog.getByRole("button", { name: "Show all icons" }).click();
  await expect(cards).toHaveCount(total);
});

test("mobile icon catalog supports category filters and Turkish queries", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr/icons");
  const catalog = page.locator("[data-icon-catalog]");
  await catalog.getByRole("combobox", { name: "Kategori" }).selectOption("sensor");
  await catalog.getByRole("textbox", { name: "Ara" }).fill("sensorler");
  await expect(catalog.locator("[data-icon-key]")).toHaveCount(11);
  await expect(page.getByRole("navigation", { name: "Mobil gezinme" }).getByRole("link", { name: "İkonlar" })).toHaveAttribute("aria-current", "page");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("cinematic surfaces follow the accent and retain static geometry when paused", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, reducedMotion: "no-preference", colorScheme: "dark" });
  try {
    const page = await ctx.newPage();
    await page.goto("/");
    const hero = page.locator("[data-graphics-hero]");
    await expect(hero.locator(".obs-fui-instrument")).toBeVisible();
    const node = hero.locator(".obs-fui-particle").first();
    await expect(node).toHaveCSS("animation-name", "obs-fui-particle-travel");
    await hero.getByRole("button", { name: "Pause", exact: true }).click();
    await expect(node).toHaveCSS("animation-play-state", "paused");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(node).toHaveCSS("animation-name", "none");
    await page.goto("/en/docs/components/button");
    const button = page.locator('main [data-fui-button="primary"]').first();
    await expect(button).toBeVisible();
    const color = await button.evaluate(el => getComputedStyle(el).backgroundColor);
    await page.locator("html").evaluate(el => {
      el.style.setProperty("--obs-accent", "#C2954E");
      el.style.setProperty("--obs-accent-rgb", "194 149 78");
    });
    await expect.poll(() => button.evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe(color);
  } finally { await ctx.close(); }
});
