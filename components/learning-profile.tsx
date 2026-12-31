"use client";

import { SupportLink } from "./support-link";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MotionConfig, motion } from "motion/react";
import { ArrowUpRight, BarChart3, Waypoints, Database, Flag, Moon, Settings2, Sun, Zap } from "lucide-react";
import { AppShell } from "./app-shell";
import { PageHeadingTransition } from "./app-page-transition";
import { AccountPanel } from "./account-panel";
import { useLearning } from "./learning/use-learning";
import { LocalStorageDashboard } from "./local-storage-dashboard";
import { ProfileSectionsSkeleton } from "./page-skeletons";
import { usePersistentAppShell } from "./persistent-app-shell";
import { ProfileAvatar } from "./profile-avatar";
import { useDevMode } from "./dev-context";
import { useStreakStats } from "./profile-streak";
import { useAccount } from "./use-account";
import { getLearningStats } from "@/lib/learning/engine";
import { M1_AXES } from "@/lib/m1-curriculum";
import styles from "./profile.module.css";

const sections = [
  { id: "progreso", title: "Mi progreso", icon: BarChart3, href: "/app/perfil" },
  { id: "cuenta", title: "Ajustes", icon: Settings2, href: "/app/perfil?seccion=cuenta" },
  { id: "datos", title: "Datos locales", icon: Database, href: "/app/perfil?seccion=datos" },
] as const;


function StudyProgress({ learning, stats }: {
  learning: ReturnType<typeof useLearning>;
  stats: ReturnType<typeof getLearningStats> | null;
}) {
  const streak = useStreakStats();
  if (learning.error) return <p role="alert" className="surface rounded-2xl p-5">{learning.error} <button onClick={() => void learning.refresh()} className="soft-button rounded-lg px-3 py-2">Reintentar</button></p>;
  if (learning.loading || !learning.state || !stats) return <ProfileSectionsSkeleton />;
  const { state } = learning;
  const metrics = [
    { title: "XP ganados", value: streak.xp ?? stats.xp, icon: Zap, color: "text-[#e7ae38] fill-current" },
    { title: "Sesiones completadas", value: state.nodes.filter(node => node.state === "completed").length, icon: Waypoints, color: "text-[var(--muted)]" },
  ];
  return <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
    <section aria-label="Tu actividad" className="surface overflow-hidden rounded-2xl lg:col-span-2">
      <dl className="grid grid-cols-2 divide-x divide-[var(--border)]">
        {metrics.map(({ title, value, icon: Icon, color }) => <div key={title} className="flex min-w-0 flex-col items-start px-3 py-4 sm:px-6">
          <dt className="order-2 mt-1 text-xs font-semibold text-[var(--muted)]">{title}</dt>
          <dd className="flex flex-wrap items-center gap-2 text-2xl font-extrabold leading-none tracking-tight tabular-nums sm:text-3xl">
            <Icon size={18} aria-hidden className={color} />{value.toLocaleString("es-CL")}
          </dd>
        </div>)}
      </dl>
    </section>
    <section className="surface rounded-2xl p-5 sm:p-6">
      <h2 className="text-xl font-extrabold tracking-tight">Dominio por eje</h2>
      <p className="mt-1 text-xs leading-5 text-[var(--muted)]">Cada eje necesita 15 respuestas originales para estimar tu dominio.</p>
      <dl className="mt-3 divide-y divide-[var(--border)]">
        {M1_AXES.map(axis => {
          const item = learning.profile?.axes.find(entry => entry.axisId === axis.id);
          const percent = item?.calibrated ? item.percent : null;
          const calibrated = percent != null;
          const value = calibrated ? Math.round(percent) : item?.count ?? 0;
          return <div key={axis.id} data-axis={axis.id} className="py-3">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[13px] font-bold">{axis.name}</dt>
              <dd className="shrink-0 text-xs font-semibold tabular-nums text-[var(--muted)]">{calibrated ? value + "%" : value + "/15"}</dd>
            </div>
            <div aria-hidden className="mt-2 study-meter" data-pending={!calibrated}>
              <span style={{width:(calibrated?value:Math.min(100,value / 15 * 100))+"%"}}/>
            </div>
          </div>;
        })}
      </dl>
    </section>
    <section id="meta" className="surface flex flex-col items-start rounded-2xl p-5 sm:p-6">
      <div className="flex items-center gap-2"><h2 className="text-xl font-extrabold tracking-tight">Meta diaria</h2></div>
      <p className="mt-4 text-sm"><strong className="text-2xl font-extrabold tabular-nums">{stats.today} / {stats.goal}</strong> sesiones hoy</p>
      <div aria-hidden className="mt-3 flex w-full max-w-56 gap-1.5">
        {Array.from({ length: stats.goal }, (_, index) => <motion.span layout key={index} className={`h-1.5 flex-1 rounded-full transition-colors ${index < stats.today ? "bg-[var(--primary)]" : "bg-[var(--surface-3)]"}`} />)}
      </div>
      <fieldset className="mt-5">
        <legend className="text-xs font-bold text-[var(--muted)]">Sesiones al día</legend>
        <div className="mt-2 flex flex-wrap gap-1.5">{([1, 2, 3] as const).map(goal => {
          const selected = (state.pendingGoal?.goal ?? stats.goal) === goal;
          return <motion.button key={goal} type="button" aria-pressed={selected} whileTap={{ scale: .94 }}
            className="relative isolate min-h-11 rounded-full border border-[var(--border)] px-3 text-sm font-bold transition-colors hover:bg-[var(--surface-2)] aria-pressed:border-transparent aria-pressed:text-orange-800 [html.dark_&]:aria-pressed:text-orange-300"
            onClick={() => void learning.dispatch({ type: "set-goal", goal })}>
            {selected && <motion.span layoutId="profile-goal-selection" aria-hidden="true" transition={{ type: "spring", stiffness: 410, damping: 30 }}
              className="pointer-events-none absolute -inset-px -z-10 rounded-full border border-orange-400 bg-[var(--primary-soft)]" />}
            {goal} {goal === 1 ? "sesión" : "sesiones"}
          </motion.button>;
        })}</div>
      </fieldset>
      {state.pendingGoal && <p role="status" className={`${styles.panelEnter} mt-2 text-xs text-[var(--muted)]`}>Tu nueva meta comienza mañana.</p>}
      <div className="mt-auto pt-5"><Link href="/app/aprender" className="soft-button inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold">Ir a Aprender <ArrowUpRight size={15} aria-hidden /></Link></div>
    </section>
  </div>;
}

