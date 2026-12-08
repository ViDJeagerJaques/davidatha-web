import { describe, expect, it, vi } from "vitest";
import { externalMutationDigest, reconcileExternalMutation } from "../../src/lib/server/operation-identity";

vi.mock("server-only", () => ({}));

describe("TASK-018 external operation reconciliation contracts", () => {
  it("matches finalize only to the same verified final object", () => {
    const operation = { operation: "media.finalize" as const, assetId: "asset-fixture", finalObjectIdentity: "final-version", sha256: "a".repeat(64) };
    expect(reconcileExternalMutation(operation)).toBe("reconcile");
    expect(reconcileExternalMutation(operation, { ...operation, sha256: "A".repeat(64) })).toBe("return_verified");
    expect(reconcileExternalMutation(operation, { ...operation, finalObjectIdentity: "other-version" })).toBe("conflict");
  });

  it("scopes backup identity to its manifest and keeps restore out of automatic replay", () => {
    const operation = { operation: "backup.register" as const, backupId: "backup-fixture", scope: "database", manifestSha256: "b".repeat(64) };
    expect(reconcileExternalMutation(operation, operation)).toBe("return_verified");
    expect(reconcileExternalMutation(operation, { ...operation, scope: "database-and-media" })).toBe("conflict");
    expect(reconcileExternalMutation(operation, { ...operation, manifestSha256: "c".repeat(64) })).toBe("conflict");
    expect(reconcileExternalMutation({ operation: "restore" }, operation)).toBe("reconcile");
    expect(() => externalMutationDigest({ ...operation, manifestSha256: "" })).toThrow("Invalid verified operation identity");
  });
});
