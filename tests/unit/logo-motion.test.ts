import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  logoMotionChoices,
  logoMotionStorageKey,
  parseLogoMotion,
} from "../../src/app/logo-motion-preference";

describe("TASK-061 logo motion preference & CSS contract", () => {
  it("uses the approved storage key and enum values", () => {
    expect(logoMotionStorageKey).toBe("pde.preferences.logoMotion.v1");
    expect(logoMotionChoices).toEqual(["active", "inactive"]);
    expect(parseLogoMotion("active")).toBe("active");
    expect(parseLogoMotion("inactive")).toBe("inactive");
    expect(parseLogoMotion("unknown")).toBe("active");
    expect(parseLogoMotion(null)).toBe("active");
  });

  it("defines 10s cycle with 10s initial delay, 15% (1.5s) ease-in-out rotation, and reduced-motion override", () => {
    const css = readFileSync("src/components/shell/logo-motion.module.css", "utf8");
    expect(css).toContain("0%");
    expect(css).toContain("rotate(0deg)");
    expect(css).toContain("animation-timing-function: ease-in-out");
    expect(css).toContain("15%");
    expect(css).toContain("rotate(360deg)");
    expect(css).toContain("animation-duration: 10s");
    expect(css).toContain("animation-delay: 10s");
    expect(css).toContain("prefers-reduced-motion: reduce");
  });
});
