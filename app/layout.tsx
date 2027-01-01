import type { Metadata } from "next";
import { siteOrigin, siteTitle, siteDescription } from "@/lib/seo";
import localFont from "next/font/local";
import "./globals.css";
import "./study.css";
import "./rewards.css";
import "./glass.css";
import "./shortcut-motion.css";
import "sileo/styles.css";
import { DevPanel } from "@/components/dev-panel";
import { devModeAvailable } from "@/lib/auth/dev-mode";
import { devBypassActive, localStudy, publicStudyDemo } from "@/lib/server/entry";
import { ThemeProvider } from "@/components/theme-provider";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { analyticsEnabled } from "@/lib/analytics/config";
import { DevModeProvider } from "@/components/dev-context";

// Session and dev-cookie decisions must be evaluated on every request, including
// deployments built before authentication credentials were provisioned.
export const dynamic = "force-dynamic";

const plusJakarta = localFont({
  src: "../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  weight: "200 800",
  display: "swap",
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  metadataBase: new URL(siteOrigin),
  // Only deliberately public content opts into indexing. This keeps account,
  // diagnostic and draft legal pages out of search results.
  robots: { index: false, follow: true },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    siteName: "Paessed",
    locale: "es_CL",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

const themeBootstrap = `(() => {
  try {
    const saved = localStorage.getItem("paessed-theme");
    const dark = saved !== "light";
    document.documentElement.classList.toggle("dark", dark);
  } catch {}
})();`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const local = localStudy() || publicStudyDemo();
  const devAvailable = devModeAvailable();
  const devActive = devAvailable && await devBypassActive();
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        {(devActive || publicStudyDemo()) && <script dangerouslySetInnerHTML={{ __html: "window.__PAESSED_DEV_SANDBOX__ = true;" + (local ? "window.__PAESSED_LOCAL_STUDY__ = true;" : "") }} />}
      </head>
      <body className={plusJakarta.variable}>
        <ThemeProvider>
          <DevModeProvider active={devActive && !local} available={devAvailable && !local} local={local}>
            {children}
            {analyticsEnabled() && !local && !devActive && <AnalyticsConsent />}
            {devAvailable && !local && <DevPanel active={devActive} />}
          </DevModeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
