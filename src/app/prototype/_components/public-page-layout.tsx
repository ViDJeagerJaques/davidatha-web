import Link from "next/link";
import type { ReactNode } from "react";
import type { PublicSocialLinkDto } from "@/lib/server/profile-service";
import { bodyFont, displayFont, monoFont } from "../fonts";
import styles from "../prototype.module.css";
import { PrototypeShell } from "./prototype-shell";
import { PrototypeFooter } from "./sections";

export function PublicPageShell({
  socialLinks = [],
  children,
}: {
  socialLinks?: readonly PublicSocialLinkDto[];
  children: ReactNode;
}) {
  return (
    <PrototypeShell
      canvasVariant="ambient"
      showTopSearch
      className={[displayFont.variable, bodyFont.variable, monoFont.variable].join(" ")}
      footer={<PrototypeFooter socialLinks={socialLinks} />}
    >
      {children}
    </PrototypeShell>
  );
}

export function PublicPageHeader({
  index,
  marker,
  title,
  lead,
  meta,
  breadcrumbs,
}: {
  index: string;
  marker: string;
  title: string;
  lead?: string;
  meta?: string;
  breadcrumbs?: readonly { label: string; href: string }[];
}) {
  return (
    <section className={styles.subpageHeaderSection}>
      <div className={styles.container}>
        <div className={styles.sectionCard} data-card-reveal>
          <div className={styles.sectionMarker}>
            <span className={styles.sectionIndexPill}>{index}</span>
            <span className={styles.sectionMarkerLabel}>{`// ${marker}`}</span>
            <span className={styles.sectionMarkerRule} aria-hidden="true" />
          </div>
          <div className={styles.subpageHeaderBody}>
            {breadcrumbs && breadcrumbs.length > 0 ? (
              <nav aria-label="Navigasi" className={styles.subpageNav}>
                {breadcrumbs.map((item) => (
                  <Link key={item.href} href={item.href} className={styles.textLink}>
                    {item.label}
                  </Link>
                ))}
              </nav>
            ) : null}
            <h1 className={`${styles.display} ${styles.subpageTitle}`} data-section-parallax>
              {title}
            </h1>
            {meta ? <p className={`${styles.mono} ${styles.muted}`}>{meta}</p> : null}
            {lead ? <p className={`${styles.prose} ${styles.muted} ${styles.subpageLead}`}>{lead}</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PublicSectionCard({
  index,
  marker,
  title,
  id,
  ariaLabelledBy,
  children,
}: {
  index: string;
  marker: string;
  title?: string;
  id?: string;
  ariaLabelledBy?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={styles.section} aria-labelledby={ariaLabelledBy}>
      <div className={styles.container}>
        <div className={styles.sectionCard} data-card-reveal>
          <div className={styles.sectionMarker}>
            <span className={styles.sectionIndexPill}>{index}</span>
            <span className={styles.sectionMarkerLabel}>{`// ${marker}`}</span>
            <span className={styles.sectionMarkerRule} aria-hidden="true" />
          </div>
          <div className={styles.subpageBody}>
            {title ? (
              <h2
                id={ariaLabelledBy}
                className={`${styles.display} ${styles.headingLg}`}
                data-section-parallax
              >
                {title}
              </h2>
            ) : null}
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PublicEmptyCard({
  index,
  marker,
  title,
  message,
  action,
}: {
  index: string;
  marker: string;
  title: string;
  message: string;
  action?: { label: string; href: string };
}) {
  return (
    <PublicSectionCard index={index} marker={marker} title={title}>
      <p className={`${styles.prose} ${styles.muted}`}>{message}</p>
      {action ? (
        <div>
          <Link href={action.href} className={styles.textLink}>
            {action.label}
          </Link>
        </div>
      ) : null}
    </PublicSectionCard>
  );
}
