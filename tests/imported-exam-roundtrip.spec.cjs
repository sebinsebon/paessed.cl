const { test, expect } = require("@playwright/test");
const { readFile } = require("node:fs/promises");
const JSZip = require("jszip");
const { enableLocalApp } = require("./local-app-fixture.cjs");

const owner = "11111111-1111-4111-8111-111111111111";
const document = { title: "Ensayo local", questions: [{ number: 1, stem: "¿Cuánto es dos más dos?", options: ["3", "4"] }] };

test.beforeEach(async ({ page, baseURL }) => {
  await enableLocalApp(page, baseURL, { accountIds: [owner] });
  await page.route("**/api/auth/session", route => route.fulfill({ json: {
    configured: true, user: { id: owner, providers: ["email"] }, profile: { displayName: "Estudiante" },
  } }));
  await page.route("**/api/sync?**", route => route.fulfill({ json: {
    revision: 0, generation: 0, catalogRevision: "gold-0.7-sync-1", changes: [],
    acknowledgements: [], conflicts: [], hasMore: false, cursor: 0,
  } }));
});

async function importExam(page, file) {
  await page.goto("/app/ensayos/importar");
  await page.locator('input[type="file"]').setInputFiles(file);
  await page.getByRole("button", { name: "Importar ensayo", exact: true }).click();
  await page.getByText("Ver en Mis ensayos", { exact: true }).click();
}

async function openSettings(page) {
  await page.goto("/app/ensayos?source=local");
  await page.getByRole("button", { name: "Detalles", exact: true }).click();
  await page.getByRole("button", { name: /Abrir ajustes del ensayo/ }).click();
}

async function download(page, name) {
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name }).click();
  const file = await event;
  return { name: file.suggestedFilename(), mimeType: "application/zip", buffer: await readFile(await file.path()) };
}

async function restoreBackup(page, file) {
  await openSettings(page);
  await page.getByRole("button", { name: "Respaldos", exact: true }).click();
  await page.getByLabel("Seleccionar respaldo de este ensayo").setInputFiles(file);
  await page.getByRole("button", { name: "Restaurar esta copia" }).click();
  await page.getByRole("button", { name: "Confirmar restauración" }).click();
  await expect(page.getByText(/Respaldo restaurado/)).toBeVisible();
}

test("el ZIP editado se puede reimportar con los cambios y los recursos originales", async ({ page }) => {
  const zip = new JSZip();
  zip.file("auditoria/final.json", "{}");
  zip.file("v1/final.json", JSON.stringify(document));
  zip.file("v1/adjunto.txt", "adjunto");
  await importExam(page, { name: "ensayo.zip", mimeType: "application/zip", buffer: await zip.generateAsync({ type: "nodebuffer" }) });
  await openSettings(page);
  await page.getByLabel("Enunciado", { exact: true }).fill("Enunciado corregido");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  const file = await download(page, "Descargar .zip");
  expect(file.name).toBe("ensayo-editado.zip");
  const exported = await JSZip.loadAsync(file.buffer);
  expect(await exported.file("auditoria/final.json").async("string")).toBe("{}");
  expect(await exported.file("v1/adjunto.txt").async("string")).toBe("adjunto");
  expect(JSON.parse(await exported.file("v1/final.json").async("string")).questions[0].stem).toBe("Enunciado corregido");
  await importExam(page, file);
  await expect(page.locator('a[href*="/ensayos/importado/"]')).toHaveCount(2);
});

test("restaurar una copia recupera las respuestas de la cuenta al reabrir el visor", async ({ page }) => {
  await importExam(page, { name: "final.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(document)) });
  const href = await page.locator('a[href*="/ensayos/importado/"]').getAttribute("href");
  const key = "paessed-imported-essay-progress-v1-" + href.split("/").pop();
  await openSettings(page);
  await page.getByRole("button", { name: "Respaldos", exact: true }).click();
  const emptyBackup = await download(page, "Descargar respaldo .zip");
  await page.goto(href);
  const options = page.getByRole("radio");
  await options.nth(0).click();
  await openSettings(page);
  await page.getByRole("button", { name: "Respaldos", exact: true }).click();
  const backup = await download(page, "Descargar respaldo .zip");
  await page.goto(href);
  await options.nth(1).click();
  await page.reload();
  await expect(options.nth(1)).toHaveAttribute("aria-checked", "true");
  await restoreBackup(page, backup);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
  await page.goto(href);
  await expect(options.nth(0)).toHaveAttribute("aria-checked", "true");
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key)).pendingRestore ?? null,
    "paessed-account:" + owner + ":" + key)).toBeNull();
  await page.reload();
  await expect(options.nth(0)).toHaveAttribute("aria-checked", "true");

  await restoreBackup(page, emptyBackup);
  await page.goto(href);
  await expect(options.nth(0)).toHaveAttribute("aria-checked", "false");
  await expect(options.nth(1)).toHaveAttribute("aria-checked", "false");
});
