import { expect, test } from "@playwright/test";

test("TASK-025 admin dashboard and API enforce FullAdmin and reject unauthorized mutations", async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);

  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);

  const dashRes = await request.get("/api/admin/dashboard");
  expect([401, 503]).toContain(dashRes.status());
  expect(dashRes.headers()["cache-control"]).toContain("no-store");

  const settingsMutation = await request.post("/api/admin/settings", {
    data: { action: "update-feature-flags", flags: { public_projects: false } },
  });
  expect([401, 403, 503]).toContain(settingsMutation.status());
  expect(settingsMutation.headers()["cache-control"]).toContain("no-store");
});
