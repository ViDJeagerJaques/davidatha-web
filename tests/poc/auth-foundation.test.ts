import { randomBytes } from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Client } from "pg";
import { expect, it } from "vitest";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { provisionAdministrator, runtimeAuth } from "../../src/lib/server/auth-provider";
import { authRequest } from "../../src/lib/server/auth-http";
import { disposablePostgres } from "./postgres";

const fixtureSecret = () => randomBytes(32).toString("hex");
const origin = "http://127.0.0.1:34989";

it("TASK-011: applies migrations and isolates operator, runtime and session state", async () => {
  const bin = process.env.TASK010_PG_BIN;
  if (!bin) throw new Error("Set TASK010_PG_BIN to the PostgreSQL bin directory");
  const cluster = await disposablePostgres(bin);
  const clients: Client[] = [];
  try {
    const dev = await cluster.provision("dev");
    const test = await cluster.provision("test");
    const runtime = dev.login();
    const testRuntime = test.login();
    const operator = dev.operatorLogin();
    const secondOperator = dev.operatorLogin();
    const cross = dev.login(test.database);
    clients.push(dev.owner, test.owner, runtime, testRuntime, operator, secondOperator, cross);
    for (const item of [dev, test]) {
      await item.owner.connect();
      await migrate(drizzle(item.owner), { migrationsFolder: "./drizzle" });
      await migrate(drizzle(item.owner), { migrationsFolder: "./drizzle" });
      await item.owner.query(`GRANT USAGE ON SCHEMA public TO ${item.operator}, ${item.runtime};
        GRANT SELECT, INSERT ON "user", account TO ${item.operator};
        GRANT SELECT ON "user", account TO ${item.runtime};
        GRANT SELECT, INSERT, DELETE ON session TO ${item.runtime};
        GRANT SELECT, INSERT, UPDATE, DELETE ON verification TO ${item.runtime}`);
    }
    await runtime.connect();
    await testRuntime.connect();
    await operator.connect();
    await secondOperator.connect();
    await expect(cross.connect()).rejects.toMatchObject({ code: "42501" });
    await expect(runtime.query("CREATE TEMP TABLE auth_probe (id int)")).rejects.toMatchObject({ code: "42501" });
    await expect(runtime.query("CREATE TABLE auth_probe (id int)")).rejects.toMatchObject({ code: "42501" });
    await expect(runtime.query('INSERT INTO "user" DEFAULT VALUES')).rejects.toMatchObject({ code: "42501" });
    await expect(operator.query("INSERT INTO session DEFAULT VALUES")).rejects.toMatchObject({ code: "42501" });
    const config = authEnvironment({ APP_ENV: "development", BETTER_AUTH_URL: origin, BETTER_AUTH_SECRET: fixtureSecret() });
    const testConfig = authEnvironment({ APP_ENV: "test", BETTER_AUTH_URL: origin, BETTER_AUTH_SECRET: fixtureSecret() });
    const provider = runtimeAuth(drizzle(runtime), config);
    const other = runtimeAuth(drizzle(testRuntime), testConfig);
    let cookie = "";
    async function request(path: string, body?: object, instance = provider, sentCookie = cookie, requestOrigin = origin) {
      const response = await authRequest(new Request(`${origin}/api/auth/${path}`, {
        method: body ? "POST" : "GET", headers: { origin: requestOrigin, cookie: sentCookie, "content-type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      }), instance, origin);
      const setCookies = response.headers.getSetCookie();
      if (setCookies.length) cookie = setCookies.map((value) => value.split(";", 1)[0]).join("; ");
      return response;
    }
    const identity = { name: "Synthetic operator", email: "admin@example.invalid", password: fixtureSecret() };
    const signup = await request("sign-up/email", identity);
    expect(signup.status).toBe(400);
    expect(await signup.json()).toEqual({ code: "EMAIL_PASSWORD_SIGN_UP_DISABLED" });
    const results = await Promise.allSettled([
      provisionAdministrator(drizzle(operator), config, identity),
      provisionAdministrator(drizzle(secondOperator), config, { ...identity, email: "second@example.invalid" }),
    ]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect((await dev.owner.query('SELECT id FROM "user"')).rowCount).toBe(1);
    expect((await dev.owner.query("SELECT id FROM session")).rowCount).toBe(0);
    const email = (await dev.owner.query<{ email: string }>('SELECT email FROM "user"')).rows[0].email;
    const login = { email, password: identity.password };
    expect((await request("sign-in/email", { ...login, password: fixtureSecret() })).status).toBe(401);
    expect((await request("sign-in/email", login, provider, "", "http://127.0.0.1:34988")).status).toBe(403);
    expect(await (await request("get-session")).json()).toEqual({ state: "anonymous" });
    expect(await (await request("sign-in/email", login)).json()).toEqual({ state: "partial" });
    const old = cookie;
    expect(Boolean(old)).toBe(true);
    expect(await (await request("get-session")).json()).toEqual({ state: "partial" });
    expect(await (await request("get-session", undefined, other, old)).json()).toEqual({ state: "anonymous" });
    const life = await dev.owner.query<{ hours: number }>("SELECT round(extract(epoch FROM expires_at - created_at) / 3600)::int AS hours FROM session");
    expect(life.rows[0]?.hours).toBe(8);
    expect((await request("sign-out", {})).ok).toBe(true);
    expect(await (await request("get-session", undefined, provider, old)).json()).toEqual({ state: "anonymous" });
    await request("sign-in/email", login);
    await dev.owner.query("UPDATE session SET expires_at = now() - interval '1 second'");
    expect(await (await request("get-session")).json()).toEqual({ state: "anonymous" });
  } finally {
    await Promise.allSettled(clients.map((client) => client.end()));
    await cluster.close();
  }
}, 120000);
