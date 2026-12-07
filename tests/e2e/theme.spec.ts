import { expect, test } from "@playwright/test";

const key = "pde.preferences.theme.v1";
const light = "rgb(232, 220, 192)";
const dark = "rgb(8, 15, 41)";

test("System tracks the OS, keyboard selects a theme and reset only removes the theme key", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (entry) => { if (/hydrat/i.test(entry.text())) errors.push(entry.text()); });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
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
  await page.route("**/", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), "content-security-policy": "default-src 'self'; script-src 'self'; object-src 'none'" } });
  });
  await page.route("**/_next/**/*.js*", (route) => route.abort());
  await page.goto("/");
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
  await page.goto("/");
  await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
  await expect(page.locator("html")).toHaveCSS("background-color", dark);
  await page.goto("/?blocked");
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
    await page.goto("/");
    await expect(page.locator("html")).toHaveCSS("background-color", dark);
    await expect(page.getByRole("heading", { name: "Personal Digital Ecosystem" })).toBeVisible();
    await expect(page.getByRole("radio", { name: "Dark" })).toBeDisabled();
  });
});
