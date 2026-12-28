"use client";

import React, { useEffect, useRef } from "react";

interface AnchorSpec {
  u: number;
  v: number;
  shell: number;
  label: string;
  sublabel: string;
  side: "left" | "right";
  targetX: number; // 0..1 normalized
  targetY: number; // 0..1 normalized
}

const ANCHORS: AnchorSpec[] = [
  { u: 0.4, v: 0.9, shell: 0, label: "W₁ [L0→L1]", sublabel: "projection", side: "left", targetX: 0.08, targetY: 0.24 },
  { u: 2.1, v: -0.6, shell: 0, label: "λ₁  0.84", sublabel: "principal axis", side: "left", targetX: 0.06, targetY: 0.56 },
  { u: 3.9, v: 0.7, shell: 1, label: "θ₂  118°", sublabel: "slice angle", side: "left", targetX: 0.11, targetY: 0.82 },
  { u: 5.1, v: -0.35, shell: 0, label: "σ_max", sublabel: "spectral edge", side: "right", targetX: 0.81, targetY: 0.22 },
  { u: 1.4, v: 0.25, shell: 1, label: "H(w)", sublabel: "local curvature", side: "right", targetX: 0.84, targetY: 0.53 },
  { u: 4.5, v: -0.85, shell: 0, label: "Δw  →  0", sublabel: "fixed region", side: "right", targetX: 0.79, targetY: 0.81 },
];

interface Point3D {
  u: number;
  v: number;
  shell: number;
  seed: number;
  size: number;
  alpha: number;
}

function generateManifoldPoints(count: number): Point3D[] {
  const pts: Point3D[] = [];
  // Deterministic PRNG (mulberry32) so initial render is identical and archival
  let s = 20260401;
  const rand = () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const shell = i < count * 0.68 ? 0 : 1;
    const u = rand() * Math.PI * 2;
    const v = (rand() - 0.5) * 2.4;
    const seed = rand();
    const size = shell === 0 ? 0.8 + rand() * 1.1 : 0.7 + rand() * 0.85;
    const alpha = shell === 0 ? 0.28 + rand() * 0.58 : 0.16 + rand() * 0.42;
    pts.push({ u, v, shell, seed, size, alpha });
  }
  return pts;
}

function evaluateManifold(u: number, v: number, shell: number, t: number) {
  const breathe = Math.sin(t * 0.35 + u * 2.0) * 0.04;
  if (shell === 0) {
    // Primary folded parameter ribbon / latent shell
    const r =
      0.86 +
      0.34 * Math.cos(u * 2 + t * 0.18) +
      0.16 * Math.sin(u * 3 - v * 1.4) +
      breathe;
    const x = r * Math.cos(u) * (1 - 0.14 * Math.abs(v));
    const y = v * 0.92 + 0.26 * Math.sin(u * 2 + v * 1.2);
    const z = r * Math.sin(u) * (1 - 0.12 * v * v * 0.32) + 0.2 * Math.cos(v * 2.0 + t * 0.2);
    return { x, y, z };
  } else {
    // Secondary nested diagnostic lobe
    const r = 0.48 + 0.18 * Math.sin(u * 3 + t * 0.24) + 0.09 * Math.cos(v * 2.4);
    const x = 0.42 + r * Math.cos(u);
    const y = -0.35 + v * 0.62 + 0.14 * Math.cos(u * 2 - t * 0.15);
    const z = 0.28 + r * Math.sin(u);
    return { x, y, z };
  }
}

