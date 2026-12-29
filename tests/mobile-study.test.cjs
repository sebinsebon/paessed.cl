// Run against npm run local. All answers and ink stay in isolated browser contexts.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const baseURL = process.env.PAESSED_LOCAL_URL || "http://127.0.0.1:3210";

async function phone(t, engine = chromium, skipGuide = true) {
  const browser = await engine.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({
    baseURL, viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, reducedMotion: "reduce",
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  if (skipGuide) await page.addInitScript(() => localStorage.setItem("paessed:guide:3:skip", "1"));
  t.after(() => assert.deepEqual(errors, []));
  return page;
}

async function openExam(page) {
  await page.goto("/app/ensayos");
  await page.getByRole("link", { name: /^Practicar:/ }).first().tap();
  await page.locator('[data-ink-ready=true][data-ink-drawing=false]').waitFor();
}

test("the diagnosis graph fits inside the home banner and clears its action", async t => {
  const page = await phone(t);
  await page.goto("/app/inicio");
  const banner = page.locator("#tour-mission[aria-busy=false]");
  await banner.locator(".study-cta").waitFor();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 375, 390, 430, 555, 610]) {
    await page.setViewportSize({ width, height: 963 });
    const card = await banner.boundingBox();
    const graph = await banner.locator(".study-scene").boundingBox();
    const action = await banner.locator(".study-cta").boundingBox();
    assert.ok(graph.x >= action.x + action.width && graph.x + graph.width <= card.x + card.width, String(width));
    assert.ok(graph.y >= card.y && graph.y + graph.height <= card.y + card.height, String(width));
    assert.ok(card.height < 230, String(width));
  }
});

test("mobile home never opens a blocking guide automatically and keeps manual access", async t => {
  const page = await phone(t, chromium, false);
  await page.goto("/app/inicio");
  await page.locator("#tour-mission[aria-busy=false] .study-cta").waitFor();
  await page.waitForFunction(() => localStorage.getItem("paessed:guide:3:inicio") === "1");
  assert.equal(await page.locator("dialog[open]").count(), 0);
  assert.notEqual(await page.evaluate(() => document.documentElement.style.overflow), "hidden");
  assert.equal(await page.locator('a[href*="fintoc.me"]').count(), 0);
  const manual = page.locator(".study-top").getByRole("button", { name: "Guía rápida" });
  await manual.tap();
  await page.locator(".walk[open]").waitFor();
  await page.getByRole("button", { name: "Cerrar guía" }).tap();
  await page.locator(".walk").waitFor({ state: "hidden" });
  assert.notEqual(await page.evaluate(() => document.documentElement.style.overflow), "hidden");
  await page.locator(".study-mobile a").filter({ hasText: "Ensayos" }).tap();
  await page.waitForURL("**/app/ensayos");
  await page.goto("/");
  assert.equal(await page.locator('a[href*="fintoc.me"]').count(), 0);
});

test("mobile guides keep the spotlight clear and the controls on screen", async t => {
  const page = await phone(t);
  for (const route of ["inicio", "aprender", "playground", "ensayos", "perfil"]) {
    await page.goto("/app/" + route);
    await page.locator(".study-top").getByRole("button", { name: "Guía rápida" }).tap();
    const guide = page.locator(".walk");
    await guide.waitFor();
    for (let step = 0; step < 15; step++) {
      const ring = await guide.locator(".guide-ring").boundingBox();
      const card = await guide.locator("article").boundingBox();
      assert.ok(ring.height > 0 && (ring.y + ring.height <= card.y || card.y + card.height <= ring.y), route + " step " + step);
      assert.ok(card.y >= 0 && card.y + card.height <= 568);
      const next = guide.locator(".tactile-primary");
      const last = (await next.innerText()).includes("Entendido");
      await next.tap();
      if (last) break;
    }
    await guide.waitFor({ state: "hidden" });
  }
});

for (const engine of [chromium, webkit]) test(engine.name() + " phone viewer keeps the last answer clear before and after selection", async t => {
  const page = await phone(t, engine);
  await openExam(page);
  const table = page.locator(".paessed-table-wrap").first();
  assert.equal(await table.evaluate(el => el.scrollWidth - el.clientWidth), 0);
  const pen = page.getByTestId("mobile-floating-pencil");
  const option = page.getByRole("radio").last();
  for (const [width, height] of [[320,568], [375,667], [390,844], [430,932], [844,390]]) {
    await page.setViewportSize({width,height});
    await page.waitForFunction(w => innerWidth === w, width);
    assert.equal(await pen.getAttribute("aria-pressed"), "false");
    for (const chosen of [true,false]) {
      await option.evaluate(el => el.scrollIntoView({ block: "end", behavior: "instant" }));
      const r = await option.boundingBox();
      const footer = await page.getByTestId("learning-session-actions").boundingBox();
      assert.ok(r.y + r.height <= footer.y + 1 && footer.y + footer.height <= height + 1);
      assert.ok(await option.evaluate(el => {
        const rect = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(rect.right - 6, rect.bottom - 6));
      }));
      await option.tap();
      await page.locator('[role=radio]:last-child[aria-checked=' + chosen + ']').waitFor();
      await page.getByTestId("mobile-review-dock").waitFor({ state: chosen ? "visible" : "hidden" });
    }
  }
});

