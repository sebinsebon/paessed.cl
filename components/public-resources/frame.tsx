import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ChevronRight, GitBranch, BookOpen, ClipboardList, Route, ChartNoAxesColumnIncreasing } from "lucide-react";
import { Brand } from "@/components/culpeo";
import { ThemeToggle } from "@/components/theme-provider";
import { resourcePages, type ResourceKey } from "@/lib/public-resources";
import { repositoryUrl } from "@/components/support-link";
import { GlassLink } from "./glass-link";
import styles from "./resources.module.css";

export function ResourceFrame({ title, description, active, children }: { title: string; description: string; active?: ResourceKey; children: ReactNode }) {
  return <div className={styles.canvas}>
    <div className={styles.shell}>
    <link rel="stylesheet" href="/paessed/katex/katex.min.css" precedence="paessed-katex" />
    <header className={styles.header}>
      <Link href="/" aria-label="PAESSED, inicio"><Brand /></Link>
      <div className={styles.headerActions}><ThemeToggle /><GlassLink href="/login">Iniciar sesión</GlassLink></div>
    </header>
    <main>
      <nav aria-label="Ruta de navegación" className={styles.breadcrumb}>
        <Link href="/">Inicio</Link><ChevronRight aria-hidden="true" size={14} />
        {active === "matematica-m1" ? <span aria-current="page">Recursos M1</span> : <><Link href="/paes/matematica-m1">Recursos M1</Link><ChevronRight aria-hidden="true" size={14} /><span aria-current="page">{active ? resourcePages[active].nav : title}</span></>}
      </nav>
      <div className={styles.hero}><h1>{title}</h1><p>{description}</p><p className={styles.freeNote}>Recursos gratuitos, sin cuenta ni compras.</p></div>
      <nav className={styles.nav} aria-label="Recursos de Matemática M1">
        {(Object.keys(resourcePages) as ResourceKey[]).map(key => <Link key={key} href={`/paes/${key}`} aria-current={active === key ? "page" : undefined}>{resourcePages[key].nav}</Link>)}
      </nav>
      <div className={styles.content}>{children}<StudyCallout /></div>
    </main>
    <footer className={styles.footer}><span>PAESSED · Matemática M1</span><a href={repositoryUrl}>Código en GitHub</a><Link href="/privacidad">Privacidad</Link><Link href="/terminos">Términos</Link><Link href="/reportar">Reportar un problema</Link></footer>
    </div>
  </div>;
}
export function ResourceCard({ href, title, text }: { href: string; title: string; text: string }) {
  return <Link className={styles.card} href={href}><strong>{title}</strong><span>{text}</span><ArrowRight aria-hidden="true" size={20} /></Link>;
}
export function StudyCallout() {
  return <section className={styles.cta}>
    <div className={styles.ctaIntro}><h2>Todo esto y mucho más, gratis en PAESSED</h2><p>Un preuniversitario online sin fines de lucro. Crea una cuenta gratuita para guardar tu progreso y acceder a la plataforma completa, sin compras dentro de la aplicación.</p></div>
    <ul className={styles.featureList}>
      <li><Route aria-hidden="true" size={21}/><span><strong>Ruta personalizada</strong><small>Diagnóstico y aprendizaje adaptativo</small></span></li>
      <li><BookOpen aria-hidden="true" size={21}/><span><strong>Práctica por contenido</strong><small>Ejercicios y revisión de errores</small></span></li>
      <li><ClipboardList aria-hidden="true" size={21}/><span><strong>Ensayos completos</strong><small>Practica y guarda tus resultados</small></span></li>
      <li><ChartNoAxesColumnIncreasing aria-hidden="true" size={21}/><span><strong>Tu progreso</strong><small>Metas, dominio por tema y racha</small></span></li>
    </ul>
    <div className={styles.ctaActions}><GlassLink primary href="/registro">Empezar gratis <ArrowRight aria-hidden="true" size={18}/></GlassLink><a className={styles.repoLink} href={repositoryUrl}><GitBranch aria-hidden="true" size={19}/> Ver código público en GitHub</a></div>
  </section>;
}
