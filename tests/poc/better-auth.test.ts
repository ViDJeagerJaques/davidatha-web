import { createHmac, randomBytes } from "node:crypto";
import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { twoFactor } from "better-auth/plugins";
import { generateDrizzleJson, generateMigration } from "drizzle-kit/api";
import { drizzle } from "drizzle-orm/node-postgres";
import type { Client } from "pg";
import { expect, it } from "vitest";
import { authSchema } from "./auth-schema";
import { disposablePostgres } from "./postgres";

const origin = "http://127.0.0.1:34990";
const email = "admin@example.invalid";
const randomSecret = () => randomBytes(32).toString("hex");

function authenticatorCode(secret: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = [...secret.replace(/=+$/, "")].map((character) => {
    const value = alphabet.indexOf(character);
    if (value < 0) throw new Error("Invalid Base32 in fixture enrollment");
    return value.toString(2).padStart(5, "0");
  }).join("");
  const bytes = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac("sha1", bytes).update(counter).digest();
  const offset = digest.at(-1)! & 0x0f;
  return ((digest.readUInt32BE(offset) & 0x7fffffff) % 1000000).toString().padStart(6, "0");
}

function auth(client: Client, secret: string, { provisioning = false, cache = false, throttle = false } = {}) {
  return betterAuth({
    database: drizzleAdapter(drizzle(client, { schema: authSchema }), { provider: "pg", schema: authSchema, transaction: true }),
    secret, baseURL: origin,
    emailAndPassword: { enabled: true, disableSignUp: !provisioning },
    session: { expiresIn: 600, freshAge: 120, disableSessionRefresh: true, cookieCache: { enabled: cache, maxAge: 60 } },
    plugins: [twoFactor({ backupCodeOptions: { storeBackupCodes: "encrypted" } })],
    logger: { disabled: true },
    rateLimit: { enabled: throttle, storage: throttle ? "database" : "memory" },
  });
}

type Auth = ReturnType<typeof auth>;

class Browser {
  private cookies = new Map<string, string>();

  clone() {
    const browser = new Browser();
    browser.cookies = new Map(this.cookies);
    return browser;
  }

  async request(provider: Auth, path: string, body?: Record<string, unknown>, ip?: string) {
    const headers = new Headers({ origin, cookie: [...this.cookies].map(([key, value]) => `${key}=${value}`).join("; ") });
    if (ip) headers.set("x-forwarded-for", ip);
    if (body) headers.set("content-type", "application/json");
    const response = await provider.handler(new Request(`${origin}/api/auth/${path}`, {
      method: body ? "POST" : "GET", headers, body: body ? JSON.stringify(body) : undefined,
    }));
    for (const header of response.headers.getSetCookie()) {
      const pair = header.split(";", 1)[0];
      const equals = pair.indexOf("=");
      const key = pair.slice(0, equals);
      if (/max-age=0(?:;|$)/i.test(header)) this.cookies.delete(key);
      else this.cookies.set(key, pair.slice(equals + 1));
    }
    return response;
  }

  async session(provider: Auth) {
    const response = await this.request(provider, "get-session");
    expect(response.status).toBe(200);
    return await response.json() as { user: { id: string; twoFactorEnabled?: boolean }; session: { id: string; token: string } } | null;
  }
}

