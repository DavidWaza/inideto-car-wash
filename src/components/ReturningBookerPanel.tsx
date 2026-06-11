"use client";

import { useEffect, useState } from "react";
import { getLocalPhone } from "@/lib/storage";
import { getReturningCustomer } from "@/lib/db";
import { useBooking } from "@/context/BookingContext";

/** Detects a returning booker (by stored phone) with a recent active booking
 *  and offers quick resume actions. */
export function ReturningBookerPanel() {
  const { setScreen } = useBooking();
  const [info, setInfo] = useState<{ name: string; code: string; location: string; active: boolean } | null>(null);

  useEffect(() => {
    const phone = getLocalPhone();
    if (!phone) return;
    getReturningCustomer(phone).then((res) => {
      if (!res) return;
      const status = res.jobStatus || "";
      setInfo({
        name: (res.customer.name || "there").split(" ")[0],
        code: res.customer.last_booking_code || "",
        location: res.customer.last_location || "",
        active: Boolean(status) && !["completed", "cancelled"].includes(status.toLowerCase()),
      });
    });
  }, []);

  if (!info) return null;

  return (
    <div className="mx-6 mb-5 rounded-2xl border border-gold/25 bg-gradient-to-br from-[#0f3320] to-accent p-5 text-paper">
      <div className="font-display text-[16px] font-extrabold">👋 Welcome back, {info.name}!</div>
      <p className="mt-1 text-[13px] text-paper/65">You have a recent booking with us. Pick up where you left off?</p>
      <div className="mt-3.5 flex flex-wrap gap-2.5">
        {info.active && (
          <button
            onClick={() => { sessionStorage.setItem("iw_track", JSON.stringify({ code: info.code, location: info.location })); setScreen("tracking"); }}
            className="min-w-[120px] flex-1 rounded-[10px] bg-gold px-3.5 py-2.5 font-display text-[13px] font-extrabold text-[#0a2416]"
          >
            🗺️ Track my washer
          </button>
        )}
        <button
          onClick={() => setScreen("lookup")}
          className="min-w-[120px] flex-1 rounded-[10px] border border-white/15 bg-white/10 px-3.5 py-2.5 font-display text-[13px] font-bold text-paper"
        >
          🔍 My bookings
        </button>
      </div>
    </div>
  );
}
