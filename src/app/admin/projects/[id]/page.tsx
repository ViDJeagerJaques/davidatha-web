import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import styles from "../../login/login.module.css";
import { AdminProjectEditorClient } from "@/components/admin/AdminProjectEditorClient";
import { connectDatabase } from "@/db/connection";
import { authEnvironment } from "@/lib/server/auth-policy";
import { requireFullAdmin } from "@/lib/server/authorization";
import { isCmsId } from "@/lib/server/cms-draft";
import { getAdminProjectDetail, listPortfolioTaxonomy } from "@/lib/server/project-service";

export const dynamic = "force-dynamic";

export default async function AdminProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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
    if (!isCmsId(id)) {
      notFound();
    }

    const [project, taxonomy] = await Promise.all([
      getAdminProjectDetail(connection.db, id),
      listPortfolioTaxonomy(connection.db),
    ]);
    if (!project) {
      notFound();
    }

    return (
      <main className={`${styles.shell} min-h-dvh`}>
        <section className={`${styles.panel} mx-auto w-full max-w-4xl border`} aria-labelledby="project-editor-title">
          <header className={styles.panelHeader}>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <Link href="/admin/projects" className="type-label text-link underline underline-offset-4">
                Daftar Proyek
              </Link>
              <Link href="/admin/settings" className="type-label text-link underline underline-offset-4">
                Pengaturan akun
              </Link>
            </div>
            <h1 id="project-editor-title" className="type-functional">
              Editor Proyek & Portfolio Manual
            </h1>
          </header>
          <AdminProjectEditorClient
            initialProject={project}
            availableCategories={taxonomy.categories}
            availableTags={taxonomy.tags}
          />
        </section>
      </main>
    );
  } finally {
    await connection.close();
  }
}
