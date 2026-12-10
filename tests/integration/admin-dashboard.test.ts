import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, escapeIdentifier } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { mediaAssets, websiteSettings } from "../../src/db/schema";
import { getAdminDashboardSummary } from "../../src/lib/server/admin-dashboard-service";
import { adminSettingsRequest } from "../../src/lib/server/admin-settings-http";
import { authRequest } from "../../src/lib/server/auth-http";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { requireFullAdmin } from "../../src/lib/server/authorization";
import { validateDatabaseUrl } from "../../src/lib/server/environment";
import { createProjectDraft } from "../../src/lib/server/project-service";
import { grantAuthFixture } from "../poc/auth-test-grants";
import { authenticatorCode } from "../poc/authenticator";
import { cmsKey } from "../poc/cms-key";
import { disposablePostgres } from "../poc/postgres";

vi.mock("server-only", () => ({}));

const pgBin = process.env.TASK010_PG_BIN;
const disposableCI = process.env.CI === "true" && process.env.CI_DISPOSABLE_DB === "true";

describe.skipIf(!pgBin && !disposableCI)("TASK-025 Admin Dashboard & Settings integration on disposable PostgreSQL", () => {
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
        DELETE FROM content_media;
        DELETE FROM content_items;
        DELETE FROM media_assets;
        DELETE FROM website_settings;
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
          DELETE FROM content_media;
          DELETE FROM content_items;
          DELETE FROM media_assets;
          DELETE FROM website_settings;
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

  it("enforces FullAdmin, returns actual DB counts without fake numbers, and rejects unauthorized settings mutations", async () => {
    process.env.CMS_IDEMPOTENCY_HMAC_KEY = randomBytes(32).toString("hex");
    const origin = "http://127.0.0.1:3112";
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

    // 1. Anonymous rejected
    const anonAuth = await requireFullAdmin(new Headers(), db, config);
    expect(anonAuth).toMatchObject({ ok: false, status: 401 });

    // 2. Partial session rejected with no side effects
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

    const partialAuth = await requireFullAdmin(new Headers({ cookie: partialCookie }), db, config);
    expect(partialAuth).toMatchObject({ ok: false, status: 403, code: "MFA_REQUIRED" });

    const partialMutation = await adminSettingsRequest(
      new Request(`${origin}/api/admin/settings`, {
        method: "POST",
        headers: { origin, cookie: partialCookie, "content-type": "application/json" },
        body: JSON.stringify({ action: "update-feature-flags", flags: { public_projects: false } }),
      }),
      db,
      config,
    );
    expect(partialMutation.status).toBe(403);

    // 3. Complete TOTP for FullAdmin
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
    const fullCookie = verifyTotp.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");

    // 4. Empty dataset returns real 0 counts and no fake numbers
    const emptySummary = await getAdminDashboardSummary(db, identity.email);
    expect(emptySummary.contentCounts.project).toEqual({ draft: 0, published: 0, archived: 0, trash: 0 });
    expect(emptySummary.mediaCounts).toEqual({ pending: 0, verified: 0, rejected: 0, orphan: 0 });
    expect(emptySummary.distributionHoldActive).toBeNull();
    expect(emptySummary.p0Settings.public_projects).toBe(true);

    // 5. Real DB writes reflect accurately without exposing staging/object keys
    const createdProj = await createProjectDraft(
      new Request(`${origin}/api/admin/projects`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({ title: "Dashboard Test Project", idempotencyKey: cmsKey() }),
      }),
      db,
      config,
      { title: "Dashboard Test Project", idempotencyKey: cmsKey() },
    );
    expect(createdProj.ok).toBe(true);

    const mediaId = randomUUID();
    await ownerDb.insert(mediaAssets).values({
      id: mediaId,
      stagingKey: `staging/${mediaId}.png`,
      objectKey: `final/${mediaId}.png`,
      mimeType: "image/png",
      sizeBytes: 512,
      reservedBytes: 0,
      sha256: "a".repeat(64),
      visibility: "public",
      distributionAllowed: true,
      verificationStatus: "verified",
      grantExpiresAt: new Date(Date.now() + 60_000),
    });

    await ownerDb
      .insert(websiteSettings)
      .values({ settingKey: "distribution_hold", value: { active: false } })
      .onConflictDoUpdate({ target: websiteSettings.settingKey, set: { value: { active: false } } });

    // Cross-origin setting mutation rejected
    const badOriginMutation = await adminSettingsRequest(
      new Request(`${origin}/api/admin/settings`, {
        method: "POST",
        headers: {
          origin: "https://evil.example",
          cookie: fullCookie,
          "content-type": "application/json",
        },
        body: JSON.stringify({ action: "update-feature-flags", flags: { public_projects: false } }),
      }),
      db,
      config,
    );
    expect(badOriginMutation.status).toBe(403);

    // Authorized FullAdmin setting mutation succeeds
    const okMutation = await adminSettingsRequest(
      new Request(`${origin}/api/admin/settings`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({ action: "update-feature-flags", flags: { public_projects: false } }),
      }),
      db,
      config,
    );
    expect(okMutation.status).toBe(200);

    const populatedSummary = await getAdminDashboardSummary(db, identity.email);
    expect(populatedSummary.contentCounts.project.draft).toBe(1);
    expect(populatedSummary.mediaCounts.verified).toBe(1);
    expect(populatedSummary.distributionHoldActive).toBe(false);
    expect(populatedSummary.p0Settings.public_projects).toBe(false);
    expect(JSON.stringify(populatedSummary)).not.toContain("staging/");
    expect(JSON.stringify(populatedSummary)).not.toContain("final/");
  });
});
