"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CommandTrigger } from "./command-palette";
import { useCommandPalette } from "./prototype-shell";
import { useStudioControls } from "./studio-controls";
import { REDUCED_MOTION_QUERY, useMediaQuery } from "./use-media-query";
import styles from "../prototype.module.css";

const CYCLE_WORDS = ["know", "find", "do", "search", "build", "explore"] as const;

export function Hero({ projectsEnabled = true }: { projectsEnabled?: boolean } = {}) {
  const { open, openPalette, triggerRef } = useCommandPalette();
  const { settings } = useStudioControls();
  const heroRef = useRef<HTMLElement>(null);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion || settings.paused) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setWordIndex((prev) => (prev + 1) % CYCLE_WORDS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [reducedMotion, settings.paused]);

  const activeWord = reducedMotion ? CYCLE_WORDS[0] : CYCLE_WORDS[wordIndex];

  return (
    <section ref={heroRef} className={styles.hero} aria-labelledby="prototype-hero-heading">
      <div className={`${styles.container} ${styles.heroInner}`}>
        <div className={styles.heroSearch} data-hero-search>
          <CommandTrigger triggerRef={triggerRef} open={open} onOpen={openPalette} />
        </div>
        <div className={styles.heroGrid}>
          <div className={styles.heroLeft}>
            <p className={`${styles.mono} ${styles.heroLabel}`} data-hero-label>
              Hi, this is me
            </p>
            <h1
              id="prototype-hero-heading"
              className={`${styles.display} ${styles.heroTitle}`}
              data-hero-title
            >
              David Atha
            </h1>
            <p className={styles.heroQuestion} data-hero-question>
              <span className={styles.srOnly}>What do you want to know?</span>
              <span aria-hidden="true">
                {"What do you want to "}
                <span className={styles.cycleSlot}>
                  <span key={activeWord} className={styles.cycleWord} data-cycle-word={activeWord}>
                    {activeWord}
                  </span>
                </span>
                ?
              </span>
            </p>
            <div className={styles.actions}>
              {projectsEnabled ? (
                <Link
                  href="/portfolio/projects"
                  className={`${styles.button} ${styles.buttonPrimary}`}
                >
                  Lihat proyek
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              ) : null}
              <Link href="/profile" className={`${styles.button} ${styles.buttonSecondary}`}>
                Tentang David
              </Link>
            </div>
          </div>
          <div className={styles.heroRight} aria-hidden="true">
            <div className={styles.portraitAnchor} data-portrait-placeholder />
          </div>
        </div>
      </div>
    </section>
  );
}
