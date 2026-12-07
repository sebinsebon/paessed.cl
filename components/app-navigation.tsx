"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion, useIsPresent } from "motion/react";
import { sileo } from "sileo";
import { Bell, Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Play, Settings2, Sun, Moon } from "lucide-react";
import { DEMO_EXAM_EVENT, DEMO_EXAM_QUESTION_COUNT, answeredDemoExamCount, readDemoExamProgress, type DemoExamProgress } from "@/lib/demo-exam-progress";
import { type MouseEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { ProfileAvatar } from "./profile-avatar";
import { NavigationIcon } from "./navigation-icon";
import { StreakBadge, StreakDailyProgress } from "./profile-streak";
import { useAccount } from "./use-account";
import profileStyles from "./profile.module.css";

export function announce(title: string, subtitle: string, variant: "info" | "success" = "info") {
  sileo.clear();
  const options = {
    title,
    description: subtitle,
    // The top-edge layout places the badge ABOVE the description. CSS anchors
    // its viewport bottom-right without overriding Sileo’s morph geometry.
    position: "top-right" as const,
    icon: variant === "info"
      ? <Bell size={17} strokeWidth={2.3} color="#fb923c" />
      : <Check size={17} strokeWidth={2.6} color="#10b981" />,
    duration: 3000,
    autopilot: { expand: 0, collapse: 2400 },
  };
  if (variant === "success") sileo.success(options);
  else sileo.info(options);
}


const navigationItems = [
  { label: "Inicio", mobileLabel: "Inicio", icon: "home", href: "/app/inicio" },
  { label: "Aprender", mobileLabel: "Aprender", icon: "learn", href: "/app/aprender" },
  { label: "Ensayos", mobileLabel: "Ensayos", icon: "exams", href: "/app/ensayos" },
  { label: "Playground", mobileLabel: "Jugar", icon: "playground", href: "/app/playground" },
  { label: "Perfil", mobileLabel: "Perfil", icon: "profile", href: "/app/perfil" },
] as const;

let lastSidebarCollapsed = false;
let sidebarPreferenceRead = false;

/** Persist collapse state across routes and browser reloads. */
export function useSidebarCollapsed(): readonly [boolean, () => void] {
  const [collapsed, setCollapsed] = useState(lastSidebarCollapsed);
  useEffect(() => {
    if (!sidebarPreferenceRead) {
      sidebarPreferenceRead = true;
      lastSidebarCollapsed = localStorage.getItem("paessed-sidebar-collapsed") === "1";
    }
    setCollapsed(lastSidebarCollapsed);
  }, []);
  const toggle = () => {
    setCollapsed((value) => {
      const next = !value;
      lastSidebarCollapsed = next;
      localStorage.setItem("paessed-sidebar-collapsed", next ? "1" : "0");
      return next;
    });
  };
  return [collapsed, toggle] as const;
}

export function Sidebar({
  tourFocus,
  dark,
  collapsed,
  goal,
  progressEpoch,
}: {
  tourFocus: boolean;
  dark: boolean;
  collapsed: boolean;
  goal: number;
  progressEpoch: number | null;
}) {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [exam, setExam] = useState<{ epoch: number; progress: DemoExamProgress | null }>();
  const inProgress = exam?.epoch === progressEpoch ? exam.progress : null;
  useEffect(() => {
    if (progressEpoch === null) return;
    const syncProgress = () => setExam({ epoch: progressEpoch, progress: readDemoExamProgress() });
    syncProgress();
    window.addEventListener(DEMO_EXAM_EVENT, syncProgress);
    window.addEventListener("storage", syncProgress);
    window.addEventListener("focus", syncProgress);
    return () => {
      window.removeEventListener(DEMO_EXAM_EVENT, syncProgress);
      window.removeEventListener("storage", syncProgress);
      window.removeEventListener("focus", syncProgress);
    };
  }, [progressEpoch]);
  // The selected item responds to a click before the next route has rendered.
  // Once navigation completes, the URL becomes the source of truth again.
  useEffect(() => setPendingHref(null), [pathname]);
  const selectedPath = pendingHref ?? pathname;
  const selectLink = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    // Modifier-clicks open another tab: leave the current page selection unchanged.
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setPendingHref(href);
  };
  const lastScore = 0;
  const goalProgress = Math.min(100, Math.round((lastScore / goal) * 100));
  const goalGap = Math.max(goal - lastScore, 0);

  return (
    <MotionConfig reducedMotion="user"><motion.aside layoutScroll
      aria-hidden={collapsed}
      inert={collapsed}
      className={`paessed-soft-nav fixed inset-y-0 left-0 z-50 hidden w-[264px] overflow-hidden border-r border-[var(--border)] bg-[var(--surface)] transition-transform duration-[240ms] ease-[cubic-bezier(.22,1,.36,1)] lg:block ${collapsed ? "-translate-x-full pointer-events-none" : "translate-x-0"}`}
    >
      <div className="flex h-full w-[264px] flex-col overflow-y-auto px-5 py-5">
          <Link href="/app/inicio" className="mb-7 flex w-full justify-center">
            <div className="w-[178px]">
              <img
                src={dark ? "/paessed-logo-dark.svg" : "/paessed-logo.svg"}
                alt="PAESSED"
                className="block h-auto w-full"
              />
              <div className="mt-1 text-[10px] font-extrabold tracking-[.16em] text-[var(--muted)]">MATEMÁTICA M1</div>
            </div>
          </Link>

          <nav className={tourFocus ? "tour-focus" : ""}>
            <div className="space-y-1.5">
              {navigationItems.map(({label, icon, href}) => {
                const active = selectedPath === href || selectedPath.startsWith(href + "/");
                return (
                  <Link
                    key={label}
                    href={href}
                    prefetch={true}
                    onClick={(event) => selectLink(event, href)}
                    data-active={active ? "true" : undefined}
                    aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}
                    tabIndex={collapsed ? -1 : undefined}
                    className={`paessed-sidebar-nav-link group relative isolate flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-bold transition-colors duration-150 ${
                      active
                        ? "text-[var(--nav-active-text)]"
                        : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                    }`}
                  >
                    <span aria-hidden="true" className="paessed-sidebar-active-indicator pointer-events-none absolute inset-0 -z-10 rounded-xl" />
                    <NavigationIcon name={icon} />
                    <span className="relative z-10 flex-1">{label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="mt-auto space-y-3 pt-5">
            <AnimatePresence initial={false}>
              {inProgress && (
                <motion.section
                  key="sidebar-essay-in-progress"
                  aria-label="Ensayo en curso"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-[var(--secondary)]/25 bg-[var(--surface-2)] p-3.5"
                >
                  <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.08em] text-[var(--secondary)]">
                    <Clock3 size={14} />
                    Ensayo en curso
                  </div>
                  <p className="mt-2 text-[12px] font-extrabold text-[var(--text)]">Matemática M1</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-[var(--muted)]">
                    <span>Pregunta {inProgress.questionIndex + 1} de {DEMO_EXAM_QUESTION_COUNT}</span>
                    <span>{answeredDemoExamCount(inProgress)} respondidas</span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-4)]" aria-hidden="true">
                    <div className="h-full rounded-full bg-[var(--secondary)] transition-[width] duration-200" style={{ width: `${(answeredDemoExamCount(inProgress) / DEMO_EXAM_QUESTION_COUNT) * 100}%` }} />
                  </div>
                  <Link
                    href="/app/ensayos/nuevo"
                    onClick={(event) => selectLink(event, "/app/ensayos/nuevo")}
                    className="mt-3 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-xl bg-[var(--secondary)] px-3 py-2 text-[11px] font-extrabold text-white transition-[background-color,transform] duration-150 hover:brightness-110 active:translate-y-px"
                  >
                    <Play size={14} fill="currentColor" />
                    Continuar ensayo
                  </Link>
                </motion.section>
              )}
            </AnimatePresence>
            <motion.div layout="position" className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--muted)]">
                <svg aria-hidden="true" viewBox="0 0 24 24" width={22} height={22} className="paessed-goal-target shrink-0 text-[var(--primary)]" fill="none" stroke="currentColor" strokeWidth="1.65">
                  <circle cx="12" cy="12" r="10" opacity=".3" />
                  <circle cx="12" cy="12" r="6" opacity=".65" />
                  <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
                  <circle className="paessed-goal-ring" cx="12" cy="12" r="10" />
                  <circle className="paessed-goal-ring paessed-goal-ring-delay" cx="12" cy="12" r="10" />
                </svg>
                Meta del mes
              </div>
              <div className="mt-2 flex items-end justify-between gap-3">
                <div>
                  <div className="text-xl font-extrabold text-[var(--text)]">{goal} pts</div>
                </div>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--border)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${goalProgress}%` }}
                  transition={{ duration: .8, ease: [.22, 1, .36, 1] }}
                  className="h-full rounded-full bg-[var(--primary)]"
                />
              </div>
            </motion.div>
            <AnimatePresence initial={false}>
            {!collapsed && pathname !== "/app/perfil" && (
              <motion.div key="sidebar-streak" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={{ duration: .27, ease: [.22,1,.36,1] }}>
              <Link href="/app/perfil" prefetch onClick={(event) => selectLink(event, "/app/perfil")} className={profileStyles.sidebarStreakCard}>
                <StreakBadge placement="sidebar" />
                <span>Racha de estudio<StreakDailyProgress /></span>
                <ChevronRight size={15} aria-hidden />
              </Link>
              </motion.div>
            )}
            </AnimatePresence>
          </div>
      </div>
    </motion.aside></MotionConfig>
  );
}

export function SidebarToggle({
  collapsed,
  onToggle,
  immersive = false,
}: {
  collapsed: boolean;
  onToggle: () => void;
  immersive?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const [expandedReady, setExpandedReady] = useState(!collapsed);
  const [collapsedReady, setCollapsedReady] = useState(collapsed);
  const previousCollapsed = useRef(collapsed);

  useEffect(() => {
    // Don't introduce a 380ms blank state every time navigation remounts the shell.
    if (previousCollapsed.current === collapsed) return;
    previousCollapsed.current = collapsed;

    setHovered(false);
    setExpandedReady(false);
    setCollapsedReady(false);
    // Match the sidebar spring closely, without delaying interaction.
    const timer = window.setTimeout(() => {
      if (collapsed) setCollapsedReady(true);
      else setExpandedReady(true);
    }, 220);

    return () => window.clearTimeout(timer);
  }, [collapsed]);

  const collapseSidebar = () => {
    if (!expandedReady) return;
    setHovered(false);
    setExpandedReady(false);
    onToggle();
  };

  const expandSidebar = () => {
    if (!collapsedReady) return;
    setCollapsedReady(false);
    onToggle();
  };

  return (
    <>
      {expandedReady && !collapsed && (
        <>
          <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={collapseSidebar}
            className={immersive
              ? "fixed left-[218px] top-0 z-[65] hidden h-[68px] w-[92px] cursor-pointer select-none outline-none lg:block"
              : "fixed inset-y-0 left-[218px] z-[65] hidden w-[92px] cursor-pointer select-none outline-none lg:block"}
            aria-hidden="true"
          />

          <motion.div
            initial={false}
            animate={{ scaleY: hovered ? 1 : 0 }}
            transition={{ duration: .16, ease: [.22, 1, .36, 1] }}
            className={"pointer-events-none fixed left-[263px] z-[55] hidden h-[68px] w-[2px] origin-center bg-[var(--surface)] lg:block " + (immersive ? "top-0" : "top-1/2 -translate-y-1/2")}
            aria-hidden="true"
          />

          <motion.div
            initial={false}
            animate={{
              x: hovered || immersive ? 0 : -30,
              boxShadow: hovered ? "3px 0 10px rgba(15,23,42,.07)" : "0 0 0 rgba(15,23,42,0)",
            }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            style={{ left: 263 }}
            className={"pointer-events-none fixed z-40 hidden h-[68px] w-[26px] items-center justify-center rounded-r-[16px] border border-l-0 border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] lg:flex " + (immersive ? "top-0" : "top-1/2 -translate-y-1/2")}
            aria-hidden="true"
          >
            <ChevronLeft size={16} strokeWidth={2.4} />
          </motion.div>
        </>
      )}

      <AnimatePresence initial={false}>
        {collapsedReady && collapsed && (
          <>
            <div
              onMouseDown={(event) => event.preventDefault()}
              onClick={expandSidebar}
              className={immersive
                ? "fixed left-0 top-0 z-[65] hidden h-[68px] w-[56px] cursor-pointer select-none outline-none lg:block"
                : "fixed inset-y-0 left-0 z-[65] hidden w-[56px] cursor-pointer select-none outline-none lg:block"}
              aria-hidden="true"
            />

            <motion.div
              key="sidebar-collapsed-handle"
              initial={{ x: -26 }}
              animate={{ x: 0 }}
              exit={{ x: -26 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              className={"pointer-events-none fixed left-[-6px] z-40 hidden h-[68px] w-[26px] items-center justify-center rounded-r-[16px] border border-l-0 border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] shadow-[3px_0_10px_rgba(15,23,42,.07)] lg:flex " + (immersive ? "top-0" : "top-1/2 -translate-y-1/2")}
              aria-hidden="true"
            >
              <ChevronRight size={16} strokeWidth={2.4} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

const profileMenuRow = {
  closed: { opacity: 0, y: -4 },
  open: { opacity: 1, y: 0, transition: { duration: .18 } },
};

function ProfileMenu({ id, children }: { id: string; children: ReactNode }) {
  const present = useIsPresent();
  return <motion.div id={id} inert={!present} aria-hidden={!present}
    initial="closed" animate="open" exit="closed"
    variants={{
      closed: { opacity: 0, y: -5, scale: .97, transition: { duration: .13, when: "withChildren" } },
      open: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 380, damping: 28, staggerChildren: .028 } },
    }}
    className="surface-raised absolute right-0 top-[calc(100%+8px)] z-[80] w-[min(17rem,calc(100vw-2rem))] origin-top-right rounded-2xl p-1.5"
  >
    {children}
  </motion.div>;
}

const ProfileMenuLink = motion.create(Link);
const profileMenuAction = "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[13px] font-bold transition-colors hover:bg-[var(--surface-2)]";

function HomeActions({
  dark,
  setDark,
  onTour,
  floating = false,
}: {
  dark: boolean;
  setDark: (v: boolean) => void;
  onTour: () => void;
  floating?: boolean;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const { account } = useAccount();
  const name = account?.user ? account.profile?.displayName?.trim() : "";
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const notificationOpen = useRef(false);
  const notificationTimer = useRef<number | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  useEffect(() => setProfileOpen(false), [pathname]);

  const toggleNotifications = () => {
    if (notificationOpen.current) {
      sileo.clear();
      notificationOpen.current = false;
      if (notificationTimer.current) window.clearTimeout(notificationTimer.current);
      return;
    }

    announce("Notificaciones", "No tienes avisos pendientes todavía.");
    notificationOpen.current = true;
    notificationTimer.current = window.setTimeout(() => {
      notificationOpen.current = false;
    }, 3000);
  };

  useEffect(() => {
    if (!profileOpen) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    window.addEventListener("pointerdown", closeOnOutside);
    return () => window.removeEventListener("pointerdown", closeOnOutside);
  }, [profileOpen]);

  useEffect(() => {
    notificationOpen.current = false;
    if (notificationTimer.current) window.clearTimeout(notificationTimer.current);
  }, [dark]);

  useEffect(() => () => {
    if (notificationTimer.current) window.clearTimeout(notificationTimer.current);
  }, []);

  const openTour = () => {
    setProfileOpen(false);
    onTour();
  };

  return (
    <MotionConfig reducedMotion="user"><div className={`paessed-soft-nav flex shrink-0 items-center gap-1.5 ${floating ? "rounded-2xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] p-1.5 shadow-[var(--shadow-2)] backdrop-blur-xl" : ""}`}>
      <motion.button
        whileTap={{ scale: .92 }}
        aria-label="Notificaciones"
        onClick={toggleNotifications}
        className="soft-button relative flex h-10 w-10 items-center justify-center rounded-xl"
      >
        <Bell size={18} className="text-[var(--text)]" />
        <span className="absolute right-[9px] top-[9px] h-1.5 w-1.5 rounded-full bg-[#fb923c]" />
      </motion.button>

      <div ref={profileRef} className="relative"
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setProfileOpen(false); }}
        onKeyDown={event => {
          if (event.key === "Escape" && profileOpen) {
            event.stopPropagation();
            setProfileOpen(false);
            trigger.current?.focus();
          }
        }}>
        <motion.button
          ref={trigger}
          type="button"
          whileTap={{ scale: .94 }}
          aria-label="Abrir perfil"
          aria-expanded={profileOpen}
          aria-controls={profileOpen ? panelId : undefined}
          onClick={() => setProfileOpen((value) => !value)}
          className="surface flex min-h-11 items-center gap-2 rounded-[14px] py-1 pl-1.5 pr-2.5 text-[13px] font-extrabold transition-colors hover:border-[var(--border-strong)] aria-expanded:border-[var(--nav-active-border)]"
        >
          <ProfileAvatar name={name} />
          <span>Perfil</span>
          <ChevronDown aria-hidden size={14} className={`text-[var(--muted)] motion-safe:transition-transform ${profileOpen ? "rotate-180" : ""}`} />
        </motion.button>

        <AnimatePresence initial={false}>
        {profileOpen && (
          <ProfileMenu id={panelId}>
            <ProfileMenuLink variants={profileMenuRow} whileTap={{ scale: .97 }} href="/app/perfil" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 rounded-[11px] px-3 py-3 transition-colors hover:bg-[var(--surface-2)]">
              <ProfileAvatar name={name} />
              <div className="min-w-0">
                <div className="truncate text-sm font-extrabold">{name || "Mi perfil"}</div>
                <div className="text-xs text-[var(--muted)]">Ver mi progreso</div>
              </div>
              <ChevronRight aria-hidden size={16} className="ml-auto shrink-0 text-[var(--muted)]" />
            </ProfileMenuLink>
            <div className="mx-2 my-1 border-t border-[var(--border)]" />
            <ProfileMenuLink variants={profileMenuRow} whileTap={{ scale: .97 }} href="/app/perfil?seccion=cuenta" onClick={() => setProfileOpen(false)} className={profileMenuAction}>
              <Settings2 aria-hidden size={17} className="text-[var(--muted)]" /> Ajustes de cuenta
            </ProfileMenuLink>

            <motion.button variants={profileMenuRow} whileTap={{ scale: .97 }} type="button" onClick={() => setDark(!dark)} className={profileMenuAction}>
              {dark ? <Sun size={17} className="text-[var(--muted)]" /> : <Moon size={17} className="text-[var(--muted)]" />}
              {dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
            </motion.button>

            <motion.button variants={profileMenuRow} whileTap={{ scale: .97 }} type="button" onClick={openTour} className={profileMenuAction}>
              <CircleHelp size={17} className="text-[var(--muted)]" />
              Recorrido de ayuda
            </motion.button>
          <motion.a variants={profileMenuRow} href="/paessed-icons/credits.html" className="block rounded-xl px-3 py-2 text-[11px] font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)]">Créditos de iconos</motion.a>
           </ProfileMenu>
        )}
        </AnimatePresence>
      </div>
    </div></MotionConfig>
  );
}

export function FloatingHomeActions({
  dark,
  setDark,
  onTour,
}: {
  dark: boolean;
  setDark: (v: boolean) => void;
  onTour: () => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sync = () => setVisible(window.scrollY > 72);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  return (
    <MotionConfig reducedMotion="user"><AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: .96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: .97 }}
          transition={{ duration: .18, ease: [.22, 1, .36, 1] }}
          className="paessed-soft-nav fixed right-4 top-3 z-[70] sm:right-6"
        >
          <HomeActions dark={dark} setDark={setDark} onTour={onTour} floating />
        </motion.div>
      )}
    </AnimatePresence></MotionConfig>
  );
}

export function DashboardTopNav({
  dark,
  setDark,
  onTour,
  sidebarCollapsed,
}: {
  dark: boolean;
  setDark: (v: boolean) => void;
  onTour: () => void;
  sidebarCollapsed: boolean;
}) {
  return (
    <MotionConfig reducedMotion="user"><header className="paessed-soft-nav relative z-30 h-[64px] border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_96%,transparent)] transition-[margin-left] duration-[240ms] ease-[cubic-bezier(.22,1,.36,1)] lg:ml-[var(--sidebar-width)] lg:border-b-0 lg:bg-transparent">
      <div className="mx-auto flex h-full w-full max-w-[1280px] items-center gap-2 px-4 sm:px-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {sidebarCollapsed && (
            <motion.div
              key="desktop-nav-logo"
              initial={{ opacity: 0, x: -14, scale: .96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -10, scale: .97 }}
              transition={{ duration: .22, ease: [.22, 1, .36, 1] }}
              className="hidden lg:block"
            >
              <Link href="/app/inicio">
                <img src={dark ? "/paessed-logo-dark.svg" : "/paessed-logo.svg"} alt="PAESSED" className="block h-auto w-[132px]" />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        <Link href="/app/inicio" className="lg:hidden">
          <img src={dark ? "/paessed-logo-dark.svg" : "/paessed-logo.svg"} alt="PAESSED" className="block h-auto w-[118px]" />
        </Link>

        <div className="ml-auto">
          <HomeActions dark={dark} setDark={setDark} onTour={onTour} />
        </div>
      </div>
    </header></MotionConfig>
  );
}


export function MobileNav() {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  useEffect(() => setPendingHref(null), [pathname]);
  const selectedPath = pendingHref ?? pathname;
  const selectLink = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    // Modifier-clicks open another tab: leave the current page selection unchanged.
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setPendingHref(href);
  };
  return (
    <nav className="paessed-soft-nav paessed-mobile-nav fixed bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_94%,transparent)] p-1.5 shadow-2xl backdrop-blur-xl lg:hidden">
      {navigationItems.map(({mobileLabel: label, icon, href}) => {
        const active = selectedPath === href || selectedPath.startsWith(href + "/");
        return (
          <Link key={label} href={href} prefetch={true} onClick={(event) => selectLink(event, href)} data-active={active ? "true" : undefined} aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined} className={`paessed-mobile-nav-link relative isolate flex min-w-[58px] flex-col items-center gap-1 rounded-xl px-2 py-2 text-[9px] font-extrabold ${active ? "text-[var(--nav-active-text)]" : "text-[var(--muted)]"}`}>
            <span aria-hidden="true" className="paessed-mobile-active-indicator pointer-events-none absolute inset-0 -z-10 rounded-xl" />
            <NavigationIcon name={icon} mobile />
            <span className="relative z-10">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