export function LearningProfilePage() {
  const { local } = useDevMode();
  const params = useSearchParams();
  const section = sections.find(item => item.id === params.get("seccion")) ?? sections[0];
  const { account } = useAccount();
  const name = account?.user ? account.profile?.displayName?.trim() : "";
  const { dark, setDark } = usePersistentAppShell();
  const learning = useLearning();
  const stats = learning.state && !learning.error ? getLearningStats(learning.state) : null;
  return <MotionConfig reducedMotion="user"><AppShell title="Perfil">
    <div className="mx-auto max-w-[1040px]">
      <header>
        <div className={styles.coverContent}>
          <div className={styles.profileIdentity}>
            <ProfileAvatar name={name} large />
            <div className="min-w-0">
              <p className="mb-1 text-xs font-bold text-[var(--muted)]">{local ? "Perfil local" : "Mi perfil"}</p>
              <PageHeadingTransition><h1 className="break-words text-[24px] font-extrabold leading-tight tracking-[-.04em] sm:text-4xl">{name || "Mi perfil"}</h1></PageHeadingTransition>
            </div>
          </div>
          <div className="study-profile-days">{stats?.streak ?? "–"} {stats?.streak === 1 ? "día" : "días"} de racha</div>
        </div>
      </header>
      <nav aria-label="Secciones del perfil" className="profile-tabs my-4 flex gap-1 p-1 sm:my-5">
        {sections.map(({ id, title, icon: Icon, href }) => <Link key={id} href={href} scroll={false} aria-current={id === section.id ? "page" : undefined}
          className="relative isolate inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full px-1 text-xs font-bold text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)] aria-[current=page]:text-[var(--text)] sm:flex-none sm:gap-2 sm:px-4 sm:text-sm">
          <Icon size={16} aria-hidden />{title}
          {id === section.id && <motion.span layoutId="profile-section-indicator" aria-hidden="true" transition={{ type: "spring", stiffness: 390, damping: 32 }}
            className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-[var(--primary-soft)] ring-1 ring-inset ring-[var(--primary)]/25" />}
        </Link>)}
      </nav>
      <div key={section.id} className={styles.panelEnter}>
      {section.id === "progreso" && <StudyProgress learning={learning} stats={stats} />}
      {section.id === "cuenta" && <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {local ? <section className="surface rounded-2xl p-6">
          <h2 className="text-lg font-extrabold">Perfil local</h2>
          <p className="my-3 text-sm text-[var(--muted)]">Tu avance se guarda en este navegador. Descarga una copia antes de cambiar de equipo o borrar los datos del sitio.</p>
          <Link className="text-sm font-bold text-[var(--primary-accent)]" href="/app/perfil?seccion=datos">Gestionar mis datos</Link>
        </section> : <AccountPanel />}
        <section className="surface rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">Apariencia</h2>
          <motion.button type="button" whileTap={{ scale: .96 }} className="soft-button mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold" onClick={() => setDark(!dark)}>
            {dark ? <Sun size={16} /> : <Moon size={16} />}{dark ? "Usar tema claro" : "Usar tema oscuro"}
          </motion.button>
          <div className="mt-6 border-t border-[var(--line)] pt-5">
            <h2 className="text-lg font-extrabold">Apoya a Paessed</h2>
            <p className="my-3 text-sm text-[var(--muted)]">Puedes hacer un aporte voluntario a través de Fintoc.</p>
            <SupportLink className="soft-button inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold" />
          </div>
        </section>
      </div>}
      {section.id === "datos" && <LocalStorageDashboard />}
      </div>
      {!local && <footer className="mt-6 flex flex-wrap justify-end gap-4"><Link href="/privacidad" className="text-xs font-semibold text-[var(--muted)] underline underline-offset-4">Privacidad y cookies</Link><Link href="/reportar" className="text-xs font-semibold text-[var(--muted)] underline underline-offset-4">Reportar un problema</Link></footer>}
    </div>
  </AppShell></MotionConfig>;
}
