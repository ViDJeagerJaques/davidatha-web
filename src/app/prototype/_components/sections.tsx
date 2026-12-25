import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { PublicHomeData } from "@/lib/server/home-service";
import type { PublicSocialLinkDto } from "@/lib/server/profile-service";
import { ContactCard } from "./contact-card";
import styles from "../prototype.module.css";

export { Hero } from "./hero-section";

export function LatestActivity({ now = null }: { now?: PublicHomeData["now"] }) {
  return (
    <section
      id="latest-activity"
      className={styles.section}
      aria-labelledby="prototype-activity-heading"
    >
      <div className={styles.container}>
        <div className={`${styles.sectionCard} ${styles.compactCard}`} data-card-reveal>
          <div className={styles.sectionMarker}>
            <span className={styles.sectionIndexPill}>01</span>
            <span className={styles.sectionMarkerLabel}>{"// LATEST ACTIVITY"}</span>
            <span className={styles.sectionMarkerRule} aria-hidden="true" />
          </div>
          <div className={styles.activityBar}>
            <div className={styles.activityMain}>
              <h2
                id="prototype-activity-heading"
                className={`${styles.display} ${styles.activityTitle}`}
                data-section-parallax
              >
                {now
                  ? now.periodLabel
                    ? `Now · ${now.periodLabel}`
                    : "Aktivitas Terkini"
                  : "Belum ada aktivitas terbaru"}
              </h2>
              <p className={`${styles.prose} ${styles.muted}`}>
                {now?.activitySummary ??
                  "Ringkasan ini disiapkan jangka panjang dan tetap jujur saat kosong. Tidak ada aktivitas, tanggal, atau angka contoh yang dikarang."}
              </p>
            </div>
            <Link href="/now" className={styles.textLink}>
              Baca Now
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutMe({
  profile = null,
  isSandbox = false,
}: {
  profile?: PublicHomeData["profile"];
  isSandbox?: boolean;
}) {
  return (
    <section
      id="about-me"
      className={styles.section}
      aria-labelledby="prototype-about-heading"
    >
      <div className={styles.container}>
        <div className={styles.sectionCard} data-card-reveal>
          <div className={styles.sectionMarker}>
            <span className={styles.sectionIndexPill}>02</span>
            <span className={styles.sectionMarkerLabel}>{"// ABOUT ME"}</span>
            <span className={styles.sectionMarkerRule} aria-hidden="true" />
          </div>
          <div className={styles.aboutGrid}>
            <div className={styles.aboutBody}>
              <h2
                id="prototype-about-heading"
                className={`${styles.display} ${styles.headingLg}`}
                data-section-parallax
              >
                Tentang David
              </h2>
              <p className={`${styles.prose} ${styles.muted}`}>
                {profile?.bio ??
                  (isSandbox
                    ? "Contoh teks: David Atha adalah pengembang solo yang berfokus pada sistem informasi dan antarmuka web."
                    : "Ringkasan profil belum dipublikasikan di CMS. Periksa kembali setelah profil dipublikasikan.")}
              </p>
              {isSandbox ? (
                <div className={styles.pillRow} aria-label="Teknologi utama">
                  {["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL", "HTML5 Canvas"].map(
                    (tech) => (
                      <span key={tech} className={styles.pill}>
                        {tech}
                      </span>
                    ),
                  )}
                </div>
              ) : null}
              <Link href="/profile" className={styles.textLink}>
                Buka profil
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>

            {isSandbox ? (
              <aside className={styles.factsBox} aria-label="Ringkasan singkat">
                <div className={styles.factsHeader}>
                  <span>Quick Facts</span>
                </div>
                <dl className={styles.factsList}>
                  <div className={styles.factRow}>
                    <dt className={styles.factLabel}>Fokus</dt>
                    <dd className={styles.factValue}>Sistem Informasi &amp; Antarmuka Web</dd>
                  </div>
                  <div className={styles.factRow}>
                    <dt className={styles.factLabel}>Model</dt>
                    <dd className={styles.factValue}>Solo Developer · Modular Monolith</dd>
                  </div>
                  <div className={styles.factRow}>
                    <dt className={styles.factLabel}>Stack</dt>
                    <dd className={styles.factValue}>Next.js, TypeScript, Drizzle, PostgreSQL</dd>
                  </div>
                </dl>
              </aside>
            ) : profile ? (
              <aside className={styles.factsBox} aria-label="Ringkasan singkat">
                <div className={styles.factsHeader}>
                  <span>Ringkasan CMS</span>
                </div>
                <dl className={styles.factsList}>
                  {profile.headline ? (
                    <div className={styles.factRow}>
                      <dt className={styles.factLabel}>Peran</dt>
                      <dd className={styles.factValue}>{profile.headline}</dd>
                    </div>
                  ) : null}
                  {profile.socialLinks.length > 0 ? (
                    <div className={styles.factRow}>
                      <dt className={styles.factLabel}>Tautan</dt>
                      <dd className={styles.factValue}>{profile.socialLinks.length} tautan terbit</dd>
                    </div>
                  ) : null}
                  {profile.certificates.length > 0 ? (
                    <div className={styles.factRow}>
                      <dt className={styles.factLabel}>Sertifikat</dt>
                      <dd className={styles.factValue}>{profile.certificates.length} sertifikat terbit</dd>
                    </div>
                  ) : null}
                </dl>
              </aside>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

const SAMPLE_PROJECTS = [
  {
    num: "01",
    slug: null,
    title: "POS Minimarket Kampus",
    summary:
      "Deskripsi proyek akan diisi dari CMS. Paragraf ini hanya contoh untuk menilai tipografi, jarak, dan ritme gulir.",
    meta: "Contoh teks",
  },
  {
    num: "02",
    slug: null,
    title: "Personal Digital Ecosystem",
    summary:
      "Deskripsi proyek akan diisi dari CMS. Paragraf ini hanya contoh untuk menilai tipografi, jarak, dan ritme gulir.",
    meta: "Contoh teks",
  },
] as const;

export function SelectedProjects({
  projects,
  isSandbox = false,
}: {
  projects?: PublicHomeData["projects"];
  isSandbox?: boolean;
}) {
  const enabled = projects ? projects.enabled : true;
  const items =
    projects && projects.items.length > 0
      ? projects.items.map((item, idx) => ({
          num: String(idx + 1).padStart(2, "0"),
          slug: item.slug,
          title: item.title,
          summary: item.summary,
          meta: item.contribution,
        }))
      : isSandbox
        ? SAMPLE_PROJECTS
        : [];

  return (
    <section
      id="selected-projects"
      className={styles.section}
      aria-label="Proyek pilihan"
    >
      <div className={styles.container}>
        <div className={styles.sectionCard} data-card-reveal>
          <div className={styles.sectionMarker}>
            <span className={styles.sectionIndexPill}>03</span>
            <span className={styles.sectionMarkerLabel}>{"// PROYEK PILIHAN"}</span>
            <span className={styles.sectionMarkerRule} aria-hidden="true" />
          </div>
          <div className={styles.sectionHead}>
            <h2 className={`${styles.display} ${styles.headingLg}`} data-section-parallax>
              Proyek Pilihan
            </h2>
            {enabled ? (
              <Link href="/portfolio/projects" className={styles.textLink}>
                Semua proyek
                <ArrowRight aria-hidden="true" />
              </Link>
            ) : null}
          </div>
          {!enabled ? (
            <p className={`${styles.prose} ${styles.muted}`}>
              Halaman proyek publik sedang dinonaktifkan oleh pemilik.
            </p>
          ) : items.length === 0 ? (
            <p className={`${styles.prose} ${styles.muted}`}>
              Belum ada proyek publik yang dipublikasikan.
            </p>
          ) : (
            <ul className={styles.projectList}>
              {items.map((project) => (
                <li key={project.title} className={styles.project}>
                  <span className={`${styles.mono} ${styles.muted} ${styles.projectNum}`}>
                    {project.num}
                  </span>
                  <h3 className={`${styles.display} ${styles.projectTitle}`} data-drift>
                    <span className={styles.lineMask}>
                      {project.slug ? (
                        <Link href={`/portfolio/projects/${project.slug}`} data-line-reveal>
                          {project.title}
                        </Link>
                      ) : (
                        <span data-line-reveal>{project.title}</span>
                      )}
                    </span>
                  </h3>
                  <p className={`${styles.prose} ${styles.muted} ${styles.projectNote}`}>
                    {project.summary}
                  </p>
                  <p className={`${styles.mono} ${styles.muted} ${styles.projectMeta}`}>
                    {project.meta}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export function Closing({
  contactEmail = null,
  githubUrl = null,
  isSandbox = false,
}: {
  contactEmail?: string | null;
  githubUrl?: string | null;
  isSandbox?: boolean;
} = {}) {
  return (
    <section
      id="contact-section"
      className={styles.section}
      aria-labelledby="prototype-contact-heading"
    >
      <div className={styles.container}>
        <ContactCard
          contactEmail={contactEmail}
          githubUrl={githubUrl}
          isSandbox={isSandbox}
        />
      </div>
    </section>
  );
}

export function PrototypeFooter({
  isSandbox = false,
  socialLinks = [],
}: {
  isSandbox?: boolean;
  socialLinks?: readonly PublicSocialLinkDto[];
}) {
  return (
    <footer className={styles.footer}>
      <div className={`${styles.container} ${styles.footerInner}`}>
        <p>
          {isSandbox
            ? "Prototype homepage · foto asli belum dimasukkan · sebagian teks masih contoh"
            : "Personal Digital Ecosystem · davidatha.my.id · foto asli belum dimasukkan"}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          {socialLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.textLink}
            >
              {link.label || link.platform}
            </a>
          ))}
          <Link href={isSandbox ? "/" : "/profile"} className={styles.textLink}>
            {isSandbox ? "Kembali ke beranda" : "Buka profil"}
          </Link>
        </div>
      </div>
    </footer>
  );
}
