"use client";

import React, { useState } from "react";
import Link from "next/link";

const tabs = [
  { id: "all", label: "All" },
  { id: "reports", label: "Technical Reports" },
  { id: "notes", label: "Research Notes" },
  { id: "preprints", label: "Preprints" },
] as const;

type TabId = (typeof tabs)[number]["id"];

const notes: Record<TabId, string> = {
  all: "No publications have been released yet. Completed reports, research notes and preprints will be indexed here chronologically with reproduction code.",
  reports: "No technical reports have been published yet.",
  notes: "No research notes have been archived yet. You can read the ongoing project note for Learning in Weight Space.",
  preprints: "No preprints have been released yet.",
};

export function PublicationsIndex() {
  const [active, setActive] = useState<TabId>("all");

  return (
    <div className="mt-9">
      <div role="tablist" aria-label="Publication filter" className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const selected = active === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(t.id)}
              className={
                selected
                  ? "btn-mono-primary !py-2 !px-3 !text-[11px]"
                  : "btn-mono-secondary !py-2 !px-3 !text-[11px]"
              }
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 border-t border-b border-[var(--border)] py-6">
        <div className="flex items-baseline justify-between gap-4 font-mono text-[11.5px] text-[var(--muted)]">
          <span>Archive index</span>
          <span>0 entries</span>
        </div>
        <p className="essay-p mt-4">{notes[active]}</p>
        <div className="mt-4">
          <Link
            href="/research/learning-in-weight-space"
            className="inline-ref font-mono text-[12px] tracking-[-0.01em] text-[var(--body)]"
          >
            View project note
          </Link>
        </div>
      </div>
    </div>
  );
}
