import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { verifyCrossBucketIsolation } from "../../src/lib/server/r2-isolation";
import { createR2Client, r2Environment } from "../../src/lib/server/r2-storage";

const hasCrossBucketCreds = Boolean(
  process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_BUCKET &&
    process.env.R2_PROD_ACCESS_KEY_ID &&
    process.env.R2_PROD_SECRET_ACCESS_KEY &&
    process.env.R2_PROD_BUCKET,
);

describe.skipIf(!hasCrossBucketCreds)("R2 cross-bucket IAM negative isolation", () => {
  it("rejects prod token on dev bucket, rejects dev token on prod bucket, and confirms public URLs disabled", async () => {
    const devConfig = r2Environment({
      APP_ENV: "development",
      R2_ACCOUNT_ID: process.env.R2_ACCOUNT_ID,
      R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID,
      R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY,
      R2_BUCKET: process.env.R2_BUCKET,
    });
    const prodConfig = r2Environment({
      APP_ENV: "production",
      VERCEL_ENV: "production",
      PRODUCTION_ISOLATION_VERIFIED: "true",
      R2_ACCOUNT_ID: process.env.R2_PROD_ACCOUNT_ID ?? process.env.R2_ACCOUNT_ID,
      R2_ACCESS_KEY_ID: process.env.R2_PROD_ACCESS_KEY_ID,
      R2_SECRET_ACCESS_KEY: process.env.R2_PROD_SECRET_ACCESS_KEY,
      R2_BUCKET: process.env.R2_PROD_BUCKET,
    });

    const devClient = createR2Client(devConfig);
    const prodClient = createR2Client(prodConfig);
    try {
      const result = await verifyCrossBucketIsolation({
        devClient,
        devConfig,
        prodClient,
        prodConfig,
        r2DevEnabled: process.env.R2_PROD_R2_DEV_ENABLED === "true",
        customDomainEnabled: process.env.R2_PROD_CUSTOM_DOMAIN_ENABLED === "true",
      });
      expect(result).toEqual({
        prodTokenDeniedOnDevBucket: true,
        devTokenDeniedOnProdBucket: true,
        prodTokenAllowedOnProdBucket: true,
        devTokenAllowedOnDevBucket: true,
        publicEndpointsDisabled: true,
      });
    } finally {
      devClient.destroy();
      prodClient.destroy();
    }
  });
});
