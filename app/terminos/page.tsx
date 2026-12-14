import type { Metadata } from "next";
import Link from "next/link";
import { PublicInformationPage } from "@/components/public-information-page";

export const metadata: Metadata = {
  title: "Términos de uso | Paessed",
  robots: { index: false },
};

export default function TermsPage() {
  return (
    <PublicInformationPage title="Términos de uso">
      <p className="text-sm font-semibold">Borrador para revisión antes del lanzamiento</p>
      <section>
        <h2>Uso educativo</h2>
        <p>Paessed ofrece herramientas para practicar Matemática M1. Usa los resultados del diagnóstico y los ensayos como orientación para tu estudio.</p>
      </section>
      <section>
        <h2>Tu cuenta y tus respaldos</h2>
        <p>Cuida el acceso a tu cuenta y revisa qué datos están disponibles en cada dispositivo. Exporta un respaldo desde «Datos locales» para conservar tus ensayos importados y otros datos guardados en el navegador.</p>
      </section>
      <section>
        <h2>Materiales importados</h2>
        <p>Usa materiales propios o materiales que tengas permiso para utilizar. Antes de compartir un respaldo, comprueba qué archivos incluye y si puedes distribuirlos.</p>
      </section>
      <Link href="/privacidad" className="w-fit font-semibold text-[var(--primary-accent)] underline underline-offset-4">Leer sobre privacidad</Link>
    </PublicInformationPage>
  );
}