it("verifies TASK-010 with isolated PostgreSQL roles and real Better Auth handlers", async () => {
  const bin = process.env.TASK010_PG_BIN;
  if (!bin) throw new Error("TASK010_PG_BIN must point to the PostgreSQL bin directory");
  const cluster = await disposablePostgres(bin);
  const clients: Client[] = [];
  try {
    const migration = await generateMigration(generateDrizzleJson({}), generateDrizzleJson(authSchema));
    const dev = await cluster.provision("dev");
    const test = await cluster.provision("test");
    for (const env of [dev, test]) {
      clients.push(env.owner);
      await env.owner.connect();
      for (const ddl of migration) await env.owner.query(ddl);
      await env.owner.query(`GRANT USAGE ON SCHEMA public TO ${env.runtime};
        GRANT SELECT ON "user", account TO ${env.runtime};
        GRANT UPDATE (updated_at) ON "user" TO ${env.runtime};
        GRANT SELECT, INSERT, UPDATE, DELETE ON session, verification TO ${env.runtime};
        GRANT SELECT, UPDATE ON two_factor TO ${env.runtime};
        GRANT SELECT, INSERT, UPDATE, DELETE ON rate_limit TO ${env.runtime}`);
    }
    const runtime = dev.login();
    const testRuntime = test.login();
    const cross = dev.login(test.database);
    clients.push(runtime, testRuntime, cross);
    await runtime.connect();
    await testRuntime.connect();
    await expect(cross.connect()).rejects.toMatchObject({ code: "42501" });
    await expect(runtime.query("CREATE TABLE auth_ddl_probe (id int)")).rejects.toMatchObject({ code: "42501" });
    await expect(runtime.query("CREATE TEMP TABLE auth_temp_probe (id int)")).rejects.toMatchObject({ code: "42501" });
    await expect(runtime.query('DELETE FROM "user"')).rejects.toMatchObject({ code: "42501" });

    const secret = randomSecret();
    const password = randomSecret();
    const bootstrap = auth(dev.owner, secret, { provisioning: true });
    const provider = auth(runtime, secret);
    const other = auth(testRuntime, randomSecret());
    const setup = new Browser();
    const registration = { name: "Synthetic admin", email, password };
    const signupDenial = async (instance: Auth) => {
      const response = await new Browser().request(instance, "sign-up/email", registration);
      const { code } = await response.json() as { code?: string };
      return { status: response.status, code };
    };
    expect(await signupDenial(provider), "public signup denied by Better Auth policy").toEqual({
      status: 400, code: "EMAIL_PASSWORD_SIGN_UP_DISABLED",
    });
    // Change only disableSignUp. The isolated control uses the same runtime role and grants.
    const privileges = await runtime.query<{ canInsertUser: boolean }>(
      `SELECT has_table_privilege(current_user, 'public."user"', 'INSERT') AS "canInsertUser"`,
    );
    expect(privileges.rows[0]?.canInsertUser).toBe(false);
    const signupEnabled = auth(runtime, secret, { provisioning: true });
    expect(await signupDenial(signupEnabled), "signup enabled but the runtime cannot insert a user").toEqual({
      status: 422, code: "FAILED_TO_CREATE_USER",
    });
    expect((await setup.request(bootstrap, "sign-up/email", registration)).ok, "operator fixture provisioning").toBe(true);
    const initial = await setup.session(bootstrap);
    expect(Boolean(initial && !initial.user.twoFactorEnabled), "unenrolled session excluded from protected access").toBe(true);
    const id = initial!.user.id;
    const enrollment = await setup.request(bootstrap, "two-factor/enable", { password });
    expect(enrollment.ok, "TOTP enrollment").toBe(true);
    const enrolled = await enrollment.json() as { totpURI: string; backupCodes: string[] };
    const totpSecret = new URL(enrolled.totpURI).searchParams.get("secret")!;
    const totp = () => authenticatorCode(totpSecret);
    expect((await setup.request(bootstrap, "two-factor/verify-totp", { code: await totp() })).ok, "confirm enrollment").toBe(true);
    await setup.request(bootstrap, "sign-out", {});
    const stored = await dev.owner.query<{ protected: boolean }>(`SELECT secret <> $1 AND backup_codes NOT LIKE '%' || $2 || '%' AND backup_codes <> $3 AS protected FROM two_factor`, [totpSecret, enrolled.backupCodes[0], JSON.stringify(enrolled.backupCodes)]);
    expect(stored.rows[0]?.protected, "TOTP and recovery data not stored as plaintext").toBe(true);
    expect((await dev.owner.query<{ protected: boolean }>("SELECT password IS NOT NULL AND password <> $1 AS protected FROM account", [password])).rows[0]?.protected).toBe(true);

    const challenge = async () => {
      const browser = new Browser();
      const result = await browser.request(provider, "sign-in/email", { email, password });
      expect(result.ok, "password challenge").toBe(true);
      expect((await result.json() as { twoFactorRedirect?: boolean }).twoFactorRedirect).toBe(true);
      expect(Boolean(await browser.session(provider)), "partial challenge cannot access a session").toBe(false);
      return browser;
    };
    const protectedAccess = async (browser: Browser, instance = provider) => {
      const session = await browser.session(instance);
      return session?.user.id === id && session.user.twoFactorEnabled === true;
    };
    expect(await protectedAccess(new Browser())).toBe(false);
    const login = await challenge();
    expect(await protectedAccess(login)).toBe(false);
    const validTotp = await totp();
    const invalidTotp = `${(Number(validTotp[0]) + 1) % 10}${validTotp.slice(1)}`;
    expect((await login.request(provider, "two-factor/verify-totp", { code: invalidTotp })).ok, "invalid TOTP").toBe(false);
    expect(await protectedAccess(login)).toBe(false);
    expect((await login.request(provider, "two-factor/verify-totp", { code: await totp() })).ok).toBe(true);
    expect(await protectedAccess(login), "TOTP completed").toBe(true);
    expect(await protectedAccess(login.clone(), other), "cookie from other environment").toBe(false);

    const recovery = await challenge();
    expect((await recovery.request(provider, "two-factor/verify-backup-code", { code: randomSecret() })).ok, "invalid recovery code").toBe(false);
    expect((await recovery.request(provider, "two-factor/verify-backup-code", { code: enrolled.backupCodes[0] })).ok, "valid recovery code").toBe(true);
    expect(await protectedAccess(recovery)).toBe(true);
    const replay = await challenge();
    expect((await replay.request(provider, "two-factor/verify-backup-code", { code: enrolled.backupCodes[0] })).ok, "recovery code replay").toBe(false);
    expect(await protectedAccess(replay)).toBe(false);

    const session = (await login.session(provider))!.session;
    expect((await login.request(provider, "list-sessions")).status, "fresh session accepted by provider").toBe(200);
    await dev.owner.query("UPDATE session SET created_at = now() - interval '121 seconds' WHERE id = $1", [session.id]);
    expect(await protectedAccess(login), "stale but not expired fixture session").toBe(true);
    expect((await login.request(provider, "list-sessions")).status, "provider freshness gate denies stale session").toBe(403);
    const cached = auth(runtime, secret, { cache: true });
    const cachedBrowser = login.clone();
    expect(await protectedAccess(cachedBrowser, cached)).toBe(true);
    expect((await recovery.request(provider, "revoke-session", { token: session.token })).ok).toBe(true);
    expect(await protectedAccess(login), "revoked session").toBe(false);
    expect(await protectedAccess(cachedBrowser, cached), "demonstrates why cached authorization is unsafe").toBe(true);
    expect(await protectedAccess(cachedBrowser, provider), "the protected configuration ignores stale cache").toBe(false);

    const oldCookie = recovery.clone();
    expect((await recovery.request(provider, "sign-out", {})).ok).toBe(true);
    expect(await protectedAccess(oldCookie), "explicit logout invalidates the old session").toBe(false);
    const expiring = await challenge();
    expect((await expiring.request(provider, "two-factor/verify-totp", { code: await totp() })).ok).toBe(true);
    const expiringId = (await expiring.session(provider))!.session.id;
    await dev.owner.query("UPDATE session SET expires_at = now() - interval '1 second' WHERE id = $1", [expiringId]);
    expect(await protectedAccess(expiring), "expired session").toBe(false);

    const secondConnection = dev.login();
    clients.push(secondConnection);
    await secondConnection.connect();
    const secondProvider = auth(secondConnection, secret);
    const contenders = [await challenge(), await challenge()];
    const concurrent = await Promise.all(contenders.map((browser, index) => browser.request(
      index === 0 ? provider : secondProvider, "two-factor/verify-backup-code", { code: enrolled.backupCodes[1] },
    )));
    expect(concurrent.filter((result) => result.ok).length, "a shared recovery code is consumed once under concurrency").toBe(1);
    expect((await Promise.all(contenders.map((browser) => protectedAccess(browser)))).filter(Boolean).length).toBe(1);

    // The operator can invalidate current sessions without provisioning a second admin.
    await dev.owner.query("DELETE FROM session WHERE user_id = $1", [id]);
    for (const contender of contenders) expect(await protectedAccess(contender)).toBe(false);
    const afterOperatorRevocation = await challenge();
    expect(await protectedAccess(afterOperatorRevocation)).toBe(false);

    const limiterA = auth(runtime, secret, { throttle: true });
    const limiterB = auth(secondConnection, secret, { throttle: true });
    const badLogin = { email, password: randomSecret() };
    const clientIp = "192.0.2.20";
    for (const instance of [limiterA, limiterB, limiterA]) {
      const result = await new Browser().request(instance, "sign-in/email", badLogin, clientIp);
      expect(result.status, "invalid login consumes the shared counter").toBe(401);
    }
    const validLogin = { email, password };
    expect((await new Browser().request(limiterB, "sign-in/email", validLogin, clientIp)).status, "shared counter across adapter instances").toBe(429);
    for (const path of ["two-factor/verify-totp", "two-factor/verify-backup-code"]) {
      const body = { code: invalidTotp };
      for (const instance of [limiterA, limiterB, limiterA]) {
        const result = await new Browser().request(instance, path, body, clientIp);
        expect(result.status, "anonymous factor verification fails before threshold").toBe(401);
      }
      expect((await new Browser().request(limiterB, path, body, clientIp)).status, "factor endpoint has shared throttle").toBe(429);
    }
    await dev.owner.query(`REVOKE SELECT, INSERT, UPDATE, DELETE ON rate_limit FROM ${dev.runtime}`);
    const unavailable = new Browser();
    const unavailableResult = await unavailable.request(limiterB, "sign-in/email", validLogin, "192.0.2.21").catch(() => null);
    expect(unavailableResult?.status ?? 500, "sensitive login blocked when limiter storage fails").toBeGreaterThanOrEqual(500);
    expect(await protectedAccess(unavailable), "no session emitted on limiter failure").toBe(false);
  } finally {
    await Promise.allSettled(clients.map((client) => client.end()));
    await cluster.close();
  }
}, 120000);
