// Only fixed, non-identifying analytics values cross the app/Google boundary.
export const GA_ID = "G-GJC1SVHBX7";
export const CONSENT_COOKIE = "paessed-analytics-v1";
export const AUTH_EVENT_COOKIE = "paessed-analytics-auth";
export const CONSENT_AGE = 60 * 60 * 24 * 180;
export type Consent = "accepted" | "rejected";
export type AuthEvent = "login-email" | "login-google" | "signup-email" | "signup-google";

export function analyticsEnabled(env: Record<string, string | undefined> = process.env) {
  return env.PAESSED_GA4_ENABLED === "true" && env.NODE_ENV === "production" &&
    (env.VERCEL_ENV === "production" || (!env.VERCEL_ENV && env.APP_ENV === "production"));
}

export function readCookie(cookies: string, key: string) {
  return cookies.split(";").map(part => part.trim()).find(part => part.startsWith(key + "="))?.slice(key.length + 1);
}

export function readConsent(cookies: string): Consent | null {
  const value = readCookie(cookies, CONSENT_COOKIE);
  return value === "accepted" || value === "rejected" ? value : null;
}

export function authEvent(value: string | undefined): AuthEvent | null {
  return value === "login-email" || value === "login-google" || value === "signup-email" || value === "signup-google" ? value : null;
}

export function callbackAuthEvent(purpose: string, createdAt: string, flowStartedAt: number): AuthEvent | null {
  if (purpose === "signup") return "signup-email";
  if (purpose !== "signin") return null;
  // OAuth uses the same entry flow for new and returning accounts. Compare the
  // provider's account creation time to the verified flow's start.
  const created = Date.parse(createdAt);
  return Number.isFinite(created) && Number.isFinite(flowStartedAt) && created >= flowStartedAt ? "signup-google" : "login-google";
}

const fixedPaths = new Set([
  "/", "/portada", "/login", "/registro", "/bienvenida", "/diagnostico",
  "/diagnostico/resultado", "/novedades", "/privacidad", "/terminos", "/reportar",
  "/paes/matematica-m1", "/paes/temario-m1", "/paes/ensayos-m1", "/paes/simulador-puntaje",
  "/paes/ejercicios-m1", "/paes/formulario-m1",
  "/paes/m1/numeros", "/paes/m1/algebra", "/paes/m1/geometria", "/paes/m1/probabilidad",
  "/app/inicio", "/app/aprender", "/app/perfil", "/app/playground", "/app/ensayos",
  "/app/ensayos/nuevo", "/app/ensayos/importar", "/app/ensayos/resultado",
]);

export function analyticsPath(path: string) {
  if (fixedPaths.has(path)) return path;
  if (/^\/app\/ensayos\/default\/[^/]+$/.test(path)) return "/app/ensayos/default";
  if (/^\/app\/ensayos\/importado\/[^/]+$/.test(path)) return "/app/ensayos/importado";
  // Never forward arbitrary slugs, query strings, fragments or auth callback URLs.
  return "/other";
}

export function safeReferrer(referrer: string, origin: string) {
  try {
    const url = new URL(referrer);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    return url.origin === origin ? origin + analyticsPath(url.pathname) : url.origin + "/";
  } catch { return ""; }
}
