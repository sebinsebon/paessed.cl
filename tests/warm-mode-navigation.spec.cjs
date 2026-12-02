const { test, expect } = require("@playwright/test");
const { enableLocalApp } = require("./local-app-fixture.cjs");
const { questions } = require("../lib/default-catalog.json");

const accountId = "11111111-1111-4111-8111-111111111111";
const emptySync = {
  revision: 0, generation: 0, catalogRevision: "gold-0.7-sync-1",
  acknowledgements: [], changes: [], conflicts: [], hasMore: false, cursor: 0,
};
const modes = [
  ["inicio", /¡Hola, Cuenta Uno/],
  ["aprender", /^Aprender$/],
  ["ensayos", /^Tus ensayos$/],
  ["playground", /^Playground$/],
  ["perfil", /^Cuenta Uno$/],
];

test("la llama viaja entre el sidebar y el banner en ambos sentidos", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await enableLocalApp(page, baseURL, { accountIds: [accountId] });
  await page.route("**/api/auth/session", route => route.fulfill({ json: {
    configured: true, user: { id: accountId, providers: ["email"] }, profile: { displayName: "Emilia Rojas" },
  } }));
  await page.route("**/api/sync?**", route => route.fulfill({ json: emptySync }));
  await page.goto("/app/ensayos");
  const sidebar = page.locator('[data-streak-placement="sidebar"]');
  const banner = page.locator('[data-streak-placement="banner"]');
  await expect(sidebar).toHaveAttribute("aria-label", "0 días de racha");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.evaluate(() => {
    window.streakFlights = [];
    new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof HTMLElement && node.hasAttribute("data-streak-travel")) {
            window.streakFlights.push(node.dataset.placement);
            if (node.dataset.placement === "banner") {
              window.streakPositions = [];
              const sample = () => {
                if (!node.isConnected) return;
                window.streakPositions.push(node.getBoundingClientRect().x);
                requestAnimationFrame(sample);
              };
              requestAnimationFrame(sample);
            }
          }
        }
      }
    }).observe(document.body, { childList: true });
  });
  await page.getByRole("link", { name: /Racha de estudio/ }).click();
  await expect(page).toHaveURL(/\/app\/perfil$/);
  await expect(sidebar).toHaveCount(0);
  await expect(banner).toHaveAttribute("aria-label", "0 días de racha");
  await expect.poll(() => page.evaluate(() => window.streakFlights)).toEqual(["banner"]);
  await expect.poll(() => page.evaluate(() => {
    const positions = window.streakPositions ?? [];
    return positions.length > 1 && positions.at(-1) - positions[0] > 100;
  })).toBe(true);
  await expect(page.locator("[data-streak-travel]")).toHaveCount(0);
  await page.locator('a.paessed-sidebar-nav-link[href="/app/ensayos"]').click();
  await expect(sidebar).toBeVisible();
  await expect(banner).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.streakFlights)).toEqual(["banner", "sidebar"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator('a.paessed-sidebar-nav-link[href="/app/perfil"]').click();
  await expect(banner).toBeVisible();
  await expect(page.locator("[data-streak-travel]")).toHaveCount(0);
  expect(await page.evaluate(() => window.streakFlights)).toEqual(["banner", "sidebar"]);
});

