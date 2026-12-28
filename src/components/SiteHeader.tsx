"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";

const navItems = [
  { label: "Research", href: "/research" },
  { label: "Publications", href: "/publications" },
  { label: "Open Source", href: "/open-source" },
  { label: "About", href: "/about" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/research"
      ? pathname === "/research" || pathname.startsWith("/research/")
      : pathname === href;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-[4px]">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-[var(--ink)] transition-opacity hover:opacity-80"
          aria-label="Still Weights home"
        >
          <BrandMark
            size={22}
            className="text-[var(--ink)] transition-transform duration-300 group-hover:scale-[1.04]"
          />
          <span className="font-sans text-[15px] font-medium tracking-[-0.025em]">
            Still Weights
          </span>
        </Link>

        {/* Desktop horizontal navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-1.5 font-sans text-[13.5px] transition-colors ${
                  active
                    ? "font-medium text-[var(--ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {active && (
                  <span
                    className="inline-block h-1.5 w-1.5 bg-[var(--ink)]"
                    aria-hidden="true"
                  />
                )}
                {item.label}
              </Link>
            );
          })}

          <span className="h-3.5 w-px bg-[var(--border)]" aria-hidden="true" />

          <Link
            href="/open-source#repositories"
            className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
            title="GitHub repository coming soon"
          >
            GitHub
            <ArrowUpRight className="h-3 w-3 opacity-70" aria-hidden="true" />
          </Link>
        </nav>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border)] text-[var(--ink)] md:hidden"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--border)] bg-[var(--bg)] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[var(--border)]">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between py-3 font-sans text-[15px] ${
                    active ? "font-medium text-[var(--ink)]" : "text-[var(--muted)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="inline-block h-1.5 w-1.5 bg-[var(--ink)]" />
                  )}
                </Link>
              );
            })}
            <Link
              href="/open-source#repositories"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)]"
            >
              <span>GitHub (planned)</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
