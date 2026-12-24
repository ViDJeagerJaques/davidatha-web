import { expect, test } from "@playwright/test";

test.describe("TASK-061 public page reduced motion and 390px mobile viewport check", () => {
  test("keeps admin login static under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/profile");
    await expect(page.getByRole("link", { name: "Beranda davidatha.my.id" })).toBeVisible();
    await expect(page.locator("[data-halftone-layer]")).toHaveAttribute("data-animating", "false");

    await page.goto("/admin/login");
    await expect(page.locator("[data-logo-motion='active']")).toHaveCount(0);
  });

  test("audits all public pages at 390px phone viewport for zero horizontal overflow", async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const routes = [
      { name: "home", path: "/" },
      { name: "profile", path: "/profile" },
      { name: "now", path: "/now" },
      { name: "contact", path: "/contact" },
      { name: "portfolio-projects", path: "/portfolio/projects" },
      { name: "portfolio-github", path: "/portfolio/github" },
    ];

    for (const route of routes) {
      await page.goto(route.path);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        hasOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      }));
      expect(overflow.hasOverflow, `Overflow on ${route.path}: ${JSON.stringify(overflow)}`).toBe(false);
      await page.screenshot({ path: testInfo.outputPath(`mobile-390-${route.name}.png`), fullPage: false });
    }
  });
});
