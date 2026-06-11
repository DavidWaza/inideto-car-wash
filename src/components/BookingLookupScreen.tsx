"use client";

import { useState } from "react";
import { lookupBooking, type JobRow, type BookingRow } from "@/lib/db";
import { useBooking } from "@/context/BookingContext";

export function BookingLookupScreen() {
  const { setScreen } = useBooking();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ job: JobRow | null; booking: BookingRow | null } | null>(null);

  async function run() {
    const c = code.trim().toUpperCase();
    if (!/^IW[A-Z0-9]{4,8}$/.test(c)) {
      setError("That doesn't look like a valid code. It starts with IW followed by letters and numbers.");
      return;
    }
    setError("");
    setLoading(true);
    const res = await lookupBooking(c);
    setLoading(false);
    if (!res.job && !res.booking) {
      setError("No booking found for that code. Double-check it or contact us on WhatsApp.");
      setResult(null);
      return;
    }
    setResult(res);
  }

  function track(code: string, location: string) {
    // Tracking screen reads the code from this lightweight session payload.
    sessionStorage.setItem("iw_track", JSON.stringify({ code, location }));
    setScreen("tracking");
  }

  const status = result?.job?.status || result?.booking?.status || "";
  const active = status && !["completed", "cancelled", "Completed", "Cancelled"].includes(status);
  const found = result?.job || result?.booking;

  return (
    <section className="min-h-[60vh] bg-paper px-6 py-6" aria-label="Find my booking">
      <div className="mx-auto max-w-md">
        <button onClick={() => setScreen("form")} className="mb-5 text-[13px] text-soft hover:underline">← Back</button>
        <h1 className="type-h2 mb-1.5 text-accent">Find my booking</h1>
        <p className="type-body-sm mb-1.5 text-soft">Enter your booking code to view your booking and track active jobs.</p>
        <p className="type-caption mb-5 rounded-lg border border-gold/30 bg-gold/12 px-3 py-2.5 leading-[1.6] text-soft">
          📧 Your booking code was emailed to you right after booking — check your inbox (and spam). It starts with <strong>IW</strong>.
        </p>

        <label htmlFor="lookup" className="type-overline mb-1.5 block">Booking code</label>
        <input
          id="lookup"
          value={code}
          onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(""); }}
          onKeyDown={(e) => e.key === "Enter" && run()}
          placeholder="e.g. IWABC1234"
          aria-invalid={Boolean(error)}
          className="w-full rounded-[10px] border-[1.5px] border-accent/15 bg-white px-4 py-3.5 text-[15px] uppercase text-accent outline-none focus:border-accent"
        />
        {error && <p role="alert" className="type-caption mt-1.5 text-[var(--color-danger)]">{error}</p>}

        <button
          onClick={run}
          disabled={loading}
          className="mt-3 w-full rounded-[10px] bg-accent px-4 py-3.5 font-display text-[15px] font-extrabold tracking-[0.02em] text-gold disabled:opacity-60"
        >
          {loading ? "Searching…" : "Find my bookings →"}
        </button>

        {found && (
          <div className="mt-6 rounded-2xl border border-black/8 bg-white p-4">
            <div className="font-display text-[15px] font-bold text-ink">{code}</div>
            <div className="type-body-sm mt-1 text-soft">
              {String(result?.booking?.service || result?.job?.service || "")} · {String(result?.booking?.zone || result?.job?.location || "")}
            </div>
            <div className={`mt-2 inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${active ? "bg-[var(--color-ok)]/12 text-[var(--color-ok)]" : "bg-black/6 text-soft"}`}>
              {status || "Booked"}
            </div>
            {active && (
              <button
                onClick={() => track(code, String(result?.booking?.zone || result?.job?.location || ""))}
                className="mt-3 w-full rounded-xl bg-accent px-4 py-3 font-display text-[14px] font-bold text-white"
              >
                🗺️ Track my washer
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
