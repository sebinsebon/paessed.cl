"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { initializeSyncIdentity } from "@/lib/sync/client";
import { OnboardingHandoff } from "./onboarding-handoff";

export function DevWelcome() {
  const router = useRouter();
  const diagnosticRequested = useSearchParams().get("diagnostico") === "1";
  const [owner, setOwner] = useState<string | null>(null), [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    void (async () => {
      const identity = await initializeSyncIdentity();
      if (!live) return;
      if (!identity.owner) { router.replace(diagnosticRequested ? "/diagnostico" : "/app/inicio"); return; }
      if (live) setOwner(identity.owner);
    })().catch(failure => { if (live) setError(failure instanceof Error ? failure.message : "No se pudo preparar la cuenta de prueba."); });
    return () => { live = false; };
  }, [router, diagnosticRequested]);
  if (error) return <main className="mx-auto max-w-lg px-6 py-20" role="alert"><p>{error}</p><a className="mt-4 inline-block text-[var(--primary)]" href="/login">Volver al acceso</a></main>;
  return owner ? <OnboardingHandoff ownerId={owner} /> : <p role="status" className="p-8 text-center text-[var(--muted)]">Preparando tu cuenta de prueba…</p>;
}
