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
      <p className="text-sm font-semibold">Condiciones de uso · Versión en desarrollo</p>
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
      <section>
        <h2>Aportes voluntarios</h2>
        <p>Apoyar a Paessed es opcional. El enlace abre Fintoc, donde puedes revisar el destinatario y el monto antes de confirmar. El aporte no cambia tu acceso a las funciones de estudio.</p>
      </section>
      <section>
        <h2>Durante el desarrollo</h2>
        <p>Las funciones y preguntas pueden cambiar. Paessed no garantiza un puntaje en la PAES. Si detectas un error, puedes <Link className="underline" href="/reportar">reportarlo aquí</Link>.</p>
      </section>
      <Link href="/privacidad" className="w-fit font-semibold text-[var(--primary-accent)] underline underline-offset-4">Leer sobre privacidad</Link>
    </PublicInformationPage>
  );
}
