"use client";

import { useEffect } from "react";
import { getBookingStatus } from "@/lib/db";
import { useBooking } from "@/context/BookingContext";

export function PaymentPendingScreen() {
  const { bookingData: d, setScreen } = useBooking();

  // Poll Supabase every 5s until the admin verifies the payment.
  useEffect(() => {
    if (!d) return;
    const id = window.setInterval(async () => {
      const status = await getBookingStatus(d.code);
      if (status && status !== "Payment Pending") {
        window.clearInterval(id);
        setScreen("receipt");
      }
    }, 5000);
    return () => window.clearInterval(id);
  }, [d, setScreen]);

  if (!d) return null;

  return (
    <section className="flex min-h-[80vh] flex-col items-center justify-center bg-gradient-to-b from-[#0a1f0f] to-[#0d2b15] px-6 py-16 text-center text-paper" aria-live="polite">
      <div className="text-[44px]" aria-hidden>🕐</div>
      <h1 className="type-h1 mt-4 text-paper">Awaiting payment confirmation</h1>
      <p className="mt-3 text-[14px] text-paper/70">Your booking code is</p>
      <div className="type-numeric mt-2 rounded-xl border border-gold/30 bg-white/5 px-6 py-3 text-[26px] tracking-[0.15em] text-gold">
        {d.code}
      </div>
      <div className="mt-6 flex items-center gap-2 text-[13px] text-paper/60">
        <span className="h-2 w-2 animate-pulse rounded-full bg-gold" />
        Verifying your OPay transfer…
      </div>
      <p className="mt-4 max-w-xs text-[12px] leading-[1.6] text-paper/45">
        This page updates automatically once we confirm your payment. Keep it open — you don&apos;t need to do anything else.
      </p>
      <button onClick={() => setScreen("receipt")} className="mt-8 text-[12px] text-paper/40 underline">
        Skip — I&apos;ve been waiting a while
      </button>
    </section>
  );
}
