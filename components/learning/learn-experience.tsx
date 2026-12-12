"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import type { DailyGoal, LearningAction, LearningState } from "@/lib/learning/types";
import { useLearning } from "./use-learning";
import { LearnSkeleton } from "@/components/page-skeletons";
import { PendingLabel } from "@/components/loading-state";
import { LearningError } from "./question-card";
import { NodeSession } from "./node-session";
import { LearningRouteDashboard } from "./route/learning-route";
import { hasCompletedInitialDiagnostic } from "@/lib/learning/engine";
import { useDevMode } from "@/components/dev-context";
import styles from "./learning.module.css";

type Dispatch = (action: LearningAction) => Promise<LearningState | null>;

export function LearnExperience() {
  const { active: devMode } = useDevMode();
  const learning = useLearning();
  const [openNode, setOpenNode] = useState<string | null>(null);
  const [closedNode, setClosedNode] = useState<string | null>(null);
  const active = learning.state?.nodes.find((node) => node.id === openNode);
  if (active) return <AppShell title="Tu sesión de aprendizaje" immersive><div className={`${styles.root} h-full`}><NodeSession key={active.id} node={active} state={learning.state!} catalog={learning.catalog} dispatch={learning.dispatch} error={learning.error} onClose={() => { setOpenNode(null); setClosedNode(active.id); }} /></div></AppShell>;
  return <AppShell title="Aprender" eyebrow="Tu ruta M1"><div className={styles.root}>
    {learning.error && <LearningError message={learning.error} retry={() => void learning.refresh()} />}
    {learning.loading ? <LearnSkeleton /> : !learning.state ? null : !learning.catalog.length ? <EmptyBank /> : !devMode && !learning.state.diagnostic && !hasCompletedInitialDiagnostic(learning.state) ? <LearningSetup state={learning.state} dispatch={learning.dispatch} /> : <LearningRouteDashboard state={learning.state} profile={learning.profile} onOpen={setOpenNode} closedNode={closedNode} dispatch={learning.dispatch} />}
  </div></AppShell>;
}

function EmptyBank() {
  return <section className={`${styles.card} mx-auto mt-10 max-w-xl text-center`}><BookOpen size={36} className="mx-auto mb-5 text-[var(--primary)]" /><h1 className="text-2xl font-extrabold paessed-section-title-entry">Tu banco todavía está vacío</h1><p className={`${styles.muted} my-4`}>Aprender necesita preguntas M1 con subeje y clave verificada. Revisa los ensayos disponibles para construir tu ruta.</p><Link className={styles.primary} href="/app/ensayos">Ver mis ensayos <ArrowRight size={17} /></Link></section>;
}

export function LearningSetup({ state, dispatch, onContinue }: { state: LearningState; dispatch: Dispatch; onContinue?: () => void }) {
  const [goal, setGoal] = useState<DailyGoal>(state.goal);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const choose = async () => {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    try {
      const saved = await dispatch({ type: "set-goal", goal });
      if (saved) { if (onContinue) onContinue(); else window.location.assign("/diagnostico"); }
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };
  return <section className="study-setup">
    <h1>Aprender</h1>
    <p>Selecciona tu meta diaria. Puedes cambiarla en tu perfil.</p>
    <h2 className="mt-8 text-sm font-bold">Primer tramo · 7 sesiones</h2>
    <ol className="route-preview" aria-label="Primer tramo de aprendizaje">
      {Array.from({length:7},(_,i)=><li key={i} data-active={i<goal}>{i+1}</li>)}
    </ol>
    <fieldset>
      <legend className="sr-only">Meta diaria</legend>
      {([1, 2, 3] as DailyGoal[]).map(value =>
        <button key={value} type="button" aria-pressed={goal === value} onClick={() => setGoal(value)}>
          <span className="study-steps" aria-hidden>{[1,2,3].map(i => <i key={i} data-lit={i <= value}/>)}</span>
          <strong>{value} {value === 1 ? "sesión" : "sesiones"}</strong>
          <small>{value * 5} preguntas</small>
          <span className="study-radio" />
        </button>)}
    </fieldset>
    <button className="tactile-primary study-cta" disabled={busy} onClick={() => void choose()}>
      <PendingLabel pending={busy} label="Guardando…">Ir al diagnóstico</PendingLabel>
    </button>
  </section>;
}
