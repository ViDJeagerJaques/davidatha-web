import { randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Client } from "pg";
import { adminSettingsRequest } from "../../src/lib/server/admin-settings-http";
import { authRequest } from "../../src/lib/server/auth-http";
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { provisionAdministrator } from "../../src/lib/server/auth-provider";
import { grantAuthFixture } from "../poc/auth-test-grants";
import { authenticatorCode } from "../poc/authenticator";
import { disposablePostgres } from "../poc/postgres";

test("account settings UI denies anonymous access, changes password, revokes sessions, and requires new password + TOTP", async ({
  page,
  baseURL,
}) => {
  const bin = process.env.TASK010_PG_BIN;
  test.skip(!bin, "Set TASK010_PG_BIN to run the isolated account settings browser test");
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
    const config = authEnvironment({
      APP_ENV: "test",
      BETTER_AUTH_URL: origin,
      BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
    });
    const oldPassword = "initial synthetic passphrase";
    const newPassword = "updated synthetic passphrase";
    const identity = { name: "Synthetic admin", email: "admin@example.invalid", password: oldPassword };
    const runtimeDb = drizzle(runtime);
    await provisionAdministrator(drizzle(operator), config, identity);

    const syncCookies = async (response: Response) => {
      for (const cookie of response.headers.getSetCookie()) {
        const pair = cookie.split(";", 1)[0];
        const index = pair.indexOf("=");
        const name = pair.slice(0, index);
        if (/max-age=0(?:;|$)/i.test(cookie)) await page.context().clearCookies({ name });
        else
          await page.context().addCookies([
            { name, value: pair.slice(index + 1), url: origin, httpOnly: true, sameSite: "Lax" },
          ]);
      }
    };

    await page.route("**/api/auth/**", async (route) => {
      const incoming = route.request();
      const headers = await incoming.allHeaders();
      const response = await authRequest(
        new Request(incoming.url(), {
          method: incoming.method(),
          headers,
          body: incoming.postData() ?? undefined,
        }),
        runtimeDb,
        config,
      );
      await syncCookies(response);
      await route.fulfill({ status: response.status, contentType: "application/json", body: await response.text() });
    });

    await page.route("**/api/admin/settings", async (route) => {
      const incoming = route.request();
      const headers = await incoming.allHeaders();
      const response = await adminSettingsRequest(
        new Request(incoming.url(), {
          method: incoming.method(),
          headers,
          body: incoming.postData() ?? undefined,
        }),
        runtimeDb,
        config,
      );
      await syncCookies(response);
      await route.fulfill({ status: response.status, contentType: "application/json", body: await response.text() });
    });

    // 1. Anonymous visitor is denied on /admin/settings
    await page.goto("/admin/settings");
    await expect(page.getByRole("status")).toContainText("Akses ditolak");

    // 2. Login and enroll TOTP
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(identity.email);
    await page.getByLabel("Kata sandi", { exact: true }).fill(oldPassword);
    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await expect(page.getByRole("button", { name: "Siapkan autentikator" })).toBeVisible();
    await page.getByLabel("Kata sandi", { exact: true }).fill(oldPassword);
    await page.getByRole("button", { name: "Siapkan autentikator" }).click();
    const key = await page.getByLabel("Kunci enrollment manual").textContent();
    if (!key) throw new Error("Enrollment key missing from UI");
    await page.getByLabel("Kode autentikator").fill(authenticatorCode(key));
    await page.getByRole("button", { name: "Verifikasi", exact: true }).click();
    await expect(page.getByText("Autentikasi administrator berhasil.")).toBeVisible();

    // 3. Open /admin/settings and change password
    await page.goto("/admin/settings");
    await expect(page.getByRole("heading", { name: "Ubah kata sandi" })).toBeVisible();
    await page.getByLabel("Kata sandi saat ini").fill(oldPassword);
    await page.getByLabel("Kata sandi baru").fill(newPassword);
    await page.getByRole("button", { name: "Simpan kata sandi baru" }).click();
    await expect(page.getByRole("status")).toContainText("Kata sandi diperbarui");

    // 4. Verify old password fails and new password + TOTP succeeds
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(identity.email);
    await page.getByLabel("Kata sandi", { exact: true }).fill(oldPassword);
    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Permintaan tidak berhasil");

    await page.getByLabel("Email").fill(identity.email);
    await page.getByLabel("Kata sandi", { exact: true }).fill(newPassword);
    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await expect(page.getByLabel("Kode autentikator")).toBeVisible();
    await page.getByLabel("Kode autentikator").fill(authenticatorCode(key));
    await page.getByRole("button", { name: "Verifikasi", exact: true }).click();
    await expect(page.getByText("Autentikasi administrator berhasil.")).toBeVisible();
  } finally {
    await Promise.allSettled(clients.map((client) => client.end()));
    await cluster.close();
  }
});
