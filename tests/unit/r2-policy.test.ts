import { describe, expect, it } from "vitest";
import {
  detectMagicMimeType,
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
  P0_BUDGET_LIMITS,
  POC_BUDGET_LIMITS,
  R2BudgetGuard,
  r2Environment,
  validateUploadConstraints,
} from "../../src/lib/server/r2-storage";

describe("TASK-019 R2 environment, upload constraints, and budget guard", () => {
  it("rejects production/preview and non-allowlisted buckets", () => {
    const valid = {
      APP_ENV: "test",
      R2_ACCOUNT_ID: "a".repeat(32),
      R2_ACCESS_KEY_ID: "key",
      R2_SECRET_ACCESS_KEY: "secret",
      R2_BUCKET: "davidatha-dev",
    };
    expect(r2Environment(valid).bucket).toBe("davidatha-dev");
    expect(() => r2Environment({ ...valid, VERCEL_ENV: "preview" })).toThrow();
    expect(() => r2Environment({ ...valid, R2_BUCKET: "davidatha-prod" })).toThrow();
    expect(() => r2Environment({ ...valid, R2_ACCOUNT_ID: "invalid" })).toThrow();
  });

  it("enforces 10 MB image and 25 MB PDF limits plus MIME allowlist", () => {
    expect(validateUploadConstraints("image/png", MAX_IMAGE_BYTES)).toEqual({ ok: true, mimeType: "image/png" });
    expect(validateUploadConstraints("image/png", MAX_IMAGE_BYTES + 1)).toEqual({ ok: false, code: "INVALID_SIZE" });
    expect(validateUploadConstraints("application/pdf", MAX_PDF_BYTES)).toEqual({ ok: true, mimeType: "application/pdf" });
    expect(validateUploadConstraints("application/pdf", MAX_PDF_BYTES + 1)).toEqual({ ok: false, code: "INVALID_SIZE" });
    expect(validateUploadConstraints("text/html", 128)).toEqual({ ok: false, code: "UNSUPPORTED_MIME" });
  });

  it("detects magic-byte signatures and rejects spoofed bytes", () => {
    expect(detectMagicMimeType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    expect(detectMagicMimeType(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]))).toBe("application/pdf");
    expect(detectMagicMimeType(new Uint8Array([0x3c, 0x73, 0x63, 0x72, 0x69, 0x70, 0x74, 0x3e]))).toBeNull();
  });

  it("fails closed when PoC or P0 capacity, Class A, or Class B limits are exceeded", () => {
    const pocGuard = new R2BudgetGuard(POC_BUDGET_LIMITS);
    expect(() => pocGuard.consumeClassA(101 * 1024 * 1024)).toThrow("QUOTA_EXCEEDED");

    const opGuard = new R2BudgetGuard({ maxCapacityBytes: 1024, maxClassAOps: 2, maxClassBOps: 1 });
    opGuard.consumeClassA(512);
    opGuard.consumeClassA(512);
    expect(() => opGuard.consumeClassA(1)).toThrow("QUOTA_EXCEEDED");
    opGuard.consumeClassB();
    expect(() => opGuard.consumeClassB()).toThrow("QUOTA_EXCEEDED");

    const p0Guard = new R2BudgetGuard(P0_BUDGET_LIMITS);
    expect(() => p0Guard.consumeClassA(2 * 1024 * 1024 * 1024 + 1)).toThrow("QUOTA_EXCEEDED");
  });
});
