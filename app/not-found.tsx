import { NotFoundPage } from "@/components/not-found-page";
import { siteVersion } from "@/lib/site-version";

export default function NotFound() {
  return <NotFoundPage version={siteVersion} year={new Date().getFullYear()} />;
}
