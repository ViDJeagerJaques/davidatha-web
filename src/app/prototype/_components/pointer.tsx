"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { FINE_POINTER_QUERY, useMediaQuery } from "./use-media-query";
import styles from "./pointer.module.css";

const isInteractive = (target: EventTarget | null) =>
  target instanceof Element && target.closest("a, button, summary") !== null;

export function CursorRing() {
  const enabled = useMediaQuery(FINE_POINTER_QUERY);
  const rootRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 320, damping: 28, mass: 0.45 });
  const ringY = useSpring(y, { stiffness: 320, damping: 28, mass: 0.45 });

  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    if (!root) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set(event.clientX);
      y.set(event.clientY);
      root.dataset.visible = "true";
      root.dataset.active = isInteractive(event.target) ? "true" : "false";
    };
    const onLeave = () => {
      root.dataset.visible = "false";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} className={styles.cursor} data-cursor-ring aria-hidden="true">
      <motion.span className={styles.ringLayer} style={{ x: ringX, y: ringY }}>
        <span className={styles.ring} />
      </motion.span>
      <motion.span className={styles.dotLayer} style={{ x, y }}>
        <span className={styles.dot} />
      </motion.span>
    </div>
  );
}

export function HeroCursorLine() {
  const enabled = useMediaQuery(FINE_POINTER_QUERY);
  const lineRef = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const lineX = useSpring(x, { stiffness: 80, damping: 22, mass: 0.7 });
  const lineY = useSpring(y, { stiffness: 80, damping: 22, mass: 0.7 });

  useEffect(() => {
    if (!enabled) return;
    const line = lineRef.current;
    const host = line?.parentElement;
    if (!line || !host) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set(event.clientX);
      y.set(event.clientY);
      line.dataset.visible = "true";
    };
    const onLeave = () => {
      line.dataset.visible = "false";
    };
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.span
      ref={lineRef}
      className={styles.heroLine}
      data-hero-line
      data-visible="false"
      aria-hidden="true"
      style={{ x: lineX, y: lineY }}
    />
  );
}
