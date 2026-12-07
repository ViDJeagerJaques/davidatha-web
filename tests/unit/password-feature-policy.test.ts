import { describe, expect, it } from "vitest";
import { isToggleableFeature, TOGGLEABLE_FEATURES } from "../../src/lib/server/feature-flags";
import { validatePasswordPolicy } from "../../src/lib/server/password-policy";

describe("TASK-015 password & feature-disable policy", () => {
  it("enforces 12..128 character bounds, allows passphrases/spaces/Unicode, and rejects unchanged passwords (SEC-04)", () => {
    expect(validatePasswordPolicy("short-pass")).toEqual({ ok: false, code: "INVALID_PASSWORD_LENGTH" });
    expect(validatePasswordPolicy("a".repeat(129))).toEqual({ ok: false, code: "INVALID_PASSWORD_LENGTH" });
    expect(validatePasswordPolicy("correct horse battery staple")).toEqual({ ok: true });
    expect(validatePasswordPolicy("kata sandi unicode aman 🔐✨")).toEqual({ ok: true });
    expect(validatePasswordPolicy("🔐".repeat(65))).toEqual({ ok: false, code: "PASSWORD_TOO_LARGE_BYTES" });
    expect(validatePasswordPolicy("same-passphrase-123", "same-passphrase-123")).toEqual({
      ok: false,
      code: "PASSWORD_UNCHANGED",
    });
  });

  it("restricts toggleable features to non-security allowlist (SEC-05, FR-132)", () => {
    expect(TOGGLEABLE_FEATURES.length).toBeGreaterThan(0);
    expect(isToggleableFeature("public_projects")).toBe(true);
    expect(isToggleableFeature("totp_mfa")).toBe(false);
    expect(isToggleableFeature("rate_limiting")).toBe(false);
    expect(isToggleableFeature("admin_auth")).toBe(false);
  });
});
