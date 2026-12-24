import { expect, test } from "@playwright/test";

const key = "pde.preferences.theme.v1";
const light = "rgb(232, 220, 192)";
const dark = "rgb(8, 15, 41)";

test("the layout serves the approved SVG favicon", async ({ page }) => {
  await page.goto("/");
  const icon = page.locator('head link[rel="icon"]');
  await expect(icon).toHaveAttribute("type", "image/svg+xml");
  await expect(icon).toHaveAttribute("href", /^\/icon\.svg(?:\?|$)/);

  const href = await icon.getAttribute("href");
  const response = await page.request.get(new URL(href!, page.url()).href);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("image/svg+xml");
  expect(await response.text()).toContain('viewBox="8 8 134 134"');
});

test("theme choices keep equal dimensions and fixed label positions on desktop and mobile", async ({ page }) => {
  await page.goto("/profile");
  const field = page.getByRole("group", { name: "Tema" });
  const system = field.getByRole("radio", { name: "System" });
  const darkChoice = field.getByRole("radio", { name: "Dark" });
  const reset = field.getByRole("button", { name: "Reset tema" });
  await expect(system).toBeEnabled();

  const geometry = () => field.locator("label").evaluateAll((labels) => labels.map((label) => {
    const control = label.getBoundingClientRect();
    const text = label.querySelector("span > span")!.getBoundingClientRect();
    const icon = label.querySelector("svg")!.getBoundingClientRect();
    return {
      width: control.width, height: control.height, labelX: text.x, labelY: text.y, row: control.top, right: control.right,
      iconX: icon.x, iconY: icon.y, iconWidth: icon.width, iconHeight: icon.height,
      groupOffset: (icon.left + text.right) / 2 - (control.left + control.right) / 2,
      verticalOffset: (icon.top + icon.bottom - text.top - text.bottom) / 2,
    };
  }));

  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 720 });
    await reset.click();
    const before = await geometry();
    expect(before).toHaveLength(3);
    expect(Math.max(...before.map((item) => item.width)) - Math.min(...before.map((item) => item.width))).toBeLessThan(1);
    for (const choice of before) {
      expect(choice.height).toBe(before[0].height);
      expect(choice.width).toBeGreaterThanOrEqual(44);
      expect(choice.height).toBeGreaterThanOrEqual(44);
      expect(choice.iconWidth).toBe(20);
      expect(choice.iconHeight).toBe(20);
      expect(choice.labelX).toBeGreaterThan(choice.iconX + choice.iconWidth);
      expect(Math.abs(choice.groupOffset)).toBeLessThan(1);
      expect(Math.abs(choice.verticalOffset)).toBeLessThan(1);
    }
    const resetBox = (await reset.boundingBox())!;
    expect(resetBox.height).toBeGreaterThanOrEqual(44);
    expect(resetBox.width).toBeGreaterThanOrEqual(44);
    expect(resetBox.y + resetBox.height).toBeLessThan(before[0].row);
    expect(Math.abs(resetBox.x + resetBox.width - before[2].right)).toBeLessThan(1);
    await field.locator("label").filter({ has: page.getByRole("radio", { name: "Dark" }) }).click();
    await expect(darkChoice).toBeChecked();
    expect(await geometry()).toEqual(before);
    const darkLabel = field.locator("label").filter({ has: page.getByRole("radio", { name: "Dark" }) });
    await expect(darkLabel.locator("input + span > span")).toHaveCSS("text-decoration-line", "underline");
    for (const icon of await field.locator("label svg").all()) await expect(icon).toBeVisible();
    expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test("System tracks the OS, keyboard selects a theme and reset only removes the theme key", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (entry) => { if (/hydrat/i.test(entry.text())) errors.push(entry.text()); });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/profile");
  const root = page.locator("html");
  const system = page.getByRole("radio", { name: "System" });
  const darkChoice = page.getByRole("radio", { name: "Dark" });
  const lightChoice = page.getByRole("radio", { name: "Light" });
  await expect(system).toBeChecked();
  await expect(system).toBeEnabled();
  await expect(root).toHaveCSS("background-color", light);
  await page.evaluate(() => localStorage.setItem("pde.preferences.unrelated.fixture", "keep"));

  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveCSS("background-color", dark);
  await expect(root).toHaveCSS("color-scheme", "dark");
  await page.getByRole("link", { name: "Beranda davidatha.my.id" }).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Reset tema" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(system).toBeFocused();
  await expect(page.locator("label").filter({ has: system }).locator("input + span")).toHaveCSS("outline-width", "2px");
  await page.keyboard.press("ArrowLeft");
  await expect(darkChoice).toBeChecked();
  await page.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveCSS("background-color", dark);
  await page.reload();
  await expect(darkChoice).toBeChecked();
  await page.locator("label").filter({ has: lightChoice }).click();
  await expect(lightChoice).toBeChecked();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveCSS("background-color", light);
  await page.reload();
  await expect(lightChoice).toBeChecked();

  if (process.env.PDE_THEME_CAPTURE === "1") {
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.screenshot({ path: testInfo.outputPath("warm-ivory.png"), caret: "initial" });
    await page.locator("label").filter({ has: darkChoice }).click();
    await expect(root).toHaveCSS("background-color", dark);
    await page.screenshot({ path: testInfo.outputPath("midnight-cobalt.png"), caret: "initial" });
  }
  await page.getByRole("button", { name: "Reset tema" }).click();
  await expect(system).toBeChecked();
  await expect(root).toHaveCSS("background-color", dark);
  expect(await page.evaluate((name) => [localStorage.getItem(name), localStorage.getItem("pde.preferences.unrelated.fixture")], key)).toEqual([null, "keep"]);
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await root.evaluate((node) => node.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.getByRole("button", { name: "Reset tema" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("the head script applies a saved choice before React bundles run", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript((name) => localStorage.setItem(name, "dark"), key);
  await page.route("**/profile", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), "content-security-policy": "default-src 'self'; script-src 'self'; object-src 'none'" } });
  });
  await page.route("**/_next/**/*.js*", (route) => route.abort());
  await page.goto("/profile");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveCSS("background-color", dark);
});

test("invalid or unavailable storage falls back to System", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript((name) => {
    if (location.search === "?blocked") {
      Object.defineProperty(window, "localStorage", { get: () => { throw new DOMException("Blocked", "SecurityError"); } });
    } else localStorage.setItem(name, "bad-value");
  }, key);
  await page.goto("/profile");
  await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
  await expect(page.locator("html")).toHaveCSS("background-color", dark);
  await page.goto("/profile?blocked");
  await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Light" })).toBeEnabled();
  await page.locator("label").filter({ has: page.getByRole("radio", { name: "Light" }) }).click();
  await expect(page.locator("html")).toHaveCSS("background-color", light);
  await page.reload();
  await expect(page.locator("html")).toHaveCSS("background-color", dark);
});

test.describe("JavaScript unavailable", () => {
  test.use({ javaScriptEnabled: false, colorScheme: "dark" });
  test("the initial CSS still follows the OS", async ({ page }) => {
    await page.goto("/profile");
    await expect(page.locator("html")).toHaveCSS("background-color", dark);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("radio", { name: "Dark" })).toBeDisabled();
  });
});
