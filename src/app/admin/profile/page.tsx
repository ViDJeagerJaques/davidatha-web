import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import styles from "../login/login.module.css";
import { AdminProfileClient } from "@/components/admin/AdminProfileClient";
import { connectDatabase } from "@/db/connection";
import { authEnvironment } from "@/lib/server/auth-policy";
import { requireFullAdmin } from "@/lib/server/authorization";
import { getAdminProfileAndNow } from "@/lib/server/profile-service";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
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
    const { profile, nowActivity } = await getAdminProfileAndNow(connection.db);

    return (
      <main className={`${styles.shell} min-h-dvh`}>
        <section className={`${styles.panel} mx-auto w-full max-w-4xl border`} aria-labelledby="admin-profile-title">
          <header className={styles.panelHeader}>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <Link href="/admin/content" className="type-label text-link underline underline-offset-4">
                Konten CMS
              </Link>
              <div className="flex flex-wrap gap-4">
                <Link href="/admin/backup" className="type-label text-link underline underline-offset-4">
                  Backup &amp; Pemulihan
                </Link>
                <Link href="/admin/settings" className="type-label text-link underline underline-offset-4">
                  Pengaturan akun
                </Link>
              </div>
            </div>
            <h1 id="admin-profile-title" className="type-functional">
              Pengelolaan Profile &amp; Now
            </h1>
          </header>
          <AdminProfileClient initialProfile={profile} initialNow={nowActivity} />
        </section>
      </main>
    );
  } finally {
    await connection.close();
  }
}
