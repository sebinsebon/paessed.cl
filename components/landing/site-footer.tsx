import Link from "next/link";
import { Tag } from "lucide-react";
import { Brand } from "../culpeo";
import styles from "./site-footer.module.css";

export function SiteFooter({ version, local, canEnter, loading, onDiagnostic }: {
  version: string;
  local: boolean;
  canEnter: boolean;
  loading: boolean;
  onDiagnostic: () => void;
}) {
  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        <div className={styles.brand}>
          <Link href="/" aria-label="Paessed, inicio"><Brand /></Link>
          <p>Prepárate para la PAES de Matemática M1.</p>
        </div>
        <nav aria-label="Estudiar" className={styles.group}>
          <h2>Estudiar</h2>
          <ul>
            <li>{canEnter
              ? <Link href="/diagnostico">Diagnóstico M1</Link>
              : <button type="button" disabled={loading} onClick={onDiagnostic}>Diagnóstico M1</button>}
            </li>
            {canEnter ? <>
              <li><Link href="/app/aprender">Aprender</Link></li>
              <li><Link href="/app/playground">Práctica libre</Link></li>
              <li><Link href="/app/ensayos">Ensayos</Link></li>
            </> : <li><a href="#practica">Explorar modos de práctica</a></li>}
          </ul>
        </nav>
        <nav aria-label="Ayuda" className={styles.group}>
          <h2>Ayuda</h2>
          <ul><li>{local
            ? <Link href="/app/perfil?seccion=datos">Datos locales</Link>
            : <Link href="/reportar">Reportar un problema</Link>}
          </li></ul>
        </nav>
      </div>
      <div className={styles.bottom}>
        <small>© {new Date().getFullYear()} Paessed</small>
        <nav aria-label="Información legal">
          <Link href="/privacidad">Privacidad</Link>
          <Link href="/terminos">Términos de uso</Link>
        </nav>
        <Link href="/novedades" className={styles.version} aria-label={`Novedades de Paessed, versión ${version.slice(1)}`}>
          <Tag size={14} aria-hidden="true" /> {version}
        </Link>
      </div>
    </footer>
  );
}
