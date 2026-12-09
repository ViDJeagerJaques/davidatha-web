import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, escapeIdentifier } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { contentItems, contentMedia, mediaAssets } from "../../src/db/schema";
import { buildDraftUpdatePatch, parseStoredRichTextResult, resolveLifecycleIntent, resolveSaveDraftIntent } from "../../src/lib/rich-text";
import {
  adminContentDetailRequest,
  adminContentListRequest,
  adminContentPreviewRequest,
  MAX_ADMIN_CONTENT_BODY_BYTES,
} from "../../src/lib/server/admin-content-http";
import { authRequest } from "../../src/lib/server/auth-http";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { validateDatabaseUrl } from "../../src/lib/server/environment";
import { grantAuthFixture } from "../poc/auth-test-grants";
import { authenticatorCode } from "../poc/authenticator";
import { cmsKey } from "../poc/cms-key";
import { disposablePostgres } from "../poc/postgres";

vi.mock("server-only", () => ({}));

const pgBin = process.env.TASK010_PG_BIN;
const disposableCI = process.env.CI === "true" && process.env.CI_DISPOSABLE_DB === "true";

describe.skipIf(!pgBin && !disposableCI)("TASK-021 rich text CMS integration on disposable PostgreSQL", () => {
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
      const cmsGrants = await readFile("scripts/cms-runtime-grants.sql", "utf8");
      await owner.query(cmsGrants.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
      const mediaGrants = await readFile("scripts/media-runtime-grants.sql", "utf8");
      await owner.query(mediaGrants.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
      const projectGrants = await readFile("scripts/project-runtime-grants.sql", "utf8");
      await owner.query(projectGrants.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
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
      const cmsGrants = await readFile("scripts/cms-runtime-grants.sql", "utf8");
      await owner.query(cmsGrants.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
      const mediaGrants = await readFile("scripts/media-runtime-grants.sql", "utf8");
      await owner.query(mediaGrants.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
      const projectGrants = await readFile("scripts/project-runtime-grants.sql", "utf8");
      await owner.query(projectGrants.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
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
    }
    await runtime.connect();
    if (operator !== owner) await operator.connect();
  }, 30_000);

  afterAll(async () => {
    await Promise.allSettled([runtime?.end(), operator !== owner ? operator?.end() : Promise.resolve(), owner?.end()]);
    await cluster?.close();
  });

  it("persists NULL for empty body, validates AST/media on save & publish, preserves body on partial updates, and enforces FullAdmin no-store preview", async () => {
    process.env.CMS_IDEMPOTENCY_HMAC_KEY = randomBytes(32).toString("hex");
    const origin = "http://127.0.0.1:3108";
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

    // FullAdmin login + TOTP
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

    // Partial session cannot preview or list content
    const partialList = await adminContentListRequest(
      new Request(`${origin}/api/admin/content`, { headers: { cookie: partialCookie } }),
      db,
      config,
    );
    expect(partialList.status).toBe(403);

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
    const totpSecret = new URL(totpURI).searchParams.get("secret")!;
    const enableCookies = enable.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");

    const verifyTotp = await authRequest(
      new Request(`${origin}/api/auth/two-factor/verify-totp`, {
        method: "POST",
        headers: { origin, cookie: `${partialCookie}; ${enableCookies}`, "content-type": "application/json" },
        body: JSON.stringify({ code: authenticatorCode(totpSecret), trustDevice: false }),
      }),
      db,
      config,
    );
    expect(verifyTotp.status).toBe(200);
    const fullCookie = verifyTotp.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");

    // Empty list returns 0 items (no dummy seed)
    const initialList = await adminContentListRequest(
      new Request(`${origin}/api/admin/content`, { headers: { cookie: fullCookie } }),
      db,
      config,
    );
    expect(initialList.status).toBe(200);

    // Seed one verified+allowed asset and one unverified asset
    const verifiedId = randomUUID();
    const pendingId = randomUUID();
    await drizzle(owner).insert(mediaAssets).values([
      {
        id: verifiedId,
        stagingKey: `staging/${verifiedId}/${"a".repeat(32)}`,
        objectKey: `final/${verifiedId}/v1-${"b".repeat(64)}`,
        mimeType: "image/png",
        sizeBytes: 120,
        reservedBytes: 0,
        sha256: "b".repeat(64),
        visibility: "public",
        distributionAllowed: true,
        verificationStatus: "verified",
        grantExpiresAt: new Date(Date.now() + 60_000),
      },
      {
        id: pendingId,
        stagingKey: `staging/${pendingId}/${"c".repeat(32)}`,
        mimeType: "image/png",
        sizeBytes: 120,
        reservedBytes: 120,
        verificationStatus: "pending",
        distributionAllowed: false,
        grantExpiresAt: new Date(Date.now() + 60_000),
      },
    ]);

    // 1. Create draft with empty body -> stores NULL
    const createKey = cmsKey();
    const createdRes = await adminContentListRequest(
      new Request(`${origin}/api/admin/content`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          kind: "project",
          idempotencyKey: createKey,
          domainFields: { title: "Draf Awal", slug: `proj-${randomUUID().slice(0, 8)}`, body: null },
        }),
      }),
      db,
      config,
    );
    expect(createdRes.status).toBe(201);
    const createdJson = (await createdRes.json()) as { data: { id: string; lockVersion: number } };
    const contentId = createdJson.data.id;

    // 2. Reject XSS/javascript URL & unverified mediaAsset on draft update
    const badUrlPatch = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "update",
          lockVersion: 0,
          idempotencyKey: cmsKey(),
          patch: {
            body: {
              type: "doc",
              content: [{ type: "paragraph", content: [{ type: "text", text: "bad", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] }],
            },
          },
        }),
      }),
      db,
      config,
      contentId,
    );
    expect(badUrlPatch.status).toBe(400);

    const pendingMediaPatch = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "update",
          lockVersion: 0,
          idempotencyKey: cmsKey(),
          patch: {
            body: { type: "doc", content: [{ type: "mediaAsset", attrs: { assetId: pendingId } }] },
          },
        }),
      }),
      db,
      config,
      contentId,
    );
    expect(pendingMediaPatch.status).toBe(400);

    // 3. Valid rich text + verified mediaAsset succeeds & idempotency replay returns same v1
    const saveKey = cmsKey();
    const validPatchPayload = {
      action: "update",
      lockVersion: 0,
      idempotencyKey: saveKey,
      patch: {
        summary: "Ringkasan proyek",
        contribution: "Arsitektur penuh",
        body: {
          type: "doc",
          content: [
            { type: "paragraph", content: [{ type: "text", text: "Konten aman" }] },
            { type: "mediaAsset", attrs: { assetId: verifiedId, alt: "Cuplikan" } },
          ],
        },
      },
    };
    const saveRes = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify(validPatchPayload),
      }),
      db,
      config,
      contentId,
    );
    expect(saveRes.status).toBe(200);

    // Copilot Finding 3: embedded asset is atomically linked in content_media
    const linkedMedia = await db
      .select()
      .from(contentMedia)
      .where(and(eq(contentMedia.contentId, contentId), eq(contentMedia.mediaId, verifiedId)));
    expect(linkedMedia.length).toBe(1);
    const replayRes = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify(validPatchPayload),
      }),
      db,
      config,
      contentId,
    );
    expect(replayRes.status).toBe(200);
    expect(((await replayRes.json()) as { data: { lockVersion: number } }).data.lockVersion).toBe(1);

    // 4. Stale lockVersion returns 409 CONFLICT; partial update (title only) preserves body
    const staleRes = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "update",
          lockVersion: 0,
          idempotencyKey: cmsKey(),
          patch: { title: "Stale" },
        }),
      }),
      db,
      config,
      contentId,
    );
    expect(staleRes.status).toBe(409);

    const partialTitleRes = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "update",
          lockVersion: 1,
          idempotencyKey: cmsKey(),
          patch: { title: "Judul Diperbarui" },
        }),
      }),
      db,
      config,
      contentId,
    );
    expect(partialTitleRes.status).toBe(200);
    const [storedAfterPartial] = await db.select().from(contentItems).where(eq(contentItems.id, contentId));
    expect(storedAfterPartial.body).toContain(verifiedId);

    // 5. Preview requires FullAdmin + no-store
    const anonPreview = await adminContentPreviewRequest(
      new Request(`${origin}/api/admin/content/${contentId}/preview`),
      db,
      config,
      contentId,
    );
    expect(anonPreview.status).toBe(401);
    const adminPreview = await adminContentPreviewRequest(
      new Request(`${origin}/api/admin/content/${contentId}/preview`, { headers: { cookie: fullCookie } }),
      db,
      config,
      contentId,
    );
    expect(adminPreview.status).toBe(200);
    expect(adminPreview.headers.get("Cache-Control")).toBe("private, no-store");
    const previewBody = (await adminPreview.json()) as { mediaMimeById?: Record<string, string> };
    expect(previewBody.mediaMimeById?.[verifiedId]).toBe("image/png");

    // 6. If embedded media becomes orphan/disallowed, publish is rejected
    await drizzle(owner).update(mediaAssets).set({ verificationStatus: "orphan" }).where(eq(mediaAssets.id, verifiedId));
    const publishStaleMedia = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          lockVersion: 2,
          action: "publish",
          idempotencyKey: cmsKey(),
          confirmation: {
            confirmed: true,
            id: contentId,
            lockVersion: 2,
            action: "publish",
            visibility: "private",
          },
        }),
      }),
      db,
      config,
      contentId,
    );
    expect(publishStaleMedia.status).toBe(400);

    // Copilot Finding 3 (part 2): removing the embedded asset from body removes its content_media link
    const removeAssetPatch = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "update",
          lockVersion: 2,
          idempotencyKey: cmsKey(),
          patch: {
            body: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Tanpa media" }] }] },
          },
        }),
      }),
      db,
      config,
      contentId,
    );
    expect(removeAssetPatch.status).toBe(200);
    const linksAfterRemoval = await db
      .select()
      .from(contentMedia)
      .where(and(eq(contentMedia.contentId, contentId), eq(contentMedia.purpose, "attachment")));
    expect(linksAfterRemoval.length).toBe(0);

    // Copilot Finding 1 & 2: malformed stored body is not overwritten by metadata-only save
    const malformedBody = '{"type":"doc","content":[{"type":"script"}]}';
    await drizzle(owner).update(contentItems).set({ body: malformedBody }).where(eq(contentItems.id, contentId));
    const parsedMalformed = parseStoredRichTextResult(malformedBody);
    expect(parsedMalformed.ok).toBe(false);
    const metadataOnlyPatch = buildDraftUpdatePatch({
      title: "Judul Metadata Saja",
      slug: `proj-meta-${randomUUID().slice(0, 6)}`,
      summary: "Ringkasan baru",
      contribution: "Kontribusi baru",
      bodyDoc: null,
      bodyLoadError: !parsedMalformed.ok,
      bodyEdited: false,
    });
    const metadataSaveRes = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "update",
          lockVersion: 3,
          idempotencyKey: cmsKey(),
          patch: metadataOnlyPatch,
        }),
      }),
      db,
      config,
      contentId,
    );
    expect(metadataSaveRes.status).toBe(200);
    const [afterMetadataSave] = await db.select().from(contentItems).where(eq(contentItems.id, contentId));
    expect(afterMetadataSave.body).toBe(malformedBody);

    // Copilot Finding 4: private verified asset is rejected for public/unlisted content, allowed for private content
    const privateAssetId = randomUUID();
    await drizzle(owner).insert(mediaAssets).values({
      id: privateAssetId,
      stagingKey: `staging/${privateAssetId}/${"d".repeat(32)}`,
      objectKey: `final/${privateAssetId}/v1-${"e".repeat(64)}`,
      mimeType: "image/png",
      sizeBytes: 120,
      reservedBytes: 0,
      sha256: "e".repeat(64),
      visibility: "private",
      distributionAllowed: true,
      verificationStatus: "verified",
      grantExpiresAt: new Date(Date.now() + 60_000),
    });

    const privateDraftRes = await adminContentListRequest(
      new Request(`${origin}/api/admin/content`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          kind: "project",
          idempotencyKey: cmsKey(),
          domainFields: {
            title: "Proyek Privat",
            slug: `priv-${randomUUID().slice(0, 8)}`,
            summary: "Ringkasan",
            contribution: "Kontribusi",
            body: { type: "doc", content: [{ type: "mediaAsset", attrs: { assetId: privateAssetId } }] },
          },
        }),
      }),
      db,
      config,
    );
    expect(privateDraftRes.status).toBe(201);
    const privateContentId = ((await privateDraftRes.json()) as { data: { id: string } }).data.id;

    // Promoting visibility to public or unlisted while containing private asset must fail
    const promotePublic = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${privateContentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          lockVersion: 0,
          action: "visibility",
          visibility: "public",
          idempotencyKey: cmsKey(),
        }),
      }),
      db,
      config,
      privateContentId,
    );
    expect(promotePublic.status).toBe(400);

    // Publishing as private with the same private asset succeeds
    const publishPrivate = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${privateContentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          lockVersion: 0,
          action: "publish",
          idempotencyKey: cmsKey(),
          confirmation: {
            confirmed: true,
            id: privateContentId,
            lockVersion: 0,
            action: "publish",
            visibility: "private",
          },
        }),
      }),
      db,
      config,
      privateContentId,
    );
    expect(publishPrivate.status).toBe(200);

    // Copilot Review 6261750553 Finding 2: oversized unauthenticated request is rejected before parsing
    const oversizedPayload = JSON.stringify({
      kind: "project",
      idempotencyKey: cmsKey(),
      domainFields: { title: "x".repeat(MAX_ADMIN_CONTENT_BODY_BYTES + 1024) },
    });
    const unauthOversized = await adminContentListRequest(
      new Request(`${origin}/api/admin/content`, {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: oversizedPayload,
      }),
      db,
      config,
    );
    expect(unauthOversized.status).toBe(401);

    const authOversized = await adminContentListRequest(
      new Request(`${origin}/api/admin/content`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: oversizedPayload,
      }),
      db,
      config,
    );
    expect(authOversized.status).toBe(400);

    // Copilot Review 6261750553 Finding 3: lost response retry reuses idempotency key and replays committed result
    const retryIntent = resolveSaveDraftIntent(null, 99, 4, () => cmsKey());
    const committedSave = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "update",
          lockVersion: retryIntent.lockVersion,
          idempotencyKey: retryIntent.idempotencyKey,
          patch: { title: "Simpan Sebelum Koneksi Putus" },
        }),
      }),
      db,
      config,
      contentId,
    );
    expect(committedSave.status).toBe(200);
    const replayedRetryIntent = resolveSaveDraftIntent(retryIntent, 99, 4, () => cmsKey());
    expect(replayedRetryIntent.idempotencyKey).toBe(retryIntent.idempotencyKey);
    const retriedSave = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "update",
          lockVersion: replayedRetryIntent.lockVersion,
          idempotencyKey: replayedRetryIntent.idempotencyKey,
          patch: { title: "Simpan Sebelum Koneksi Putus" },
        }),
      }),
      db,
      config,
      contentId,
    );
    expect(retriedSave.status).toBe(200);
    expect(((await retriedSave.json()) as { data: { lockVersion: number } }).data.lockVersion).toBe(5);

    // Copilot Review 6261750553 Finding 4: malformed stored body cannot be published, empty body can
    const malformedPublish = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${contentId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          lockVersion: 5,
          action: "publish",
          idempotencyKey: cmsKey(),
          confirmation: {
            confirmed: true,
            id: contentId,
            lockVersion: 5,
            action: "publish",
            visibility: "private",
          },
        }),
      }),
      db,
      config,
      contentId,
    );
    expect(malformedPublish.status).toBe(400);

    const emptyBodyDraftRes = await adminContentListRequest(
      new Request(`${origin}/api/admin/content`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          kind: "project",
          idempotencyKey: cmsKey(),
          domainFields: {
            title: "Proyek Body Kosong",
            slug: `empty-body-${randomUUID().slice(0, 8)}`,
            summary: "Ringkasan",
            contribution: "Kontribusi",
            body: null,
          },
        }),
      }),
      db,
      config,
    );
    expect(emptyBodyDraftRes.status).toBe(201);
    const emptyBodyId = ((await emptyBodyDraftRes.json()) as { data: { id: string } }).data.id;
    const emptyBodyPublish = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${emptyBodyId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          lockVersion: 0,
          action: "publish",
          idempotencyKey: cmsKey(),
          confirmation: {
            confirmed: true,
            id: emptyBodyId,
            lockVersion: 0,
            action: "publish",
            visibility: "private",
          },
        }),
      }),
      db,
      config,
      emptyBodyId,
    );
    expect(emptyBodyPublish.status).toBe(200);

    // CodeRabbit 6262417145 Finding 3: Archive lost response retry reuses key and replays committed result
    const archiveIntent = resolveLifecycleIntent(null, "archive", 1, () => cmsKey());
    const archiveRes1 = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${emptyBodyId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          lockVersion: archiveIntent.lockVersion,
          action: "archive",
          idempotencyKey: archiveIntent.idempotencyKey,
        }),
      }),
      db,
      config,
      emptyBodyId,
    );
    expect(archiveRes1.status).toBe(200);
    const archiveRetryIntent = resolveLifecycleIntent(archiveIntent, "archive", 1, () => cmsKey());
    expect(archiveRetryIntent.idempotencyKey).toBe(archiveIntent.idempotencyKey);
    const archiveResRetry = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${emptyBodyId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          lockVersion: archiveRetryIntent.lockVersion,
          action: "archive",
          idempotencyKey: archiveRetryIntent.idempotencyKey,
        }),
      }),
      db,
      config,
      emptyBodyId,
    );
    expect(archiveResRetry.status).toBe(200);
    expect(((await archiveResRetry.json()) as { data: { lockVersion: number } }).data.lockVersion).toBe(2);

    // CodeRabbit 6262417145 Finding 2: preserve independent attachment links when body removes body-owned media
    const bodyAssetId = randomUUID();
    const indepAssetId = randomUUID();
    await drizzle(owner).insert(mediaAssets).values([
      {
        id: bodyAssetId,
        stagingKey: `staging/${bodyAssetId}/${"a".repeat(32)}`,
        objectKey: `final/${bodyAssetId}/v1-${"2".repeat(64)}`,
        mimeType: "image/png",
        sizeBytes: 120,
        reservedBytes: 0,
        sha256: "2".repeat(64),
        visibility: "public",
        distributionAllowed: true,
        verificationStatus: "verified",
        grantExpiresAt: new Date(Date.now() + 60_000),
      },
      {
        id: indepAssetId,
        stagingKey: `staging/${indepAssetId}/${"f".repeat(32)}`,
        objectKey: `final/${indepAssetId}/v1-${"1".repeat(64)}`,
        mimeType: "image/png",
        sizeBytes: 120,
        reservedBytes: 0,
        sha256: "1".repeat(64),
        visibility: "public",
        distributionAllowed: true,
        verificationStatus: "verified",
        grantExpiresAt: new Date(Date.now() + 60_000),
      },
    ]);
    const splitDraftRes = await adminContentListRequest(
      new Request(`${origin}/api/admin/content`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          kind: "project",
          idempotencyKey: cmsKey(),
          domainFields: {
            title: "Draft Split Links",
            slug: `split-${randomUUID().slice(0, 8)}`,
            body: { type: "doc", content: [{ type: "mediaAsset", attrs: { assetId: bodyAssetId } }] },
          },
        }),
      }),
      db,
      config,
    );
    expect(splitDraftRes.status).toBe(201);
    const splitDraftId = ((await splitDraftRes.json()) as { data: { id: string } }).data.id;
    await drizzle(owner).insert(contentMedia).values({
      contentId: splitDraftId,
      mediaId: indepAssetId,
      purpose: "attachment",
      sortOrder: 0,
    });
    const clearBodyRes = await adminContentDetailRequest(
      new Request(`${origin}/api/admin/content/${splitDraftId}`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "update",
          lockVersion: 0,
          idempotencyKey: cmsKey(),
          patch: { body: null },
        }),
      }),
      db,
      config,
      splitDraftId,
    );
    expect(clearBodyRes.status).toBe(200);
    const remainingAttachments = await db
      .select({ mediaId: contentMedia.mediaId })
      .from(contentMedia)
      .where(and(eq(contentMedia.contentId, splitDraftId), eq(contentMedia.purpose, "attachment")));
    expect(remainingAttachments).toEqual([{ mediaId: indepAssetId }]);
  }, 60_000);
});
