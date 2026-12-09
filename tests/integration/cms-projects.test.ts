import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, escapeIdentifier } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { contentItems, contentMedia, mediaAssets, websiteSettings } from "../../src/db/schema";
import { authRequest } from "../../src/lib/server/auth-http";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { mutateProjectLifecycle } from "../../src/lib/server/cms-lifecycle";
import { validateDatabaseUrl } from "../../src/lib/server/environment";
import {
  createProjectDraft,
  getAdminProjectDetail,
  getPublicProjectBySlug,
  listPublicProjects,
  listPublicRepositoryReferences,
  previewAdminProject,
  updateProjectDraft,
} from "../../src/lib/server/project-service";
import { grantAuthFixture } from "../poc/auth-test-grants";
import { authenticatorCode } from "../poc/authenticator";
import { cmsKey } from "../poc/cms-key";
import { disposablePostgres } from "../poc/postgres";

vi.mock("server-only", () => ({}));

const pgBin = process.env.TASK010_PG_BIN;
const disposableCI = process.env.CI === "true" && process.env.CI_DISPOSABLE_DB === "true";

describe.skipIf(!pgBin && !disposableCI)("TASK-023 Project & manual portfolio integration on disposable PostgreSQL", () => {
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
          DELETE FROM content_media;
          DELETE FROM projects;
          DELETE FROM content_items WHERE kind = 'project';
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

  it("enforces DEC-027 publish rules, lifecycle, unlisted direct access, cover replacement rollback, idempotency, and DTO allowlist", async () => {
    process.env.CMS_IDEMPOTENCY_HMAC_KEY = randomBytes(32).toString("hex");
    const origin = "http://127.0.0.1:3110";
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

    const postReq = (body: unknown) =>
      new Request(`${origin}/api/admin/projects`, {
        method: "POST",
        headers: { origin, cookie: cookieHeader, "content-type": "application/json" },
        body: JSON.stringify(body),
      });
    const getReq = (path: string) =>
      new Request(`${origin}${path}`, {
        method: "GET",
        headers: { cookie: cookieHeader },
      });

    const validCoverId = randomUUID();
    const privateCoverId = randomUUID();
    const unverifiedCoverId = randomUUID();
    const validSha = "a".repeat(64);

    await ownerDb.insert(mediaAssets).values([
      {
        id: validCoverId,
        stagingKey: `staging/${validCoverId}.png`,
        objectKey: `final/${validCoverId}.png`,
        mimeType: "image/png",
        sizeBytes: 1024,
        reservedBytes: 0,
        sha256: validSha,
        visibility: "public",
        distributionAllowed: true,
        verificationStatus: "verified",
        grantExpiresAt: new Date(Date.now() + 60_000),
      },
      {
        id: privateCoverId,
        stagingKey: `staging/${privateCoverId}.png`,
        objectKey: `final/${privateCoverId}.png`,
        mimeType: "image/png",
        sizeBytes: 1024,
        reservedBytes: 0,
        sha256: validSha,
        visibility: "private",
        distributionAllowed: true,
        verificationStatus: "verified",
        grantExpiresAt: new Date(Date.now() + 60_000),
      },
      {
        id: unverifiedCoverId,
        stagingKey: `staging/${unverifiedCoverId}.png`,
        objectKey: null,
        mimeType: "image/png",
        sizeBytes: 1024,
        reservedBytes: 1024,
        sha256: null,
        visibility: "public",
        distributionAllowed: false,
        verificationStatus: "pending",
        grantExpiresAt: new Date(Date.now() + 60_000),
      },
    ]);

    const createKey = cmsKey();
    const slug = `sistem-portfolio-${randomUUID().slice(0, 8)}`;
    const createPayload = {
      title: "Sistem Portfolio Modular",
      slug,
      summary: "Ringkasan singkat proyek portfolio.",
      contribution: "",
      aiAssistance: "Bantuan AI terbatas untuk review dan boilerplate pengujian.",
      technologies: [{ name: "TypeScript" }, { name: "Drizzle ORM" }],
      repositoryReferences: [
        { url: "https://github.com/davidatha/portfolio-core", label: "Repo Utama", source: "manual" },
      ],
      coverMediaId: validCoverId,
      idempotencyKey: createKey,
    };

    // 1. Create draft + idempotency replay
    const created = await createProjectDraft(postReq(createPayload), db, config, createPayload);
    expect(created).toEqual({ ok: true, id: expect.any(String), lockVersion: 0 });
    if (!created.ok) return;

    const replayed = await createProjectDraft(postReq(createPayload), db, config, createPayload);
    expect(replayed).toEqual(created);

    // 2. Publish fails when contribution is empty
    const failPublish = await mutateProjectLifecycle(postReq({}), db, config, {
      id: created.id,
      lockVersion: 0,
      action: "publish",
      confirmation: {
        confirmed: true,
        id: created.id,
        lockVersion: 0,
        action: "publish",
        visibility: "private",
      },
      idempotencyKey: cmsKey(),
    });
    expect(failPublish).toEqual({ ok: false, code: "INVALID_INPUT" });

    // 3. Invalid manual repository URL is rejected
    const badRepoUpdate = await updateProjectDraft(postReq({}), db, config, created.id, {
      lockVersion: 0,
      repositoryReferences: [{ url: "javascript:alert(1)", label: "Bad" }],
      idempotencyKey: cmsKey(),
    });
    expect(badRepoUpdate).toEqual({ ok: false, code: "INVALID_INPUT" });

    // 4. Failed media replacement keeps old coverMediaId and content_media link
    const failedCoverReplace = await updateProjectDraft(postReq({}), db, config, created.id, {
      lockVersion: 0,
      coverMediaId: unverifiedCoverId,
      idempotencyKey: cmsKey(),
    });
    expect(failedCoverReplace).toEqual({ ok: false, code: "INVALID_INPUT" });

    const afterFailedReplace = await getAdminProjectDetail(db, created.id);
    expect(afterFailedReplace?.coverMediaId).toBe(validCoverId);
    const coverLinks = await db
      .select({ mediaId: contentMedia.mediaId })
      .from(contentMedia)
      .where(eq(contentMedia.contentId, created.id));
    expect(coverLinks.map((c: { mediaId: string }) => c.mediaId)).toContain(validCoverId);

    // 5. Update contribution + body, then metadata-only save preserves body & coverMediaId
    const richBody = JSON.stringify({
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Dokumentasi arsitektur." }] }],
    });
    const updated1 = await updateProjectDraft(postReq({}), db, config, created.id, {
      lockVersion: 0,
      contribution: "Merancang arsitektur backend, validasi domain, dan keamanan server.",
      body: richBody,
      idempotencyKey: cmsKey(),
    });
    expect(updated1).toEqual({ ok: true, id: created.id, lockVersion: 1 });

    // Stale lockVersion rejected
    const staleUpdate = await updateProjectDraft(postReq({}), db, config, created.id, {
      lockVersion: 0,
      team: "Solo",
      idempotencyKey: cmsKey(),
    });
    expect(staleUpdate).toEqual({ ok: false, code: "CONFLICT" });

    // Metadata-only update preserves body
    const updated2 = await updateProjectDraft(postReq({}), db, config, created.id, {
      lockVersion: 1,
      team: "Kolaborasi 2 orang (backend & UI)",
      idempotencyKey: cmsKey(),
    });
    expect(updated2).toEqual({ ok: true, id: created.id, lockVersion: 2 });

    const detailBeforePublish = await getAdminProjectDetail(db, created.id);
    expect(detailBeforePublish?.body).toBe(richBody);
    expect(detailBeforePublish?.coverMediaId).toBe(validCoverId);

    // 6. Admin preview works on draft with Cache-Control: private, no-store
    const previewRes = await previewAdminProject(
      getReq(`/api/admin/projects/${created.id}/preview`),
      db,
      config,
      created.id,
    );
    expect(previewRes.status).toBe(200);
    expect(previewRes.headers.get("cache-control")).toBe("private, no-store");

    // Draft does not leak publicly
    expect(await getPublicProjectBySlug(db, slug, "discovery")).toBeNull();
    expect((await listPublicProjects(db)).items.some((p) => p.slug === slug)).toBe(false);

    // 7. Publish as private -> hidden publicly
    const pubPrivate = await mutateProjectLifecycle(postReq({}), db, config, {
      id: created.id,
      lockVersion: 2,
      action: "publish",
      confirmation: {
        confirmed: true,
        id: created.id,
        lockVersion: 2,
        action: "publish",
        visibility: "private",
      },
      idempotencyKey: cmsKey(),
    });
    expect(pubPrivate).toEqual({ ok: true, id: created.id, lockVersion: 3 });
    expect(await getPublicProjectBySlug(db, slug, "discovery")).toBeNull();
    expect(await getPublicProjectBySlug(db, slug, "direct", { directContextValid: true })).toBeNull();

    // 8. Widen visibility to unlisted -> reachable ONLY on direct channel
    const makeUnlisted = await mutateProjectLifecycle(postReq({}), db, config, {
      id: created.id,
      lockVersion: 3,
      action: "visibility",
      visibility: "unlisted",
      confirmation: {
        confirmed: true,
        id: created.id,
        lockVersion: 3,
        action: "visibility",
        visibility: "unlisted",
      },
      idempotencyKey: cmsKey(),
    });
    expect(makeUnlisted).toEqual({ ok: true, id: created.id, lockVersion: 4 });
    expect(await getPublicProjectBySlug(db, slug, "discovery")).toBeNull();
    expect((await listPublicProjects(db)).items.some((p) => p.slug === slug)).toBe(false);
    expect((await listPublicRepositoryReferences(db)).items.some((r) => r.projectSlug === slug)).toBe(false);

    const directUnlisted = await getPublicProjectBySlug(db, slug, "direct", { directContextValid: true });
    expect(directUnlisted).not.toBeNull();
    expect(directUnlisted?.slug).toBe(slug);
    expect("lockVersion" in (directUnlisted as Record<string, unknown>)).toBe(false);
    expect("visibility" in (directUnlisted as Record<string, unknown>)).toBe(false);

    // 9. Widen visibility to public -> visible in listing, detail, and manual GitHub activity
    const makePublic = await mutateProjectLifecycle(postReq({}), db, config, {
      id: created.id,
      lockVersion: 4,
      action: "visibility",
      visibility: "public",
      confirmation: {
        confirmed: true,
        id: created.id,
        lockVersion: 4,
        action: "visibility",
        visibility: "public",
      },
      idempotencyKey: cmsKey(),
    });
    expect(makePublic).toEqual({ ok: true, id: created.id, lockVersion: 5 });

    const pubList = await listPublicProjects(db);
    expect(pubList.items.some((p) => p.slug === slug)).toBe(true);
    const ghList = await listPublicRepositoryReferences(db);
    expect(ghList.items.some((r) => r.projectSlug === slug && r.source === "manual")).toBe(true);

    // 10. Archive -> Reopen -> Trash -> Restore
    const archived = await mutateProjectLifecycle(postReq({}), db, config, {
      id: created.id,
      lockVersion: 5,
      action: "archive",
      idempotencyKey: cmsKey(),
    });
    expect(archived).toEqual({ ok: true, id: created.id, lockVersion: 6 });
    expect(await getPublicProjectBySlug(db, slug, "discovery")).toBeNull();

    const reopened = await mutateProjectLifecycle(postReq({}), db, config, {
      id: created.id,
      lockVersion: 6,
      action: "reopen",
      idempotencyKey: cmsKey(),
    });
    expect(reopened).toEqual({ ok: true, id: created.id, lockVersion: 7 });

    const trashed = await mutateProjectLifecycle(postReq({}), db, config, {
      id: created.id,
      lockVersion: 7,
      action: "trash",
      idempotencyKey: cmsKey(),
    });
    expect(trashed).toEqual({ ok: true, id: created.id, lockVersion: 8 });

    const restored = await mutateProjectLifecycle(postReq({}), db, config, {
      id: created.id,
      lockVersion: 8,
      action: "restore",
      idempotencyKey: cmsKey(),
    });
    expect(restored).toEqual({ ok: true, id: created.id, lockVersion: 9 });

    const [finalRow] = await db
      .select({
        publicationStatus: contentItems.publicationStatus,
        visibility: contentItems.visibility,
      })
      .from(contentItems)
      .where(eq(contentItems.id, created.id));
    expect(finalRow).toEqual({ publicationStatus: "draft", visibility: "public" });
  });
});
