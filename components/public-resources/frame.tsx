import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Brand } from "@/components/culpeo";
import { ThemeToggle } from "@/components/theme-provider";
import { resourcePages, type ResourceKey } from "@/lib/public-resources";
import styles from "./resources.module.css";

export function ResourceFrame({ title, description, active, children }: { title: string; description: string; active?: ResourceKey; children: ReactNode }) {
  return <div className={styles.shell}>
    <header className={styles.header}>
      <Link href="/" aria-label="PAESSED, inicio"><Brand /></Link>
      <div className={styles.headerActions}><ThemeToggle /><Link className={styles.login} href="/login">Iniciar sesión</Link></div>
    </header>
    <main>
      <nav aria-label="Ruta de navegación" className={styles.breadcrumb}>
        <Link href="/">Inicio</Link><ChevronRight aria-hidden="true" size={14} />
        {active === "matematica-m1" ? <span aria-current="page">Recursos M1</span> : <><Link href="/paes/matematica-m1">Recursos M1</Link><ChevronRight aria-hidden="true" size={14} /><span aria-current="page">{active ? resourcePages[active].nav : title}</span></>}
      </nav>
      <div className={styles.hero}><h1>{title}</h1><p>{description}</p></div>
      <nav className={styles.nav} aria-label="Recursos de Matemática M1">
        {(Object.keys(resourcePages) as ResourceKey[]).map(key => <Link key={key} href={`/paes/${key}`} aria-current={active === key ? "page" : undefined}>{resourcePages[key].nav}</Link>)}
      </nav>
      <div className={styles.content}>{children}</div>
    </main>
    <footer className={styles.footer}><span>PAESSED · Matemática M1</span><Link href="/privacidad">Privacidad</Link><Link href="/terminos">Términos</Link><Link href="/reportar">Reportar un problema</Link></footer>
  </div>;
}
export function ResourceCard({ href, title, text }: { href: string; title: string; text: string }) {
  return <Link className={styles.card} href={href}><strong>{title}</strong><span>{text}</span><ArrowRight aria-hidden="true" size={20} /></Link>;
}
export function StudyCallout() {
  return <section className={styles.cta}><div><h2>Practica con tu propia ruta</h2><p>Regístrate gratis para guardar tus resultados y seguir estudiando en el modo Aprender de PAESSED.</p></div><Link className={styles.primary} href="/registro">Crear cuenta <ArrowRight aria-hidden="true" size={18}/></Link></section>;
}
