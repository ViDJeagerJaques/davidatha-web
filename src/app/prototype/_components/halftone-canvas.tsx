"use client";

import { useEffect, useRef } from "react";
import { StudioControlsProvider, useStudioControls } from "./studio-controls";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "./use-media-query";
import styles from "../prototype.module.css";

type RgbColor = { r: number; g: number; b: number };

type DustParticle = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
  twinkleSpeed: number;
  isText: boolean;
};

type PortraitDot = {
  nx: number;
  ny: number;
  b: number;
};

type PortraitPreset = {
  name: string;
  dots: PortraitDot[];
};

const CYCLE_INTERVAL = 3.0;
const TRANSITION_DURATION = 0.55;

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

function pseudoHash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function initDustParticles(width: number, height: number): DustParticle[] {
  const count = width < 768 ? 60 : 75;
  const list: DustParticle[] = [];
  for (let i = 0; i < count; i += 1) {
    list.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.4,
      vx: 4 + Math.random() * 10,
      vy: -(6 + Math.random() * 14),
      baseAlpha: 0.18 + Math.random() * 0.34,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.7 + Math.random() * 1.6,
      isText: Math.random() > 0.45,
    });
  }
  return list;
}

function sampleCanvasToDots(
  offCanvas: HTMLCanvasElement,
  gridCols = 42,
  gridRows = 42,
): PortraitDot[] {
  const octx = offCanvas.getContext("2d", { willReadFrequently: true });
  if (!octx) return [];
  const imgData = octx.getImageData(0, 0, offCanvas.width, offCanvas.height).data;
  const dots: PortraitDot[] = [];
  const stepX = offCanvas.width / gridCols;
  const stepY = offCanvas.height / gridRows;

  for (let r = 0; r < gridRows; r += 1) {
    for (let c = 0; c < gridCols; c += 1) {
      const px = Math.min(offCanvas.width - 1, Math.floor((c + 0.5) * stepX));
      const py = Math.min(offCanvas.height - 1, Math.floor((r + 0.5) * stepY));
      const idx = (py * offCanvas.width + px) * 4;
      const alpha = imgData[idx + 3] / 255;
      if (alpha < 0.15) continue;
      const lum =
        (0.299 * imgData[idx] + 0.587 * imgData[idx + 1] + 0.114 * imgData[idx + 2]) / 255;
      const b = lum * alpha;
      if (b < 0.12) continue;
      dots.push({
        nx: c / Math.max(1, gridCols - 1),
        ny: r / Math.max(1, gridRows - 1),
        b: Math.min(1, b),
      });
    }
  }
  return dots;
}

