import { randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Client } from "pg";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { authRequest } from "../../src/lib/server/auth-http";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { grantAuthFixture } from "../poc/auth-test-grants";
import { authenticatorCode } from "../poc/authenticator";
import { disposablePostgres } from "../poc/postgres";

test("login UI enrolls, verifies and logs out with real disposable auth", async ({ page, baseURL }, testInfo) => {
  const bin = process.env.TASK010_PG_BIN;
  test.skip(!bin, "Set TASK010_PG_BIN to run the isolated authentication browser test");
  test.setTimeout(120000);
  const cluster = await disposablePostgres(bin!);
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
    const origin = new URL(baseURL!).origin;
    const config = authEnvironment({ APP_ENV: "test", BETTER_AUTH_URL: origin, BETTER_AUTH_SECRET: randomBytes(32).toString("hex") });
    const identity = { name: "Synthetic admin", email: "admin@example.invalid", password: randomBytes(32).toString("hex") };
    await provisionAdministrator(drizzle(operator), config, identity);

    // Keep the app's hard-coded local database safeguards intact. Route browser requests
    // through the same HTTP handler in-process, with a disposable runtime connection.
    await page.route("**/api/auth/**", async (route) => {
      const incoming = route.request();
      const headers = await incoming.allHeaders();
      const response = await authRequest(new Request(incoming.url(), {
        method: incoming.method(), headers, body: incoming.postData() ?? undefined,
      }), drizzle(runtime), config);
      for (const cookie of response.headers.getSetCookie()) {
        const pair = cookie.split(";", 1)[0];
        const index = pair.indexOf("=");
        const name = pair.slice(0, index);
        if (/max-age=0(?:;|$)/i.test(cookie)) await page.context().clearCookies({ name });
        else await page.context().addCookies([{ name, value: pair.slice(index + 1), url: origin, httpOnly: true, sameSite: "Lax" }]);
      }
      await route.fulfill({ status: response.status, contentType: "application/json", body: await response.text() });
    });

    await page.goto("/admin/login");
    await expect(page.getByRole("heading", { name: "Masuk administrator" })).toBeVisible();
    if (process.env.TASK010_LOGIN_SCREENSHOT === "1") await page.screenshot({ path: testInfo.outputPath("login.png"), caret: "initial" });
    await page.getByLabel("Email").fill(identity.email);
    await page.getByLabel("Kata sandi", { exact: true }).fill("invalid fixture password");
    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Permintaan tidak berhasil");
    await page.getByLabel("Email").fill(identity.email);
    await page.getByLabel("Kata sandi", { exact: true }).fill(identity.password);
    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await expect(page.getByRole("button", { name: "Siapkan autentikator" })).toBeVisible();
    await page.getByLabel("Kata sandi", { exact: true }).fill(identity.password);
    await page.getByRole("button", { name: "Siapkan autentikator" }).click();
    await expect(page.getByRole("img", { name: "Kode QR untuk aplikasi autentikator" })).toBeVisible();
    const key = await page.getByLabel("Kunci enrollment manual").textContent();
    if (!key) throw new Error("Enrollment key missing from the UI");
    await page.getByLabel("Kode autentikator").fill(authenticatorCode(key));
    await page.getByRole("button", { name: "Verifikasi", exact: true }).click();
    await expect(page.getByText("Autentikasi administrator berhasil.")).toBeVisible();
    await expect(page.getByRole("region", { name: "Kode pemulihan" })).toBeVisible();
    await page.getByRole("button", { name: "Sembunyikan kode" }).click();
    await expect(page.getByRole("region", { name: "Kode pemulihan" })).toHaveCount(0);
    await page.getByRole("button", { name: "Keluar", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Anda sudah keluar");
  } finally {
    await Promise.allSettled(clients.map((client) => client.end()));
    await cluster.close();
  }
});
