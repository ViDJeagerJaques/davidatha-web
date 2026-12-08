import { createHash, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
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

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Buffer {
  const typeBytes = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.byteLength, 0);
  const crcInput = Buffer.concat([typeBytes, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBytes, data, crcBuf]);
}

/** Generate a valid, decodable 1x1 RGBA PNG with proper IHDR, IDAT (zlib), and IEND chunks. */
function buildValidPng(rgba: [number, number, number, number]): Uint8Array {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(1, 0); // width = 1
  ihdr.writeUInt32BE(1, 4); // height = 1
  ihdr[8] = 8; // bit depth = 8
  ihdr[9] = 6; // color type = RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const rawScanline = Buffer.from([0x00, rgba[0], rgba[1], rgba[2], rgba[3]]);
  const idat = deflateSync(rawScanline);
  return new Uint8Array(
    Buffer.concat([signature, pngChunk("IHDR", ihdr), pngChunk("IDAT", idat), pngChunk("IEND", Buffer.alloc(0))]),
  );
}

const r2Config = loadR2ConfigIfAvailable();
const VALID_PNG_A = buildValidPng([16, 48, 128, 255]);
const VALID_PNG_B = buildValidPng([220, 60, 40, 255]);

describe.skipIf(!r2Config)("TASK-019 Cloudflare R2 staging/final PoC (REV-18/19/27)", () => {
  it("verifies private bucket connectivity, conditional promotion, F-03/F-05/F-06 guarantees against davidatha-dev", async () => {
    const config = r2Config!;
    const client = createR2Client(config);
    const guard = new R2BudgetGuard(POC_BUDGET_LIMITS);
    const runPrefix = `task019-poc-${randomUUID()}`;
    let primaryError: unknown = null;

    try {
      // 1. Connectivity on davidatha-dev & nonexistent-bucket negative probe (F-04)
      // Note: single-bucket probe proves connectivity and unowned-bucket rejection,
      // not cross-bucket IAM isolation across two existing buckets.
      await verifyBucketConnectivity(client, config.bucket, guard);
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
        sizeBytes: VALID_PNG_A.byteLength,
        prefix: runPrefix,
      });
      expect(grant1.stagingKey.startsWith(`${runPrefix}/staging/${assetId}/`)).toBe(true);
      expect(grant1.expiresInSeconds).toBe(300);

      const putRes = await fetch(grant1.url, {
        method: "PUT",
        headers: { "content-type": "image/png" },
        body: Buffer.from(VALID_PNG_A),
      });
      expect(putRes.status).toBe(200);

      // Bucket remains private on S3 endpoint: anonymous direct GET is denied
      const anonStagingRes = await fetch(`${config.endpoint}/${config.bucket}/${grant1.stagingKey}`);
      expect(anonStagingRes.status).toBeGreaterThanOrEqual(400);
      expect(anonStagingRes.status).toBeLessThan(500);

      // 3. Promote to immutable final key with SHA-256 + IfNoneMatch: "*" + F-03 post-write re-verification (REV-19)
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
      const expectedShaA = createHash("sha256").update(VALID_PNG_A).digest("hex");
      expect(promoted.sha256Hex).toBe(expectedShaA);
      expect(promoted.finalKey).toBe(`${runPrefix}/final/${assetId}/v1-${expectedShaA}`);

      const finalHead = await headObjectSummary(client, config.bucket, promoted.finalKey, guard);
      expect(finalHead.ContentLength).toBe(VALID_PNG_A.byteLength);

      const anonFinalRes = await fetch(`${config.endpoint}/${config.bucket}/${promoted.finalKey}`);
      expect(anonFinalRes.status).toBeGreaterThanOrEqual(400);
      expect(anonFinalRes.status).toBeLessThan(500);

      // 4. REV-27 #1: Old upload grant after finalize cannot alter final object
      const overwriteStaging = await fetch(grant1.url, {
        method: "PUT",
        headers: { "content-type": "image/png" },
        body: Buffer.from(VALID_PNG_B),
      });
      expect(overwriteStaging.status).toBe(200);
      const finalBytesAfterOldGrant = await readObjectBytes(client, config.bucket, promoted.finalKey, guard);
      expect(Buffer.from(finalBytesAfterOldGrant).equals(Buffer.from(VALID_PNG_A))).toBe(true);

      // 5. REV-27 #2: Staging modified during finalize (after inspection, before final write)
      // Final object must still contain the exact inspected PNG A bytes.
      const assetMidFlight = randomUUID();
      const grantMidFlight = await createScopedStagingUploadGrant({
        client,
        config,
        guard,
        assetId: assetMidFlight,
        mimeType: "image/png",
        sizeBytes: VALID_PNG_A.byteLength,
        prefix: runPrefix,
      });
      expect(
        (await fetch(grantMidFlight.url, {
          method: "PUT",
          headers: { "content-type": "image/png" },
          body: Buffer.from(VALID_PNG_A),
        })).status,
      ).toBe(200);

      const midFlightPromoted = await promoteStagingToFinal({
        client,
        config,
        guard,
        assetId: assetMidFlight,
        stagingKey: grantMidFlight.stagingKey,
        expectedMimeType: "image/png",
        version: 1,
        prefix: runPrefix,
        onAfterInspect: async () => {
          const racePut = await fetch(grantMidFlight.url, {
            method: "PUT",
            headers: { "content-type": "image/png" },
            body: Buffer.from(VALID_PNG_B),
          });
          expect(racePut.status).toBe(200);
        },
      });
      expect(midFlightPromoted.sha256Hex).toBe(expectedShaA);
      const midFlightFinalBytes = await readObjectBytes(client, config.bucket, midFlightPromoted.finalKey, guard);
      expect(Buffer.from(midFlightFinalBytes).equals(Buffer.from(VALID_PNG_A))).toBe(true);

      // 6. REV-27 #3: Concurrent finalize to same final key -> 1 success, 1 precondition conflict (412)
      const assetConcurrent = randomUUID();
      const grantConcurrent = await createScopedStagingUploadGrant({
        client,
        config,
        guard,
        assetId: assetConcurrent,
        mimeType: "image/png",
        sizeBytes: VALID_PNG_A.byteLength,
        prefix: runPrefix,
      });
      expect(
        (await fetch(grantConcurrent.url, {
          method: "PUT",
          headers: { "content-type": "image/png" },
          body: Buffer.from(VALID_PNG_A),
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
      const rejected = concurrentOutcomes.filter((r): r is PromiseRejectedResult => r.status === "rejected");
      expect(fulfilled.length).toBe(1);
      expect(rejected.length).toBe(1);
      const conflictError = rejected[0].reason as { $metadata?: { httpStatusCode?: number }; name?: string };
      expect([412, 409]).toContain(conflictError.$metadata?.httpStatusCode);

      // 7. REV-27 #4: Simulated DB commit failure boundary (actual PostgreSQL TX is a TASK-020 gate)
      const assetDbFail = randomUUID();
      const grantDbFail = await createScopedStagingUploadGrant({
        client,
        config,
        guard,
        assetId: assetDbFail,
        mimeType: "image/png",
        sizeBytes: VALID_PNG_B.byteLength,
        prefix: runPrefix,
      });
      expect(
        (await fetch(grantDbFail.url, {
          method: "PUT",
          headers: { "content-type": "image/png" },
          body: Buffer.from(VALID_PNG_B),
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

      // 8. REV-27 #5: Replacing published media creates a new verified final key without mutating v1
      const grantReplace = await createScopedStagingUploadGrant({
        client,
        config,
        guard,
        assetId,
        mimeType: "image/png",
        sizeBytes: VALID_PNG_B.byteLength,
        prefix: runPrefix,
      });
      expect(
        (await fetch(grantReplace.url, {
          method: "PUT",
          headers: { "content-type": "image/png" },
          body: Buffer.from(VALID_PNG_B),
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
      expect(promotedV2.sha256Hex).toBe(createHash("sha256").update(VALID_PNG_B).digest("hex"));

      const usage = guard.snapshot();
      expect(usage.usedBytes).toBeLessThanOrEqual(POC_BUDGET_LIMITS.maxCapacityBytes);
      expect(usage.classAOps).toBeLessThanOrEqual(POC_BUDGET_LIMITS.maxClassAOps);
      expect(usage.classBOps).toBeLessThanOrEqual(POC_BUDGET_LIMITS.maxClassBOps);
    } catch (error) {
      primaryError = error;
      throw error;
    } finally {
      try {
        await cleanupTestPrefix(client, config.bucket, runPrefix);
      } catch (cleanupError) {
        if (!primaryError) {
          throw cleanupError;
        }
      } finally {
        client.destroy();
      }
    }
  }, 60000);
});
