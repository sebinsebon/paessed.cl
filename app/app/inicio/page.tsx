import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paessed - Inicio",
  description: "Paessed - Inicio",
};

import { DashboardHome } from "@/components/dashboard-home";

export default function AppHomePage() {
  return <DashboardHome />;
}
