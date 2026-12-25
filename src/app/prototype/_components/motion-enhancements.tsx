"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect, useRef, type RefObject } from "react";
import { CursorRing } from "./pointer";

type MotionEnhancementsProps = {
  rootRef: RefObject<HTMLDivElement | null>;
  paused: boolean;
};

export function MotionEnhancements({ rootRef, paused }: MotionEnhancementsProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const pausedRef = useRef(paused);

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
      root.querySelectorAll<HTMLElement>("[data-card-reveal]").forEach((card) => {
        gsap.set(card, {
          opacity: 0,
          y: 48,
          scale: 0.98,
          filter: "blur(4px)",
        });

        const children = Array.from(card.children).filter(
          (node): node is HTMLElement => node instanceof HTMLElement,
        );
        if (children.length > 0) {
          gsap.set(children, { opacity: 0, y: 18 });
        }

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            once: true,
          },
        });

        timeline.to(card, {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.9,
          ease: "power3.out",
          clearProps: "filter",
        });

        if (children.length > 0) {
          timeline.to(
            children,
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: "power3.out",
              stagger: 0.08,
            },
            "-=0.68",
          );
        }
      });

      root.querySelectorAll<HTMLElement>("[data-section-parallax]").forEach((element) => {
        gsap.fromTo(
          element,
          { y: 14 },
          {
            y: -14,
            ease: "none",
            scrollTrigger: {
              trigger: element,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          },
        );
      });

      root.querySelectorAll<HTMLElement>("[data-line-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          { yPercent: 105 },
          {
            yPercent: 0,
            duration: 0.9,
            ease: "power4.out",
            scrollTrigger: { trigger: element, start: "top 90%", once: true },
          },
        );
      });

      gsap.matchMedia(root).add("(min-width: 48rem)", () => {
        root.querySelectorAll<HTMLElement>("[data-drift]").forEach((element) => {
          gsap.fromTo(
            element,
            { x: 18 },
            {
              x: -18,
              ease: "none",
              scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: 1 },
            },
          );
        });
      });
    }, root);

    const onVisibility = () => {
      if (document.hidden) {
        lenis.stop();
      } else {
        if (!pausedRef.current) lenis.start();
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
    pausedRef.current = paused;
    if (paused) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, [paused]);

  return <CursorRing />;
}
