import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { planManualRetentionCleanup } from "../../src/lib/server/backup-service.ts";
import { assertLogsRedacted, OD04_RETENTION_POLICIES } from "../../src/lib/server/maintenance-retention.ts";

describe("TASK-057 OD-04 manual retention policies and log redaction", () => {
  it("enforces official OD-04 retention periods without inventing new windows", () => {
    expect(OD04_RETENTION_POLICIES).toEqual({
      trashDays: 30,
      orphanDays: 7,
      stagingMinHours: 24,
      operationalLogDays: 30,
      securityAuditLogDays: 90,
      feedbackReviewDays: 90,
      idempotencyLedgerDays: 30,
      backupKeepVerifiedCount: 3,
    });
  });

  it("detects unredacted secret or connection string patterns in operational logs", () => {
    expect(assertLogsRedacted(['{"backupId":"b1","outcome":"success"}'])).toBe(true);
    expect(assertLogsRedacted(['{"dsn":"postgresql://user:pass@127.0.0.1:5432/db"}'])).toBe(false);
    expect(assertLogsRedacted(['{"key":"BACKUP_ENCRYPTION_KEY=abc"}'])).toBe(false);
    expect(assertLogsRedacted(['{"key":"R2_ACCESS_KEY_ID=abc"}'])).toBe(false);
    expect(assertLogsRedacted(['{"auth":"BETTER_AUTH_SECRET=xyz"}'])).toBe(false);
    expect(assertLogsRedacted(['{"url":"https://bucket.r2.cloudflarestorage.com/obj?X-Amz-Signature=deadbeef"}'])).toBe(false);
  });

  it("never marks valid backups eligible before 3 newer verified replacements exist", () => {
    const onlyTwo = planManualRetentionCleanup([
      { backupId: "b1", createdAt: "2026-12-08T02:00:00Z", verified: true },
      { backupId: "b2", createdAt: "2026-12-09T02:00:00Z", verified: true },
      { backupId: "b3-unverified", createdAt: "2026-12-10T02:00:00Z", verified: false },
    ]);
    expect(onlyTwo.keepIds).toEqual(["b2", "b1"]);
    expect(onlyTwo.eligibleForManualDeleteIds).toEqual([]);
  });
});
