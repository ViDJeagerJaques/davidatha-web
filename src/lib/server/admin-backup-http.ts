import { randomUUID } from "node:crypto";
import { and, desc, eq, inArray } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { auditLogs, websiteSettings } from "../../db/schema.ts";
import { recordSecurityAudit } from "./audit-log.ts";
import type { AuthConfig } from "./auth-policy.ts";
import { requireFullAdmin, verifySameOriginMutation } from "./authorization.ts";
import { BACKUP_RETENTION_VERIFIED_COUNT } from "./backup-service.ts";

const respond = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

const BACKUP_AUDIT_ACTIONS = [
  "backup.create",
  "backup.verify",
  "backup.restore_drill",
  "backup.promote_approve",
  "backup.retention_cleanup",
] as const;

export async function adminBackupRequest(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
): Promise<Response> {
  const requestId = randomUUID();

  if (request.method === "GET") {
    const auth = await requireFullAdmin(request.headers, db, config);
    if (!auth.ok) {
      return respond({ ok: false, error: { code: auth.code, requestId } }, auth.status);
    }

    try {
      const [holdRows, audits] = await Promise.all([
        db
          .select({ value: websiteSettings.value, updatedAt: websiteSettings.updatedAt })
          .from(websiteSettings)
          .where(eq(websiteSettings.settingKey, "distribution_hold"))
          .limit(1),
        db
          .select({
            id: auditLogs.id,
            action: auditLogs.action,
            targetRef: auditLogs.targetRef,
            outcome: auditLogs.outcome,
            metadata: auditLogs.metadata,
            createdAt: auditLogs.createdAt,
          })
          .from(auditLogs)
          .where(inArray(auditLogs.action, [...BACKUP_AUDIT_ACTIONS]))
          .orderBy(desc(auditLogs.createdAt))
          .limit(20),
      ]);

      const holdVal = holdRows[0]?.value as { active?: unknown; reason?: unknown; backupId?: unknown } | undefined;
      const distributionHoldActive = typeof holdVal?.active === "boolean" ? holdVal.active : null;

      return respond({
        ok: true,
        data: {
          actor: { email: auth.actor.email, fresh: auth.actor.fresh },
          distributionHold: {
            active: distributionHoldActive,
            reason: typeof holdVal?.reason === "string" ? holdVal.reason : null,
            backupId: typeof holdVal?.backupId === "string" ? holdVal.backupId : null,
            updatedAt: holdRows[0]?.updatedAt?.toISOString() ?? null,
          },
          policy: {
            rpoHours: 24,
            estimatedRtoHours: 4,
            estimatedRtoVerified: false,
            retentionVerifiedCount: BACKUP_RETENTION_VERIFIED_COUNT,
          },
          recentAudits: audits.map((entry) => ({
            id: entry.id,
            action: entry.action,
            targetRef: entry.targetRef,
            outcome: entry.outcome,
            metadata: entry.metadata,
            createdAt: entry.createdAt.toISOString(),
          })),
        },
      });
    } catch {
      return respond({ ok: false, error: { code: "BACKUP_STATUS_UNAVAILABLE", requestId } }, 503);
    }
  }

  const originError = verifySameOriginMutation(request, config.origin);
  if (originError && !originError.ok) {
    return respond({ ok: false, error: { code: originError.code, requestId } }, originError.status);
  }

  let data: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 4096) {
      return respond({ ok: false, error: { code: "INVALID_INPUT", requestId } }, 413);
    }
    data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return respond({ ok: false, error: { code: "INVALID_INPUT", requestId } }, 400);
    }
  } catch {
    return respond({ ok: false, error: { code: "INVALID_INPUT", requestId } }, 400);
  }

  // REV-29: Persetujuan & promosi restore melalui CMS wajib fresh reauthentication FullAdmin.
  const auth = await requireFullAdmin(request.headers, db, config, { requireFresh: true });
  if (!auth.ok) {
    return respond({ ok: false, error: { code: auth.code, requestId } }, auth.status);
  }

  const action = data.action;
  if (action === "approve-promotion") {
    const ownerApproved = data.ownerApproved === true;
    const privacyReconciled = data.privacyReconciled === true;
    const backupId = typeof data.backupId === "string" ? data.backupId.trim() : "";

    if (!ownerApproved || !privacyReconciled || !backupId || backupId.length > 128) {
      return respond(
        {
          ok: false,
          error: {
            code: "PROMOTION_APPROVAL_INCOMPLETE",
            message: "Owner approval, privacy reconciliation, and backupId are required",
            requestId,
          },
        },
        400,
      );
    }

    try {
      const [drillAudit] = await db
        .select({ id: auditLogs.id })
        .from(auditLogs)
        .where(
          and(
            eq(auditLogs.action, "backup.restore_drill"),
            eq(auditLogs.targetRef, backupId),
            eq(auditLogs.outcome, "success"),
          ),
        )
        .limit(1);

      if (!drillAudit) {
        return respond(
          {
            ok: false,
            error: {
              code: "RESTORE_DRILL_AUDIT_REQUIRED",
              message: "Verified backup.restore_drill audit record is required before promotion approval",
              requestId,
            },
          },
          409,
        );
      }

      const now = new Date();
      const nextHold = {
        active: false,
        reason: "owner_approved_promotion",
        backupId,
        releasedAt: now.toISOString(),
      };

      await db.transaction(async (tx) => {
        await tx
          .insert(websiteSettings)
          .values({
            settingKey: "distribution_hold",
            value: nextHold,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: websiteSettings.settingKey,
            set: { value: nextHold, updatedAt: now },
          });

        await recordSecurityAudit(tx, {
          actorRef: auth.actor.userId,
          action: "backup.promote_approve",
          targetRef: backupId,
          requestId,
          outcome: "success",
          metadata: { ownerApproved: true, privacyReconciled: true, holdActive: false },
        });
      });

      return respond({
        ok: true,
        data: { distributionHoldActive: false, backupId, releasedAt: now.toISOString() },
      });
    } catch {
      return respond({ ok: false, error: { code: "PROMOTION_FAILED", requestId } }, 503);
    }
  }

  if (action === "activate-hold") {
    try {
      const now = new Date();
      const nextHold = {
        active: true,
        reason: "manual_hold",
        activatedAt: now.toISOString(),
      };
      await db.transaction(async (tx) => {
        await tx
          .insert(websiteSettings)
          .values({
            settingKey: "distribution_hold",
            value: nextHold,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: websiteSettings.settingKey,
            set: { value: nextHold, updatedAt: now },
          });

        await recordSecurityAudit(tx, {
          actorRef: auth.actor.userId,
          action: "backup.promote_approve",
          targetRef: "distribution_hold",
          requestId,
          outcome: "success",
          metadata: { holdActive: true },
        });
      });
      return respond({
        ok: true,
        data: { distributionHoldActive: true, activatedAt: now.toISOString() },
      });
    } catch {
      return respond({ ok: false, error: { code: "HOLD_UPDATE_FAILED", requestId } }, 503);
    }
  }

  return respond({ ok: false, error: { code: "UNKNOWN_ACTION", requestId } }, 400);
}
