"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { useEffect, useRef, type RefObject } from "react";
import { CursorRing } from "./pointer";

type MotionEnhancementsProps = {
  rootRef: RefObject<HTMLDivElement | null>;
  paused: boolean;
};

export function MotionEnhancements({ rootRef, paused }: MotionEnhancementsProps) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.14, smoothWheel: true, autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);
    const drive = (time: number) => {
      if (!document.hidden) lenis.raf(time * 1000);
    };
    gsap.ticker.add(drive);
    gsap.ticker.lagSmoothing(0);
    lenisRef.current = lenis;

    const context = gsap.context(() => {
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 92%", once: true },
          },
        );
      });
      root.querySelectorAll<HTMLElement>("[data-line-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          { yPercent: 105 },
          {
            yPercent: 0,
            duration: 0.95,
            ease: "power4.out",
            scrollTrigger: { trigger: element, start: "top 94%", once: true },
          },
        );
      });
      gsap.matchMedia(root).add("(min-width: 48rem)", () => {
        root.querySelectorAll<HTMLElement>("[data-drift]").forEach((element) => {
          gsap.fromTo(
            element,
            { x: 24 },
            {
              x: -24,
              ease: "none",
              scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: 1 },
            },
          );
        });
      });
      const title = root.querySelector<HTMLElement>("[data-hero-title]");
      if (title) {
        gsap.to(title, {
          y: -36,
          ease: "none",
          scrollTrigger: { trigger: title, start: "top top", end: "bottom top", scrub: 1 },
        });
      }
    }, root);

    const onVisibility = () => {
      if (document.hidden) {
        lenis.stop();
      } else {
        lenis.start();
        ScrollTrigger.refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => undefined);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      context.revert();
      gsap.ticker.remove(drive);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [rootRef]);

  useEffect(() => {
    if (paused) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, [paused]);

  return (
    <MotionConfig reducedMotion="user">
      <CursorRing />
    </MotionConfig>
  );
}
