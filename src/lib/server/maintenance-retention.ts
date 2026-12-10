import "server-only";
import { inArray, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import {
  auditLogs,
  cmsMutationResults,
  contentItems,
  contentMedia,
  mediaAssets,
  mediaUsageBuckets,
  profileCertificates,
  profiles,
  projects,
} from "../../db/schema.ts";
import {
  detectMissedBackup,
  planManualRetentionCleanup,
  type BackupLedgerEntry,
  type StoredSnapshotRecord,
} from "./backup-service.ts";
import { validateEnvironment, type LocalEnvironment } from "./environment.ts";

export const OD04_RETENTION_POLICIES = {
  trashDays: 30,
  orphanDays: 7,
  stagingMinHours: 24,
  operationalLogDays: 30,
  securityAuditLogDays: 90,
  feedbackReviewDays: 90,
  idempotencyLedgerDays: 30,
  backupKeepVerifiedCount: 3,
} as const;

const SECRET_LEAK_PATTERN =
  /postgresql:\/\/|postgres:\/\/|-----BEGIN|AKIA[0-9A-Z]{16}|BACKUP_ENCRYPTION_KEY|BACKUP_MANIFEST_HMAC_KEY|R2_SECRET_ACCESS_KEY|R2_ACCESS_KEY_ID|BETTER_AUTH_SECRET|X-Amz-Signature/i;

export type DryRunCandidate = {
  category: "trash" | "orphan_media" | "staging_media" | "backup" | "idempotency_ledger" | "audit_log";
  id: string;
  state: string;
  eligible: boolean;
  reason: string;
  referenceCount: number;
  ageDays: number | null;
  estimatedReclaimBytes: number;
};

export type MaintenanceDryRunReport = {
  environment: LocalEnvironment;
  generatedAt: string;
  destructiveActionsExecuted: 0;
  trashCandidates: DryRunCandidate[];
  mediaCandidates: DryRunCandidate[];
  backupRetention: {
    keepIds: string[];
    eligibleForManualDeleteIds: string[];
    missedBackupCheck: ReturnType<typeof detectMissedBackup>;
  };
  quotaReconciliation: {
    storedUsedBytes: number;
    expectedUsedBytes: number;
    storedReservedBytes: number;
    expectedReservedBytes: number;
    consistent: boolean;
  };
  ledgerAndLogs: {
    idempotencyEligibleCount: number;
    auditLogsEligibleCount: number;
    operationalLogsRedacted: boolean;
  };
  feedbackPolicy: {
    activeInP0: false;
    retentionReviewDays: number;
  };
};

function diffDays(from: Date, to: Date): number {
  return Math.max(0, (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
}

export function assertLogsRedacted(lines: string[]): boolean {
  return lines.every((line) => !SECRET_LEAK_PATTERN.test(line));
}

export async function evaluateTrashRetentionDryRun(
  db: NodePgDatabase,
  now: Date = new Date(),
): Promise<DryRunCandidate[]> {
  const trashedRows = await db
    .select({
      id: contentItems.id,
      kind: contentItems.kind,
      publicationStatus: contentItems.publicationStatus,
      trashedAt: contentItems.trashedAt,
    })
    .from(contentItems)
    .where(inArray(contentItems.publicationStatus, ["trash"]));

  if (trashedRows.length === 0) return [];

  const mediaRefs = await db
    .select({
      contentId: contentMedia.contentId,
      total: sql<number>`count(*)::int`,
    })
    .from(contentMedia)
    .groupBy(contentMedia.contentId);
  const refMap = new Map(mediaRefs.map((row) => [row.contentId, Number(row.total)]));

  return trashedRows.map((row) => {
    const referenceCount = refMap.get(row.id) ?? 0;
    if (!row.trashedAt) {
      return {
        category: "trash",
        id: row.id,
        state: `${row.kind}:trash`,
        eligible: false,
        reason: "TRASH_AMBIGUOUS_TIMESTAMP_FAIL_CLOSED",
        referenceCount,
        ageDays: null,
        estimatedReclaimBytes: 0,
      };
    }
    const ageDays = Number(diffDays(row.trashedAt, now).toFixed(2));
    const eligible = ageDays >= OD04_RETENTION_POLICIES.trashDays;
    return {
      category: "trash",
      id: row.id,
      state: `${row.kind}:trash`,
      eligible,
      reason: eligible ? "TRASH_ELIGIBLE_30D_OD04" : "WITHIN_30D_TRASH_RETENTION",
      referenceCount,
      ageDays,
      estimatedReclaimBytes: 0,
    };
  });
}

export async function evaluateMediaRetentionDryRun(
  db: NodePgDatabase,
  now: Date = new Date(),
): Promise<{
  candidates: DryRunCandidate[];
  expectedUsedBytes: number;
  expectedReservedBytes: number;
}> {
  const [assets, cmRefs, coverRefs, certRefs, cvRefs] = await Promise.all([
    db
      .select({
        id: mediaAssets.id,
        objectKey: mediaAssets.objectKey,
        sizeBytes: mediaAssets.sizeBytes,
        reservedBytes: mediaAssets.reservedBytes,
        verificationStatus: mediaAssets.verificationStatus,
        grantExpiresAt: mediaAssets.grantExpiresAt,
        createdAt: mediaAssets.createdAt,
        updatedAt: mediaAssets.updatedAt,
      })
      .from(mediaAssets),
    db
      .select({ mediaId: contentMedia.mediaId, total: sql<number>`count(*)::int` })
      .from(contentMedia)
      .groupBy(contentMedia.mediaId),
    db
      .select({ mediaId: projects.coverMediaId, total: sql<number>`count(*)::int` })
      .from(projects)
      .where(sql`${projects.coverMediaId} is not null`)
      .groupBy(projects.coverMediaId),
    db
      .select({ mediaId: profileCertificates.evidenceId, total: sql<number>`count(*)::int` })
      .from(profileCertificates)
      .where(sql`${profileCertificates.evidenceId} is not null`)
      .groupBy(profileCertificates.evidenceId),
    db
      .select({ mediaId: profiles.cvMediaId, total: sql<number>`count(*)::int` })
      .from(profiles)
      .where(sql`${profiles.cvMediaId} is not null`)
      .groupBy(profiles.cvMediaId),
  ]);

  const refCountMap = new Map<string, number>();
  const addRefs = (rows: Array<{ mediaId: string | null; total: number }>) => {
    for (const row of rows) {
      if (!row.mediaId) continue;
      refCountMap.set(row.mediaId, (refCountMap.get(row.mediaId) ?? 0) + Number(row.total));
    }
  };
  addRefs(cmRefs);
  addRefs(coverRefs);
  addRefs(certRefs);
  addRefs(cvRefs);

  let expectedUsedBytes = 0;
  let expectedReservedBytes = 0;

  const candidates: DryRunCandidate[] = assets.map((asset) => {
    const referenceCount = refCountMap.get(asset.id) ?? 0;
    const sizeBytes = Number(asset.sizeBytes);
    const reservedBytes = Number(asset.reservedBytes);

    if (asset.verificationStatus === "verified" || asset.verificationStatus === "orphan") {
      expectedUsedBytes += sizeBytes;
    }
    if (asset.verificationStatus === "pending") {
      expectedReservedBytes += reservedBytes;
    }

    if (asset.verificationStatus === "verified") {
      return {
        category: "orphan_media",
        id: asset.id,
        state: "verified",
        eligible: false,
        reason: referenceCount > 0 ? "IN_USE_REFERENCED" : "VERIFIED_UNREFERENCED_REVIEW",
        referenceCount,
        ageDays: Number(diffDays(asset.updatedAt, now).toFixed(2)),
        estimatedReclaimBytes: 0,
      };
    }

    if (asset.verificationStatus === "pending") {
      const ageHours = (now.getTime() - asset.createdAt.getTime()) / (1000 * 60 * 60);
      const ageDays = Number((ageHours / 24).toFixed(2));
      if (asset.objectKey) {
        return {
          category: "staging_media",
          id: asset.id,
          state: "pending",
          eligible: false,
          reason: "STAGING_AMBIGUOUS_FINAL_KEY_FAIL_CLOSED",
          referenceCount,
          ageDays,
          estimatedReclaimBytes: 0,
        };
      }
      if (referenceCount > 0) {
        return {
          category: "staging_media",
          id: asset.id,
          state: "pending",
          eligible: false,
          reason: "STAGING_STILL_REFERENCED_FAIL_CLOSED",
          referenceCount,
          ageDays,
          estimatedReclaimBytes: 0,
        };
      }
      const grantExpired = now.getTime() > asset.grantExpiresAt.getTime();
      const pastMinAge = ageHours >= OD04_RETENTION_POLICIES.stagingMinHours;
      const eligible = grantExpired && pastMinAge;
      return {
        category: "staging_media",
        id: asset.id,
        state: "pending",
        eligible,
        reason: eligible
          ? "STAGING_EXPIRED_24H_AND_GRANT_OD04"
          : "WITHIN_STAGING_24H_OR_ACTIVE_GRANT",
        referenceCount,
        ageDays,
        estimatedReclaimBytes: eligible ? reservedBytes : 0,
      };
    }

    // orphan atau rejected
    const ageDays = Number(diffDays(asset.updatedAt, now).toFixed(2));
    if (referenceCount > 0) {
      return {
        category: "orphan_media",
        id: asset.id,
        state: asset.verificationStatus,
        eligible: false,
        reason: "ORPHAN_STILL_REFERENCED_FAIL_CLOSED",
        referenceCount,
        ageDays,
        estimatedReclaimBytes: 0,
      };
    }
    const eligible = ageDays >= OD04_RETENTION_POLICIES.orphanDays;
    return {
      category: "orphan_media",
      id: asset.id,
      state: asset.verificationStatus,
      eligible,
      reason: eligible ? "ORPHAN_ELIGIBLE_7D_OD04" : "WITHIN_7D_ORPHAN_RETENTION",
      referenceCount,
      ageDays,
      estimatedReclaimBytes: eligible ? sizeBytes : 0,
    };
  });

  return { candidates, expectedUsedBytes, expectedReservedBytes };
}

/**
 * Execute read-only OD-04 maintenance dry-run on non-production database.
 * Zero mutations, zero deletions, fail-closed on ambiguous states.
 */
export async function runMaintenanceDryRun(params: {
  db: NodePgDatabase;
  environment: LocalEnvironment;
  now?: Date;
  snapshots?: StoredSnapshotRecord[];
  ledgerEntries?: BackupLedgerEntry[];
  operationalLogLines?: string[];
}): Promise<MaintenanceDryRunReport> {
  validateEnvironment(params.environment);
  const now = params.now ?? new Date();

  const [trashCandidates, mediaResult, bucketRows, ledgerEligibleRows, auditEligibleRows] =
    await Promise.all([
      evaluateTrashRetentionDryRun(params.db, now),
      evaluateMediaRetentionDryRun(params.db, now),
      params.db
        .select({
          usedBytes: mediaUsageBuckets.usedBytes,
          reservedBytes: mediaUsageBuckets.reservedBytes,
        })
        .from(mediaUsageBuckets)
        .where(sql`${mediaUsageBuckets.scopeKey} = 'global:p0_media'`)
        .limit(1),
      params.db
        .select({ total: sql<number>`count(*)::int` })
        .from(cmsMutationResults)
        .where(
          sql`${cmsMutationResults.createdAt} < ${new Date(now.getTime() - OD04_RETENTION_POLICIES.idempotencyLedgerDays * 86_400_000)}`,
        ),
      params.db
        .select({ total: sql<number>`count(*)::int` })
        .from(auditLogs)
        .where(
          sql`${auditLogs.createdAt} < ${new Date(now.getTime() - OD04_RETENTION_POLICIES.securityAuditLogDays * 86_400_000)}`,
        ),
    ]);

  const storedUsedBytes = Number(bucketRows[0]?.usedBytes ?? 0);
  const storedReservedBytes = Number(bucketRows[0]?.reservedBytes ?? 0);

  const backupRetentionPlan = planManualRetentionCleanup(
    params.snapshots ?? [],
    OD04_RETENTION_POLICIES.backupKeepVerifiedCount,
  );
  const missedBackupCheck = detectMissedBackup(params.ledgerEntries ?? [], now, 24);
  const ledgerLines = (params.ledgerEntries ?? []).map((entry) => JSON.stringify(entry));
  const operationalLogsRedacted = assertLogsRedacted([
    ...(params.operationalLogLines ?? []),
    ...ledgerLines,
  ]);

  return {
    environment: params.environment,
    generatedAt: now.toISOString(),
    destructiveActionsExecuted: 0,
    trashCandidates,
    mediaCandidates: mediaResult.candidates,
    backupRetention: {
      ...backupRetentionPlan,
      missedBackupCheck,
    },
    quotaReconciliation: {
      storedUsedBytes,
      expectedUsedBytes: mediaResult.expectedUsedBytes,
      storedReservedBytes,
      expectedReservedBytes: mediaResult.expectedReservedBytes,
      consistent:
        storedUsedBytes === mediaResult.expectedUsedBytes &&
        storedReservedBytes === mediaResult.expectedReservedBytes,
    },
    ledgerAndLogs: {
      idempotencyEligibleCount: Number(ledgerEligibleRows[0]?.total ?? 0),
      auditLogsEligibleCount: Number(auditEligibleRows[0]?.total ?? 0),
      operationalLogsRedacted,
    },
    feedbackPolicy: {
      activeInP0: false,
      retentionReviewDays: OD04_RETENTION_POLICIES.feedbackReviewDays,
    },
  };
}
