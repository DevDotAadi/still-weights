"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import styles from "./SpecimenPlate.module.css";

const StillPlate = dynamic(() => import("./StillPlate"));

export function SpecimenPlate() {
  const player = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const staticOnly = still || failed;

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const update = () => setStill(reduce.matches || Boolean(connection?.saveData));
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const video = player.current;
    if (staticOnly || !video) return;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [staticOnly]);

  useEffect(() => {
    const video = player.current;
    if (!video || staticOnly) return;
    if (!visible || paused) {
      video.pause();
      return;
    }
    // Pick one source only when playback is allowed. A skipped <source media>
    // can dispatch an error during client navigation even when the next file works.
    if (!video.hasAttribute("src")) {
      const width = matchMedia("(max-width: 752px)").matches ? 960 : 1920;
      video.src = `/images/projections-${width}.mp4?v=3`;
    }
    let cancelled = false;
    video.play().catch(error => {
      // Leave a manual play control if the browser disallows autoplay.
      if (cancelled) return;
      if (error.name === "NotAllowedError") setPaused(true);
      else setFailed(true);
    });
    return () => { cancelled = true; };
  }, [visible, paused, staticOnly]);

  if (staticOnly) return (
    <figure>
      <StillPlate />
      <figcaption className="illustration-note">Illustration of a folded surface</figcaption>
    </figure>
  );

  return (
    <figure>
      <div className={styles.film} data-playing={visible && !paused}>
        <video
          ref={player}
          width={1920}
          height={1080}
          muted
          playsInline
          loop
          preload="none"
          poster="/images/projections.webp?v=2"
          onError={() => setFailed(true)}
          aria-label="Two handwritten sevens, one with a crossbar, appear between rotating surfaces and magnified layers."
        />
        <button
          type="button"
          onClick={() => setPaused(value => !value)}
          aria-label={paused ? "Play projection animation" : "Pause projection animation"}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path fill="currentColor" d={paused ? "M3 1L15 8L3 15Z" : "M3 2h3v12H3zM10 2h3v12h-3z"} />
          </svg>
        </button>
      </div>
      <figcaption className="illustration-note">Illustration · The numbers measure image brightness from 0 to 1.</figcaption>
    </figure>
  );
}
