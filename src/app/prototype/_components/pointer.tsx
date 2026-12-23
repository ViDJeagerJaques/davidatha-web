"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { FINE_POINTER_QUERY, useMediaQuery } from "./use-media-query";
import styles from "./pointer.module.css";

function getCursorLabel(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null;
  const labeled = target.closest<HTMLElement>("[data-cursor-label]");
  if (labeled?.dataset.cursorLabel) return labeled.dataset.cursorLabel;
  if (target.closest("a")) return "Lihat";
  if (target.closest("button, summary")) return "";
  return null;
}

export function CursorRing() {
  const enabled = useMediaQuery(FINE_POINTER_QUERY);
  const rootRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 300, damping: 28, mass: 0.45 });
  const ringY = useSpring(y, { stiffness: 300, damping: 28, mass: 0.45 });

  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    if (!root) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set(event.clientX);
      y.set(event.clientY);
      root.dataset.visible = "true";
      const nextLabel = getCursorLabel(event.target);
      if (nextLabel !== null) {
        root.dataset.active = "true";
        root.dataset.labeled = nextLabel ? "true" : "false";
        setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
      } else {
        root.dataset.active = "false";
        root.dataset.labeled = "false";
        setLabel((prev) => (prev === "" ? prev : ""));
      }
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
        <span className={styles.ring}>{label ? <span className={styles.label}>{label}</span> : null}</span>
      </motion.span>
      <motion.span className={styles.dotLayer} style={{ x, y }}>
        <span className={styles.dot} />
      </motion.span>
    </div>
  );
}
