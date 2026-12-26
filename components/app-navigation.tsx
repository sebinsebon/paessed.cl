"use client";


import { Button, Glass } from "glisse";
import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FlaskConical, ChevronRight, Compass, Files, Flame, PanelsTopLeft, Moon, PanelLeft, Shapes, Waypoints, Settings, Sun, CircleUserRound, Zap } from "lucide-react";
import { DEMO_EXAM_EVENT, readDemoExamProgress, type DemoExamProgress } from "@/lib/demo-exam-progress";
import { useAccount } from "./use-account";
import { useDevMode } from "./dev-context";
import { Brand } from "./culpeo";
import { FondoEditor } from "./fondo-editor";
import { useStreakStats } from "./profile-streak";

const links = [
  { label: "Inicio", icon: PanelsTopLeft, href: "/app/inicio" },
  { label: "Aprender", icon: Waypoints, href: "/app/aprender" },
  { label: "Práctica libre", icon: Shapes, href: "/app/playground" },
  { label: "Ensayos", icon: Files, href: "/app/ensayos" },
  { label: "Perfil", icon: CircleUserRound, href: "/app/perfil" },
];

function DemoToggle() {
  const {account} = useAccount();
  const active = account?.profile?.displayName === "Modo demo";
  return <button className="demo-toggle" disabled={!account} aria-label={active?"Salir de demo":"Modo demo"} onClick={()=>{
    sessionStorage.setItem("paessed-demo",active?"0":"1");
    window.location.assign("/app/inicio");
  }}><FlaskConical size={19}/><span>{active?"Salir de demo":"Modo demo"}</span></button>;
}

/** Burbuja de vidrio que viaja hasta la sección elegida y se asienta al llegar. */
function Bubble({ id }: { id: string }) {
  return <MotionConfig reducedMotion="user">
    <motion.span aria-hidden className="burbuja" layoutId={id} transition={{ type: "spring", bounce: id === "burbuja" ? 0.23 : 0.08, duration: 0.46 }}>
      <motion.span className="burbuja-forma" initial={{ scaleX: 1.04, scaleY: 0.88 }} animate={{ scaleX: 1, scaleY: 1 }}
        transition={{ type: "spring", bounce: 0.32, duration: 0.5 }}>
        <Glass className="burbuja-vidrio" tint="rgb(255 130 45 / .2)" />
      </motion.span>
    </motion.span>
  </MotionConfig>;
}

/** La burbuja se mueve al hacer clic, sin esperar a que cargue la página. */
function useChosen() {
  const pathname = usePathname();
  const [pending, setPending] = useState<{ from: string; href: string }>();
  useEffect(() => { setPending(undefined); }, [pathname]);
  const current = pending?.from === pathname ? pending.href : pathname;
  return {
    current,
    isActive: (href: string) => current === href || current.startsWith(href + "/"),
    choose: (href: string) => (event: React.MouseEvent) => {
      if (!event.metaKey && !event.ctrlKey && !event.shiftKey) setPending({ from: pathname, href });
    },
  };
}

function StudyLinks({ mobile = false, chosen }: { mobile?: boolean; chosen?: ReturnType<typeof useChosen> }) {
  const own = useChosen();
  const { isActive, choose } = chosen ?? own;
  const pathname = usePathname();
  return <motion.nav layoutRoot={mobile} aria-label="Principal" className={mobile ? "study-mobile" : "study-links"}>
    {links.slice(0, mobile ? 5 : 4).map(({ href, label, icon: Icon }) => (
      <Link href={href} key={href} onClick={choose(href)} data-active={isActive(href) || undefined}
        aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}>
        {isActive(href) && <Bubble id={mobile ? "burbuja-movil" : "burbuja"} />}
        <Icon aria-hidden size={21} strokeWidth={2.1} />
        {mobile && label === "Práctica libre" ? "Práctica" : label}
      </Link>
    ))}
  </motion.nav>;
}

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

type NavActions = { onTour: () => void; onToggle: () => void };

