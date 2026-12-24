import { expect, test } from "@playwright/test";

test.describe("TASK-024 responsive public navigation shell", () => {
  test("renders the seven SITEMAP groups, active markers, and no fake links for P1/P2 on desktop", async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/profile");

    const desktopNav = page.getByRole("navigation", { name: "Navigasi utama" });
    await expect(desktopNav).toBeVisible();

    for (const group of ["Home", "Profile", "Portfolio", "Campus", "Personal", "Website", "Guestbook"]) {
      await expect(desktopNav.getByText(group, { exact: true })).toBeVisible();
    }

    // Old WorkspaceShell sidebar should not exist on public pages
    await expect(page.locator("aside")).toHaveCount(0);

    const profileTrigger = desktopNav.getByRole("button", { name: /^Profile/ });
    await expect(profileTrigger).toHaveAttribute("data-active", "true");
    await profileTrigger.click();
    await expect(desktopNav.getByRole("link", { name: "About Me", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    // Campus (P1) has no active link or button and omits Academic Transcript
    await expect(desktopNav.getByRole("link", { name: "Campus", exact: true })).toHaveCount(0);
    await expect(desktopNav.getByRole("button", { name: /^Campus/ })).toHaveCount(0);
    await expect(desktopNav.getByText(/Academic Transcript/i)).toHaveCount(0);

    // Navigate to Projects via Portfolio dropdown and verify active state updates cleanly
    await desktopNav.getByRole("button", { name: /^Portfolio/ }).click();
    await desktopNav.getByRole("link", { name: "Projects", exact: true }).click();
    await expect(page).toHaveURL(/\/portfolio\/projects$/, { timeout: 30_000 });
    await expect(page.getByRole("heading", { level: 1, name: "Proyek", exact: true })).toBeVisible({ timeout: 15_000 });

    await desktopNav.getByRole("button", { name: /^Portfolio/ }).click();
    await expect(desktopNav.getByRole("link", { name: "Projects", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
  });

  test("supports mobile menu toggle, Escape key close with focus return, and 320px responsiveness", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/profile");

    const menuButton = page.getByRole("button", { name: "Buka menu", exact: true });
    await expect(menuButton).toBeVisible();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await menuButton.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#prototype-menu-trigger")).toHaveAttribute("aria-expanded", "true");

    const mobileNav = page.getByRole("navigation", { name: "Navigasi utama mobile" });
    await expect(mobileNav).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await expect(mobileNav).toHaveCount(0);
    await expect(menuButton).toBeFocused();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
  });

  test("keyboard Tab reaches skip link and home monogram link cleanly", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/profile");

    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Lewati ke konten utama" })).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Beranda davidatha.my.id" })).toBeFocused();
  });
});
