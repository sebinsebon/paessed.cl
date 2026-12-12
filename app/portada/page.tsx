import { Landing } from "@/components/landing";
import { authConfigured } from "@/lib/server/auth";

export default function CoverPage() {
  return <Landing accountsAvailable={authConfigured()} />;
}
