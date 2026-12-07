import { randomBytes } from "node:crypto";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Client } from "pg";
import { expect, it } from "vitest";
import { authEnvironment, type AuthConfig } from "../../src/lib/server/auth-policy";
import { authRequest } from "../../src/lib/server/auth-http";
import { provisionAdministrator, runtimeAuth } from "../../src/lib/server/auth-provider";
import { recoverAdministrator } from "../../src/lib/server/auth-recovery";
import { grantAuthFixture } from "./auth-test-grants";
import { authenticatorCode } from "./authenticator";
import { disposablePostgres } from "./postgres";

const origin = "http://127.0.0.1:34989";
const random = () => randomBytes(32).toString("hex");

class AuthBrowser {
  private jar = new Map<string, string>();
  sawTrustedDevice = false;
  constructor(private db: NodePgDatabase, private config: AuthConfig) {}

  async call(path: string, body?: object, useProviderDirectly = false) {
    const request = new Request(`${origin}/api/auth/${path}`, {
      method: body ? "POST" : "GET", body: body ? JSON.stringify(body) : undefined,
      headers: { origin, "content-type": "application/json", cookie: [...this.jar.values()].join("; ") },
    });
    const response = useProviderDirectly ? await runtimeAuth(this.db, this.config).handler(request) : await authRequest(request, this.db, this.config);
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(";", 1)[0];
      const key = pair.split("=", 1)[0];
      if (key.endsWith(".trust_device")) this.sawTrustedDevice = true;
      if (/max-age=0(?:;|$)/i.test(cookie)) this.jar.delete(key);
      else this.jar.set(key, pair);
    }
    return response;
  }

  async state() { return (await (await this.call("get-session")).json()) as { state: string; fresh?: boolean }; }

  copy() {
    const browser = new AuthBrowser(this.db, this.config);
    browser.jar = new Map(this.jar);
    return browser;
  }

  keepOnlyTrustedDevice() {
    this.jar = new Map([...this.jar].filter(([key]) => key.endsWith(".trust_device")));
  }
}

