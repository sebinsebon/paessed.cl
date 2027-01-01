import assert from "node:assert/strict";
import { chromium } from "playwright";
import { indexablePaths } from "../lib/seo.ts";
import { MINI_EXAM } from "../lib/m1-public-guides.ts";
const origin = process.argv[2] || "http://127.0.0.1:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--no-sandbox"] });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const resourcePaths = indexablePaths.filter(path => path.startsWith("/paes/"));
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport);
    for (const path of resourcePaths) {
      const response = await page.goto(origin + path);
      assert.equal(response.status(), 200, path);
      await page.locator("main h1").waitFor();
      assert.equal(await page.locator("h1").count(), 1);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "horizontal overflow at " + path);
      console.log("PASS", viewport.width, path);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + "/paes/simulador-puntaje");
  const input = page.getByLabel("Respuestas correctas (0–60)");
  await input.fill("51");
  await page.getByText("804", { exact: true }).waitFor();
  await input.fill("61");
  await page.getByText("Ingresa un número entero de 0 a 60.").waitFor();
  await input.fill("0");
  await page.getByText("100", { exact: true }).waitFor();

  await page.goto(origin + "/paes/m1/numeros");
  await page.locator("details summary").first().click();
  assert.equal(await page.locator("details[open]").count(), 1);

  await page.goto(origin + "/paes/ensayos-m1");
  const submit = page.getByRole("button", { name: "Revisar respuestas" });
  assert.ok(await submit.isDisabled());
  for (const [i, q] of MINI_EXAM.entries()) await page.locator(`input[name="pregunta-${i}"][value="${q.answer}"]`).check();
  await submit.click();
  await page.getByText("8/8", { exact: true }).waitFor();
  await page.getByRole("button", { name: "Intentar de nuevo" }).click();
  assert.ok(await submit.isDisabled());
  assert.deepEqual(errors, []);
  console.log("PASS score, guide details, mini exam, reset and runtime errors");
} finally {
  await browser.close();
}
