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
    dot: readThemeColor(
      host,
      dark ? "--pde-link" : "--pde-primary",
      dark ? { r: 168, g: 187, b: 255 } : { r: 0, g: 51, b: 217 },
    ),
    maxAlpha: dark ? 0.54 : 0.48,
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
    cream: readThemeColor(
      host,
      dark ? "--pde-text" : "--pde-raised",
      dark ? { r: 232, g: 220, b: 192 } : { r: 255, g: 251, b: 242 },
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
    let spacing = 22;
    let palette = readBackgroundPalette(host);
    let pointerX = -9999;
    let pointerY = -9999;
    let smoothX = -9999;
    let smoothY = -9999;
    let pointerStrength = 0;
    let targetStrength = 0;
    let scrollPhase = 0;
    let targetScroll = 0;
    let flowPhase = 0;
    let rafId = 0;
    let lastTime = 0;
    let hidden = document.hidden;

    const draw = (phase: number) => {
      context.clearRect(0, 0, width, height);
      const isNarrow = width < 768;
      const cols = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / spacing) + 3;
      const startX = (width - (cols - 1) * spacing) / 2;
      const startY = (height - (rows - 1) * spacing) / 2;
      const cursorRadius = Math.min(240, Math.max(140, width * 0.18));
      const liftScale = isNarrow ? 16 : 26;
      const { r, g, b } = palette.dot;

      for (let row = 0; row < rows; row += 1) {
        const baseY = startY + row * spacing;
        const ny = baseY / Math.max(1, height);

        for (let col = 0; col < cols; col += 1) {
          const x = startX + col * spacing;
          const nx = x / Math.max(1, width);

          // Diagonal sweep mask: concentrated right & bottom, fades cleanly before left text.
          const diagField = isNarrow
            ? ny * 0.92 + nx * 0.34 - 0.36
            : nx * 0.78 + ny * 0.62 - 0.42;
          const regionMask = Math.max(0, Math.min(1, diagField / 0.56));
          if (regionMask <= 0.01) continue;

          // Flowing wave surface moving diagonally from bottom-center up toward top-right.
          const primaryWave = Math.sin(nx * 6.2 - ny * 4.4 - phase * 1.15);
          const secondaryWave = Math.sin(nx * 10.5 + ny * 3.1 - phase * 0.72) * 0.35;
          const crossRipple = Math.cos(ny * 7.8 - nx * 2.2 - phase * 0.5) * 0.2;
          const waveRaw = (primaryWave + secondaryWave + crossRipple) / 1.55;
          const ridge = Math.max(0, Math.min(1, (waveRaw + 1) * 0.5));

          // Prominent diagonal crest sweeping from bottom-center toward upper-right.
          const distToCrest = Math.abs(ny - (1.06 - nx * 0.86) - Math.sin(nx * 4.2 - phase * 0.6) * 0.055);
          const crestBand = Math.exp(-(distToCrest * distToCrest) / (isNarrow ? 0.09 : 0.065));

          let cursorLift = 0;
          if (interactive && pointerStrength > 0.01) {
            const dx = x - smoothX;
            const dy = baseY - smoothY;
            const distSq = dx * dx + dy * dy;
            if (distSq < cursorRadius * cursorRadius) {
              const t = 1 - Math.sqrt(distSq) / cursorRadius;
              cursorLift = t * t * (3 - 2 * t) * pointerStrength;
            }
          }

          const elevation = Math.min(1, ridge * 0.62 + crestBand * 0.52 + cursorLift * 0.26);
          const visibility = regionMask * (0.28 + elevation * 0.72);
          if (visibility < 0.04) continue;

          const drawY = baseY - (elevation - 0.35) * liftScale * regionMask - cursorLift * 9;
          const baseRadius = isNarrow ? 0.95 : 1.05;
          const maxRadius = isNarrow ? 4.4 : 5.4;
          const dotRadius = Math.min(
            maxRadius,
            baseRadius + elevation * (isNarrow ? 2.9 : 3.7) * regionMask + cursorLift * 0.9,
          );
          const alpha = Math.min(
            palette.maxAlpha,
            visibility * palette.maxAlpha * (0.45 + elevation * 0.55) + cursorLift * 0.1,
          );

          context.beginPath();
          context.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          context.arc(x, drawY, dotRadius, 0, Math.PI * 2);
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

      flowPhase += dt * 0.62;
      const factor = 1 - Math.exp(-8 * dt);
      smoothX += (pointerX - smoothX) * factor;
      smoothY += (pointerY - smoothY) * factor;
      pointerStrength += (targetStrength - pointerStrength) * (1 - Math.exp(-6 * dt));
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
      spacing = width < 640 ? 18 : width < 1024 ? 20 : 22;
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

    const onPointerLeave = () => {
      targetStrength = 0;
    };

    const onScroll = () => {
      const heroHeight = Math.max(1, height);
      targetScroll = Math.min(1.4, (window.scrollY / heroHeight) * 0.7);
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
    let spacing = 8;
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

    const buildMask = () => {
      spacing = width < 220 ? 6 : width < 300 ? 7 : 8;
      cols = Math.max(1, Math.floor(width / spacing));
      rows = Math.max(1, Math.floor(height / spacing));
      sampleCanvas.width = cols;
      sampleCanvas.height = rows;
      sampleCtx.clearRect(0, 0, cols, rows);

      const arch = sampleCtx.createRadialGradient(
        cols * 0.5,
        rows * 0.44,
        cols * 0.08,
        cols * 0.5,
        rows * 0.5,
        cols * 0.56,
      );
      arch.addColorStop(0, "rgba(255,255,255,0.46)");
      arch.addColorStop(0.6, "rgba(255,255,255,0.2)");
      arch.addColorStop(1, "rgba(255,255,255,0)");
      sampleCtx.fillStyle = arch;
      sampleCtx.fillRect(0, 0, cols, rows);

      sampleCtx.fillStyle = "rgba(255,255,255,0.98)";
      sampleCtx.textAlign = "center";
      sampleCtx.textBaseline = "middle";
      const displayFamily = getComputedStyle(host).fontFamily || "sans-serif";
      sampleCtx.font = `700 ${Math.round(cols * 0.6)}px ${displayFamily}`;
      sampleCtx.fillText("DA", cols * 0.5, rows * 0.47);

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
      const influence = Math.max(85, width * 0.36);

      for (let row = 0; row < rows; row += 1) {
        const y = offsetY + row * spacing;
        const bottomBlend = Math.max(0.28, Math.min(1, 1 - Math.max(0, row / rows - 0.72) / 0.28));
        for (let col = 0; col < cols; col += 1) {
          const base = sampled[row * cols + col];
          if (base < 0.08) continue;

          const x = offsetX + col * spacing;
          const waveShift = Math.sin(col * 0.26 - row * 0.18 - phase) * 0.08;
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

          const strength = Math.min(1, base * (0.94 + waveShift) * bottomBlend + lift * 0.18);
          const isHighlight = base > 0.72;
          const color = isHighlight
            ? palette.dark
              ? palette.cream
              : palette.cobalt
            : palette.cobalt;
          const radius = Math.max(0.85, spacing * 0.45 * strength + lift * 0.65);
          const alpha = isHighlight
            ? Math.min(0.92, strength * (palette.dark ? 0.88 : 0.86))
            : Math.min(0.56, strength * (palette.dark ? 0.48 : 0.44));

          context.beginPath();
          context.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha.toFixed(3)})`;
          context.arc(x, y - lift * 3.5, radius, 0, Math.PI * 2);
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
      flowPhase += dt * 0.62;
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
