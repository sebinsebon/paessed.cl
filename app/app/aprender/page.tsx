import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paessed - Aprender",
  description: "Paessed - Aprender",
};

import { LearnExperience } from "@/components/learning/learn-experience";

export default function LearnPage() {
  return <LearnExperience />;
}
