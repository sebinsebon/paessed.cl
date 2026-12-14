"use client";

import { AuthCard } from "./auth-form";
import { Modal } from "./modal";
import Link from "next/link";
import styles from "./auth-dialog.module.css";

export function AuthDialog({ mode = "login", diagnostic = false, accountsAvailable = true, onDismiss }: { mode?: "login" | "register"; diagnostic?: boolean; accountsAvailable?: boolean; onDismiss: () => void }) {
  return <Modal labelledBy="auth-title" onDismiss={onDismiss} className={styles.dialog}>
    <button type="button" onClick={onDismiss} className={styles.back}>← Volver</button>
    <AuthCard mode={mode} accountsAvailable={accountsAvailable} returnTo={diagnostic ? "/diagnostico" : undefined} introduction={diagnostic ? <p className={styles.explanation}>El diagnóstico usa 16 preguntas para conocer tus fortalezas y orientar tu ruta de M1. Crea tu cuenta o inicia sesión para guardar tu punto de partida.</p> : undefined} />
    {diagnostic && <Link href="/diagnostico" onClick={onDismiss} className={styles.later}>Hacer el diagnóstico como invitado</Link>}
    <button type="button" className={styles.later} onClick={onDismiss}>Más tarde</button>
  </Modal>;
}
