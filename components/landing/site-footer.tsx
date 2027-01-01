import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { GitBranch } from "lucide-react";
import { repositoryUrl } from "../support-link";
import styles from "./site-footer.module.css";

function SantiagoClock() {
  const [time, setTime] = useState("--:--:--");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <p className={styles.clock}>Santiago de Chile <time>{time}</time></p>;
}

const rise = (i: number) => ({
  initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true },
  transition: { type: "spring" as const, bounce: 0, duration: .6, delay: i * .08 },
});

export function SiteFooter({ version, local, canEnter, loading, onDiagnostic, onCover }: {
  onCover: (covering: boolean) => void;
  version: string;
  local: boolean;
  canEnter: boolean;
  loading: boolean;
  onDiagnostic: () => void;
}) {
  // La cabecera se retira cuando el pie llega arriba: el logo naranjo no se lee sobre naranjo.
  const ref = useRef<HTMLElement>(null);
  const covering = useInView(ref, { margin: "0px 0px -55% 0px" });
  useEffect(() => onCover(covering), [covering, onCover]);
  return (
    <footer ref={ref} className={styles.footer}>
      <div className={`study-width ${styles.top}`}>
        <motion.nav aria-label="Recursos" className={styles.group} {...rise(0)}>
          <h2>Estudiar</h2>
          <ul>
            <li><Link href="/paes/matematica-m1">Guías PAES M1</Link></li>
            <li><Link href="/paes/ejercicios-m1">Ejercicios M1 resueltos</Link></li>
            <li><Link href="/paes/ensayos-m1">Miniensayos M1 gratis</Link></li>
            <li>{canEnter
              ? <Link href="/diagnostico">Diagnóstico M1</Link>
              : <button type="button" disabled={loading} onClick={onDiagnostic}>Diagnóstico M1</button>}
            </li>
            {canEnter ? <>
              <li><Link href="/app/aprender">Aprender</Link></li>
              <li><Link href="/app/playground">Práctica libre</Link></li>
              <li><Link href="/app/ensayos">Ensayos</Link></li>
            </> : <li><a href="#practica">Modos de práctica</a></li>}
          </ul>
        </motion.nav>
        <motion.nav aria-label="Comunidad" className={styles.group} {...rise(1)}>
          <h2>Proyecto</h2>
          <ul>
            <li><a href={repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub</a></li>
            <li><a href={`${repositoryUrl}/graphs/contributors`} target="_blank" rel="noopener noreferrer">Colaboradores</a></li>
            <li><Link href="/novedades">Novedades</Link></li>
            <li>{local
              ? <Link href="/app/perfil?seccion=datos">Datos locales</Link>
              : <Link href="/reportar">Reportar un problema</Link>}
            </li>
          </ul>
        </motion.nav>
        <SantiagoClock />
      </div>
      <div className="study-width">
        <motion.img className={styles.wordmark} src="/paessed-logo.svg" alt="Paessed"
          initial={{ opacity: 0, y: "35%" }} whileInView={{ opacity: 1, y: "0%" }} viewport={{ once: true, amount: .2 }}
          transition={{ type: "spring", bounce: .12, duration: .9 }}/>
        <div className={styles.bottom}>
          <small>© {new Date().getFullYear()} Paessed · Matemática M1</small>
          <nav aria-label="Información legal">
            <Link href="/privacidad">Privacidad</Link>
            <Link href="/terminos">Términos de uso</Link>
          </nav>
          <Link href="/novedades" className={styles.version} aria-label={`Novedades de Paessed, versión ${version}`}>
            <GitBranch size={15} aria-hidden="true" /> {version}
          </Link>
        </div>
      </div>
    </footer>
  );
}
