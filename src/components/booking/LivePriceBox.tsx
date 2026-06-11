"use client";

import { fmt } from "@/lib/format";
import { useBooking } from "@/context/BookingContext";

export function LivePriceBox() {
  const { price } = useBooking();
  if (!price.valid) return null;
  return (
    <div className="mb-1 mt-5 rounded-2xl border-[1.5px] border-black/10 bg-white px-5 py-4" aria-live="polite">
      <div className="type-overline mb-3.5">💰 Estimated total</div>
      {price.rows.map((r, i) => (
        <div key={i} className="flex justify-between border-b border-black/6 py-1.5 text-[14px] last:border-b-0">
          <span className="text-soft">{r.label}</span>
          <span className="font-semibold text-ink">{fmt(r.amount)}</span>
        </div>
      ))}
      <div className="mt-1 flex justify-between border-t-[1.5px] border-black/10 pt-3 font-display text-[17px] font-bold text-accent">
        <span>{price.isMonthly ? "Total / month" : "Total"}</span>
        <span className="type-numeric">{fmt(price.total)}</span>
      </div>
      <p className="type-caption mt-3">Payment before we arrive — via OPay transfer.</p>
    </div>
  );
}