for (const width of [390, 1440]) {
  test("el menú de perfil, la apariencia y los accesos de cuenta a " + width + " px", async ({ page, baseURL }, info) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await enableLocalApp(page, baseURL, { accountIds: [accountId] });
    await page.route("**/api/auth/session", route => route.fulfill({ json: {
      configured: true, user: { id: accountId, providers: ["email"] }, profile: { displayName: "Emilia Rojas" },
    } }));
    await page.route("**/api/sync?**", route => route.fulfill({ json: emptySync }));
    await page.goto("/app/perfil");
    await expect(page.getByRole("heading", { name: "Emilia Rojas" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Dominio por eje" })).toBeVisible();
    await expect(page.getByRole("img", { name: "0 días de racha" })).toBeVisible();
    await page.evaluate(({ accountId, items }) => new Promise((resolve, reject) => {
      const dbRequest = indexedDB.open("paessed-account-" + accountId + "-v3", 1);
      dbRequest.onerror = () => reject(dbRequest.error);
      dbRequest.onsuccess = () => {
        const db = dbRequest.result;
        const tx = db.transaction("state", "readwrite");
        const store = tx.objectStore("state");
        const request = store.get("current");
        request.onsuccess = () => {
          const state = request.result;
          const at = new Date().toISOString();
          const node = {
            id: "completed-streak-node", position: 0, type: "M", state: "completed",
            axisId: items[0].axisId, unitId: items[0].unitId, index: 5,
            questionIds: items.map(item => item.id),
            answers: Object.fromEntries(items.map(item => [item.id, item.correct])),
            corrections: {}, startedAt: at, completedAt: at, originalCorrect: 5, xp: 25,
          };
          store.put({ ...state, nodes: [node], revision: state.revision + 1 }, "current");
        };
        tx.oncomplete = () => {
          db.close();
          const channel = new BroadcastChannel("paessed-account-" + accountId + "-v3");
          channel.postMessage("updated");
          channel.close();
          resolve();
        };
        tx.onabort = () => { db.close(); reject(tx.error); };
      };
    }), { accountId, items: questions.filter(item => item.eligible && item.unitId === questions[0].unitId).slice(0, 5) });
    const streak = page.getByRole("img", { name: "1 día de racha" });
    await expect(streak).toBeVisible();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect.poll(() => streak.evaluate(element => element.getAnimations({ subtree: true }).length)).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => streak.evaluate(element => element.getAnimations({ subtree: true }).length)).toBe(0);
    await page.screenshot({ path: info.outputPath("perfil.png"), animations: "disabled" });
    const trigger = page.getByRole("button", { name: "Abrir perfil" }).filter({ visible: true }).first();
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: /Emilia Rojas Ver mi progreso/ })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.click();
    const initials = trigger.getByText("ER", { exact: true });
    const lightColor = await initials.evaluate(element => getComputedStyle(element).color);
    await page.getByRole("button", { name: "Cambiar a tema oscuro" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(await initials.evaluate(element => getComputedStyle(element).color)).not.toBe(lightColor);
    await page.screenshot({ path: info.outputPath("menu-oscuro.png"), animations: "disabled" });
    await page.getByRole("link", { name: "Ajustes de cuenta" }).click();
    await expect(page.getByRole("textbox", { name: "Nombre", exact: true })).toHaveValue("Emilia Rojas");
    await expect(streak).toBeVisible();
    await page.getByRole("link", { name: "Datos locales", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Almacenamiento local" })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("navigation", { name: "Secciones del perfil" }).getByRole("link", { name: "Cuenta" })).toHaveAttribute("aria-current", "page");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test("volver a los cinco modos visitados no repite el skeleton a " + width + " px", async ({ page, baseURL }) => {
    await page.setViewportSize({ width, height: 900 });
    await enableLocalApp(page, baseURL);
    let sessionGets = 0;
    let releaseSession;
    const pendingSession = new Promise(resolve => { releaseSession = resolve; });
    await page.route("**/api/auth/session", async route => {
      if (++sessionGets > 1) await pendingSession;
      return route.fulfill({ json: {
        configured: true, user: { id: accountId, providers: ["email"] },
        profile: { displayName: "Cuenta Uno", timezone: "America/Santiago" },
      } });
    });
    await page.route("**/api/sync?**", route => route.fulfill({ json: emptySync }));
    // An intentionally slow RSC round trip must not force a skeleton on revisit.
    await page.route(url => new URL(url).searchParams.has("_rsc"), async route => {
      await new Promise(resolve => setTimeout(resolve, 450));
      await route.continue();
    });

    await page.goto("/app/inicio");
    await expect(page.getByRole("heading", { name: /¡Hola, Cuenta Uno/ })).toBeVisible();
    const clickMode = async (mode, heading) => {
      await page.locator('.paessed-sidebar-nav-link[href="/app/' + mode + '"], .paessed-mobile-nav-link[href="/app/' + mode + '"]')
        .filter({ visible: true }).first().click();
      await expect(page).toHaveURL(new RegExp("/app/" + mode + "$"));
      await expect(page.locator("main h1:visible").first()).toHaveText(heading);
      await expect(page.locator("main [data-loading-placeholder]:visible")).toHaveCount(0);
    };

    // First entry may genuinely need to load. This regression is about warm navigation.
    for (const [mode, heading] of modes) await clickMode(mode, heading);

    await page.evaluate(() => {
      window.modeWarmSkeletonFrames = 0;
      window.modeWarmBlankFrames = 0;
      const visible = element => element.getClientRects().length > 0 && getComputedStyle(element).visibility === "visible";
      const scan = () => {
        if ([...document.querySelectorAll("main [data-loading-placeholder]")].some(visible)) window.modeWarmSkeletonFrames++;
        if (![...document.querySelectorAll("main > *")].some(visible)) window.modeWarmBlankFrames++;
        window.modeWarmSkeletonObserver = requestAnimationFrame(scan);
      };
      window.modeWarmSkeletonObserver = requestAnimationFrame(scan);
    });
    try {
      expect(sessionGets).toBe(1);
      // A window can lose focus without changing document visibility (Alt+Tab).
      await page.evaluate(() => {
        window.dispatchEvent(new Event("blur"));
        window.dispatchEvent(new Event("focus"));
      });
      await expect.poll(() => sessionGets).toBe(2);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      expect(await page.evaluate(() => [window.modeWarmSkeletonFrames, window.modeWarmBlankFrames])).toEqual([0, 0]);

      for (const [mode, heading] of modes) await clickMode(mode, heading);
      expect(sessionGets).toBe(2);
      await page.waitForTimeout(2000);
      const response = page.waitForResponse("**/api/auth/session");
      releaseSession();
      await response;
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      expect(await page.evaluate(() => [window.modeWarmSkeletonFrames, window.modeWarmBlankFrames])).toEqual([0, 0]);
      expect(sessionGets).toBe(2);
    } finally {
      releaseSession();
      await page.evaluate(() => cancelAnimationFrame(window.modeWarmSkeletonObserver));
    }
  });
}
