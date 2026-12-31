"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { readConsent, type Consent } from "@/lib/analytics/config";
import { CONSENT_SIGNAL, saveConsent, startAnalytics, stopAnalytics } from "@/lib/analytics/client";
import styles from "./analytics-consent.module.css";

export function AnalyticsConsent() {
  const path = usePathname();
  const [choice, setChoice] = useState<Consent | null>(null);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    function sync() {
      const current = readConsent(document.cookie);
      if (current !== "accepted") stopAnalytics();
      setChoice(current);
      setReady(true);
    }
    function storage(event: StorageEvent) { if (event.key === CONSENT_SIGNAL) sync(); }
    sync();
    window.addEventListener("storage", storage);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener("storage", storage);
      window.removeEventListener("focus", sync);
    };
  }, []);

  useEffect(() => {
    if (ready && choice === "accepted") startAnalytics(path);
  }, [choice, ready, path]);

  function choose(value: Consent) {
    saveConsent(value);
    setChoice(readConsent(document.cookie));
    setEditing(false);
    // The opt-out flag stops the loaded tag immediately; reloading removes it.
    if (value === "rejected" && choice === "accepted") window.location.reload();
  }

  if (!ready) return null;
  if (choice && !editing && path !== "/privacidad") return null;
  if (choice && !editing) return <button type="button" className={styles.preferences} onClick={() => setEditing(true)}>Preferencias de cookies</button>;
  return <aside className={styles.banner} aria-label="Preferencias de cookies">
    <div>
      <strong>Cookies de análisis</strong>
      <p>Usamos Google Analytics para conocer las visitas y el uso de PAESSED. Es opcional y no afecta tu acceso. <Link href="/privacidad">Más información</Link>.</p>
    </div>
    <div className={styles.actions}>
      <button type="button" onClick={() => choose("rejected")}>Rechazar</button>
      <button type="button" onClick={() => choose("accepted")}>Aceptar</button>
    </div>
  </aside>;
}
