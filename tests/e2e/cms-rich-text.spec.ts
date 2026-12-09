import { expect, test } from "@playwright/test";

test("TASK-021 admin content routes and preview enforce FullAdmin and no-store", async ({ page, request }) => {
  await page.goto("/admin/content");
  await expect(page).toHaveURL(/\/admin\/login/);

  const listRes = await request.get("/api/admin/content");
  expect([401, 503]).toContain(listRes.status());
  expect(listRes.headers()["cache-control"]).toContain("no-store");

  const previewRes = await request.get("/api/admin/content/11111111-1111-4111-8111-111111111111/preview");
  expect([401, 503]).toContain(previewRes.status());
  expect(previewRes.headers()["cache-control"]).toContain("no-store");
});
