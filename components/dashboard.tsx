"use client";

import Link from "next/link";
import { Chest } from "./learning/reward";
import { StudyScene } from "./culpeo";
import { getLearningStats, hasCompletedInitialDiagnostic, localDate } from "@/lib/learning/engine";
import { getM1Unit } from "@/lib/m1-curriculum";
import { usePersistentAppShell } from "@/components/persistent-app-shell";
import { getM1UnitsForAxis, type M1AxisId, type M1UnitId } from "@/lib/m1-curriculum";
import { DEFAULT_EXAMS } from "@/lib/default-exams";
import { DEFAULT_QUESTION_INDEX } from "@/lib/learning/catalog";
import type { SavedDefaultExamSession } from "@/lib/learning/exam-repository";
import type { LearningProfile, LearningState } from "@/lib/learning/types";
import { Modal } from "./modal";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, ChartColumn, Check, ChevronRight, CircleHelp, Files, Hash, Shapes, Route, Sigma, CalendarDays, ChevronLeft, Triangle, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";

const MASTERY = {
  Dominado: { color: "#10b981", soft: "#ecfdf5", darkSoft: "#0b2a24" },
  Fuerte: { color: "#6366f1", soft: "#eef2ff", darkSoft: "#1d2048" },
  Regular: { color: "#eab308", soft: "#fefce8", darkSoft: "#332b0c" },
  "Débil": { color: "#f97316", soft: "#fff7ed", darkSoft: "#3a1d0d" },
  "Crítico": { color: "#ef4444", soft: "#fef2f2", darkSoft: "#35171b" },
  "Sin suficiente evidencia": { color: "#94a3b8", soft: "#f1f5f9", darkSoft: "#1e293b" },
} as const;

type MasteryState = keyof typeof MASTERY;
type Axis = {
  id: M1AxisId;
  name: string;
  shortName: string;
  state: MasteryState;
  percentage: number | null;
  correct: number;
  total: number;
  weakest: string;
  icon: ComponentType<{ className?: string; size?: number }>;
  evidence: string;
  units: Partial<Record<M1UnitId, { count: number }>>;
};

const axisDetails = [
  { id: "numeros", name: "Números", shortName: "Números", icon: Hash },
  { id: "algebra", name: "Álgebra y funciones", shortName: "Álgebra y funciones", icon: Sigma },
  { id: "geometria", name: "Geometría", shortName: "Geometría", icon: Triangle },
  { id: "datos", name: "Probabilidad y estadística", shortName: "Probabilidad y estadística", icon: ChartColumn },
] as const;

function masteryLevel(percent: number | null): MasteryState {
  if (percent === null) return "Sin suficiente evidencia";
  if (percent >= 85) return "Dominado";
  if (percent >= 75) return "Fuerte";
  if (percent >= 60) return "Regular";
  return percent >= 45 ? "Débil" : "Crítico";
}

function axisProgress(state: LearningState | null, profile: LearningProfile | null): Axis[] {
  return axisDetails.map(axis => {
    const evidence = profile?.axes.find(item => item.axisId === axis.id);
    const percentage = evidence?.calibrated ? Math.round(evidence.percent ?? 0) : null;
    const attempts = state?.attempts.filter(a => a.axisId === axis.id && a.eligible && !a.assisted) ?? [];
    const units = profile?.units.filter(unit => unit.axisId === axis.id && unit.percent !== null) ?? [];
    const weakest = [...units].sort((a, b) => a.percent! - b.percent!)[0];
    return { ...axis, percentage, state: masteryLevel(percentage),
      total: attempts.length, correct: attempts.filter(a => a.correct).length,
      evidence: `${evidence?.count ?? 0} respuestas elegibles`,
      weakest: percentage !== null && weakest ? getM1UnitsForAxis(axis.id).find(unit => unit.id === weakest.unitId)?.name ?? "" : "En calibración",
      units: Object.fromEntries(units.map(unit => [unit.unitId, { count: unit.count }])) };
  });
}

type CompletedExam = { id: string; title: string; href: string; date: string; answers: string };
function completedExams(sessions: Record<string, SavedDefaultExamSession>): CompletedExam[] {
  return Object.entries(sessions)
    .filter(([, session]) => session.completedAt)
    .sort(([, a], [, b]) => b.completedAt!.localeCompare(a.completedAt!))
    .flatMap(([id, session]) => {
      const exam = DEFAULT_EXAMS.find(item => item.id === id);
      if (!exam) return [];
      const answers = DEFAULT_QUESTION_INDEX.filter(question => question.examId === id)
        .map(question => !session.answers[question.id] ? "o" : session.answers[question.id] === question.correct ? "g" : "r").join("");
      return [{ id, title: exam.title, href: exam.href, answers,
        date: new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "short", timeZone: "America/Santiago" }).format(new Date(session.completedAt!)) }];
    });
}

