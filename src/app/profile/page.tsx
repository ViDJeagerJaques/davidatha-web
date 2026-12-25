import {
  PublicEmptyCard,
  PublicPageHeader,
  PublicPageShell,
  PublicSectionCard,
} from "@/app/prototype/_components/public-page-layout";
import styles from "@/app/prototype/prototype.module.css";
import { RichTextRenderer } from "@/components/rich-text/RichTextRenderer";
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
    <PublicPageShell socialLinks={profile?.socialLinks ?? []}>
      <PublicPageHeader
        index="01"
        marker="PROFILE"
        title="Profil"
        lead="Ringkasan profil solo developer, latar belakang, tautan sosial, dan sertifikat yang dipublikasikan."
        breadcrumbs={[{ label: "Beranda", href: "/" }]}
        relatedLinks={[
          { label: "Now", href: "/now" },
          { label: "Kontak", href: "/contact" },
        ]}
      />

      {!profile ? (
        <PublicEmptyCard
          index="02"
          marker="KEADAAN KOSONG"
          title="Profil belum dipublikasikan"
          message="Profil belum dipublikasikan atau tidak tersedia untuk konteks ini."
          action={{ label: "Kembali ke beranda", href: "/" }}
        />
      ) : (
        <>
          <PublicSectionCard
            index="02"
            marker="RINGKASAN PROFIL"
            title={profile.headline ?? "Tentang David"}
          >
            <div className="flex flex-wrap items-start gap-6">
              {profile.photoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={profile.photoUrl}
                  alt={profile.headline ?? "Foto profil"}
                  className="h-28 w-28 rounded-xl border border-current/20 object-cover"
                />
              ) : null}
              <div className="min-w-0 flex-1 space-y-3">
                {profile.bio ? (
                  <p className={`${styles.prose} ${styles.muted}`}>{profile.bio}</p>
                ) : null}
                {profile.cvUrl ? (
                  <p id="cv">
                    <a
                      href={profile.cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.textLink}
                    >
                      Unduh / Buka CV
                    </a>
                  </p>
                ) : null}
              </div>
            </div>
            {profile.body ? (
              <section aria-label="Biografi">
                <RichTextRenderer doc={parseStoredRichText(profile.body)} contentId={profile.id} />
              </section>
            ) : null}
          </PublicSectionCard>

          {profile.socialLinks.length > 0 ? (
            <PublicSectionCard
              id="social"
              index="03"
              marker="TAUTAN SOSIAL"
              title="Tautan Sosial"
              ariaLabelledBy="profile-social-heading"
            >
              <ul className={styles.pillRow}>
                {profile.socialLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.textLink}
                    >
                      {link.platform}: {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </PublicSectionCard>
          ) : null}

          {profile.certificates.length > 0 ? (
            <PublicSectionCard
              id="certificates"
              index={profile.socialLinks.length > 0 ? "04" : "03"}
              marker="SERTIFIKAT"
              title="Sertifikat"
              ariaLabelledBy="profile-cert-heading"
            >
              <ul className={styles.subpageCardList}>
                {profile.certificates.map((cert) => (
                  <li key={cert.id} className={styles.subpageItemCard}>
                    <p className={styles.prose}>{cert.title}</p>
                    <p className={`${styles.mono} ${styles.muted}`}>
                      {cert.issuer}
                      {cert.issuedDate ? ` · ${cert.issuedDate}` : ""}
                    </p>
                    <div className="flex flex-wrap gap-4 text-sm">
                      {cert.credentialUrl ? (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.textLink}
                        >
                          Verifikasi Kredensial
                        </a>
                      ) : null}
                      {cert.evidenceUrl ? (
                        <a
                          href={cert.evidenceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.textLink}
                        >
                          Lihat Bukti
                        </a>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </PublicSectionCard>
          ) : null}
        </>
      )}
    </PublicPageShell>
  );
}
