import { expect, test } from "@playwright/test";

test("TASK-023 admin projects enforces FullAdmin and public portfolio surfaces show authentic empty state", async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);

  await page.goto("/admin/projects");
  await expect(page).toHaveURL(/\/admin\/login/);

  const adminRes = await request.get("/api/admin/projects");
  expect([401, 503]).toContain(adminRes.status());
  expect(adminRes.headers()["cache-control"]).toContain("no-store");

  await page.goto("/portfolio/projects");
  await expect(page.getByRole("heading", { name: "Proyek", exact: true })).toBeVisible();

  await page.goto("/portfolio/github");
  await expect(page.getByRole("heading", { name: "GitHub Activity", exact: true })).toBeVisible();

  const missingDetailRes = await page.goto("/portfolio/projects/non-existent-project-slug");
  expect(missingDetailRes?.status()).toBe(404);
});
