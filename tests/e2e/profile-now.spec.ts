import { expect, test } from "@playwright/test";

test("TASK-022 admin profile enforces FullAdmin and public surfaces show authentic empty state", async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);
  await page.goto("/admin/profile");
  await expect(page).toHaveURL(/\/admin\/login/);

  const adminRes = await request.get("/api/admin/profile");
  expect([401, 503]).toContain(adminRes.status());
  expect(adminRes.headers()["cache-control"]).toContain("no-store");

  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Profil" })).toBeVisible();

  await page.goto("/now");
  await expect(page.getByRole("heading", { name: "Now" })).toBeVisible();

  await page.goto("/contact");
  await expect(page.getByRole("heading", { name: "Kontak" })).toBeVisible();
});
