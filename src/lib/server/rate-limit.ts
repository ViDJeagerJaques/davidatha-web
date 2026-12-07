import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { rateLimit } from "../../db/auth-schema.ts";

export type RateLimitedOperation =
  | "sign_in"
  | "sign_in_flood"
  | "verify_totp"
  | "verify_totp_flood"
  | "verify_backup_code"
  | "verify_backup_code_flood"
  | "two_factor_enable"
  | "change_password"
  | "admin_settings_mutation";

export type RateLimitPolicy = {
  maxAttempts: number;
  windowSeconds: number;
};

/**
 * Initial per-operation rate limit policies (SEC-07).
 * Time-windowed counters prevent permanent account lockout while throttling brute-force attempts.
 */
export const RATE_LIMIT_POLICIES: Readonly<Record<RateLimitedOperation, RateLimitPolicy>> = {
  sign_in: { maxAttempts: 5, windowSeconds: 15 * 60 },
  sign_in_flood: { maxAttempts: 20, windowSeconds: 15 * 60 },
  verify_totp: { maxAttempts: 5, windowSeconds: 15 * 60 },
  verify_totp_flood: { maxAttempts: 20, windowSeconds: 15 * 60 },
  verify_backup_code: { maxAttempts: 5, windowSeconds: 15 * 60 },
  verify_backup_code_flood: { maxAttempts: 20, windowSeconds: 15 * 60 },
  two_factor_enable: { maxAttempts: 5, windowSeconds: 15 * 60 },
  change_password: { maxAttempts: 5, windowSeconds: 15 * 60 },
  admin_settings_mutation: { maxAttempts: 20, windowSeconds: 15 * 60 },
};

export type RateLimitDecision =
  | { allowed: true; remaining: number; resetAtMs: number }
  | { allowed: false; code: "RATE_LIMITED"; status: 429; retryAfterSeconds: number }
  | { allowed: false; code: "RATE_LIMIT_UNAVAILABLE"; status: 503 };

function bucketKey(operation: RateLimitedOperation, identityBucket: string): string {
  return `${operation}:${identityBucket}`;
}

/**
 * Check whether an operation bucket is currently throttled without incrementing it.
 * Fails closed (503) when storage is unavailable.
 */
export async function checkRateLimit(
  db: NodePgDatabase,
  operation: RateLimitedOperation,
  identityBucket: string,
  nowMs: number = Date.now(),
): Promise<RateLimitDecision> {
  const policy = RATE_LIMIT_POLICIES[operation];
  const windowMs = policy.windowSeconds * 1000;
  const key = bucketKey(operation, identityBucket);

  try {
    const [row] = await db
      .select({ count: rateLimit.count, lastRequest: rateLimit.lastRequest })
      .from(rateLimit)
      .where(eq(rateLimit.key, key))
      .limit(1);

    if (!row || nowMs - row.lastRequest >= windowMs) {
      return { allowed: true, remaining: policy.maxAttempts, resetAtMs: nowMs + windowMs };
    }

    const resetAtMs = row.lastRequest + windowMs;
    if (row.count >= policy.maxAttempts) {
      return {
        allowed: false,
        code: "RATE_LIMITED",
        status: 429,
        retryAfterSeconds: Math.max(1, Math.ceil((resetAtMs - nowMs) / 1000)),
      };
    }

    return { allowed: true, remaining: Math.max(0, policy.maxAttempts - row.count), resetAtMs };
  } catch {
    return { allowed: false, code: "RATE_LIMIT_UNAVAILABLE", status: 503 };
  }
}

/**
 * Atomically increment a PostgreSQL-backed rate limit bucket.
 * Consistent across instances, resets automatically after windowSeconds (no permanent lockout),
 * and fails closed (503) when storage is unavailable.
 */
export async function consumeRateLimit(
  db: NodePgDatabase,
  operation: RateLimitedOperation,
  identityBucket: string,
  nowMs: number = Date.now(),
): Promise<RateLimitDecision> {
  const policy = RATE_LIMIT_POLICIES[operation];
  const windowMs = policy.windowSeconds * 1000;
  const key = bucketKey(operation, identityBucket);
  const rowId = randomUUID();

  try {
    const result = await db.execute<{ count: number; last_request: string | number }>(sql`
      INSERT INTO "rate_limit" ("id", "key", "count", "last_request")
      VALUES (${rowId}, ${key}, 1, ${nowMs})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE
          WHEN (${nowMs}::bigint - "rate_limit"."last_request") >= ${windowMs}::bigint THEN 1
          ELSE "rate_limit"."count" + 1
        END,
        "last_request" = CASE
          WHEN (${nowMs}::bigint - "rate_limit"."last_request") >= ${windowMs}::bigint THEN ${nowMs}::bigint
          ELSE "rate_limit"."last_request"
        END
      RETURNING "count", "last_request"
    `);

    const row = result.rows[0];
    if (!row) {
      return { allowed: false, code: "RATE_LIMIT_UNAVAILABLE", status: 503 };
    }

    const count = Number(row.count);
    const windowStartMs = Number(row.last_request);
    const resetAtMs = windowStartMs + windowMs;

    if (count > policy.maxAttempts) {
      const retryAfterSeconds = Math.max(1, Math.ceil((resetAtMs - nowMs) / 1000));
      return { allowed: false, code: "RATE_LIMITED", status: 429, retryAfterSeconds };
    }

    return {
      allowed: true,
      remaining: Math.max(0, policy.maxAttempts - count),
      resetAtMs,
    };
  } catch {
    return { allowed: false, code: "RATE_LIMIT_UNAVAILABLE", status: 503 };
  }
}

/** Reset a rate limit bucket (e.g. failed-attempt counter after successful authentication). */
export async function resetRateLimit(
  db: NodePgDatabase,
  operation: RateLimitedOperation,
  identityBucket: string,
): Promise<void> {
  await db.delete(rateLimit).where(eq(rateLimit.key, bucketKey(operation, identityBucket)));
}
