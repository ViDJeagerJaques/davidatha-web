import Link from "next/link";
import { notFound } from "next/navigation";
import { RichTextRenderer } from "@/components/rich-text/RichTextRenderer";
import { WorkspaceShell } from "@/components/shell/WorkspaceShell";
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

  return (
    <WorkspaceShell>
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-2 border-b border-current/15 pb-4">
        <nav aria-label="Navigasi" className="flex flex-wrap gap-4 text-xs">
          <Link href="/" className="text-link underline underline-offset-4">
            Beranda
          </Link>
          <Link href="/portfolio/projects" className="text-link underline underline-offset-4">
            Proyek
          </Link>
          <Link href="/portfolio/github" className="text-link underline underline-offset-4">
            GitHub Activity
          </Link>
        </nav>
        <h1 className="type-editorial text-4xl">{project.title}</h1>
        {project.domainStatus || project.startedOn || project.completedOn ? (
          <p className="text-xs opacity-75">
            {[
              project.domainStatus,
              project.startedOn ? `Mulai ${project.startedOn}` : null,
              project.completedOn ? `Selesai ${project.completedOn}` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        ) : null}
      </header>

      <article className="space-y-6">
        {project.coverMediaUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={project.coverMediaUrl}
            alt={project.title}
            className="max-h-96 w-auto max-w-full rounded object-contain"
          />
        ) : null}

        <section className="space-y-2">
          <h2 className="type-functional text-base font-semibold">Ringkasan</h2>
          <p className="text-sm leading-relaxed">{project.summary}</p>
        </section>

        <section className="space-y-2">
          <h2 className="type-functional text-base font-semibold">Kontribusi Pribadi</h2>
          <p className="text-sm leading-relaxed">{project.contribution}</p>
          {project.team ? (
            <p className="text-sm leading-relaxed">
              <strong>Peran Tim:</strong> {project.team}
            </p>
          ) : null}
          {project.aiAssistance ? (
            <p className="text-sm leading-relaxed">
              <strong>Bantuan AI:</strong> {project.aiAssistance}
            </p>
          ) : null}
        </section>

        {project.background || project.objective || project.method || project.documentation ? (
          <section className="space-y-3">
            <h2 className="type-functional text-base font-semibold">Detail Studi Kasus</h2>
            {project.background ? (
              <p className="text-sm"><strong>Latar Belakang:</strong> {project.background}</p>
            ) : null}
            {project.objective ? (
              <p className="text-sm"><strong>Tujuan:</strong> {project.objective}</p>
            ) : null}
            {project.method ? (
              <p className="text-sm"><strong>Metode:</strong> {project.method}</p>
            ) : null}
            {project.documentation ? (
              <p className="text-sm"><strong>Dokumentasi:</strong> {project.documentation}</p>
            ) : null}
          </section>
        ) : null}

        {parsedDoc ? (
          <section className="space-y-2">
            <h2 className="type-functional text-base font-semibold">Catatan Proyek</h2>
            <RichTextRenderer
              doc={parsedDoc}
              contentId={project.id}
              previewMode={false}
              mediaMimeById={project.mediaMimeById}
            />
          </section>
        ) : null}

        {project.technologies.length > 0 ? (
          <section className="space-y-2">
            <h2 className="type-functional text-base font-semibold">Teknologi</h2>
            <ul className="flex flex-wrap gap-2 text-xs">
              {project.technologies.map((tech) => (
                <li key={tech} className="rounded border border-current/20 px-2.5 py-1">
                  {tech}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {project.demoUrl || project.downloadUrl || project.repositoryReferences.length > 0 ? (
          <section className="space-y-2">
            <h2 className="type-functional text-base font-semibold">Tautan Tersedia</h2>
            <ul className="space-y-2 text-sm">
              {project.demoUrl ? (
                <li>
                  <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-4">
                    Demo Proyek
                  </a>
                </li>
              ) : null}
              {project.downloadUrl ? (
                <li>
                  <a href={project.downloadUrl} target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-4">
                    Unduhan Proyek
                  </a>
                </li>
              ) : null}
              {project.repositoryReferences.map((repo) => (
                <li key={repo.url}>
                  <a href={repo.url} target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-4">
                    {repo.label || repo.url}
                  </a>{" "}
                  <span className="text-xs opacity-75">
                    (Sumber: {repo.source === "manual" ? "Manual" : repo.source})
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
      </div>
    </WorkspaceShell>
  );
}