function buildPresetPortraits(fontFamily: string): PortraitPreset[] {
  const size = 256;

  // 1. Bust silhouette
  const c1 = document.createElement("canvas");
  c1.width = size;
  c1.height = size;
  const g1 = c1.getContext("2d");
  if (g1) {
    const rim1 = g1.createRadialGradient(
      size * 0.5,
      size * 0.42,
      size * 0.1,
      size * 0.5,
      size * 0.5,
      size * 0.48,
    );
    rim1.addColorStop(0, "rgba(255,255,255,0.22)");
    rim1.addColorStop(0.85, "rgba(255,255,255,0.06)");
    rim1.addColorStop(1, "rgba(255,255,255,0)");
    g1.fillStyle = rim1;
    g1.beginPath();
    g1.arc(size * 0.5, size * 0.5, size * 0.48, 0, Math.PI * 2);
    g1.fill();

    const torsoGrad = g1.createLinearGradient(0, size * 0.58, size, size);
    torsoGrad.addColorStop(0, "#c8d6ff");
    torsoGrad.addColorStop(0.55, "#f2e8cf");
    torsoGrad.addColorStop(1, "#7a96e8");
    g1.fillStyle = torsoGrad;
    g1.beginPath();
    g1.moveTo(size * 0.14, size * 0.94);
    g1.quadraticCurveTo(size * 0.18, size * 0.65, size * 0.4, size * 0.6);
    g1.lineTo(size * 0.6, size * 0.6);
    g1.quadraticCurveTo(size * 0.82, size * 0.65, size * 0.86, size * 0.94);
    g1.closePath();
    g1.fill();

    g1.fillStyle = "#aebfff";
    g1.fillRect(size * 0.43, size * 0.51, size * 0.14, size * 0.14);

    const headGrad = g1.createRadialGradient(
      size * 0.46,
      size * 0.34,
      size * 0.03,
      size * 0.5,
      size * 0.37,
      size * 0.21,
    );
    headGrad.addColorStop(0, "#ffffff");
    headGrad.addColorStop(0.65, "#dbe4ff");
    headGrad.addColorStop(1, "#6f89d8");
    g1.fillStyle = headGrad;
    g1.beginPath();
    g1.ellipse(size * 0.5, size * 0.37, size * 0.165, size * 0.2, 0, 0, Math.PI * 2);
    g1.fill();

    g1.fillStyle = "#ffffff";
    g1.beginPath();
    g1.ellipse(size * 0.5, size * 0.22, size * 0.16, size * 0.075, -0.06, Math.PI, 0, false);
    g1.fill();

    g1.fillStyle = "rgba(20, 32, 74, 0.72)";
    g1.fillRect(size * 0.36, size * 0.34, size * 0.28, size * 0.055);
    g1.fillStyle = "#ffffff";
    g1.fillRect(size * 0.38, size * 0.352, size * 0.09, size * 0.018);
  }

  // 2. DA monogram
  const c2 = document.createElement("canvas");
  c2.width = size;
  c2.height = size;
  const g2 = c2.getContext("2d");
  if (g2) {
    g2.strokeStyle = "rgba(255,255,255,0.62)";
    g2.lineWidth = 8;
    g2.strokeRect(size * 0.12, size * 0.16, size * 0.76, size * 0.68);
    g2.strokeStyle = "rgba(255,255,255,0.32)";
    g2.lineWidth = 3;
    g2.strokeRect(size * 0.17, size * 0.21, size * 0.66, size * 0.58);
    g2.fillStyle = "#ffffff";
    g2.font = `800 108px ${fontFamily}`;
    g2.textAlign = "center";
    g2.textBaseline = "middle";
    g2.fillText("DA", size * 0.5, size * 0.52);
  }

  // 3. Diamond emblem
  const c3 = document.createElement("canvas");
  c3.width = size;
  c3.height = size;
  const g3 = c3.getContext("2d");
  if (g3) {
    g3.translate(size * 0.5, size * 0.5);
    g3.strokeStyle = "rgba(255,255,255,0.88)";
    g3.lineWidth = 10;
    g3.beginPath();
    g3.moveTo(0, -size * 0.4);
    g3.lineTo(size * 0.4, 0);
    g3.lineTo(0, size * 0.4);
    g3.lineTo(-size * 0.4, 0);
    g3.closePath();
    g3.stroke();

    g3.strokeStyle = "rgba(255,255,255,0.52)";
    g3.lineWidth = 6;
    g3.beginPath();
    g3.moveTo(0, -size * 0.27);
    g3.lineTo(size * 0.27, 0);
    g3.lineTo(0, size * 0.27);
    g3.lineTo(-size * 0.27, 0);
    g3.closePath();
    g3.stroke();

    g3.fillStyle = "#ffffff";
    g3.beginPath();
    g3.moveTo(0, -size * 0.14);
    g3.lineTo(size * 0.14, 0);
    g3.lineTo(0, size * 0.14);
    g3.lineTo(-size * 0.14, 0);
    g3.closePath();
    g3.fill();

    g3.strokeStyle = "rgba(255,255,255,0.75)";
    g3.lineWidth = 5;
    g3.beginPath();
    g3.moveTo(-size * 0.46, 0);
    g3.lineTo(-size * 0.3, 0);
    g3.moveTo(size * 0.3, 0);
    g3.lineTo(size * 0.46, 0);
    g3.moveTo(0, -size * 0.46);
    g3.lineTo(0, -size * 0.3);
    g3.moveTo(0, size * 0.3);
    g3.lineTo(0, size * 0.46);
    g3.stroke();
  }

  return [
    { name: "Bust", dots: sampleCanvasToDots(c1, 42, 42) },
    { name: "DA", dots: sampleCanvasToDots(c2, 42, 42) },
    { name: "Emblem", dots: sampleCanvasToDots(c3, 42, 42) },
  ];
}

