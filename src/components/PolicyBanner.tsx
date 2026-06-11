"use client";

import { useState } from "react";

const rows: { tone: string; bg: string; icon: string; text: React.ReactNode }[] = [
  { tone: "text-[var(--color-ok)]", bg: "bg-[var(--color-ok)]/12", icon: "✓", text: <><strong>Cancel 2+ hours before your slot</strong> — 90% refund. We retain 10% for admin &amp; processing fees.</> },
  { tone: "text-[var(--color-warn)]", bg: "bg-[var(--color-warn)]/12", icon: "⚠", text: <><strong>Cancel less than 2 hours before</strong> — Full transport fee is paid to the washer. Wash fee is refunded minus 10%.</> },
  { tone: "text-[var(--color-danger)]", bg: "bg-[var(--color-danger)]/12", icon: "✕", text: <><strong>Washer no-show (30+ min late)</strong> — You receive a <strong>100% full refund</strong>, no questions asked.</> },
  { tone: "text-[var(--color-warn)]", bg: "bg-[var(--color-warn)]/12", icon: "⏱", text: <><strong>1-Hour approval window</strong> — After your wash, you have 1 hour to raise any dispute via WhatsApp. After that, payment is released to your washer.</> },
];

export function PolicyBanner() {
  const [open, setOpen] = useState(false);
  return (
    <div className="mx-6 mb-5 mt-6 overflow-hidden rounded-2xl border border-black/8 bg-white">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-5 py-3.5 text-left font-display text-[14px] font-bold text-ink"
      >
        <span>📋 Cancellation &amp; Refund Policy</span>
        <span className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden>▾</span>
      </button>
      {open && (
        <div className="space-y-3 px-5 pb-5" style={{ animation: "fadeSlide 0.25s ease" }}>
          {rows.map((r, i) => (
            <div key={i} className="flex gap-3 text-[13px] leading-[1.55] text-soft">
              <span className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full ${r.bg} ${r.tone} text-[12px] font-bold`}>{r.icon}</span>
              <span className="[&_strong]:font-semibold [&_strong]:text-ink">{r.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
