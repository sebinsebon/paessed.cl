import type { Metadata } from "next";
import { PublicInformationPage } from "@/components/public-information-page";
import { siteVersion } from "@/lib/site-version";

export const metadata: Metadata = { title: "Novedades de Paessed" };

export default function ReleaseNotesPage() {
  return (
    <PublicInformationPage title="Novedades">
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-5 sm:p-7">
        <h2><span className="me-2 font-mono text-sm text-[var(--primary-accent)]">{siteVersion}</span> Primera versión de Paessed</h2>
        <ul className="list-disc space-y-2 ps-5">
          <li>Responde 16 preguntas de diagnóstico para descubrir qué temas de Matemática M1 repasar primero.</li>
          <li>Sigue tu ruta de estudio o elige preguntas por tema y año en Práctica libre.</li>
          <li>Resuelve ensayos completos y retómalos donde quedaste.</li>
          <li>Importa tus propios ensayos para practicar con ellos desde el mismo navegador.</li>
        </ul>
      </section>
    </PublicInformationPage>
  );
}
