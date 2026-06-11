"use client";

import { useEffect, useState } from "react";
import { isIntroSeen, markIntroSeen } from "@/lib/storage";
import { getTotalWashes } from "@/lib/db";

const steps = [
  { icon: "📱", label: "Book in 60 seconds" },
  { icon: "🚗", label: "Team arrives" },
  { icon: "✨", label: "Spotless car" },
  { icon: "💬", label: "Receipt on WhatsApp" },
];
const pillars = [
  { icon: "⚡", title: "Tech-enabled booking", desc: "Real-time slots, instant confirmation, digital receipt" },
  { icon: "🧴", title: "Detail-obsessed", desc: "Professional products, trained hands, no shortcuts" },
  { icon: "📍", title: "Comes to you", desc: "Home, office, or estate — anywhere in Abuja" },
  { icon: "🔐", title: "Verified & secure", desc: "Unique booking code every time — your proof of payment" },
];

export function IntroOverlay() {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [washCount, setWashCount] = useState<string>("—");

  useEffect(() => {
    if (!isIntroSeen()) setOpen(true);
    getTotalWashes().then((n) => n != null && setWashCount(String(n)));
  }, []);

  function close() {
    setClosing(true);
    markIntroSeen();
    window.setTimeout(() => {
      setOpen(false);
      document.getElementById("formMain")?.scrollIntoView({ behavior: "smooth" });
    }, 420);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Inideto Wash"
      onClick={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-0 z-[10000] flex items-end justify-center bg-ink/75"
      style={{ animation: closing ? "none" : "fadeSlide 0.3s ease", opacity: closing ? 0 : 1, transition: "opacity 0.4s ease" }}
    >
      <div
        className="max-h-[92vh] w-full max-w-[480px] overflow-y-auto rounded-t-3xl bg-ink pb-10 no-scrollbar"
        style={{ animation: "sheetUp 0.4s cubic-bezier(0.16,1,0.3,1)", transform: closing ? "translateY(100%)" : "translateY(0)", transition: "transform 0.45s cubic-bezier(0.16,1,0.3,1)" }}
      >
        <div className="mx-auto mt-3.5 h-1 w-10 rounded bg-white/15" />

        <div className="relative flex h-[180px] items-center justify-center overflow-hidden bg-[#0e1f13]">
          <div className="relative z-[2] text-center">
            <div className="type-overline mb-2.5 text-gold">Abuja&apos;s premium mobile car wash</div>
            <div className="type-h1 text-white">
              Your car.<br /><span className="text-gold">Spotless.</span><br />We come to you.
            </div>
          </div>
        </div>

        <div className="px-6 pt-6">
          <div className="mb-5 rounded-2xl border border-white/8 bg-white/[0.04] p-[18px]">
            <div className="type-overline mb-2 text-gold">What we stand for</div>
            <p className="text-[14px] font-light leading-[1.7] text-white/75">
              We believe your car deserves <strong className="font-semibold text-white">the same standard you hold yourself to</strong> — sharp, deliberate, and done right. INIDETO WASH brings <strong className="font-semibold text-white">smart, tech-enabled detailing</strong> straight to your door. No waiting. No hassle. Just results that speak for themselves.
            </p>
          </div>

          <div className="mb-5">
            <div className="type-overline mb-3 text-white/35">How it works</div>
            <ol className="flex items-start">
              {steps.map((s, i) => (
                <li key={s.label} className="flex flex-1 items-start">
                  <div className="flex-1 text-center">
                    <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full border-[1.5px] border-gold/40 bg-gold/15 text-[14px]" aria-hidden>{s.icon}</div>
                    <div className="text-[10px] font-semibold leading-[1.4] text-white/70">{s.label}</div>
                  </div>
                  {i < steps.length - 1 && <div className="mb-5 h-px w-6 flex-shrink-0 bg-gold/25" aria-hidden />}
                </li>
              ))}
            </ol>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-2.5">
            {pillars.map((p) => (
              <div key={p.title} className="rounded-xl border border-white/[0.07] bg-white/[0.04] p-3.5">
                <div className="mb-2 text-[20px]" aria-hidden>{p.icon}</div>
                <div className="type-h4 mb-1 text-[12px] text-white">{p.title}</div>
                <div className="text-[11px] leading-[1.5] text-white/45">{p.desc}</div>
              </div>
            ))}
          </div>

          <div className="mb-6 grid grid-cols-3 gap-2">
            {[[washCount, "Washes done"], ["30", "Days you can book ahead"], ["15+", "Areas covered in Abuja"]].map(([n, l]) => (
              <div key={l} className="rounded-[10px] bg-white/[0.04] px-2 py-3 text-center">
                <div className="type-numeric text-[20px] text-gold">{n}</div>
                <div className="mt-1 text-[10px] leading-[1.4] text-white/40">{l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2.5 px-6">
          <button onClick={close} className="rounded-[14px] bg-accent px-6 py-4 font-display text-[16px] font-extrabold tracking-[0.02em] text-white transition-colors hover:bg-accent-light">
            Book my wash →
          </button>
          <button onClick={close} className="p-1.5 text-center text-[13px] text-white/35 transition-colors hover:text-white/60">
            Skip — take me straight to booking
          </button>
        </div>
      </div>
      <style>{`@keyframes sheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}`}</style>
    </div>
  );
}
