// Run against "npm run local". Playwright keeps these answers out of the user's browser.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const baseURL = process.env.PAESSED_LOCAL_URL || "http://127.0.0.1:3210";

test("local study saves a diagnosis and an exam without remote sessions", async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.protocol.startsWith("http") && (url.origin !== baseURL || url.pathname.startsWith("/api/"))) {
      errors.push(url.pathname);
    }
  });
  const button = name => page.getByRole("button", { name, exact: true });
  const link = name => page.getByRole("link", { name, exact: typeof name === "string" }).first();
  await page.goto("/");
  assert.equal(page.url(), baseURL + "/app/inicio");
  await page.locator(".walk input").check();
  await page.locator(".walk").getByText("Omitir").click();
  await page.locator(".study-user").click();
  await page.waitForURL("**/app/perfil");
  const user = page.locator(".study-user");
  const profile = await user.boundingBox();
  const side = await page.locator(".study-side").boundingBox();
  assert.ok(side.y + side.height - profile.y - profile.height >= 10);
  assert.deepEqual(await user.locator(".burbuja").boundingBox(), profile);
  await page.locator(".study-utils a").click();
  await page.waitForURL("**/app/perfil?seccion=cuenta");
  await page.locator('.study-side a[href="/app/inicio"]').last().click();
  await page.waitForURL("**/app/inicio");
  await button("Modo demo").click();
  await button("Ver mi ruta").click();
  await button("Abrir cofre del tramo 1").click();
  await page.locator(".foil-wheel canvas").waitFor();
  await button("Sobre siguiente").click();
  await button("Elegir sobre 2").click();
  await button("Abrir sin deslizar").click();
  const amount=await page.locator(".xp-result strong").innerText();
  assert.match(amount,/^\+(10|20|30) XP$/);
  await button("Repetir animación sin sumar XP").click();
  await page.locator(".foil-wheel canvas").waitFor();
  await button("Elegir sobre 1").click();
  await button("Abrir sin deslizar").click();
  assert.equal(await page.locator(".xp-result strong").innerText(), amount);
  await button("Continuar").click();
  await page.reload();
  await page.locator(".study-counts").getByText((250+parseInt(amount))+" XP").waitFor();
  await page.locator(".leg-nav button").first().click();
  await page.locator(".end-chest").click();
  assert.equal(await page.locator(".xp-result strong").innerText(), amount);
  await button("Continuar").click();
  await button("Salir de demo").click();
  await button("Empezar diagnóstico").waitFor();
  await button("Usar tema claro").click();
  await page.reload();
  await button("Usar tema oscuro").click();
  await button("Ver actividad mensual").click();
  await button("Mes anterior").click();
  await button("Mes siguiente").click();
  await button("Cerrar calendario").click();
  await button("Ocultar menú").click();
  await button("Mostrar menú").click();
  await page.getByRole("button", {name: /Números/}).click();
  await button("Cerrar detalle").click();
  await button("Empezar diagnóstico").click();
  await page.waitForURL("**/diagnostico");
  await button("Empezar diagnóstico").click();

  for (let index = 0; index < 16; index++) {
    const choice = page.getByRole("radio").first();
    const previous = await choice.elementHandle();
    await choice.click();
    await button("Continuar").click();
    await page.waitForFunction(element => !element.isConnected, previous);
    if (index === 0) {
      await page.goto("/");
      await page.getByText(/1 de 16 preguntas/).waitFor();
      await button("Retomar diagnóstico").click();
    }
  }
  await button("Guardar y ver resultados").click();
  await link("Ver mi ruta").click();
  await page.getByTestId("learning-route-node").first().waitFor();
  await page.goto("/app/playground");
  await page.locator("#practice-source").selectOption({index:1});
  await page.getByText("Solo este eje").first().click();
  await button("Ajustes avanzados").click();
  await button("Listo").click();
  await button("Comenzar práctica").click();
  await page.getByRole("radio").first().click();
  assert.equal(await button("Abrir mapa de preguntas").count(),0);
  await button("Comprobar respuesta").click();
  await button("Confirmar respuesta").click();
  await button("Siguiente").waitFor();
  await page.goto("/app/ensayos");
  await button("Detalles").first().click();
  await link(/^Practicar:/).click();
  const paper = page.locator('[data-ink-ready="true"]');
  const figure = paper.locator("img").first();
  await figure.waitFor();
  await figure.click();
  await button("Cerrar ampliar figura").click();
  const sizes = () => page.getByRole("radio").evaluateAll(items => items.map(el => [el.offsetWidth, el.offsetHeight]));
  const beforeInk = await sizes();
  const box = await figure.boundingBox();
  await page.mouse.move(box.x+30,box.y+20);
  await page.mouse.down();
  await page.mouse.move(box.x+180,box.y+90,{steps:16});
  await page.mouse.up();
  await page.waitForFunction(()=>{
    const canvas=document.querySelector("[data-ink-ready] canvas");
    return canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data.filter(value=>value!==0).length>500;
  });
  assert.deepEqual(await sizes(), beforeInk);
  const widths = await page.getByRole("radio").evaluateAll(items=>items.map(el=>el.offsetWidth));
  assert.equal(new Set(widths).size,1);
  await page.getByRole("radio").first().click();
  await page.getByText(/1 respondida/).first().waitFor();
  await page.goto("/app/ensayos");
  await link(/^Continuar:/).waitFor();
  await page.setViewportSize({width: 360, height: 800});
  for (const path of ["/portada", "/", "/app/perfil", "/app/aprender", "/app/ensayos", "/app/playground"]) {
    await page.goto(path);
    await page.locator("main h1").first().waitFor();
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth), path);
  }
  assert.deepEqual(errors, []);
});

test("la portada local mantiene el pie compacto con todos los recursos", async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  await page.goto("/portada");
  const footer = page.locator("footer");
  await footer.getByRole("link", { name: "Datos locales" }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1920, 1280, 1061, 800, 390, 320]) {
    await page.setViewportSize({ width, height: 960 });
    const { height, rows, fits } = await footer.evaluate(el => {
      const links = [...el.querySelectorAll("a")];
      const resources = el.querySelectorAll('nav[aria-label="Recursos"] a');
      return {
        height: el.offsetHeight,
        rows: new Set([...resources].map(a => a.offsetTop)).size,
        fits: links.every(a => a.offsetHeight && a.getBoundingClientRect().right <= innerWidth),
      };
    });
    assert.ok(fits, String(width));
    if (width >= 1061) assert.equal(rows, 1);
    assert.ok(height <= (width >= 1061 ? 180 : width >= 800 ? 250 : 380), String(width));
  }
});
