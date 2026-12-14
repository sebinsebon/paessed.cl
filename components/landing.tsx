"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowRight, UserRound } from "lucide-react";
import { DevelopmentNote } from "./development-note";
import { Brand } from "./culpeo";
import { useDevMode } from "./dev-context";
import { ThemeToggle } from "./theme-provider";
import { useAccount } from "./use-account";
import { AuthDialog } from "./auth-dialog";
import { ProgressPreview } from "./landing/progress-preview";
import { LandingFeatures } from "./landing/features";
import { SiteFooter } from "./landing/site-footer";
import styles from "./landing/landing.module.css";

export function Landing({ version, accountsAvailable = true }: { version: string; accountsAvailable?: boolean }) {
  const { account, loading } = useAccount(true);
  const [auth, setAuth] = useState<"login" | "register" | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);
  const openLogin = () => { setDiagnostic(false); setAuth("login"); };
  const openDiagnostic = () => { setDiagnostic(true); setAuth("register"); };
  const { local } = useDevMode();
  const canEnter = local || !!account?.user;
  const scene = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start start", "end end"] });
  const curveLength = useTransform(scrollYProgress, [0, .85], [.27, 1]);

  return <div className={`study-width ${styles.page}`}>
    <header className={styles.header}>
      <Link href="/" aria-label="Paessed, inicio"><Brand /></Link>
      <ThemeToggle />
      {account?.user && !local && <Link href="/app/perfil" aria-label={`Mi perfil, ${account.profile?.displayName || account.user.email}`}><UserRound size={20}/></Link>}
      {canEnter ? <Link href="/app/inicio">Ir a Inicio</Link> : <button disabled={loading} onClick={openLogin}>Iniciar sesión</button>}
    </header>
    <main>
      <div ref={scene} className={styles.scene}>
        <section className={styles.sticky} aria-labelledby="landing-title">
          <svg className={styles.backdrop} aria-hidden="true" viewBox="0 0 1200 600" preserveAspectRatio="none" fill="none">
            <defs>
              <pattern id="landing-paper" width="44" height="44" patternUnits="userSpaceOnUse">
                <path d="M0 44V0H44" stroke="currentColor" opacity=".15"/>
              </pattern>
              <linearGradient id="landing-line">
                <stop stopColor="var(--primary)"/>
                <stop offset="1" stopColor="var(--secondary)"/>
              </linearGradient>
            </defs>
            <rect width="1200" height="600" fill="url(#landing-paper)"/>
            <motion.path d="M0 546 C130 546 160 500 258 500 S400 542 480 492 S590 312 700 312 S900 400 1000 245 S1130 88 1200 50"
              stroke="url(#landing-line)" strokeWidth="3" style={{ pathLength: curveLength }}/>
            <motion.g style={{ opacity: curveLength }} fill="var(--canvas)" strokeWidth="3">
              <circle cx="258" cy="500" r="6" stroke="var(--primary)"/>
              <circle cx="480" cy="492" r="6" stroke="var(--primary)"/>
              <circle cx="700" cy="312" r="6" stroke="var(--secondary)"/>
            </motion.g>
          </svg>
          <div className={styles.hero}>
            <div className={styles.copy}>
              <div className={styles.subject}><p>PAES <span>/</span> Matemática M1</p><DevelopmentNote /></div>
              <h1 id="landing-title">Cada respuesta<br />te acerca a <em>tu meta.</em></h1>
              <p className={styles.intro}>Responde 16 preguntas y descubre qué temas repasar primero con una ruta de estudio a tu medida.</p>
              {canEnter
                ? <Link className="tactile-primary study-cta" href="/diagnostico">Empezar <ArrowRight size={18}/></Link>
                : <button className="tactile-primary study-cta" disabled={loading} onClick={openDiagnostic}>
                    Empezar mi diagnóstico <ArrowRight size={18}/>
                  </button>}
            </div>
            <ProgressPreview scroll={scrollYProgress} />
          </div>
          <a className={styles.explore} href="#practica">
            <span><motion.span style={{ scaleY: scrollYProgress }} /></span>
            Explorar Paessed <ArrowDown size={16}/>
          </a>
        </section>
      </div>
      <LandingFeatures />
    </main>
    <SiteFooter version={version} local={local} canEnter={canEnter} loading={loading} onDiagnostic={openDiagnostic} />
    {auth && <AuthDialog mode={auth} diagnostic={diagnostic} accountsAvailable={accountsAvailable} onDismiss={() => setAuth(null)} />}
  </div>;
}
