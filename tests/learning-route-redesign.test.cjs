// Run against npm run local, using a disposable demo profile.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const baseURL = process.env.PAESSED_LOCAL_URL || "http://127.0.0.1:3210";

test("circular route and progress ring stay aligned when resizing and resuming", { timeout: 120000 }, async t => {
  const browser = await chromium.launch({ executablePath: process.env.PAESSED_CHROMIUM_PATH || undefined });
  t.after(() => browser.close());
  const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    for (const device of ["desktop", "mobile"]) {
      localStorage.setItem("paessed-dev:paessed-account:10000000-0000-4000-8000-000000000002:paessed-question-tour-v2-learn-" + device, "1");
    }
  });
  const button = name => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await page.locator(".walk input").check();
  await page.locator(".walk").getByText("Omitir").click();
  await button("Modo demo").click();
  await button("Ver mi ruta").click();
  const route = page.getByRole("region", { name: "Ruta de aprendizaje M1" });
  const current = route.locator('[data-testid="learning-route-node"][data-state="current"]');
  await current.waitFor();
  const ring = current.locator("circle[data-done]");
  assert.equal(await ring.count(), 5);
  assert.equal(await current.locator('circle[data-done="true"]').count(), 0);
  assert.match(await current.getAttribute("aria-label"), /0 de 5 preguntas respondidas/);

  for (const width of [1440, 768, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.waitForFunction(() => {
      const route = document.querySelector('section[aria-label="Ruta de aprendizaje M1"]');
      const svg = route?.querySelector(':scope > svg');
      return svg && Math.abs(svg.viewBox.baseVal.width - route.getBoundingClientRect().width) < 1;
    });
    const metrics = await route.evaluate(el => {
      const nodes = [...el.querySelectorAll('[data-testid="learning-route-node"], [data-route-lock]')];
      const svg = el.querySelector(':scope > svg');
      const rect = el.getBoundingClientRect();
      const paths = [...svg.querySelectorAll(':scope > path')];
      return {
        count: nodes.length,
        differentPositions: new Set(nodes.map(node => Math.round(node.getBoundingClientRect().left))).size,
        circular: nodes.every(node => getComputedStyle(node).borderRadius === "50%" && node.offsetWidth === node.offsetHeight),
        fits: nodes.every(node => node.getBoundingClientRect().left >= rect.left && node.getBoundingClientRect().right <= rect.right) && document.documentElement.scrollWidth <= innerWidth + 1,
        solid: paths.length === 7 && paths.every(path => path.getAttribute("stroke-width") === "4" && !path.hasAttribute("stroke-dasharray")),
        aligned: paths.slice(0, -1).every((path, i) => {
          const start = path.getPointAtLength(0), end = path.getPointAtLength(path.getTotalLength());
          const center = node => { const b = node.getBoundingClientRect(); return { x: b.left + b.width / 2 - rect.left, y: b.top + b.height / 2 - rect.top }; };
          const a = center(nodes[i]), b = center(nodes[i+1]);
          return Math.hypot(start.x-a.x, start.y-a.y) < 2 && Math.hypot(end.x-b.x, end.y-b.y) < 2;
        })
      };
    });
    assert.equal(metrics.count, 7, String(width));
    assert.ok(metrics.differentPositions >= 4 && metrics.circular && metrics.fits && metrics.solid && metrics.aligned, JSON.stringify({width, ...metrics}));
    if (width === 1440 || width === 390) await page.screenshot({path: "test-results/route-redesign-" + width + ".png", fullPage: true});
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await button("Usar tema claro").click();
  await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
  assert.equal(await ring.count(), 5);
  await page.screenshot({ path: "test-results/route-redesign-light.png", fullPage: true });
  await current.click();
  await button("Comenzar nodo").click();
  await page.getByRole("radio").first().click();
  await button("Confirmar respuesta").click();
  await page.getByRole("button", { name: "Siguiente pregunta", exact: true }).waitFor();
  await button("Guardar y cerrar sesión").click();
  await current.waitFor();
  assert.equal(await current.locator('circle[data-done="true"]').count(), 1);
  assert.match(await current.getAttribute("aria-label"), /1 de 5 preguntas respondidas/);
  await page.reload();
  await current.waitFor();
  assert.equal(await current.locator('circle[data-done="true"]').count(), 1);
  assert.deepEqual(errors, []);
});
