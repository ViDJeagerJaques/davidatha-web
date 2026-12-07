import { hashPassword, verifyPassword } from "better-auth/crypto";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { account, session, verification } from "../../db/auth-schema.ts";
import { recordSecurityAudit } from "./audit-log.ts";
import { authLock } from "./auth-http.ts";
import type { AuthConfig } from "./auth-policy.ts";
import { validatePasswordPolicy } from "./password-policy.ts";

export type AdminSessionSummary = {
  id: string;
  createdAt: string;
  expiresAt: string;
  secondFactorAt: string | null;
  isCurrent: boolean;
};

export async function listAdminSessions(
  db: NodePgDatabase,
  userId: string,
  currentSessionId: string,
): Promise<AdminSessionSummary[]> {
  const rows = await db
    .select({
      id: session.id,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      secondFactorAt: session.secondFactorAt,
    })
    .from(session)
    .where(eq(session.userId, userId))
    .orderBy(desc(session.createdAt));

  return rows.map((row) => ({
    id: row.id,
    createdAt: row.createdAt.toISOString(),
    expiresAt: row.expiresAt.toISOString(),
    secondFactorAt: row.secondFactorAt ? row.secondFactorAt.toISOString() : null,
    isCurrent: row.id === currentSessionId,
  }));
}

export async function revokeOtherAdminSessions(params: {
  db: NodePgDatabase;
  userId: string;
  currentSessionId: string;
  requestId: string;
}): Promise<{ ok: true; revokedCount: number } | { ok: false; code: "SESSION_REVOKE_FAILED"; status: 503 }> {
  try {
    const revokedCount = await params.db.transaction(async (tx) => {
      const deleted = await tx
        .delete(session)
        .where(and(eq(session.userId, params.userId), ne(session.id, params.currentSessionId)))
        .returning({ id: session.id });

      await recordSecurityAudit(tx, {
        actorRef: params.userId,
        action: "auth.session_revoke",
        targetRef: params.userId,
        requestId: params.requestId,
        outcome: "success",
        metadata: { revokedCount: deleted.length, scope: "other_sessions" },
      });

      return deleted.length;
    });
    return { ok: true, revokedCount };
  } catch {
    return { ok: false, code: "SESSION_REVOKE_FAILED", status: 503 };
  }
}

export type ChangePasswordResult =
  | { ok: true; clearCookies: string[] }
  | {
      ok: false;
      code:
        | "INVALID_INPUT"
        | "INVALID_PASSWORD_LENGTH"
        | "PASSWORD_TOO_LARGE_BYTES"
        | "PASSWORD_UNCHANGED"
        | "INVALID_CURRENT_PASSWORD"
        | "AUTH_UNAVAILABLE";
      status: 400 | 401 | 503;
    };

function buildClearedAuthCookies(config: AuthConfig): string[] {
  const prefix = `davidatha-${config.environment}`;
  const secure = config.origin.startsWith("https://") ? "; Secure" : "";
  return [
    `${prefix}.session_token=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`,
    `${prefix}.two_factor=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`,
  ];
}

/**
 * Change administrator password (OP-014 / FR-175 / SEC-03 / SEC-04).
 * Caller must already have verified FullAdmin + fresh second-factor + rate limit.
 * Atomically updates credential hash, revokes ALL sessions and active challenges,
 * preserves valid TOTP enrollment, and writes an immutable security audit log.
 */
export async function changeAdminPassword(params: {
  db: NodePgDatabase;
  config: AuthConfig;
  userId: string;
  currentPassword: string;
  newPassword: string;
  requestId: string;
}): Promise<ChangePasswordResult> {
  if (typeof params.currentPassword !== "string" || params.currentPassword.length === 0) {
    return { ok: false, code: "INVALID_INPUT", status: 400 };
  }
  const policyCheck = validatePasswordPolicy(params.newPassword, params.currentPassword);
  if (!policyCheck.ok) {
    return { ok: false, code: policyCheck.code, status: 400 };
  }

  try {
    return await params.db.transaction(async (tx) => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(${authLock})`);

      const [credentialAccount] = await tx
        .select({ id: account.id, password: account.password })
        .from(account)
        .where(and(eq(account.userId, params.userId), eq(account.providerId, "credential")))
        .limit(1);

      if (!credentialAccount?.password) {
        return { ok: false, code: "AUTH_UNAVAILABLE", status: 503 } as const;
      }

      const validCurrent = await verifyPassword({
        hash: credentialAccount.password,
        password: params.currentPassword,
      });

      if (!validCurrent) {
        await recordSecurityAudit(tx, {
          actorRef: params.userId,
          action: "auth.change_password",
          targetRef: params.userId,
          requestId: params.requestId,
          outcome: "failure",
          metadata: { reason: "invalid_current_password" },
        });
        return { ok: false, code: "INVALID_CURRENT_PASSWORD", status: 401 } as const;
      }

      const nextHash = await hashPassword(params.newPassword);
      const updated = await tx
        .update(account)
        .set({ password: nextHash, updatedAt: new Date() })
        .where(and(eq(account.id, credentialAccount.id), eq(account.userId, params.userId)))
        .returning({ id: account.id });

      if (updated.length !== 1) {
        throw new Error("Credential update failed");
      }

      // SEC-03: revoke all sessions (including current) and active challenges; preserve two_factor enrollment.
      await tx.delete(session).where(eq(session.userId, params.userId));
      await tx.delete(verification);

      await recordSecurityAudit(tx, {
        actorRef: params.userId,
        action: "auth.change_password",
        targetRef: params.userId,
        requestId: params.requestId,
        outcome: "success",
        metadata: { sessionsRevoked: "all", mfaPreserved: true },
      });

      return { ok: true, clearCookies: buildClearedAuthCookies(params.config) } as const;
    });
  } catch {
    return { ok: false, code: "AUTH_UNAVAILABLE", status: 503 };
  }
}