test("importing a real package fits the phone and its questions open in reading mode", async t => {
  const page = await phone(t);
  // A phone opening the development site over Wi-Fi may lack both secure-context APIs.
  await page.addInitScript(() => {
    Object.defineProperty(crypto, "randomUUID", { value: undefined });
    Object.defineProperty(crypto, "subtle", { value: undefined });
  });
  await page.goto("/app/ensayos/importar");
  await page.locator("input[type=file]").setInputFiles(require("node:path").join(__dirname, "fixtures/tesla-renderer.paessed"));
  await page.getByRole("button", {name:"Importar ensayo", exact:true}).tap();
  await page.getByRole("button", {name:"Importado", exact:true}).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.getByRole("link", {name:"Ver en Mis ensayos"}).tap();
  await page.getByRole("link", {name:/^Practicar:/}).first().tap();
  await page.locator('[data-ink-ready=true][data-ink-drawing=false]').waitFor();
  await page.getByRole("radio").last().tap();
  await page.getByTestId("mobile-review-dock").getByRole("button", {name:"Siguiente"}).tap();
});

test("the question tour shows the reading gesture, fits and restores the question", async t => {
  const page = await phone(t);
  await openExam(page);
  await page.getByTestId("mobile-question-menu").tap();
  await page.getByRole("button", {name:"Recorrido de ayuda"}).tap();
  const panel = page.getByTestId("question-tour-panel");
  await panel.waitFor();
  assert.match(await panel.innerText(), /Desliza con un dedo/);
  for (let i = 0; i < 8; i++) {
    const next = panel.getByRole("button", {name:/Siguiente|Entendido/});
    await page.waitForFunction(() => {
      const panel = document.querySelector('[data-testid=question-tour-panel]');
      const r = panel.getBoundingClientRect();
      const outline = document.querySelector('[data-testid=question-tour] [style*="outline"]')?.getBoundingClientRect();
      return r.bottom <= innerHeight && panel.scrollHeight === panel.clientHeight &&
        (!outline || r.bottom <= outline.top || r.top >= outline.bottom);
    });
    await next.tap();
  }
  await panel.waitFor({state:"hidden"});
  assert.equal(await page.getByTestId("learning-question-scroll").evaluate(el => el.scrollTop), 0);
  await page.getByTestId("learning-paper-stem").locator("img").first().tap();
  await page.getByRole("button", {name:"Ampliar figura más"}).tap();
  await page.getByRole("button", {name:"Cerrar ampliar figura"}).tap();
});

test("one finger scrolls in reading mode, ink and two-finger pan do not answer", async t => {
  const page = await phone(t);
  await openExam(page);
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setTouchEmulationEnabled", {enabled:true, maxTouchPoints:2});
  const scroll = page.getByTestId("learning-question-scroll");
  const pen = page.getByTestId("mobile-floating-pencil");
  const drag = async (points, dx, dy) => {
    const send = (type, touchPoints) => client.send("Input.dispatchTouchEvent", { type, touchPoints });
    if (points.length > 1) await send("touchStart", points.slice(0,1));
    await send("touchStart", points);
    for (let i = 1; i <= 10; i++) {
      await send("touchMove", points.map(({ x, y, id }) => ({ x: x + dx*i/10, y: y + dy*i/10, id })));
    }
    // Rest the finger before release so the next tap isn't consumed by inertia.
    await page.waitForTimeout(180);
    await send("touchEnd", []);
  };
  const ink = () => page.evaluate(() => {
    const key = Object.keys(localStorage).find(key => key.includes("paessed-learning-ink:"));
    return key ? JSON.parse(localStorage[key]).strokes?.length ?? 0 : 0;
  });
  await drag([{x:110,y:360,id:1}], 0, -180);
  assert.ok(await scroll.evaluate(el => el.scrollTop > 0));
  assert.equal(await page.evaluate(() => window.getSelection().toString()), "");
  assert.equal(await ink(), 0);
  await pen.tap();
  await page.locator('[data-ink-drawing=true]').waitFor();
  await scroll.evaluate(el => el.scrollTop = 0);
  await drag([{x:80,y:350,id:1},{x:175,y:350,id:2}], 0, -130);
  assert.ok(await scroll.evaluate(el => el.scrollTop > 80));
  assert.equal(await ink(), 0);
  const option = page.getByRole("radio").last();
  await option.evaluate(el => el.scrollIntoView({block:"end"}));
  const r = await option.boundingBox();
  const x = Math.round(r.x + 20), y = Math.round(r.y + r.height / 2);
  await drag([{x,y,id:1}], 80, 0);
  assert.equal(await ink(), 1);
  const drawn = await option.boundingBox();
  assert.equal(drawn.width, r.width);
  assert.equal(drawn.height, r.height);
  await page.touchscreen.tap(x+40,y);
  await page.touchscreen.tap(x+40,y);
  assert.equal(await ink(), 0);
  assert.equal(await page.locator('[role=radio][aria-checked=true]').count(), 0);
  await pen.tap();
  await option.tap();
  await page.getByTestId("mobile-review-dock").getByRole("button", {name:"Siguiente"}).tap();
  await page.getByText("2/65", {exact:true}).waitFor();
  assert.equal(await pen.getAttribute("aria-pressed"), "false");
});