it("TASK-012: proves MFA on the exact session and recovers the singleton administrator", async () => {
  const bin = process.env.TASK010_PG_BIN;
  if (!bin) throw new Error("Set TASK010_PG_BIN to the PostgreSQL bin directory");
  const cluster = await disposablePostgres(bin);
  const clients: Client[] = [];
  try {
    const fixture = await cluster.provision("test");
    const runtime = fixture.login();
    const runtime2 = fixture.login();
    const operator = fixture.operatorLogin();
    clients.push(fixture.owner, runtime, runtime2, operator);
    await fixture.owner.connect();
    await migrate(drizzle(fixture.owner), { migrationsFolder: "./drizzle" });
    await grantAuthFixture(fixture);
    await Promise.all([runtime.connect(), runtime2.connect(), operator.connect()]);
    const config = authEnvironment({ APP_ENV: "test", BETTER_AUTH_URL: origin, BETTER_AUTH_SECRET: random() });
    const identity = { name: "Synthetic operator", email: "admin@example.invalid", password: random() };
    const credentials = { email: identity.email, password: identity.password };
    const db = drizzle(runtime);
    await provisionAdministrator(drizzle(operator), config, identity);

    const unfinished = new AuthBrowser(db, config);
    expect((await unfinished.call("sign-in/email", credentials)).ok).toBe(true);
    await fixture.owner.query("UPDATE session SET created_at = now() - interval '301 seconds'");
    expect((await unfinished.state()).state).toBe("anonymous");
    expect((await unfinished.call("two-factor/enable", { password: identity.password })).status).toBe(401);
    expect((await unfinished.call("sign-out", {})).ok).toBe(true);

    const enroll = async () => {
      const browser = new AuthBrowser(db, config);
      expect((await browser.call("sign-in/email", credentials)).ok).toBe(true);
      expect((await browser.state()).state).toBe("enroll");
      const start = await browser.call("two-factor/enable", { password: identity.password });
      expect(start.ok).toBe(true);
      const result = await start.json() as { totpURI: string; backupCodes: string[] };
      const secret = new URL(result.totpURI).searchParams.get("secret")!;
      expect((await browser.state()).state).toBe("enroll");
      expect((await browser.call("two-factor/verify-backup-code", { code: result.backupCodes[0] })).status).toBe(403);
      const confirmation = await browser.call("two-factor/verify-totp", { code: authenticatorCode(secret), trustDevice: true });
      expect(confirmation.status, "valid enrollment confirms and stamps the rotated session").toBe(200);
      expect(await browser.state()).toEqual({ state: "full", fresh: true });
      expect(browser.sawTrustedDevice).toBe(false);
      return { browser, secret, codes: result.backupCodes };
    };

    const initial = await enroll();
    expect((await initial.browser.call("two-factor/enable", { password: identity.password })).status).toBe(403);
    const challenge = async (connection = db) => {
      const browser = new AuthBrowser(connection, config);
      const response = await browser.call("sign-in/email", { ...credentials, trustDevice: true });
      expect(await response.json()).toEqual({ state: "challenge" });
      expect((await browser.state()).state).toBe("anonymous");
      return browser;
    };
    const ttl = await challenge();
    const challengeAges = await fixture.owner.query<{ maximum: boolean }>("SELECT bool_and(expires_at <= created_at + interval '301 seconds') AS maximum FROM verification");
    expect(challengeAges.rows[0]?.maximum).toBe(true);
    await fixture.owner.query("UPDATE verification SET expires_at = now() - interval '1 second'");
    expect((await ttl.call("two-factor/verify-totp", { code: authenticatorCode(initial.secret) })).status).toBe(401);
    const cancelled = await challenge();
    const copied = cancelled.copy();
    expect((await cancelled.call("sign-out", {})).ok).toBe(true);
    expect((await copied.call("two-factor/verify-totp", { code: authenticatorCode(initial.secret) })).status).toBe(401);
    const challenged = await challenge();
    const valid = authenticatorCode(initial.secret);
    const invalid = `${(Number(valid[0]) + 1) % 10}${valid.slice(1)}`;
    expect((await challenged.call("two-factor/verify-totp", { code: invalid })).ok).toBe(false);
    expect((await challenged.state()).state).toBe("anonymous");
    expect((await challenged.call("two-factor/verify-totp", { code: authenticatorCode(initial.secret), trustDevice: true })).ok).toBe(true);
    expect((await challenged.state()).state).toBe("full");
    expect(challenged.sawTrustedDevice).toBe(false);
    // Obtain a real native trusted-device cookie in the disposable negative control.
    const native = await challenge();
    expect((await native.call("two-factor/verify-totp", { code: authenticatorCode(initial.secret), trustDevice: true }, true)).ok).toBe(true);
    expect(native.sawTrustedDevice).toBe(true);
    expect((await native.state()).state).toBe("partial");
    native.keepOnlyTrustedDevice();
    expect(await (await native.call("sign-in/email", credentials)).json()).toEqual({ state: "challenge" });
    await fixture.owner.query("UPDATE session SET second_factor_at = now() - interval '601 seconds'");
    expect(await challenged.state()).toEqual({ state: "full", fresh: false });

    const first = await challenge();
    const second = await challenge(drizzle(runtime2));
    expect((await first.call("two-factor/verify-backup-code", { code: random() })).ok).toBe(false);
    const outcomes = await Promise.all([first, second].map(async (browser) => (await browser.call("two-factor/verify-backup-code", { code: initial.codes[0] })).ok));
    expect(outcomes.filter(Boolean)).toHaveLength(1);
    const replay = await challenge();
    expect((await replay.call("two-factor/verify-backup-code", { code: initial.codes[0] })).ok).toBe(false);

    const pending = await challenge();
    await expect(recoverAdministrator(db)).rejects.toThrow();
    expect((await challenged.state()).state).toBe("full");
    await recoverAdministrator(drizzle(operator));
    for (const browser of [initial.browser, challenged, first, second]) expect((await browser.state()).state).toBe("anonymous");
    expect((await pending.call("two-factor/verify-totp", { code: authenticatorCode(initial.secret) })).ok).toBe(false);
    expect((await fixture.owner.query("SELECT id FROM auth_recovery_event WHERE operator_role = $1", [fixture.operator])).rowCount).toBe(1);
    const again = await enroll();
    expect(again.secret === initial.secret).toBe(false);
    expect((await again.browser.call("sign-out", {})).ok).toBe(true);
    expect((await again.browser.state()).state).toBe("anonymous");
  } finally {
    await Promise.allSettled(clients.map((client) => client.end()));
    await cluster.close();
  }
}, 120000);
