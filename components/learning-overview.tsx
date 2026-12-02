"use client";
import Link from "next/link";
import { ArrowRight, BookOpen, Flame, Route, Sparkles, Target, Trophy, Zap } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useLearning } from "@/components/learning/use-learning";
import { getLearningStats, hasCompletedInitialDiagnostic } from "@/lib/learning/engine";
import { M1_AXES, getM1Unit } from "@/lib/m1-curriculum";
import { DEFAULT_EXAMS } from "@/lib/default-exams";
import { useDevMode } from "@/components/dev-context";

export function LearningHome() {
  const { active: devMode } = useDevMode();
  const {state,profile,loading,error,refresh}=useLearning();
  const stats=state?getLearningStats(state):null;
  const next=state?.nodes.find(n=>n.state!=="completed");
  const diagnosticDone=devMode||!!state&&hasCompletedInitialDiagnostic(state);
  return <AppShell title="Inicio" eyebrow="Tu progreso M1">
    <header className="mb-8"><span className="inline-flex items-center gap-2 rounded-full bg-[var(--primary-soft)] px-3 py-2 text-xs font-extrabold text-[var(--primary)]"><Sparkles size={15}/>UN PASO MÁS CERCA</span><h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Tu próxima conquista empieza aquí.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">Practica con una ruta que se adapta a tus respuestas. Cada avance se guarda en este navegador.</p></header>
    {error&&<p role="alert" className="mb-4 rounded-xl border border-rose-300 p-4">{error}<button onClick={()=>void refresh()} className="soft-button ml-3 rounded-lg p-2">Reintentar</button></p>}
    {loading?<p role="status">Leyendo tu progreso…</p>:<>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">{[[Target,"Tu meta de hoy",`${stats?.today??0}/${stats?.goal??2} nodos`],[Flame,"Tu constancia",`${stats?.streak??0} días de racha`],[Zap,"Tu esfuerzo",`${stats?.xp??0} XP`]].map(([Icon,label,value])=>{const I=Icon as typeof Target;return <div key={String(label)} className="surface flex items-center gap-4 rounded-2xl p-5"><I size={24} className="text-[var(--primary)]"/><div><p className="text-xs text-[var(--muted)]">{String(label)}</p><p className="mt-1 text-xl font-extrabold">{String(value)}</p></div></div>;})}</div>
      <section className="surface-raised relative mb-8 overflow-hidden rounded-3xl border border-[var(--border)] p-6 sm:p-8"><Route className="absolute -right-6 -top-4 h-44 w-44 text-orange-500/10" strokeWidth={1}/><p className="text-xs font-extrabold uppercase tracking-widest text-[var(--primary)]">Tu siguiente paso</p><h2 className="relative mt-3 max-w-xl text-2xl font-extrabold">{!diagnosticDone?"Descubre tu punto de partida":getM1Unit(next?.unitId??"")?.name??"Tu ruta te espera"}</h2><p className="relative mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">{!diagnosticDone?"Un diagnóstico de 16 preguntas: una primera mirada a cada subeje, sin convertirla en una nota definitiva.":"Cinco preguntas para mantener tus bases y descubrir qué conviene reforzar."}</p><Link href="/app/aprender" className="tactile-primary relative mt-5 inline-flex min-h-12 items-center gap-3 rounded-xl px-6 text-sm font-extrabold">{diagnosticDone?"Continuar mi ruta":"Preparar mi ruta"}<ArrowRight size={18}/></Link></section>
      <h2 className="mb-4 text-xl font-extrabold">Así va tu dominio</h2><div className="grid gap-4 sm:grid-cols-2">{M1_AXES.map(axis=>{const p=profile?.axes.find(a=>a.axisId===axis.id);return <section key={axis.id} className="surface rounded-2xl p-5"><div className="flex items-start justify-between gap-3"><h3 className="text-sm font-extrabold">{axis.name}</h3><strong className={p?.calibrated?"text-[var(--secondary)]":"text-[var(--muted)]"}>{p?.percent==null?"—":`${Math.round(p.percent)}%`}</strong></div><p className="mt-3 text-xs leading-5 text-[var(--muted)]">{p?.calibrated?"Estimación de dominio":"En calibración · "+(p?.count??0)+"/15 respuestas originales"} · {p?.coveredUnits??0}/{axis.units.length} subejes observados</p><div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-3)]"><div className={"h-full rounded-full "+(p?.calibrated?"bg-[var(--secondary)]":"bg-slate-400")} style={{width:`${p?.percent??0}%`}}/></div></section>;})}</div>
      <section className="mt-8 grid gap-4 sm:grid-cols-2">{[[BookOpen,"Explora a tu ritmo","El mismo banco, con libertad para elegir qué practicar.","/app/playground"],[Trophy,"Practica un ensayo completo",`${DEFAULT_EXAMS.length} ensayos Gold disponibles, sin importar archivos.` ,"/app/ensayos"]].map(([Icon,title,text,href])=>{const I=Icon as typeof BookOpen;return <Link key={String(title)} href={String(href)} className="surface flex min-h-28 items-center gap-4 rounded-2xl p-5 hover:border-[var(--primary)]"><I size={26} className="shrink-0 text-[var(--secondary)]"/><div><h3 className="text-sm font-extrabold">{String(title)}</h3><p className="mt-2 text-xs leading-5 text-[var(--muted)]">{String(text)}</p></div><ArrowRight size={18} className="ml-auto shrink-0"/></Link>;})}</section>
    </>}
  </AppShell>;
}
