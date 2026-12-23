import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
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
        <div className={`${styles.sectionCard} ${styles.split}`}>
          <div className={styles.splitAside} data-reveal>
            <p className={`${styles.mono} ${styles.muted}`}>Latest Activity</p>
          </div>
          <div className={styles.splitBody}>
            <h2
              id="prototype-activity-heading"
              className={`${styles.display} ${styles.headingLg}`}
              data-reveal
            >
              Belum ada aktivitas terbaru
            </h2>
            <p className={`${styles.prose} ${styles.muted}`} data-reveal>
              Bagian ini menampilkan keadaan kosong yang jujur selama prototype berlangsung. Tidak ada
              aktivitas, tanggal, atau angka contoh yang dikarang di sini.
            </p>
            <Link href="/now" className={styles.textLink} data-cursor-label="Lihat" data-reveal>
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
        <div className={`${styles.sectionCard} ${styles.split}`}>
          <div className={styles.splitAside} data-reveal>
            <p className={`${styles.mono} ${styles.muted}`}>About Me</p>
          </div>
          <div className={styles.splitBody}>
            <h2
              id="prototype-about-heading"
              className={`${styles.display} ${styles.headingLg}`}
              data-reveal
            >
              Tentang David
            </h2>
            <p className={`${styles.prose} ${styles.muted}`} data-reveal>
              David Atha adalah pengembang solo yang berfokus pada sistem informasi, pengelolaan data,
              dan antarmuka yang tenang serta jelas. Ringkasan profil lengkap tersedia pada halaman
              Profile.
            </p>
            <Link href="/profile" className={styles.textLink} data-cursor-label="Lihat" data-reveal>
              Buka profil
              <ArrowRight aria-hidden="true" />
            </Link>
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
        <div className={styles.sectionCard}>
          <div className={styles.sectionHead} data-reveal>
            <p className={`${styles.mono} ${styles.muted}`}>Proyek Pilihan</p>
            <Link href="/portfolio/projects" className={styles.textLink} data-cursor-label="Lihat">
              Semua proyek
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <ul className={styles.projectList}>
            {[
              { title: "POS Minimarket Kampus", meta: "Contoh teks" },
              { title: "Personal Digital Ecosystem", meta: "Contoh teks" },
            ].map((project) => (
              <li key={project.title} className={styles.project} data-cursor-label="Lihat">
                <h2 className={`${styles.display} ${styles.projectTitle}`} data-drift>
                  <span className={styles.lineMask}>
                    <span data-line-reveal>{project.title}</span>
                  </span>
                </h2>
                <p className={`${styles.prose} ${styles.muted} ${styles.projectNote}`} data-reveal>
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
        <div className={styles.sectionCard}>
          <h2
            id="prototype-contact-heading"
            className={`${styles.display} ${styles.closingTitle}`}
            data-reveal
          >
            Mari terhubung.
          </h2>
          <ul className={styles.closingList} data-reveal>
            <li className={styles.closingRow}>
              <Link href="/contact" className={styles.closingLink} data-cursor-label="Lihat">
                <span>Kontak</span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </li>
            <li className={styles.closingRow}>
              <span className={styles.closingSoon}>
                <span>Guestbook</span>
                <span className={styles.badge}>Segera</span>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function PrototypeFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`${styles.container} ${styles.footerInner}`}>
        <p>Prototype homepage · foto asli belum dimasukkan · sebagian teks masih contoh</p>
        <Link href="/" className={styles.textLink}>
          Kembali ke beranda
        </Link>
      </div>
    </footer>
  );
}
