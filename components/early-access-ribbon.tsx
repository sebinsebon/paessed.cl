"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import styles from "./early-access-ribbon.module.css";

const storageKey = "paessed-early-access-dismissed-v1";
const dismissEvent = "paessed-early-access-dismissed";

export function EarlyAccessRibbon({ dashboard = false }: { dashboard?: boolean }) {
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const sync = () => {
      try { if (localStorage.getItem(storageKey) === "1") setDismissed(true); } catch {}
    };
    const dismiss = () => setDismissed(true);
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(dismissEvent, dismiss);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(dismissEvent, dismiss);
    };
  }, []);
  if (dismissed) return null;

  const close = () => {
    setDismissed(true);
    try { localStorage.setItem(storageKey, "1"); } catch {}
    window.dispatchEvent(new Event(dismissEvent));
  };

  return <aside className={`${styles.ribbon} ${dashboard ? styles.dashboard : ""}`} aria-label="Acceso anticipado de PAESSED">
    <p><strong>Acceso anticipado</strong><span>PAESSED está en desarrollo.</span></p>
    <button type="button" className={styles.close} onClick={close} aria-label="Cerrar aviso de acceso anticipado"><X size={17} strokeWidth={2.5} aria-hidden="true" /></button>
  </aside>;
}
