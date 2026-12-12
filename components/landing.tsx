"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ClipboardList, PencilLine, Route, UserRound } from "lucide-react";
import { Brand, StudyScene } from "./culpeo";
import { useDevMode } from "./dev-context";
import { ThemeToggle } from "./theme-provider";
import styles from "./landing/landing.module.css";
import { useAccount } from "./use-account";
import { AuthDialog } from "./auth-dialog";


export function Landing({ accountsAvailable = true }: { accountsAvailable?: boolean }) {
  const { account, loading } = useAccount(true);
  const [auth, setAuth] = useState<"login" | "register" | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);
  const openLogin = () => { setDiagnostic(false); setAuth("login"); };
  const { local } = useDevMode();
  const canEnter = local || !!account?.user;
  return <div className={`study-width ${styles.page}`}>
    <header>
      <Link href="/" aria-label="Paessed, inicio"><Brand /></Link>
      <ThemeToggle />
      {account?.user && !local && <Link href="/app/perfil" aria-label={`Mi perfil, ${account.profile?.displayName || account.user.email}`}><UserRound size={20}/></Link>}
      {canEnter ? <Link href="/app/inicio">Ir a Inicio</Link> : <button disabled={loading} onClick={openLogin}>Iniciar sesión</button>}
    </header>
    <main>
      <section className={`study-hero ${styles.intro}`}>
        <StudyScene />
        <div className="study-copy">
          <h1>Prepara la PAES de Matemática M1</h1>
          <p>Responde 16 preguntas y descubre qué temas repasar primero.</p>
          {canEnter
            ? <Link className="tactile-primary study-cta" href="/diagnostico">Empezar <ArrowRight size={18}/></Link>
            : <button className="tactile-primary study-cta" disabled={loading} onClick={() => { setDiagnostic(true); setAuth("register"); }}>
                Empezar mi diagnóstico <ArrowRight size={18}/>
              </button>}
        </div>
      </section>
      <section className={styles.modes} aria-label="Formas de estudiar">
        {[
          { icon: Route, title: "Aprender", href: "/app/aprender", detail: "Sesiones de 5 preguntas según tus resultados." },
          { icon: PencilLine, title: "Práctica libre", href: "/app/playground", detail: "Elige el año, los temas o tus preguntas guardadas." },
          { icon: ClipboardList, title: "Ensayos", href: "/app/ensayos", detail: "Resuelve una prueba completa o importa la tuya." },
        ].map(({icon: Icon, title, href, detail}) => <div key={title}>
          <Icon size={22} />
          <h2>{canEnter ? <Link href={href}>{title}<ArrowRight size={16}/></Link> : title}</h2>
          <p>{detail}</p>
        </div>)}
      </section>
    </main>
    <footer><span>© {new Date().getFullYear()} Paessed</span>
      {local ? <Link href="/app/perfil?seccion=datos">Datos locales</Link> : <Link href="/reportar">Reportar un problema</Link>}
    </footer>
    {auth && <AuthDialog mode={auth} diagnostic={diagnostic} accountsAvailable={accountsAvailable} onDismiss={() => setAuth(null)} />}
  </div>;
}
