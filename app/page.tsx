import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paessed - Inicio",
  description: "Paessed - Inicio",
};

import { redirect } from "next/navigation";
import { localStudy, publicStudyDemo } from "@/lib/server/entry";
import { Landing } from "@/components/landing";
import { authConfigured } from "@/lib/server/auth";

export default async function Home() {
  if (localStudy() || publicStudyDemo()) redirect("/app/inicio");
  return <Landing accountsAvailable={authConfigured()} />;
}
