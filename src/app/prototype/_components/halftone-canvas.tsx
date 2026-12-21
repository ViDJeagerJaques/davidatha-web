"use client";

import { useEffect, useRef } from "react";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "./use-media-query";
import styles from "../prototype.module.css";

type RgbaColor = { r: number; g: number; b: number; a: number };

function parseColor(input: string, fallback: RgbaColor): RgbaColor {
  const value = input.trim();
  if (value.startsWith("#")) {
    const hex = value.slice(1);
    if (hex.length === 6) {
      return {
        r: Number.parseInt(hex.slice(0, 2), 16),
        g: Number.parseInt(hex.slice(2, 4), 16),
        b: Number.parseInt(hex.slice(4, 6), 16),
        a: 1,
      };
    }
  }
  const match = value.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (match) {
    return {
      r: Number(match[1]),
      g: Number(match[2]),
      b: Number(match[3]),
      a: 1,
    };
  }
  return fallback;
}

function readThemePalette(element: HTMLElement): { dot: RgbaColor; maxAlpha: number } {
  const probe = document.createElement("span");
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  probe.style.pointerEvents = "none";
  const isDark =
    document.documentElement.dataset.theme === "dark" ||
    (!document.documentElement.dataset.theme &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  probe.style.color = isDark ? "var(--pde-link)" : "var(--pde-primary)";
  element.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  const fallback = isDark
    ? { r: 168, g: 187, b: 255, a: 1 }
    : { r: 0, g: 51, b: 217, a: 1 };
  return {
    dot: parseColor(computed, fallback),
    maxAlpha: isDark ? 0.34 : 0.28,
  };
}

export function HalftoneCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const interactive = finePointer && !reducedMotion;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let spacing = 22;
    let palette = readThemePalette(host);
    let pointerX = -9999;
    let pointerY = -9999;
    let smoothX = -9999;
    let smoothY = -9999;
    let pointerStrength = 0;
    let targetStrength = 0;
    let scrollOffset = 0;
    let targetScroll = 0;
    let rafId = 0;
    let running = false;
    let lastTime = 0;
    let hidden = document.hidden;

    const draw = (phase: number) => {
      context.clearRect(0, 0, width, height);
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const startX = (width - (cols - 1) * spacing) / 2;
      const startY = (height - (rows - 1) * spacing) / 2;
      const isNarrow = width < 768;
      const centerX = isNarrow ? width * 0.65 : width * 0.78;
      const centerY = isNarrow ? height * 0.78 : height * 0.52;
      const spreadX = isNarrow ? width * 0.75 : width * 0.44;
      const spreadY = isNarrow ? height * 0.48 : height * 0.58;
      const radiusInfluence = Math.min(220, Math.max(130, width * 0.16));
      const { r, g, b } = palette.dot;

      for (let row = 0; row < rows; row += 1) {
        const y = startY + row * spacing;
        const ny = (y - centerY) / spreadY;
        const waveShift = Math.sin(row * 0.28 + phase * 0.65) * 0.18;

        for (let col = 0; col < cols; col += 1) {
          const x = startX + col * spacing;
          const nx = (x - centerX) / spreadX;
          const rightFade = isNarrow
            ? Math.max(0, Math.min(1, (y / Math.max(1, height) - 0.18) / 0.55))
            : Math.max(0, Math.min(1, (x / Math.max(1, width) - 0.34) / 0.38));

          if (rightFade <= 0.01) continue;

          const radial = Math.exp(-(nx * nx * 0.95 + ny * ny * 1.15));
          const wave =
            0.5 +
            0.5 *
              Math.sin(nx * 2.5 + ny * 1.2 + phase + waveShift) *
              Math.cos(ny * 2.1 - nx * 0.8 + phase * 0.5);

          let intensity = (radial * 0.78 + wave * 0.28 * radial) * rightFade;
          if (intensity < 0.04) continue;

          let swell = 0;
          if (interactive && pointerStrength > 0.01) {
            const dx = x - smoothX;
            const dy = y - smoothY;
            const distSq = dx * dx + dy * dy;
            const maxSq = radiusInfluence * radiusInfluence;
            if (distSq < maxSq) {
              const t = 1 - Math.sqrt(distSq) / radiusInfluence;
              swell = t * t * (3 - 2 * t) * pointerStrength;
            }
          }

          intensity = Math.min(1, intensity + swell * 0.35);
          const baseRadius = isNarrow ? 1.05 : 1.15;
          const maxRadius = isNarrow ? 4.2 : 5.4;
          const dotRadius = Math.min(
            maxRadius,
            baseRadius + intensity * (isNarrow ? 2.6 : 3.4) + swell * 1.8,
          );
          const alpha = Math.min(palette.maxAlpha + 0.16, intensity * palette.maxAlpha + swell * 0.12);

          context.beginPath();
          context.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          context.arc(x, y, dotRadius, 0, Math.PI * 2);
          context.fill();
        }
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      running = false;
    };

    const tick = (now: number) => {
      if (hidden) {
        stopLoop();
        return;
      }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      const factor = 1 - Math.exp(-8 * dt);

      smoothX += (pointerX - smoothX) * factor;
      smoothY += (pointerY - smoothY) * factor;
      pointerStrength += (targetStrength - pointerStrength) * (1 - Math.exp(-6 * dt));
      scrollOffset += (targetScroll - scrollOffset) * factor;

      draw(scrollOffset);

      const settledPointer =
        Math.abs(targetStrength - pointerStrength) < 0.008 &&
        (targetStrength === 0 || (Math.abs(pointerX - smoothX) < 0.5 && Math.abs(pointerY - smoothY) < 0.5));
      const settledScroll = Math.abs(targetScroll - scrollOffset) < 0.002;

      if (settledPointer && settledScroll) {
        pointerStrength = targetStrength;
        scrollOffset = targetScroll;
        draw(scrollOffset);
        stopLoop();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!interactive || hidden || running) return;
      running = true;
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      spacing = width < 640 ? 18 : width < 1024 ? 20 : 22;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(scrollOffset);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = host.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside) {
        targetStrength = 0;
        startLoop();
        return;
      }
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      if (smoothX < -1000) {
        smoothX = pointerX;
        smoothY = pointerY;
      }
      targetStrength = 1;
      startLoop();
    };

    const onPointerLeave = () => {
      targetStrength = 0;
      startLoop();
    };

    const onScroll = () => {
      const heroHeight = Math.max(1, height);
      targetScroll = Math.min(1.8, (window.scrollY / heroHeight) * 0.9);
      startLoop();
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (hidden) {
        stopLoop();
      } else {
        lastTime = 0;
        draw(scrollOffset);
      }
    };

    const observer = new MutationObserver(() => {
      palette = readThemePalette(host);
      draw(scrollOffset);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const colorMedia = window.matchMedia("(prefers-color-scheme: dark)");
    const onSchemeChange = () => {
      palette = readThemePalette(host);
      draw(scrollOffset);
    };
    colorMedia.addEventListener("change", onSchemeChange);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    if (interactive) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
    }

    return () => {
      stopLoop();
      observer.disconnect();
      resizeObserver.disconnect();
      colorMedia.removeEventListener("change", onSchemeChange);
      if (interactive) {
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("scroll", onScroll);
        document.removeEventListener("visibilitychange", onVisibility);
      }
    };
  }, [finePointer, reducedMotion]);

  return (
    <div
      ref={hostRef}
      className={styles.halftoneLayer}
      data-halftone-layer
      data-interactive={finePointer && !reducedMotion ? "true" : "false"}
      aria-hidden="true"
    >
      <div className={styles.halftoneFallback} />
      <canvas ref={canvasRef} className={styles.halftoneCanvas} data-halftone-canvas />
    </div>
  );
}
