"use client";

import Image from "next/image";

const trust = ["We come to you", "Equipment included", "Pay online, secure"];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-night" aria-label="Inideto Wash introduction">
      {/* Ambient glow mesh */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 70% at 8% 55%, rgba(26,71,42,0.28) 0%, transparent 62%), radial-gradient(ellipse 40% 50% at 88% 18%, rgba(180,242,61,0.04) 0%, transparent 55%)",
        }}
      />
      {/* Bottom fade into page background */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-[3] h-[90px]"
        style={{ background: "linear-gradient(to bottom, transparent, var(--color-paper))" }}
      />

      <div className="relative z-[2] mx-auto grid max-w-6xl items-center gap-6 px-6 pb-24 pt-13 md:grid-cols-2 md:pb-24 md:pt-14">
        {/* Left — copy & CTA */}
        <div>
          <div className="fade-up mb-6 inline-flex items-center gap-2.5 rounded-full border border-lime/20 bg-lime/[0.05] py-1.5 pl-2.5 pr-4 text-[12px] text-[#eceae5]/55">
            <span className="h-[7px] w-[7px] flex-shrink-0 rounded-full bg-lime" style={{ animation: "heroPulse 2.4s ease infinite" }} />
            <span>
              <span className="font-semibold text-lime">New</span> · Now serving Kubwa
            </span>
            <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-lime/10 text-[11px] font-bold text-lime">→</span>
          </div>

          <h1 className="type-display mb-4 text-[#eceae5]">
            Your car,
            <br />
            <em className="not-italic text-lime">spotless.</em>
            <br />
            We come to you.
          </h1>

          <p className="mb-7 max-w-[380px] text-[15px] font-light leading-[1.7] text-[#eceae5]/55">
            Professional mobile detailing at your home, office, or estate anywhere in Abuja. We bring everything — just tell us one thing.
          </p>

          <a
            href="#formMain"
            className="group relative mb-7 inline-flex items-center gap-2.5 overflow-hidden rounded-full border-[1.5px] border-[#eceae5]/20 px-7 py-3 font-display text-[15px] font-bold text-[#eceae5] transition-colors hover:border-lime hover:text-night"
          >
            <span
              aria-hidden
              className="absolute inset-0 -translate-x-full bg-lime transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:translate-x-0"
            />
            <span className="relative z-[1]">Book your wash</span>
            <svg className="relative z-[1]" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>

          <ul className="flex flex-wrap gap-x-5 gap-y-3">
            {trust.map((t) => (
              <li key={t} className="flex items-center gap-2 text-[12px] font-medium text-[#eceae5]/35">
                <span className="flex h-4 w-4 items-center justify-center rounded-full border border-lime/15 bg-lime/[0.09] text-lime" aria-hidden>✓</span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* Right — strategic image */}
        <div className="relative flex items-center justify-center md:justify-end md:pl-5">
          <div className="relative w-full max-w-[520px]">
            <div
              aria-hidden
              className="absolute -inset-[70px] z-0"
              style={{
                background: "radial-gradient(ellipse 70% 70% at 50% 55%, rgba(26,80,42,0.48) 0%, transparent 65%)",
                filter: "blur(32px)",
              }}
            />
            <div className="relative z-[2] overflow-hidden rounded-[18px] shadow-[0_30px_80px_rgba(0,0,0,0.65),0_0_0_1px_rgba(180,242,61,0.07)]">
              <Image
                src="/images/topbanner.png"
                alt="Inideto Wash — professional mobile car wash in Abuja"
                width={520}
                height={330}
                priority
                className="block h-[210px] w-full object-cover object-center md:h-[330px]"
              />
              <div
                aria-hidden
                className="absolute inset-0 z-[3]"
                style={{ background: "linear-gradient(100deg, rgba(7,13,8,0.55) 0%, rgba(7,13,8,0.10) 28%, transparent 52%)" }}
              />
            </div>

            <div className="absolute -top-4 right-5 z-[5] rounded-xl border border-lime/15 bg-[rgba(9,17,10,0.82)] px-4 py-3 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md" style={{ animation: "cardFloat 4s ease-in-out infinite" }}>
              <div className="type-numeric mb-1 text-[18px] text-lime">4.9 ⭐</div>
              <div className="text-[11px] text-[#eceae5]/55">Avg. customer rating</div>
            </div>
            <div className="absolute -bottom-4 -left-2 z-[5] rounded-xl border border-lime/15 bg-[rgba(9,17,10,0.82)] px-4 py-3 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md" style={{ animation: "cardFloat 4s ease-in-out 2s infinite" }}>
              <div className="type-numeric mb-1 text-[18px] text-lime">15+</div>
              <div className="text-[11px] text-[#eceae5]/55">Areas covered in Abuja</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
