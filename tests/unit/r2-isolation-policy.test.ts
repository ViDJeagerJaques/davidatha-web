import { HeadBucketCommand, ListObjectsV2Command, PutObjectCommand, type S3Client } from "@aws-sdk/client-s3";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { verifyCrossBucketIsolation } from "../../src/lib/server/r2-isolation";

function makeScopedClient(allowedBucket: string, leakBucket?: string): S3Client {
  return {
    send: async (cmd: unknown) => {
      if (
        cmd instanceof HeadBucketCommand ||
        cmd instanceof ListObjectsV2Command ||
        cmd instanceof PutObjectCommand
      ) {
        const bucket = cmd.input.Bucket;
        if (bucket === allowedBucket || bucket === leakBucket) {
          return {};
        }
        throw Object.assign(new Error("AccessDenied"), {
          name: "AccessDenied",
          $metadata: { httpStatusCode: 403 },
        });
      }
      throw new Error("Unsupported command");
    },
    destroy: () => {},
  } as unknown as S3Client;
}

describe("R2 cross-bucket IAM isolation verifier", () => {
  it("passes when dev and prod tokens are strictly isolated to their own buckets and public URLs are disabled", async () => {
    const result = await verifyCrossBucketIsolation({
      devClient: makeScopedClient("davidatha-dev"),
      devConfig: { bucket: "davidatha-dev" },
      prodClient: makeScopedClient("davidatha-prod"),
      prodConfig: { bucket: "davidatha-prod" },
      r2DevEnabled: false,
      customDomainEnabled: false,
    });
    expect(result).toEqual({
      prodTokenDeniedOnDevBucket: true,
      devTokenDeniedOnProdBucket: true,
      prodTokenAllowedOnProdBucket: true,
      devTokenAllowedOnDevBucket: true,
      publicEndpointsDisabled: true,
    });
  });

  it("fails loudly if prod token can access dev bucket or dev token can access prod bucket", async () => {
    await expect(
      verifyCrossBucketIsolation({
        devClient: makeScopedClient("davidatha-dev"),
        devConfig: { bucket: "davidatha-dev" },
        prodClient: makeScopedClient("davidatha-prod", "davidatha-dev"),
        prodConfig: { bucket: "davidatha-prod" },
        r2DevEnabled: false,
        customDomainEnabled: false,
      }),
    ).rejects.toThrow("IAM ISOLATION FAILURE");

    await expect(
      verifyCrossBucketIsolation({
        devClient: makeScopedClient("davidatha-dev", "davidatha-prod"),
        devConfig: { bucket: "davidatha-dev" },
        prodClient: makeScopedClient("davidatha-prod"),
        prodConfig: { bucket: "davidatha-prod" },
        r2DevEnabled: false,
        customDomainEnabled: false,
      }),
    ).rejects.toThrow("IAM ISOLATION FAILURE");
  });

  it("rejects if r2.dev or custom domain is enabled on production bucket", async () => {
    await expect(
      verifyCrossBucketIsolation({
        devClient: makeScopedClient("davidatha-dev"),
        devConfig: { bucket: "davidatha-dev" },
        prodClient: makeScopedClient("davidatha-prod"),
        prodConfig: { bucket: "davidatha-prod" },
        r2DevEnabled: true,
        customDomainEnabled: false,
      }),
    ).rejects.toThrow("r2.dev");
  });
});
