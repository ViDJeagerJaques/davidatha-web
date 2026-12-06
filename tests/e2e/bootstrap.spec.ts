import { expect, test } from "@playwright/test";

test("renders the development bootstrap", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Personal Digital Ecosystem" })).toBeVisible();
  await expect(page.getByText("Aplikasi ini sedang dalam pengembangan.")).toBeVisible();
});
