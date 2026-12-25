import { notFound } from "next/navigation";
import {
  PublicPageHeader,
  PublicPageShell,
  PublicSectionCard,
} from "@/app/prototype/_components/public-page-layout";
import styles from "@/app/prototype/prototype.module.css";
import { RichTextRenderer } from "@/components/rich-text/RichTextRenderer";
import { connectDatabase } from "@/db/connection";
import { parseStoredRichText } from "@/lib/rich-text";
import { getPublicProjectBySlug } from "@/lib/server/project-service";

export const dynamic = "force-dynamic";

export default async function PublicProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ context?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const isDirect = query.context === "direct";

  let project = null;
  try {
    const connection = await connectDatabase();
    try {
      project = await getPublicProjectBySlug(
        connection.db,
        slug,
        isDirect ? "direct" : "discovery",
        { directContextValid: isDirect },
      );
    } finally {
      await connection.close();
    }
  } catch {
    project = null;
  }

  if (!project) {
    notFound();
  }

  const parsedDoc = parseStoredRichText(project.body);
  let sectionIndex = 3;
  const nextIndex = () => String(sectionIndex++).padStart(2, "0");
  const hasCaseStudy = Boolean(
    project.background || project.objective || project.method || project.documentation,
  );
  const caseStudyIndex = hasCaseStudy ? nextIndex() : null;
  const notesIndex = parsedDoc ? nextIndex() : null;
  const techIndex = project.technologies.length > 0 ? nextIndex() : null;
  const linksIndex =
    project.demoUrl || project.downloadUrl || project.repositoryReferences.length > 0
      ? nextIndex()
      : null;
  const metaParts = [
    project.domainStatus,
    project.startedOn ? `Mulai ${project.startedOn}` : null,
    project.completedOn ? `Selesai ${project.completedOn}` : null,
  ].filter(Boolean);

  return (
    <PublicPageShell>
      <PublicPageHeader
        index="01"
        marker="CASE STUDY"
        title={project.title}
        meta={metaParts.length > 0 ? metaParts.join(" · ") : undefined}
        breadcrumbs={[
          { label: "Beranda", href: "/" },
          { label: "Proyek", href: "/portfolio/projects" },
        ]}
        relatedLinks={[{ label: "GitHub Activity", href: "/portfolio/github" }]}
      />

      <PublicSectionCard index="02" marker="RINGKASAN" title="Ringkasan & Kontribusi">
        {project.coverMediaUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={project.coverMediaUrl}
            alt={project.title}
            className={styles.subpageMedia}
          />
        ) : null}

        <div className="space-y-2">
          <h3 className={`${styles.mono} ${styles.muted}`}>Ringkasan</h3>
          <p className={styles.prose}>{project.summary}</p>
        </div>

        <div className="space-y-2">
          <h3 className={`${styles.mono} ${styles.muted}`}>Kontribusi Pribadi</h3>
          <p className={styles.prose}>{project.contribution}</p>
          {project.team ? (
            <p className={`${styles.prose} ${styles.muted}`}>
              <strong>Peran Tim:</strong> {project.team}
            </p>
          ) : null}
          {project.aiAssistance ? (
            <p className={`${styles.prose} ${styles.muted}`}>
              <strong>Bantuan AI:</strong> {project.aiAssistance}
            </p>
          ) : null}
        </div>
      </PublicSectionCard>

      {caseStudyIndex ? (
        <PublicSectionCard index={caseStudyIndex} marker="STUDI KASUS" title="Detail Studi Kasus">
          {project.background ? (
            <p className={styles.prose}><strong>Latar Belakang:</strong> {project.background}</p>
          ) : null}
          {project.objective ? (
            <p className={styles.prose}><strong>Tujuan:</strong> {project.objective}</p>
          ) : null}
          {project.method ? (
            <p className={styles.prose}><strong>Metode:</strong> {project.method}</p>
          ) : null}
          {project.documentation ? (
            <p className={styles.prose}><strong>Dokumentasi:</strong> {project.documentation}</p>
          ) : null}
        </PublicSectionCard>
      ) : null}

      {notesIndex && parsedDoc ? (
        <PublicSectionCard index={notesIndex} marker="CATATAN PROYEK" title="Catatan Proyek">
          <RichTextRenderer
            doc={parsedDoc}
            contentId={project.id}
            previewMode={false}
            mediaMimeById={project.mediaMimeById}
          />
        </PublicSectionCard>
      ) : null}

      {techIndex ? (
        <PublicSectionCard index={techIndex} marker="TEKNOLOGI" title="Teknologi">
          <ul className={styles.pillRow}>
            {project.technologies.map((tech) => (
              <li key={tech} className={styles.pill}>
                {tech}
              </li>
            ))}
          </ul>
        </PublicSectionCard>
      ) : null}

      {linksIndex ? (
        <PublicSectionCard index={linksIndex} marker="TAUTAN TERSEDIA" title="Tautan Tersedia">
          <ul className={styles.subpageCardList}>
            {project.demoUrl ? (
              <li className={styles.subpageItemCard}>
                <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className={styles.textLink}>
                  Demo Proyek
                </a>
              </li>
            ) : null}
            {project.downloadUrl ? (
              <li className={styles.subpageItemCard}>
                <a href={project.downloadUrl} target="_blank" rel="noopener noreferrer" className={styles.textLink}>
                  Unduhan Proyek
                </a>
              </li>
            ) : null}
            {project.repositoryReferences.map((repo) => (
              <li key={repo.url} className={styles.subpageItemCard}>
                <div className={styles.subpageItemHead}>
                  <a href={repo.url} target="_blank" rel="noopener noreferrer" className={styles.textLink}>
                    {repo.label || repo.url}
                  </a>
                  <span className={styles.badge}>
                    Sumber: {repo.source === "manual" ? "Manual" : repo.source}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </PublicSectionCard>
      ) : null}
    </PublicPageShell>
  );
}
