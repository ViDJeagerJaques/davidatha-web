import Link from "next/link";
import { WorkspaceShell } from "@/components/shell/WorkspaceShell";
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
    <WorkspaceShell>
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="space-y-2 border-b border-current/15 pb-4">
        <nav aria-label="Navigasi" className="flex flex-wrap gap-4 text-xs">
          <Link href="/" className="text-link underline underline-offset-4">
            Beranda
          </Link>
          <Link href="/profile" className="text-link underline underline-offset-4">
            Profil
          </Link>
          <Link href="/portfolio/github" className="text-link underline underline-offset-4">
            GitHub Activity
          </Link>
        </nav>
        <h1 className="type-editorial text-4xl">Proyek</h1>
      </header>

      {!result.enabled ? (
        <p className="rounded border border-dashed border-current/25 p-6 text-sm opacity-80">
          Halaman proyek publik saat ini dinonaktifkan oleh pemilik.
        </p>
      ) : result.items.length === 0 ? (
        <p className="rounded border border-dashed border-current/25 p-6 text-sm opacity-80">
          Belum ada proyek publik yang dipublikasikan.
        </p>
      ) : (
        <ul className="space-y-6">
          {result.items.map((project) => (
            <li key={project.slug} className="rounded border border-current/20 p-5">
              <article className="space-y-3">
                {project.coverMediaUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={project.coverMediaUrl}
                    alt={project.title}
                    className="max-h-64 w-auto max-w-full rounded object-cover"
                  />
                ) : null}
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="type-editorial text-2xl">
                    <Link
                      href={`/portfolio/projects/${project.slug}`}
                      className="text-link underline underline-offset-4"
                    >
                      {project.title}
                    </Link>
                  </h2>
                  {project.domainStatus ? (
                    <span className="rounded border border-current/20 px-2 py-0.5 text-xs">
                      {project.domainStatus}
                    </span>
                  ) : null}
                </div>
                <p className="text-sm">{project.summary}</p>
                <p className="text-sm opacity-90">
                  <strong>Kontribusi pribadi:</strong> {project.contribution}
                </p>
                {project.aiAssistance ? (
                  <p className="text-xs opacity-80">
                    <strong>Bantuan AI:</strong> {project.aiAssistance}
                  </p>
                ) : null}
                {project.technologies.length > 0 ? (
                  <ul className="flex flex-wrap gap-2 text-xs">
                    {project.technologies.map((tech) => (
                      <li key={tech} className="rounded border border-current/20 px-2 py-0.5">
                        {tech}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            </li>
          ))}
        </ul>
      )}
      </div>
    </WorkspaceShell>
  );
}
