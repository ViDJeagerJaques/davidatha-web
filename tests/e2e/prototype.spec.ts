import { expect, test, type Page } from "@playwright/test";

const PROTOTYPE = "/prototype";
const GROUPS = ["Home", "Profile", "Portfolio", "Campus", "Personal", "Website", "Guestbook"];
const ACTIVE_GROUPS = ["Home", "Profile", "Portfolio"];
const INACTIVE_GROUPS = ["Campus", "Personal", "Website", "Guestbook"];

const horizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

test.describe("Batch 10 homepage prototype at /prototype", () => {
  test("desktop navigation keeps seven groups, links only active routes, and marks the active item", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    await expect(page.getByRole("heading", { level: 1, name: "David Atha." })).toBeVisible();
    const banner = page.getByRole("banner");
    const nav = banner.getByRole("navigation", { name: "Navigasi utama" });
    for (const group of GROUPS) await expect(nav.getByText(group, { exact: true })).toBeVisible();

    for (const group of ACTIVE_GROUPS) {
      await expect(nav.getByRole("button", { name: new RegExp(`^${group}`) })).toBeVisible();
    }
    for (const group of INACTIVE_GROUPS) {
      await expect(nav.getByRole("link", { name: group, exact: true })).toHaveCount(0);
      await expect(nav.getByRole("button", { name: new RegExp(`^${group}`) })).toHaveCount(0);
      await expect(nav.getByText(group, { exact: true }).locator("..").getByText("Segera")).toBeVisible();
    }
    for (const inactive of ["College", "Courses", "Personal Thoughts", "Changelog", "Feedback"]) {
      await expect(nav.getByRole("link", { name: inactive, exact: true })).toHaveCount(0);
    }

    await expect(page.getByRole("button", { name: /^(Light|Dark|System|Reset tema)$/ })).toHaveCount(0);
    await expect(page.getByText("Animasi logo")).toHaveCount(0);
    await expect(banner.getByRole("button", { name: /^Ganti ke mode/ })).toHaveCount(1);

    await nav.getByRole("button", { name: /^Home/ }).click();
    await expect(nav.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: "Now", exact: true })).toBeVisible();
    expect(await horizontalOverflow(page)).toBe(false);
  });

  test("desktop dropdown works by keyboard: Enter opens, ArrowDown moves focus in, Escape restores the trigger", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Lewati ke konten utama" })).toBeFocused();

    const nav = page.getByRole("navigation", { name: "Navigasi utama" });
    const trigger = nav.getByRole("button", { name: /^Profile/ });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(nav.getByRole("link", { name: "About Me" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Contact", exact: true })).toHaveAttribute("href", "/contact");

    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();

    await page.keyboard.press("ArrowDown");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(nav.getByRole("link", { name: "About Me" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  });

  test("navbar is transparent over the hero and gains a surface after scrolling", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    const banner = page.getByRole("banner");
    await expect(banner).toHaveAttribute("data-scrolled", "false");
    await expect(banner).toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)");

    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(banner).toHaveAttribute("data-scrolled", "true");
    await expect(banner).not.toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)");
  });

  test("single theme icon switches between light and dark", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    const html = page.locator("html");
    await expect(html).not.toHaveAttribute("data-theme", "dark");
    const toDark = page.getByRole("button", { name: "Ganti ke mode gelap" });
    await expect(toDark).toHaveCount(1);

    await toDark.click();
    await expect(html).toHaveAttribute("data-theme", "dark");

    const toLight = page.getByRole("button", { name: "Ganti ke mode terang" });
    await expect(toLight).toHaveCount(1);
    await toLight.click();
    await expect(html).toHaveAttribute("data-theme", "light");
  });

  test("390px full-screen menu manages focus, keeps Tab inside, closes on Escape, and restores focus", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PROTOTYPE);

    const heading = page.getByRole("heading", { level: 1, name: "David Atha." });
    await expect(heading).toBeVisible();
    const menuButton = page.getByRole("button", { name: "Buka menu" });
    await menuButton.click();

    const dialog = page.getByRole("dialog", { name: "Menu navigasi" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Tutup menu" })).toBeFocused();
    await expect(page.locator("main")).toHaveAttribute("inert", "");
    await expect(page.locator("main")).toHaveAttribute("aria-hidden", "true");
    await expect(heading).toHaveCount(0);

    for (let index = 0; index < 12; index += 1) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
    }

    const mobileNav = dialog.getByRole("navigation", { name: "Navigasi utama mobile" });
    await mobileNav.getByRole("button", { name: /^Portfolio/ }).click();
    await expect(mobileNav.getByRole("link", { name: "Projects", exact: true })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "Changelog" })).toHaveCount(0);

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(menuButton).toBeFocused();
    await expect(heading).toBeVisible();
    expect(await horizontalOverflow(page)).toBe(false);
  });

  test("no horizontal overflow from 320px to desktop in both themes", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto(PROTOTYPE);
    const toggle = page.getByRole("button", { name: /^Ganti ke mode/ });

    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      expect(await horizontalOverflow(page), `light ${width}px`).toBe(false);

      await toggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      expect(await horizontalOverflow(page), `dark ${width}px`).toBe(false);

      await toggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    }
  });

  test("reduced motion keeps all content visible and skips pointer effects and smooth scrolling", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    const reveals = page.locator("[data-reveal]");
    expect(await reveals.count()).toBeGreaterThan(0);
    for (const element of await reveals.all()) await expect(element).toHaveCSS("opacity", "1");
    await expect(page.locator("[data-line-reveal]").first()).toHaveCSS("transform", "none");

    await page.mouse.move(700, 500);
    await expect(page.locator("[data-cursor-ring]")).toHaveCount(0);
    await expect(page.locator("[data-hero-line]")).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveClass(/lenis/);

    await page.evaluate(() => window.scrollTo(0, 1200));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(1200);
  });

  test("default motion path enables smooth scrolling and reveals sections as they enter the viewport", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    await expect(page.locator("html")).toHaveClass(/lenis/);
    await expect(page.locator("[data-cursor-ring]")).toHaveCount(1);

    const ringCenter = async () => {
      const center = await page.evaluate(() => {
        const rect = document.querySelector("[data-cursor-ring] > span > span")?.getBoundingClientRect();
        return rect ? { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, width: rect.width } : null;
      });
      if (!center) throw new Error("cursor ring is not rendered");
      return center;
    };
    const distanceTo = async (x: number, y: number) => {
      const center = await ringCenter();
      return Math.hypot(center.x - x, center.y - y);
    };

    await page.mouse.move(700, 500, { steps: 6 });
    await expect(page.locator("[data-cursor-ring]")).toHaveAttribute("data-visible", "true");
    await expect(page.locator("[data-hero-line]")).toHaveAttribute("data-visible", "true");
    await expect.poll(() => distanceTo(700, 500)).toBeLessThan(3);

    const action = page.getByRole("link", { name: "Tentang David" });
    const actionBox = await action.boundingBox();
    if (!actionBox) throw new Error("hero action is not rendered");
    await action.hover();
    await expect(page.locator("[data-cursor-ring]")).toHaveAttribute("data-active", "true");
    await expect.poll(async () => (await ringCenter()).width).toBeGreaterThan(50);
    await expect.poll(() => distanceTo(actionBox.x + actionBox.width / 2, actionBox.y + actionBox.height / 2)).toBeLessThan(4);

    const centered = (locator: ReturnType<Page["locator"]>) =>
      locator.evaluate((element) => element.scrollIntoView({ block: "center" }));
    const firstProjectTitle = page
      .getByRole("heading", { name: "POS Minimarket Kampus" })
      .locator("[data-line-reveal]");
    const profileHeading = page.getByRole("heading", { name: "Tentang David" });
    const closingHeading = page.getByRole("heading", { name: "Mari terhubung." });

    await expect(firstProjectTitle).not.toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
    await expect(profileHeading).toHaveCSS("opacity", "0");
    await expect(closingHeading).toHaveCSS("opacity", "0");

    await centered(firstProjectTitle);
    await expect(firstProjectTitle).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");

    await centered(closingHeading);
    await expect(closingHeading).toHaveCSS("opacity", "1");
    await expect(profileHeading).toHaveCSS("opacity", "1");
  });

  test("390px with motion enabled keeps large headings inside the viewport", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PROTOTYPE);

    const title = page.getByRole("heading", { name: "Personal Digital Ecosystem" });
    await expect(page.locator("[data-cursor-ring]")).toHaveCount(1);
    await title.evaluate((element) => element.scrollIntoView({ block: "center" }));
    await expect(title.locator("[data-line-reveal]")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");

    const bounds = await title.evaluate((element) => element.getBoundingClientRect());
    expect(bounds.left).toBeGreaterThanOrEqual(0);
    expect(bounds.right).toBeLessThanOrEqual(390);
  });
});
