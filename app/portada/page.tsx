import type { Metadata } from "next";
import { homeMetadata } from "@/lib/seo";
import { siteVersion } from "@/lib/site-version";
import { Landing } from "@/components/landing";
import { authConfigured } from "@/lib/server/auth";

// Same landing content as /; retain this route for existing navigation.
export const metadata: Metadata = homeMetadata;

export default function CoverPage() {
  return <Landing version={siteVersion} accountsAvailable={authConfigured()} />;
}
