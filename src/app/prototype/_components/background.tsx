"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect } from "react";
import styles from "../prototype.module.css";

export function Background() {
  const reducedMotion = useReducedMotion();
  const offsetX = useMotionValue(0);
  const offsetY = useMotionValue(0);
  const x = useSpring(offsetX, { stiffness: 34, damping: 26, mass: 0.9 });
  const y = useSpring(offsetY, { stiffness: 34, damping: 26, mass: 0.9 });

  useEffect(() => {
    if (reducedMotion !== false) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      offsetX.set((event.clientX - window.innerWidth / 2) * 0.16);
      offsetY.set((event.clientY - window.innerHeight / 2) * 0.16);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [offsetX, offsetY, reducedMotion]);

  return (
    <div className={styles.layer} aria-hidden="true">
      <div className={styles.grid} data-parallax="grid" />
      <div className={styles.glowTrack} data-parallax="glow">
        <motion.div className={styles.glow} style={{ x, y }} />
      </div>
      <div className={styles.grain}>
        <svg>
          <filter id="prototype-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.55 0"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#prototype-grain)" />
        </svg>
      </div>
    </div>
  );
}
