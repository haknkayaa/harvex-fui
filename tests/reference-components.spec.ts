import { expect, test } from "@playwright/test";
import { referenceVariants } from "../src/lib/reference-variants";

const additions = ["checkbox", "dropdown-menu", "popover", "menu", "search", "date-reel", "sweep"];

for (const theme of ["light", "dark"] as const) {
  test(`reference counterparts render in ${theme}`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("harvex-color-theme-v1", value), theme);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const slug of additions) {
      expect((await page.goto(`/en/docs/components/${slug}`))?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("[data-component-variant]")).toHaveCount(3);
      await expect(page.locator("main .obs-stage").first()).toHaveScreenshot(`${slug}-${theme}.png`);
    }
    expect(errors).toEqual([]);
  });
}

test("all 21 reference components have independently rendered variations and install packages", async ({ page, request }) => {
  for (const [slug, variants] of Object.entries(referenceVariants)) {
    await page.goto(`/en/docs/components/${slug}`);
    await expect(page.locator("[data-component-variant]")).toHaveCount(variants.length);
    for (const variant of variants) await expect(page.locator(`[data-component-variant="${variant}"]`)).toBeAttached();
    const item = await request.get(`/r/${slug}.json`);
    expect(item.ok(), slug).toBe(true);
    expect((await item.json()).files.length).toBeGreaterThan(0);
  }
});

test("checkbox supports pointer, keyboard, disabled state and form semantics", async ({ page }) => {
  await page.goto("/en/docs/components/checkbox");
  const stage = page.locator("main .obs-stage").first();
  const checkbox = stage.getByRole("checkbox", { name: /Remember this device/ });
  await expect(checkbox).toBeChecked();
  await stage.getByText("Remember this device", { exact: true }).click();
  await expect(checkbox).not.toBeChecked();
  await checkbox.focus();
  await page.keyboard.press("Space");
  await expect(checkbox).toBeChecked();
  await expect(checkbox).toHaveAttribute("name", "remember");
  await expect(stage.getByRole("checkbox", { name: "Read-only option" })).toBeDisabled();
});

test("action menu handles keyboard selection, Escape and focus restoration", async ({ page }) => {
  await page.goto("/en/docs/components/dropdown-menu");
  const trigger = page.locator("main .obs-stage").first().getByRole("button", { name: "File actions" });
  await trigger.click();
  await expect(page.getByRole("menuitem", { name: /Duplicate/ })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Export", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.locator("main .obs-stage").first().getByRole("status")).toHaveText("Export requested");
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("structured menu preserves checked choices and enters nested actions", async ({ page }) => {
  await page.goto("/en/docs/components/menu");
  const trigger = page.locator("main .obs-stage").first().getByRole("button", { name: "Workspace menu" });
  await trigger.click();
  const notifications = page.getByRole("menuitemcheckbox", { name: "Notifications" });
  await expect(notifications).toBeChecked();
  await notifications.click();
  await expect(notifications).not.toBeChecked();
  await page.getByRole("menuitem", { name: "Share", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "Copy link" })).toBeVisible();
  await page.getByRole("menuitem", { name: "Copy link" }).click();
  await expect(trigger).toBeFocused();
});

test("popover is unclipped and stays in the viewport on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/docs/components/popover");
  const trigger = page.locator("main .obs-stage").first().getByRole("button", { name: "Reminder settings" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Remind me" });
  await expect(dialog).toBeVisible();
  const rect = await dialog.boundingBox();
  expect(rect!.x).toBeGreaterThanOrEqual(0);
  expect(rect!.x + rect!.width).toBeLessThanOrEqual(390);
  await dialog.getByRole("textbox", { name: "NOTE" }).fill("Review preview");
  await dialog.getByRole("button", { name: "Save reminder" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("layered search filters, selects by keyboard and announces empty results", async ({ page }) => {
  await page.goto("/en/docs/components/search");
  const stage = page.locator("main .obs-stage").first();
  const input = stage.getByRole("combobox", { name: "Workspace search" });
  await input.fill("Project");
  await expect(stage.getByRole("option")).toHaveCount(2);
  await page.keyboard.press("Enter");
  await expect(stage.getByRole("status")).toHaveText("Selected: Project brief");
  await stage.getByRole("button", { name: "Clear search" }).click();
  await input.fill("does-not-exist");
  await expect(stage.getByRole("status").filter({ hasText: "No results found." })).toBeVisible();
});

test("date reel clamps month lengths, accepts typed years and submits an ISO value", async ({ page }) => {
  await page.goto("/en/docs/components/date-reel");
  const stage = page.locator("main .obs-stage").first();
  await stage.getByRole("spinbutton", { name: "Month", exact: true }).fill("2");
  await stage.getByRole("spinbutton", { name: "Day", exact: true }).focus();
  await stage.getByRole("spinbutton", { name: "Day", exact: true }).fill("31");
  await stage.getByRole("spinbutton", { name: "Year", exact: true }).focus();
  await expect(stage.getByRole("spinbutton", { name: "Day", exact: true })).toHaveValue("28");
  await stage.getByRole("spinbutton", { name: "Year", exact: true }).fill("2028");
  await stage.getByRole("spinbutton", { name: "Day", exact: true }).focus();
  await stage.getByRole("spinbutton", { name: "Day", exact: true }).fill("29");
  await stage.getByRole("spinbutton", { name: "Hour", exact: true }).focus();
  await expect(stage.locator('input[type="hidden"][name="sendAt"]')).toHaveValue("2028-02-29T09:00");
  const minute = stage.getByRole("spinbutton", { name: "Minute", exact: true });
  await minute.focus();
  await page.keyboard.press("ArrowUp");
  await expect(minute).toHaveValue("05");
});

test("reduced motion keeps local and page sweep changes functional", async ({ page }) => {
  await page.goto("/en/docs/components/sweep");
  const stage = page.locator("main .obs-stage").first();
  await stage.getByRole("button", { name: "Play scan" }).click();
  await expect(stage.getByText("Your project is live", { exact: true })).toBeVisible();
  await stage.getByRole("button", { name: "Page transition" }).click();
  await expect(stage.getByText("Ready to launch", { exact: true })).toBeVisible();
  expect(await page.locator(".obs-sweep-beam").count()).toBe(0);
});

test("select supports named keyboard selection and focus restoration", async ({ page }) => {
  await page.goto("/en/docs/components/select");
  const variant = page.locator('[data-component-variant="filled"]');
  const trigger = variant.getByRole("button", { name: "Delivery speed" });
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: /Standard/ })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(trigger).toContainText("Priority");
  await expect(trigger).toBeFocused();
});

test("dialog variants trap focus and restore the trigger", async ({ page }) => {
  await page.goto("/en/docs/components/dialog");
  const trigger = page.locator('[data-component-variant="sheet"]').getByRole("button", { name: "Open sheet dialog" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Publish project" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close dialog" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button", { name: "Publish", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("a late search response cannot overwrite a newer query", async ({ page }) => {
  await page.goto("/en/docs/components/search");
  const stage = page.locator("main .obs-stage").first();
  const input = stage.getByRole("combobox", { name: "Workspace search" });
  await input.fill("Create");
  await page.waitForTimeout(200);
  await input.fill("Ada");
  await expect(stage.getByRole("option", { name: /Ada Kaya/ })).toBeVisible();
  await expect(stage.getByRole("status").filter({ hasText: /^1 results$/ })).toBeVisible();
  await expect(stage.getByRole("option")).toHaveCount(1);
});
