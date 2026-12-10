import type { MetadataRoute } from "next";
import { generatePublicSitemap } from "@/lib/server/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return generatePublicSitemap();
}
