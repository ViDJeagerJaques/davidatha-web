import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, escapeIdentifier } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { auditLogs, contentItems, mediaAssets, websiteSettings } from "../../src/db/schema";
import { adminProfileRequest, MAX_ADMIN_PROFILE_BODY_BYTES } from "../../src/lib/server/admin-profile-http";
import { authRequest } from "../../src/lib/server/auth-http";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { validateDatabaseUrl } from "../../src/lib/server/environment";
import { mediaDeliveryRequest } from "../../src/lib/server/media-delivery-http";
import { getPublicNowBundle, getPublicProfileBundle } from "../../src/lib/server/profile-service";
import type { S3Client } from "@aws-sdk/client-s3";
import { grantAuthFixture } from "../poc/auth-test-grants";
import { authenticatorCode } from "../poc/authenticator";
import { cmsKey } from "../poc/cms-key";
import { disposablePostgres } from "../poc/postgres";

vi.mock("server-only", () => ({}));

const pgBin = process.env.TASK010_PG_BIN;
const disposableCI = process.env.CI === "true" && process.env.CI_DISPOSABLE_DB === "true";

describe.skipIf(!pgBin && !disposableCI)("TASK-022 Profile & Now integration on disposable PostgreSQL", () => {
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
      for (const file of ["scripts/cms-runtime-grants.sql", "scripts/media-runtime-grants.sql", "scripts/profile-runtime-grants.sql"]) {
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
      for (const file of ["scripts/cms-runtime-grants.sql", "scripts/media-runtime-grants.sql", "scripts/profile-runtime-grants.sql"]) {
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
      // Reset synthetic auth state left by earlier integration files on the shared CI disposable DB.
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

  it("enforces single source of truth, visibility/lifecycle, private CV/certificate rejection, redacted audit, and idempotency", async () => {
    process.env.CMS_IDEMPOTENCY_HMAC_KEY = randomBytes(32).toString("hex");
    const origin = "http://127.0.0.1:3109";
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

    // Partial session rejected
    const partialRes = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, { headers: { cookie: partialCookie } }),
      db,
      config,
    );
    expect(partialRes.status).toBe(403);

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

    // Oversized unauthenticated body rejected before parsing
    const unauthOversized = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify({ headline: "x".repeat(MAX_ADMIN_PROFILE_BODY_BYTES + 1024) }),
      }),
      db,
      config,
    );
    expect(unauthOversized.status).toBe(401);

    // Seed verified public CV, private CV, and disallowed certificate
    const publicCvId = randomUUID();
    const privateCvId = randomUUID();
    const disallowedCertId = randomUUID();
    await ownerDb.insert(mediaAssets).values([
      {
        id: publicCvId,
        stagingKey: `staging/${publicCvId}/${"a".repeat(32)}`,
        objectKey: `final/${publicCvId}/v1-${"b".repeat(64)}`,
        mimeType: "application/pdf",
        sizeBytes: 256,
        reservedBytes: 0,
        sha256: "b".repeat(64),
        visibility: "public",
        distributionAllowed: true,
        verificationStatus: "verified",
        grantExpiresAt: new Date(Date.now() + 60_000),
      },
      {
        id: privateCvId,
        stagingKey: `staging/${privateCvId}/${"c".repeat(32)}`,
        objectKey: `final/${privateCvId}/v1-${"d".repeat(64)}`,
        mimeType: "application/pdf",
        sizeBytes: 256,
        reservedBytes: 0,
        sha256: "d".repeat(64),
        visibility: "private",
        distributionAllowed: true,
        verificationStatus: "verified",
        grantExpiresAt: new Date(Date.now() + 60_000),
      },
      {
        id: disallowedCertId,
        stagingKey: `staging/${disallowedCertId}/${"e".repeat(32)}`,
        objectKey: `final/${disallowedCertId}/v1-${"f".repeat(64)}`,
        mimeType: "image/png",
        sizeBytes: 128,
        reservedBytes: 0,
        sha256: "f".repeat(64),
        visibility: "public",
        distributionAllowed: false,
        verificationStatus: "verified",
        grantExpiresAt: new Date(Date.now() + 60_000),
      },
    ]);

    // Reject invalid social protocol
    const badSocialRes = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "save-profile",
          idempotencyKey: cmsKey(),
          headline: "David",
          socialLinks: [{ platform: "GitHub", label: "bad", url: "javascript:alert(1)" }],
          certificates: [],
          contacts: [],
        }),
      }),
      db,
      config,
    );
    expect(badSocialRes.status).toBe(400);

    // Save valid profile draft (private CV + public/private contacts) -> still hidden publicly while draft
    const createProfileKey = cmsKey();
    const createProfilePayload = {
      action: "save-profile",
      idempotencyKey: createProfileKey,
      headline: "David Atha",
      bio: "Software Engineer",
      cvMediaId: privateCvId,
      body: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Tentang saya" }] }] },
      socialLinks: [{ platform: "GitHub", label: "ViDJeagerJaques", url: "https://github.com/ViDJeagerJaques" }],
      certificates: [{ title: "Cert A", issuer: "Issuer A", issuedDate: "2026-12" }],
      contacts: [
        { methodType: "email", label: "Publik", value: "public@example.com", publicAllowed: true },
        { methodType: "other", label: "Rumah Privat", value: "Alamat Rahasia 99", publicAllowed: false },
      ],
    };
    const savePrivDraft = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify(createProfilePayload),
      }),
      db,
      config,
    );
    expect(savePrivDraft.status).toBe(200);
    const { data: createdProf } = (await savePrivDraft.json()) as { data: { id: string; lockVersion: number } };

    // Replay with same idempotencyKey returns same result without duplicate
    const replaySave = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify(createProfilePayload),
      }),
      db,
      config,
    );
    expect(replaySave.status).toBe(200);
    expect(((await replaySave.json()) as { data: { lockVersion: number } }).data.lockVersion).toBe(createdProf.lockVersion);

    // Draft profile must NOT appear publicly
    expect(await getPublicProfileBundle(db, "discovery")).toBeNull();
    expect(await getPublicProfileBundle(db, "direct", { directContextValid: true })).toBeNull();

    // Private CV cannot be downloaded anonymously
    const stubR2 = { send: vi.fn() } as unknown as S3Client;
    const privCvRes = await mediaDeliveryRequest(
      new Request(`${origin}/api/media/${privateCvId}?contentId=${createdProf.id}`),
      {
        db,
        authConfig: config,
        r2Client: stubR2,
        r2Config: {
          environment: "test",
          accountId: "acc",
          accessKeyId: "key",
          secretAccessKey: "sec",
          bucket: "davidatha-dev",
          endpoint: "https://acc.r2.cloudflarestorage.com",
        },
        mode: "public",
        assetId: privateCvId,
      },
    );
    expect(privCvRes.status).toBe(404);

    // Disallowed certificate cannot be downloaded anonymously
    const disallowedCertRes = await mediaDeliveryRequest(
      new Request(`${origin}/api/media/${disallowedCertId}?contentId=${createdProf.id}`),
      {
        db,
        authConfig: config,
        r2Client: stubR2,
        r2Config: {
          environment: "test",
          accountId: "acc",
          accessKeyId: "key",
          secretAccessKey: "sec",
          bucket: "davidatha-dev",
          endpoint: "https://acc.r2.cloudflarestorage.com",
        },
        mode: "public",
        assetId: disallowedCertId,
      },
    );
    expect(disallowedCertRes.status).toBe(404);

    // Trying to promote profile with private CV to public is rejected
    const promoteWithPrivCv = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          id: createdProf.id,
          lockVersion: createdProf.lockVersion,
          action: "visibility",
          visibility: "public",
          idempotencyKey: cmsKey(),
        }),
      }),
      db,
      config,
    );
    expect(promoteWithPrivCv.status).toBe(400);

    // Replace CV with publicCvId (omitting body preserves existing body!)
    const updateToPublicCv = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "save-profile",
          id: createdProf.id,
          lockVersion: createdProf.lockVersion,
          idempotencyKey: cmsKey(),
          headline: "David Atha",
          bio: "Software Engineer",
          cvMediaId: publicCvId,
          socialLinks: [{ platform: "GitHub", label: "ViDJeagerJaques", url: "https://github.com/ViDJeagerJaques" }],
          certificates: [{ title: "Cert A", issuer: "Issuer A", issuedDate: "2026-12" }],
          contacts: [
            { methodType: "email", label: "Publik", value: "public@example.com", publicAllowed: true },
            { methodType: "other", label: "Rumah Privat", value: "Alamat Rahasia 99", publicAllowed: false },
          ],
        }),
      }),
      db,
      config,
    );
    expect(updateToPublicCv.status).toBe(200);
    const vAfterUpdate = ((await updateToPublicCv.json()) as { data: { lockVersion: number } }).data.lockVersion;

    // Preserved body after metadata-only save
    const [storedProf] = await db.select().from(contentItems).where(eq(contentItems.id, createdProf.id));
    expect(storedProf.body).toContain("Tentang saya");

    // Stale lockVersion fails with 409
    const staleUpdate = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "save-profile",
          id: createdProf.id,
          lockVersion: 0,
          idempotencyKey: cmsKey(),
          headline: "Stale",
          socialLinks: [],
          certificates: [],
          contacts: [],
        }),
      }),
      db,
      config,
    );
    expect(staleUpdate.status).toBe(409);

    // Set visibility unlisted & publish -> visible ONLY on direct context, not discovery
    const setUnlisted = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          id: createdProf.id,
          lockVersion: vAfterUpdate,
          action: "visibility",
          visibility: "unlisted",
          idempotencyKey: cmsKey(),
        }),
      }),
      db,
      config,
    );
    expect(setUnlisted.status).toBe(200);
    const vUnlisted = ((await setUnlisted.json()) as { data: { lockVersion: number } }).data.lockVersion;

    const pubUnlisted = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          id: createdProf.id,
          lockVersion: vUnlisted,
          action: "publish",
          idempotencyKey: cmsKey(),
          confirmation: {
            confirmed: true,
            id: createdProf.id,
            lockVersion: vUnlisted,
            action: "publish",
            visibility: "unlisted",
          },
        }),
      }),
      db,
      config,
    );
    expect(pubUnlisted.status).toBe(200);
    const vPubUnlisted = ((await pubUnlisted.json()) as { data: { lockVersion: number } }).data.lockVersion;

    expect(await getPublicProfileBundle(db, "discovery")).toBeNull();
    const directBundle = await getPublicProfileBundle(db, "direct", { directContextValid: true });
    expect(directBundle).not.toBeNull();
    expect(directBundle?.contacts.map((c) => c.value)).toEqual(["public@example.com"]);
    expect(JSON.stringify(directBundle)).not.toContain("Alamat Rahasia 99");
    expect(directBundle?.cvUrl).toBe(`/api/media/${publicCvId}?contentId=${createdProf.id}`);
    expect("lockVersion" in (directBundle ?? {})).toBe(false);

    // Promote to public -> visible on discovery
    const promotePub = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          id: createdProf.id,
          lockVersion: vPubUnlisted,
          action: "visibility",
          visibility: "public",
          idempotencyKey: cmsKey(),
          confirmation: {
            confirmed: true,
            id: createdProf.id,
            lockVersion: vPubUnlisted,
            action: "visibility",
            visibility: "public",
          },
        }),
      }),
      db,
      config,
    );
    expect(promotePub.status).toBe(200);
    const publicBundle = await getPublicProfileBundle(db, "discovery");
    expect(publicBundle?.socialLinks).toHaveLength(1);
    expect(publicBundle?.socialLinks[0]?.url).toBe("https://github.com/ViDJeagerJaques");

    // Audit log redacted (no private contact value)
    const audits = await db.select().from(auditLogs).where(eq(auditLogs.action, "cms.profile_save"));
    expect(audits.length).toBeGreaterThanOrEqual(1);
    expect(JSON.stringify(audits)).not.toContain("Alamat Rahasia 99");

    // Now Activity save & publish
    const nowSave = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          action: "save-now",
          idempotencyKey: cmsKey(),
          periodLabel: "Desember 2026",
          activitySummary: "Membangun Batch 07",
          body: null,
        }),
      }),
      db,
      config,
    );
    expect(nowSave.status).toBe(200);
    const nowData = ((await nowSave.json()) as { data: { id: string; lockVersion: number } }).data;
    expect(await getPublicNowBundle(db, "discovery")).toBeNull();

    const nowVis = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          id: nowData.id,
          lockVersion: nowData.lockVersion,
          action: "visibility",
          visibility: "public",
          idempotencyKey: cmsKey(),
        }),
      }),
      db,
      config,
    );
    expect(nowVis.status).toBe(200);
    const nowVisV = ((await nowVis.json()) as { data: { lockVersion: number } }).data.lockVersion;

    const nowPub = await adminProfileRequest(
      new Request(`${origin}/api/admin/profile`, {
        method: "POST",
        headers: { origin, cookie: fullCookie, "content-type": "application/json" },
        body: JSON.stringify({
          id: nowData.id,
          lockVersion: nowVisV,
          action: "publish",
          idempotencyKey: cmsKey(),
          confirmation: {
            confirmed: true,
            id: nowData.id,
            lockVersion: nowVisV,
            action: "publish",
            visibility: "public",
          },
        }),
      }),
      db,
      config,
    );
    expect(nowPub.status).toBe(200);
    const publicNow = await getPublicNowBundle(db, "discovery");
    expect(publicNow?.periodLabel).toBe("Desember 2026");
  }, 60_000);
});
