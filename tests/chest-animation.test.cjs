// Run against npm run local. No real account or reward data is used.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const baseURL = process.env.PAESSED_LOCAL_URL || "http://127.0.0.1:3210";
const executablePath = process.env.PAESSED_CHROMIUM_PATH || undefined;

for (const reducedMotion of ["no-preference", "reduce"]) {
  test(`chests preserve reward eligibility and XP with motion=${reducedMotion}`, {timeout:120000}, async t => {
    const browser = await chromium.launch({executablePath});
    t.after(() => browser.close());
    const page = await browser.newPage({baseURL, reducedMotion, viewport:{width:1280,height:900}});
    page.setDefaultTimeout(20000);
    const button = name => page.getByRole("button", {name,exact:true});
    const rewardStorage = () => page.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith("paessed-pack:")).map(key => [key,localStorage.getItem(key)]));
    const animation = locator => locator.evaluate(el => getComputedStyle(el).animationName);
    await page.goto("/");
    await page.locator(".walk input").check();
    await page.locator(".walk").getByText("Omitir").click();
    await button("Modo demo").click();
    await button("Ver mi ruta").click();
    const milestone = page.locator(".end-chest");
    const locked = milestone.locator('[data-chest-state="locked"]');
    await locked.waitFor();
    assert.equal(await milestone.getAttribute("aria-disabled"), "true");
    const before = await rewardStorage();
    // aria-disabled prevents Playwright's regular click; real pointer and keyboard attempts still animate.
    await milestone.click({force:true});
    await locked.locator(".ch-rig").waitFor();
    assert.ok(await locked.evaluate(el => el.classList.contains("chest--try")));
    assert.equal(await animation(locked.locator(".ch-lock")), reducedMotion === "reduce" ? "ch-lock-blink" : "ch-denied-lock");
    assert.equal(await animation(locked.locator(".ch-rig")), reducedMotion === "reduce" ? "none" : "ch-denied");
    assert.equal(await page.locator("dialog[open]").count(), 0);
    assert.deepEqual(await rewardStorage(), before);
    await milestone.focus();
    await milestone.press("Enter");
    assert.equal(await page.locator("dialog[open]").count(), 0);

    const pending = button("Abrir cofre del tramo 1");
    const ready = pending.locator('[data-chest-state="ready"]');
    await ready.waitFor();
    assert.equal(await animation(ready.locator(".ch-rig")), reducedMotion === "reduce" ? "none" : "ch-hop");
    assert.deepEqual(await locked.locator(".ch-lock rect").last().evaluate(el => [el.getAttribute("width"),el.getAttribute("height")]),
      await ready.locator(".ch-lock rect").last().evaluate(el => [el.getAttribute("width"),el.getAttribute("height")]));
    await pending.click();
    const intro = page.locator(".chest-intro [data-chest-state=opening]");
    await intro.waitFor({state:"attached"});
    if (reducedMotion === "no-preference") {
      assert.equal(await animation(intro.locator(".ch-lid")), "ch-open-lid");
      assert.equal(await intro.locator(".ch-lid").evaluate(el => getComputedStyle(el).animationDuration), "2.4s");
    } else {
      assert.equal(await page.locator(".chest-intro").isVisible(), false);
    }
    assert.deepEqual(await rewardStorage(), before);
    // Existing 3D envelope flow still determines and stores the real reward.
    const choose = button("Elegir sobre 1");
    const fallback = button("Abrir sobre");
    await choose.or(fallback).first().waitFor();
    if (await fallback.isVisible()) await fallback.click();
    else {
      await choose.click();
      await button("Abrir sin deslizar").click();
    }
    const result = page.locator(".xp-result strong");
    await result.waitFor();
    const amount = await result.innerText();
    assert.match(amount, /^\+(10|20|30) XP$/);
    const stored = await rewardStorage();
    assert.equal(stored.length,before.length+1);
    assert.ok(stored.some(([,value]) => value === String(parseInt(amount.slice(1)))));
    await button("Continuar").click();
    await page.reload();
    await page.locator(".leg-nav button").first().click();
    await milestone.locator('[data-chest-state="open"]').waitFor();
    await milestone.click();
    assert.equal(await result.innerText(),amount);
    assert.deepEqual(await rewardStorage(),stored);
  });
}