function sampleImageToPreset(img: HTMLImageElement, name: string, gridCols = 44): PortraitPreset {
  const size = 256;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");
  if (octx) {
    octx.clearRect(0, 0, size, size);
    const scale = Math.max(size / Math.max(1, img.width), size / Math.max(1, img.height));
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    octx.drawImage(img, (size - drawW) * 0.5, (size - drawH) * 0.5, drawW, drawH);
  }
  return { name, dots: sampleCanvasToDots(off, gridCols, gridCols) };
}

type CanvasVariant = "hero" | "ambient";

export function HalftoneCanvas({ variant = "hero" }: { variant?: CanvasVariant }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const { settings, setPointCount, nextSignal, setPortraitInfo, resetPhoto } = useStudioControls();
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const settingsRef = useRef(settings);
  const redrawRef = useRef<(() => void) | null>(null);
  const nextRef = useRef<(() => void) | null>(null);
  const loadPhotoRef = useRef<((url: string | null, name: string | null) => void) | null>(null);
  const loopControlRef = useRef<{ start: () => void; stop: () => void } | null>(null);
  const reportCountRef = useRef(setPointCount);
  const reportPortraitRef = useRef(setPortraitInfo);
  const resetPhotoRef = useRef(resetPhoto);
  const lastReportedCount = useRef(-1);
  const lastNextSignal = useRef(nextSignal);
  const isHero = variant === "hero";

  const canAnimate = !reducedMotion && !settings.paused;

  useEffect(() => {
    settingsRef.current = settings;
    if (settings.paused || reducedMotion) {
      loopControlRef.current?.stop();
    } else {
      loopControlRef.current?.start();
    }
    redrawRef.current?.();
  }, [settings, reducedMotion]);

  useEffect(() => {
    reportCountRef.current = setPointCount;
    reportPortraitRef.current = setPortraitInfo;
    resetPhotoRef.current = resetPhoto;
  }, [setPointCount, setPortraitInfo, resetPhoto]);

  useEffect(() => {
    if (nextSignal !== lastNextSignal.current) {
      lastNextSignal.current = nextSignal;
      nextRef.current?.();
    }
  }, [nextSignal]);

  useEffect(() => {
    loadPhotoRef.current?.(settings.photoUrl, settings.photoName);
  }, [settings.photoUrl, settings.photoName]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let palette = readPalette(host);
    let dust: DustParticle[] = [];
    let presets: PortraitPreset[] = [];
    let items: PortraitPreset[] = [];
    let activeIndex = 0;
    let prevIndex = 0;
    let transitioning = false;
    let transitionProgress = 1;
    let cycleTimer = 0;
    let elapsed = 0;
    let rafId = 0;
    let lastTime = 0;
    let hidden = document.hidden;
    let hoveringPortrait = false;
    let currentScrollY = window.scrollY;
    let uploadedUrl: string | null = null;
    let uploadedImg: HTMLImageElement | null = null;

    const getPortraitRect = () => {
      const isMobile = W < 768;
      const scale = settingsRef.current.portraitScale;
      const size = (isMobile ? Math.min(W * 0.56, H * 0.38) : Math.min(W * 0.36, H * 0.62)) * scale;
      const cx = isMobile ? W * 0.72 : W * 0.76;
      const cy = isMobile ? H * 0.3 : H * 0.45;
      return { cx, cy, size, left: cx - size * 0.5, top: cy - size * 0.5 };
    };

    const syncPortraitHostAttrs = () => {
      const curr = items[activeIndex];
      host.dataset.portraitName = curr?.name ?? "";
      host.dataset.portraitIndex = String(activeIndex);
      host.dataset.portraitCount = String(items.length);
      host.dataset.transitioning = transitioning ? "true" : "false";
      if (curr) {
        reportPortraitRef.current(curr.name, activeIndex + 1, items.length);
      }
    };

    const rebuildItems = () => {
      const fontFamily = getComputedStyle(host).fontFamily || "sans-serif";
      const gridCols = Math.max(24, Math.round(42 * (7 / settingsRef.current.dotSpacing)));
      if (uploadedImg && uploadedUrl === settingsRef.current.photoUrl) {
        const cleanName = settingsRef.current.photoName || "Foto";
        items = [sampleImageToPreset(uploadedImg, cleanName, gridCols)];
        activeIndex = 0;
        prevIndex = 0;
        transitioning = false;
        transitionProgress = 1;
        cycleTimer = 0;
      } else {
        presets = buildPresetPortraits(fontFamily);
        items = presets;
        activeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));
        prevIndex = activeIndex;
      }
      syncPortraitHostAttrs();
    };

    const triggerNextPortrait = () => {
      if (items.length < 2) return;
      prevIndex = activeIndex;
      activeIndex = (activeIndex + 1) % items.length;
      if (reducedMotion || settingsRef.current.paused) {
        transitioning = false;
        transitionProgress = 1;
      } else {
        transitioning = true;
        transitionProgress = 0;
      }
      cycleTimer = 0;
      syncPortraitHostAttrs();
      renderFrame(0);
    };

    // Layer 1: 45° diamond grid + intersection nodes across the whole viewport
    const drawDiamondGrid = (showGrid: boolean) => {
      const { canvas: bg, primary, text, dark } = palette;
      context.save();
      context.globalCompositeOperation = "source-over";
      context.fillStyle = `rgb(${bg.r}, ${bg.g}, ${bg.b})`;
      context.fillRect(0, 0, W, H);

      if (showGrid) {
        const step = W < 768 ? 44 : 56;
        context.strokeStyle = `rgba(${primary.r}, ${primary.g}, ${primary.b}, ${dark ? 0.12 : 0.14})`;
        context.lineWidth = 1;
        context.beginPath();

        for (let i = -H; i < W + H; i += step) {
          context.moveTo(i, 0);
          context.lineTo(i + H, H);
          context.moveTo(i, H);
          context.lineTo(i + H, 0);
        }
        context.stroke();

        const halfStep = step * 0.5;
        context.fillStyle = `rgba(${text.r}, ${text.g}, ${text.b}, ${dark ? 0.16 : 0.14})`;
        context.beginPath();
        for (let row = 0; row * halfStep <= H + halfStep; row += 1) {
          const y = row * halfStep;
          const xOffset = row % 2 === 0 ? 0 : halfStep;
          for (let x = xOffset; x <= W + halfStep; x += step) {
            context.moveTo(x + 1.15, y);
            context.arc(x, y, 1.15, 0, Math.PI * 2);
          }
        }
        context.fill();
      }
      context.restore();
    };

    // Layer 2: Ambient dust particles across full viewport (persists below hero)
    const drawDustParticles = (dt: number, t: number, showDust: boolean) => {
      if (!showDust || !dust.length) return;
      const { primary, text, textMuted, dark } = palette;
      const moving = !reducedMotion && !settingsRef.current.paused && !hidden;

      context.save();
      context.globalCompositeOperation = "source-over";
      for (let i = 0; i < dust.length; i += 1) {
        const p = dust[i];
        if (moving && dt > 0) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.x > W + 8) p.x = -8;
          if (p.x < -8) p.x = W + 8;
          if (p.y < -8) p.y = H + 8;
          if (p.y > H + 8) p.y = -8;
        }
        const twinkle = 0.65 + 0.35 * Math.sin(t * p.twinkleSpeed + p.phase);
        const leftDim = p.x < W * 0.45 ? 0.45 : 1;
        const alpha = Math.max(0.08, Math.min(0.6, p.baseAlpha * twinkle * leftDim));
        const col = p.isText ? (dark ? text : textMuted) : primary;
        context.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha.toFixed(3)})`;
        context.beginPath();
        context.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    };

    // Layer 3: Radial glow behind right-side portrait (fades on scroll)
    const drawRightGlow = (fade: number, intensityPct: number) => {
      const g = intensityPct / 100;
      if (fade <= 0.01 || g <= 0.01) return;
      const { cx, cy } = getPortraitRect();
      const { primary, canvas: bg, dark } = palette;
      const rOuter = Math.max(W, H) * (W < 768 ? 0.58 : 0.46);

      context.save();
      context.globalCompositeOperation = "source-over";
      context.globalAlpha = fade;

      const glow = context.createRadialGradient(cx, cy, 0, cx, cy, rOuter);
      const peak = (dark ? 0.22 : 0.08) * g;
      const mid = (dark ? 0.08 : 0.03) * g;
      glow.addColorStop(0, `rgba(${primary.r}, ${primary.g}, ${primary.b}, ${Math.min(0.45, peak).toFixed(3)})`);
      glow.addColorStop(0.45, `rgba(${primary.r}, ${primary.g}, ${primary.b}, ${Math.min(0.22, mid).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${bg.r}, ${bg.g}, ${bg.b}, 0)`);

      context.fillStyle = glow;
      context.beginPath();
      context.arc(cx, cy, rOuter, 0, Math.PI * 2);
      context.fill();
      context.restore();
    };

    // Layer 4: Diagonal 3D Halftone Wave (EXACT reference math from david_atha_3d_halftone_wave_hero (2).html)
    const drawHalftoneWave = (t: number, fade: number): number => {
      if (fade <= 0.01) return 0;
      const s = settingsRef.current;
      const baseCols = W < 768 ? 86 : 148;
      const baseRows = W < 768 ? 22 : 34;
      const cols = Math.max(44, Math.round(baseCols * s.density));
      const rows = Math.max(14, Math.round(baseRows * s.density));
      const amp = (W < 768 ? 52 : 80) * s.amplitude;
      const time = t * s.waveSpeed * 0.65;
      const { primary, text } = palette;
      let drawn = 0;

      context.save();
      context.globalCompositeOperation = "source-over";
      context.globalAlpha = fade;

      for (let r = 0; r < rows; r += 1) {
        const v = r / Math.max(1, rows - 1);
        const persp = 0.42 + Math.pow(v, 1.25) * 0.72;
        const edgeFade = Math.sin(v * Math.PI);
        const depthFade = (0.14 + Math.pow(v, 0.85) * 0.86) * (0.45 + 0.55 * edgeFade);

        for (let c = 0; c < cols; c += 1) {
          const u = c / Math.max(1, cols - 1);
          const x = (u - 0.5) * W * (0.95 + v * 0.1) + W * 0.5;
          if (x < -12 || x > W + 12) continue;

          const diagRise = Math.pow(u, 1.08) * H * 0.4;
          const baselineY = H * 0.96 - diagRise;
          const bandHeight = H * (0.25 + u * 0.14);
          const planeY = baselineY - (1 - v) * bandHeight;
          const horizCurve = 0.24 + 0.76 * Math.pow(u, 1.18);

          const w1 = Math.sin(u * 5.2 - time * 1.15 + v * 2.2);
          const w2 = Math.cos(u * 3.1 + v * 4.0 - time * 0.78);
          const w3 = Math.sin((u + v) * 6.5 - time * 0.55) * 0.35;
          const ripple = w1 * 0.52 + w2 * 0.33 + w3 * 0.15;

          const y = planeY + ripple * amp * persp * (0.3 + 0.7 * horizCurve);
          if (y < -12 || y > H + 12) continue;

          const crest = Math.max(0, Math.min(1, (ripple + 0.85) / 1.7));
          const baseR = (0.72 + ((persp - 0.42) / 0.72) * 1.33) * (0.55 + 0.45 * horizCurve);
          const radius = baseR + crest * 0.62 * horizCurve;

          const leftTaper = 0.22 + 0.78 * Math.pow(u, 0.95);
          const alpha = Math.min(0.95, depthFade * leftTaper * (0.52 + 0.48 * crest));

          const mix = Math.max(0, Math.min(1, Math.pow(crest, 1.35) * Math.pow(u, 0.9) * 0.92));
          const cr = Math.round(primary.r + (text.r - primary.r) * mix);
          const cg = Math.round(primary.g + (text.g - primary.g) * mix);
          const cb = Math.round(primary.b + (text.b - primary.b) * mix);

          context.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
          context.beginPath();
          context.arc(x, y, radius, 0, Math.PI * 2);
          context.fill();
          drawn += 1;
        }
      }
      context.restore();
      return drawn;
    };

    // Layer 5: Auto-cycling cyber halftone portrait (3s cycle, 550ms scanline transition)
    const drawHalftonePortrait = (t: number, fade: number): number => {
      if (fade <= 0.01 || !items.length) return 0;
      const isMobile = W < 768;
      const { size, left, top } = getPortraitRect();
      const currItem = items[activeIndex];
      const prevItem = items[prevIndex];
      const isTrans = transitioning && !reducedMotion;
      const p = transitionProgress;
      const scanY = top + p * size;
      const bandHalf = size * 0.085;
      const { primary, text } = palette;
      let drawn = 0;

      context.save();
      context.globalCompositeOperation = "source-over";
      context.globalAlpha = fade;

      const drawDotSet = (dots: PortraitDot[], mode: "prev" | "next" | "all") => {
        for (let i = 0; i < dots.length; i += 1) {
          const d = dots[i];
          let x = left + d.nx * size;
          const y = top + d.ny * size;

          if (isTrans) {
            if (mode === "next" && y > scanY) continue;
            if (mode === "prev" && y <= scanY) continue;
          }

          const distToScan = Math.abs(y - scanY);
          const nearScan = isTrans && distToScan < bandHalf;
          let radius = (isMobile ? 1.05 : 1.35) + d.b * (isMobile ? 2.1 : 2.95);
          let alpha = 0.28 + d.b * 0.68;

          alpha *= 0.92 + 0.08 * Math.sin(t * 1.8 + d.ny * 6.0 + d.nx * 4.0);

          if (nearScan) {
            const proximity = 1 - distToScan / bandHalf;
            const h = pseudoHash(i * 1.7 + Math.floor(t * 30));
            const sign = h > 0.5 ? 1 : -1;
            const mag = 6 + h * 8;
            x += sign * mag * proximity;
            radius *= 0.78 + h * 0.62;
            alpha = Math.min(1, alpha + 0.35 * proximity);
            const col = h > 0.45 ? primary : text;
            context.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha.toFixed(3)})`;
          } else {
            const mix = Math.max(0, Math.min(1, (d.b - 0.38) / 0.55));
            const cr = Math.round(primary.r + (text.r - primary.r) * mix);
            const cg = Math.round(primary.g + (text.g - primary.g) * mix);
            const cb = Math.round(primary.b + (text.b - primary.b) * mix);
            context.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
          }

          context.beginPath();
          context.arc(x, y, radius, 0, Math.PI * 2);
          context.fill();
          drawn += 1;
        }
      };

      if (isTrans && prevItem && currItem) {
        drawDotSet(prevItem.dots, "prev");
        drawDotSet(currItem.dots, "next");

        const beamGrad = context.createLinearGradient(left - 24, scanY, left + size + 24, scanY);
        beamGrad.addColorStop(0, `rgba(${primary.r}, ${primary.g}, ${primary.b}, 0)`);
        beamGrad.addColorStop(0.2, `rgba(${primary.r}, ${primary.g}, ${primary.b}, 0.72)`);
        beamGrad.addColorStop(0.5, `rgba(${text.r}, ${text.g}, ${text.b}, 0.96)`);
        beamGrad.addColorStop(0.8, `rgba(${primary.r}, ${primary.g}, ${primary.b}, 0.72)`);
        beamGrad.addColorStop(1, `rgba(${primary.r}, ${primary.g}, ${primary.b}, 0)`);
        context.fillStyle = beamGrad;
        context.fillRect(left - 24, scanY - 1.2, size + 48, 2.4);

        const haloGrad = context.createLinearGradient(0, scanY - 18, 0, scanY + 18);
        haloGrad.addColorStop(0, `rgba(${primary.r}, ${primary.g}, ${primary.b}, 0)`);
        haloGrad.addColorStop(0.5, `rgba(${primary.r}, ${primary.g}, ${primary.b}, 0.22)`);
        haloGrad.addColorStop(1, `rgba(${primary.r}, ${primary.g}, ${primary.b}, 0)`);
        context.fillStyle = haloGrad;
        context.fillRect(left - 16, scanY - 18, size + 32, 36);
      } else if (currItem) {
        drawDotSet(currItem.dots, "all");
      }

      context.restore();
      return drawn;
    };

    const renderFrame = (dt: number) => {
      if (W <= 0 || H <= 0) return;
      const s = settingsRef.current;
      const heroFade = isHero ? Math.max(0, 1 - currentScrollY / Math.max(1, H * 0.65)) : 0;
      host.dataset.heroFade = heroFade.toFixed(2);

      drawDiamondGrid(s.showGrid);
      drawDustParticles(dt, elapsed, s.showDust);

      let waveCount = 0;
      let portraitCount = 0;
      if (isHero && heroFade > 0.01) {
        drawRightGlow(heroFade, s.glowIntensity);
        waveCount = drawHalftoneWave(elapsed, heroFade);
        portraitCount = drawHalftonePortrait(elapsed, heroFade);
      }

      const total = waveCount + portraitCount;
      if (isHero && total !== lastReportedCount.current) {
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
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      if (transitioning) {
        transitionProgress += dt / TRANSITION_DURATION;
        if (transitionProgress >= 1) {
          transitionProgress = 1;
          transitioning = false;
          syncPortraitHostAttrs();
        }
      } else if (settingsRef.current.autoCycle && items.length > 1 && !hoveringPortrait) {
        cycleTimer += dt;
        if (cycleTimer >= CYCLE_INTERVAL) {
          triggerNextPortrait();
        }
      }

      renderFrame(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (hidden || reducedMotion || settingsRef.current.paused || rafId) return;
      lastTime = 0;
      host.dataset.animating = "true";
      rafId = window.requestAnimationFrame(tick);
    };

    const resize = () => {
      W = Math.max(1, window.innerWidth);
      H = Math.max(1, window.innerHeight);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      dust = initDustParticles(W, H);
      if (isHero) rebuildItems();
      renderFrame(0);
    };

    const onScroll = () => {
      currentScrollY = window.scrollY;
      if (reducedMotion || settingsRef.current.paused) {
        renderFrame(0);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const { left, top, size } = getPortraitRect();
      hoveringPortrait =
        event.clientX >= left &&
        event.clientX <= left + size &&
        event.clientY >= top &&
        event.clientY <= top + size;
    };

    const onPointerLeave = () => {
      hoveringPortrait = false;
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (hidden) stopLoop();
      else {
        renderFrame(0);
        startLoop();
      }
    };

    const loadPhoto = (url: string | null, name: string | null) => {
      if (!url) {
        uploadedUrl = null;
        uploadedImg = null;
        rebuildItems();
        renderFrame(0);
        return;
      }
      const img = new Image();
      img.onload = () => {
        if (settingsRef.current.photoUrl === url) {
          uploadedUrl = url;
          uploadedImg = img;
          const cleanName = name || "Foto";
          const gridCols = Math.max(24, Math.round(42 * (7 / settingsRef.current.dotSpacing)));
          items = [sampleImageToPreset(img, cleanName, gridCols)];
          activeIndex = 0;
          prevIndex = 0;
          transitioning = false;
          transitionProgress = 1;
          cycleTimer = 0;
          syncPortraitHostAttrs();
          renderFrame(0);
        }
      };
      img.onerror = () => {
        if (settingsRef.current.photoUrl === url) {
          uploadedUrl = null;
          uploadedImg = null;
          resetPhotoRef.current();
          rebuildItems();
          renderFrame(0);
        }
      };
      img.src = url;
    };

    const observer = new MutationObserver(() => {
      palette = readPalette(host);
      renderFrame(0);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const colorMedia = window.matchMedia("(prefers-color-scheme: dark)");
    const onSchemeChange = () => {
      palette = readPalette(host);
      renderFrame(0);
    };
    colorMedia.addEventListener("change", onSchemeChange);

    redrawRef.current = () => renderFrame(0);
    nextRef.current = triggerNextPortrait;
    loadPhotoRef.current = loadPhoto;
    loopControlRef.current = { start: startLoop, stop: stopLoop };

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (finePointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);
    }

    resize();
    if (settingsRef.current.photoUrl) {
      loadPhoto(settingsRef.current.photoUrl, settingsRef.current.photoName);
    }
    document.fonts.ready
      .then(() => {
        if (!uploadedImg) {
          rebuildItems();
          renderFrame(0);
        }
      })
      .catch(() => undefined);

    if (!reducedMotion && !settingsRef.current.paused) {
      startLoop();
    } else {
      host.dataset.animating = "false";
    }

    return () => {
      stopLoop();
      redrawRef.current = null;
      nextRef.current = null;
      loadPhotoRef.current = null;
      loopControlRef.current = null;
      observer.disconnect();
      colorMedia.removeEventListener("change", onSchemeChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [finePointer, isHero, reducedMotion]);

  return (
    <div
      ref={hostRef}
      className={styles.halftoneLayer}
      data-halftone-layer
      data-variant={variant}
      data-interactive={finePointer && !reducedMotion ? "true" : "false"}
      data-animating={canAnimate ? "true" : "false"}
      data-hero-fade={isHero ? "1.00" : "0.00"}
      aria-hidden="true"
    >
      <div className={styles.halftoneFallback} />
      <canvas ref={canvasRef} className={styles.halftoneCanvas} data-halftone-canvas />
    </div>
  );
}

export function AmbientBackgroundCanvas() {
  return (
    <StudioControlsProvider>
      <HalftoneCanvas variant="ambient" />
    </StudioControlsProvider>
  );
}
