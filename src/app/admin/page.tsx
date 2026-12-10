import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { WorkspaceShell } from "@/components/shell/WorkspaceShell";
import { connectDatabase } from "@/db/connection";
import { getAdminDashboardSummary } from "@/lib/server/admin-dashboard-service";
import { authEnvironment } from "@/lib/server/auth-policy";
import { requireFullAdmin } from "@/lib/server/authorization";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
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

    const summary = await getAdminDashboardSummary(connection.db, auth.actor.email);

    return (
      <WorkspaceShell>
        <AdminDashboardClient initialSummary={summary} />
      </WorkspaceShell>
    );
  } finally {
    await connection.close();
  }
}
