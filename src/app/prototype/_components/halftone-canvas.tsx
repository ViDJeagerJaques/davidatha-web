"use client";

import { useEffect, useRef } from "react";
import { useStudioControls } from "./studio-controls";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "./use-media-query";
import styles from "../prototype.module.css";

type RgbColor = { r: number; g: number; b: number };

type DustParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  useAccent: boolean;
};

type SampledPoint = {
  nx: number;
  ny: number;
  lum: number;
  alpha: number;
};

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
    return { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) };
  }
  return fallback;
}

function readTokenColor(host: HTMLElement, token: string, fallback: RgbColor): RgbColor {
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

function readPalette(host: HTMLElement) {
  const dark = isDarkMode();
  return {
    dark,
    canvas: readTokenColor(
      host,
      "--pde-canvas",
      dark ? { r: 8, g: 15, b: 41 } : { r: 232, g: 220, b: 192 },
    ),
    text: readTokenColor(
      host,
      "--pde-text",
      dark ? { r: 232, g: 220, b: 192 } : { r: 23, g: 23, b: 23 },
    ),
    textMuted: readTokenColor(
      host,
      "--pde-text-muted",
      dark ? { r: 167, g: 180, b: 208 } : { r: 87, g: 81, b: 68 },
    ),
    primary: readTokenColor(
      host,
      "--pde-primary",
      dark ? { r: 114, g: 146, b: 255 } : { r: 0, g: 51, b: 217 },
    ),
    link: readTokenColor(
      host,
      "--pde-link",
      dark ? { r: 168, g: 187, b: 255 } : { r: 0, g: 51, b: 217 },
    ),
  };
}

function createDustParticles(count: number): DustParticle[] {
  const list: DustParticle[] = [];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i += 1) {
    list.push({
      x: rand(),
      y: rand(),
      vx: (rand() - 0.5) * 0.012,
      vy: (rand() - 0.5) * 0.01 - 0.002,
      size: 0.6 + rand() * 1.2,
      alpha: 0.08 + rand() * 0.27,
      phase: rand() * Math.PI * 2,
      useAccent: rand() > 0.45,
    });
  }
  return list;
}

function sampleDaSilhouette(
  targetWidth: number,
  targetHeight: number,
  spacing: number,
  fontFamily: string,
): SampledPoint[] {
  const cols = Math.max(1, Math.floor(targetWidth / spacing));
  const rows = Math.max(1, Math.floor(targetHeight / spacing));
  const off = document.createElement("canvas");
  off.width = cols;
  off.height = rows;
  const ctx = off.getContext("2d");
  if (!ctx) return [];

  ctx.clearRect(0, 0, cols, rows);
  ctx.fillStyle = "rgba(255,255,255,1)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${Math.round(cols * 0.68)}px ${fontFamily}`;
  ctx.fillText("DA", cols * 0.5, rows * 0.48);

  const data = ctx.getImageData(0, 0, cols, rows).data;
  const points: SampledPoint[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = (r * cols + c) * 4;
      const alpha = data[idx + 3] / 255;
      if (alpha < 0.15) continue;
      points.push({
        nx: (c + 0.5) / cols - 0.5,
        ny: (r + 0.5) / rows - 0.5,
        lum: 0.85,
        alpha,
      });
    }
  }
  return points;
}

