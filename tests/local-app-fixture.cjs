// Let local browser suites exercise the normal client against controlled API
// responses while the server uses the existing local-only entry gate.
async function enableLocalApp(page, baseURL, { showQuestionTour = false, accountIds = [] } = {}) {
  const origin = new URL(baseURL).origin;
  if (!["127.0.0.1", "localhost"].includes(new URL(origin).hostname)) {
    throw new Error("This fixture requires a local server.");
  }
  const response = await page.request.post(`${origin}/api/dev-mode`, { headers: { Origin: origin }, data: { enabled: true } });
  if (!response.ok()) throw new Error("Start the local app with PAESSED_DEV_MODE=true and matching APP_ORIGIN.");
  await page.addInitScript(({ showQuestionTour, accountIds }) => {
    Object.defineProperty(window, "__PAESSED_DEV_SANDBOX__", { get: () => undefined, set: () => {} });
    if (!showQuestionTour) {
      for (const prefix of ["", ...accountIds.map(id => `paessed-account:${id}:`)]) {
        for (const context of ["learn","exam","diagnostic","playground"]) {
          for (const device of ["mobile","desktop"]) localStorage.setItem(`${prefix}paessed-question-tour-v2-${context}-${device}`, "1");
        }
      }
    }
  }, { showQuestionTour, accountIds });
}

module.exports = { enableLocalApp };