export function Sidebar({ collapsed, progressEpoch, onTour, onToggle, immersive }: NavActions & {
  collapsed: boolean; progressEpoch: number | null; immersive: boolean;
}) {
  const { local } = useDevMode();
  const { account } = useAccount();
  const name = account?.profile?.displayName || "Mi perfil";
  const pathname = usePathname();
  const chosen = useChosen();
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
  return <motion.aside layoutRoot layoutScroll className="study-side" aria-hidden={collapsed} inert={collapsed}>
    <div className="study-logobar">
      <Link href="/app/inicio" aria-label="Paessed, inicio"><Brand /></Link>
      {!immersive && <button aria-label="Ocultar menú" onClick={onToggle}><PanelLeft size={17}/></button>}
    </div>
    <StudyLinks chosen={chosen} />
    {inProgress && <Link className="study-resume" href="/app/ensayos/nuevo">
      Continuar ensayo <ChevronRight size={16}/><small>Pregunta {inProgress.questionIndex + 1}</small>
    </Link>}
    <div className="study-links study-utils">
      {local && !immersive && <><DemoToggle/><FondoEditor/></>}
      <button onClick={onTour}><Compass size={20}/>Guía rápida</button>
      <Link href="/app/perfil?seccion=cuenta" onClick={chosen.choose("/app/perfil")}><Settings size={20}/>Ajustes</Link>
    </div>
    <Link className="study-user" href="/app/perfil" onClick={chosen.choose("/app/perfil")} data-active={chosen.isActive("/app/perfil") || undefined} aria-current={pathname === "/app/perfil" ? "page" : undefined}>
      {chosen.isActive("/app/perfil") && <Bubble id="perfil" />}
      <span>{name[0].toUpperCase()}</span>
      <div><strong>{name}</strong><small>{local ? "Perfil local" : "Ver mi perfil"}</small></div>
      <ChevronRight size={16} />
    </Link>
  </motion.aside>;
}

export function DashboardTopNav({ dark, setDark, onTour, onToggle, sidebarCollapsed }: NavActions & {
  dark: boolean; setDark: (v: boolean) => void; sidebarCollapsed: boolean;
}) {
  const path = usePathname();
  const { account } = useAccount();
  const { local } = useDevMode();
  const { days, xp } = useStreakStats();
  return <header className="study-top">
    <div className="study-width">
      {sidebarCollapsed && <button className="hidden lg:grid" onClick={onToggle} aria-label="Mostrar menú"><PanelLeft size={20}/></button>}
      <Link href="/app/inicio" className={sidebarCollapsed?"":"lg:hidden"}><Brand /></Link>
      {path === "/app/inicio" && <span className="welcome hidden lg:block">{local && account?.profile?.displayName === "Modo demo" ? "Paessed · Modo demo" : local || !account?.profile?.displayName ? "Bienvenido a Paessed" : `¡Hola, ${account.profile.displayName.split(" ")[0]}!`}</span>}
      {local && <div className={sidebarCollapsed?"demo-header":"demo-header lg:hidden"}><DemoToggle/><FondoEditor/></div>}
      <Link className="study-counts" href="/app/perfil" aria-label={`Racha de ${days ?? 0} días, ${xp ?? 0} XP`}>
        <span><Flame size={21} fill="#ff8636" color="#ff8636"/>{days ?? "–"}<span className="hidden sm:inline">{days === 1 ? "día" : "días"}</span></span>
        <span><Zap size={19} fill="#f2b73b" color="#f2b73b"/>{xp ?? "–"} XP</span>
      </Link>
      <Button onClick={onTour} className={sidebarCollapsed?"":"lg:hidden"} aria-label="Guía rápida" icon={<Compass size={18}/>} />
      <Button aria-label={dark ? "Usar tema claro" : "Usar tema oscuro"} onClick={() => setDark(!dark)} icon={dark ? <Sun size={20}/> : <Moon size={19}/>} />
    </div>
  </header>;
}

export function MobileNav() {
  return <StudyLinks mobile />;
}
