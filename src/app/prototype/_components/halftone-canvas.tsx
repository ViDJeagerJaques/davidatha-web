"use client";

import { useEffect, useRef } from "react";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "./use-media-query";
import styles from "../prototype.module.css";

type RgbColor = { r: number; g: number; b: number };

function parseColor(input: string, fallback: RgbColor): RgbColor {
  const value = input.trim();
  if (value.startsWith("#") && value.length === 7) {
    return {
      r: Number.parseInt(value.slice(1, 3), 16),
      g: Number.parseInt(value.slice(3, 5), 16),
      b: Number.parseInt(value.slice(5, 7), 16),
    };
  }
  const match = value.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (match) {
    return {
      r: Number(match[1]),
      g: Number(match[2]),
      b: Number(match[3]),
    };
  }
  return fallback;
}

function readThemeColor(host: HTMLElement, token: string, fallback: RgbColor): RgbColor {
  const probe = document.createElement("span");
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  probe.style.pointerEvents = "none";
  probe.style.color = `var(${token})`;
  host.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  return parseColor(computed, fallback);
}

function isDarkMode(): boolean {
  return (
    document.documentElement.dataset.theme === "dark" ||
    (!document.documentElement.dataset.theme &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  );
}

function readBackgroundPalette(host: HTMLElement) {
  const dark = isDarkMode();
  return {
    primary: readThemeColor(
      host,
      "--pde-primary",
      dark ? { r: 114, g: 146, b: 255 } : { r: 0, g: 51, b: 217 },
    ),
    link: readThemeColor(
      host,
      dark ? "--pde-link" : "--pde-primary",
      dark ? { r: 168, g: 187, b: 255 } : { r: 0, g: 51, b: 217 },
    ),
    maxAlpha: dark ? 0.82 : 0.72,
  };
}

function readPortraitPalette(host: HTMLElement) {
  const dark = isDarkMode();
  return {
    cobalt: readThemeColor(
      host,
      "--pde-primary",
      dark ? { r: 114, g: 146, b: 255 } : { r: 0, g: 51, b: 217 },
    ),
    highlight: readThemeColor(
      host,
      dark ? "--pde-link" : "--pde-primary",
      dark ? { r: 168, g: 187, b: 255 } : { r: 0, g: 51, b: 217 },
    ),
    dark,
  };
}

export function HalftoneCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const interactive = finePointer && !reducedMotion;

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let palette = readBackgroundPalette(host);
    let pointerX = -9999;
    let pointerY = -9999;
    let smoothX = -9999;
    let smoothY = -9999;
    let pointerStrength = 0;
    let targetStrength = 0;
    let parallaxX = 0;
    let parallaxY = 0;
    let targetParallaxX = 0;
    let targetParallaxY = 0;
    let scrollPhase = 0;
    let targetScroll = 0;
    let flowPhase = 0;
    let rafId = 0;
    let lastTime = 0;
    let hidden = document.hidden;

    // Sculpted parametric wave-surface ribbons floating in the bottom-right corner.
    // Left and top hero stay clean showing only the 45° rhombus grid.
    const draw = (phase: number) => {
      context.clearRect(0, 0, width, height);
      const isNarrow = width < 768;
      const rows = isNarrow ? 20 : 28;
      const cols = isNarrow ? 34 : 52;
      const cursorRadius = Math.min(220, Math.max(130, width * 0.16));
      const verticalAmp = isNarrow ? 38 : 62;
      const depthSpread = isNarrow ? height * 0.34 : height * 0.44;
      const baseStartX = isNarrow ? width * 0.06 : width * 0.30;
      const baseSpanX = isNarrow ? width * 1.02 : width * 0.78;
      const { primary, link, maxAlpha } = palette;

      for (let row = 0; row < rows; row += 1) {
        const v = row / Math.max(1, rows - 1);
        const depthFade = 0.25 + 0.75 * Math.pow(v, 0.85);
        const rowOffsetY = (v - 0.12) * depthSpread;

        for (let col = 0; col < cols; col += 1) {
          const u = col / Math.max(1, cols - 1);

          // Diagonal ribbon spine sweeping from bottom-center up toward upper-right.
          const baseX = baseStartX + u * baseSpanX + (v - 0.5) * (isNarrow ? 32 : 56) + parallaxX * (0.4 + v * 0.6);
          const spineY =
            height * (isNarrow ? 0.96 : 1.02) -
            u * height * (isNarrow ? 0.40 : 0.56) +
            rowOffsetY * (0.55 + u * 0.18) +
            parallaxY * (0.4 + v * 0.6);

          // Flowing traveling wave along u (diagonal) and v (depth ribbon).
          const wave1 = Math.sin(u * 5.8 - phase * 1.05 + v * 2.1);
          const wave2 = Math.sin(u * 9.2 + v * 3.4 - phase * 0.68) * 0.32;
          const crestProfile = Math.exp(-Math.pow((v - 0.52 - Math.sin(u * 3.4 - phase * 0.45) * 0.14) / 0.34, 2));
          const combined = (wave1 + wave2) / 1.32;
          const heightNorm = Math.max(0, Math.min(1, (combined + 1) * 0.5));

          // Clear valleys (low alpha & tiny dots) vs. bold crest ridges.
          const elevation = heightNorm * 0.65 + crestProfile * 0.45;
          const leftEdgeFade = Math.max(0, Math.min(1, u / 0.28));
          const rightEdgeFade = Math.max(0, Math.min(1, (1 - u) / 0.08 + 0.55));
          const ribbonMask = Math.sin(v * Math.PI);
          const edgeMask = leftEdgeFade * rightEdgeFade * (0.18 + 0.82 * ribbonMask);

          if (edgeMask < 0.06 || elevation < 0.22) continue;

          let cursorLift = 0;
          if (interactive && pointerStrength > 0.01) {
            const dx = baseX - smoothX;
            const dy = spineY - smoothY;
            const distSq = dx * dx + dy * dy;
            if (distSq < cursorRadius * cursorRadius) {
              const t = 1 - Math.sqrt(distSq) / cursorRadius;
              cursorLift = t * t * (3 - 2 * t) * pointerStrength;
            }
          }

          const finalElev = Math.min(1, elevation + cursorLift * 0.28);
          const drawY = spineY - combined * verticalAmp * (0.45 + 0.55 * v) - crestProfile * 24 - cursorLift * 14;

          const baseRadius = isNarrow ? 0.6 : 0.75;
          const maxRadius = isNarrow ? 3.8 : 4.8;
          const dotRadius = Math.min(
            maxRadius,
            baseRadius + Math.pow(finalElev, 1.45) * (isNarrow ? 3.2 : 4.1) * edgeMask + cursorLift * 0.9,
          );
          const alpha = Math.min(
            maxAlpha,
            Math.pow(finalElev, 1.6) * edgeMask * depthFade * maxAlpha + cursorLift * 0.12,
          );

          if (dotRadius < 0.55 || alpha < 0.04) continue;

          const useLink = finalElev > 0.74;
          const c = useLink ? link : primary;

          context.beginPath();
          context.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha.toFixed(3)})`;
          context.arc(baseX, drawY, dotRadius, 0, Math.PI * 2);
          context.fill();
        }
      }
    };

    const setAnimatingState = (value: boolean) => {
      host.dataset.animating = value ? "true" : "false";
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      setAnimatingState(false);
    };

    const tick = (now: number) => {
      if (hidden || !interactive) {
        stopLoop();
        return;
      }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      flowPhase += dt * 0.65;
      const factor = 1 - Math.exp(-7 * dt);
      smoothX += (pointerX - smoothX) * factor;
      smoothY += (pointerY - smoothY) * factor;
      pointerStrength += (targetStrength - pointerStrength) * (1 - Math.exp(-6 * dt));
      parallaxX += (targetParallaxX - parallaxX) * (1 - Math.exp(-4 * dt));
      parallaxY += (targetParallaxY - parallaxY) * (1 - Math.exp(-4 * dt));
      scrollPhase += (targetScroll - scrollPhase) * factor;

      draw(flowPhase + scrollPhase);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!interactive || hidden || rafId) return;
      lastTime = 0;
      setAnimatingState(true);
      rafId = window.requestAnimationFrame(tick);
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(flowPhase + scrollPhase);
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
        targetParallaxX = 0;
        targetParallaxY = 0;
        return;
      }
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      const nx = pointerX / Math.max(1, rect.width) - 0.5;
      const ny = pointerY / Math.max(1, rect.height) - 0.5;
      targetParallaxX = nx * 16;
      targetParallaxY = ny * 12;
      if (smoothX < -1000) {
        smoothX = pointerX;
        smoothY = pointerY;
      }
      targetStrength = 1;
    };

    const onPointerLeave = () => {
      targetStrength = 0;
      targetParallaxX = 0;
      targetParallaxY = 0;
    };

    const onScroll = () => {
      const heroHeight = Math.max(1, height);
      targetScroll = Math.min(1.5, (window.scrollY / heroHeight) * 0.85);
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (hidden) {
        stopLoop();
      } else {
        draw(flowPhase + scrollPhase);
        startLoop();
      }
    };

    const observer = new MutationObserver(() => {
      palette = readBackgroundPalette(host);
      draw(flowPhase + scrollPhase);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const colorMedia = window.matchMedia("(prefers-color-scheme: dark)");
    const onSchemeChange = () => {
      palette = readBackgroundPalette(host);
      draw(flowPhase + scrollPhase);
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
      startLoop();
    } else {
      setAnimatingState(false);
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
  }, [interactive]);

  return (
    <div
      ref={hostRef}
      className={styles.halftoneLayer}
      data-halftone-layer
      data-interactive={interactive ? "true" : "false"}
      data-animating={interactive ? "true" : "false"}
      aria-hidden="true"
    >
      <div className={styles.gridLayer} />
      <div className={styles.glowLayer} />
      <div className={styles.halftoneFallback} />
      <canvas ref={canvasRef} className={styles.halftoneCanvas} data-halftone-canvas />
    </div>
  );
}

export function PortraitHalftone() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const interactive = finePointer && !reducedMotion;

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const sampleCanvas = document.createElement("canvas");
    const sampleCtx = sampleCanvas.getContext("2d");
    if (!sampleCtx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let palette = readPortraitPalette(host);
    let sampled: Float32Array = new Float32Array(0);
    let cols = 0;
    let rows = 0;
    let spacing = 7;
    let pointerX = -9999;
    let pointerY = -9999;
    let smoothX = -9999;
    let smoothY = -9999;
    let pointerStrength = 0;
    let targetStrength = 0;
    let flowPhase = 0;
    let rafId = 0;
    let lastTime = 0;
    let hidden = document.hidden;

    // Sample only the pure DA letterform (no square dot-board backing).
    const buildMask = () => {
      spacing = width < 180 ? 5 : width < 260 ? 6 : 7;
      cols = Math.max(1, Math.floor(width / spacing));
      rows = Math.max(1, Math.floor(height / spacing));
      sampleCanvas.width = cols;
      sampleCanvas.height = rows;
      sampleCtx.clearRect(0, 0, cols, rows);

      sampleCtx.fillStyle = "rgba(255,255,255,1)";
      sampleCtx.textAlign = "center";
      sampleCtx.textBaseline = "middle";
      const displayFamily = getComputedStyle(host).fontFamily || "sans-serif";
      sampleCtx.font = `700 ${Math.round(cols * 0.72)}px ${displayFamily}`;
      sampleCtx.fillText("DA", cols * 0.5, rows * 0.48);

      const image = sampleCtx.getImageData(0, 0, cols, rows).data;
      sampled = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i += 1) {
        sampled[i] = image[i * 4 + 3] / 255;
      }
    };

    const draw = (phase: number) => {
      context.clearRect(0, 0, width, height);
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;
      const influence = Math.max(70, width * 0.34);

      for (let row = 0; row < rows; row += 1) {
        const yNorm = row / Math.max(1, rows - 1);
        // Bottom edge dissolves smoothly into the flowing wave below.
        const dissolve = yNorm < 0.54 ? 1 : Math.max(0, 1 - (yNorm - 0.54) / 0.42);
        if (dissolve <= 0.02) continue;

        const y = offsetY + row * spacing;
        for (let col = 0; col < cols; col += 1) {
          const base = sampled[row * cols + col];
          if (base < 0.12) continue;

          const xNorm = col / Math.max(1, cols - 1);
          const x = offsetX + col * spacing;
          const toneGrad = 0.55 + 0.45 * (1 - xNorm * 0.45);
          const waveRipple = Math.sin(col * 0.34 - row * 0.22 - phase * 1.1) * 0.12;

          let lift = 0;
          if (interactive && pointerStrength > 0.01) {
            const dx = x - smoothX;
            const dy = y - smoothY;
            const distSq = dx * dx + dy * dy;
            if (distSq < influence * influence) {
              const t = 1 - Math.sqrt(distSq) / influence;
              lift = t * t * (3 - 2 * t) * pointerStrength;
            }
          }

          const strength = Math.min(1, base * toneGrad * (0.9 + waveRipple) * dissolve + lift * 0.18);
          const c = base > 0.72 && xNorm < 0.65 ? palette.highlight : palette.cobalt;
          const radius = Math.max(0.65, spacing * 0.42 * strength + lift * 0.5);
          const alpha = Math.min(0.88, strength * dissolve * (palette.dark ? 0.84 : 0.78));

          if (alpha < 0.05) continue;

          context.beginPath();
          context.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha.toFixed(3)})`;
          context.arc(x, y - lift * 3 + waveRipple * 2.5, radius, 0, Math.PI * 2);
          context.fill();
        }
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (hidden || !interactive) {
        stopLoop();
        return;
      }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      flowPhase += dt * 0.65;
      const factor = 1 - Math.exp(-8 * dt);
      smoothX += (pointerX - smoothX) * factor;
      smoothY += (pointerY - smoothY) * factor;
      pointerStrength += (targetStrength - pointerStrength) * (1 - Math.exp(-6 * dt));
      draw(flowPhase);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!interactive || hidden || rafId) return;
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildMask();
      draw(flowPhase);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = host.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside) {
        targetStrength = 0;
        return;
      }
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      if (smoothX < -1000) {
        smoothX = pointerX;
        smoothY = pointerY;
      }
      targetStrength = 1;
    };

    const onLeave = () => {
      targetStrength = 0;
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (hidden) stopLoop();
      else {
        draw(flowPhase);
        startLoop();
      }
    };

    const observer = new MutationObserver(() => {
      palette = readPortraitPalette(host);
      draw(flowPhase);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    document.fonts.ready.then(() => {
      buildMask();
      draw(flowPhase);
    }).catch(() => undefined);

    if (interactive) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
      startLoop();
    }

    return () => {
      stopLoop();
      observer.disconnect();
      resizeObserver.disconnect();
      if (interactive) {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeave);
        document.removeEventListener("visibilitychange", onVisibility);
      }
    };
  }, [interactive]);

  return (
    <div
      ref={hostRef}
      className={styles.portraitArea}
      data-portrait-placeholder
      data-interactive={interactive ? "true" : "false"}
    >
      <canvas ref={canvasRef} className={styles.portraitCanvas} data-portrait-canvas />
      <span className={styles.portraitFallback}>DA</span>
    </div>
  );
}
