"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

interface GlossaryTermProps {
  term: string;
  definition: string;
  children: ReactNode;
}

const OPEN_EVENT = "sw-glossary-open";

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
      const rect = button.current.getBoundingClientRect();
      const tip = note.current;
      const vw = window.visualViewport?.width ?? document.documentElement.clientWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      const offsetTop = window.visualViewport?.offsetTop ?? 0;
      const centre = rect.left + (rect.width - tip.offsetWidth) / 2;
      const rightLimit = vw - tip.offsetWidth - 20;
      const left = Math.max(20, Math.min(centre, rightLimit));
      const tipH = tip.offsetHeight;
      const headerBottom = offsetTop + (window.innerWidth <= 752 ? 80 : 12);
      const bottomLimit = offsetTop + vh - (window.innerWidth <= 752 ? 96 : 16);
      const above = rect.top - tipH - 10;
      const below = rect.bottom + 10;
      const fitsAbove = above >= headerBottom;
      const fitsBelow = below + tipH <= bottomLimit;
      const placeAbove = fitsAbove || !fitsBelow;
      const rawTop = placeAbove ? above : below;
      const clampedTop = Math.max(headerBottom, Math.min(rawTop, Math.max(headerBottom, bottomLimit - tipH)));
      tip.style.left = `${left}px`;
      tip.style.top = `${clampedTop}px`;
      tip.dataset.placement = placeAbove ? "above" : "below";
    }
    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, { passive: true });
    window.visualViewport?.addEventListener("resize", position);
    window.visualViewport?.addEventListener("scroll", position);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
      window.visualViewport?.removeEventListener("resize", position);
      window.visualViewport?.removeEventListener("scroll", position);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      const target = event.target as Node | null;
      if (!target || (!button.current?.contains(target) && !note.current?.contains(target))) {
        setMode("closed");
      }
    }
    function handleOther(event: Event) {
      if ((event as CustomEvent<string>).detail !== id) {
        setMode("closed");
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setMode("closed");
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("touchstart", dismiss, { passive: true });
    document.addEventListener(OPEN_EVENT, handleOther);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("touchstart", dismiss);
      document.removeEventListener(OPEN_EVENT, handleOther);
      document.removeEventListener("keydown", escape);
    };
  }, [open, id]);

  const togglePinned = () => {
    setMode(prev => {
      if (prev === "pinned") return "closed";
      document.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
      return "pinned";
    });
  };

  return (
    <span
      onPointerEnter={event => {
        if (event.pointerType === "mouse" && mode === "closed") {
          document.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
          setMode("preview");
        }
      }}
      onPointerLeave={event => {
        if (event.pointerType === "mouse" && mode === "preview" && !button.current?.matches(":focus-visible")) {
          setMode("closed");
        }
      }}
    >
      <button
        ref={button}
        type="button"
        className="inline-ref glossary-term"
        aria-describedby={id}
        aria-expanded={open}
        onFocus={event => {
          if (event.currentTarget.matches(":focus-visible") && mode === "closed") {
            document.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
            setMode("preview");
          }
        }}
        onBlur={() => {
          setMode(prev => (prev === "preview" ? "closed" : prev));
        }}
        onClick={togglePinned}
      >
        {children}
      </button>
      <span ref={note} id={id} role="tooltip" aria-label={term + ". " + definition} className="definition">
        {definition}
      </span>
    </span>
  );
}