function sampleImageToPoints(
  img: HTMLImageElement,
  targetWidth: number,
  targetHeight: number,
  spacing: number,
): SampledPoint[] {
  const cols = Math.max(1, Math.floor(targetWidth / spacing));
  const rows = Math.max(1, Math.floor(targetHeight / spacing));
  const off = document.createElement("canvas");
  off.width = cols;
  off.height = rows;
  const ctx = off.getContext("2d");
  if (!ctx) return [];

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = cols / Math.max(1, rows);
  let drawW = cols;
  let drawH = rows;
  let dx = 0;
  let dy = 0;
  if (imgRatio > boxRatio) {
    drawH = cols / imgRatio;
    dy = (rows - drawH) * 0.5;
  } else {
    drawW = rows * imgRatio;
    dx = (cols - drawW) * 0.5;
  }

  ctx.clearRect(0, 0, cols, rows);
  ctx.drawImage(img, dx, dy, drawW, drawH);

  const data = ctx.getImageData(0, 0, cols, rows).data;
  const points: SampledPoint[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = (r * cols + c) * 4;
      const alpha = data[idx + 3] / 255;
      if (alpha < 0.15) continue;
      const red = data[idx] / 255;
      const green = data[idx + 1] / 255;
      const blue = data[idx + 2] / 255;
      const lum = 0.299 * red + 0.587 * green + 0.114 * blue;
      points.push({
        nx: (c + 0.5) / cols - 0.5,
        ny: (r + 0.5) / rows - 0.5,
        lum,
        alpha,
      });
    }
  }
  return points;
}

