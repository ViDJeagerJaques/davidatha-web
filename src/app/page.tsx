import Link from "next/link";
import { WorkspaceShell } from "@/components/shell/WorkspaceShell";
import { connectDatabase } from "@/db/connection";
import { getPublicHomeData, type PublicHomeData } from "@/lib/server/home-service";

export const dynamic = "force-dynamic";

export default async function Home() {
  let homeData: PublicHomeData = {
    profile: null,
    now: null,
    projects: { enabled: true, items: [] },
    socialLinks: [],
  };

  try {
    const connection = await connectDatabase();
    try {
      homeData = await getPublicHomeData(connection.db);
    } finally {
      await connection.close();
    }
  } catch {
    homeData = {
      profile: null,
      now: null,
      projects: { enabled: true, items: [] },
      socialLinks: [],
    };
  }

  const { profile, now, projects } = homeData;

  return (
    <WorkspaceShell socialLinks={homeData.socialLinks}>
      <div className="mx-auto max-w-3xl space-y-10">
        <header className="space-y-4 border-b border-border-subtle pb-8">
          <p className="type-label text-text-muted">davidatha.my.id</p>
          <h1 className="type-editorial text-4xl">
            {profile?.headline ?? "Personal Digital Ecosystem"}
          </h1>
          {profile?.bio ? (
            <p className="max-w-[68ch] text-base leading-7 text-text">{profile.bio}</p>
          ) : (
            <p className="max-w-[68ch] text-sm text-text-muted">
              Profil publik belum dipublikasikan. Konten akan tampil setelah dipublikasikan melalui CMS.
            </p>
          )}
          <div className="flex flex-wrap gap-4 pt-1 text-sm">
            {projects.enabled && projects.items.length > 0 ? (
              <Link
                href="/portfolio/projects"
                className="text-link font-medium underline underline-offset-4"
              >
                Lihat Proyek
              </Link>
            ) : null}
            {now ? (
              <Link
                href="/now"
                className="text-link underline underline-offset-4"
              >
                Aktivitas Terkini (Now)
              </Link>
            ) : null}
            {profile ? (
              <Link
                href="/profile"
                className="text-link underline underline-offset-4"
              >
                Tentang Saya
              </Link>
            ) : null}
          </div>
        </header>

        {now ? (
          <section aria-labelledby="home-now-heading" className="space-y-2 rounded border border-border-subtle bg-surface p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="home-now-heading" className="type-functional text-base font-semibold">
                Now
              </h2>
              {now.periodLabel ? (
                <span className="font-mono text-xs text-text-muted">{now.periodLabel}</span>
              ) : null}
            </div>
            {now.activitySummary ? (
              <p className="max-w-[68ch] text-sm leading-6 text-text">{now.activitySummary}</p>
            ) : null}
            <p className="text-xs">
              <Link href="/now" className="text-link underline underline-offset-4">
                Baca halaman Now
              </Link>
            </p>
          </section>
        ) : null}

        <section aria-labelledby="home-projects-heading" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="home-projects-heading" className="type-functional text-lg font-semibold">
              Proyek Pilihan
            </h2>
            {projects.enabled && projects.items.length > 0 ? (
              <Link href="/portfolio/projects" className="text-xs text-link underline underline-offset-4">
                Semua proyek
              </Link>
            ) : null}
          </div>

          {!projects.enabled ? (
            <p className="rounded border border-dashed border-border-subtle p-5 text-sm text-text-muted">
              Halaman proyek publik sedang dinonaktifkan oleh pemilik.
            </p>
          ) : projects.items.length === 0 ? (
            <p className="rounded border border-dashed border-border-subtle p-5 text-sm text-text-muted">
              Belum ada proyek publik yang dipublikasikan.
            </p>
          ) : (
            <ul className="space-y-4">
              {projects.items.map((project) => (
                <li key={project.slug} className="rounded border border-border-subtle bg-surface p-5">
                  <article className="space-y-2">
                    <h3 className="type-editorial text-2xl">
                      <Link
                        href={`/portfolio/projects/${project.slug}`}
                        className="text-link underline underline-offset-4"
                      >
                        {project.title}
                      </Link>
                    </h3>
                    <p className="max-w-[68ch] text-sm text-text">{project.summary}</p>
                    <p className="max-w-[68ch] text-xs text-text-muted">
                      <strong>Kontribusi pribadi:</strong> {project.contribution}
                    </p>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="home-shortcuts-heading" className="space-y-3 border-t border-border-subtle pt-6">
          <h2 id="home-shortcuts-heading" className="type-functional text-sm font-semibold text-text-muted">
            Pintasan Bagian Aktif
          </h2>
          <ul className="flex flex-wrap gap-4 text-sm">
            <li>
              <Link href="/profile" className="text-link underline underline-offset-4">
                Profil
              </Link>
            </li>
            <li>
              <Link href="/now" className="text-link underline underline-offset-4">
                Now
              </Link>
            </li>
            <li>
              <Link href="/portfolio/projects" className="text-link underline underline-offset-4">
                Proyek
              </Link>
            </li>
            <li>
              <Link href="/portfolio/github" className="text-link underline underline-offset-4">
                GitHub Activity
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-link underline underline-offset-4">
                Kontak
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </WorkspaceShell>
  );
}
