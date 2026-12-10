import { desc } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { auditLogs } from "../../db/schema.ts";

export const AUDIT_RETENTION_DAYS = 90; // OD-04

export const AUDIT_ACTIONS = [
  "auth.sign_in",
  "auth.verify_totp",
  "auth.verify_backup_code",
  "auth.two_factor_enable",
  "auth.sign_out",
  "auth.change_password",
  "auth.session_revoke",
  "settings.feature_flags_update",
  "cms.draft_create",
  "cms.draft_update",
  "cms.lifecycle",
  "cms.profile_save",
  "cms.now_save",
  "rate_limit.exceeded",
  "media.authorize_upload",
  "media.finalize_upload",
  "media.attach",
  "media.replace",
  "media.reconcile_orphan",
  "media.access_admin",
  "backup.create",
  "backup.verify",
  "backup.restore_drill",
  "backup.promote_approve",
  "backup.retention_cleanup",
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];
export type AuditOutcome = "success" | "failure";

const SENSITIVE_KEY_PATTERN =
  /pass(word)?|secret|token|otp|totp|code|backup|recovery|cookie|auth|credential|signed_?url|dsn|key|ip(_address)?|email/i;

/** Recursively strip sensitive keys and truncate long strings so secrets never enter audit_logs. */
export function sanitizeAuditMetadata(input: Record<string, unknown> | undefined): Record<string, unknown> {
  if (!input) return {};
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) continue;
    if (value === null || typeof value === "boolean" || typeof value === "number") {
      sanitized[key] = value;
    } else if (typeof value === "string") {
      sanitized[key] = value.slice(0, 128);
    } else if (Array.isArray(value)) {
      sanitized[key] = value
        .slice(0, 20)
        .filter((item) => typeof item === "string" || typeof item === "number" || typeof item === "boolean")
        .map((item) => (typeof item === "string" ? item.slice(0, 64) : item));
    }
  }
  return sanitized;
}

export type AuditEventInput = {
  actorRef?: string | null;
  action: AuditAction;
  targetRef?: string | null;
  requestId?: string | null;
  outcome: AuditOutcome;
  metadata?: Record<string, unknown>;
};

type DbExecutor = Pick<NodePgDatabase, "insert">;

/**
 * Append a sanitized security audit record (INSERT-only for runtime role).
 * Callers performing critical mutations should pass their active transaction so
 * audit failure aborts the mutation rather than claiming false success.
 */
export async function recordSecurityAudit(db: DbExecutor, event: AuditEventInput): Promise<void> {
  await db.insert(auditLogs).values({
    actorRef: event.actorRef ?? null,
    action: event.action,
    targetRef: event.targetRef ?? null,
    requestId: event.requestId ?? null,
    outcome: event.outcome,
    metadata: {
      ...sanitizeAuditMetadata(event.metadata),
      retentionDays: AUDIT_RETENTION_DAYS,
    },
  });
}

export async function listRecentSecurityAudits(db: NodePgDatabase, limit = 50) {
  const bounded = Math.max(1, Math.min(limit, 100));
  return db
    .select({
      id: auditLogs.id,
      actorRef: auditLogs.actorRef,
      action: auditLogs.action,
      targetRef: auditLogs.targetRef,
      requestId: auditLogs.requestId,
      outcome: auditLogs.outcome,
      metadata: auditLogs.metadata,
      createdAt: auditLogs.createdAt,
    })
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(bounded);
}
