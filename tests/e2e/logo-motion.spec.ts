import { expect, test } from "@playwright/test";

const STORAGE_KEY = "pde.preferences.logoMotion.v1";

test.describe("TASK-061 logo motion, stop control, and 390px mobile viewport check", () => {
  test("verifies CSS 10s rotation contract, Stop control persistence, focus pause, hidden tab pause, and Home navigation", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/profile");

    const logoLink = page.getByRole("link", { name: "Beranda davidatha.my.id" });
    const visual = logoLink.locator("[data-logo-motion]");
    await expect(visual).toHaveAttribute("data-logo-motion", "active");

    // Verify CSS animation timing contract (10s cycle, 10s delay, infinite)
    const anim = await visual.evaluate((el) => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        name: style.animationName,
        duration: style.animationDuration,
        delay: style.animationDelay,
        iterationCount: style.animationIterationCount,
        width: rect.width,
        height: rect.height,
      };
    });
    expect(anim.name).toContain("pde-logo-spin");
    expect(anim.duration).toBe("10s");
    expect(anim.delay).toBe("10s");
    expect(anim.iterationCount).toBe("infinite");
    expect(anim.width).toBe(28);
    expect(anim.height).toBe(28);

    // Focus pause -> blur resume
    await logoLink.focus();
    await expect(visual).toHaveAttribute("data-logo-motion", "paused");
    await logoLink.evaluate((el) => (el as HTMLElement).blur());
    await expect(visual).toHaveAttribute("data-logo-motion", "active");

    // Hidden tab pause -> visible resume
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(visual).toHaveAttribute("data-logo-motion", "paused");

    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(visual).toHaveAttribute("data-logo-motion", "active");

    // Stop control ("Animasi logo" -> "Nonaktif") stops rotation, neutralizes transform, saves locally
    const motionGroup = page.getByRole("group", { name: "Animasi logo" });
    const activeRadio = motionGroup.getByRole("radio", { name: "Aktif", exact: true });
    const inactiveRadio = motionGroup.getByRole("radio", { name: "Nonaktif", exact: true });
    await expect(activeRadio).toBeChecked();

    await motionGroup.locator("label", { hasText: /^Nonaktif$/ }).click();
    await expect(inactiveRadio).toBeChecked();
    await expect(visual).toHaveAttribute("data-logo-motion", "paused");

    const stoppedStyle = await visual.evaluate((el) => ({
      name: getComputedStyle(el).animationName,
      stored: window.localStorage.getItem("pde.preferences.logoMotion.v1"),
      rect: el.getBoundingClientRect().toJSON(),
    }));
    expect(stoppedStyle.name).toBe("none");
    expect(stoppedStyle.stored).toBe("inactive");
    expect(stoppedStyle.rect.width).toBe(28);
    expect(stoppedStyle.rect.height).toBe(28);

    // Persists across reload
    await page.reload();
    await expect(motionGroup.getByRole("radio", { name: "Nonaktif", exact: true })).toBeChecked();
    await expect(visual).toHaveAttribute("data-logo-motion", "paused");

    // Re-enable and verify logo link still navigates to Home
    await motionGroup.locator("label", { hasText: /^Aktif$/ }).click();
    await expect(activeRadio).toBeChecked();
    await logoLink.click();
    await expect(page).toHaveURL(/\/$/);
    expect(await page.evaluate((k) => window.localStorage.getItem(k), STORAGE_KEY)).toBe("active");
  });

  test("respects prefers-reduced-motion: reduce and keeps admin login static", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/profile");

    const visual = page.getByRole("link", { name: "Beranda davidatha.my.id" }).locator("[data-logo-motion]");
    await expect(visual).toHaveAttribute("data-logo-motion", "static");
    const animName = await visual.evaluate((el) => getComputedStyle(el).animationName);
    expect(animName).toBe("none");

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
