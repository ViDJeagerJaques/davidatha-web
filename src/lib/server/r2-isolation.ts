import "server-only";
import {
  HeadBucketCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  type S3Client,
} from "@aws-sdk/client-s3";
import type { R2Config } from "./r2-storage.ts";

export type CrossBucketIsolationResult = {
  prodTokenDeniedOnDevBucket: boolean;
  devTokenDeniedOnProdBucket: boolean;
  prodTokenAllowedOnProdBucket: boolean;
  devTokenAllowedOnDevBucket: boolean;
  publicEndpointsDisabled: boolean;
};

function isAccessDeniedError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as {
    name?: string;
    Code?: string;
    $metadata?: { httpStatusCode?: number };
  };
  const status = candidate.$metadata?.httpStatusCode;
  return (
    status === 403 ||
    candidate.name === "AccessDenied" ||
    candidate.Code === "AccessDenied"
  );
}

async function assertDeniedOnBucket(client: S3Client, bucket: string, actorLabel: string): Promise<void> {
  const probeKey = `iam-isolation-probe/${Date.now()}.txt`;
  const checks = [
    () => client.send(new HeadBucketCommand({ Bucket: bucket })),
    () => client.send(new ListObjectsV2Command({ Bucket: bucket, MaxKeys: 1 })),
    () =>
      client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: probeKey,
          Body: new Uint8Array([112, 114, 111, 98, 101]),
          ContentType: "text/plain",
        }),
      ),
  ];

  for (const runCheck of checks) {
    let denied = false;
    try {
      await runCheck();
    } catch (error) {
      if (!isAccessDeniedError(error)) {
        throw new Error(`${actorLabel} unexpected error against ${bucket} (expected 403 AccessDenied)`);
      }
      denied = true;
    }
    if (!denied) {
      throw new Error(`IAM ISOLATION FAILURE: ${actorLabel} was NOT denied access to ${bucket}`);
    }
  }
}

export async function verifyCrossBucketIsolation(params: {
  devClient: S3Client;
  devConfig: Pick<R2Config, "bucket">;
  prodClient: S3Client;
  prodConfig: Pick<R2Config, "bucket">;
  r2DevEnabled: boolean;
  customDomainEnabled: boolean;
}): Promise<CrossBucketIsolationResult> {
  if (params.devConfig.bucket === params.prodConfig.bucket) {
    throw new Error("Dev and prod R2 buckets must be distinct");
  }
  if (params.r2DevEnabled || params.customDomainEnabled) {
    throw new Error("r2.dev public URL and custom domain must remain disabled on production bucket");
  }

  // Positive checks: each token can access its own isolated bucket
  await params.devClient.send(new HeadBucketCommand({ Bucket: params.devConfig.bucket }));
  await params.prodClient.send(new HeadBucketCommand({ Bucket: params.prodConfig.bucket }));

  // Negative cross-bucket checks: each token MUST be denied (403) on the other bucket
  await assertDeniedOnBucket(params.prodClient, params.devConfig.bucket, "prod-token");
  await assertDeniedOnBucket(params.devClient, params.prodConfig.bucket, "dev-token");

  return {
    prodTokenDeniedOnDevBucket: true,
    devTokenDeniedOnProdBucket: true,
    prodTokenAllowedOnProdBucket: true,
    devTokenAllowedOnDevBucket: true,
    publicEndpointsDisabled: true,
  };
}
