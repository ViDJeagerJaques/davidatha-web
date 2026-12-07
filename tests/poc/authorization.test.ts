import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Client } from "pg";
import { describe, expect, it } from "vitest";
import { session } from "../../src/db/auth-schema";
import { authEnvironment, freshFactorSeconds } from "../../src/lib/server/auth-policy";
import { authRequest } from "../../src/lib/server/auth-http";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { evaluateAdminSession, requireFullAdmin } from "../../src/lib/server/authorization";
import { grantAuthFixture } from "./auth-test-grants";
import { authenticatorCode } from "./authenticator";
import { disposablePostgres } from "./postgres";

const pgBin = process.env.TASK010_PG_BIN;

describe.skipIf(!pgBin)("TASK-013 server authorization against disposable PostgreSQL", () => {
  it("enforces FullAdmin, rejects partial/expired/revoked sessions, and fails closed when DB is unavailable", async () => {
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
      const identity = {
        name: "Synthetic admin",
        email: "admin@example.invalid",
        password: randomBytes(24).toString("hex"),
      };
      await provisionAdministrator(drizzle(operator), config, identity);

      const runtimeDb = drizzle(runtime);

      // 1. Anonymous request is denied (AZT-01 / FR-093)
      const anonResult = await requireFullAdmin(new Headers(), runtimeDb, config);
      expect(anonResult).toEqual({ ok: false, code: "UNAUTHENTICATED", status: 401 });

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

      // 6. Revoked session is rejected (AZT-06 / ST-19)
      await runtimeDb.delete(session).where(eq(session.id, fullResult.actor.sessionId));
      const revokedCheck = await requireFullAdmin(new Headers({ cookie: fullCookie }), runtimeDb, config);
      expect(revokedCheck).toEqual({ ok: false, code: "UNAUTHENTICATED", status: 401 });

      // 7. DB unavailable fails closed
      await runtime.end();
      const unavailableCheck = await requireFullAdmin(new Headers({ cookie: fullCookie }), runtimeDb, config);
      expect(unavailableCheck).toEqual({ ok: false, code: "AUTH_UNAVAILABLE", status: 503 });
    } finally {
      await Promise.allSettled(clients.map((c) => c.end()));
      await cluster.close();
    }
  }, 60000);
});
