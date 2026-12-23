import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ContactCard } from "./contact-card";
import styles from "../prototype.module.css";

export { Hero } from "./hero-section";

export function LatestActivity() {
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
                Belum ada aktivitas terbaru
              </h2>
              <p className={`${styles.prose} ${styles.muted}`}>
                Ringkasan ini disiapkan jangka panjang dan tetap jujur saat kosong. Tidak ada
                aktivitas, tanggal, atau angka contoh yang dikarang.
              </p>
            </div>
            <Link href="/now" className={styles.textLink} data-cursor-label="Lihat">
              Baca Now
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutMe() {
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
                David Atha adalah pengembang solo yang berfokus pada sistem informasi, pengelolaan
                data, dan antarmuka yang tenang serta jelas. Ringkasan profil lengkap tersedia pada
                halaman Profile.
              </p>
              <div className={styles.pillRow} aria-label="Teknologi utama">
                {["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL", "HTML5 Canvas"].map(
                  (tech) => (
                    <span key={tech} className={styles.pill}>
                      {tech}
                    </span>
                  ),
                )}
              </div>
              <Link href="/profile" className={styles.textLink} data-cursor-label="Lihat">
                Buka profil
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>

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
          </div>
        </div>
      </div>
    </section>
  );
}

export function SelectedProjects() {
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
            <Link href="/portfolio/projects" className={styles.textLink} data-cursor-label="Lihat">
              Semua proyek
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <ul className={styles.projectList}>
            {[
              { num: "01", title: "POS Minimarket Kampus", meta: "Contoh teks" },
              { num: "02", title: "Personal Digital Ecosystem", meta: "Contoh teks" },
            ].map((project) => (
              <li key={project.title} className={styles.project} data-cursor-label="Lihat">
                <span className={`${styles.mono} ${styles.muted} ${styles.projectNum}`}>
                  {project.num}
                </span>
                <h3 className={`${styles.display} ${styles.projectTitle}`} data-drift>
                  <span className={styles.lineMask}>
                    <span data-line-reveal>{project.title}</span>
                  </span>
                </h3>
                <p className={`${styles.prose} ${styles.muted} ${styles.projectNote}`}>
                  Deskripsi proyek akan diisi dari CMS. Paragraf ini hanya contoh untuk menilai
                  tipografi, jarak, dan ritme gulir.
                </p>
                <p className={`${styles.mono} ${styles.muted} ${styles.projectMeta}`}>
                  {project.meta}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section
      id="contact-section"
      className={styles.section}
      aria-labelledby="prototype-contact-heading"
    >
      <div className={styles.container}>
        <ContactCard />
      </div>
    </section>
  );
}

export function PrototypeFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`${styles.container} ${styles.footerInner}`}>
        <p>Prototype homepage · foto asli belum dimasukkan · sebagian teks masih contoh</p>
        <Link href="/" className={styles.textLink} data-cursor-label="Lihat">
          Kembali ke beranda
        </Link>
      </div>
    </footer>
  );
}
