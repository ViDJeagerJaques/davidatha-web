import { expect, test } from "@playwright/test";

test("TASK-021 admin content routes and preview enforce FullAdmin and no-store", async ({ page, request }) => {
  await page.goto("/admin/content");
  await expect(page).toHaveURL(/\/admin\/login/);

  const listRes = await request.get("/api/admin/content");
  expect(listRes.status()).toBe(401);
  expect(listRes.headers()["cache-control"]).toContain("no-store");

  const previewRes = await request.get("/api/admin/content/11111111-1111-4111-8111-111111111111/preview");
  expect(previewRes.status()).toBe(401);
  expect(previewRes.headers()["cache-control"]).toContain("no-store");
});
