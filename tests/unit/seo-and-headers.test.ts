import { describe, expect, it, vi } from "vitest";
import nextConfig, { buildSecurityHeaders } from "../../next.config";

vi.mock("server-only", () => ({}));
vi.mock("@/db/connection", () => ({ connectDatabase: vi.fn() }));
vi.mock("@/lib/server/project-service", () => ({ listPublicProjects: vi.fn() }));

import { buildRobotsMetadata, buildSitemapEntries } from "../../src/lib/server/seo";

describe("security headers and SEO metadata", () => {
  it("configures CSP, HSTS, X-Frame-Options, and Referrer-Policy in next.config.ts", async () => {
    const headerRules = await nextConfig.headers?.();
    expect(headerRules).toBeDefined();
    expect(headerRules?.[0]?.source).toBe("/(.*)");

    const headerMap = new Map(headerRules?.[0]?.headers.map((h) => [h.key, h.value]));
    expect(headerMap.get("Content-Security-Policy")).toContain("default-src 'self'");
    expect(headerMap.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
    expect(headerMap.get("Strict-Transport-Security")).toContain("max-age=31536000");
    expect(headerMap.get("X-Frame-Options")).toBe("DENY");
    expect(headerMap.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");

    const prodMap = new Map(buildSecurityHeaders(true).map((h) => [h.key, h.value]));
    expect(prodMap.get("Content-Security-Policy")).toContain("upgrade-insecure-requests");
  });

  it("disallows admin and api routes in robots.txt", () => {
    const robots = buildRobotsMetadata("https://davidatha.my.id");
    const firstRule = Array.isArray(robots.rules) ? robots.rules[0] : robots.rules;
    expect(firstRule?.allow).toBe("/");
    expect(firstRule?.disallow).toEqual(["/admin", "/admin/", "/api", "/api/"]);
    expect(robots.sitemap).toBe("https://davidatha.my.id/sitemap.xml");
  });

  it("includes only static public pages and published project slugs in sitemap.xml", () => {
    const entries = buildSitemapEntries("https://davidatha.my.id", ["alpha-project"]);
    const urls = entries.map((e) => e.url);
    expect(urls).toContain("https://davidatha.my.id");
    expect(urls).toContain("https://davidatha.my.id/profile");
    expect(urls).toContain("https://davidatha.my.id/now");
    expect(urls).toContain("https://davidatha.my.id/contact");
    expect(urls).toContain("https://davidatha.my.id/portfolio/projects");
    expect(urls).toContain("https://davidatha.my.id/portfolio/github");
    expect(urls).toContain("https://davidatha.my.id/portfolio/projects/alpha-project");
    expect(urls.some((u) => u.includes("/admin") || u.includes("/api"))).toBe(false);
  });
});
