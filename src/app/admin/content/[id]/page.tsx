import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import styles from "../../login/login.module.css";
import { AdminContentEditorClient } from "@/components/admin/AdminContentEditorClient";
import { connectDatabase } from "@/db/connection";
import { contentItems, projects } from "@/db/schema";
import { authEnvironment } from "@/lib/server/auth-policy";
import { requireFullAdmin } from "@/lib/server/authorization";
import { isCmsId } from "@/lib/server/cms-draft";

export const dynamic = "force-dynamic";

export default async function AdminContentDetailPage({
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

    const [row] = await connection.db
      .select({
        id: contentItems.id,
        kind: contentItems.kind,
        slug: contentItems.slug,
        title: contentItems.title,
        body: contentItems.body,
        publicationStatus: contentItems.publicationStatus,
        visibility: contentItems.visibility,
        lockVersion: contentItems.lockVersion,
        updatedAt: contentItems.updatedAt,
        publishedAt: contentItems.publishedAt,
        summary: projects.summary,
        contribution: projects.contribution,
      })
      .from(contentItems)
      .leftJoin(projects, eq(projects.id, contentItems.id))
      .where(eq(contentItems.id, id))
      .limit(1);

    if (!row) {
      notFound();
    }

    return (
      <main className={`${styles.shell} min-h-dvh`}>
        <section className={`${styles.panel} mx-auto w-full max-w-4xl border`} aria-labelledby="editor-page-title">
          <header className={styles.panelHeader}>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <Link href="/admin/content" className="type-label text-link underline underline-offset-4">
                Daftar Konten
              </Link>
              <Link href="/admin/settings" className="type-label text-link underline underline-offset-4">
                Pengaturan akun
              </Link>
            </div>
            <h1 id="editor-page-title" className="type-functional">
              Editor Rich Text CMS
            </h1>
          </header>
          <AdminContentEditorClient
            initialItem={{
              ...row,
              updatedAt: row.updatedAt.toISOString(),
              publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
            }}
          />
        </section>
      </main>
    );
  } finally {
    await connection.close();
  }
}
