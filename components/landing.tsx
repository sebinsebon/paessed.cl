"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { MotionConfig, motion } from "motion/react";
import { Button, TabBar } from "glisse";
import { ArrowDown, ArrowRight, UserRound, House, Shapes, FolderInput, ClipboardList } from "lucide-react";
import { DevelopmentNote } from "./development-note";
import { Brand } from "./culpeo";
import { useDevMode } from "./dev-context";
import { ThemeToggle, useTheme } from "./theme-provider";
import { useAccount } from "./use-account";
import { AuthDialog } from "./auth-dialog";
import { LandingFeatures } from "./landing/features";
import { HeroProgress } from "./landing/hero-progress";
import { PHONE_LAYOUT } from "./learning/workspace/phone-layout";
import { SiteFooter } from "./landing/site-footer";
import styles from "./landing/landing.module.css";

// El visor real se carga aparte para que el titular aparezca de inmediato.
const ViewerStory = dynamic(() => import("./landing/viewer-story"), { ssr: false, loading: () => <div style={{ minHeight: "100svh" }} /> });

const sections = [
  { value: "portada", label: "Portada", icon: <House /> },
  { value: "practica", label: "Modos", icon: <Shapes /> },
  { value: "importar", label: "Importar", icon: <FolderInput /> },
  { value: "visor", label: "Diagnóstico", icon: <ClipboardList /> },
].map(item => ({ ...item, href: "#" + item.value }));

function MobileNavigation({ hidden }: { hidden: boolean }) {
  const [active, setActive] = useState("portada");
  useEffect(() => {
    const phone = matchMedia(PHONE_LAYOUT);
    const sync = () => {
      if (!phone.matches) return;
      const current = sections.filter(({ value }) => {
        const node = document.getElementById(value);
        return node && node.getBoundingClientRect().top <= Math.max(110, innerHeight * .3);
      });
      setActive(current.at(-1)?.value ?? "portada");
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);
  return <div className={styles.mobileNav} hidden={hidden}>
    <TabBar aria-label="Secciones de la portada" items={sections} value={active} />
  </div>;
}

export function Landing({ version, accountsAvailable = true }: { version: string; accountsAvailable?: boolean }) {
  const { dark } = useTheme();
  const { account, loading } = useAccount(true);
  const [auth, setAuth] = useState<"login" | "register" | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);
  const openLogin = () => { setDiagnostic(false); setAuth("login"); };
  const openDiagnostic = () => { setDiagnostic(true); setAuth("register"); };
  const { local } = useDevMode();
  const canEnter = local || !!account?.user;
  const router = useRouter();
  const [onFooter, setOnFooter] = useState(false);
  const [onViewer, setOnViewer] = useState(false);
  // Arriba del todo la cabecera es parte de la página; al bajar se vuelve burbuja.
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    const sync = () => setAtTop(window.scrollY < 24);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  return <MotionConfig reducedMotion="user">
  <div className="paessed-app-canvas">
    <div id="portada" data-theme={dark ? "dark" : "light"} className={`paessed-cover ${styles.page}`}>
    <header className={`study-width ${styles.header}`} data-hidden={onFooter || onViewer || undefined} data-top={atTop || undefined}>
      <Link href="/" aria-label="Paessed, inicio"><Brand /></Link>
      <ThemeToggle />
      {account?.user && !local && <Link href="/app/perfil" aria-label={`Mi perfil, ${account.profile?.displayName || account.user.email}`}><UserRound size={20}/></Link>}
      {canEnter
        ? <Link className={styles.enter} href="/app/inicio">Ir a Inicio</Link>
        : <Button size="lg" disabled={loading} onClick={openLogin}>Iniciar sesión</Button>}
    </header>
    <MobileNavigation hidden={onViewer || onFooter || !!auth} />
    <main>
      <section className={`study-width ${styles.hero}`} aria-labelledby="landing-title">
        <motion.div className={styles.copy} initial={{ y: 18 }} animate={{ y: 0 }} transition={{ type: "spring", bounce: 0, duration: .6 }}>
          <div className={styles.subject}><p>PAES · Matemática M1</p><DevelopmentNote /></div>
          <h1 id="landing-title">Cada respuesta<br />te acerca a <em>tu meta.</em></h1>
          <p className={styles.intro}>Responde 16 preguntas y descubre qué temas repasar primero con una ruta de estudio a tu medida.</p>
          <div className={styles.actions}>
            <Button variant="filled" tint="#ff822d" size="lg" className="study-cta" disabled={!canEnter && loading}
              onClick={canEnter ? () => router.push("/diagnostico") : openDiagnostic}>
              {canEnter ? "Empezar" : "Empezar mi diagnóstico"} <ArrowRight size={18} aria-hidden="true"/>
            </Button>
            <a className={styles.explore} href="#practica">Explorar Paessed <ArrowDown size={16}/></a>
          </div>
        </motion.div>
        <HeroProgress />
      </section>
      <div className="study-width"><LandingFeatures /></div>
      <div className={styles.depth} data-on={onViewer || undefined} aria-hidden="true" />
      <div id="visor" className={styles.viewer}><ViewerStory onCover={setOnViewer} /></div>
    </main>
    <SiteFooter onCover={setOnFooter} version={version} local={local} canEnter={canEnter} loading={loading} onDiagnostic={openDiagnostic} />
    </div>
  </div>
  {auth && <AuthDialog mode={auth} diagnostic={diagnostic} accountsAvailable={accountsAvailable} onDismiss={() => setAuth(null)} />}
  </MotionConfig>;
}
