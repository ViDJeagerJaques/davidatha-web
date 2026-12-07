import { randomBytes } from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Client } from "pg";
import { describe, expect, it } from "vitest";
import { adminSettingsRequest } from "../../src/lib/server/admin-settings-http";
import { authRequest } from "../../src/lib/server/auth-http";
import { authEnvironment, freshFactorSeconds } from "../../src/lib/server/auth-policy";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { getFeatureFlags, requireFeatureEnabled, saveFeatureFlags } from "../../src/lib/server/feature-flags";
import { grantAuthFixture } from "./auth-test-grants";
import { authenticatorCode } from "./authenticator";
import { disposablePostgres } from "./postgres";

const pgBin = process.env.TASK010_PG_BIN;

describe.skipIf(!pgBin)("TASK-015 account settings, password change, and feature disable on disposable PostgreSQL", () => {
  it("enforces FullAdmin + fresh factor, revokes all sessions on password change, preserves TOTP, and persists feature flags", async () => {
    const cluster = await disposablePostgres(pgBin!);
    const clients: Client[] = [];
    try {
      const fixture = await cluster.provision("test");
      const runtime = fixture.login();
      const operator = fixture.operatorLogin();
      clients.push(fixture.owner, runtime, operator);
      await fixture.owner.connect();
      await migrate(drizzle(fixture.owner), { migrationsFolder: "./drizzle" });
      await grantAuthFixture(fixture);
      await Promise.all([runtime.connect(), operator.connect()]);

      const origin = "http://127.0.0.1:3105";
      const config = authEnvironment({
        APP_ENV: "test",
        BETTER_AUTH_URL: origin,
        BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
      });
      const oldPassword = "initial passphrase for admin";
      const newPassword = "rotated passphrase unicode 🔐✨";
      const identity = { name: "Synthetic admin", email: "admin@example.invalid", password: oldPassword };
      const runtimeDb = drizzle(runtime);
      await provisionAdministrator(drizzle(operator), config, identity);

      const signInAndEnroll = async (password: string) => {
        const signIn = await authRequest(
          new Request(`${origin}/api/auth/sign-in/email`, {
            method: "POST",
            headers: { origin, "content-type": "application/json" },
            body: JSON.stringify({ email: identity.email, password }),
          }),
          runtimeDb,
          config,
        );
        const partialCookie = signIn.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");
        const enable = await authRequest(
          new Request(`${origin}/api/auth/two-factor/enable`, {
            method: "POST",
            headers: { origin, cookie: partialCookie, "content-type": "application/json" },
            body: JSON.stringify({ password }),
          }),
          runtimeDb,
          config,
        );
        const { totpURI } = (await enable.json()) as { totpURI: string };
        const secret = new URL(totpURI).searchParams.get("secret")!;
        const enableCookies = enable.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");
        const verify = await authRequest(
          new Request(`${origin}/api/auth/two-factor/verify-totp`, {
            method: "POST",
            headers: { origin, cookie: `${partialCookie}; ${enableCookies}`, "content-type": "application/json" },
            body: JSON.stringify({ code: authenticatorCode(secret) }),
          }),
          runtimeDb,
          config,
        );
        const fullCookie = verify.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");
        return { fullCookie, secret };
      };

      // 1. Anonymous rejected
      const anon = await adminSettingsRequest(new Request(`${origin}/api/admin/settings`), runtimeDb, config);
      expect(anon.status).toBe(401);

      const { fullCookie, secret } = await signInAndEnroll(oldPassword);

      // 2. Feature disable persistence & server enforcement (FR-132)
      expect(await requireFeatureEnabled(runtimeDb, "public_projects")).toEqual({ ok: true });
      const toggleRes = await adminSettingsRequest(
        new Request(`${origin}/api/admin/settings`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({ action: "update-feature-flags", flags: { public_projects: false } }),
        }),
        runtimeDb,
        config,
      );
      expect(toggleRes.status).toBe(200);
      expect(await requireFeatureEnabled(runtimeDb, "public_projects")).toEqual({
        ok: false,
        code: "FEATURE_DISABLED",
        status: 503,
      });

      // Reject disabling core security keys
      const invalidFlag = await adminSettingsRequest(
        new Request(`${origin}/api/admin/settings`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({ action: "update-feature-flags", flags: { totp_mfa: false } }),
        }),
        runtimeDb,
        config,
      );
      expect(invalidFlag.status).toBe(400);

      // 3. Stale second factor rejected for password change (SEC-03)
      await fixture.owner.query(
        `UPDATE session SET second_factor_at = now() - interval '${freshFactorSeconds + 60} seconds'`,
      );
      const staleChange = await adminSettingsRequest(
        new Request(`${origin}/api/admin/settings`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({ action: "change-password", currentPassword: oldPassword, newPassword }),
        }),
        runtimeDb,
        config,
      );
      expect(staleChange.status).toBe(403);

      // Restore fresh factor
      await fixture.owner.query("UPDATE session SET second_factor_at = now()");

      // 4. Atomic rollback on audit failure (no inconsistent state if audit fails)
      await fixture.owner.query(`REVOKE INSERT ON audit_logs FROM ${fixture.runtime}`);
      const failedAuditChange = await adminSettingsRequest(
        new Request(`${origin}/api/admin/settings`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({ action: "change-password", currentPassword: oldPassword, newPassword }),
        }),
        runtimeDb,
        config,
      );
      expect(failedAuditChange.status).toBe(503);
      await fixture.owner.query(`GRANT INSERT ON audit_logs TO ${fixture.runtime}`);

      // 5. Valid password change succeeds, revokes ALL sessions, clears cookies, preserves TOTP
      const changeRes = await adminSettingsRequest(
        new Request(`${origin}/api/admin/settings`, {
          method: "POST",
          headers: { origin, cookie: fullCookie, "content-type": "application/json" },
          body: JSON.stringify({ action: "change-password", currentPassword: oldPassword, newPassword }),
        }),
        runtimeDb,
        config,
      );
      expect(changeRes.status).toBe(200);
      expect(changeRes.headers.getSetCookie().some((c) => c.includes("Max-Age=0"))).toBe(true);

      // Old cookie is rejected
      const replayOldCookie = await adminSettingsRequest(
        new Request(`${origin}/api/admin/settings`, { headers: { cookie: fullCookie } }),
        runtimeDb,
        config,
      );
      expect(replayOldCookie.status).toBe(401);

      // Old password is rejected
      const oldLogin = await authRequest(
        new Request(`${origin}/api/auth/sign-in/email`, {
          method: "POST",
          headers: { origin, "content-type": "application/json" },
          body: JSON.stringify({ email: identity.email, password: oldPassword }),
        }),
        runtimeDb,
        config,
      );
      expect(oldLogin.status).toBe(401);

      // New password + existing TOTP succeeds (SEC-03)
      const newLogin = await authRequest(
        new Request(`${origin}/api/auth/sign-in/email`, {
          method: "POST",
          headers: { origin, "content-type": "application/json" },
          body: JSON.stringify({ email: identity.email, password: newPassword }),
        }),
        runtimeDb,
        config,
      );
      expect(newLogin.status).toBe(200);
      const newLoginJson = (await newLogin.json()) as { state: string };
      expect(newLoginJson.state).toBe("challenge");
      const nextChallengeCookie = newLogin.headers.getSetCookie().map((c) => c.split(";", 1)[0]).join("; ");

      const totpVerify = await authRequest(
        new Request(`${origin}/api/auth/two-factor/verify-totp`, {
          method: "POST",
          headers: { origin, cookie: nextChallengeCookie, "content-type": "application/json" },
          body: JSON.stringify({ code: authenticatorCode(secret) }),
        }),
        runtimeDb,
        config,
      );
      expect(totpVerify.status).toBe(200);

      // Verify no secrets leaked in audit_logs
      const audits = await runtime.query<{ action: string; outcome: string; metadata: Record<string, unknown> }>(
        "SELECT action, outcome, metadata FROM audit_logs",
      );
      const dump = JSON.stringify(audits.rows);
      expect(dump).not.toContain(oldPassword);
      expect(dump).not.toContain(newPassword);
      expect(dump).not.toContain(secret);
    } finally {
      await Promise.allSettled(clients.map((c) => c.end()));
      await cluster.close();
    }
  }, 60000);

  it("preserves both patches during concurrent initial creation and concurrent updates (Finding 02 regression)", async () => {
    const cluster = await disposablePostgres(pgBin!);
    const clients: Client[] = [];
    try {
      const fixture = await cluster.provision("test");
      const runtimeA = fixture.login();
      const runtimeB = fixture.login();
      const operator = fixture.operatorLogin();
      clients.push(fixture.owner, runtimeA, runtimeB, operator);
      await fixture.owner.connect();
      await migrate(drizzle(fixture.owner), { migrationsFolder: "./drizzle" });
      await grantAuthFixture(fixture);
      await Promise.all([runtimeA.connect(), runtimeB.connect(), operator.connect()]);

      const dbA = drizzle(runtimeA);
      const dbB = drizzle(runtimeB);

      // 1. Concurrent initial row creation with disjoint patches
      const [initA, initB] = await Promise.all([
        saveFeatureFlags({
          db: dbA,
          actorUserId: "admin-1",
          requestId: "req-init-a",
          patch: { public_projects: false },
        }),
        saveFeatureFlags({
          db: dbB,
          actorUserId: "admin-1",
          requestId: "req-init-b",
          patch: { public_guestbook: true },
        }),
      ]);
      expect(initA.ok).toBe(true);
      expect(initB.ok).toBe(true);

      const afterInit = await getFeatureFlags(dbA);
      expect(afterInit.public_projects).toBe(false);
      expect(afterInit.public_guestbook).toBe(true);
      expect(await requireFeatureEnabled(dbA, "public_projects")).toEqual({
        ok: false,
        code: "FEATURE_DISABLED",
        status: 503,
      });
      expect(await requireFeatureEnabled(dbA, "public_guestbook")).toEqual({ ok: true });

      // 2. Concurrent updates on existing row
      const [updA, updB] = await Promise.all([
        saveFeatureFlags({
          db: dbA,
          actorUserId: "admin-1",
          requestId: "req-upd-a",
          patch: { public_now: false },
        }),
        saveFeatureFlags({
          db: dbB,
          actorUserId: "admin-1",
          requestId: "req-upd-b",
          patch: { public_search: true },
        }),
      ]);
      expect(updA.ok).toBe(true);
      expect(updB.ok).toBe(true);

      const afterUpdate = await getFeatureFlags(dbB);
      expect(afterUpdate).toEqual({
        public_projects: false,
        public_now: false,
        public_guestbook: true,
        public_compiler: false,
        public_search: true,
      });
    } finally {
      await Promise.allSettled(clients.map((c) => c.end()));
      await cluster.close();
    }
  }, 60000);
});