export function HalftoneCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const { settings, setPointCount } = useStudioControls();
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const settingsRef = useRef(settings);
  const loadedImageRef = useRef<{ url: string; img: HTMLImageElement } | null>(null);
  const redrawRef = useRef<(() => void) | null>(null);
  const resampleRef = useRef<(() => void) | null>(null);
  const reportCountRef = useRef(setPointCount);
  const lastReportedCount = useRef(-1);

  const canAnimate = !reducedMotion && !settings.paused;

  useEffect(() => {
    settingsRef.current = settings;
    redrawRef.current?.();
  }, [settings]);

  useEffect(() => {
    reportCountRef.current = setPointCount;
  }, [setPointCount]);

  useEffect(() => {
    const url = settings.photoUrl;
    if (!url) {
      loadedImageRef.current = null;
      resampleRef.current?.();
      redrawRef.current?.();
      return;
    }
    const img = new Image();
    img.onload = () => {
      if (settingsRef.current.photoUrl === url) {
        loadedImageRef.current = { url, img };
        resampleRef.current?.();
        redrawRef.current?.();
      }
    };
    img.onerror = () => {
      if (settingsRef.current.photoUrl === url) {
        loadedImageRef.current = null;
        resampleRef.current?.();
        redrawRef.current?.();
      }
    };
    img.src = url;
  }, [settings.photoUrl]);

  useEffect(() => {
    resampleRef.current?.();
    redrawRef.current?.();
  }, [settings.dotSpacing, settings.portraitScale]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let palette = readPalette(host);
    let dust: DustParticle[] = [];
    let portraitPoints: SampledPoint[] = [];
    let portraitBox = { cx: 0, cy: 0, w: 0, h: 0 };
    let pointerX = -9999;
    let pointerY = -9999;
    let smoothX = -9999;
    let smoothY = -9999;
    let pointerStrength = 0;
    let targetStrength = 0;
    let scrollOffset = 0;
    let targetScroll = 0;
    let flowPhase = 0;
    let dustTime = 0;
    let rafId = 0;
    let lastTime = 0;
    let hidden = document.hidden;

    const getPortraitMetrics = () => {
      const isNarrow = width < 768;
      const scale = settingsRef.current.portraitScale;
      const baseSize = isNarrow
        ? Math.min(width * 0.56, 220)
        : Math.min(width * 0.28, height * 0.54, 380);
      const size = Math.max(120, baseSize * scale);
      const cx = isNarrow ? width * 0.58 : width * 0.76;
      const cy = isNarrow ? height * 0.74 : height * 0.58;
      return { cx, cy, w: size, h: size };
    };

    const resamplePortrait = () => {
      if (width <= 0 || height <= 0) return;
      portraitBox = getPortraitMetrics();
      const s = settingsRef.current;
      const fontFamily = getComputedStyle(host).fontFamily || "sans-serif";
      const loaded = loadedImageRef.current;
      if (loaded && loaded.url === s.photoUrl) {
        portraitPoints = sampleImageToPoints(loaded.img, portraitBox.w, portraitBox.h, s.dotSpacing);
      } else {
        portraitPoints = sampleDaSilhouette(portraitBox.w, portraitBox.h, s.dotSpacing, fontFamily);
      }
    };

    const drawGridLayer = (showGrid: boolean) => {
      const { canvas: bg, primary, dark } = palette;
      context.fillStyle = `rgb(${bg.r}, ${bg.g}, ${bg.b})`;
      context.fillRect(0, 0, width, height);
      if (!showGrid) return;

      const step = 56;
      const alpha = dark ? 0.14 : 0.16;
      context.save();
      context.strokeStyle = `rgba(${primary.r}, ${primary.g}, ${primary.b}, ${alpha})`;
      context.lineWidth = 1;
      context.beginPath();
      const span = width + height;
      for (let d = -span; d <= span; d += step) {
        context.moveTo(d, 0);
        context.lineTo(d + height, height);
        context.moveTo(d, 0);
        context.lineTo(d - height, height);
      }
      context.stroke();
      context.restore();
    };

    const drawDustLayer = (time: number) => {
      if (!settingsRef.current.showDust) return;
      const { primary, text, textMuted, dark } = palette;
      for (let i = 0; i < dust.length; i += 1) {
        const p = dust[i];
        const x = ((p.x + p.vx * time) % 1 + 1) % 1 * width;
        const y = ((p.y + p.vy * time) % 1 + 1) % 1 * height;
        const twinkle = 0.65 + 0.35 * Math.sin(time * 1.4 + p.phase);
        const leftDim = x < width * 0.45 ? 0.48 : 1;
        const alpha = Math.max(0.05, Math.min(0.35, p.alpha * twinkle * leftDim));
        const col = p.useAccent ? primary : dark ? text : textMuted;
        context.beginPath();
        context.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha.toFixed(3)})`;
        context.arc(x, y, p.size, 0, Math.PI * 2);
        context.fill();
      }
    };

    const drawGlowLayer = (intensityPct: number) => {
      if (intensityPct <= 0) return;
      const { primary, dark } = palette;
      const strength = intensityPct / 100;
      const alpha = (dark ? 0.24 : 0.06) * strength;
      if (alpha <= 0.004) return;
      const gx = width * 0.78;
      const gy = height * 0.74;
      const radius = Math.max(width, height) * 0.46;
      const grad = context.createRadialGradient(gx, gy, 0, gx, gy, radius);
      grad.addColorStop(0, `rgba(${primary.r}, ${primary.g}, ${primary.b}, ${Math.min(0.42, alpha).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(${primary.r}, ${primary.g}, ${primary.b}, ${(alpha * 0.35).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${primary.r}, ${primary.g}, ${primary.b}, 0)`);
      context.fillStyle = grad;
      context.fillRect(0, 0, width, height);
    };

    const drawWaveMesh = (
      rows: number,
      cols: number,
      phase: number,
      heightFactor: number,
      isFront: boolean,
    ): number => {
      const isNarrow = width < 768;
      const { primary, link, dark } = palette;
      const cursorRadius = Math.min(220, Math.max(130, width * 0.16));
      let drawn = 0;

      for (let r = 0; r < rows; r += 1) {
        const v = r / Math.max(1, rows - 1);
        // Simple 3D perspective depth from back (0) to front edge (1).
        const persp = 0.72 + v * 0.42;
        const depthAlpha = 0.22 + v * 0.78;

        for (let c = 0; c < cols; c += 1) {
          const u = c / Math.max(1, cols - 1);
          const xStart = isNarrow ? width * 0.02 : width * (isFront ? 0.24 : 0.30);
          const xSpan = isNarrow ? width * 1.06 : width * (isFront ? 0.86 : 0.78);
          const baseX = xStart + u * xSpan + (v - 0.5) * 44 * persp;

          // Diagonal sweep rising from bottom-center past the bottom edge up to top-right.
          const ridgeBaseY =
            height * (isFront ? 1.06 : 0.96) -
            u * height * (isNarrow ? 0.42 : isFront ? 0.54 : 0.60) +
            v * height * (isFront ? 0.30 : 0.26);

          const waveVal =
            Math.sin(u * 6.2 + v * 2.4 - phase * (isFront ? 1.1 : 0.85)) * 0.65 +
            Math.cos(u * 4.1 - v * 3.8 + phase * 0.6) * 0.35;
          const crest = Math.exp(-Math.pow((v - 0.46 - Math.sin(u * 3.2 - phase * 0.4) * 0.12) / 0.34, 2));
          const elevation = Math.max(0, Math.min(1, (waveVal + 1) * 0.42 + crest * 0.42));

          let cursorLift = 0;
          if (finePointer && !reducedMotion && pointerStrength > 0.01) {
            const dx = baseX - smoothX;
            const dy = ridgeBaseY - smoothY;
            const distSq = dx * dx + dy * dy;
            if (distSq < cursorRadius * cursorRadius) {
              const t = 1 - Math.sqrt(distSq) / cursorRadius;
              cursorLift = t * t * (3 - 2 * t) * pointerStrength;
            }
          }

          const leftFade = Math.max(0, Math.min(1, u / 0.26));
          if (leftFade < 0.04 || elevation < 0.16) continue;

          const amp = (isNarrow ? 42 : 76) * heightFactor * persp;
          const drawY = ridgeBaseY - (elevation - 0.3) * amp - cursorLift * 14;
          if (drawY > height + 12 || drawY < -12) continue;

          const maxR = isFront ? (isNarrow ? 3.5 : 4.5) : isNarrow ? 2.5 : 3.2;
          const dotRadius = Math.max(
            0.55,
            Math.min(maxR, (0.65 + Math.pow(elevation, 1.4) * (maxR - 0.65)) * leftFade * persp + cursorLift * 0.7),
          );
          const baseAlpha = isFront ? (dark ? 0.8 : 0.66) : dark ? 0.46 : 0.38;
          const alpha = Math.min(
            baseAlpha,
            Math.pow(elevation, 1.45) * leftFade * depthAlpha * baseAlpha + cursorLift * 0.1,
          );
          if (alpha < 0.04) continue;

          const col = isFront && elevation > 0.68 ? link : primary;
          context.beginPath();
          context.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha.toFixed(3)})`;
          context.arc(baseX, drawY, dotRadius, 0, Math.PI * 2);
          context.fill();
          drawn += 1;
        }
      }
      return drawn;
    };

    const drawPortraitLayer = (): number => {
      const { text, primary, dark } = palette;
      const spacing = settingsRef.current.dotSpacing;
      const maxDot = Math.max(1.6, spacing * 0.46);
      let drawn = 0;

      for (let i = 0; i < portraitPoints.length; i += 1) {
        const pt = portraitPoints[i];
        const px = portraitBox.cx + pt.nx * portraitBox.w;
        const py = portraitBox.cy + pt.ny * portraitBox.h;
        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

        if (dark) {
          const light = Math.pow(pt.lum, 0.9) * pt.alpha;
          if (light < 0.1) continue;
          const isHighlight = light > 0.62;
          const col = isHighlight ? text : primary;
          const radius = Math.max(0.7, maxDot * Math.min(1, light));
          const alpha = Math.min(0.92, light * 0.92);
          context.beginPath();
          context.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha.toFixed(3)})`;
          context.arc(px, py, radius, 0, Math.PI * 2);
          context.fill();
          drawn += 1;
        } else {
          const ink = Math.pow(1 - pt.lum, 0.95) * pt.alpha;
          const effectiveInk = settingsRef.current.photoUrl ? ink : pt.lum * pt.alpha;
          if (effectiveInk < 0.06) continue;
          const isDarkTone = settingsRef.current.photoUrl ? effectiveInk > 0.45 : false;
          const col = isDarkTone ? text : primary;
          const radius = Math.max(0.7, maxDot * Math.min(1, effectiveInk));
          const alpha = Math.min(0.9, effectiveInk * 0.9);
          context.beginPath();
          context.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha.toFixed(3)})`;
          context.arc(px, py, radius, 0, Math.PI * 2);
          context.fill();
          drawn += 1;
        }
      }
      return drawn;
    };

    const renderFrame = () => {
      if (width <= 0 || height <= 0) return;
      const s = settingsRef.current;
      const isNarrow = width < 768;
      const phase = flowPhase + scrollOffset;

      drawGridLayer(s.showGrid);
      drawDustLayer(dustTime);
      drawGlowLayer(s.glowIntensity);
      const backCount = drawWaveMesh(isNarrow ? 14 : 22, isNarrow ? 28 : 44, phase * 0.85, 0.56, false);
      const portraitCount = drawPortraitLayer();
      const frontCount = drawWaveMesh(isNarrow ? 16 : 26, isNarrow ? 32 : 52, phase, s.frontWaveHeight, true);

      const total = backCount + portraitCount + frontCount;
      if (total !== lastReportedCount.current) {
        lastReportedCount.current = total;
        reportCountRef.current(total);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      host.dataset.animating = "false";
    };

    const tick = (now: number) => {
      if (hidden || reducedMotion || settingsRef.current.paused) {
        stopLoop();
        return;
      }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      const speed = settingsRef.current.waveSpeed;

      flowPhase += dt * 0.62 * speed;
      dustTime += dt;
      const factor = 1 - Math.exp(-7 * dt);
      smoothX += (pointerX - smoothX) * factor;
      smoothY += (pointerY - smoothY) * factor;
      pointerStrength += (targetStrength - pointerStrength) * (1 - Math.exp(-6 * dt));
      scrollOffset += (targetScroll - scrollOffset) * factor;

      renderFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (hidden || reducedMotion || settingsRef.current.paused || rafId) return;
      lastTime = 0;
      host.dataset.animating = "true";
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
      dust = createDustParticles(width < 768 ? 36 : 72);
      resamplePortrait();
      renderFrame();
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
      targetScroll = Math.min(1.4, (window.scrollY / Math.max(1, height)) * 0.8);
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (hidden) stopLoop();
      else {
        renderFrame();
        startLoop();
      }
    };

    const observer = new MutationObserver(() => {
      palette = readPalette(host);
      renderFrame();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const colorMedia = window.matchMedia("(prefers-color-scheme: dark)");
    const onSchemeChange = () => {
      palette = readPalette(host);
      renderFrame();
    };
    colorMedia.addEventListener("change", onSchemeChange);

    redrawRef.current = renderFrame;
    resampleRef.current = resamplePortrait;

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    document.fonts.ready.then(() => {
      resamplePortrait();
      renderFrame();
    }).catch(() => undefined);

    if (finePointer && !reducedMotion && !settingsRef.current.paused) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      startLoop();
    } else if (!reducedMotion && !settingsRef.current.paused) {
      document.addEventListener("visibilitychange", onVisibility);
      startLoop();
    } else {
      host.dataset.animating = "false";
    }

    return () => {
      stopLoop();
      redrawRef.current = null;
      resampleRef.current = null;
      observer.disconnect();
      resizeObserver.disconnect();
      colorMedia.removeEventListener("change", onSchemeChange);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [finePointer, reducedMotion, settings.paused]);

  return (
    <div
      ref={hostRef}
      className={styles.halftoneLayer}
      data-halftone-layer
      data-interactive={finePointer && !reducedMotion ? "true" : "false"}
      data-animating={canAnimate ? "true" : "false"}
      aria-hidden="true"
    >
      <div className={styles.gridLayer} />
      <div className={styles.glowLayer} />
      <div className={styles.halftoneFallback} />
      <canvas ref={canvasRef} className={styles.halftoneCanvas} data-halftone-canvas />
    </div>
  );
}
