"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, BarChart3, CheckCheck, Database, Flag, Moon, Settings2, Sun, Zap } from "lucide-react";
import { AppShell } from "./app-shell";
import { AccountPanel } from "./account-panel";
import { useLearning } from "./learning/use-learning";
import { LocalStorageDashboard } from "./local-storage-dashboard";
import { ProfileSectionsSkeleton } from "./page-skeletons";
import { usePersistentAppShell } from "./persistent-app-shell";
import { ProfileAvatar } from "./profile-avatar";
import { useAccount } from "./use-account";
import { getLearningStats } from "@/lib/learning/engine";
import { M1_AXES } from "@/lib/m1-curriculum";
import styles from "./profile.module.css";

const sections = [
  { id: "progreso", title: "Mi progreso", icon: BarChart3, href: "/app/perfil" },
  { id: "cuenta", title: "Cuenta", icon: Settings2, href: "/app/perfil?seccion=cuenta" },
  { id: "datos", title: "Datos locales", icon: Database, href: "/app/perfil?seccion=datos" },
] as const;

function ProfileStreak({ days }: { days: number | null }) {
  const count = days?.toLocaleString("es-CL");
  const label = days === 1 ? "día de racha" : "días de racha";
  return <div className={styles.streak} data-active={days !== null && days > 0} role="img"
    aria-label={days === null ? "Racha no disponible" : `${count} ${label}`}>
    <div className={styles.streakArtwork} aria-hidden="true">
      <div className={styles.streakShadow} />
      <div className={styles.streakDepth}>
        <div className={styles.streakFlame}>
          <span className={styles.flameSide} />
          <span className={styles.flameFace} />
          <span className={styles.flameCore} />
          <span className={styles.flameGlint} />
          <span className={styles.streakCount} data-compact={Boolean(count && count.length >= 4)}>{count ?? "—"}</span>
        </div>
      </div>
      <span className={styles.ember} />
      <span className={styles.ember} />
      <span className={styles.ember} />
    </div>
    <span className={styles.streakCaption} aria-hidden="true">{label}</span>
  </div>;
}

function StudyProgress({ learning, stats }: {
  learning: ReturnType<typeof useLearning>;
  stats: ReturnType<typeof getLearningStats> | null;
}) {
  if (learning.error) return <p role="alert" className="surface rounded-2xl p-5">{learning.error} <button onClick={() => void learning.refresh()} className="soft-button rounded-lg px-3 py-2">Reintentar</button></p>;
  if (learning.loading || !learning.state || !stats) return <ProfileSectionsSkeleton />;
  const { state } = learning;
  const metrics = [
    { title: "XP ganados", value: stats.xp, icon: Zap, color: "text-indigo-700 [html.dark_&]:text-indigo-300" },
    { title: "Nodos completados", value: state.nodes.filter(node => node.state === "completed").length, icon: CheckCheck, color: "text-emerald-700 [html.dark_&]:text-emerald-300" },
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
          return <div key={axis.id} className="py-3">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[13px] font-bold">{axis.name}</dt>
              <dd className="shrink-0 text-xs font-semibold tabular-nums text-[var(--muted)]">{calibrated ? value + "%" : value + "/15"}</dd>
            </div>
            <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-3)]">
              <div className={`h-full rounded-full ${calibrated ? "bg-[var(--secondary)]" : "bg-[var(--border-strong)]"}`} style={{ width: (calibrated ? value : value / 15 * 100) + "%" }} />
            </div>
          </div>;
        })}
      </dl>
    </section>
    <section className="surface flex flex-col items-start rounded-2xl p-5 sm:p-6">
      <div className="flex items-center gap-2"><Flag size={18} aria-hidden className="text-orange-700 [html.dark_&]:text-orange-300" /><h2 className="text-xl font-extrabold tracking-tight">Meta diaria</h2></div>
      <p className="mt-4 text-sm"><strong className="text-2xl font-extrabold tabular-nums">{stats.today} / {stats.goal}</strong> nodos hoy</p>
      <div aria-hidden className="mt-3 flex w-full max-w-56 gap-1.5">
        {Array.from({ length: stats.goal }, (_, index) => <span key={index} className={`h-1.5 flex-1 rounded-full ${index < stats.today ? "bg-[var(--primary)]" : "bg-[var(--surface-3)]"}`} />)}
      </div>
      <fieldset className="mt-5">
        <legend className="text-xs font-bold text-[var(--muted)]">Tu meta en nodos</legend>
        <div className="mt-2 flex flex-wrap gap-1.5">{([1, 2, 3] as const).map(goal => <button key={goal} type="button"
          aria-pressed={(state.pendingGoal?.goal ?? stats.goal) === goal}
          className="min-h-11 rounded-xl border border-[var(--border)] px-3 text-sm font-bold hover:bg-[var(--surface-2)] aria-pressed:border-orange-400 aria-pressed:bg-[var(--primary-soft)] aria-pressed:text-orange-800 [html.dark_&]:aria-pressed:text-orange-300"
          onClick={() => void learning.dispatch({ type: "set-goal", goal })}>{goal} {goal === 1 ? "nodo" : "nodos"}</button>)}</div>
      </fieldset>
      {state.pendingGoal && <p role="status" className="mt-2 text-xs text-[var(--muted)]">Tu nueva meta comienza mañana.</p>}
      <div className="mt-auto pt-5"><Link href="/app/aprender" className="soft-button inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold">Ir a Aprender <ArrowUpRight size={15} aria-hidden /></Link></div>
    </section>
  </div>;
}