function MasteryBadge({ state }: { state: MasteryState }) {
  const item = MASTERY[state];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-extrabold tracking-[.02em]"
      style={{
        color: item.color,
        borderColor: `color-mix(in srgb, ${item.color} 34%, transparent)`,
        background: `color-mix(in srgb, ${item.color} 11%, var(--surface))`,
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: item.color }} />
      {state}
    </span>
  );
}

function AxisModal({ axis, onClose }: { axis: Axis | null; onClose: () => void }) {
  if (!axis) return null;
  return <Modal labelledBy="axis-detail-title" onDismiss={onClose}>
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 id="axis-detail-title" tabIndex={-1} className="text-2xl font-extrabold">{axis.name}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <MasteryBadge state={axis.state} />
          <span className="text-xs text-[var(--muted)]">{axis.evidence}</span>
        </div>
      </div>
      <button type="button" aria-label="Cerrar detalle" onClick={onClose} className="soft-button grid h-9 w-9 shrink-0 place-items-center rounded-xl"><X size={18} /></button>
    </div>
    <p className="mt-5 text-sm text-[var(--muted)]">{axis.percentage === null
      ? "El dominio se estima cuando registras al menos 15 respuestas elegibles en este eje."
      : `Dominio estimado: ${axis.percentage}% · ${axis.correct} de ${axis.total} respuestas elegibles correctas.`}</p>
    <ul className="mt-4 grid gap-2">
      {getM1UnitsForAxis(axis.id).map(unit => {
        const progress = axis.units[unit.id];
        return <li key={unit.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs">
          <span className="font-bold">{unit.name}</span>
          <span className="shrink-0 text-[var(--muted)]">{progress ? `${progress.count} registradas` : "Sin evidencia"}</span>
        </li>;
      })}
    </ul>
    <Link href="/app/playground" className="tactile-primary mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-xs font-extrabold">
      Práctica libre <ArrowUpRight size={15} />
    </Link>
  </Modal>;
}

function Week({state}: {state: LearningState | null}) {
  const [month, setMonth] = useState<number | null>(null);
  const [selected, setSelected] = useState("");
  const today = localDate();
  const date = new Date(today + "T12:00:00Z");
  const offset = (date.getUTCDay() + 6) % 7;
  const days = new Set(state?.nodes.flatMap(node =>
    node.state === "completed" && node.completedAt ? [localDate(node.completedAt)] : []));
  const stats = state && getLearningStats(state);
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + (month ?? 0), 1));
  const count = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth()+1, 0)).getUTCDate();
  const totals = new Map<string, number>();
  for (const node of state?.nodes ?? []) if (node.completedAt && node.state === "completed") {
    const key = localDate(node.completedAt);
    totals.set(key, (totals.get(key) ?? 0) + 1);
  }
  return <section className="study-week" id="tour-progress">
    <div className="study-heading"><h2>Esta semana</h2>
      <button aria-label="Ver actividad mensual" title="Ver mes" onClick={()=>{setMonth(0);setSelected(today)}}><CalendarDays size={19}/></button>
      {month !== null && <Modal labelledBy="activity-title" onDismiss={()=>setMonth(null)}>
        <div className="study-heading"><h2 id="activity-title" tabIndex={-1}>Actividad mensual</h2><button aria-label="Cerrar calendario" onClick={()=>setMonth(null)}><X size={20}/></button></div>
        <div className="month-nav">
          <button aria-label="Mes anterior" onClick={()=>{setMonth(month-1);setSelected("")}}><ChevronLeft/></button>
          {start.toLocaleDateString("es-CL",{month:"long",year:"numeric",timeZone:"UTC"})}
          <button aria-label="Mes siguiente" disabled={month===0} onClick={()=>{setMonth(month+1);setSelected("")}}><ChevronRight/></button>
        </div>
        <div className="month-grid">
          {Array.from("LMMJVSD",(letter,i)=><span key={i}>{letter}</span>)}
          {Array.from({length:count},(_,i)=>{
            const key=start.toISOString().slice(0,8)+String(i+1).padStart(2,"0");
            const total=totals.get(key) ?? 0;
            return <button key={key} style={{gridColumnStart:i===0?(start.getUTCDay()+6)%7+1:undefined}}
              aria-pressed={selected===key} disabled={key>today} data-level={Math.min(total,3)}
              aria-label={`${i+1}, ${total} sesiones`} onClick={()=>setSelected(key)}>{i+1}</button>
          })}
        </div>
        <p aria-live="polite" className="mt-5 text-sm">{selected ? `Día ${Number(selected.slice(-2))} · ${totals.get(selected) ?? 0} ${totals.get(selected)===1?"sesión":"sesiones"}` : "Selecciona un día"}</p>
        <div className="month-key">Sesiones <i/>0<i/>1<i/>2<i/>3+</div>
      </Modal>}
    </div>
    <div className="week-summary"><strong>{[...totals.entries()].filter(([key])=>{const distance=(Date.parse(today)-Date.parse(key))/86400000;return distance>=0 && distance<=offset}).reduce((sum,[,value])=>sum+value,0)}</strong> sesiones</div>
    <ol>
      {["L","M","M","J","V","S","D"].map((letter, index) => {
        const day = new Date(date);
        day.setUTCDate(date.getUTCDate() - offset + index);
        const key = day.toISOString().slice(0, 10);
        const done = days.has(key);
        return <li key={key} aria-current={key === today ? "date" : undefined} data-done={done}
          aria-label={key + (done ? ", sesión completada" : "")}>
          <i className="week-bar" title={`${totals.get(key)??0} sesiones`}><i style={{height:Math.min(100,(totals.get(key)??0)*30)+"%"}}/></i>{letter}<span>{day.getUTCDate()}</span>
        </li>;
      })}
    </ol>
    <Link className="study-goal" href="/app/perfil#meta">
      Meta diaria
      <span>{stats ? `${stats.today} / ${stats.goal} ${stats.goal === 1 ? "sesión" : "sesiones"}` : "–"}</span>
    </Link>
    <div className="study-meter"><span style={{width: stats ? Math.min(100, stats.today / stats.goal * 100) + "%" : 0}} /></div>
  </section>;
}