test("mobile navigation stays aligned after leaving an exam and scrolling", async t => {
  const page = await phone(t);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openExam(page);
  await page.getByRole("radio").first().tap();
  await page.getByTestId("mobile-question-menu").tap();
  await page.locator("dialog[open]").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("dialog[open]").waitFor({state:"hidden"});
  await page.getByTestId("learning-session").locator("header button").first().tap();
  await page.locator(".exam-list").waitFor();
  await page.waitForFunction(() => document.documentElement.style.scrollbarGutter === "");
  await page.waitForFunction(() => getComputedStyle(document.body).overflowY !== "hidden");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForFunction(() => window.scrollY > 50);
  const nav = page.locator(".study-mobile");
  for (const route of ["perfil", "inicio", "playground"]) {
    const link = nav.locator('a[href="/app/' + route + '"]');
    await link.tap();
    await page.waitForURL("**/app/" + route);
    await page.waitForFunction(() => {
      const link = document.querySelector(".study-mobile [aria-current]");
      const bubble = link?.querySelector(".burbuja");
      if (!bubble) return false;
      const box = link.getBoundingClientRect();
      const active = bubble.getBoundingClientRect();
      return Math.abs(box.x-active.x) < 1 && Math.abs(box.y-active.y) < 1;
    });
    assert.equal(await nav.locator(".burbuja").count(), 1);
    if (route === "inicio") {
      await page.locator(".study-shortcuts").scrollIntoViewIfNeeded();
      await page.locator(".study-shortcuts[data-preview]").waitFor();
      for (const selector of [".art-practice .cursor", ".art-exam .pen"]) {
        const art = page.locator(selector);
        assert.ok(await art.isVisible());
        assert.equal(await art.evaluate(el => getComputedStyle(el).animationIterationCount), "1");
      }
    }
  }
});

test("the landing viewer keeps the map and answers in place when drawing", async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ baseURL, viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" });
  // This learner starts with the world map (M1 Invierno 2027, question 11).
  await page.addInitScript(() => { crypto.randomUUID = () => "0619fa18-4967-4acd-a57b-e246f233ad38"; });
  await page.goto("/portada");
  const sheet = page.locator('#visor [data-ink-ready=true]');
  await sheet.waitFor();
  await page.locator("#visor dialog").evaluate(el => el.scrollIntoView({ block: "center" }));
  const measure = () => sheet.evaluate(async el => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const bounds = node => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return [x, y, width, height].map(Math.round);
    };
    const scroll = el.closest('[data-testid="learning-question-scroll"]');
    return {
      image: bounds(el.querySelector("img")),
      answer: bounds(el.querySelector('[role="radio"]')),
      overflow: scroll.scrollHeight - scroll.clientHeight,
    };
  });
  const before = await measure();
  assert.equal(before.overflow, 0);
  assert.ok(await page.getByRole("contentinfo").evaluate(footer => footer.getBoundingClientRect().top > innerHeight));
  const box = await sheet.boundingBox();
  await page.mouse.move(box.x + box.width * .8, box.y + 100);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .85, box.y + 160, { steps: 8 });
  await page.mouse.up();
  await page.locator('#visor [data-ink-locked=true]').waitFor();
  assert.deepEqual(await measure(), before);
});
