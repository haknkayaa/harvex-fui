import { expect, test } from "@playwright/test";

for (const theme of ["light", "dark"] as const) {
  test(`homepage device and everyday controls — ${theme}`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("harvex-color-theme-v1", value), theme);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('[data-device-preview="ops-center"]').first()).toBeVisible();
    await expect(page).toHaveScreenshot(`home-${theme}.png`);
    await page.locator("#everyday").scrollIntoViewIfNeeded();
    await expect(page.locator("#everyday")).toHaveScreenshot(`everyday-${theme}.png`);
  });
}

test("common controls complete loading, validation and notification flows", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#everyday");
  await section.getByRole("button", { name: "YAYINLA", exact: true }).click();
  await expect(section.getByRole("button", { name: "YAYINLANIYOR", exact: true })).toBeDisabled();
  await expect(section.getByRole("button", { name: "YAYINLANDI", exact: true })).toBeVisible();
  await section.getByRole("button", { name: "DAVET ET", exact: true }).click();
  await expect(section.getByText("Geçerli bir e-posta adresi girin.")).toBeVisible();
  await section.getByRole("textbox", { name: "TAKIM ARKADAŞI DAVET ET" }).fill("ada@example.com");
  await section.getByRole("button", { name: "DAVET ET", exact: true }).click();
  await expect(section.getByText("Davet hazırlandı. Bu bir etkileşim demosudur.")).toBeVisible();
  await section.getByRole("button", { name: "HATA", exact: true }).click();
  await expect(section.getByRole("status")).toContainText("Bağlantı kurulamadı");
  await section.getByRole("tab", { name: /GENEL/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(section.getByRole("tab", { name: /AKIŞ/ })).toBeFocused();
  await expect(section.getByText("09:42 · Tasarım sistemi güncellendi.")).toBeVisible();
});

test("device gallery switches examples and every screenshot loads", async ({ page }) => {
  await page.goto("/");
  await page.locator("#examples").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /Teknik ekranlar/ }).click();
  const gallery = page.locator("#examples");
  await expect(gallery.locator("[data-device-preview]")).toHaveCount(5);
  for (const image of await gallery.locator("img.device-light").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await gallery.getByRole("link").filter({ hasText: "Bilimsel Analiz" }).click();
  await expect(page).toHaveURL(/\/tr\/examples\/scientific-analysis$/);
});

test("redesigned workspace supports creation, search and filtering", async ({ page }) => {
  await page.goto("/tr/examples/ops-center");
  const dashboard = page.locator('[data-product-dashboard="ops"]');
  await dashboard.getByRole("button", { name: "YENİ PROJE" }).click();
  await dashboard.getByRole("textbox", { name: "KAYIT ADI" }).fill("New test project");
  await dashboard.getByRole("button", { name: "OLUŞTUR", exact: true }).click();
  await expect(dashboard.getByRole("cell", { name: /New test project/ })).toBeVisible();
  await dashboard.getByRole("textbox", { name: "Listede ara" }).fill("New test");
  await expect(dashboard.getByRole("table", { name: "Son projeler" }).locator("tbody tr")).toHaveCount(1);
  await dashboard.getByRole("tab", { name: /AKTİF/ }).click();
  await expect(dashboard.getByText("Eşleşen sonuç yok.")).toBeVisible();
});

test("mobile homepage stays inside the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page).toHaveScreenshot("home-mobile.png");
});
