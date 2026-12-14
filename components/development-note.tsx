"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import styles from "./development-note.module.css";

const key = "paessed:development-note:hidden";

export function DevelopmentNote() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    try { setVisible(localStorage.getItem(key) !== "1"); }
    catch { setVisible(true); }
  }, []);
  if (!visible) return null;
  return <button type="button" className={styles.note} aria-label="Ocultar aviso de Paessed en desarrollo"
    onClick={() => {
      setVisible(false);
      try { localStorage.setItem(key, "1"); } catch { /* Dismiss for this visit. */ }
    }}>
    <span>En desarrollo<svg aria-hidden="true" viewBox="0 0 100 6" fill="none">
      <path d="M2 5Q36 0 98 2L68 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg></span>
    <X size={14} aria-hidden="true" />
  </button>;
}
