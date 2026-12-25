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

  const hasCmsContacts = Boolean(profile && profile.contacts.length > 0);
  const hasSocialLinks = Boolean(profile && profile.socialLinks.length > 0);
  let nextIndex = 2;
  const emptyIndex =
    !hasCmsContacts && !hasSocialLinks ? String(nextIndex++).padStart(2, "0") : null;
  const contactsIndex = hasCmsContacts ? String(nextIndex++).padStart(2, "0") : null;
  const socialIndex = hasSocialLinks ? String(nextIndex++).padStart(2, "0") : null;
  const contactCardIndex = String(nextIndex).padStart(2, "0");

  const contactEmail =
    profile?.contacts.find(
      (item) => item.methodType.toLowerCase().includes("email") || item.value.includes("@"),
    )?.value ?? null;
  const githubUrl =
    profile?.socialLinks.find((item) => item.platform.toLowerCase().includes("github"))?.url ??
    null;

  return (
    <PublicPageShell socialLinks={profile?.socialLinks ?? []}>
      <PublicPageHeader
        index="01"
        marker="CONTACT"
        title="Kontak"
        lead="Kanal komunikasi resmi yang diizinkan untuk kolaborasi, pertanyaan teknis, dan pesan."
        breadcrumbs={[{ label: "Beranda", href: "/" }]}
        relatedLinks={[
          { label: "Profil", href: "/profile" },
          { label: "Now", href: "/now" },
        ]}
      />

      {emptyIndex ? (
        <PublicEmptyCard
          index={emptyIndex}
          marker="KEADAAN KOSONG"
          title="Metode kontak CMS belum tersedia"
          message="Kanal kontak publik belum tersedia."
        />
      ) : (
        <>
          {contactsIndex && profile ? (
            <PublicSectionCard
              index={contactsIndex}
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

          {hasSocialLinks && profile && socialIndex ? (
            <PublicSectionCard
              index={socialIndex}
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
          <ContactCard
            index={contactCardIndex}
            contactEmail={contactEmail}
            githubUrl={githubUrl}
            hideContactLink
          />
        </div>
      </section>
    </PublicPageShell>
  );
}
