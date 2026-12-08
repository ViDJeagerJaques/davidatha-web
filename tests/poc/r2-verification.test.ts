import { createHash, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  cleanupTestPrefix,
  createR2Client,
  createScopedStagingUploadGrant,
  headObjectSummary,
  POC_BUDGET_LIMITS,
  promoteStagingToFinal,
  R2BudgetGuard,
  r2Environment,
  readObjectBytes,
  verifyBucketConnectivity,
} from "../../src/lib/server/r2-storage";

function loadR2ConfigIfAvailable() {
  if (!process.env.R2_BUCKET && existsSync(".env.test.local")) {
    process.loadEnvFile(".env.test.local");
  }
  if (!process.env.R2_BUCKET || !process.env.R2_ACCESS_KEY_ID) {
    return null;
  }
  return r2Environment(process.env);
}

const r2Config = loadR2ConfigIfAvailable();

const SYNTHETIC_PNG_A = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89,
]);

const SYNTHETIC_PNG_B = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x02, 0x00, 0x00, 0x00, 0x02, 0x08, 0x06, 0x00, 0x00, 0x00, 0x72, 0xb6, 0x0d,
  0x24,
]);

describe.skipIf(!r2Config)("TASK-019 Cloudflare R2 staging/final PoC (REV-18/19/27)", () => {
  it("verifies private bucket isolation, conditional promotion, checksum, and REV-27 scenarios against davidatha-dev", async () => {
    const config = r2Config!;
    const client = createR2Client(config);
    const guard = new R2BudgetGuard(POC_BUDGET_LIMITS);
    const runPrefix = `task019-poc-${randomUUID()}`;

    try {
      // 1. Connectivity & bucket isolation
      await verifyBucketConnectivity(client, config.bucket, guard);

      // Token must not access another bucket (e.g., production/unrelated bucket)
      await expect(
        verifyBucketConnectivity(client, "davidatha-prod-nonexistent-isolation-check", guard),
      ).rejects.toThrow();

      // 2. Scoped staging grant & upload (REV-18)
      const assetId = randomUUID();
      const grant1 = await createScopedStagingUploadGrant({
        client,
        config,
        guard,
        assetId,
        mimeType: "image/png",
        sizeBytes: SYNTHETIC_PNG_A.byteLength,
        prefix: runPrefix,
      });
      expect(grant1.stagingKey.startsWith(`${runPrefix}/staging/${assetId}/`)).toBe(true);
      expect(grant1.expiresInSeconds).toBe(300);

      const putRes = await fetch(grant1.url, {
        method: "PUT",
        headers: { "content-type": "image/png" },
        body: SYNTHETIC_PNG_A,
      });
      expect(putRes.status).toBe(200);

      // Bucket remains private: anonymous direct GET without signature is denied
      const anonUrl = `${config.endpoint}/${config.bucket}/${grant1.stagingKey}`;
      const anonRes = await fetch(anonUrl);
      expect(anonRes.status).toBeGreaterThanOrEqual(400);
      expect(anonRes.status).toBeLessThan(500);

      // 3. Promote to immutable final key with SHA-256 + IfNoneMatch: "*" (REV-19)
      const promoted = await promoteStagingToFinal({
        client,
        config,
        guard,
        assetId,
        stagingKey: grant1.stagingKey,
        expectedMimeType: "image/png",
        version: 1,
        prefix: runPrefix,
      });
      const expectedShaA = createHash("sha256").update(SYNTHETIC_PNG_A).digest("hex");
      expect(promoted.sha256Hex).toBe(expectedShaA);
      expect(promoted.finalKey).toBe(`${runPrefix}/final/${assetId}/v1-${expectedShaA}`);

      const finalHead = await headObjectSummary(client, config.bucket, promoted.finalKey, guard);
      expect(finalHead.ContentLength).toBe(SYNTHETIC_PNG_A.byteLength);

      // Anonymous direct GET on final key is also denied (private bucket)
      const anonFinalRes = await fetch(`${config.endpoint}/${config.bucket}/${promoted.finalKey}`);
      expect(anonFinalRes.status).toBeGreaterThanOrEqual(400);
      expect(anonFinalRes.status).toBeLessThan(500);

      // 4. REV-27 #1: Old upload grant after finalize cannot overwrite final object
      const overwriteStaging = await fetch(grant1.url, {
        method: "PUT",
        headers: { "content-type": "image/png" },
        body: SYNTHETIC_PNG_B,
      });
      expect(overwriteStaging.status).toBe(200);
      const finalBytesAfterOldGrant = await readObjectBytes(client, config.bucket, promoted.finalKey, guard);
      expect(Buffer.from(finalBytesAfterOldGrant).equals(Buffer.from(SYNTHETIC_PNG_A))).toBe(true);

      // 5. REV-27 #2 & #3: Concurrent finalize to the same final target -> single valid write (412 on duplicate)
      const assetConcurrent = randomUUID();
      const grantConcurrent = await createScopedStagingUploadGrant({
        client,
        config,
        guard,
        assetId: assetConcurrent,
        mimeType: "image/png",
        sizeBytes: SYNTHETIC_PNG_A.byteLength,
        prefix: runPrefix,
      });
      expect(
        (await fetch(grantConcurrent.url, {
          method: "PUT",
          headers: { "content-type": "image/png" },
          body: SYNTHETIC_PNG_A,
        })).status,
      ).toBe(200);

      const concurrentOutcomes = await Promise.allSettled([
        promoteStagingToFinal({
          client,
          config,
          guard,
          assetId: assetConcurrent,
          stagingKey: grantConcurrent.stagingKey,
          expectedMimeType: "image/png",
          version: 1,
          prefix: runPrefix,
        }),
        promoteStagingToFinal({
          client,
          config,
          guard,
          assetId: assetConcurrent,
          stagingKey: grantConcurrent.stagingKey,
          expectedMimeType: "image/png",
          version: 1,
          prefix: runPrefix,
        }),
      ]);
      const fulfilled = concurrentOutcomes.filter((r) => r.status === "fulfilled");
      const rejected = concurrentOutcomes.filter((r) => r.status === "rejected");
      expect(fulfilled.length).toBe(1);
      expect(rejected.length).toBe(1);

      // 6. REV-27 #4: DB commit failure after final object creation leaves no verified metadata
      const assetDbFail = randomUUID();
      const grantDbFail = await createScopedStagingUploadGrant({
        client,
        config,
        guard,
        assetId: assetDbFail,
        mimeType: "image/png",
        sizeBytes: SYNTHETIC_PNG_B.byteLength,
        prefix: runPrefix,
      });
      expect(
        (await fetch(grantDbFail.url, {
          method: "PUT",
          headers: { "content-type": "image/png" },
          body: SYNTHETIC_PNG_B,
        })).status,
      ).toBe(200);

      const verifiedObjects: string[] = [];
      await expect(
        promoteStagingToFinal({
          client,
          config,
          guard,
          assetId: assetDbFail,
          stagingKey: grantDbFail.stagingKey,
          expectedMimeType: "image/png",
          version: 1,
          prefix: runPrefix,
          onBeforeCommit: async () => {
            throw new Error("Simulated DB commit failure");
          },
        }).then((res) => {
          verifiedObjects.push(res.finalKey);
        }),
      ).rejects.toThrow("Simulated DB commit failure");
      expect(verifiedObjects).toEqual([]);

      // 7. REV-27 #5: Replacing published media creates a new verified final key without mutating v1
      const grantReplace = await createScopedStagingUploadGrant({
        client,
        config,
        guard,
        assetId,
        mimeType: "image/png",
        sizeBytes: SYNTHETIC_PNG_B.byteLength,
        prefix: runPrefix,
      });
      expect(
        (await fetch(grantReplace.url, {
          method: "PUT",
          headers: { "content-type": "image/png" },
          body: SYNTHETIC_PNG_B,
        })).status,
      ).toBe(200);
      const promotedV2 = await promoteStagingToFinal({
        client,
        config,
        guard,
        assetId,
        stagingKey: grantReplace.stagingKey,
        expectedMimeType: "image/png",
        version: 2,
        prefix: runPrefix,
      });
      expect(promotedV2.finalKey).not.toBe(promoted.finalKey);
      expect(promotedV2.sha256Hex).toBe(createHash("sha256").update(SYNTHETIC_PNG_B).digest("hex"));

      // Verify budget guard stayed well within PoC limits
      const usage = guard.snapshot();
      expect(usage.usedBytes).toBeLessThanOrEqual(POC_BUDGET_LIMITS.maxCapacityBytes);
      expect(usage.classAOps).toBeLessThanOrEqual(POC_BUDGET_LIMITS.maxClassAOps);
      expect(usage.classBOps).toBeLessThanOrEqual(POC_BUDGET_LIMITS.maxClassBOps);
    } finally {
      await cleanupTestPrefix(client, config.bucket, runPrefix).catch(() => {});
      client.destroy();
    }
  }, 60000);
});
