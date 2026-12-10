import "server-only";
import type { MetadataRoute } from "next";
import { connectDatabase } from "@/db/connection";
import { listPublicProjects } from "@/lib/server/project-service";

const DEFAULT_CANONICAL_ORIGIN = "https://davidatha.my.id";

const STATIC_PUBLIC_PATHS = [
  "/",
  "/profile",
  "/now",
  "/contact",
  "/portfolio/projects",
  "/portfolio/github",
] as const;

export function getCanonicalSiteOrigin(rawOrigin = process.env.APP_ORIGIN): string {
  if (!rawOrigin) return DEFAULT_CANONICAL_ORIGIN;
  try {
    const parsed = new URL(rawOrigin);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.origin;
    }
  } catch {
    // Fallback to canonical domain when APP_ORIGIN is invalid or unset
  }
  return DEFAULT_CANONICAL_ORIGIN;
}

export function buildRobotsMetadata(origin = getCanonicalSiteOrigin()): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api", "/api/"],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}

export function buildSitemapEntries(
  origin: string,
  publishedProjectSlugs: readonly string[],
): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = STATIC_PUBLIC_PATHS.map((pathname) => ({
    url: `${origin}${pathname === "/" ? "" : pathname}`,
    changeFrequency: pathname === "/" || pathname === "/now" ? "weekly" : "monthly",
    priority: pathname === "/" ? 1 : 0.7,
  }));

  const projectEntries: MetadataRoute.Sitemap = publishedProjectSlugs.map((slug) => ({
    url: `${origin}/portfolio/projects/${encodeURIComponent(slug)}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticEntries, ...projectEntries];
}

export async function generatePublicSitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getCanonicalSiteOrigin();
  let publishedSlugs: string[] = [];
  try {
    const connection = await connectDatabase();
    try {
      const result = await listPublicProjects(connection.db);
      if (result.enabled) {
        publishedSlugs = result.items.map((item) => item.slug);
      }
    } finally {
      await connection.close();
    }
  } catch {
    publishedSlugs = [];
  }
  return buildSitemapEntries(origin, publishedSlugs);
}