const tourSteps = [
  { key: "mission", title: "Tu ruta", body: "El diagnóstico elige los temas de tus próximas sesiones de cinco preguntas." },
  { key: "domains", title: "Progreso por eje", body: "Abre un eje para ver qué temas has practicado y cuántas respuestas llevas." },
  { key: "progress", title: "Actividad semanal", body: "Cada día con una sesión completa suma a tu racha. Puedes cambiar tu meta en el perfil." },
  { key: "learn", title: "Práctica libre", body: "Elige preguntas por año, eje o tema. También puedes revisar las que guardaste." },
  { key: "exams", title: "Ensayos", body: "Resuelve una prueba completa, importa un archivo o revisa tus resultados." },
];

function getVisibleTourTarget(key: string): HTMLElement | null {
  return Array.from(document.querySelectorAll<HTMLElement>(`[id="tour-${key}"]`))
    .find((element) => element.getClientRects().length > 0) ?? null;
}

type TourSpotlight = {
  top: number;
  bottom: number;
  left: number;
  right: number;
  viewportWidth: number;
  viewportHeight: number;
};

function Tour({ open, step, setStep, close }: { open: boolean; step: number; setStep: (n: number) => void; close: () => void }) {
  const reducedMotion = useReducedMotion();
  const [spotlight, setSpotlight] = useState<TourSpotlight | null>(null);

  // A viewport-level cutout avoids z-index/stacking-context problems inside the
  // dashboard grids, and follows the target during smooth scrolling.
  useEffect(() => {
    if (!open) {
      setSpotlight(null);
      return;
    }

    const target = getVisibleTourTarget(tourSteps[step].key);
    let frame = 0;
    const measure = () => {
      if (!target || !target.getClientRects().length) {
        setSpotlight(null);
        return;
      }
      const rect = target.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const clampX = (value: number) => Math.max(0, Math.min(viewportWidth, value));
      const clampY = (value: number) => Math.max(0, Math.min(viewportHeight, value));
      const padding = 7;
      setSpotlight({
        top: clampY(rect.top - padding),
        bottom: clampY(rect.bottom + padding),
        left: clampX(rect.left - padding),
        right: clampX(rect.right + padding),
        viewportWidth,
        viewportHeight,
      });
    };
    const scheduleMeasure = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(measure);
    };

    scheduleMeasure();
    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", scheduleMeasure);
    const observer = new ResizeObserver(scheduleMeasure);
    if (target) observer.observe(target);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
      observer.disconnect();
    };
  }, [open, step]);

  if (!open) return null;
  const item = tourSteps[step];
  const dimmer = "absolute bg-black/60 backdrop-blur-[1px] pointer-events-auto";

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden="true">
        {spotlight ? (
          <>
            <div className={dimmer} style={{ top: 0, left: 0, width: "100%", height: spotlight.top }} />
            <div className={dimmer} style={{ top: spotlight.bottom, left: 0, width: "100%", bottom: 0 }} />
            <div className={dimmer} style={{ top: spotlight.top, left: 0, width: spotlight.left, height: spotlight.bottom - spotlight.top }} />
            <div className={dimmer} style={{ top: spotlight.top, left: spotlight.right, right: 0, height: spotlight.bottom - spotlight.top }} />
          </>
        ) : (
          <div className={dimmer + " inset-0"} />
        )}
      </div>
      {spotlight && (
        <motion.div
          key={item.key}
          aria-hidden="true"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reducedMotion ? 0 : .16, ease: "easeOut" }}
          className="pointer-events-none fixed z-[85] rounded-[10px]"
          style={{
            top: spotlight.top,
            left: spotlight.left,
            width: Math.max(0, spotlight.right - spotlight.left),
            height: Math.max(0, spotlight.bottom - spotlight.top),
            outline: "3px solid var(--primary)",
            outlineOffset: 0,
          }}
        />
      )}
      <motion.div
        data-tour-panel
        layout="position"
        initial={reducedMotion ? false : { opacity: 0, y: 10, scale: .99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          layout: { duration: reducedMotion ? 0 : .32, ease: [.22, 1, .36, 1] },
          opacity: { duration: reducedMotion ? 0 : .18, ease: "easeOut" },
          y: { duration: reducedMotion ? 0 : .28, ease: [.22, 1, .36, 1] },
          scale: { duration: reducedMotion ? 0 : .28, ease: [.22, 1, .36, 1] },
        }}
        className={`surface-raised fixed left-1/2 z-[110] w-[calc(100%-28px)] max-w-lg -translate-x-1/2 rounded-2xl p-4 sm:p-5 ${
          step === tourSteps.length - 1
            ? "top-[84px] bottom-auto max-h-[calc(100dvh-104px)] overflow-y-auto"
            : "bottom-6"
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]"><CircleHelp size={17} /></div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold uppercase tracking-[.12em] text-[var(--muted)]">Guía rápida · {step + 1}/{tourSteps.length}</div>
            <h3 className="mt-1 text-base font-extrabold">{item.title}</h3>
            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{item.body}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <button onClick={close} className="text-xs font-extrabold text-[var(--muted)] hover:text-[var(--text)]">Omitir recorrido</button>
          <div className="flex gap-2">
            {step > 0 && <button onClick={() => setStep(step - 1)} className="soft-button rounded-lg px-3 py-2 text-xs font-extrabold">Atrás</button>}
            <button onClick={() => step === tourSteps.length - 1 ? close() : setStep(step + 1)} className="tactile-primary rounded-lg px-4 py-2 text-xs font-extrabold">{step === tourSteps.length - 1 ? "Entendido" : "Siguiente"}</button>
          </div>
        </div>
      </motion.div>
    </>
  );
}

export function Dashboard({ diagnostic, state, profile, examSessions, learningLoading, learningError, notice, neutral }: {
  neutral?: boolean;
  learningLoading: boolean;
  learningError: string;
  notice?: React.ReactNode;
  diagnostic?: { answered: number; pendingSave: boolean; href: string }; state: LearningState | null; profile: LearningProfile | null;
  examSessions?: Record<string, SavedDefaultExamSession>;
}) {
  const axes = useMemo(() => axisProgress(state, profile), [state, profile]);
  const completed = useMemo(() => examSessions && completedExams(examSessions), [examSessions]);
  const { registerTour } = usePersistentAppShell();
  const [recentOpen,setRecentOpen] = useState(false);
  const [selectedAxis, setSelectedAxis] = useState<Axis | null>(null);
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  // Only remember scrollY during the tour; no extra listeners or storage.
  const tourOrigin = useRef<number | null>(null);
  const startTour = () => {
    if (tourOrigin.current === null) tourOrigin.current = window.scrollY;
    setTourStep(0);
    setTourOpen(true);
  };

  // The persistent top bar calls the currently-mounted dashboard tour.
  useEffect(() => registerTour(startTour), [registerTour, startTour]);

  const closeTour = () => {
    const returnTo = tourOrigin.current;
    tourOrigin.current = null;
    setTourOpen(false);
    setTourStep(0);
    // Wait until temporary tour-only padding/overlay are removed.
    if (returnTo !== null) {
      window.requestAnimationFrame(() => {
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: returnTo, behavior: reducedMotion ? "auto" : "smooth" });
      });
    }
  };

  // Keep the focused section clear of the tour panel. A cancellable, consistent
  // eased scroll is smoother than the browser-dependent native smooth scroll.
  useEffect(() => {
    if (!tourOpen) {
      return;
    }

    let scrollFrame = 0;
    let setupFrame = window.requestAnimationFrame(() => {
      const key = tourSteps[tourStep].key;
      const focusedTarget = getVisibleTourTarget(key);
      if (!focusedTarget) return;

      const rect = focusedTarget.getBoundingClientRect();
      const headerBottom = 16;
      const panel = document.querySelector<HTMLElement>("[data-tour-panel]");
      const panelHeight = panel?.offsetHeight ?? 0;
      const settledBottomPanelTop = window.innerHeight - 24 - panelHeight;
      const lastStep = tourStep === tourSteps.length - 1;
      const desiredTop = lastStep
        ? Math.max(headerBottom, 84 + panelHeight + 22)
        : (() => {
            const freeBottom = Math.max(headerBottom + 120, Math.min(window.innerHeight - 16, settledBottomPanelTop - 20));
            const freeHeight = Math.max(0, freeBottom - headerBottom);
            return headerBottom + Math.max(0, (freeHeight - rect.height) / 2);
          })();

      const startY = window.scrollY;
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const plannedDestination = Math.min(maxY, Math.max(0, startY + rect.top - desiredTop));
      const destination = plannedDestination;
      const distance = destination - startY;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reducedMotion || Math.abs(distance) < 2) {
        window.scrollTo({ top: destination, behavior: "instant" });
        return;
      }

      const duration = 420;
      let startedAt: number | null = null;
      const animateScroll = (time: number) => {
        if (startedAt === null) startedAt = time;
        const progress = Math.min(1, (time - startedAt) / duration);
        const eased = progress < .5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        window.scrollTo({ top: startY + distance * eased, behavior: "instant" });
        if (progress < 1) scrollFrame = window.requestAnimationFrame(animateScroll);
      };
      scrollFrame = window.requestAnimationFrame(animateScroll);
    });

    return () => {
      window.cancelAnimationFrame(setupFrame);
      window.cancelAnimationFrame(scrollFrame);
    };
  }, [tourOpen, tourStep]);

  const ready = state && hasCompletedInitialDiagnostic(state) && !diagnostic?.pendingSave;
  const next = ready && state.nodes.find(node => node.state !== "completed");
  const saving = diagnostic?.pendingSave;
  const answered = diagnostic?.answered ?? 0;
  const title = ready ? next ? getM1Unit(next.unitId)?.name : "Ruta al día" : "Tu diagnóstico M1";
  const description = ready ? next ? "5 preguntas y una revisión de tus errores." : "Revisa las sesiones que completaste."
    : saving ? "Guarda tus respuestas para empezar tu ruta." : answered ? `${answered} de 16 preguntas respondidas.` : "16 preguntas para medir tu nivel en cada eje.";
  const completedCount = state?.nodes.filter(n=>n.state==="completed").length ?? 0;
  const cta = ready ? "Ver mi ruta" : saving ? "Guardar diagnóstico" : answered ? "Retomar diagnóstico" : "Empezar diagnóstico";
  return (
    <MotionConfig reducedMotion="user"><div className="paessed-home">
      <main className="lg:pl-[var(--sidebar-width)] transition-[padding-left] duration-200">
        <div className="study-width study-content" style={tourOpen ? { paddingBottom: "45vh" } : undefined}>
          {notice}
          <section id="tour-mission" className="study-hero" aria-busy={learningLoading}>
            {ready && next ? <Link className="home-stage" href="/app/aprender">
              <div>Tramo {Math.floor(next.position/7)+1} · {completedCount%7} de 7 sesiones</div>
              <div>{Array.from({length:7},(_,i)=><span key={i} data-current={i===completedCount%7} data-done={i<completedCount%7}>{i<completedCount%7?<Check size={16}/>:Math.floor(next.position/7)*7+i+1}</span>)}<Chest earned={false}/></div>
              <small>{completedCount} sesiones completadas</small>
            </Link> : <StudyScene />}
            <div className="study-copy">
              {ready && next && <strong className="session-caption">Sesión {next.position+1} · {axes.find(a=>a.id===next.axisId)?.name}</strong>}
              <h1>{learningLoading || learningError ? "Matemática M1" : title}</h1>
              <p>{learningLoading ? "Cargando tu avance…" : learningError || description}</p>
              {!learningLoading && !learningError && <Link className="tactile-primary study-cta" aria-label={cta} href={ready ? "/app/aprender" : diagnostic?.href ?? "/diagnostico"}>
                {ready ? cta : <span>{saving ? "Guardar" : answered ? "Retomar" : "Empezar"}<span className="hidden sm:inline"> diagnóstico</span></span>}
              </Link>}
            </div>
          </section>
          <div className="study-columns">
            <section id="tour-domains">
              <div className="study-heading">
                <h2>Progreso por eje</h2>
                {ready && state.diagnostic?.completedAt && <Link href="/diagnostico/resultado">Ver diagnóstico <ArrowUpRight size={15}/></Link>}
              </div>
              {axes.map(({icon: Icon, ...axis}, index) => {
                const count = profile?.axes.find(item => item.axisId === axis.id)?.count ?? 0;
                const percent = axis.percentage;
                return <button key={axis.id} className="study-axis" data-axis={axis.id} disabled={learningLoading}
                  onClick={() => setSelectedAxis(axes[index])}>
                  <span className="study-symbol"><Icon size={22}/></span>
                  <span className="study-axis-info">
                    <span>{axis.name}</span>
                    <small>{neutral ? "–" : percent !== null ? percent + "%" : count + " / 15"}</small>
                    <span className="study-meter" data-pending={percent===null}><span style={{width: (percent ?? 0) + "%"}}/></span>
                  </span>
                  <ChevronRight size={17}/>
                </button>;
              })}
            </section>
            <div>
              <Week state={state} />

            </div>
          </div>
              <div className="study-shortcuts">
                <Link id="tour-learn" href="/app/playground"><Shapes size={20}/>Práctica libre
                  <svg aria-hidden="true" viewBox="0 0 180 110" className="shortcut-art">
                    <g transform="rotate(-15 95 56)"><path d="M30 93L91 12l60 81Z"/><circle cx="90" cy="65" r="29"/><path d="M30 93l122-40M91 12v81" strokeDasharray="4 5"/><path d="M28 93h125" strokeWidth="3"/></g>
                  </svg></Link>
                <div className="exam-shortcut"><Link id="tour-exams" href="/app/ensayos"><Files size={20}/>Ensayos
                  <svg aria-hidden="true" viewBox="0 0 180 110" className="shortcut-art">
                    <g transform="rotate(14 92 55)"><path d="M44 24H32v98h86v-9M49 12h86v106H49Z"/><path d="M62 27h40" strokeWidth="4"/>
                    {[43,62,81,100].map((y,i)=><g key={y}>{[0,1,2,3].map(j=><circle key={j} cx={64+j*18} cy={y} r="5" fill={j===[1,3,0,2][i]?"currentColor":"none"}/>)}</g>)}</g>
                  </svg></Link>
                {!!completed?.length && <button onClick={()=>setRecentOpen(true)}>Últimos ensayos</button>}</div>
              </div>
          {recentOpen && !!completed?.length && <Modal labelledBy="recent-title" onDismiss={()=>setRecentOpen(false)}><section className="study-recent">
            <div className="study-heading"><h2 id="recent-title" tabIndex={-1}>Últimos ensayos</h2><button aria-label="Cerrar" onClick={()=>setRecentOpen(false)}><X size={18}/></button><Link href="/app/ensayos">Ver todos <ArrowRight size={15}/></Link></div>
            {completed.slice(0, 3).map(exam => <Link key={exam.id} href={exam.href}>
              <strong>{exam.title}</strong><span>{exam.date}</span>
              <span>{exam.answers.split("g").length - 1} / {exam.answers.length} correctas</span><ChevronRight size={17}/>
            </Link>)}
          </section></Modal>}
        </div>
      </main>

      <AxisModal axis={learningLoading ? null : selectedAxis} onClose={() => setSelectedAxis(null)} />
      <Tour open={tourOpen} step={tourStep} setStep={setTourStep} close={closeTour} />
    </div></MotionConfig>
  );
}
