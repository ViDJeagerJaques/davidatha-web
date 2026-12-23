"use client";

import { useEffect, useRef } from "react";
import { FINE_POINTER_QUERY, useMediaQuery } from "./use-media-query";
import styles from "./pointer.module.css";

type RgbColor = { r: number; g: number; b: number };

type TrailDot = {
  x: number;
  y: number;
  alpha: number;
  size: number;
  usePrimary: boolean;
};

const MAX_TRAIL = 14;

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

function readCursorPalette(host: HTMLElement) {
  const dark =
    document.documentElement.dataset.theme === "dark" ||
    (!document.documentElement.dataset.theme &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  return {
    primary: readTokenColor(
      host,
      "--pde-primary",
      dark ? { r: 114, g: 146, b: 255 } : { r: 0, g: 51, b: 217 },
    ),
    text: readTokenColor(
      host,
      "--pde-text",
      dark ? { r: 232, g: 220, b: 192 } : { r: 23, g: 23, b: 23 },
    ),
  };
}

const isInteractive = (target: EventTarget | null) =>
  target instanceof Element && target.closest("a, button, summary, [role='option']") !== null;

const isTextField = (target: EventTarget | null) =>
  target instanceof Element && target.closest("input, textarea, select") !== null;

export function CursorRing() {
  const enabled = useMediaQuery(FINE_POINTER_QUERY);
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scope = host.parentElement;
    if (scope) scope.dataset.dotCursor = "true";

    let W = window.innerWidth;
    let H = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let palette = readCursorPalette(host);
    let targetX = -100;
    let targetY = -100;
    let headX = -100;
    let headY = -100;
    let headRadius = 4;
    let targetRadius = 4;
    let visible = false;
    let hovering = false;
    let hidden = document.hidden;
    let lastTrailX = -100;
    let lastTrailY = -100;
    let toggle = false;
    let rafId = 0;
    const trail: TrailDot[] = [];

    const resize = () => {
      W = Math.max(1, window.innerWidth);
      H = Math.max(1, window.innerHeight);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      if (!visible) return;

      for (let i = 0; i < trail.length; i += 1) {
        const dot = trail[i];
        const col = dot.usePrimary ? palette.primary : palette.text;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${dot.alpha.toFixed(3)})`;
        ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
        ctx.fill();
      }

      const p = palette.primary;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, 0.94)`;
      ctx.arc(headX, headY, headRadius, 0, Math.PI * 2);
      ctx.fill();
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      if (hidden) {
        stopLoop();
        return;
      }

      headX += (targetX - headX) * 0.28;
      headY += (targetY - headY) * 0.28;
      headRadius += (targetRadius - headRadius) * 0.22;

      const dist = Math.hypot(headX - lastTrailX, headY - lastTrailY);
      if (visible && dist > 6) {
        toggle = !toggle;
        trail.push({
          x: headX,
          y: headY,
          alpha: 0.62,
          size: toggle ? 2.6 : 2.1,
          usePrimary: toggle,
        });
        if (trail.length > MAX_TRAIL) trail.shift();
        lastTrailX = headX;
        lastTrailY = headY;
      }

      for (let i = trail.length - 1; i >= 0; i -= 1) {
        trail[i].alpha *= 0.88;
        trail[i].size *= 0.94;
        if (trail[i].alpha < 0.03 || trail[i].size < 0.4) {
          trail.splice(i, 1);
        }
      }

      draw();

      const settled =
        trail.length === 0 &&
        Math.abs(targetX - headX) < 0.2 &&
        Math.abs(targetY - headY) < 0.2 &&
        Math.abs(targetRadius - headRadius) < 0.08;

      if (settled) {
        stopLoop();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!hidden && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (isTextField(event.target)) {
        visible = false;
        host.dataset.visible = "false";
        if (scope) scope.dataset.dotCursor = "input";
        draw();
        return;
      }
      if (scope) scope.dataset.dotCursor = "true";
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        headX = targetX;
        headY = targetY;
        lastTrailX = targetX;
        lastTrailY = targetY;
      }
      visible = true;
      hovering = isInteractive(event.target);
      targetRadius = hovering ? 7.5 : 4;
      host.dataset.visible = "true";
      host.dataset.active = hovering ? "true" : "false";
      startLoop();
    };

    const onLeave = () => {
      visible = false;
      host.dataset.visible = "false";
      trail.length = 0;
      draw();
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (hidden) stopLoop();
      else if (visible) startLoop();
    };

    const observer = new MutationObserver(() => {
      palette = readCursorPalette(host);
      draw();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopLoop();
      observer.disconnect();
      if (scope) delete scope.dataset.dotCursor;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={hostRef}
      className={styles.cursor}
      data-cursor-trail
      data-visible="false"
      data-active="false"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
