"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "./BrandMark";
import { SiteFooter } from "./SiteFooter";

const sections = [
  { id: "home", label: "Home" },
  { id: "research", label: "Research" },
  { id: "publications", label: "Publications" },
  { id: "open-source", label: "Open Source" },
  { id: "about", label: "About" },
];

function SectionNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const targets = sections
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    function update() {
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const readingLine = Math.max(100, innerHeight * 0.25);
      let current = "home";
      for (const el of targets) {
        if (el.getBoundingClientRect().top <= readingLine) current = el.id;
      }
      // Several links may share the last possible scroll position.
      if (bottom) {
        const target = targets.find(el => "#" + el.id === location.hash);
        const atLimit = target && target.getBoundingClientRect().top >=
          parseFloat(getComputedStyle(target).scrollMarginTop) - 2;
        current = atLimit ? target.id : "about";
      }
      setActiveId(current);
    }

    const desktop = matchMedia("(min-width: 753px)");
    const close = () => setMenuOpen(false);
    desktop.addEventListener("change", close);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", update);
    return () => {
      desktop.removeEventListener("change", close);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", update);
    };
  }, []);

  return (
    <header
      className="sidebar"
      onKeyDown={event => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <Link
        href="/#home"
        className="mobile-brand"
        aria-label="Still Weights home"
        onClick={() => setMenuOpen(false)}
      >
        <BrandMark size={27} />
      </Link>
      <button
        ref={menuButton}
        type="button"
        className="menu-trigger"
        aria-controls="section-nav"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(open => !open)}
      >
        {menuOpen ? "Close" : "Menu"}
      </button>
      <div className="mobile-nav-shell" data-open={menuOpen}>
        <nav aria-label="Main" id="section-nav">
          {sections.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={activeId === id ? "location" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const isArticle = usePathname().startsWith("/research/");
  return (
    <>
      {isArticle ? (
        <>
          <header className="report-masthead">
            <Link href="/#research" className="btn-mono-primary">Back to research</Link>
          </header>
          <main>{children}</main>
        </>
      ) : (
        <div className="org-shell essay-grid">
          <SectionNavigation />
          <main>{children}</main>
        </div>
      )}
      <SiteFooter />
    </>
  );
}
