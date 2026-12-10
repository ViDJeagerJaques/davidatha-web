import { desc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import styles from "../login/login.module.css";
import { AdminContentListClient } from "@/components/admin/AdminContentListClient";
import { connectDatabase } from "@/db/connection";
import { contentItems, projects } from "@/db/schema";
import { authEnvironment } from "@/lib/server/auth-policy";
import { requireFullAdmin } from "@/lib/server/authorization";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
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

    const rows = await connection.db
      .select({
        id: contentItems.id,
        kind: contentItems.kind,
        slug: contentItems.slug,
        title: contentItems.title,
        publicationStatus: contentItems.publicationStatus,
        visibility: contentItems.visibility,
        lockVersion: contentItems.lockVersion,
        updatedAt: contentItems.updatedAt,
        publishedAt: contentItems.publishedAt,
        summary: projects.summary,
      })
      .from(contentItems)
      .leftJoin(projects, eq(projects.id, contentItems.id))
      .orderBy(desc(contentItems.updatedAt));

    const initialItems = rows.map((row) => ({
      ...row,
      updatedAt: row.updatedAt.toISOString(),
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    }));

    return (
      <main className={`${styles.shell} min-h-dvh`}>
        <section className={`${styles.panel} mx-auto w-full max-w-4xl border`} aria-labelledby="content-page-title">
          <header className={styles.panelHeader}>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <Link href="/" className="type-label text-link underline underline-offset-4">
                davidatha.my.id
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
            <h1 id="content-page-title" className="type-functional">
              Pengelolaan konten &amp; rich text (CMS)
            </h1>
          </header>
          <AdminContentListClient initialItems={initialItems} />
        </section>
      </main>
    );
  } finally {
    await connection.close();
  }
}
