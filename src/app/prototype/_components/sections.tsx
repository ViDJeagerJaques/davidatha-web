import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { HeroCursorLine } from "./pointer";
import styles from "../prototype.module.css";

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="prototype-hero-heading">
      <div className={`${styles.container} ${styles.heroInner}`}>
        <p className={`${styles.mono} ${styles.heroLabel}`}>Sistem Informasi · Produk · Data</p>
        <h1 id="prototype-hero-heading" className={`${styles.display} ${styles.heroTitle}`} data-hero-title>
          David Atha.
        </h1>
        <div className={styles.heroBody}>
          <p className={styles.heroStatement}>
            Membangun sistem yang membantu manusia mengambil keputusan.
          </p>
          <div className={styles.actions}>
            <Link href="/portfolio/projects" className={`${styles.button} ${styles.buttonPrimary}`}>
              Lihat proyek
              <ArrowUpRight aria-hidden="true" />
            </Link>
            <Link href="/profile" className={`${styles.button} ${styles.buttonSecondary}`}>
              Tentang David
            </Link>
          </div>
        </div>
        <div className={styles.heroSteps}>
          <ol className={styles.steps}>
            <li className={`${styles.mono} ${styles.step}`}>01 Data</li>
            <li className={`${styles.mono} ${styles.step}`}>02 Proses</li>
            <li className={`${styles.mono} ${styles.step}`}>03 Keputusan</li>
          </ol>
        </div>
      </div>
      <HeroCursorLine />
    </section>
  );
}

export function SelectedProjects() {
  return (
    <section className={styles.section} aria-label="Proyek pilihan">
      <div className={styles.container}>
        <div className={styles.sectionHead} data-reveal>
          <p className={`${styles.mono} ${styles.muted}`}>Proyek Pilihan</p>
          <Link href="/portfolio/projects" className={styles.textLink}>
            Semua proyek
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <ul className={styles.projectList}>
          {[
            { title: "POS Minimarket Kampus", meta: "Contoh teks" },
            { title: "Personal Digital Ecosystem", meta: "Contoh teks" },
          ].map((project) => (
            <li key={project.title} className={styles.project}>
              <h2 className={`${styles.display} ${styles.projectTitle}`} data-drift>
                <span className={styles.lineMask}>
                  <span data-line-reveal>{project.title}</span>
                </span>
              </h2>
              <p className={`${styles.prose} ${styles.muted} ${styles.projectNote}`} data-reveal>
                Deskripsi proyek akan diisi dari CMS. Paragraf ini hanya contoh untuk menilai tipografi,
                jarak, dan ritme gulir.
              </p>
              <p className={`${styles.mono} ${styles.muted} ${styles.projectMeta}`}>{project.meta}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ProfileBrief() {
  return (
    <section className={styles.section} aria-labelledby="prototype-profile-heading">
      <div className={`${styles.container} ${styles.split}`}>
        <div className={styles.splitAside} data-reveal>
          <p className={`${styles.mono} ${styles.muted}`}>Profil</p>
        </div>
        <div className={styles.splitBody}>
          <h2 id="prototype-profile-heading" className={`${styles.display} ${styles.headingLg}`} data-reveal>
            Tentang David
          </h2>
          <p className={`${styles.prose} ${styles.muted}`} data-reveal>
            Bio singkat akan diambil dari halaman Profile. Paragraf ini contoh untuk menilai panjang baris
            dan keterbacaan pada latar berbutir.
          </p>
          <Link href="/profile" className={styles.textLink} data-reveal>
            Buka profil
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function NowBrief() {
  return (
    <section className={styles.section} aria-labelledby="prototype-now-heading">
      <div className={`${styles.container} ${styles.split}`}>
        <div className={styles.splitAside} data-reveal>
          <p className={`${styles.mono} ${styles.muted}`}>Now</p>
        </div>
        <div className={styles.splitBody}>
          <h2 id="prototype-now-heading" className={`${styles.display} ${styles.headingLg}`} data-reveal>
            Sedang dikerjakan
          </h2>
          <p className={`${styles.prose} ${styles.muted}`} data-reveal>
            Ringkasan aktivitas akan diambil dari halaman Now. Tidak ada angka atau pencapaian yang
            ditampilkan di sini karena isinya masih contoh.
          </p>
          <Link href="/now" className={styles.textLink} data-reveal>
            Baca Now
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section className={styles.section} aria-labelledby="prototype-contact-heading">
      <div className={styles.container}>
        <h2 id="prototype-contact-heading" className={`${styles.display} ${styles.closingTitle}`} data-reveal>
          Mari terhubung.
        </h2>
        <ul className={styles.closingList} data-reveal>
          <li className={styles.closingRow}>
            <Link href="/contact" className={styles.closingLink}>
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
    </section>
  );
}

export function PrototypeFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`${styles.container} ${styles.footerInner}`}>
        <p>Prototype homepage · seluruh teks bersifat contoh</p>
        <Link href="/" className={styles.textLink}>
          Kembali ke beranda
        </Link>
      </div>
    </footer>
  );
}
