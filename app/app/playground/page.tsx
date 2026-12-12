import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paessed - Práctica libre",
  description: "Paessed - Práctica libre",
};

import { PlaygroundExperience } from "@/components/product-pages";

export default function PlaygroundPage() {
  return <PlaygroundExperience />;
}
