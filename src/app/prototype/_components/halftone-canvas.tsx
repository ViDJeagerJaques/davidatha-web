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
    raised: readTokenColor(
      host,
      "--pde-raised",
      dark ? { r: 25, g: 42, b: 83 } : { r: 255, g: 251, b: 242 },
    ),
  };
}

function createDustParticles(count: number, width: number, height: number): DustParticle[] {
  const list: DustParticle[] = [];
  for (let i = 0; i < count; i += 1) {
    list.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 24,
      vy: (Math.random() - 0.5) * 20 - 4,
      size: 0.8 + Math.random() * 1.4,
      alpha: 0.12 + Math.random() * 0.33,
      phase: Math.random() * Math.PI * 2,
      useAccent: Math.random() > 0.42,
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
    let mouseX = 0.72;
    let mouseY = 0.6;
    let targetMouseX = 0.72;
    let targetMouseY = 0.6;
    let waveCols = 108;
    let waveRows = 44;
    let flowPhase = 0;
    let dustTime = 0;
    let rafId = 0;
    let lastTime = 0;
    let hidden = document.hidden;

    const getPortraitMetrics = () => {
      const isNarrow = width < 768;
      const scale = settingsRef.current.portraitScale;
      const boxW = (isNarrow ? Math.min(width * 0.68, 280) : Math.min(width * 0.36, 460)) * scale;
      const boxH = (isNarrow ? Math.min(height * 0.52, 340) : Math.min(height * 0.78, 600)) * scale;
      const originX = (isNarrow ? width * 0.62 : width * 0.74) - boxW / 2;
      const originY = isNarrow
        ? Math.max(height * 0.42, height - boxH - 12)
        : Math.max(height * 0.14, (height - boxH) * 0.42);
      return { cx: originX + boxW / 2, cy: originY + boxH / 2, w: boxW, h: boxH };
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
      if (!settingsRef.current.showDust || width <= 0 || height <= 0) return;
      const { primary, text, textMuted, dark } = palette;
      for (let i = 0; i < dust.length; i += 1) {
        const p = dust[i];
        const x = ((p.x + p.vx * time) % width + width) % width;
        const y = ((p.y + p.vy * time) % height + height) % height;
        const twinkle = 0.55 + 0.45 * Math.sin(time * 1.8 + p.phase);
        const onLeftBehindText = x < width * 0.46;
        const rawAlpha = p.alpha * twinkle;
        const alpha = onLeftBehindText
          ? Math.max(0.08, Math.min(0.2, rawAlpha * 0.52))
          : Math.max(0.12, Math.min(0.45, rawAlpha));
        const col = p.useAccent ? primary : dark ? text : textMuted;
        context.beginPath();
        context.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha.toFixed(3)})`;
        context.arc(x, y, p.size, 0, Math.PI * 2);
        context.fill();
      }
    };

    const drawGlowLayers = (intensityPct: number, time: number) => {
      const g = intensityPct / 100;
      if (g <= 0.01) return;
      const { primary, link, canvas: bg, dark } = palette;
      const pulse = 1 + Math.sin(time * 0.75) * 0.05;
      const cx = portraitBox.cx;
      const cy = portraitBox.cy;
      const radius = Math.min(width, height) * 0.42 * pulse;

      context.save();
      context.globalCompositeOperation = dark ? "screen" : "multiply";

      const r1 = context.createRadialGradient(cx, cy, 0, cx, cy, radius);

      if (dark) {
        r1.addColorStop(0, `rgba(${primary.r}, ${primary.g}, ${primary.b}, ${Math.min(0.58, 0.42 * g).toFixed(3)})`);
        r1.addColorStop(0.42, `rgba(${link.r}, ${link.g}, ${link.b}, ${Math.min(0.24, 0.14 * g).toFixed(3)})`);
        r1.addColorStop(0.78, `rgba(${bg.r}, ${bg.g}, ${bg.b}, 0)`);
        r1.addColorStop(1, `rgba(${bg.r}, ${bg.g}, ${bg.b}, 0)`);
      } else {
        r1.addColorStop(0, `rgba(${primary.r}, ${primary.g}, ${primary.b}, ${Math.min(0.2, 0.12 * g).toFixed(3)})`);
        r1.addColorStop(0.45, `rgba(${primary.r}, ${primary.g}, ${primary.b}, ${Math.min(0.08, 0.05 * g).toFixed(3)})`);
        r1.addColorStop(0.78, `rgba(${bg.r}, ${bg.g}, ${bg.b}, 0)`);
        r1.addColorStop(1, `rgba(${bg.r}, ${bg.g}, ${bg.b}, 0)`);
      }

      context.fillStyle = r1;
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.fill();
      context.restore();
    };

    const drawWaveLayer = (isFront: boolean, t: number, submerge: number, g: number): number => {
      const w = width;
      const h = height;
      const cols = waveCols;
      const rows = waveRows;
      const fov = Math.min(w, h) * 0.65;
      const mx = (mouseX - 0.5) * 2;
      const my = (mouseY - 0.5) * 2;
      const { primary, link, raised, dark } = palette;
      const baseAlpha = isFront ? 0.94 : 0.45;
      const submergeOffset = (0.58 - submerge) * h * 0.38;
      let drawn = 0;

      context.save();
      context.globalCompositeOperation = dark
        ? isFront
          ? "lighter"
          : "screen"
        : "source-over";

      for (let r = 0; r < rows; r += 1) {
        const nz = r / (rows - 1);
        for (let c = 0; c < cols; c += 1) {
          const nx = c / (cols - 1);
          const arcX = w * (0.34 + nx * 0.74) + (nz - 0.5) * w * 0.22;
          const curveRise = Math.pow(nx, 1.32);
          const arcY = h + 80 - curveRise * (h * 0.86 + 80) + submergeOffset;
          const z3 = 130 + (1 - nz) * 420 + (1 - nx) * 90;
          const waveOffset =
            Math.sin(nx * 6.8 + t * 1.15 + nz * 2.4) * (isFront ? 36 : 48) +
            Math.cos(nx * 3.9 - t * 0.85 + nz * 4.2) * (isFront ? 22 : 30);
          const ribbonThickness = (nz - 0.28) * h * (isFront ? 0.52 : 0.58);
          const scale = fov / (fov + z3);
          const sx = arcX + mx * 16 + (nz - 0.5) * 45 * scale;
          const sy = arcY + ribbonThickness * scale + waveOffset * scale + my * 12;

          if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 90) continue;

          const leftMask = Math.max(0, Math.min(1, (sx / w - 0.36) / 0.28));
          const startMask = Math.max(0, Math.min(1, nx / 0.16));
          const alpha =
            leftMask *
            leftMask *
            startMask *
            (0.22 + nz * 0.78) *
            baseAlpha *
            (0.65 + g * 0.35);

          if (alpha <= 0.015) continue;

          const radius = Math.max(0.6, (isFront ? 3.0 : 2.0) * scale * (0.7 + nz * 0.95));

          if (dark) {
            if (isFront) {
              const col = nz > 0.48 ? link : primary;
              const a = nz > 0.48 ? Math.min(0.96, alpha) : Math.min(0.92, alpha);
              context.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${a.toFixed(3)})`;
            } else {
              context.fillStyle = `rgba(${raised.r}, ${raised.g}, ${raised.b}, ${Math.min(0.68, alpha).toFixed(3)})`;
            }
          } else {
            if (isFront) {
              const a = nz > 0.45 ? Math.min(0.88, alpha) : Math.min(0.76, alpha * 0.9);
              context.fillStyle = `rgba(${primary.r}, ${primary.g}, ${primary.b}, ${a.toFixed(3)})`;
            } else {
              context.fillStyle = `rgba(${primary.r}, ${primary.g}, ${primary.b}, ${Math.min(0.45, alpha * 0.72).toFixed(3)})`;
            }
          }

          context.beginPath();
          context.arc(sx, sy, radius, 0, Math.PI * 2);
          context.fill();
          drawn += 1;
        }
      }

      context.restore();
      return drawn;
    };

    const drawPortraitLayer = (): number => {
      const { text, primary, dark } = palette;
      const spacing = settingsRef.current.dotSpacing;
      const maxDot = Math.max(1.6, spacing * 0.46);
      let drawn = 0;

      context.save();
      context.globalCompositeOperation = "source-over";

      for (let i = 0; i < portraitPoints.length; i += 1) {
        const pt = portraitPoints[i];
        const px = portraitBox.cx + pt.nx * portraitBox.w;
        const py = portraitBox.cy + pt.ny * portraitBox.h;
        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

        if (dark) {
          const light = Math.pow(pt.lum, 0.9) * pt.alpha;
          if (light < 0.1) continue;
          const isHighlight = light > 0.78;
          const col = isHighlight ? text : primary;
          const radius = Math.max(0.7, maxDot * Math.min(1, light));
          const alpha = isHighlight ? Math.min(0.68, light * 0.68) : Math.min(0.92, light * 0.92);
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

      context.restore();
      return drawn;
    };

    const renderFrame = () => {
      if (width <= 0 || height <= 0) return;
      const s = settingsRef.current;
      const g = s.glowIntensity / 100;

      context.clearRect(0, 0, width, height);
      drawGridLayer(s.showGrid);
      drawGlowLayers(s.glowIntensity, flowPhase);
      const backCount = drawWaveLayer(false, flowPhase, s.frontWaveHeight, g);
      const portraitCount = drawPortraitLayer();
      const frontCount = drawWaveLayer(true, flowPhase, s.frontWaveHeight, g);
      drawDustLayer(dustTime);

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

      flowPhase += dt * speed;
      dustTime += dt;
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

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
      waveCols = width < 768 ? 72 : 108;
      waveRows = width < 768 ? 28 : 44;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      dust = createDustParticles(width < 768 ? 45 : 108, width, height);
      resamplePortrait();
      renderFrame();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = host.getBoundingClientRect();
      targetMouseX = (event.clientX - rect.left) / Math.max(1, rect.width);
      targetMouseY = (event.clientY - rect.top) / Math.max(1, rect.height);
    };

    const onPointerLeave = () => {
      targetMouseX = 0.72;
      targetMouseY = 0.6;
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
