import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authConfigured, requireAccount } from "./auth";
import { HttpError } from "./http";
import { DEV_MODE_COOKIE, devModeAvailable } from "../auth/dev-mode";

// Opt-in only for the loopback launcher, without a configured auth backend.
export function publicStudyDemo(env: Record<string,string|undefined> = process.env) {
  return env.VERCEL_ENV === "preview" && env.VERCEL_GIT_COMMIT_REF === "feat/estudio-paessed";
}

export function localStudy() {
  return process.env.NODE_ENV === "development" && process.env.PAESSED_LOCAL_STUDY === "1" &&
    process.env.APP_ENV === "local" &&
    !process.env.VERCEL && !process.env.VERCEL_ENV && devModeAvailable() && !authConfigured();
}

export async function devBypassActive() {
  if (localStudy() || publicStudyDemo()) return true;
  return devModeAvailable() && (await cookies()).get(DEV_MODE_COOKIE)?.value === "1";
}

/** Read identity on the server; neither cookie existence nor local flags prove identity. */
export async function optionalAccount() {
  if (!authConfigured()) return null;
  const jar = await cookies();
  if (!jar.getAll().some(cookie => cookie.name.startsWith("sb-") && cookie.name.includes("auth-token"))) return null;
  try {
    return await requireAccount(new Request(process.env.APP_ORIGIN ?? "http://localhost"), true);
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) return null;
    throw error;
  }
}

export async function redirectSignedIn() {
  if (await devBypassActive()) return;
  if (await optionalAccount()) redirect("/bienvenida");
}

export async function requireAppEntry() {
  if (await devBypassActive()) return;
  const account = await optionalAccount();
  if (!account) redirect("/login");
}
