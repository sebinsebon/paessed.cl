"use client";

import { Brand } from "@/components/culpeo";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { ThemeToggle } from "@/components/theme-provider";
import { getSyncIdentity, guestDiagnosticHandoff, initializeSyncIdentity, readCompletedDiagnostic, readOnboardingStatus, submitGuestDiagnostic, synchronize, watchSyncIdentity } from "@/lib/sync/client";
import { useSyncIdentity } from "./use-sync-identity";
import { clearAccountDiagnosticDraft, readDiagnosticState, readLearningState } from "@/lib/learning/repository";
import type { OnboardingSubmission } from "@/lib/sync/contracts";
import styles from "./learning/diagnostic-flow.module.css";

export function OnboardingHandoff({ ownerId }: { ownerId: string }) {
  const router = useRouter();
  const diagnosticRequested = useSearchParams().get("diagnostico") === "1";
  const activeIdentity = useSyncIdentity();
  const ownsHandoff = activeIdentity.status === "verified" && activeIdentity.owner === ownerId;
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(true), [error, setError] = useState("");
  const inFlight = useRef(false);
  const load = useCallback(async (choice?: boolean) => {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true); setAsk(false); setError("");
    try {
      const identity = await initializeSyncIdentity();
      if (identity.owner !== ownerId) throw new Error("La sesión cambió. Vuelve a iniciar sesión para continuar.");
      const epoch = getSyncIdentity().epoch;
      const assertOwner = () => {
        const current = getSyncIdentity();
        if (current.status !== "verified" || current.epoch !== epoch || current.owner !== ownerId) {
          throw new Error("La sesión cambió. Vuelve a iniciar sesión para continuar.");
        }
      };
      assertOwner();
      const own = await readCompletedDiagnostic(ownerId);
      const value = own ?? await readCompletedDiagnostic();
      assertOwner();
      const destination = diagnosticRequested ? "/diagnostico" : "/app/inicio";
      if (!value) {
        // Keep a partial guest attempt in the guest store, as the dashboard does.
        if (diagnosticRequested && !(await readDiagnosticState(ownerId)).diagnostic) {
          const guest = (await readDiagnosticState()).diagnostic;
          if (guest && !guest.completedAt && !await guestDiagnosticHandoff(guest.id)) {
            assertOwner();
            router.replace("/diagnostico?invitado=1");
            return;
          }
        }
        assertOwner();
        router.replace(destination);
        return;
      }
      const id = value.diagnostic.id;
      let handoff = own ? undefined : await guestDiagnosticHandoff(id);
      assertOwner();
      if (handoff && (handoff.owner !== ownerId || handoff.confirmed)) { router.replace(destination); return; }
      // Save a manual choice before any network request that could fail.
      if (!own && choice !== undefined) handoff = await guestDiagnosticHandoff(id, { owner: ownerId, choice });
      if (handoff && handoff.owner !== ownerId) { router.replace(destination); return; }
      await synchronize(true);
      assertOwner();
      let status = await readOnboardingStatus(ownerId);
      assertOwner();
      let includeEvidence: OnboardingSubmission["includeEvidence"] = own ? true : handoff?.choice ?? "if-empty";
      const needsChoice = () => includeEvidence === "if-empty" && (status.hasEvidence || status.hasDiagnostic);
      if (!status.handledDiagnosticIds.includes(id)) {
        if (needsChoice()) { setAsk(true); return; }
        if (!own) {
          handoff = await guestDiagnosticHandoff(id, { owner: ownerId, choice: includeEvidence });
          if (handoff?.owner !== ownerId || handoff.confirmed) { router.replace(destination); return; }
          includeEvidence = handoff.choice;
        }
        status = await submitGuestDiagnostic(ownerId, { ...value, includeEvidence });
        if (!status.handledDiagnosticIds.includes(id)) {
          if (needsChoice()) { setAsk(true); return; }
          throw new Error("El servidor aún no confirmó tu diagnóstico.");
        }
      }
      const saved = await readLearningState(ownerId);
      assertOwner();
      if (saved.initialDiagnostic?.sourceId !== id && !saved.diagnosticHandoffs?.some(receipt => receipt.sourceId === id) && saved.diagnostic?.id !== id) {
        throw new Error("Tu cuenta recibió el diagnóstico. Falta actualizar el resultado en este dispositivo.");
      }
      if (own) await clearAccountDiagnosticDraft(ownerId);
      else await guestDiagnosticHandoff(id, { owner: ownerId, choice: includeEvidence, confirmed: true });
      router.replace((own || handoff?.choice === "if-empty") && saved.diagnostic?.completedAt ? "/diagnostico/resultado" : "/app/inicio");
    } catch (err) { setError(err instanceof Error ? err.message : "No se pudo preparar tu cuenta."); }
    finally { inFlight.current = false; setBusy(false); }
  }, [ownerId, router, diagnosticRequested]);
  useEffect(() => {
    const stop = watchSyncIdentity();
    void load();
    return stop;
  }, [load]);
  return <main className={styles.page}>
    <header className={styles.header}>
      <Link href="/" aria-label="Paessed, inicio" className={styles.logo}>
        <Brand />
      </Link>
      <ThemeToggle />
    </header>
    <div className={styles.content}><section className={styles.card} aria-busy={busy}>
      <h1 className={styles.title}>{ownsHandoff && ask ? "¿Sumar este diagnóstico a tu avance?" : error ? "Guardado pendiente" : "Preparando tu ruta"}</h1>
      {ownsHandoff && ask && <><p className={styles.description}>Puedes incorporar estas respuestas para orientar tus próximas prácticas.</p><p className={styles.footnote}>Se conservan tu ruta y tus sesiones. Las preguntas repetidas no suman dominio ni XP.</p>
        <div className={styles.stackedActions}>
          <button type="button" disabled={busy} className={`${styles.primary} tactile-primary`} onClick={() => void load(true)}>Sí, incorporar respuestas <ArrowRight size={17} /></button>
          <button type="button" disabled={busy} className={styles.secondary} onClick={() => void load(false)}>No, mantener mi dominio actual</button>
        </div></>}
      {busy && <p role="status" className={styles.status}>Revisando tu progreso…</p>}
      {error && <div className={styles.error} role="alert"><p>Tus respuestas siguen en este navegador. {error}</p><div className={styles.actions}><button type="button" disabled={busy} className={styles.secondary} onClick={() => void load()}>Reintentar</button><Link className={styles.textLink} href="/app/inicio">Volver a Inicio</Link></div></div>}
    </section></div>
  </main>;
}
