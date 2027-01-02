"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type PointerEvent } from "react";
import { Button } from "glisse";
import { ArrowLeft } from "lucide-react";
import { useTheme } from "./theme-provider";
import { repositoryUrl } from "./support-link";
import styles from "./not-found-page.module.css";

const studyLinks = [
  ["Guías PAES M1", "/paes/matematica-m1"],
  ["Ejercicios M1 resueltos", "/paes/ejercicios-m1"],
  ["Miniensayos M1 gratis", "/paes/ensayos-m1"],
  ["Diagnóstico M1", "/diagnostico"],
  ["Aprender", "/app/aprender"],
  ["Práctica libre", "/app/playground"],
  ["Ensayos", "/app/ensayos"],
] as const;

export function NotFoundPage({ version, year }: { version: string; year: number }) {
  const router = useRouter();
  const { dark } = useTheme();
  const digits = useRef<(HTMLSpanElement | null)[]>([]);

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const digit of digits.current) {
      if (!digit) continue;
      const box = digit.getBoundingClientRect();
      const proximity = Math.max(0, 1 - Math.hypot(event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2) / (box.width * 2));
      digit.style.setProperty("--digit-weight", String(Math.round(700 + 200 * proximity * proximity * (3 - 2 * proximity))));
    }
  }

  function resetDigits() {
    for (const digit of digits.current) digit?.style.removeProperty("--digit-weight");
  }

  function replay(digit: HTMLSpanElement) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    digit.getAnimations().forEach(animation => animation.cancel());
    digit.animate([
      { transform: "translateY(-130vh)", offset: 0 },
      { transform: "translateY(0) scale(1.1,.9)", offset: .58 },
      { transform: "translateY(-.15em)", offset: .76 },
      { transform: "translateY(0)", offset: 1 },
    ], { duration: 950, easing: "ease-in" });
  }

  return (
    <div className={styles.page} data-theme={dark ? "dark" : "light"}>
      <main className={styles.stage} onPointerMove={onPointerMove} onPointerLeave={resetDigits}>
        <div className={styles.grid} aria-hidden="true" />
        <div className={styles.copy}>
          <h1>Página no encontrada</h1>
          <Button variant="filled" tint="#ff822d" size="lg" className={styles.home} onClick={() => router.push("/")}>
            <ArrowLeft size={20} aria-hidden="true" /> Volver al inicio
          </Button>
        </div>
        <div className={styles.digits} role="img" aria-label="Error 404">
          {[4, 0, 4].map((digit, index) => (
            <span key={index} ref={node => { digits.current[index] = node; }} aria-hidden="true" className={styles.digit}
              onPointerDown={event => replay(event.currentTarget)}>{digit}</span>
          ))}
        </div>
      </main>
      <footer className={styles.footer}>
        <div className={styles.brand}>
          <Link href="/" aria-label="Paessed, inicio"><img src="/paessed-logo.svg" alt="Paessed" width={2000} height={363} /></Link>
          <div className={styles.bottom}>
            <small>© {year} Paessed · Matemática M1</small>
            <Link href="/privacidad">Privacidad</Link>
            <Link href="/terminos">Términos de uso</Link>
            <Link href="/novedades" className={styles.version} aria-label={`Novedades de Paessed, versión ${version}`}>{version}</Link>
          </div>
        </div>
        <nav aria-label="Recursos">
          <h2>Estudiar</h2>
          {studyLinks.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <nav aria-label="Proyecto">
          <h2>Proyecto</h2>
          <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={`${repositoryUrl}/graphs/contributors`} target="_blank" rel="noopener noreferrer">Colaboradores</a>
          <Link href="/novedades">Novedades</Link>
          <Link href="/reportar">Reportar un problema</Link>
        </nav>
      </footer>
    </div>
  );
}
