import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paessed - Inicio",
  description: "Paessed - Inicio",
};

import { redirect } from "next/navigation";
import { localStudy } from "@/lib/server/entry";
import { siteVersion } from "@/lib/site-version";
import { Landing } from "@/components/landing";
import { authConfigured } from "@/lib/server/auth";

export default async function Home() {
  if (localStudy()) redirect("/app/inicio");
  return <Landing version={siteVersion} accountsAvailable={authConfigured()} />;
}
