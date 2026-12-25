"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "../prototype.module.css";

const SANDBOX_EMAIL = "contoh@davidatha.my.id";
const SANDBOX_GITHUB_URL = "https://github.com/ViDJeagerJaques";

type CopyState = "idle" | "copied" | "failed";

export function ContactCard({
  index = "04",
  contactEmail = null,
  githubUrl = null,
  hideContactLink = false,
  isSandbox = false,
}: {
  index?: string;
  contactEmail?: string | null;
  githubUrl?: string | null;
  hideContactLink?: boolean;
  isSandbox?: boolean;
} = {}) {
  const pathname = usePathname() ?? "";
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const resolvedEmail = contactEmail ?? (isSandbox ? SANDBOX_EMAIL : null);
  const resolvedGithub = githubUrl ?? (isSandbox ? SANDBOX_GITHUB_URL : null);
  const showContactPageLink = !hideContactLink && pathname !== "/contact";

  const handleCopyEmail = async () => {
    if (!resolvedEmail) return;
    let succeeded = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(resolvedEmail);
        succeeded = true;
      } else {
        const area = document.createElement("textarea");
        area.value = resolvedEmail;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.left = "-9999px";
        document.body.appendChild(area);
        area.select();
        succeeded = document.execCommand("copy");
        document.body.removeChild(area);
      }
    } catch {
      succeeded = false;
    }
    setCopyState(succeeded ? "copied" : "failed");
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyState("idle"), 2400);
  };

  return (
    <div className={styles.sectionCard} data-card-reveal>
      <div className={styles.sectionMarker}>
        <span className={styles.sectionIndexPill}>{index}</span>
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
          {resolvedEmail ? (
            <button
              type="button"
              className={`${styles.button} ${styles.buttonPrimary}`}
              onClick={handleCopyEmail}
            >
              {copyState === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              <span>
                {copyState === "copied"
                  ? "Email disalin"
                  : copyState === "failed"
                    ? "Gagal menyalin"
                    : "Salin Email"}
              </span>
            </button>
          ) : null}
          {resolvedGithub ? (
            <a
              href={resolvedGithub}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.button} ${styles.buttonSecondary}`}
            >
              <span>GitHub</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          ) : null}
          {showContactPageLink ? (
            <Link
              href="/contact"
              className={`${styles.button} ${styles.buttonSecondary}`}
            >
              <span>Kirim pesan</span>
            </Link>
          ) : null}
        </div>
        <p className={`${styles.mono} ${styles.muted} ${styles.emailHint}`} aria-live="polite">
          {resolvedEmail
            ? copyState === "copied"
              ? `Disalin: ${resolvedEmail}`
              : copyState === "failed"
                ? `Gagal menyalin otomatis. Salin manual: ${resolvedEmail}`
                : isSandbox
                  ? `${resolvedEmail} (Contoh teks)`
                  : resolvedEmail
            : "Email publik belum dipublikasikan di CMS."}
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
          {resolvedGithub ? (
            <a
              href={resolvedGithub}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.contactFooterLink}
            >
              GitHub
            </a>
          ) : null}
          <span className={styles.muted}>© 2026</span>
        </div>
      </div>
    </div>
  );
}
