import type { Metadata } from "next";
import { publicMetadata } from "@/lib/seo";
import { PublicInformationPage } from "@/components/public-information-page";
import { siteVersion } from "@/lib/site-version";

export const metadata: Metadata = publicMetadata(
  "/novedades",
  "Novedades de PAESSED | Actualizaciones de Matemática M1",
  "Conoce las últimas mejoras de PAESSED para preparar la PAES de Matemática M1: diseño, ejercicios, práctica libre y ensayos.",
);

export default function ReleaseNotesPage() {
  return (
    <PublicInformationPage title="Novedades">
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-5 sm:p-7">
        <h2><span className="me-2 font-mono text-sm text-[var(--primary-accent)]">{siteVersion}</span> Nuevo dise?o y mejoras en m?vil</h2>
        <ul className="list-disc space-y-2 ps-5">
          <li>El estilo de Inicio llega a Aprender, Pr?ctica libre, Ensayos, Perfil y los controles del visor.</li>
          <li>Las ilustraciones de Pr?ctica libre y Ensayos ahora se muestran en celular. Ajustamos el movimiento del cursor y la salida del efecto morado.</li>
          <li>La burbuja de navegaci?n se mantiene alineada y la tarjeta del perfil tiene espacio al pie del men? lateral.</li>
          <li>Las alternativas mantienen su tama?o al dibujar y puedes volver a desplazarte despu?s de salir del visor.</li>
        </ul>
      </section>
      <section className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-5 sm:p-7">
        <h2><span className="me-2 font-mono text-sm text-[var(--primary-accent)]">v0.1.0</span> Paessed en desarrollo</h2>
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
