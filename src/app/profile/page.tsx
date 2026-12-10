import Link from "next/link";
import { RichTextRenderer } from "@/components/rich-text/RichTextRenderer";
import { WorkspaceShell } from "@/components/shell/WorkspaceShell";
import { connectDatabase } from "@/db/connection";
import { parseStoredRichText } from "@/lib/rich-text";
import { getPublicProfileBundle } from "@/lib/server/profile-service";

export const dynamic = "force-dynamic";

export default async function PublicProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ context?: string }>;
}) {
  const query = await searchParams;
  const isDirect = query.context === "direct";
  let profile = null;
  try {
    const connection = await connectDatabase();
    try {
      profile = await getPublicProfileBundle(
        connection.db,
        isDirect ? "direct" : "discovery",
        { directContextValid: isDirect },
      );
    } finally {
      await connection.close();
    }
  } catch {
    profile = null;
  }

  return (
    <WorkspaceShell socialLinks={profile?.socialLinks}>
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-2 border-b border-current/15 pb-4">
        <nav aria-label="Navigasi" className="flex flex-wrap gap-4 text-xs">
          <Link href="/" className="text-link underline underline-offset-4">
            Beranda
          </Link>
          <Link href="/now" className="text-link underline underline-offset-4">
            Now
          </Link>
          <Link href="/contact" className="text-link underline underline-offset-4">
            Kontak
          </Link>
        </nav>
        <h1 className="type-editorial text-4xl">Profil</h1>
      </header>

      {!profile ? (
        <p className="rounded border border-dashed border-current/25 p-6 text-sm opacity-80">
          Profil belum dipublikasikan atau tidak tersedia untuk konteks ini.
        </p>
      ) : (
        <article className="space-y-8">
          <section className="flex flex-wrap items-start gap-6">
            {profile.photoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={profile.photoUrl}
                alt={profile.headline ?? "Foto profil"}
                className="h-28 w-28 rounded border border-current/20 object-cover"
              />
            ) : null}
            <div className="min-w-0 flex-1 space-y-2">
              {profile.headline ? <h2 className="type-functional text-xl font-semibold">{profile.headline}</h2> : null}
              {profile.bio ? <p className="text-sm leading-7 opacity-90">{profile.bio}</p> : null}
              {profile.cvUrl ? (
                <p id="cv">
                  <a
                    href={profile.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link inline-block text-sm font-medium underline underline-offset-4"
                  >
                    Unduh / Buka CV
                  </a>
                </p>
              ) : null}
            </div>
          </section>

          {profile.body ? (
            <section aria-label="Biografi">
              <RichTextRenderer doc={parseStoredRichText(profile.body)} contentId={profile.id} />
            </section>
          ) : null}

          {profile.socialLinks.length > 0 ? (
            <section id="social" aria-labelledby="profile-social-heading" className="space-y-2">
              <h2 id="profile-social-heading" className="type-functional text-base font-semibold">
                Tautan Sosial
              </h2>
              <ul className="flex flex-wrap gap-3 text-sm">
                {profile.socialLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link underline underline-offset-4"
                    >
                      {link.platform}: {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {profile.certificates.length > 0 ? (
            <section id="certificates" aria-labelledby="profile-cert-heading" className="space-y-3">
              <h2 id="profile-cert-heading" className="type-functional text-base font-semibold">
                Sertifikat
              </h2>
              <ul className="space-y-2">
                {profile.certificates.map((cert) => (
                  <li key={cert.id} className="rounded border border-current/15 p-3 text-sm">
                    <p className="font-medium">{cert.title}</p>
                    <p className="text-xs opacity-80">
                      {cert.issuer}
                      {cert.issuedDate ? ` · ${cert.issuedDate}` : ""}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs">
                      {cert.credentialUrl ? (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-link underline underline-offset-4"
                        >
                          Verifikasi Kredensial
                        </a>
                      ) : null}
                      {cert.evidenceUrl ? (
                        <a
                          href={cert.evidenceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-link underline underline-offset-4"
                        >
                          Lihat Bukti
                        </a>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>
      )}
      </div>
    </WorkspaceShell>
  );
}
