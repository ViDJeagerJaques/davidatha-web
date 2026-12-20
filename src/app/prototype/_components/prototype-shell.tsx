"use client";

import { MotionConfig, useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect, useRef, type ReactNode } from "react";
import { Background } from "./background";
import { Navbar, MobileMenuOverlay, useMobileMenu } from "./navbar";
import { CursorRing } from "./pointer";
import { FINE_POINTER_QUERY, useMediaQuery } from "./use-media-query";
import styles from "../prototype.module.css";

const SCROLL_END = "max";

type PrototypeShellProps = {
  className?: string;
  footer: ReactNode;
  children: ReactNode;
};

export function PrototypeShell({ className = "", footer, children }: PrototypeShellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const reducedMotion = useReducedMotion();
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const menu = useMobileMenu();

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion !== false) return;

    gsap.registerPlugin(ScrollTrigger);
    let drive: ((time: number) => void) | null = null;
    const lenis = finePointer ? new Lenis({ lerp: 0.14, smoothWheel: true, autoRaf: false }) : null;
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      drive = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(drive);
      gsap.ticker.lagSmoothing(0);
      lenisRef.current = lenis;
    }

    const context = gsap.context(() => {
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 90%", once: true },
          },
        );
      });
      root.querySelectorAll<HTMLElement>("[data-line-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 1.1,
            ease: "power4.out",
            scrollTrigger: { trigger: element, start: "top 94%", once: true },
          },
        );
      });
      // Horizontal drift needs margin to stay inside the page, so it only runs on wide screens.
      gsap.matchMedia(root).add("(min-width: 48rem)", () => {
        root.querySelectorAll<HTMLElement>("[data-drift]").forEach((element) => {
          gsap.fromTo(
            element,
            { x: 40 },
            {
              x: -40,
              ease: "none",
              scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: 1 },
            },
          );
        });
      });
      const grid = root.querySelector<HTMLElement>('[data-parallax="grid"]');
      if (grid) {
        gsap.to(grid, {
          yPercent: 9,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: SCROLL_END, scrub: 1.4 },
        });
      }
      const glow = root.querySelector<HTMLElement>('[data-parallax="glow"]');
      if (glow) {
        gsap.to(glow, {
          y: 340,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: SCROLL_END, scrub: 1.2 },
        });
      }
      const title = root.querySelector<HTMLElement>("[data-hero-title]");
      if (title) {
        gsap.to(title, {
          y: -72,
          ease: "none",
          scrollTrigger: { trigger: title, start: "top top", end: "bottom top", scrub: 1 },
        });
      }
    }, root);

    document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => undefined);

    return () => {
      context.revert();
      if (lenis && drive) gsap.ticker.remove(drive);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [finePointer, reducedMotion]);

  useEffect(() => {
    if (!menu.open) return;
    lenisRef.current?.stop();
    return () => lenisRef.current?.start();
  }, [menu.open]);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} className={`${styles.scope} ${styles.root} ${className}`}>
        <a
          href="#prototype-main"
          className={styles.skipLink}
          inert={menu.open}
          aria-hidden={menu.open || undefined}
        >
          Lewati ke konten utama
        </a>
        <Navbar menu={menu} />
        <main
          id="prototype-main"
          tabIndex={-1}
          className={styles.content}
          inert={menu.open}
          aria-hidden={menu.open || undefined}
        >
          {children}
        </main>
        <div className={styles.content} inert={menu.open} aria-hidden={menu.open || undefined}>
          {footer}
        </div>
        <Background />
        {finePointer ? <CursorRing /> : null}
        <MobileMenuOverlay menu={menu} />
      </div>
    </MotionConfig>
  );
}
