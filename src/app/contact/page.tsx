import { ContactCard } from "@/app/prototype/_components/contact-card";
import {
  PublicEmptyCard,
  PublicPageHeader,
  PublicPageShell,
  PublicSectionCard,
} from "@/app/prototype/_components/public-page-layout";
import styles from "@/app/prototype/prototype.module.css";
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
    <PublicPageShell>
      <PublicPageHeader
        index="01"
        marker="CONTACT"
        title="Kontak"
        lead="Kanal komunikasi resmi yang diizinkan untuk kolaborasi, pertanyaan teknis, dan pesan."
        breadcrumbs={[
          { label: "Beranda", href: "/" },
          { label: "Profil", href: "/profile" },
          { label: "Now", href: "/now" },
        ]}
      />

      {!profile || (profile.contacts.length === 0 && profile.socialLinks.length === 0) ? (
        <PublicEmptyCard
          index="02"
          marker="KEADAAN KOSONG"
          title="Metode kontak CMS belum tersedia"
          message="Metode kontak publik dari CMS belum tersedia. Anda tetap dapat menghubungi melalui kanal resmi di bawah."
        />
      ) : (
        <>
          {profile.contacts.length > 0 ? (
            <PublicSectionCard
              index="02"
              marker="METODE KONTAK"
              title="Metode Kontak yang Diizinkan"
              ariaLabelledBy="contact-methods-heading"
            >
              <ul className={styles.subpageCardList}>
                {profile.contacts.map((contact) => (
                  <li key={contact.id} className={styles.subpageItemCard}>
                    <div className={styles.subpageItemHead}>
                      <span className={styles.prose}>{contact.label}</span>
                      <span className={styles.badge}>{contact.methodType}</span>
                    </div>
                    <span className={`${styles.mono} ${styles.muted}`}>{contact.value}</span>
                  </li>
                ))}
              </ul>
            </PublicSectionCard>
          ) : null}

          {profile.socialLinks.length > 0 ? (
            <PublicSectionCard
              index={profile.contacts.length > 0 ? "03" : "02"}
              marker="TAUTAN SOSIAL"
              title="Tautan Sosial"
              ariaLabelledBy="contact-social-heading"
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
        </>
      )}

      <section id="contact-section" className={styles.section} aria-labelledby="prototype-contact-heading">
        <div className={styles.container}>
          <ContactCard />
        </div>
      </section>
    </PublicPageShell>
  );
}
