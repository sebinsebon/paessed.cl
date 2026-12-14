import { siteVersion } from "@/lib/site-version";
import { Landing } from "@/components/landing";
import { authConfigured } from "@/lib/server/auth";

export default function CoverPage() {
  return <Landing version={siteVersion} accountsAvailable={authConfigured()} />;
}
