import "server-only";
import { and, eq, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { mediaAssets, mediaUsageBuckets } from "../../db/schema.ts";
import {
  P0_MAX_MEDIA_CAPACITY_BYTES,
  POC_MAX_CLASS_A_PER_DAY,
  POC_MAX_CLASS_B_PER_DAY,
} from "./r2-storage.ts";

export const GLOBAL_MEDIA_SCOPE = "global:p0_media";

export function dailyScopeKey(now: Date = new Date()): string {
  return `daily:${now.toISOString().slice(0, 10)}`;
}

export type PersistentQuotaLimits = {
  maxCapacityBytes: number;
  maxClassAOps: number;
  maxClassBOps: number;
};

export const DEFAULT_PERSISTENT_QUOTA_LIMITS: PersistentQuotaLimits = {
  maxCapacityBytes: P0_MAX_MEDIA_CAPACITY_BYTES,
  maxClassAOps: POC_MAX_CLASS_A_PER_DAY,
  maxClassBOps: POC_MAX_CLASS_B_PER_DAY,
};

type DbExecutor = Pick<NodePgDatabase, "execute" | "select" | "update" | "insert">;

export class MediaQuotaError extends Error {
  constructor(readonly code: "QUOTA_EXCEEDED") {
    super(code);
  }
}

export class AccountingInconsistencyError extends Error {
  constructor(message: string) {
    super(message);
  }
}

async function ensureBucketRow(tx: DbExecutor, scopeKey: string, now: Date) {
  await tx
    .insert(mediaUsageBuckets)
    .values({ scopeKey, usedBytes: 0, reservedBytes: 0, classAOps: 0, classBOps: 0, updatedAt: now })
    .onConflictDoNothing({ target: mediaUsageBuckets.scopeKey });
}

/**
 * Atomically reserve storage bytes and daily Class A/B operations in PostgreSQL.
 * Safe across serverless instances and restarts; fails closed with MediaQuotaError.
 */
export async function reserveMediaQuota(
  tx: DbExecutor,
  params: {
    reserveBytes: number;
    classAOps: number;
    classBOps?: number;
    limits?: PersistentQuotaLimits;
    now?: Date;
  },
): Promise<void> {
  const now = params.now ?? new Date();
  const limits = params.limits ?? DEFAULT_PERSISTENT_QUOTA_LIMITS;
  const dailyKey = dailyScopeKey(now);

  await ensureBucketRow(tx, GLOBAL_MEDIA_SCOPE, now);
  await ensureBucketRow(tx, dailyKey, now);

  const globalRes = await tx.execute<{ scope_key: string }>(sql`
    UPDATE "media_usage_buckets"
    SET "reserved_bytes" = "reserved_bytes" + ${params.reserveBytes}::bigint,
        "updated_at" = ${now}
    WHERE "scope_key" = ${GLOBAL_MEDIA_SCOPE}
      AND ("used_bytes" + "reserved_bytes" + ${params.reserveBytes}::bigint) <= ${limits.maxCapacityBytes}::bigint
    RETURNING "scope_key"
  `);
  if (globalRes.rows.length !== 1) {
    throw new MediaQuotaError("QUOTA_EXCEEDED");
  }

  const addA = params.classAOps;
  const addB = params.classBOps ?? 0;
  const dailyRes = await tx.execute<{ scope_key: string }>(sql`
    UPDATE "media_usage_buckets"
    SET "class_a_ops" = "class_a_ops" + ${addA}::integer,
        "class_b_ops" = "class_b_ops" + ${addB}::integer,
        "updated_at" = ${now}
    WHERE "scope_key" = ${dailyKey}
      AND ("class_a_ops" + ${addA}::integer) <= ${limits.maxClassAOps}::integer
      AND ("class_b_ops" + ${addB}::integer) <= ${limits.maxClassBOps}::integer
    RETURNING "scope_key"
  `);
  if (dailyRes.rows.length !== 1) {
    throw new MediaQuotaError("QUOTA_EXCEEDED");
  }
}

/**
 * Record Class A/B operations persistently for retries, reads, cleanup, or failed finalize attempts.
 */
export async function recordDailyR2Ops(
  db: NodePgDatabase,
  params: { classAOps?: number; classBOps?: number; limits?: PersistentQuotaLimits; enforceLimit?: boolean; now?: Date },
): Promise<void> {
  const now = params.now ?? new Date();
  const limits = params.limits ?? DEFAULT_PERSISTENT_QUOTA_LIMITS;
  const dailyKey = dailyScopeKey(now);
  const addA = params.classAOps ?? 0;
  const addB = params.classBOps ?? 0;
  if (addA === 0 && addB === 0) return;

  await db.transaction(async (tx) => {
    await ensureBucketRow(tx, dailyKey, now);
    if (params.enforceLimit === false) {
      await tx.execute(sql`
        UPDATE "media_usage_buckets"
        SET "class_a_ops" = "class_a_ops" + ${addA}::integer,
            "class_b_ops" = "class_b_ops" + ${addB}::integer,
            "updated_at" = ${now}
        WHERE "scope_key" = ${dailyKey}
      `);
      return;
    }
    const res = await tx.execute<{ scope_key: string }>(sql`
      UPDATE "media_usage_buckets"
      SET "class_a_ops" = "class_a_ops" + ${addA}::integer,
          "class_b_ops" = "class_b_ops" + ${addB}::integer,
          "updated_at" = ${now}
      WHERE "scope_key" = ${dailyKey}
        AND ("class_a_ops" + ${addA}::integer) <= ${limits.maxClassAOps}::integer
        AND ("class_b_ops" + ${addB}::integer) <= ${limits.maxClassBOps}::integer
      RETURNING "scope_key"
    `);
    if (res.rows.length !== 1) {
      throw new MediaQuotaError("QUOTA_EXCEEDED");
    }
  });
}

export async function commitFinalizedBytes(
  tx: DbExecutor,
  params: {
    reservedBytes: number;
    actualFinalBytes: number;
    limits?: PersistentQuotaLimits;
    now?: Date;
  },
): Promise<void> {
  const now = params.now ?? new Date();
  const limits = params.limits ?? DEFAULT_PERSISTENT_QUOTA_LIMITS;
  await ensureBucketRow(tx, GLOBAL_MEDIA_SCOPE, now);

  const res = await tx.execute<{ scope_key: string }>(sql`
    UPDATE "media_usage_buckets"
    SET "reserved_bytes" = "reserved_bytes" - ${params.reservedBytes}::bigint,
        "used_bytes" = "used_bytes" + ${params.actualFinalBytes}::bigint,
        "updated_at" = ${now}
    WHERE "scope_key" = ${GLOBAL_MEDIA_SCOPE}
      AND ("reserved_bytes" - ${params.reservedBytes}::bigint) >= 0
      AND ("used_bytes" + "reserved_bytes" - ${params.reservedBytes}::bigint + ${params.actualFinalBytes}::bigint) <= ${limits.maxCapacityBytes}::bigint
    RETURNING "scope_key"
  `);
  if (res.rows.length !== 1) {
    throw new AccountingInconsistencyError("Quota commit failed capacity or reservation invariant");
  }
}

export async function releaseReservedBytes(tx: DbExecutor, reservedBytes: number, now: Date = new Date()): Promise<void> {
  if (reservedBytes <= 0) return;
  const res = await tx.execute<{ scope_key: string }>(sql`
    UPDATE "media_usage_buckets"
    SET "reserved_bytes" = "reserved_bytes" - ${reservedBytes}::bigint,
        "updated_at" = ${now}
    WHERE "scope_key" = ${GLOBAL_MEDIA_SCOPE}
      AND ("reserved_bytes" - ${reservedBytes}::bigint) >= 0
    RETURNING "scope_key"
  `);
  if (res.rows.length !== 1) {
    throw new AccountingInconsistencyError("Reserved bytes underflow");
  }
}

export async function releaseUsedBytes(tx: DbExecutor, usedBytes: number, now: Date = new Date()): Promise<void> {
  if (usedBytes <= 0) return;
  const res = await tx.execute<{ scope_key: string }>(sql`
    UPDATE "media_usage_buckets"
    SET "used_bytes" = "used_bytes" - ${usedBytes}::bigint,
        "updated_at" = ${now}
    WHERE "scope_key" = ${GLOBAL_MEDIA_SCOPE}
      AND ("used_bytes" - ${usedBytes}::bigint) >= 0
    RETURNING "scope_key"
  `);
  if (res.rows.length !== 1) {
    throw new AccountingInconsistencyError("Used bytes underflow");
  }
}

/**
 * Race-safe reconciliation of expired pending upload reservations (F-05, F-10):
 * Only the transaction that transitions each pending row releases its exact reserved_bytes.
 */
export async function reconcileExpiredMediaReservations(db: NodePgDatabase, now: Date = new Date()): Promise<number> {
  return db.transaction(async (tx) => {
    const locked = await tx.execute<{ id: string; reserved_bytes: string }>(sql`
      SELECT "id", "reserved_bytes"::text
      FROM "media_assets"
      WHERE "verification_status" = 'pending' AND "grant_expires_at" < ${now}
      FOR UPDATE SKIP LOCKED
    `);
    if (locked.rows.length === 0) return 0;

    let totalReleased = 0;
    for (const row of locked.rows) {
      const updated = await tx
        .update(mediaAssets)
        .set({
          verificationStatus: "orphan",
          reservedBytes: 0,
          lockVersion: sql`${mediaAssets.lockVersion} + 1`,
          updatedAt: now,
        })
        .where(and(eq(mediaAssets.id, row.id), eq(mediaAssets.verificationStatus, "pending")))
        .returning({ id: mediaAssets.id });
      if (updated.length === 1) {
        totalReleased += Number(row.reserved_bytes);
      }
    }

    if (totalReleased > 0) {
      await releaseReservedBytes(tx, totalReleased, now);
    }
    return locked.rows.length;
  });
}
