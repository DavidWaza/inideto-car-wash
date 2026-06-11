"use client";

import { useState } from "react";
import { useBooking } from "@/context/BookingContext";
import { submitRating } from "@/lib/db";
import { clearSession } from "@/lib/storage";
import { track } from "@/lib/analytics";

const tagOptions = [
  "Arrived on time", "Thorough clean", "Very polite", "Professional",
  "Handled car carefully", "Quick service", "Excellent result", "Would book again",
];

export function PostRatingScreen() {
  const { bookingData, assignedWasher, setScreen } = useBooking();
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const code = bookingData?.code || (() => {
    try { return (JSON.parse(sessionStorage.getItem("iw_track") || "{}") as { code?: string }).code || ""; }
    catch { return ""; }
  })();

  function toggleTag(t: string) {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  async function submit() {
    if (stars < 1) { setError("Tap a star to rate your wash."); return; }
    setError("");
    await submitRating({
      booking_code: code,
      stars,
      tags: tags.join(", "),
      note,
      washer_ref: assignedWasher?.ref_code ?? null,
    });
    track("rating_submitted", { stars });
    clearSession();
    setDone(true);
  }

  if (done) {
    return (
      <section className="mx-auto max-w-md px-6 py-16 text-center" aria-live="polite">
        <div className="text-[44px]" aria-hidden>🙏</div>
        <h1 className="type-h1 mt-3">Thank you for your rating!</h1>
        <p className="type-body-sm mt-2 text-soft">Your feedback goes directly to the washer and helps us keep quality high.</p>
        <div className="mt-6 rounded-2xl border border-gold/30 bg-gold/8 p-4 text-[13px] text-soft">
          Know someone with a car? Share INIDETO WASH with them.
        </div>
        <button onClick={() => setScreen("form")} className="mt-6 rounded-xl bg-accent px-6 py-3.5 font-display font-bold text-white">Book another wash</button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md px-6 py-10" aria-label="Rate your wash">
      <div className="text-center">
        <div className="text-[40px]" aria-hidden>⭐</div>
        <h1 className="type-h1 mt-2">How was your wash?</h1>
        <p className="type-body-sm mt-1 text-soft">Your honest rating helps us keep quality high across the platform.</p>
      </div>

      {assignedWasher && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-black/8 bg-white p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-[20px]" aria-hidden>🧑‍🔧</span>
          <div>
            <div className="font-display text-[14px] font-bold text-ink">{assignedWasher.fullname}</div>
            <div className="type-caption">INIDETO WASH partner</div>
          </div>
        </div>
      )}

      <div className="mt-6 text-center">
        <div className="type-overline mb-1">How many stars does this wash deserve?</div>
        <p className="type-caption mb-3">Tap a star to rate</p>
        <div role="radiogroup" aria-label="Star rating" className="flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} role="radio" aria-checked={stars === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} onClick={() => { setStars(n); setError(""); }}
              className="text-[34px] leading-none transition-transform hover:scale-110"
              style={{ filter: (hover || stars) >= n ? "none" : "grayscale(1) opacity(0.35)" }}>
              ⭐
            </button>
          ))}
        </div>
        {error && <p role="alert" className="type-caption mt-2 text-[var(--color-danger)]">{error}</p>}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {tagOptions.map((t) => {
          const on = tags.includes(t);
          return (
            <button key={t} onClick={() => toggleTag(t)} aria-pressed={on}
              className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${on ? "border-accent bg-accent/10 text-accent" : "border-black/12 bg-white text-soft"}`}>
              {t}
            </button>
          );
        })}
      </div>

      <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Any comments? What stood out? (optional)"
        className="mt-4 h-24 w-full resize-none rounded-xl border-[1.5px] border-black/12 bg-white px-4 py-3 text-[14px]" />

      <button onClick={submit} className="mt-4 w-full rounded-2xl bg-accent px-6 py-4 font-display text-[16px] font-extrabold text-white transition-colors hover:bg-accent-light">
        Submit my rating →
      </button>
    </section>
  );
}
