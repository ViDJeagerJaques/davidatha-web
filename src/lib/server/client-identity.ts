import { createHash } from "node:crypto";
import { isIP } from "node:net";

export type TrustedClientIdentityOptions = {
  /** Direct socket address supplied by the Node/server runtime, never from HTTP headers. */
  remoteAddress?: string | null;
  /** Explicit environment flag; only "vercel" trusts platform-injected x-vercel-forwarded-for. */
  trustedProxyPlatform?: string | undefined;
};

const FALLBACK_BUCKET = "untrusted-client-bucket";

/**
 * Derive a non-spoofable, privacy-safe client identity key for rate limiting.
 * Never trusts client-supplied X-Forwarded-For or X-Real-IP headers (SEC-06).
 */
export function resolveClientIdentityBucket(
  headers: Headers,
  options: TrustedClientIdentityOptions = {},
): string {
  let rawIdentity: string | null = null;

  if (options.trustedProxyPlatform === "vercel") {
    const platformIp = headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
    if (platformIp && isIP(platformIp) !== 0) {
      rawIdentity = platformIp;
    }
  }

  if (!rawIdentity && options.remoteAddress && isIP(options.remoteAddress) !== 0) {
    rawIdentity = options.remoteAddress;
  }

  const source = rawIdentity ?? FALLBACK_BUCKET;
  return createHash("sha256").update(source).digest("hex").slice(0, 32);
}
