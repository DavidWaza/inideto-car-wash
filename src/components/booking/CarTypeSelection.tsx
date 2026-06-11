"use client";

import Image from "next/image";
import { carTypes } from "@/lib/constants";
import { fmt } from "@/lib/format";
import { useBooking } from "@/context/BookingContext";

export function CarTypeSelection() {
  const { carType, selectCarType, errors } = useBooking();
  return (
    <fieldset className="mb-7">
      <legend className="type-h4 mb-1.5">What are we washing?</legend>
      <p className="type-body-sm mb-4 text-soft">Pricing adjusts to your vehicle size.</p>
      <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Car type">
        {carTypes.map((c) => {
          const selected = carType === c.id;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => selectCarType(c.id, c.adj)}
              className={`relative rounded-2xl border-[1.5px] bg-white p-3.5 text-center transition-all hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(26,71,42,0.1)] ${selected ? "border-accent bg-[#f0f7f2]" : "border-black/12 hover:border-accent"}`}
            >
              {selected && <span className="absolute right-2 top-2 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-accent text-[10px] text-white" aria-hidden>✓</span>}
              <Image src={c.img} alt="" width={90} height={54} className="mx-auto mb-2 h-[54px] w-[90px] object-contain" />
              <div className="mb-0.5 font-display text-[13px] font-bold text-ink">{c.name}</div>
              <div className={`text-[11px] ${selected ? "font-semibold text-accent" : "text-soft"}`}>
                {c.adj === 0 ? "Base price" : `+${fmt(c.adj)}`}
              </div>
              <div className="type-caption mt-1 leading-[1.4]">{c.examples}</div>
            </button>
          );
        })}
      </div>
      {errors.cartype && <p role="alert" className="type-caption mt-1.5 text-[var(--color-danger)]">{errors.cartype}</p>}
    </fieldset>
  );
}
