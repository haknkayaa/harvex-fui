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
  await preview.locator('[data-harvex-navigation="vertical"]').getByRole("button",{name:/Signals/}).click();
  await expect(preview.getByRole("heading",{name:"Signal intelligence"})).toBeVisible();
});

test("unified catalog finds navigation from conventional terminology",async({page})=>{
  await page.goto("/en/docs/components");
  await page.getByRole("textbox",{name:"Search components"}).fill("navbar");
  await expect(page.getByRole("link",{name:/TacticalNavigation/})).toBeVisible();
  await expect(page.getByRole("link",{name:/TacticalLineChart/})).toHaveCount(0);
});
