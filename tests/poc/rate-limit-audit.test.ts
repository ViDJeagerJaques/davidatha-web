import { randomBytes } from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Client } from "pg";
import { describe, expect, it } from "vitest";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { authRequest } from "../../src/lib/server/auth-http";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { consumeRateLimit, RATE_LIMIT_POLICIES } from "../../src/lib/server/rate-limit";
import { grantAuthFixture } from "./auth-test-grants";
import { disposablePostgres } from "./postgres";

const pgBin = process.env.TASK010_PG_BIN;

describe.skipIf(!pgBin)("TASK-014 distributed rate limiter & immutable audit logs on disposable PostgreSQL", () => {
  it("enforces cross-instance atomic rate limiting, resists spoofed headers, resets after window, fails closed, and protects audit_logs", async () => {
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

      const dbA = drizzle(runtimeA);
      const dbB = drizzle(runtimeB);

      // 1. Cross-instance + concurrent rate limiting (QA-012)
      const bucket = "concurrent-bucket";
      const now = 1_700_000_000_000;
      const results = await Promise.all(
        Array.from({ length: 8 }, (_, idx) =>
          consumeRateLimit(idx % 2 === 0 ? dbA : dbB, "verify_totp", bucket, now),
        ),
      );
      const allowedCount = results.filter((r) => r.allowed).length;
      const throttledCount = results.filter((r) => !r.allowed && r.status === 429).length;
      expect(allowedCount).toBe(RATE_LIMIT_POLICIES.verify_totp.maxAttempts);
      expect(throttledCount).toBe(3);

      // 2. Window expiration resets bucket automatically (no permanent account lockout)
      const afterWindow = now + RATE_LIMIT_POLICIES.verify_totp.windowSeconds * 1000 + 1;
      const resetDecision = await consumeRateLimit(dbA, "verify_totp", bucket, afterWindow);
      expect(resetDecision.allowed).toBe(true);

      // 3. Spoofed X-Forwarded-For cannot bypass sign-in throttling across instances (ST-01, SEC-06)
      for (let i = 0; i < 5; i++) {
        const res = await authRequest(
          new Request(`${origin}/api/auth/sign-in/email`, {
            method: "POST",
            headers: {
              origin,
              "content-type": "application/json",
              "x-forwarded-for": `203.0.113.${i + 1}`,
            },
            body: JSON.stringify({ email: identity.email, password: "wrong-password-123" }),
          }),
          i % 2 === 0 ? dbA : dbB,
          config,
        );
        expect(res.status).toBe(401);
      }

      const throttledLogin = await authRequest(
        new Request(`${origin}/api/auth/sign-in/email`, {
          method: "POST",
          headers: {
            origin,
            "content-type": "application/json",
            "x-forwarded-for": "198.51.100.250",
          },
          body: JSON.stringify({ email: identity.email, password: identity.password }),
        }),
        dbB,
        config,
      );
      expect(throttledLogin.status).toBe(429);
      expect(throttledLogin.headers.get("Retry-After")).toBeTruthy();

      // 4. Audit log recorded sanitized events without secrets and runtime cannot UPDATE/DELETE audit_logs (SEC-02, ST-11)
      const auditRows = await runtimeA.query<{ action: string; outcome: string; metadata: Record<string, unknown> }>(
        "SELECT action, outcome, metadata FROM audit_logs ORDER BY created_at ASC",
      );
      expect(auditRows.rowCount).toBeGreaterThanOrEqual(6);
      const serialized = JSON.stringify(auditRows.rows);
      expect(serialized).not.toContain(identity.password);
      expect(serialized).not.toContain("wrong-password-123");

      await expect(runtimeA.query("UPDATE audit_logs SET outcome = 'success'")).rejects.toMatchObject({ code: "42501" });
      await expect(runtimeA.query("DELETE FROM audit_logs")).rejects.toMatchObject({ code: "42501" });

      // 5. Storage failure causes sensitive auth operation to fail closed with 503
      await fixture.owner.query(`REVOKE SELECT, INSERT, UPDATE, DELETE ON rate_limit FROM ${fixture.runtime}`);
      const failClosed = await authRequest(
        new Request(`${origin}/api/auth/sign-in/email`, {
          method: "POST",
          headers: { origin, "content-type": "application/json" },
          body: JSON.stringify({ email: identity.email, password: identity.password }),
        }),
        dbA,
        config,
      );
      expect(failClosed.status).toBe(503);
    } finally {
      await Promise.allSettled(clients.map((c) => c.end()));
      await cluster.close();
    }
  }, 60000);
});
