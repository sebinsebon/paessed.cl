import type { Metadata } from "next";
import { homeMetadata, websiteStructuredData } from "@/lib/seo";

export const metadata: Metadata = homeMetadata;

import { redirect } from "next/navigation";
import { localStudy } from "@/lib/server/entry";
import { siteVersion } from "@/lib/site-version";
import { Landing } from "@/components/landing";
import { authConfigured } from "@/lib/server/auth";

export default async function Home() {
  if (localStudy()) redirect("/app/inicio");
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteStructuredData).replace(/</g, "\\u003c") }} />
    <Landing version={siteVersion} accountsAvailable={authConfigured()} />
  </>;
}
