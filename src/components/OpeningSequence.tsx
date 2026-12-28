"use client";

import { useEffect, useRef, useState } from "react";
import {
  BRAND_MARK_BAR_HEIGHT,
  BRAND_MARK_RIGHT,
  BRAND_MARK_ROWS,
  getBrandBarGeometry,
} from "./BrandMark";

const DRAW_MS = 300;
const MERGE_MS = 260;
const LINES_IN_MS = 420;
const OPEN_AT_MS = 790;
const STEP_MS = 36;
const HOLD_MS = 30;
const FADE_MS = 200;
const ROW_STAGGER_MS = 22;
const BLACK_HOLD_MS = 350;
const SITE_FADE_MS = 380;

// 3x3 spiral out from center: [row, col]
const GRID_ORDER: readonly (readonly [number, number])[] = [
  [1, 1],
  [1, 2],
  [2, 2],
  [2, 1],
  [2, 0],
  [1, 0],
  [0, 0],
  [0, 1],
  [0, 2],
];

const GRID_END_MS = OPEN_AT_MS + (GRID_ORDER.length - 1) * STEP_MS + HOLD_MS + FADE_MS;
const REVEAL_AT_MS = GRID_END_MS + BLACK_HOLD_MS;
const END_MS = REVEAL_AT_MS + SITE_FADE_MS;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

let hasPlayedInApp = false;

export function OpeningSequence() {
  const [visible, setVisible] = useState(() => !hasPlayedInApp);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const clearPending = () => {
      root.removeAttribute("data-intro");
    };

    if (hasPlayedInApp) {
      clearPending();
      setVisible(false);
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      hasPlayedInApp = true;
      clearPending();
      setVisible(false);
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      clearPending();
      setVisible(false);
      return;
    }

    const BG = "#0a0a0a";
    const FG = "#fbfbfb";
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cx = 0;
    let cy = 0;
    let scale = 1;
    let rafId = 0;
    let finished = false;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = width / 2;
      cy = height / 2;
      const markPx = Math.min(104, Math.max(68, width * 0.068));
      scale = markPx / 100;
    };

    resize();
    window.addEventListener("resize", resize);

    const finish = () => {
      if (finished) return;
      finished = true;
      hasPlayedInApp = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      clearPending();
      setVisible(false);
    };

    const safetyTimer = window.setTimeout(finish, 3500);
    const t0 = performance.now();

    const drawMark = (t: number) => {
      const merge = easeInOutCubic(clamp01((t - DRAW_MS) / MERGE_MS));
      const holdProgress = clamp01((t - DRAW_MS - MERGE_MS) / Math.max(1, OPEN_AT_MS - DRAW_MS - MERGE_MS));
      const breathe = 1 + 0.04 * easeOutCubic(holdProgress);
      const phase = Math.sin(holdProgress * Math.PI) * 0.35;
      const s = scale * breathe;
      const originX = cx - 50 * s;
      const originY = cy - 50 * s;

      ctx.fillStyle = FG;

      for (let i = 0; i < BRAND_MARK_ROWS.length; i++) {
        const g = phase !== 0 ? getBrandBarGeometry(i, phase) : BRAND_MARK_ROWS[i];
        const drawProgress = easeOutCubic(clamp01((t - i * ROW_STAGGER_MS) / DRAW_MS));
        if (drawProgress <= 0) continue;

        const targetBarH = BRAND_MARK_BAR_HEIGHT * s;
        const hairline = Math.max(1.5, targetBarH * 0.22);
        const barH = hairline + (targetBarH - hairline) * merge;
        const barY = originY + (g.y + BRAND_MARK_BAR_HEIGHT / 2) * s - barH / 2;

        // Left segment enters from left screen edge and locks onto gapStart.
        const targetLeftX = originX + g.leftX * s;
        const targetLeftEnd = originX + (g.leftX + g.leftWidth) * s;
        const leftHead = targetLeftEnd * drawProgress;
        const leftStart = targetLeftX * merge;
        const leftW = leftHead - leftStart;
        if (leftW > 0.5) {
          ctx.fillRect(leftStart, barY, leftW, barH);
        }

        // Right segment enters from right screen edge and locks onto rightX.
        const targetRightX = originX + g.rightX * s;
        const targetRightEnd = originX + BRAND_MARK_RIGHT * s;
        const rightHead = width - (width - targetRightX) * drawProgress;
        const rightEnd = width + (targetRightEnd - width) * merge;
        const rightW = rightEnd - rightHead;
        if (rightW > 0.5) {
          ctx.fillRect(rightHead, barY, rightW, barH);
        }
      }
    };

    const frame = (now: number) => {
      const t = now - t0;
      ctx.clearRect(0, 0, width, height);

      // Hold a solid #0a0a0a base during the grid snap + pause, then fade smoothly into the site.
      if (t < REVEAL_AT_MS) {
        ctx.fillStyle = BG;
        ctx.fillRect(0, 0, width, height);

        // 3x3 shutter grid: each tile snaps to #fbfbfb, then fades back down to solid #0a0a0a.
        for (let k = 0; k < GRID_ORDER.length; k++) {
          const [row, col] = GRID_ORDER[k];
          const x0 = Math.round((col * width) / 3);
          const x1 = Math.round(((col + 1) * width) / 3);
          const y0 = Math.round((row * height) / 3);
          const y1 = Math.round(((row + 1) * height) / 3);
          const dt = t - (OPEN_AT_MS + k * STEP_MS);

          if (dt >= 0 && dt < HOLD_MS + FADE_MS) {
            ctx.globalAlpha = dt < HOLD_MS ? 1 : 1 - easeOutCubic((dt - HOLD_MS) / FADE_MS);
            ctx.fillStyle = FG;
            ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
            ctx.globalAlpha = 1;
          }
        }

        // Subtle hairline grid lines fade in just before the snap, then vanish as it finishes.
        const lineAlpha =
          0.16 *
          easeOutCubic(clamp01((t - LINES_IN_MS) / 240)) *
          (1 - clamp01((t - OPEN_AT_MS) / 280));
        if (lineAlpha > 0.002) {
          ctx.fillStyle = `rgba(251, 251, 251, ${lineAlpha})`;
          const px = 1 / dpr;
          for (let i = 1; i < 3; i++) {
            ctx.fillRect(Math.round(((i * width) / 3) * dpr) / dpr, 0, px, height);
            ctx.fillRect(0, Math.round(((i * height) / 3) * dpr) / dpr, width, px);
          }
        }

        if (t < OPEN_AT_MS) {
          drawMark(t);
        }
      } else {
        const revealProgress = clamp01((t - REVEAL_AT_MS) / SITE_FADE_MS);
        const veilAlpha = 1 - easeInOutCubic(revealProgress);
        if (veilAlpha > 0.002) {
          ctx.globalAlpha = veilAlpha;
          ctx.fillStyle = BG;
          ctx.fillRect(0, 0, width, height);
          ctx.globalAlpha = 1;
        }
      }

      // Remove pre-paint cover once the canvas has painted its first solid frame.
      if (root.hasAttribute("data-intro")) {
        clearPending();
      }

      if (t > END_MS + 40) {
        finish();
        return;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      window.clearTimeout(safetyTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      clearPending();
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="opening-sequence" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
