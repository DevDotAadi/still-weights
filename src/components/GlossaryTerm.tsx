"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

interface GlossaryTermProps {
  term: string;
  definition: string;
  children: ReactNode;
}

export function GlossaryTerm({ term, definition, children }: GlossaryTermProps) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const note = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<"closed" | "preview" | "pinned">("closed");
  const open = mode !== "closed";

  useLayoutEffect(() => {
    if (!open) return;
    function position() {
      if (!button.current || !note.current) return;
      const term = button.current.getBoundingClientRect();
      const tip = note.current;
      const centre = term.left + (term.width - tip.offsetWidth) / 2;
      const rightLimit = document.documentElement.clientWidth - tip.offsetWidth - 20;
      const left = Math.max(20, Math.min(centre, rightLimit));
      const above = term.top - tip.offsetHeight - 8;
      const header = window.innerWidth <= 752 ? 72 : 0;
      tip.style.left = left + "px";
      const fitsAbove = above > header;
      tip.dataset.placement = fitsAbove ? "above" : "below";
      tip.style.top = (fitsAbove ? above : term.bottom + 8) + "px";
    }
    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, { passive: true });
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!button.current?.contains(event.target as Node) && !note.current?.contains(event.target as Node)) {
        setMode("closed");
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setMode("closed");
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <span
      onPointerEnter={event => {
        if (event.pointerType === "mouse" && !open) setMode("preview");
      }}
      onPointerLeave={() => {
        if (mode === "preview" && !button.current?.matches(":focus-visible")) setMode("closed");
      }}
    >
      <button
        ref={button}
        type="button"
        className="inline-ref glossary-term"
        aria-describedby={id}
        aria-expanded={open}
        onFocus={event => {
          if (event.currentTarget.matches(":focus-visible")) setMode("preview");
        }}
        onBlur={() => setMode("closed")}
        onClick={() => setMode(mode === "pinned" ? "closed" : "pinned")}
      >
        {children}
      </button>
      <span ref={note} id={id} role="tooltip" aria-label={term + ". " + definition} className="definition">
        {definition}
      </span>
    </span>
  );
}
