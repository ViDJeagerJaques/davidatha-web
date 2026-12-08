import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Client } from "pg";
import { escapeIdentifier } from "pg";
import { describe, expect, it, vi } from "vitest";
import { session } from "../../src/db/auth-schema";
import { authEnvironment, freshFactorSeconds } from "../../src/lib/server/auth-policy";
import { authRequest } from "../../src/lib/server/auth-http";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { evaluateAdminSession, requireFullAdmin } from "../../src/lib/server/authorization";
import { createDraft, updateDraft } from "../../src/lib/server/cms-draft";
import { mutateProjectLifecycle, previewProject } from "../../src/lib/server/cms-lifecycle";
import { grantAuthFixture } from "./auth-test-grants";
import { authenticatorCode } from "./authenticator";
import { verifyProjectLifecycle } from "./cms-lifecycle-checks";
import { cmsKey } from "./cms-key";
import { disposablePostgres } from "./postgres";

vi.mock("server-only", () => ({}));

const pgBin = process.env.TASK010_PG_BIN;

describe.skipIf(!pgBin)("TASK-013 server authorization against disposable PostgreSQL", () => {
  it("enforces FullAdmin, rejects partial/expired/revoked sessions, and fails closed when DB is unavailable", async () => {
    const cluster = await disposablePostgres(pgBin!);
    const clients: Client[] = [];
    vi.stubEnv("CMS_IDEMPOTENCY_HMAC_KEY", randomBytes(32).toString("hex"));
    vi.stubEnv("CMS_IDEMPOTENCY_HMAC_VERIFY_KEY", undefined);
    try {
      const fixture = await cluster.provision("test");
      const runtime = fixture.login();
      const operator = fixture.operatorLogin();
      clients.push(fixture.owner, runtime, operator);
      await fixture.owner.connect();
      await migrate(drizzle(fixture.owner), { migrationsFolder: "./drizzle" });
      await grantAuthFixture(fixture);
      const grants = await readFile("scripts/cms-runtime-grants.sql", "utf8");
      await fixture.owner.query(grants.replaceAll(':"runtime_role"', escapeIdentifier(fixture.runtime)));
      await fixture.owner.query(`GRANT SELECT, UPDATE ON categories, tags TO ${escapeIdentifier(fixture.runtime)}`);
      const secondRuntime = fixture.login();
      clients.push(secondRuntime);
      await Promise.all([runtime.connect(), operator.connect(), secondRuntime.connect()]);

      const origin = "http://127.0.0.1:3105";
      const config = authEnvironment({
        APP_ENV: "test",
        BETTER_AUTH_URL: origin,
        BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
      });
      const identity = {
        name: "Synthetic admin",
        email: "admin@example.invalid",
        password: randomBytes(24).toString("hex"),
      };
      await provisionAdministrator(drizzle(operator), config, identity);

      const runtimeDb = drizzle(runtime);
      const cmsRequest = (cookie = "", requestOrigin = origin) =>
        new Request(`${origin}/admin/cms`, { method: "POST", headers: { origin: requestOrigin, cookie } });
      const draftInput = { kind: "project", domainFields: {}, idempotencyKey: cmsKey() };

      // 1. Anonymous request is denied (AZT-01 / FR-093)
      const anonResult = await requireFullAdmin(new Headers(), runtimeDb, config);
      expect(anonResult).toEqual({ ok: false, code: "UNAUTHENTICATED", status: 401 });
      expect(await createDraft(cmsRequest(), runtimeDb, config, draftInput)).toEqual({ ok: false, code: "UNAUTHENTICATED" });

      // 2. Sign in with password only -> partial session (enroll / no TOTP) must be denied (AZT-03 / ST-02)
      const signInRes = await authRequest(
        new Request(`${origin}/api/auth/sign-in/email`, {
          method: "POST",
          headers: { origin, "content-type": "application/json" },
          body: JSON.stringify({ email: identity.email, password: identity.password }),
        }),
        runtimeDb,
        config,
      );
      expect(signInRes.status).toBe(200);
      const partialCookie = signInRes.headers
        .getSetCookie()
        .map((c) => c.split(";", 1)[0])
        .join("; ");

      const partialResult = await requireFullAdmin(new Headers({ cookie: partialCookie }), runtimeDb, config);
      expect(partialResult).toEqual({ ok: false, code: "MFA_REQUIRED", status: 403 });
      expect(await createDraft(cmsRequest(partialCookie), runtimeDb, config, draftInput)).toEqual({ ok: false, code: "MFA_REQUIRED" });
      const previewDenied = await previewProject(cmsRequest(partialCookie), runtimeDb, config, randomUUID());
      expect(previewDenied.status).toBe(403);
      expect(previewDenied.headers.get("cache-control")).toContain("no-store");
      expect(await mutateProjectLifecycle(cmsRequest(partialCookie), runtimeDb, config, {
        id: randomUUID(), action: "trash", lockVersion: 0,
      })).toEqual({ ok: false, code: "MFA_REQUIRED" });

      // 3. Enroll TOTP and verify -> FullAdmin + fresh
      const enableRes = await authRequest(
        new Request(`${origin}/api/auth/two-factor/enable`, {
          method: "POST",
          headers: { origin, cookie: partialCookie, "content-type": "application/json" },
          body: JSON.stringify({ password: identity.password }),
        }),
        runtimeDb,
        config,
      );
      const enableBody = (await enableRes.json()) as { totpURI: string };
      const totpSecret = new URL(enableBody.totpURI).searchParams.get("secret")!;
      const enableCookies = enableRes.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");

      const verifyRes = await authRequest(
        new Request(`${origin}/api/auth/two-factor/verify-totp`, {
          method: "POST",
          headers: { origin, cookie: `${partialCookie}; ${enableCookies}`, "content-type": "application/json" },
          body: JSON.stringify({ code: authenticatorCode(totpSecret) }),
        }),
        runtimeDb,
        config,
      );
      expect(verifyRes.status).toBe(200);
      const fullCookie = verifyRes.headers
        .getSetCookie()
        .map((c) => c.split(";", 1)[0])
        .join("; ");

      const fullResult = await requireFullAdmin(new Headers({ cookie: fullCookie }), runtimeDb, config, {
        requireFresh: true,
      });
      expect(fullResult.ok).toBe(true);
      if (!fullResult.ok) throw new Error("Expected FullAdmin");
      expect(fullResult.actor.fresh).toBe(true);
      await verifyProjectLifecycle({
        db: runtimeDb, concurrent: drizzle(secondRuntime), owner: fixture.owner, config,
        request: cmsRequest, fullCookie, actorId: fullResult.actor.userId,
        runtimeRole: fixture.runtime,
      });

      expect(await createDraft(cmsRequest(fullCookie, "https://elsewhere.invalid"), runtimeDb, config, draftInput))
        .toEqual({ ok: false, code: "INVALID_ORIGIN" });
      expect(await createDraft(cmsRequest(fullCookie), runtimeDb, config, { kind: "profile", domainFields: {} }))
        .toEqual({ ok: false, code: "INVALID_INPUT" });
      expect(await createDraft(cmsRequest(fullCookie), runtimeDb, config, { kind: "project", domainFields: { visibility: "public" } }))
        .toEqual({ ok: false, code: "INVALID_INPUT" });
      const [category, tag, wrongTag, cycle] = Array.from({ length: 4 }, () => randomUUID());
      await fixture.owner.query("insert into categories(id,name,domain) values($1,'Framework','portfolio'),($2,'Cycle','portfolio')", [category, cycle]);
      await fixture.owner.query("update categories set parent_id=id where id=$1", [cycle]);
      await fixture.owner.query("insert into tags(id,name,domain) values($1,'TS','portfolio'),($2,'TS','campus')", [tag, wrongTag]);
      for (const domainFields of [{ categoryIds: [cycle] }, { tagIds: [wrongTag] }, { tagIds: [randomUUID()] }]) {
        expect(await createDraft(cmsRequest(fullCookie), runtimeDb, config, { kind: "project", domainFields, idempotencyKey: cmsKey() }))
          .toEqual({ ok: false, code: "INVALID_INPUT" });
      }
      expect((await fixture.owner.query("select id from content_items where slug is null")).rowCount).toBe(0);

      const createInput = { kind: "project", domainFields: { categoryIds: [category], tagIds: [tag] }, idempotencyKey: cmsKey() };
      const created = await createDraft(cmsRequest(fullCookie), runtimeDb, config, createInput);
      expect(created).toMatchObject({ ok: true, lockVersion: 0 });
      if (!created.ok) throw new Error("Expected Draft");
      expect(await createDraft(cmsRequest(fullCookie), drizzle(secondRuntime), config, {
        ...createInput, domainFields: { tagIds: [tag], categoryIds: [category], title: null },
      })).toEqual(created);
      expect(await createDraft(cmsRequest(fullCookie), runtimeDb, config, {
        ...createInput, domainFields: { ...createInput.domainFields, title: "Different" },
      })).toEqual({ ok: false, code: "CONFLICT" });
      expect((await fixture.owner.query("select category_id from content_categories where content_id=$1", [created.id])).rows)
        .toEqual([{ category_id: category }]);
      expect(await updateDraft(cmsRequest(fullCookie), runtimeDb, config, {
        id: created.id, lockVersion: 0, patch: { summary: "rolled back", tagIds: [wrongTag] }, idempotencyKey: cmsKey(),
      })).toEqual({ ok: false, code: "INVALID_INPUT" });
      expect((await fixture.owner.query("select lock_version, summary from content_items join projects using(id) where id=$1", [created.id])).rows)
        .toEqual([{ lock_version: 0, summary: null }]);
      expect((await fixture.owner.query("select tag_id from content_tags where content_id=$1", [created.id])).rows)
        .toEqual([{ tag_id: tag }]);

      const save = (db: typeof runtimeDb, summary: string) => updateDraft(cmsRequest(fullCookie), db, config, {
        id: created.id, lockVersion: 0, patch: { summary, tagIds: [] }, idempotencyKey: cmsKey(),
      });
      const saves = await Promise.all([save(runtimeDb, "first"), save(drizzle(secondRuntime), "second")]);
      expect(saves).toContainEqual({ ok: true, id: created.id, lockVersion: 1 });
      expect(saves).toContainEqual({ ok: false, code: "CONFLICT" });
      expect((await fixture.owner.query("select tag_id from content_tags where content_id=$1", [created.id])).rowCount).toBe(0);
      expect((await fixture.owner.query("select action from audit_logs where target_ref=$1 order by action", [created.id])).rows)
        .toEqual([{ action: "cms.draft_create" }, { action: "cms.draft_update" }]);

      // 4. Stale factor (>10m) passes FullAdmin but fails requireFresh
      const staleNow = new Date(fullResult.actor.secondFactorAt.getTime() + freshFactorSeconds * 1000 + 1000);
      const staleCheck = await requireFullAdmin(new Headers({ cookie: fullCookie }), runtimeDb, config, {
        requireFresh: true,
        now: staleNow,
      });
      expect(staleCheck).toEqual({ ok: false, code: "REAUTH_REQUIRED", status: 403 });

      // 5. Expired session is rejected (AZT-06 / ST-19)
      const expiredNow = new Date(Date.now() + 9 * 60 * 60 * 1000);
      const expiredCheck = await evaluateAdminSession(new Headers({ cookie: fullCookie }), runtimeDb, config, expiredNow);
      expect(expiredCheck).toEqual({ ok: false, code: "MFA_REQUIRED", status: 403 });

      const replayInput = { kind: "project", domainFields: { slug: "revocation-fixture" }, idempotencyKey: cmsKey() };
      expect(await createDraft(cmsRequest(fullCookie), runtimeDb, config, replayInput)).toMatchObject({ ok: true });
      expect(await createDraft(cmsRequest(fullCookie, "https://elsewhere.invalid"), runtimeDb, config, replayInput))
        .toEqual({ ok: false, code: "INVALID_ORIGIN" });

      // 6. Revoked session is rejected (AZT-06 / ST-19)
      await runtimeDb.delete(session).where(eq(session.id, fullResult.actor.sessionId));
      const revokedCheck = await requireFullAdmin(new Headers({ cookie: fullCookie }), runtimeDb, config);
      expect(revokedCheck).toEqual({ ok: false, code: "UNAUTHENTICATED", status: 401 });
      expect(await createDraft(cmsRequest(fullCookie), runtimeDb, config, replayInput))
        .toEqual({ ok: false, code: "UNAUTHENTICATED" });

      // 7. DB unavailable fails closed
      await runtime.end();
      expect(await createDraft(cmsRequest(fullCookie), runtimeDb, config, replayInput))
        .toEqual({ ok: false, code: "AUTH_UNAVAILABLE" });
      const unavailableCheck = await requireFullAdmin(new Headers({ cookie: fullCookie }), runtimeDb, config);
      expect(unavailableCheck).toEqual({ ok: false, code: "AUTH_UNAVAILABLE", status: 503 });
    } finally {
      vi.unstubAllEnvs();
      await Promise.allSettled(clients.map((c) => c.end()));
      await cluster.close();
    }
  }, 60000);
});
