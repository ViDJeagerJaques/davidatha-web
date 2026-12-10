import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, escapeIdentifier } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { auditLogs, contentMedia, mediaAssets } from "../../src/db/schema";
import { authRequest } from "../../src/lib/server/auth-http";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { createDraft, updateDraft } from "../../src/lib/server/cms-draft";
import { mutateProjectLifecycle } from "../../src/lib/server/cms-lifecycle";
import { validateDatabaseUrl } from "../../src/lib/server/environment";
import { grantAuthFixture } from "../poc/auth-test-grants";
import { authenticatorCode } from "../poc/authenticator";
import { cmsKey } from "../poc/cms-key";
import { disposablePostgres } from "../poc/postgres";

vi.mock("server-only", () => ({}));

const pgBin = process.env.TASK010_PG_BIN;
const disposableCI = process.env.CI === "true" && process.env.CI_DISPOSABLE_DB === "true";

describe.skipIf(!pgBin && !disposableCI)("TASK-028 P0 Release Gates & TASK-021 residual verification on disposable PostgreSQL", () => {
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
        DELETE FROM cms_mutation_results;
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
  }, 45_000);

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
          DELETE FROM cms_mutation_results;
          DELETE FROM website_settings;
          DELETE FROM auth_recovery_event;
          DELETE FROM two_factor;
          DELETE FROM session;
          DELETE FROM account;
          DELETE FROM "user";
          DELETE FROM rate_limit;
        `)
        .catch(() => undefined);
    }
    await runtime?.end().catch(() => undefined);
    if (operator && operator !== owner) await operator.end().catch(() => undefined);
    await owner?.end().catch(() => undefined);
    await cluster?.close().catch(() => undefined);
  });

  it("formally verifies TASK-021 residuals: preserves independent attachments on body clear and replays Archive idempotency key without duplicate audit", async () => {
    const ownerDb = drizzle(owner);
    const runtimeDb = drizzle(runtime);
    const operatorDb = drizzle(operator);
    process.env.CMS_IDEMPOTENCY_HMAC_KEY ??= randomBytes(32).toString("hex");
    const origin = "http://127.0.0.1:3100";
    const email = "admin@davidatha.test";
    const password = "CorrectHorse!BatteryStaple99";
    const authConfig = authEnvironment({
      APP_ENV: "test",
      BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
      BETTER_AUTH_URL: origin,
      ADMIN_EMAIL: email,
      ADMIN_INITIAL_PASSWORD: password,
    });

    await provisionAdministrator(operatorDb, authConfig, { name: "David Atha", email, password });

    const signInRes = await authRequest(
      new Request(`${origin}/api/auth/sign-in/email`, {
        method: "POST",
        headers: { "content-type": "application/json", origin },
        body: JSON.stringify({ email, password }),
      }),
      runtimeDb,
      authConfig,
    );
    const partialCookie = signInRes.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");
    const enableRes = await authRequest(
      new Request(`${origin}/api/auth/two-factor/enable`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie: partialCookie },
        body: JSON.stringify({ password }),
      }),
      runtimeDb,
      authConfig,
    );
    const secretB32 = new URL(((await enableRes.json()) as { totpURI: string }).totpURI).searchParams.get("secret")!;
    const verifyRes = await authRequest(
      new Request(`${origin}/api/auth/two-factor/verify-totp`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie: partialCookie },
        body: JSON.stringify({ code: authenticatorCode(secretB32) }),
      }),
      runtimeDb,
      authConfig,
    );
    const cookie = verifyRes.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");
    const postReq = (body: unknown) =>
      new Request(`${origin}/api/admin/content`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, cookie },
        body: JSON.stringify(body),
      });

    // Seed 2 verified media assets: one embedded in rich-text body, one independent attachment
    const embeddedMediaId = randomUUID();
    const attachmentMediaId = randomUUID();
    const futureExpiry = new Date(Date.now() + 300_000);
    await ownerDb.insert(mediaAssets).values([
      {
        id: embeddedMediaId,
        stagingKey: `staging/${embeddedMediaId}/e`,
        objectKey: `final/${embeddedMediaId}/v1-${"a".repeat(64)}.png`,
        mimeType: "image/png",
        sizeBytes: 100,
        reservedBytes: 0,
        sha256: "a".repeat(64),
        visibility: "public",
        distributionAllowed: true,
        verificationStatus: "verified",
        grantExpiresAt: futureExpiry,
      },
      {
        id: attachmentMediaId,
        stagingKey: `staging/${attachmentMediaId}/a`,
        objectKey: `final/${attachmentMediaId}/v1-${"b".repeat(64)}.pdf`,
        mimeType: "application/pdf",
        sizeBytes: 200,
        reservedBytes: 0,
        sha256: "b".repeat(64),
        visibility: "public",
        distributionAllowed: true,
        verificationStatus: "verified",
        grantExpiresAt: futureExpiry,
      },
    ]);

    const bodyWithMedia = {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Konten aman" }] },
        { type: "mediaAsset", attrs: { assetId: embeddedMediaId, alt: "Cuplikan" } },
      ],
    };

    const created = await createDraft(postReq({}), runtimeDb, authConfig, {
      kind: "project",
      domainFields: {
        title: "Residual Gate Project",
        slug: `residual-gate-${randomUUID().slice(0, 8)}`,
        summary: "Summary for residual verification",
        contribution: "Lead engineer",
        body: bodyWithMedia,
      },
      idempotencyKey: cmsKey(),
    });
    expect(created).toEqual({ ok: true, id: expect.any(String), lockVersion: 0 });
    if (!created.ok) return;

    // Attach independent attachment link (not body-owned)
    await ownerDb.insert(contentMedia).values({
      contentId: created.id,
      mediaId: attachmentMediaId,
      purpose: "attachment",
    });

    // Clear body to null -> body-owned link must be removed, independent attachment MUST remain!
    const updated = await updateDraft(postReq({}), runtimeDb, authConfig, {
      id: created.id,
      lockVersion: 0,
      patch: { body: null },
      idempotencyKey: cmsKey(),
    });
    expect(updated).toEqual({ ok: true, id: created.id, lockVersion: 1 });

    const remainingLinks = await ownerDb
      .select({ mediaId: contentMedia.mediaId, purpose: contentMedia.purpose })
      .from(contentMedia)
      .where(eq(contentMedia.contentId, created.id));
    expect(remainingLinks).toEqual([{ mediaId: attachmentMediaId, purpose: "attachment" }]);

    // Publish, then Archive with idempotency key and replay identical Archive request (lost response)
    const published = await mutateProjectLifecycle(postReq({}), runtimeDb, authConfig, {
      id: created.id,
      lockVersion: 1,
      action: "publish",
      confirmation: {
        confirmed: true,
        id: created.id,
        lockVersion: 1,
        action: "publish",
        visibility: "private",
      },
      idempotencyKey: cmsKey(),
    });
    expect(published).toEqual({ ok: true, id: created.id, lockVersion: 2 });

    const archiveKey = cmsKey();
    const archivePayload = {
      id: created.id,
      lockVersion: 2,
      action: "archive",
      idempotencyKey: archiveKey,
    };
    const archived1 = await mutateProjectLifecycle(postReq(archivePayload), runtimeDb, authConfig, archivePayload);
    const archived2 = await mutateProjectLifecycle(postReq(archivePayload), runtimeDb, authConfig, archivePayload);
    expect(archived1).toEqual({ ok: true, id: created.id, lockVersion: 3 });
    expect(archived2).toEqual(archived1);

    const archiveAudits = await ownerDb
      .select({ id: auditLogs.id, metadata: auditLogs.metadata })
      .from(auditLogs)
      .where(and(eq(auditLogs.targetRef, created.id), eq(auditLogs.action, "cms.lifecycle")));
    const archiveEvents = archiveAudits.filter(
      (a) => (a.metadata as { operation?: string }).operation === "archive",
    );
    expect(archiveEvents).toHaveLength(1);
  }, 45_000);
});