export function HeroWeightField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const points = generateManifoldPoints(2900);
    let animId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      pointerRef.current.tx = nx * 0.45;
      pointerRef.current.ty = ny * 0.35;
    };

    const handleLeave = () => {
      pointerRef.current.tx = 0;
      pointerRef.current.ty = 0;
    };

    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerleave", handleLeave);

    const project = (x: number, y: number, z: number, ry: number, rx: number) => {
      // Rotate Y
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      // Rotate X
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;

      const scale = Math.min(width * 0.42, height * 0.48) * 0.72;
      const persp = 3.6 / (3.6 + z2);
      return {
        sx: width * 0.5 + x1 * scale * persp,
        sy: height * 0.5 + y2 * scale * persp,
        depth: z2,
        persp,
      };
    };

    const renderFrame = (timeMs: number) => {
      const t = timeMs * 0.001;
      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.04;
      p.y += (p.ty - p.y) * 0.04;

      const ry = 0.35 + t * 0.08 + p.x;
      const rx = 0.28 + Math.sin(t * 0.12) * 0.08 + p.y;

      // Plate background
      ctx.fillStyle = "#111110";
      ctx.fillRect(0, 0, width, height);

      // Subtle radial vignette
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.1,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.65
      );
      grad.addColorStop(0, "rgba(255, 255, 255, 0.045)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0.38)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Crosshair coordinate grid
      const step = Math.max(42, Math.floor(Math.min(width, height) / 9));
      ctx.strokeStyle = "rgba(244, 243, 239, 0.11)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = step * 0.7; gx < width - 16; gx += step) {
        for (let gy = step * 0.65; gy < height - 16; gy += step) {
          ctx.moveTo(gx - 3, gy);
          ctx.lineTo(gx + 3, gy);
          ctx.moveTo(gx, gy - 3);
          ctx.lineTo(gx, gy + 3);
        }
      }
      ctx.stroke();

      // Concentric reference arcs (dashed scientific reticle)
      const cx = width * 0.5;
      const cy = height * 0.5;
      const rOuter = Math.min(width, height) * 0.42;
      ctx.save();
      ctx.setLineDash([2, 6]);
      ctx.strokeStyle = "rgba(244, 243, 239, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter * 0.66, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Delicate latitude/longitude wireframe curves on shell 0
      ctx.strokeStyle = "rgba(244, 243, 239, 0.07)";
      ctx.lineWidth = 0.75;
      for (let k = -2; k <= 2; k++) {
        const vVal = k * 0.45;
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const uVal = (i / 48) * Math.PI * 2;
          const pt = evaluateManifold(uVal, vVal, 0, t);
          const pr = project(pt.x, pt.y, pt.z, ry, rx);
          if (i === 0) ctx.moveTo(pr.sx, pr.sy);
          else ctx.lineTo(pr.sx, pr.sy);
        }
        ctx.stroke();
      }

      // Render manifold density cloud
      for (let i = 0; i < points.length; i++) {
        const mp = points[i];
        const pos = evaluateManifold(mp.u, mp.v, mp.shell, t);
        // Micro jitter along surface normal for archival stipple texture
        const jitter = (mp.seed - 0.5) * 0.09;
        const pr = project(
          pos.x + jitter,
          pos.y + jitter * 0.7,
          pos.z - jitter,
          ry,
          rx
        );

        const depthFactor = Math.max(0.18, Math.min(1, (1.45 - pr.depth) / 2.2));
        const a = mp.alpha * depthFactor;
        const lum = mp.shell === 0 ? 238 : 196;
        ctx.fillStyle = `rgba(${lum}, ${lum - 2}, ${lum - 6}, ${a.toFixed(3)})`;
        const sz = mp.size * pr.persp;
        ctx.fillRect(pr.sx - sz * 0.5, pr.sy - sz * 0.5, sz, sz);
      }

      // Render spline callouts and monospace annotations on wider screens
      if (width >= 520) {
        ctx.font = '10.5px "Geist Mono", ui-monospace, SFMono-Regular, monospace';
        ANCHORS.forEach((anc) => {
          const pos = evaluateManifold(anc.u, anc.v, anc.shell, t);
          const pr = project(pos.x, pos.y, pos.z, ry, rx);
          const tx = width * anc.targetX;
          const ty = height * anc.targetY;

          // Subtle curved spline leader
          const ctrlX = anc.side === "left" ? (pr.sx + tx) * 0.45 : (pr.sx + tx) * 0.55;
          const ctrlY = (pr.sy + ty) * 0.5 - 12;

          ctx.strokeStyle = "rgba(244, 243, 239, 0.34)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(pr.sx, pr.sy);
          ctx.quadraticCurveTo(ctrlX, ctrlY, tx + (anc.side === "left" ? 64 : -6), ty);
          ctx.stroke();

          // Anchor crosshair reticle
          ctx.strokeStyle = "rgba(244, 243, 239, 0.85)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(pr.sx - 7, pr.sy);
          ctx.lineTo(pr.sx + 7, pr.sy);
          ctx.moveTo(pr.sx, pr.sy - 7);
          ctx.lineTo(pr.sx, pr.sy + 7);
          ctx.stroke();

          // Small square marker near label
          const lx = anc.side === "left" ? tx : tx;
          ctx.fillStyle = "rgba(244, 243, 239, 0.85)";
          ctx.fillRect(
            anc.side === "left" ? lx + 64 : lx - 9,
            ty - 1.5,
            3,
            3
          );

          // Label text
          ctx.fillStyle = "rgba(244, 243, 239, 0.88)";
          ctx.fillText(anc.label, lx, ty - 6);
          ctx.fillStyle = "rgba(182, 180, 173, 0.72)";
          ctx.fillText(anc.sublabel, lx, ty + 11);
        });
      }

      // Corner archival ticks & plate index
      ctx.font = '10px "Geist Mono", ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = "rgba(182, 180, 173, 0.7)";
      ctx.fillText("PLATE 00 / PARAMETER MANIFOLD", 18, 24);
      ctx.fillText("SCHEMATIC PROJECTION", width - 146, height - 16);
      ctx.fillText("R^d -> R^2", 18, height - 16);

      if (!prefersReduced) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    if (prefersReduced) {
      renderFrame(4200);
    } else {
      animId = requestAnimationFrame(renderFrame);
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  return (
    <figure className="w-full">
      <div className="relative overflow-hidden border border-[var(--border)] bg-[var(--surface)] p-1.5 sm:p-2">
        <canvas
          ref={canvasRef}
          className="block h-[300px] w-full cursor-crosshair sm:h-[380px] lg:h-[430px]"
          role="img"
          aria-label="Interactive monochrome schematic visualization of a neural network parameter manifold with principal axes and slice annotations."
        />
      </div>
      <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--muted)]">
        <span>Illustrative schematic: projected parameter geometry</span>
        <span>Move pointer to inspect angle</span>
      </figcaption>
    </figure>
  );
}
