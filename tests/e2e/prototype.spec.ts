import { expect, test, type Page } from "@playwright/test";

const PROTOTYPE = "/prototype";
const GROUPS = ["Home", "Profile", "Portfolio", "Campus", "Personal", "Website", "Guestbook"];
const ACTIVE_GROUPS = ["Home", "Profile", "Portfolio"];
const INACTIVE_GROUPS = ["Campus", "Personal", "Website", "Guestbook"];
const CYCLE_WORDS = ["know", "find", "do", "search", "build", "explore"] as const;

const horizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

test.describe("Batch 10 homepage prototype at /prototype", () => {
  test.describe.configure({ timeout: 60_000 });

  test("desktop navigation keeps seven separate groups, links only active routes, and does not falsely mark Home active", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    const banner = page.getByRole("banner");
    const nav = banner.getByRole("navigation", { name: "Navigasi utama" });
    for (const group of GROUPS) await expect(nav.getByText(group, { exact: true })).toBeVisible();

    const personalBox = await nav.getByText("Personal", { exact: true }).boundingBox();
    const websiteBox = await nav.getByText("Website", { exact: true }).boundingBox();
    expect(personalBox).not.toBeNull();
    expect(websiteBox).not.toBeNull();
    if (personalBox && websiteBox) {
      expect(websiteBox.x).toBeGreaterThan(personalBox.x + personalBox.width);
    }

    for (const group of ACTIVE_GROUPS) {
      await expect(nav.getByRole("button", { name: new RegExp(`^${group}`) })).toBeVisible();
    }
    for (const group of INACTIVE_GROUPS) {
      await expect(nav.getByRole("link", { name: group, exact: true })).toHaveCount(0);
      await expect(nav.getByRole("button", { name: new RegExp(`^${group}`) })).toHaveCount(0);
      await expect(
        nav.getByText(group, { exact: true }).locator("..").getByText("Segera"),
      ).toBeVisible();
    }

    await expect(banner.getByRole("button", { name: /^Ganti ke mode/ })).toHaveCount(1);
    const homeButton = nav.getByRole("button", { name: /^Home/ });
    await expect(homeButton).toHaveAttribute("data-active", "false");
    await homeButton.click();
    await expect(nav.getByRole("link", { name: "Home", exact: true })).not.toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(nav.getByRole("link", { name: "Now", exact: true })).toBeVisible();
    expect(await horizontalOverflow(page)).toBe(false);
  });

  test("hero layout places search above copy, colors only Hi this is me, keeps buttons wired to active routes, and cycles the last word in the same text color", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    const bannerBox = await page.getByRole("banner").boundingBox();
    const searchBox = await page.locator("[data-hero-search]").boundingBox();
    const label = page.locator("[data-hero-label]");
    const heading = page.getByRole("heading", { level: 1, name: "David Atha" });
    const question = page.locator("[data-hero-question]");
    const questionBox = await question.boundingBox();
    const portrait = page.locator("[data-portrait-placeholder]");

    await expect(label).toHaveText("Hi, this is me");
    await expect(heading).toHaveText("David Atha");
    await expect(question).toContainText("What do you want to know?");
    await expect(portrait).toBeVisible();

    expect(bannerBox).not.toBeNull();
    expect(searchBox).not.toBeNull();
    expect(questionBox).not.toBeNull();
    if (bannerBox && searchBox && questionBox) {
      expect(searchBox.y).toBeGreaterThanOrEqual(bannerBox.y + bannerBox.height - 2);
      expect(searchBox.y + searchBox.height).toBeLessThan(questionBox.y);
    }

    const labelColor = await label.evaluate((el) => getComputedStyle(el).color);
    const headingColor = await heading.evaluate((el) => getComputedStyle(el).color);
    const questionColor = await question.evaluate((el) => getComputedStyle(el).color);
    const wordEl = page.locator("[data-cycle-word]");

    expect(labelColor).not.toBe(headingColor);
    expect(headingColor).toBe(questionColor);
    await expect(wordEl).toHaveCSS("color", questionColor);
    await expect(wordEl).toHaveCSS("text-decoration-line", "none");

    const firstWord = await wordEl.getAttribute("data-cycle-word");
    expect(CYCLE_WORDS).toContain(firstWord);
    await expect
      .poll(async () => page.locator("[data-cycle-word]").getAttribute("data-cycle-word"), {
        timeout: 4000,
      })
      .not.toBe(firstWord);
    const nextWord = await page.locator("[data-cycle-word]").getAttribute("data-cycle-word");
    expect(CYCLE_WORDS).toContain(nextWord);
    expect(
      await page.locator("[data-cycle-word]").evaluate((el) => getComputedStyle(el).color),
    ).toBe(questionColor);

    await expect(page.getByRole("link", { name: "Lihat proyek" })).toHaveAttribute(
      "href",
      "/portfolio/projects",
    );
    await expect(page.getByRole("link", { name: "Tentang David" })).toHaveAttribute(
      "href",
      "/profile",
    );
  });

  test("dropdown stays open while focus is inside, closes on Escape restoring trigger, and closes on Tab out", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    const nav = page.getByRole("navigation", { name: "Navigasi utama" });
    const profileTrigger = nav.getByRole("button", { name: /^Profile/ });
    await profileTrigger.focus();
    await page.keyboard.press("Enter");
    await expect(profileTrigger).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Tab");
    const aboutLink = nav.getByRole("link", { name: "About Me" });
    await expect(aboutLink).toBeFocused();

    await page.mouse.move(10, 800);
    await page.waitForTimeout(300);
    await expect(profileTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(aboutLink).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link", { name: "Social Links" })).toBeFocused();
    await expect(profileTrigger).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Escape");
    await expect(profileTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(profileTrigger).toBeFocused();

    const panelId = await profileTrigger.getAttribute("aria-controls");
    const hiddenPanel = page.locator(`#${panelId}`);
    await expect(hiddenPanel).toHaveCount(0);

    await page.keyboard.press("ArrowDown");
    await expect(aboutLink).toBeFocused();
    for (let i = 0; i < 5; i += 1) {
      await page.keyboard.press("Tab");
    }
    await expect(profileTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(hiddenPanel).toHaveCount(0);
  });

  test("Ctrl+K command palette searches, navigates with arrows and Enter, and restores focus on Escape", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    const trigger = page.getByRole("button", { name: /Cari halaman atau ketik perintah/i });
    await expect(trigger).toBeVisible();

    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Palet perintah" });
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole("combobox");
    await expect(input).toBeFocused();

    await input.fill("About");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible();
    await input.fill("Latest Activity");
    await page.keyboard.press("Enter");
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Belum ada aktivitas terbaru" })).toBeVisible();

    await page.keyboard.press("Control+k");
    await input.fill("Projects");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/portfolio\/projects$/, { timeout: 25_000 });
  });

  test("section order after hero is Latest Activity (honest empty state) then About Me", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    const order = await page.evaluate(() => {
      const sections = [...document.querySelectorAll("main section")];
      return sections.map((section) => section.id || section.getAttribute("aria-label") || "hero");
    });

    const activityIndex = order.indexOf("latest-activity");
    const aboutIndex = order.indexOf("about-me");
    expect(activityIndex).toBeGreaterThan(0);
    expect(aboutIndex).toBe(activityIndex + 1);
    await expect(page.getByRole("heading", { name: "Belum ada aktivitas terbaru" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Tentang David" })).toBeVisible();

    const cardRadius = await page
      .locator("#latest-activity > div > div")
      .evaluate((el) => getComputedStyle(el).borderRadius);
    expect(cardRadius).toBe("16px");

    await expect(page.getByRole("heading", { name: "Mari bangun sesuatu" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Salin Email" })).toBeVisible();
    await expect(page.getByText(/contoh@davidatha\.my\.id/i)).toBeVisible();
    await expect(page.getByRole("link", { name: "GitHub" }).first()).toHaveAttribute(
      "href",
      "https://github.com/ViDJeagerJaques",
    );
    await expect(page.locator("#contact-section").getByText("Guestbook")).toBeVisible();
    await expect(page.locator("#contact-section").getByText("Segera")).toBeVisible();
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
    await page.getByRole("button", { name: "Ganti ke mode gelap" }).click();
    await expect(html).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Ganti ke mode terang" }).click();
    await expect(html).toHaveAttribute("data-theme", "light");
  });

  test("390px full-screen menu and Ctrl+K palette work without overflow or focus leaks", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PROTOTYPE);

    const searchTrigger = page.getByRole("button", { name: /Cari halaman atau ketik perintah/i });
    await searchTrigger.click();
    const palette = page.getByRole("dialog", { name: "Palet perintah" });
    await expect(palette).toBeVisible();
    await palette.getByRole("combobox").fill("About");
    expect(await horizontalOverflow(page)).toBe(false);
    await palette.getByRole("button", { name: "Tutup pencarian" }).click();
    await expect(palette).toHaveCount(0);
    await expect(searchTrigger).toBeFocused();

    const menuButton = page.getByRole("button", { name: "Buka menu" });
    await menuButton.click();

    const dialog = page.getByRole("dialog", { name: "Menu navigasi" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Tutup menu" })).toBeFocused();
    await expect(page.locator("main")).toHaveAttribute("inert", "");

    for (let index = 0; index < 8; index += 1) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(
        true,
      );
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(menuButton).toBeFocused();
    expect(await horizontalOverflow(page)).toBe(false);
  });

  test("no horizontal overflow and balanced hero layout at 320px, 390px, 768px, 1280px, and 1440px in both themes", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto(PROTOTYPE);
    const toggle = page.getByRole("button", { name: /^Ganti ke mode/ });

    for (const width of [320, 390, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo(0, 0));
      expect(await horizontalOverflow(page), `light ${width}px`).toBe(false);

      const titleBox = await page.getByRole("heading", { level: 1 }).boundingBox();
      const portraitBox = await page.locator("[data-portrait-placeholder]").boundingBox();
      expect(titleBox, `title box at ${width}px`).not.toBeNull();
      expect(portraitBox, `portrait box at ${width}px`).not.toBeNull();
      if (width >= 1280 && titleBox && portraitBox) {
        expect(portraitBox.x).toBeGreaterThanOrEqual(titleBox.x + titleBox.width - 12);
      }

      await toggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      expect(await horizontalOverflow(page), `dark ${width}px`).toBe(false);

      await toggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    }
  });

  test("reduced motion keeps halftone and word static, skips smooth scrolling and cursor ring, and keeps content visible", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    const halftone = page.locator("[data-halftone-layer]");
    await expect(halftone).toHaveAttribute("data-interactive", "false");
    await expect(halftone).toHaveAttribute("data-animating", "false");
    await expect(page.locator("[data-cycle-word]")).toHaveAttribute("data-cycle-word", "know");

    const cards = page.locator("[data-card-reveal]");
    expect(await cards.count()).toBe(4);
    for (const element of await cards.all()) await expect(element).toHaveCSS("opacity", "1");

    await page.mouse.move(900, 420);
    await expect(page.locator("[data-cursor-trail]")).toHaveCount(0);
    await expect(page.locator("[data-cursor-label]")).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveClass(/lenis/);
  });

  test("default motion path keeps fixed canvas behind UI, fades hero wave/portrait on scroll, auto-cycles presets, and pauses when tab is hidden", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.emulateMedia({ colorScheme: "light" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    const halftoneLayer = page.locator("[data-halftone-layer]");
    await expect(halftoneLayer).toHaveAttribute("data-interactive", "true");
    await expect(halftoneLayer).toHaveAttribute("data-animating", "true");
    await expect(halftoneLayer).toHaveCSS("position", "fixed");
    await expect(halftoneLayer).toHaveCSS("pointer-events", "none");
    await expect(halftoneLayer).toHaveCSS("z-index", "0");
    await expect(page.locator("html")).toHaveClass(/lenis/);
    await expect(page.locator("[data-cursor-trail]")).toHaveCount(1);
    await expect(page.locator("[data-cursor-ring]")).toHaveCount(0);
    await expect(page.locator("[data-cursor-label]")).toHaveCount(0);

    const activityCard = page.locator("#latest-activity [data-card-reveal]");
    await expect(activityCard).toHaveCSS("opacity", "0");

    await page.mouse.move(620, 420, { steps: 6 });
    await expect(page.locator("[data-cursor-trail]")).toHaveAttribute("data-visible", "true");

    const firstPreset = await halftoneLayer.getAttribute("data-portrait-name");
    expect(["Bust", "DA", "Emblem"]).toContain(firstPreset);
    await expect
      .poll(async () => halftoneLayer.getAttribute("data-portrait-name"), { timeout: 5500 })
      .not.toBe(firstPreset);

    await page.evaluate(() => window.scrollTo(0, 1200));
    await expect
      .poll(async () => Number(await halftoneLayer.getAttribute("data-hero-fade")))
      .toBe(0);
    await expect(activityCard).toHaveCSS("opacity", "1", { timeout: 4000 });
    await page.evaluate(() => window.scrollTo(0, 0));

    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { value: true, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(halftoneLayer).toHaveAttribute("data-animating", "false");

    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { value: false, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(halftoneLayer).toHaveAttribute("data-animating", "true");
    expect(errors).toEqual([]);
  });

  test("Studio Controls are hidden from ordinary visitors and available in dev mode via ?studio=1", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PROTOTYPE);

    const banner = page.getByRole("banner");
    await expect(banner.getByRole("button", { name: "Studio Controls" })).toHaveCount(0);

    await page.goto(`${PROTOTYPE}?studio=1`);
    const themeBtn = banner.getByRole("button", { name: /^Ganti ke mode/ });
    const monitorBtn = banner.getByRole("button", { name: "Studio Controls" });
    await expect(themeBtn).toBeVisible();
    await expect(monitorBtn).toBeVisible();

    const themeBox = await themeBtn.boundingBox();
    const monitorBox = await monitorBtn.boundingBox();
    expect(themeBox).not.toBeNull();
    expect(monitorBox).not.toBeNull();
    if (themeBox && monitorBox) {
      expect(monitorBox.x).toBeGreaterThan(themeBox.x);
    }

    await monitorBtn.click();
    const popover = page.getByRole("region", { name: "Studio Controls" });
    await expect(popover).toBeVisible();
    await expect(popover.getByText("Halftone Portrait & Wave")).toBeVisible();

    const canvas = page.locator("[data-halftone-canvas]");
    const layer = page.locator("[data-halftone-layer]");

    await popover.getByRole("button", { name: "Pause" }).click();
    await expect(layer).toHaveAttribute("data-animating", "false");
    const pausedFrame = await canvas.evaluate((el) =>
      (el as HTMLCanvasElement).toDataURL("image/png"),
    );

    await popover.getByLabel("Diamond Grid").uncheck();
    await popover.getByLabel("Tampilkan Dust Particles").uncheck();
    await popover.getByLabel("Intensitas Glow").fill("0");
    await popover.getByLabel("Kerapatan Dots").fill("0.8");
    const modifiedFrame = await canvas.evaluate((el) =>
      (el as HTMLCanvasElement).toDataURL("image/png"),
    );
    expect(modifiedFrame).not.toBe(pausedFrame);

    const tinyPng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAEklEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC",
      "base64",
    );
    await popover.locator('input[type="file"]').setInputFiles({
      name: "test-portrait.png",
      mimeType: "image/png",
      buffer: tinyPng,
    });
    await expect(popover.getByText(/test-portrait\.png/)).toBeVisible();

    await popover.getByRole("button", { name: "Reset ke Siluet" }).click();
    await expect(popover.getByText(/Bust|DA|Emblem/)).toBeVisible();

    await popover.getByRole("button", { name: "Play" }).click();
    await expect(layer).toHaveAttribute("data-animating", "true");

    await page.keyboard.press("Escape");
    await expect(popover).toHaveCount(0);
    await expect(monitorBtn).toBeFocused();

    await monitorBtn.click();
    await expect(popover).toBeVisible();
    await page.mouse.click(20, 400);
    await expect(popover).toHaveCount(0);

    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await monitorBtn.click();
      await expect(popover).toBeVisible();
      expect(await horizontalOverflow(page), `popover overflow ${width}px`).toBe(false);
      await page.keyboard.press("Escape");
      await expect(popover).toHaveCount(0);
    }
  });
});

