"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { CommandTrigger } from "./command-palette";
import { HalftoneCanvas } from "./halftone-canvas";
import { useCommandPalette } from "./prototype-shell";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "./use-media-query";
import styles from "../prototype.module.css";

export function Hero() {
  const { open, openPalette, triggerRef } = useCommandPalette();
  const heroRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);

  useEffect(() => {
    const hero = heroRef.current;
    const portrait = portraitRef.current;
    if (!hero || !portrait || !finePointer || reducedMotion) {
      if (portrait) portrait.style.transform = "";
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;
    let running = false;

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      running = false;
    };

    const tick = () => {
      if (document.hidden) {
        stop();
        return;
      }
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      portrait.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      if (Math.abs(targetX - currentX) < 0.08 && Math.abs(targetY - currentY) < 0.08) {
        stop();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (!running && !document.hidden) {
        running = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      targetX = nx * 12;
      targetY = ny * 10;
      start();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      start();
    };

    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      portrait.style.transform = "";
    };
  }, [finePointer, reducedMotion]);

  return (
    <section
      ref={heroRef}
      className={styles.hero}
      aria-labelledby="prototype-hero-heading"
    >
      <HalftoneCanvas />
      <div className={`${styles.container} ${styles.heroInner}`}>
        <div className={styles.heroSearch}>
          <CommandTrigger triggerRef={triggerRef} open={open} onOpen={openPalette} />
        </div>
        <div className={styles.heroGrid}>
          <div className={styles.heroLeft}>
            <p className={`${styles.mono} ${styles.heroLabel}`}>HI, THIS IS ME</p>
            <p className={styles.heroLead}>David Atha. What are you gonna do?</p>
            <h1
              id="prototype-hero-heading"
              className={`${styles.display} ${styles.heroTitle}`}
              data-hero-title
            >
              David Atha<span className={styles.accent}>.</span>
            </h1>
            <p className={styles.heroStatement}>
              Membangun sistem yang membantu manusia mengambil keputusan.
            </p>
            <div className={styles.actions}>
              <Link
                href="/portfolio/projects"
                className={`${styles.button} ${styles.buttonPrimary}`}
              >
                Lihat proyek
                <ArrowUpRight aria-hidden="true" />
              </Link>
              <Link
                href="/profile"
                className={`${styles.button} ${styles.buttonSecondary}`}
              >
                Tentang David
              </Link>
            </div>
          </div>
          <div className={styles.heroRight} aria-hidden="true">
            <div ref={portraitRef} className={styles.portraitArea} data-portrait-placeholder>
              <span className={styles.portraitSilhouette} />
              <span className={styles.portraitInitials}>DA</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
