"use client";

import { useBooking } from "@/context/BookingContext";

export function WaterQuestion() {
  const { water, selectWater, errors } = useBooking();
  const options = [
    { value: "yes" as const, icon: "🚿", title: "Yes, I have water", desc: "A tap, hose, or estate water supply on-site." },
    { value: "no" as const, icon: "🪣", title: "No water access", desc: "We currently require water on-site — tap to chat." },
  ];
  return (
    <fieldset className="mb-8">
      <legend className="type-h4 mb-1.5">Do you have access to water?</legend>
      <p className="type-body-sm mb-4 text-soft">Your washer brings all equipment and products — they just need a water source on-site.</p>
      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Water access">
        {options.map((o) => {
          const selected = water === o.value;
          const selClass = o.value === "yes" ? "border-accent bg-[#f0f7f2]" : "border-water bg-[#f0f6fc]";
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => selectWater(o.value)}
              className={`relative block overflow-hidden rounded-2xl border-[1.5px] bg-white p-4 text-left transition-all hover:-translate-y-px ${selected ? selClass : "border-black/12 hover:border-accent"}`}
            >
              {selected && (
                <span className={`absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full text-[11px] text-white ${o.value === "yes" ? "bg-accent" : "bg-water"}`} aria-hidden>✓</span>
              )}
              <span className="mb-2 block text-[24px]" aria-hidden>{o.icon}</span>
              <span className="mb-1 block font-display text-[14px] font-bold">{o.title}</span>
              <span className="type-caption block">{o.desc}</span>
            </button>
          );
        })}
      </div>
      {water === "yes" && (
        <p className="mt-2.5 rounded-lg border-l-[3px] border-accent bg-[#e8f4ec] px-3.5 py-2.5 text-[13px] leading-[1.55] text-accent" style={{ animation: "fadeSlide 0.25s ease" }}>
          Perfect — we&apos;ll connect to your supply on arrival. Nothing else needed from you.
        </p>
      )}
      {errors.water && (
        <p role="alert" className="type-caption mt-1.5 text-[var(--color-danger)]">{errors.water}</p>
      )}
    </fieldset>
  );
}
