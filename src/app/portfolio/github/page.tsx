import Link from "next/link";
import {
  PublicEmptyCard,
  PublicPageHeader,
  PublicPageShell,
  PublicSectionCard,
} from "@/app/prototype/_components/public-page-layout";
import styles from "@/app/prototype/prototype.module.css";
import { connectDatabase } from "@/db/connection";
import { listPublicRepositoryReferences } from "@/lib/server/project-service";

export const dynamic = "force-dynamic";

export default async function PublicGithubActivityPage() {
  let result: Awaited<ReturnType<typeof listPublicRepositoryReferences>> = { enabled: true, items: [] };
  try {
    const connection = await connectDatabase();
    try {
      result = await listPublicRepositoryReferences(connection.db);
    } finally {
      await connection.close();
    }
  } catch {
    result = { enabled: true, items: [] };
  }

  return (
    <PublicPageShell>
      <PublicPageHeader
        index="01"
        marker="GITHUB ACTIVITY"
        title="GitHub Activity"
        lead="Referensi repositori manual untuk proyek yang dipublikasikan (P0 tanpa sinkronisasi API eksternal)."
        breadcrumbs={[{ label: "Beranda", href: "/" }]}
        relatedLinks={[
          { label: "Proyek", href: "/portfolio/projects" },
          { label: "Profil", href: "/profile" },
        ]}
      />

      {!result.enabled ? (
        <PublicEmptyCard
          index="02"
          marker="STATUS"
          title="Halaman repositori dinonaktifkan"
          message="Halaman repositori publik saat ini dinonaktifkan oleh pemilik."
          action={{ label: "Kembali ke beranda", href: "/" }}
        />
      ) : result.items.length === 0 ? (
        <PublicEmptyCard
          index="02"
          marker="KEADAAN KOSONG"
          title="Belum ada referensi repositori"
          message="Belum ada referensi repositori publik yang tersedia."
          action={{ label: "Lihat daftar proyek", href: "/portfolio/projects" }}
        />
      ) : (
        <PublicSectionCard index="02" marker="REPOSITORI MANUAL" title="Referensi Repositori">
          <ul className={styles.subpageCardList}>
            {result.items.map((item) => (
              <li key={`${item.projectSlug}-${item.url}`} className={styles.subpageItemCard}>
                <div className={styles.subpageItemHead}>
                  <h3 className={`${styles.display} text-xl`}>
                    <Link
                      href={`/portfolio/projects/${item.projectSlug}`}
                      className={styles.textLink}
                    >
                      {item.projectTitle}
                    </Link>
                  </h3>
                  <span className={styles.badge}>
                    Sumber: {item.source === "manual" ? "Manual" : item.source}
                  </span>
                </div>
                <p className={`${styles.prose} ${styles.muted}`}>{item.projectSummary}</p>
                <p>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.textLink}
                  >
                    {item.label || item.url}
                  </a>
                </p>
              </li>
            ))}
          </ul>
        </PublicSectionCard>
      )}
    </PublicPageShell>
  );
}
