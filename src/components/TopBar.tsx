"use client";

import { CONTACT } from "@/lib/constants";
import { useBooking } from "@/context/BookingContext";

export function TopBar() {
  const { setScreen } = useBooking();
  return (
    <div className="flex flex-wrap items-center justify-between gap-1.5 bg-accent px-6 py-2.5 text-paper">
      <span className="type-caption tracking-[0.06em] text-paper">
        <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-gold" />
        <strong className="font-semibold">INIDETO WASH</strong> — Abuja&apos;s mobile car wash
      </span>
      <span className="type-caption flex flex-wrap items-center gap-x-2 gap-y-1 text-paper/85">
        <button
          onClick={() => setScreen("lookup")}
          className="font-bold tracking-[0.04em] text-gold hover:underline"
        >
          🔍 My Booking
        </button>
        <span aria-hidden>·</span>
        <a href={`tel:${CONTACT.phone1Tel}`} className="hover:underline">{CONTACT.phone1Display}</a>
        <span aria-hidden>/</span>
        <a href={`tel:${CONTACT.phone2Tel}`} className="hover:underline">{CONTACT.phone2Display}</a>
        <span aria-hidden>·</span>
        <a href="/partners" className="font-semibold text-gold hover:underline">Become a Partner →</a>
      </span>
    </div>
  );
}
