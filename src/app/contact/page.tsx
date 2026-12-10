import Link from "next/link";
import { WorkspaceShell } from "@/components/shell/WorkspaceShell";
import { connectDatabase } from "@/db/connection";
import { getPublicProfileBundle } from "@/lib/server/profile-service";

export const dynamic = "force-dynamic";

export default async function PublicContactPage({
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
          <Link href="/profile" className="text-link underline underline-offset-4">
            Profil
          </Link>
          <Link href="/now" className="text-link underline underline-offset-4">
            Now
          </Link>
        </nav>
        <h1 className="type-editorial text-4xl">Kontak</h1>
      </header>

      {!profile || (profile.contacts.length === 0 && profile.socialLinks.length === 0) ? (
        <p className="rounded border border-dashed border-current/25 p-6 text-sm opacity-80">
          Metode kontak publik belum tersedia.
        </p>
      ) : (
        <div className="space-y-6">
          {profile.contacts.length > 0 ? (
            <section aria-labelledby="contact-methods-heading" className="space-y-2">
              <h2 id="contact-methods-heading" className="type-functional text-base font-semibold">
                Metode Kontak yang Diizinkan
              </h2>
              <ul className="space-y-2 text-sm">
                {profile.contacts.map((contact) => (
                  <li key={contact.id} className="rounded border border-current/15 p-3">
                    <span className="font-medium">{contact.label}</span> ({contact.methodType}):{" "}
                    <span className="font-mono">{contact.value}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {profile.socialLinks.length > 0 ? (
            <section aria-labelledby="contact-social-heading" className="space-y-2">
              <h2 id="contact-social-heading" className="type-functional text-base font-semibold">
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
        </div>
      )}
      </div>
    </WorkspaceShell>
  );
}
