"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "../prototype.module.css";

const CAMPUS_EMAIL = "250402049@student.umri.ac.id";
const GITHUB_URL = "https://github.com/ViDJeagerJaques";

export function ContactCard() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CAMPUS_EMAIL);
      } else {
        const area = document.createElement("textarea");
        area.value = CAMPUS_EMAIL;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.left = "-9999px";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
      }
      setCopied(true);
    } catch {
      setCopied(true);
    }
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div className={styles.sectionCard} data-card-reveal>
      <div className={styles.sectionMarker}>
        <span className={styles.sectionIndexPill}>04</span>
        <span className={styles.sectionMarkerLabel}>{"// CONTACT"}</span>
        <span className={styles.sectionMarkerRule} aria-hidden="true" />
      </div>

      <div className={styles.contactInner}>
        <h2
          id="prototype-contact-heading"
          className={`${styles.display} ${styles.closingTitle}`}
          data-section-parallax
        >
          Mari bangun sesuatu
        </h2>
        <p className={`${styles.prose} ${styles.muted} ${styles.contactSub}`}>
          Punya ide aplikasi web, landing page interaktif, atau produk digital? Hubungi langsung,
          kita bicarakan.
        </p>
        <div className={styles.actions}>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={handleCopyEmail}
            data-cursor-label="Salin"
          >
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            <span>{copied ? "Email disalin" : "Salin Email"}</span>
          </button>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.button} ${styles.buttonSecondary}`}
            data-cursor-label="Lihat"
          >
            <span>GitHub</span>
            <ArrowUpRight aria-hidden="true" />
          </a>
          <Link
            href="/contact"
            className={`${styles.button} ${styles.buttonSecondary}`}
            data-cursor-label="Lihat"
          >
            <span>Kirim pesan</span>
          </Link>
        </div>
        <p className={`${styles.mono} ${styles.muted} ${styles.emailHint}`} aria-live="polite">
          {copied ? `Disalin: ${CAMPUS_EMAIL}` : CAMPUS_EMAIL}
        </p>
      </div>

      <div className={styles.contactExtraRow}>
        <span className={styles.contactExtraLabel}>
          <span>Guestbook</span>
          <span className={styles.badge}>Segera</span>
        </span>
      </div>

      <div className={styles.contactFooter}>
        <span className={styles.contactFooterBrand}>David Atha</span>
        <div className={styles.contactFooterLinks}>
          <Link href="/" className={styles.contactFooterLink}>
            davidatha.my.id
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.contactFooterLink}
          >
            GitHub
          </a>
          <span className={styles.muted}>© 2026</span>
        </div>
      </div>
    </div>
  );
}