test.describe("Homepage at / (Batch 10 applied)", () => {
  test.describe.configure({ timeout: 60_000 });

  test("renders hero, 5-layer canvas, sections 01-04, Contact, active Home nav, Ctrl+K, and hides Studio Controls by default", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const banner = page.getByRole("banner");
    const nav = banner.getByRole("navigation", { name: "Navigasi utama" });
    for (const group of GROUPS) await expect(nav.getByText(group, { exact: true })).toBeVisible();
    await expect(nav.getByRole("button", { name: /^Home/ })).toHaveAttribute("data-active", "true");
    await expect(banner.getByRole("button", { name: "Studio Controls" })).toHaveCount(0);

    await expect(page.locator("[data-hero-label]")).toHaveText("Hi, this is me");
    await expect(page.getByRole("heading", { level: 1, name: "David Atha" })).toBeVisible();
    await expect(page.locator("[data-hero-question]")).toContainText("What do you want to know?");
    await expect(page.getByRole("link", { name: /Lihat proyek/i })).toHaveAttribute("href", "/portfolio/projects");
    await expect(page.getByRole("link", { name: /Tentang David/i })).toHaveAttribute("href", "/profile");

    const layer = page.locator("[data-halftone-layer]");
    await expect(layer).toHaveAttribute("data-variant", "hero");
    await expect(layer).toHaveAttribute("data-animating", "true");

    await expect(page.locator("#latest-activity")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Belum ada aktivitas terbaru" })).toBeVisible();
    await expect(page.locator("#about-me")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Tentang David" })).toBeVisible();
    await expect(page.locator("#selected-projects")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Proyek Pilihan" })).toBeVisible();
    await expect(page.locator("#contact-section")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Mari bangun sesuatu/i })).toBeVisible();
    await expect(page.getByText(/Email publik belum dipublikasikan di CMS/i)).toBeVisible();
    await expect(page.locator("#contact-section").getByText("Guestbook")).toBeVisible();
    await expect(page.getByRole("button", { name: /Salin Email/i })).toHaveCount(0);

    await page.keyboard.press("Control+k");
    const palette = page.getByRole("dialog", { name: "Palet perintah" });
    await expect(palette).toBeVisible();
    await palette.getByRole("combobox").fill("Ikuti sistem");
    await page.keyboard.press("Enter");
    await expect(palette).toHaveCount(0);

    await banner.getByRole("button", { name: /^Jeda animasi latar$/ }).click();
    await expect(layer).toHaveAttribute("data-animating", "false");
    await banner.getByRole("button", { name: /^Lanjutkan animasi latar$/ }).click();
    await expect(layer).toHaveAttribute("data-animating", "true");

    await banner.getByRole("button", { name: /^Ganti ke mode/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    expect(await horizontalOverflow(page)).toBe(false);
  });

  test("keeps content visible under reduced motion, avoids overflow across viewports, and applies ambient grid+dust on /profile", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [320, 390, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/");
      expect(await horizontalOverflow(page), `home overflow at ${width}px`).toBe(false);
    }

    await expect(page.locator("[data-halftone-layer]")).toHaveAttribute("data-animating", "false");
    const contactSection = page.locator("#contact-section");
    await contactSection.scrollIntoViewIfNeeded();
    await expect(contactSection).toHaveCSS("opacity", "1");

    await page.goto("/profile");
    await expect(page.locator("[data-halftone-layer]")).toHaveAttribute("data-variant", "ambient");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await horizontalOverflow(page)).toBe(false);
  });

  test("all public subpages share top 7-group navbar, Ctrl+K, ambient grid+dust, honest empty states, no old sidebar, and zero overflow", async ({
    page,
  }) => {
    const subpages = [
      { path: "/now", heading: "Now", emptyText: /Belum ada aktivitas terbaru/i },
      { path: "/profile", heading: "Profil", emptyText: /Profil belum dipublikasikan/i },
      { path: "/contact", heading: "Kontak", emptyText: /Metode kontak CMS belum tersedia/i },
      { path: "/portfolio/projects", heading: "Proyek", emptyText: /Belum ada proyek publik/i },
      { path: "/portfolio/github", heading: "GitHub Activity", emptyText: /Belum ada referensi repositori/i },
    ];

    for (const subpage of subpages) {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(subpage.path);

      const banner = page.getByRole("banner");
      const nav = banner.getByRole("navigation", { name: "Navigasi utama" });
      for (const group of GROUPS) await expect(nav.getByText(group, { exact: true })).toBeVisible();
      await expect(page.locator("aside")).toHaveCount(0);
      await expect(banner.getByRole("button", { name: "Studio Controls" })).toHaveCount(0);

      await expect(page.locator("[data-halftone-layer]")).toHaveAttribute("data-variant", "ambient");
      await expect(page.getByRole("heading", { level: 1, name: subpage.heading })).toBeVisible();
      await expect(page.getByText(subpage.emptyText).first()).toBeVisible();

      const trigger = page.getByRole("button", { name: /Cari halaman atau ketik perintah/i });
      await expect(trigger).toBeVisible();
      await page.keyboard.press("Control+k");
      const palette = page.getByRole("dialog", { name: "Palet perintah" });
      await expect(palette).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(palette).toHaveCount(0);

      expect(await horizontalOverflow(page), `${subpage.path} desktop overflow`).toBe(false);
      await page.setViewportSize({ width: 390, height: 844 });
      expect(await horizontalOverflow(page), `${subpage.path} mobile overflow`).toBe(false);
    }

    await page.goto("/contact");
    await expect(page.getByText(/Email publik belum dipublikasikan di CMS/i)).toBeVisible();
    await expect(page.locator("#contact-section").getByRole("link", { name: "Kirim pesan" })).toHaveCount(0);
    await expect(page.locator("#contact-section").getByText("Guestbook")).toBeVisible();

    await expect(page.getByRole("navigation", { name: "Breadcrumb" }).locator('[aria-current="page"]')).toHaveText("Kontak");
    const contactIndices = await page
      .locator("[data-card-reveal] > div:first-child > span:first-child")
      .allInnerTexts();
    expect(contactIndices).toEqual(["01", "02", "03"]);
  });
});
