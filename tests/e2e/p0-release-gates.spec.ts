import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import { validateDatabaseUrl } from "../../src/lib/server/environment";

test.describe("TASK-028 P0 Release Gates (Admin 401 precheck, 390px project detail, A11y & Perf)", () => {
  test("all /api/admin/* endpoints return 401 UNAUTHENTICATED (never 503) to anonymous GET callers", async ({ request }) => {
    const routes = [
      "/api/admin/dashboard",
      "/api/admin/content",
      "/api/admin/profile",
      "/api/admin/projects",
      "/api/admin/media",
      "/api/admin/backup",
      "/api/admin/settings",
    ];
    for (const route of routes) {
      const res = await request.get(route);
      expect(res.status(), `Expected 401 on ${route}`).toBe(401);
      expect(res.headers()["cache-control"]).toContain("no-store");
    }
  });

  test("renders /portfolio/projects/[slug] at 390px phone viewport without horizontal overflow and records cold/warm paint & transfer", async ({
    browser,
  }) => {
    if (existsSync(".env.test.local") && !process.env.DATABASE_URL) {
      process.loadEnvFile(".env.test.local");
    }
    const dbUrl = validateDatabaseUrl(process.env.DATABASE_URL, "test");
    const client = new Client({ connectionString: dbUrl });
    const projectId = randomUUID();
    const slug = `task028-mobile-audit-${projectId.slice(0, 8)}`;

    await client.connect();
    let prevHold: Record<string, unknown> | null = null;
    try {
      const reg = await client.query<{ tbl: string | null }>(`SELECT to_regclass('public.content_items') AS tbl`);
      if (!reg.rows[0]?.tbl) {
        await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
        await client.query(`GRANT USAGE ON SCHEMA public TO davidatha_test_runtime`).catch(() => undefined);
        await client.query(`GRANT SELECT ON TABLE public.content_items, public.projects, public.project_technologies, public.repository_references, public.content_categories, public.content_tags, public.content_media, public.media_assets, public.website_settings, public.categories, public.tags TO davidatha_test_runtime`).catch(() => undefined);
      }
      const holdRes = await client.query<{ value: Record<string, unknown> }>(
        `SELECT value FROM website_settings WHERE setting_key = 'distribution_hold' LIMIT 1`,
      );
      prevHold = holdRes.rows[0]?.value ?? null;
      await client.query(
        `INSERT INTO website_settings (id, setting_key, value, updated_at)
         VALUES ($1, 'distribution_hold', '{"active":false}'::jsonb, now())
         ON CONFLICT (setting_key) DO UPDATE SET value = '{"active":false}'::jsonb, updated_at = now()`,
        [randomUUID()],
      );
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO content_items (id, kind, slug, title, publication_status, visibility, published_at, lock_version)
         VALUES ($1, 'project', $2, 'Proyek Audit Mobile 390px', 'published', 'public', now(), 1)`,
        [projectId, slug],
      );
      await client.query(
        `INSERT INTO projects (id, summary, contribution, ai_assistance, method, featured)
         VALUES ($1, 'Ringkasan audit viewport 390px dan metrik performa cold-cache.', 'Implementasi penuh oleh pemilik pada uji sintetis.', 'Tidak ada.', 'Observasi Playwright terisolasi.', true)`,
        [projectId],
      );
      await client.query(
        `INSERT INTO project_technologies (id, project_id, name, sort_order) VALUES ($1, $2, 'TypeScript', 0)`,
        [randomUUID(), projectId],
      );
      await client.query("COMMIT");

      // Cold-cache context at 390x844 mobile viewport
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();

      let totalTransferBytes = 0;
      page.on("response", async (response) => {
        try {
          const headers = await response.allHeaders();
          const len = Number(headers["content-length"] ?? 0);
          if (Number.isFinite(len) && len > 0) {
            totalTransferBytes += len;
          }
        } catch {
          // Ignore aborted responses
        }
      });

      await page.goto(`/portfolio/projects/${slug}`, { waitUntil: "load" });
      await expect(page.getByRole("heading", { level: 1, name: "Proyek Audit Mobile 390px" })).toBeVisible();

      const mobileMetrics = await page.evaluate(async () => {
        await document.fonts.ready;
        const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
        const paints = performance.getEntriesByType("paint");
        const fp = paints.find((p) => p.name === "first-paint")?.startTime ?? null;
        const fcp = paints.find((p) => p.name === "first-contentful-paint")?.startTime ?? null;
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          fontCount: document.fonts.size,
          firstPaintMs: fp !== null ? Math.round(fp) : null,
          fcpMs: fcp !== null ? Math.round(fcp) : null,
          domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
          hasMainLandmark: Boolean(document.querySelector("main")),
          hasSkipLink: Boolean(document.querySelector('a[href="#main-content"]')),
        };
      });

      expect(mobileMetrics.scrollWidth).toBeLessThanOrEqual(mobileMetrics.innerWidth);
      expect(mobileMetrics.hasMainLandmark).toBe(true);
      expect(mobileMetrics.hasSkipLink).toBe(true);

      // Warm-cache reload
      await page.reload({ waitUntil: "load" });
      const warmFcp = await page.evaluate(() => {
        const paints = performance.getEntriesByType("paint");
        const fcp = paints.find((p) => p.name === "first-contentful-paint")?.startTime ?? null;
        return fcp !== null ? Math.round(fcp) : null;
      });

      console.info(
        "TASK028_MOBILE_390_PERF",
        JSON.stringify({
          slug,
          viewport: "390x844",
          ...mobileMetrics,
          warmFcpMs: warmFcp,
          observedContentLengthKiB: Number((totalTransferBytes / 1024).toFixed(1)),
        }),
      );

      await context.close();
    } finally {
      if (prevHold) {
        await client.query(
          `UPDATE website_settings SET value = $1::jsonb, updated_at = now() WHERE setting_key = 'distribution_hold'`,
          [JSON.stringify(prevHold)],
        ).catch(() => undefined);
      } else {
        await client.query(`DELETE FROM website_settings WHERE setting_key = 'distribution_hold'`).catch(() => undefined);
      }
      await client.query("BEGIN").catch(() => undefined);
      await client.query(`DELETE FROM project_technologies WHERE project_id = $1`, [projectId]).catch(() => undefined);
      await client.query(`DELETE FROM projects WHERE id = $1`, [projectId]).catch(() => undefined);
      await client.query(`DELETE FROM content_items WHERE id = $1`, [projectId]).catch(() => undefined);
      await client.query("COMMIT").catch(() => undefined);
      await client.end().catch(() => undefined);
    }
  });

  test("serves production security headers on public and admin pages and exposes public-only robots.txt and sitemap.xml", async ({ request }) => {
    for (const pathname of ["/", "/admin/login"]) {
      const response = await request.get(pathname);
      expect(response.status()).toBe(200);
      const headers = response.headers();
      expect(headers["content-security-policy"]).toContain("default-src 'self'");
      expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
      expect(headers["strict-transport-security"]).toContain("max-age=31536000");
      expect(headers["x-frame-options"]).toBe("DENY");
      expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    }

    const robotsResponse = await request.get("/robots.txt");
    expect(robotsResponse.status()).toBe(200);
    const robotsText = await robotsResponse.text();
    expect(robotsText).toContain("Disallow: /admin");
    expect(robotsText).toContain("Disallow: /api");

    const sitemapResponse = await request.get("/sitemap.xml");
    expect(sitemapResponse.status()).toBe(200);
    const sitemapXml = await sitemapResponse.text();
    expect(sitemapXml).toContain("/profile");
    expect(sitemapXml).toContain("/portfolio/projects");
    expect(sitemapXml).not.toContain("/admin");
  });
});
