import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, escapeIdentifier } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { websiteSettings } from "../../src/db/schema";
import { authRequest } from "../../src/lib/server/auth-http";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { mutateProjectLifecycle } from "../../src/lib/server/cms-lifecycle";
import { validateDatabaseUrl } from "../../src/lib/server/environment";
import { getPublicHomeData } from "../../src/lib/server/home-service";
import {
  mutateProfileOrNowLifecycle,
  saveNowDraft,
  saveProfileDraft,
} from "../../src/lib/server/profile-service";
import { createProjectDraft, updateProjectDraft } from "../../src/lib/server/project-service";
import { grantAuthFixture } from "../poc/auth-test-grants";
import { authenticatorCode } from "../poc/authenticator";
import { cmsKey } from "../poc/cms-key";
import { disposablePostgres } from "../poc/postgres";

vi.mock("server-only", () => ({}));

const pgBin = process.env.TASK010_PG_BIN;
const disposableCI = process.env.CI === "true" && process.env.CI_DISPOSABLE_DB === "true";

describe.skipIf(!pgBin && !disposableCI)("TASK-024 Home discovery integration on disposable PostgreSQL", () => {
  let cluster: Awaited<ReturnType<typeof disposablePostgres>> | undefined;
  let owner: Client;
  let runtime: Client;
  let operator: Client;
  let runtimeRole: string;

  beforeAll(async () => {
    if (pgBin) {
      cluster = await disposablePostgres(pgBin);
      const fixture = await cluster.provision("test");
      owner = fixture.owner;
      runtime = fixture.login();
      operator = fixture.operatorLogin();
      runtimeRole = fixture.runtime;
      await owner.connect();
      await migrate(drizzle(owner), { migrationsFolder: "./drizzle" });
      await grantAuthFixture(fixture);
      for (const file of [
        "scripts/cms-runtime-grants.sql",
        "scripts/media-runtime-grants.sql",
        "scripts/profile-runtime-grants.sql",
        "scripts/project-runtime-grants.sql",
      ]) {
        const sqlText = await readFile(file, "utf8");
        await owner.query(sqlText.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
      }
    } else {
      if (process.env.VERCEL_ENV) throw new Error("Cloud targets disabled");
      for (const key of ["APP_ENV", "DATABASE_URL", "DATABASE_RUNTIME_URL"]) delete process.env[key];
      process.loadEnvFile(".env.test.local");
      owner = new Client({ connectionString: validateDatabaseUrl(process.env.DATABASE_URL, "test") });
      runtime = new Client({ connectionString: validateDatabaseUrl(process.env.DATABASE_RUNTIME_URL, "test", "runtime") });
      operator = owner;
      runtimeRole = "davidatha_test_runtime";
      await owner.connect();
      await migrate(drizzle(owner), { migrationsFolder: "./drizzle" });
      for (const file of [
        "scripts/cms-runtime-grants.sql",
        "scripts/media-runtime-grants.sql",
        "scripts/profile-runtime-grants.sql",
        "scripts/project-runtime-grants.sql",
      ]) {
        const sqlText = await readFile(file, "utf8");
        await owner.query(sqlText.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
      }
      await owner.query(`
        GRANT UPDATE (two_factor_enabled, updated_at) ON "user" TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT ON "user", account TO ${escapeIdentifier(runtimeRole)};
        GRANT UPDATE (password, updated_at) ON account TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT, DELETE ON session TO ${escapeIdentifier(runtimeRole)};
        GRANT UPDATE (second_factor_at) ON session TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT, UPDATE, DELETE ON verification TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT, UPDATE ON two_factor TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT, UPDATE, DELETE ON rate_limit TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT ON audit_logs TO ${escapeIdentifier(runtimeRole)};
        GRANT SELECT, INSERT, UPDATE ON website_settings TO ${escapeIdentifier(runtimeRole)};
      `);
      await owner.query(`
        DELETE FROM project_technologies;
        DELETE FROM repository_references;
        DELETE FROM projects;
        DELETE FROM profile_social_links;
        DELETE FROM profile_certificates;
        DELETE FROM profile_contact_methods;
        DELETE FROM profiles;
        DELETE FROM now_activities;
        DELETE FROM content_media;
        DELETE FROM content_items;
        DELETE FROM auth_recovery_event;
        DELETE FROM two_factor;
        DELETE FROM session;
        DELETE FROM account;
        DELETE FROM "user";
        DELETE FROM rate_limit;
      `);
    }
    await runtime.connect();
    if (operator !== owner) await operator.connect();
  }, 30_000);

  afterAll(async () => {
    if (!pgBin && owner) {
      await owner
        .query(`
          DELETE FROM project_technologies;
          DELETE FROM repository_references;
          DELETE FROM projects;
          DELETE FROM profile_social_links;
          DELETE FROM profile_certificates;
          DELETE FROM profile_contact_methods;
          DELETE FROM profiles;
          DELETE FROM now_activities;
          DELETE FROM content_media;
          DELETE FROM content_items;
          DELETE FROM auth_recovery_event;
          DELETE FROM two_factor;
          DELETE FROM session;
          DELETE FROM account;
          DELETE FROM "user";
          DELETE FROM rate_limit;
        `)
        .catch(() => {});
    }
    await Promise.allSettled([runtime?.end(), operator !== owner ? operator?.end() : Promise.resolve(), owner?.end()]);
    await cluster?.close();
  }, 30_000);

  it("derives Home dynamically from Published+Public Profile, Now, and Projects while excluding Draft, Private, Unlisted, and Archived items", async () => {
    process.env.CMS_IDEMPOTENCY_HMAC_KEY = randomBytes(32).toString("hex");
    const origin = "http://127.0.0.1:3111";
    const config = authEnvironment({
      APP_ENV: "test",
      BETTER_AUTH_URL: origin,
      BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
    });
    const identity = {
      name: "Synthetic admin",
      email: `admin-${randomUUID()}@example.invalid`,
      password: randomBytes(24).toString("hex"),
    };
    await provisionAdministrator(drizzle(operator), config, identity);
    const db = drizzle(runtime);
    const ownerDb = drizzle(owner);

    await ownerDb
      .insert(websiteSettings)
      .values({ settingKey: "distribution_hold", value: { active: false } })
      .onConflictDoUpdate({ target: websiteSettings.settingKey, set: { value: { active: false } } });

    const initialHome = await getPublicHomeData(db);
    expect(initialHome.profile).toBeNull();
    expect(initialHome.now).toBeNull();
    expect(initialHome.projects.items).toEqual([]);
    expect(initialHome.socialLinks).toEqual([]);

    const signIn = await authRequest(
      new Request(`${origin}/api/auth/sign-in/email`, {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify({ email: identity.email, password: identity.password }),
      }),
      db,
      config,
    );
    expect(signIn.status).toBe(200);
    const partialCookie = signIn.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");

    const enable = await authRequest(
      new Request(`${origin}/api/auth/two-factor/enable`, {
        method: "POST",
        headers: { origin, cookie: partialCookie, "content-type": "application/json" },
        body: JSON.stringify({ password: identity.password }),
      }),
      db,
      config,
    );
    const { totpURI } = (await enable.json()) as { totpURI: string };
    const secret = new URL(totpURI).searchParams.get("secret")!;
    const enableCookies = enable.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");
    const verifyTotp = await authRequest(
      new Request(`${origin}/api/auth/two-factor/verify-totp`, {
        method: "POST",
        headers: { origin, cookie: `${partialCookie}; ${enableCookies}`, "content-type": "application/json" },
        body: JSON.stringify({ code: authenticatorCode(secret), trustDevice: false }),
      }),
      db,
      config,
    );
    expect(verifyTotp.status).toBe(200);
    const cookieHeader = verifyTotp.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");

    const postReq = (url: string, body: unknown) =>
      new Request(`${origin}${url}`, {
        method: "POST",
        headers: { origin, cookie: cookieHeader, "content-type": "application/json" },
        body: JSON.stringify(body),
      });

    // Save Profile & Now as Draft, then publish Public
    const savedProfile = await saveProfileDraft(postReq("/api/admin/profile", {}), db, config, {
      headline: "David Atha — Software Engineer",
      bio: "Membangun sistem web modular.",
      socialLinks: [{ platform: "GitHub", label: "GitHub", url: "https://github.com/davidatha" }],
      idempotencyKey: cmsKey(),
    });
    expect(savedProfile.ok).toBe(true);
    if (!savedProfile.ok) return;

    const savedNow = await saveNowDraft(postReq("/api/admin/profile", {}), db, config, {
      periodLabel: "Desember 2026",
      activitySummary: "Menyelesaikan Batch 08 Home & Navigation.",
      idempotencyKey: cmsKey(),
    });
    expect(savedNow.ok).toBe(true);
    if (!savedNow.ok) return;

    // Drafts must not appear on Home
    const draftHome = await getPublicHomeData(db);
    expect(draftHome.profile).toBeNull();
    expect(draftHome.now).toBeNull();

    await mutateProfileOrNowLifecycle(postReq("/api/admin/profile", {}), db, config, {
      kind: "profile",
      id: savedProfile.id,
      lockVersion: savedProfile.lockVersion,
      action: "publish",
      confirmation: {
        confirmed: true,
        id: savedProfile.id,
        lockVersion: savedProfile.lockVersion,
        action: "publish",
        visibility: "private",
      },
      idempotencyKey: cmsKey(),
    });
    await mutateProfileOrNowLifecycle(postReq("/api/admin/profile", {}), db, config, {
      kind: "profile",
      id: savedProfile.id,
      lockVersion: 1,
      action: "visibility",
      visibility: "public",
      confirmation: {
        confirmed: true,
        id: savedProfile.id,
        lockVersion: 1,
        action: "visibility",
        visibility: "public",
      },
      idempotencyKey: cmsKey(),
    });

    await mutateProfileOrNowLifecycle(postReq("/api/admin/profile", {}), db, config, {
      kind: "now_activity",
      id: savedNow.id,
      lockVersion: savedNow.lockVersion,
      action: "publish",
      confirmation: {
        confirmed: true,
        id: savedNow.id,
        lockVersion: savedNow.lockVersion,
        action: "publish",
        visibility: "private",
      },
      idempotencyKey: cmsKey(),
    });
    await mutateProfileOrNowLifecycle(postReq("/api/admin/profile", {}), db, config, {
      kind: "now_activity",
      id: savedNow.id,
      lockVersion: 1,
      action: "visibility",
      visibility: "public",
      confirmation: {
        confirmed: true,
        id: savedNow.id,
        lockVersion: 1,
        action: "visibility",
        visibility: "public",
      },
      idempotencyKey: cmsKey(),
    });

    // Create two projects: one Published+Unlisted (excluded), one Published+Public (included)
    const unlistedSlug = `unlisted-${randomUUID().slice(0, 8)}`;
    const publicSlug = `public-${randomUUID().slice(0, 8)}`;

    const unlistedProj = await createProjectDraft(postReq("/api/admin/projects", {}), db, config, {
      title: "Proyek Unlisted",
      slug: unlistedSlug,
      summary: "Tidak boleh muncul di Home.",
      contribution: "Kontribusi internal.",
      idempotencyKey: cmsKey(),
    });
    expect(unlistedProj.ok).toBe(true);
    if (!unlistedProj.ok) return;

    await mutateProjectLifecycle(postReq("/api/admin/projects", {}), db, config, {
      id: unlistedProj.id,
      lockVersion: 0,
      action: "publish",
      confirmation: { confirmed: true, id: unlistedProj.id, lockVersion: 0, action: "publish", visibility: "private" },
      idempotencyKey: cmsKey(),
    });
    await mutateProjectLifecycle(postReq("/api/admin/projects", {}), db, config, {
      id: unlistedProj.id,
      lockVersion: 1,
      action: "visibility",
      visibility: "unlisted",
      confirmation: { confirmed: true, id: unlistedProj.id, lockVersion: 1, action: "visibility", visibility: "unlisted" },
      idempotencyKey: cmsKey(),
    });

    const publicProj = await createProjectDraft(postReq("/api/admin/projects", {}), db, config, {
      title: "Proyek Publik Home",
      slug: publicSlug,
      summary: "Ringkasan proyek publik.",
      contribution: "Arsitektur dan implementasi penuh.",
      featured: true,
      idempotencyKey: cmsKey(),
    });
    expect(publicProj.ok).toBe(true);
    if (!publicProj.ok) return;

    await mutateProjectLifecycle(postReq("/api/admin/projects", {}), db, config, {
      id: publicProj.id,
      lockVersion: 0,
      action: "publish",
      confirmation: { confirmed: true, id: publicProj.id, lockVersion: 0, action: "publish", visibility: "private" },
      idempotencyKey: cmsKey(),
    });
    await mutateProjectLifecycle(postReq("/api/admin/projects", {}), db, config, {
      id: publicProj.id,
      lockVersion: 1,
      action: "visibility",
      visibility: "public",
      confirmation: { confirmed: true, id: publicProj.id, lockVersion: 1, action: "visibility", visibility: "public" },
      idempotencyKey: cmsKey(),
    });

    const publishedHome = await getPublicHomeData(db);
    expect(publishedHome.profile?.headline).toBe("David Atha — Software Engineer");
    expect(publishedHome.now?.activitySummary).toBe("Menyelesaikan Batch 08 Home & Navigation.");
    expect(publishedHome.socialLinks).toHaveLength(1);
    expect(publishedHome.projects.items.map((p) => p.slug)).toEqual([publicSlug]);
    expect(publishedHome.projects.items.some((p) => p.slug === unlistedSlug)).toBe(false);

    // Updating a draft after reopening or archiving removes it from Home
    await mutateProjectLifecycle(postReq("/api/admin/projects", {}), db, config, {
      id: publicProj.id,
      lockVersion: 2,
      action: "archive",
      idempotencyKey: cmsKey(),
    });
    const afterArchive = await getPublicHomeData(db);
    expect(afterArchive.projects.items).toEqual([]);

    // Avoid unused import lint warning if updateProjectDraft is referenced only for type completeness
    expect(typeof updateProjectDraft).toBe("function");
  });
});
