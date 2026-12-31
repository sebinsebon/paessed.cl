import { GA_ID, CONSENT_COOKIE, AUTH_EVENT_COOKIE, CONSENT_AGE, readCookie, readConsent, authEvent, analyticsPath, safeReferrer, type Consent } from "./config.ts";

type Tag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: Tag; __PAESSED_DEV_SANDBOX__?: boolean; [key: `ga-disable-${string}`]: boolean | undefined };
const browser = () => window as unknown as AnalyticsWindow;
export const CONSENT_SIGNAL = "paessed-analytics-choice";
let initialized = false;
let lastPath: string | null = null;
const recorded = new Set<string>();

function allowed() {
  try {
    return typeof window !== "undefined" && initialized && !browser().__PAESSED_DEV_SANDBOX__ &&
      browser()[`ga-disable-${GA_ID}`] !== true && readConsent(document.cookie) === "accepted";
  } catch { return false; }
}

function send(...args: unknown[]) {
  try { browser().gtag?.(...args); } catch { /* Analytics never blocks a product action. */ }
}

function expireCookie(name: string, domain = "") {
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${domain ? "; Domain=" + domain : ""}`;
}

export function stopAnalytics() {
  browser()[`ga-disable-${GA_ID}`] = true;
  lastPath = null;
  expireCookie(AUTH_EVENT_COOKIE);
  const hostname = location.hostname;
  const root = hostname.endsWith(".paessed.cl") ? "paessed.cl" : hostname;
  for (const part of document.cookie.split(";")) {
    const name = part.trim().split("=")[0];
    if (name === "_ga" || name.startsWith("_ga_")) {
      expireCookie(name);
      expireCookie(name, hostname);
      if (root !== hostname) expireCookie(name, root);
    }
  }
}

export function saveConsent(choice: Consent) {
  document.cookie = `${CONSENT_COOKIE}=${choice}; Path=/; Max-Age=${CONSENT_AGE}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  if (choice === "rejected") stopAnalytics();
  // Cookie is authoritative; storage is just a cross-tab notification, no IDs.
  try { localStorage.setItem(CONSENT_SIGNAL, String(Date.now())); } catch { /* Cookie still controls tracking. */ }
}

function context(path: string, previous: string | null) {
  return {
    page_location: location.origin + analyticsPath(path),
    page_referrer: previous ? location.origin + analyticsPath(previous) : safeReferrer(document.referrer, location.origin),
    page_title: "PAESSED",
  };
}

export function startAnalytics(path: string) {
  if (readConsent(document.cookie) !== "accepted" || browser().__PAESSED_DEV_SANDBOX__) return;
  const w = browser();
  w[`ga-disable-${GA_ID}`] = false;
  if (!initialized) {
    w.dataLayer ??= [];
    w.gtag = function () { w.dataLayer!.push(arguments); };
    w.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    w.gtag("js", new Date());
    w.gtag("config", GA_ID, {
      ...context(path, null), send_page_view: false,
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_expires: CONSENT_AGE, cookie_update: false,
    });
    initialized = true;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    script.referrerPolicy = "no-referrer";
    document.head.appendChild(script);
  }
  trackPage(path);
  const pending = authEvent(readCookie(document.cookie, AUTH_EVENT_COOKIE));
  if (pending && allowed()) {
    expireCookie(AUTH_EVENT_COOKIE);
    send("event", pending.startsWith("signup") ? "sign_up" : "login", {
      method: pending.endsWith("google") ? "google" : "email", send_to: GA_ID,
    });
  }
}

export function trackPage(path: string) {
  if (!allowed() || path === lastPath) return;
  const fields = context(path, lastPath);
  lastPath = path;
  send("set", fields);
  send("event", "page_view", { ...fields, send_to: GA_ID });
}

// Deduplication keys stay in this document, never enter the event payload.
export function trackExercise(mode: "learning" | "diagnostic" | "playground", key: string) {
  if (!allowed() || recorded.has("exercise:" + key)) return;
  recorded.add("exercise:" + key);
  send("event", "exercise_completed", { study_mode: mode, send_to: GA_ID });
}

export function trackExam(mode: "default" | "imported" | "demo", key: string) {
  if (!allowed() || recorded.has("exam:" + key)) return;
  recorded.add("exam:" + key);
  send("event", "exam_completed", { exam_type: mode, send_to: GA_ID });
}
