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

test("single navbar theme icon toggles light and dark mode cleanly on desktop and mobile", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/profile");
  const root = page.locator("html");
  const toggle = page.getByRole("button", { name: /^Ganti ke mode/ });
  await expect(toggle).toBeVisible();
  await expect(root).toHaveCSS("background-color", light);

  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 720 });
    expect(await root.evaluate((node) => node.scrollWidth)).toBeLessThanOrEqual(width);
  }

  await toggle.click();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(root).toHaveCSS("background-color", dark);
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe("dark");

  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(root).toHaveCSS("background-color", dark);

  await page.getByRole("button", { name: /^Ganti ke mode/ }).click();
  await expect(root).toHaveAttribute("data-theme", "light");
  await expect(root).toHaveCSS("background-color", light);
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

test("invalid or unavailable storage falls back to OS preference", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript((name) => {
    if (location.search === "?blocked") {
      Object.defineProperty(window, "localStorage", { get: () => { throw new DOMException("Blocked", "SecurityError"); } });
    } else localStorage.setItem(name, "bad-value");
  }, key);
  await page.goto("/profile");
  await expect(page.locator("html")).toHaveCSS("background-color", dark);
  await page.goto("/profile?blocked");
  await expect(page.locator("html")).toHaveCSS("background-color", dark);
  await page.getByRole("button", { name: /^Ganti ke mode/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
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
  });
});
