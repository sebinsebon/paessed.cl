const { test, expect } = require("@playwright/test");
const { enableLocalApp } = require("./local-app-fixture.cjs");
const sizes = [320, 375, 390, 430, 768, 1024, 1440];
async function checkWidth(page) {
  const width = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(width.scroll).toBeLessThanOrEqual(width.viewport + 1);
}
for (const width of sizes) {
  test("responsive navigation, landing and streak at " + width + "px", async ({page,baseURL}) => {
    await page.setViewportSize({width,height:850});
    await enableLocalApp(page, baseURL);
    await page.addInitScript(() => { localStorage.setItem("paessed-dashboard-tour-seen","1"); localStorage.setItem("paessed-theme","dark"); });
    await page.goto("/");
    await expect(page.locator("body")).toBeVisible();
    await checkWidth(page);
    for (const route of ["inicio","aprender","ensayos","playground","perfil"]) {
      await page.goto("/app/"+route);
      await expect(page).toHaveURL(new RegExp("/app/"+route+"$"));
      await expect(page.locator("main").first()).toBeVisible();
      await checkWidth(page);
      if(width < 1024) await expect(page.locator(".paessed-mobile-nav")).toBeVisible();
      if(route==="perfil") {
        const flame=page.locator('[data-streak-placement="banner"]');
        await expect(flame).toBeVisible();
        const bounds=await flame.boundingBox();
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x+bounds.width).toBeLessThanOrEqual(width+1);
      }
    }
    await page.goto("/streak-preview.html");
    await checkWidth(page);
    await page.locator("#days").selectOption("100");
    await page.locator("#today").selectOption("3");
    await expect(page.locator("#sideSlot .streakVisual")).toHaveAttribute("data-century","true");
    await page.locator("#handoff").click();
    await expect(page.locator("#bannerSlot")).toBeVisible();
    await checkWidth(page);
    await page.locator("#theme").click();
    await checkWidth(page);
  });
}
