import { describe, expect, it } from "vitest";
import { sanitizeAuditMetadata } from "../../src/lib/server/audit-log";
import { resolveClientIdentityBucket } from "../../src/lib/server/client-identity";

describe("TASK-014 client identity & audit sanitization", () => {
  it("ignores spoofed X-Forwarded-For and X-Real-IP headers (SEC-06)", () => {
    const reqA = new Headers({ "x-forwarded-for": "198.51.100.1", "x-real-ip": "198.51.100.1" });
    const reqB = new Headers({ "x-forwarded-for": "203.0.113.99", "x-real-ip": "203.0.113.99" });
    expect(resolveClientIdentityBucket(reqA)).toBe(resolveClientIdentityBucket(reqB));
    expect(resolveClientIdentityBucket(reqA)).not.toContain("198.51.100.1");
  });

  it("uses platform-verified Vercel header only when explicitly configured and hashes raw IP", () => {
    const reqA = new Headers({ "x-vercel-forwarded-for": "198.51.100.10" });
    const reqB = new Headers({ "x-vercel-forwarded-for": "198.51.100.11" });
    const bucketA = resolveClientIdentityBucket(reqA, { trustedProxyPlatform: "vercel" });
    const bucketB = resolveClientIdentityBucket(reqB, { trustedProxyPlatform: "vercel" });
    expect(bucketA).not.toBe(bucketB);
    expect(bucketA).not.toContain("198.51.100.10");
  });

  it("strips passwords, OTPs, secrets, tokens, emails, and signed URLs from audit metadata (ST-11)", () => {
    const sanitized = sanitizeAuditMetadata({
      operation: "change_password",
      password: "super-secret-password",
      currentPassword: "old-password",
      newPassword: "new-password",
      totpSecret: "JBSWY3DPEHPK3PXP",
      backupCodes: ["CODE-1", "CODE-2"],
      recoveryCode: "CODE-1",
      token: "session-token-123",
      signedUrl: "https://r2.invalid/sig",
      email: "admin@example.invalid",
      ipAddress: "127.0.0.1",
      reason: "policy_check",
    });

    expect(sanitized).toEqual({
      operation: "change_password",
      reason: "policy_check",
    });
  });
});
