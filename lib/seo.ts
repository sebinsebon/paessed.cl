import type { Metadata } from "next";

// Use the public production address, not the deployment's preview hostname.
// When a custom domain is connected, update this single origin.
export const siteOrigin = "https://paessed.vercel.app";
export const siteTitle = "PAESSED | Prepara la PAES de Matemática M1 gratis";
export const siteDescription = "Preuniversitario PAES gratuito en Chile: prepara Matemática M1 con diagnóstico, ruta personalizada, ejercicios, ensayos y seguimiento de progreso.";

const socialImage = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "PAESSED, plataforma de preparación para la PAES de Matemática M1" };

export const indexablePaths = [
  "/", "/novedades",
  "/paes/matematica-m1", "/paes/temario-m1", "/paes/ensayos-m1", "/paes/simulador-puntaje",
  "/paes/ejercicios-m1", "/paes/formulario-m1",
  "/paes/m1/numeros", "/paes/m1/algebra", "/paes/m1/geometria", "/paes/m1/probabilidad",
] as const;

export function publicMetadata(path: typeof indexablePaths[number], title: string, description: string): Metadata {
  const url = new URL(path, siteOrigin).href;
  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "PAESSED", locale: "es_CL", type: "website", images: [socialImage] },
    twitter: { card: "summary_large_image", title, description, images: [socialImage] },
  };
}

export const homeMetadata = publicMetadata("/", siteTitle, siteDescription);

export const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "PAESSED",
  url: new URL("/", siteOrigin).href,
  inLanguage: "es-CL",
  description: siteDescription,
};
