import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminBackupClient } from "@/components/admin/AdminBackupClient";
import { WorkspaceShell } from "@/components/shell/WorkspaceShell";
import { connectDatabase } from "@/db/connection";
import { authEnvironment } from "@/lib/server/auth-policy";
import { requireFullAdmin } from "@/lib/server/authorization";
import { eq, desc, inArray } from "drizzle-orm";
import { auditLogs, websiteSettings } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminBackupPage() {
  let config: ReturnType<typeof authEnvironment>;
  try {
    config = authEnvironment(process.env);
  } catch {
    redirect("/admin/login");
  }

  const connection = await connectDatabase();
  try {
    const auth = await requireFullAdmin(await headers(), connection.db, config);
    if (!auth.ok) {
      redirect("/admin/login");
    }

    const [holdRows, audits] = await Promise.all([
      connection.db
        .select({ value: websiteSettings.value, updatedAt: websiteSettings.updatedAt })
        .from(websiteSettings)
        .where(eq(websiteSettings.settingKey, "distribution_hold"))
        .limit(1),
      connection.db
        .select({
          id: auditLogs.id,
          action: auditLogs.action,
          targetRef: auditLogs.targetRef,
          outcome: auditLogs.outcome,
          createdAt: auditLogs.createdAt,
        })
        .from(auditLogs)
        .where(
          inArray(auditLogs.action, [
            "backup.create",
            "backup.verify",
            "backup.restore_drill",
            "backup.promote_approve",
            "backup.retention_cleanup",
          ]),
        )
        .orderBy(desc(auditLogs.createdAt))
        .limit(10),
    ]);

    const holdVal = holdRows[0]?.value as { active?: unknown; reason?: unknown; backupId?: unknown } | undefined;
    const initialState = {
      actorEmail: auth.actor.email,
      fresh: auth.actor.fresh,
      distributionHoldActive: typeof holdVal?.active === "boolean" ? holdVal.active : null,
      holdReason: typeof holdVal?.reason === "string" ? holdVal.reason : null,
      holdBackupId: typeof holdVal?.backupId === "string" ? holdVal.backupId : null,
      recentAudits: audits.map((entry) => ({
        id: entry.id,
        action: entry.action,
        targetRef: entry.targetRef,
        outcome: entry.outcome,
        createdAt: entry.createdAt.toISOString(),
      })),
    };

    return (
      <WorkspaceShell>
        <AdminBackupClient initialState={initialState} />
      </WorkspaceShell>
    );
  } finally {
    await connection.close();
  }
}
