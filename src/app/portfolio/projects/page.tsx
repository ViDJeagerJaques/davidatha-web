import Link from "next/link";
import {
  PublicEmptyCard,
  PublicPageHeader,
  PublicPageShell,
  PublicSectionCard,
} from "@/app/prototype/_components/public-page-layout";
import styles from "@/app/prototype/prototype.module.css";
import { connectDatabase } from "@/db/connection";
import { listPublicProjects } from "@/lib/server/project-service";

export const dynamic = "force-dynamic";

export default async function PublicProjectsPage() {
  let result: Awaited<ReturnType<typeof listPublicProjects>> = { enabled: true, items: [] };
  try {
    const connection = await connectDatabase();
    try {
      result = await listPublicProjects(connection.db);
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
        marker="PORTFOLIO"
        title="Proyek"
        lead="Daftar karya dan sistem yang dipublikasikan secara resmi dari CMS."
        breadcrumbs={[{ label: "Beranda", href: "/" }]}
        relatedLinks={[
          { label: "Profil", href: "/profile" },
          { label: "GitHub Activity", href: "/portfolio/github" },
        ]}
      />

      {!result.enabled ? (
        <PublicEmptyCard
          index="02"
          marker="STATUS"
          title="Halaman proyek dinonaktifkan"
          message="Halaman proyek publik saat ini dinonaktifkan oleh pemilik."
          action={{ label: "Kembali ke beranda", href: "/" }}
        />
      ) : result.items.length === 0 ? (
        <PublicEmptyCard
          index="02"
          marker="KEADAAN KOSONG"
          title="Belum ada proyek publik"
          message="Belum ada proyek publik yang dipublikasikan."
          action={{ label: "Kembali ke beranda", href: "/" }}
        />
      ) : (
        <PublicSectionCard index="02" marker="DAFTAR PROYEK" title="Proyek Publik">
          <ul className={styles.subpageCardList}>
            {result.items.map((project) => (
              <li key={project.slug} className={styles.subpageItemCard}>
                <article className="space-y-3">
                  {project.coverMediaUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={project.coverMediaUrl}
                      alt={project.title}
                      className={styles.subpageMedia}
                    />
                  ) : null}
                  <div className={styles.subpageItemHead}>
                    <h3 className={`${styles.display} text-2xl`}>
                      <Link href={`/portfolio/projects/${project.slug}`} className={styles.textLink}>
                        {project.title}
                      </Link>
                    </h3>
                    {project.domainStatus ? (
                      <span className={styles.badge}>{project.domainStatus}</span>
                    ) : null}
                  </div>
                  <p className={styles.prose}>{project.summary}</p>
                  <p className={`${styles.prose} ${styles.muted}`}>
                    <strong>Kontribusi pribadi:</strong> {project.contribution}
                  </p>
                  {project.aiAssistance ? (
                    <p className={`${styles.mono} ${styles.muted}`}>
                      Bantuan AI: {project.aiAssistance}
                    </p>
                  ) : null}
                  {project.technologies.length > 0 ? (
                    <ul className={styles.pillRow}>
                      {project.technologies.map((tech) => (
                        <li key={tech} className={styles.pill}>
                          {tech}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              </li>
            ))}
          </ul>
        </PublicSectionCard>
      )}
    </PublicPageShell>
  );
}
