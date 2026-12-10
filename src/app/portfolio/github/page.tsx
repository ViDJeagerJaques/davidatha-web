import Link from "next/link";
import { WorkspaceShell } from "@/components/shell/WorkspaceShell";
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
    <WorkspaceShell>
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="space-y-2 border-b border-current/15 pb-4">
        <nav aria-label="Navigasi" className="flex flex-wrap gap-4 text-xs">
          <Link href="/" className="text-link underline underline-offset-4">
            Beranda
          </Link>
          <Link href="/portfolio/projects" className="text-link underline underline-offset-4">
            Proyek
          </Link>
          <Link href="/profile" className="text-link underline underline-offset-4">
            Profil
          </Link>
        </nav>
        <h1 className="type-editorial text-4xl">GitHub Activity</h1>
        <p className="text-xs opacity-75">
          Referensi repositori manual untuk proyek yang dipublikasikan (P0 tanpa sinkronisasi API eksternal).
        </p>
      </header>

      {!result.enabled ? (
        <p className="rounded border border-dashed border-current/25 p-6 text-sm opacity-80">
          Halaman repositori publik saat ini dinonaktifkan oleh pemilik.
        </p>
      ) : result.items.length === 0 ? (
        <p className="rounded border border-dashed border-current/25 p-6 text-sm opacity-80">
          Belum ada referensi repositori publik yang tersedia.
        </p>
      ) : (
        <ul className="space-y-4">
          {result.items.map((item) => (
            <li key={`${item.projectSlug}-${item.url}`} className="rounded border border-current/20 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="type-functional text-base font-semibold">
                  <Link
                    href={`/portfolio/projects/${item.projectSlug}`}
                    className="text-link underline underline-offset-4"
                  >
                    {item.projectTitle}
                  </Link>
                </h2>
                <span className="rounded border border-current/20 px-2 py-0.5 text-xs">
                  Sumber: {item.source === "manual" ? "Manual" : item.source}
                </span>
              </div>
              <p className="mt-1 text-sm opacity-90">{item.projectSummary}</p>
              <p className="mt-2 text-sm">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link underline underline-offset-4"
                >
                  {item.label || item.url}
                </a>
              </p>
            </li>
          ))}
        </ul>
      )}
      </div>
    </WorkspaceShell>
  );
}
