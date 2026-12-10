import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import styles from "../login/login.module.css";
import { AdminProjectListClient } from "@/components/admin/AdminProjectListClient";
import { connectDatabase } from "@/db/connection";
import { authEnvironment } from "@/lib/server/auth-policy";
import { requireFullAdmin } from "@/lib/server/authorization";
import { listAdminProjects } from "@/lib/server/project-service";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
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

    const initialProjects = await listAdminProjects(connection.db);

    return (
      <main className={`${styles.shell} min-h-dvh`}>
        <section className={`${styles.panel} mx-auto w-full max-w-4xl border`} aria-labelledby="projects-admin-title">
          <header className={styles.panelHeader}>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <Link href="/" className="type-label text-link underline underline-offset-4">
                davidatha.my.id
              </Link>
              <nav aria-label="Navigasi admin" className="flex flex-wrap gap-4">
                <Link href="/admin/content" className="type-label text-link underline underline-offset-4">
                  Konten CMS
                </Link>
                <Link href="/admin/profile" className="type-label text-link underline underline-offset-4">
                  Profil & Now
                </Link>
                <Link href="/admin/backup" className="type-label text-link underline underline-offset-4">
                  Backup &amp; Pemulihan
                </Link>
                <Link href="/admin/settings" className="type-label text-link underline underline-offset-4">
                  Pengaturan akun
                </Link>
              </nav>
            </div>
            <h1 id="projects-admin-title" className="type-functional">
              Kelola Proyek & Portfolio Manual
            </h1>
          </header>
          <AdminProjectListClient initialProjects={initialProjects} />
        </section>
      </main>
    );
  } finally {
    await connection.close();
  }
}
