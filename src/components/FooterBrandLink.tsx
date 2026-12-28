"use client";

import Link from "next/link";
import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { BRAND_MARK_ROW_COUNT, BRAND_MARK_ROWS, BrandMark, getBrandBarGeometry } from "./BrandMark";

const AMBIENT_INTERVAL_MS = 15000;
const WAVE_DURATION_MS = 1200;

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function FooterBrandLink() {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animatingRef = useRef(false);

  const applyRest = () => {
    const link = linkRef.current;
    if (!link) return;
    BRAND_MARK_ROWS.forEach((row, index) => {
      const leftRect = link.querySelector<SVGRectElement>(`[data-brand-bar="${index}-l"]`);
      const rightRect = link.querySelector<SVGRectElement>(`[data-brand-bar="${index}-r"]`);
      if (leftRect) {
        leftRect.setAttribute("x", String(row.leftX));
        leftRect.setAttribute("width", String(row.leftWidth));
      }
      if (rightRect) {
        rightRect.setAttribute("x", String(row.rightX));
        rightRect.setAttribute("width", String(row.rightWidth));
      }
    });
  };

  const scheduleNext = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.hidden && !reduceMotion) {
      timerRef.current = setTimeout(() => runWave(false), AMBIENT_INTERVAL_MS);
    }
  };

  const runWave = (force = false) => {
    const link = linkRef.current;
    if (!link || document.hidden || animatingRef.current) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion && !force) return;

    const pairs = Array.from({ length: BRAND_MARK_ROW_COUNT }, (_, index) => ({
      left: link.querySelector<SVGRectElement>(`[data-brand-bar="${index}-l"]`),
      right: link.querySelector<SVGRectElement>(`[data-brand-bar="${index}-r"]`),
    }));

    animatingRef.current = true;
    const start = performance.now();

    const frame = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / WAVE_DURATION_MS, 1);
      const phase = easeInOutCubic(t) * Math.PI * 2;

      if (t >= 1) {
        applyRest();
        animatingRef.current = false;
        rafRef.current = null;
        scheduleNext();
        return;
      }

      pairs.forEach((pair, index) => {
        const g = getBrandBarGeometry(index, phase);
        if (pair.left) pair.left.setAttribute("width", String(g.leftWidth));
        if (pair.right) {
          pair.right.setAttribute("x", String(g.rightX));
          pair.right.setAttribute("width", String(g.rightWidth));
        }
      });

      rafRef.current = requestAnimationFrame(frame);
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(frame);
    scheduleNext();
  };

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    scheduleNext();

    const handleVisibility = () => {
      if (document.hidden && rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        animatingRef.current = false;
        applyRest();
      }
      scheduleNext();
    };
    const handleMotionChange = () => scheduleNext();

    document.addEventListener("visibilitychange", handleVisibility);
    reduceMotion.addEventListener("change", handleMotionChange);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
      animatingRef.current = false;
      document.removeEventListener("visibilitychange", handleVisibility);
      reduceMotion.removeEventListener("change", handleMotionChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePointerEnter = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "touch") runWave(false);
  };

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    runWave(true);
    if (window.location.pathname === "/") {
      event.preventDefault();
      if (window.location.hash) {
        window.history.replaceState(
          window.history.state,
          "",
          window.location.pathname + window.location.search
        );
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <Link
      ref={linkRef}
      href="/#home"
      className="brand-link"
      aria-label="Still Weights home"
      onPointerEnter={handlePointerEnter}
      onClick={handleClick}
    >
      <BrandMark size={27} />
      <span>Still Weights</span>
    </Link>
  );
}
