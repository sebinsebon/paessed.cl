import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paessed - Perfil",
  description: "Paessed - Perfil",
};

import { LearningProfilePage } from "@/components/learning-profile";

export default function ProfilePage() {
  return <LearningProfilePage />;
}
