import { expect, test } from "@playwright/test";

test("TASK-027 /admin/backup, /api/admin/backup, and /api/admin/settings enforce FullAdmin 401/403", async ({ page, request }) => {
  const apiRes = await request.get("/api/admin/backup");
  expect(apiRes.status()).toBe(401);

  const settingsRes = await request.get("/api/admin/settings");
  expect(settingsRes.status()).toBe(401);

  const postRes = await request.post("/api/admin/backup", {
    data: {
      action: "approve-promotion",
      backupId: "11111111-1111-4111-8111-111111111111",
      ownerApproved: true,
      privacyReconciled: true,
    },
  });
  expect([401, 403]).toContain(postRes.status());

  await page.goto("/admin/backup");
  await expect(page).toHaveURL(/\/admin\/login$/);
});
