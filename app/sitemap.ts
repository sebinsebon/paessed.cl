import type { MetadataRoute } from "next";
import { indexablePaths, siteOrigin } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return indexablePaths.map(path => ({ url: new URL(path, siteOrigin).href }));
}
