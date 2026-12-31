import { test } from "node:test";
import assert from "node:assert/strict";
import { analyticsEnabled, analyticsPath, safeReferrer, callbackAuthEvent, readConsent, authEvent, GA_ID } from "../lib/analytics/config.ts";

test("disabled by default, even in production; previews and development excluded", () => {
  assert.equal(analyticsEnabled({ NODE_ENV: "production", VERCEL_ENV: "production" }), false);
  assert.equal(analyticsEnabled({ NODE_ENV: "production", VERCEL_ENV: "production", PAESSED_GA4_ENABLED: "true" }), true);
  assert.equal(analyticsEnabled({ NODE_ENV: "production", VERCEL_ENV: "preview", APP_ENV: "production", PAESSED_GA4_ENABLED: "true" }), false);
  assert.equal(analyticsEnabled({ NODE_ENV: "development", APP_ENV: "production", PAESSED_GA4_ENABLED: "true" }), false);
});

test("paths and referrers strip private values and unknown routes", () => {
  assert.equal(analyticsPath("/app/ensayos/importado/private-id"), "/app/ensayos/importado");
  assert.equal(analyticsPath("/login?email=private@example.com"), "/other");
  assert.equal(analyticsPath("/auth/callback"), "/other");
  assert.equal(safeReferrer("https://paessed.cl/auth/callback?code=secret", "https://paessed.cl"), "https://paessed.cl/other");
  assert.equal(safeReferrer("https://google.com/search?q=private#token", "https://paessed.cl"), "https://google.com/");
});

test("auth events are fixed categories, recorded only for verified entry flows", () => {
  assert.equal(authEvent("private@example.com"), null);
  assert.equal(callbackAuthEvent("signup", "", NaN), "signup-email");
  assert.equal(callbackAuthEvent("signin", "2026-12-30T18:01:00Z", Date.parse("2026-12-30T18:00:00Z")), "signup-google");
  assert.equal(callbackAuthEvent("signin", "2025-12-30T18:01:00Z", Date.parse("2026-12-30T18:00:00Z")), "login-google");
  assert.equal(callbackAuthEvent("reauth", "", NaN), null);
  assert.equal(callbackAuthEvent("recover", "", NaN), null);
  assert.equal(readConsent("paessed-analytics-v1=anything"), null);
});

test("no tracking before consent, one page per navigation, fixed payloads, opt-out", async () => {
  const cookies = new Map();
  const scripts = [];
  globalThis.window = {};
  globalThis.location = { origin: "https://paessed.cl", hostname: "paessed.cl", protocol: "https:" };
  globalThis.document = {
    get cookie() { return [...cookies].map(([k,v]) => k + "=" + v).join("; "); },
    set cookie(value) {
      const [pair] = value.split(";"); const [name, val] = pair.split("=");
      if (value.includes("Max-Age=0")) cookies.delete(name); else cookies.set(name,val);
    },
    referrer: "https://google.com/search?q=private",
    createElement() { return {}; },
    head: { appendChild(script) { scripts.push(script); } },
  };
  const { startAnalytics, trackPage, trackExercise, trackExam, saveConsent } = await import("../lib/analytics/client.ts");
  startAnalytics("/");
  trackExercise("learning", "private-question");
  assert.equal(scripts.length, 0);
  saveConsent("accepted");
  cookies.set("paessed-analytics-auth", "signup-google");
  startAnalytics("/");
  startAnalytics("/");
  trackPage("/app/ensayos/importado/private-id");
  trackPage("/app/ensayos/importado/private-id");
  trackExercise("learning", "private-question");
  trackExercise("learning", "private-question");
  trackExam("default", "private-session");
  trackExam("default", "private-session");
  const events = window.dataLayer.map(row => Array.from(row)).filter(row => row[0] === "event");
  assert.deepEqual(events.map(row => row[1]), ["page_view", "sign_up", "page_view", "exercise_completed", "exam_completed"]);
  assert.equal(scripts.length, 1);
  assert.equal(window.dataLayer.map(row => Array.from(row)).find(row => row[0] === "config")[2].send_page_view, false);
  assert.doesNotMatch(JSON.stringify(events), /private/);
  assert.equal(cookies.has("paessed-analytics-auth"), false);
  cookies.set("_ga", "identifier"); cookies.set("_ga_TEST", "identifier");
  saveConsent("rejected");
  trackExam("imported", "another");
  assert.equal(window["ga-disable-" + GA_ID], true);
  assert.equal(cookies.has("_ga"), false);
  assert.equal(cookies.has("_ga_TEST"), false);
  assert.equal(window.dataLayer.map(row => Array.from(row)).filter(row => row[0] === "event").length, 5);
  delete globalThis.window; delete globalThis.location; delete globalThis.document;
});
