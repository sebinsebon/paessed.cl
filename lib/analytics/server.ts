import "server-only";
import { cookies } from "next/headers";
import { analyticsEnabled, CONSENT_COOKIE, AUTH_EVENT_COOKIE, type AuthEvent } from "./config";

export async function queueAuthAnalytics(event: AuthEvent | null) {
  if (!event || !analyticsEnabled()) return;
  try {
    const jar = await cookies();
    if (jar.get(CONSENT_COOKIE)?.value !== "accepted") return;
    // A short-lived, fixed category survives the full-page auth redirect. No
    // auth tokens, email, account ID or other user data are written here.
    jar.set(AUTH_EVENT_COOKIE, event, { path: "/", maxAge: 120, sameSite: "lax", secure: true, httpOnly: false });
  } catch { /* Analytics must never interrupt authentication. */ }
}
