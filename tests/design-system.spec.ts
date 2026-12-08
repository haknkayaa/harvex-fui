import { expect, test } from "@playwright/test";
import { THEME_PRESETS, serializeThemeConfig } from "../src/lib/theme-config";

test("configurator applies theme files and preserves valid preview on error", async ({page})=>{
  await page.goto("/en/configurator");
  await page.getByRole("button",{name:"amber",exact:true}).click();
  const preview=page.locator("[data-harvex-theme]");
  await expect(preview).toHaveCSS("--obs-accent",THEME_PRESETS.amber.accent);
  const editor=page.getByRole("textbox",{name:"Theme configuration"});
  await editor.fill("invalid");
  await page.getByRole("button",{name:"Apply configuration"}).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(preview).toHaveCSS("--obs-accent",THEME_PRESETS.amber.accent);
  await editor.fill(serializeThemeConfig(THEME_PRESETS.paper,"json"));
  await page.getByRole("button",{name:"Apply configuration"}).click();
  await expect(preview).toHaveAttribute("data-harvex-theme","light");
  await page.getByRole("combobox",{name:"Format",exact:true}).selectOption("yaml");
  await expect(editor).toHaveValue(serializeThemeConfig(THEME_PRESETS.paper,"yaml"));
  await expect(preview.locator('[data-showcase="orbital-observatory"]')).toBeVisible();
  await preview.getByRole("button",{name:/LONDON/}).click();
  await expect(preview.getByRole("button",{name:/LONDON/})).toHaveAttribute("aria-pressed","true");
  await page.getByRole("combobox",{name:"Select example"}).selectOption("sensor-fusion");
  await expect(preview.locator('[data-showcase="sensor-fusion"]')).toBeVisible();
  await page.getByRole("checkbox",{name:"Motion",exact:true}).uncheck();
  await expect(preview).toHaveAttribute("data-harvex-motion","off");
  await expect(preview.locator("svg animateTransform")).toHaveCount(0);
});

test("unified catalog finds navigation from conventional terminology",async({page})=>{
  await page.goto("/en/docs/components");
  await page.getByRole("textbox",{name:"Search components"}).fill("navbar");
  await expect(page.getByRole("link",{name:/TacticalNavigation/})).toBeVisible();
  await expect(page.getByRole("link",{name:/TacticalLineChart/})).toHaveCount(0);
});