export function LearningProfilePage() {
  const params = useSearchParams();
  const section = sections.find(item => item.id === params.get("seccion")) ?? sections[0];
  const { account } = useAccount();
  const name = account?.user ? account.profile?.displayName?.trim() : "";
  const { dark, setDark } = usePersistentAppShell();
  const learning = useLearning();
  const stats = learning.state && !learning.error ? getLearningStats(learning.state) : null;
  return <AppShell title="Perfil">
    <div className="mx-auto max-w-[1040px]">
      <header className={styles.cover}>
        <div aria-hidden className={styles.graphPaper} />
        <div className={styles.coverContent}>
          <div className={styles.profileIdentity}>
            <ProfileAvatar name={name} large />
            <div className="min-w-0">
              <p className="mb-1 text-xs font-bold text-[var(--muted)]">Matemática M1</p>
              <h1 className="break-words text-[24px] font-extrabold leading-tight tracking-[-.04em] sm:text-4xl">{name || "Mi perfil"}</h1>
            </div>
          </div>
          <ProfileStreak days={stats?.streak ?? null} />
        </div>
      </header>
      <nav aria-label="Secciones del perfil" className="my-4 flex gap-1 border-b border-[var(--border)] sm:my-5 sm:gap-3">
        {sections.map(({ id, title, icon: Icon, href }) => <Link key={id} href={href} scroll={false} aria-current={id === section.id ? "page" : undefined}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 border-b-[3px] border-transparent px-1 text-xs font-bold text-[var(--muted)] hover:text-[var(--text)] aria-[current=page]:border-[var(--primary)] aria-[current=page]:text-[var(--text)] sm:flex-none sm:gap-2 sm:px-4 sm:text-sm">
          <Icon size={16} aria-hidden />{title}
        </Link>)}
      </nav>
      {section.id === "progreso" && <StudyProgress learning={learning} stats={stats} />}
      {section.id === "cuenta" && <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <AccountPanel />
        <section className="surface rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">Apariencia</h2>
          <button className="soft-button mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold" onClick={() => setDark(!dark)}>
            {dark ? <Sun size={16} /> : <Moon size={16} />}{dark ? "Usar tema claro" : "Usar tema oscuro"}
          </button>
        </section>
      </div>}
      {section.id === "datos" && <LocalStorageDashboard />}
      <footer className="mt-6 text-right"><Link href="/reportar" className="text-xs font-semibold text-[var(--muted)] underline underline-offset-4">Reportar un problema</Link></footer>
    </div>
  </AppShell>;
}
