"use client";

import { useEffect } from "react";
import { CONTACT } from "@/lib/constants";
import { useBooking } from "@/context/BookingContext";

function stars(n: number) {
  const v = Math.round(n || 0);
  return "⭐".repeat(Math.max(0, Math.min(5, v))) || "New";
}

export function WasherCheckPanel() {
  const {
    form, slotVerified, washers, washerLoading, washerChecked,
    assignedWasher, loadWashers, selectWasher,
  } = useBooking();

  // Trigger the availability check once a zone is chosen and the slot is verified.
  useEffect(() => {
    if (form.location && slotVerified && !washerChecked && !washerLoading) {
      loadWashers();
    }
  }, [form.location, slotVerified, washerChecked, washerLoading, loadWashers]);

  if (!form.location || !slotVerified) return null;

  return (
    <section className="mb-7" aria-label="Washer availability">
      <h3 className="type-overline mb-3">🧑‍🔧 Washer availability</h3>

      {washerLoading && (
        <div className="flex items-center gap-3 rounded-2xl border-[1.5px] border-black/10 bg-[#f0f4f8] p-4 text-[13px] text-soft">
          <span className="h-[18px] w-[18px] animate-[spin_0.7s_linear_infinite] rounded-full border-2 border-black/15 border-t-accent" />
          Checking availability in your zone…
        </div>
      )}

      {!washerLoading && washerChecked && washers.length === 0 && (
        <div className="rounded-2xl border-[1.5px] border-[var(--color-danger)] bg-[#fdecea] p-4 text-[13px] leading-[1.6] text-[#8b1a1a]">
          <strong className="block font-display">No washers free in your zone right now</strong>
          You can still book — or join the waitlist and we&apos;ll assign the next available washer.
          <a
            href={`https://wa.me/${CONTACT.whatsappPrimary}?text=${encodeURIComponent(`I'd like to join the waitlist for ${form.location}`)}`}
            target="_blank" rel="noopener noreferrer"
            className="mt-2 inline-block font-semibold underline"
          >
            💬 Join waitlist on WhatsApp
          </a>
        </div>
      )}

      {!washerLoading && washers.length > 0 && (
        <>
          <p className="type-caption mb-2.5">Pick your preferred washer, or keep our suggested match.</p>
          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1" role="radiogroup" aria-label="Choose a washer">
            {washers.map((w) => {
              const selected = assignedWasher?.ref_code === w.ref_code;
              return (
                <button
                  key={w.ref_code}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => selectWasher(w)}
                  className={`min-w-[190px] flex-shrink-0 rounded-2xl border-[1.5px] bg-white p-3.5 text-left transition-all ${selected ? "border-accent bg-[#f0f7f2]" : "border-black/12 hover:border-accent"}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-[20px]" aria-hidden>🧑‍🔧</span>
                    <span className="min-w-0">
                      <span className="block truncate font-display text-[14px] font-bold text-ink">{w.fullname}</span>
                      <span className="type-caption block">{stars(w.rating_avg)} · {w.zone}</span>
                    </span>
                  </div>
                  <div className={`mt-2.5 inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${w.isBusy ? "bg-[var(--color-warn)]/12 text-[var(--color-warn)]" : "bg-[var(--color-ok)]/12 text-[var(--color-ok)]"}`}>
                    {w.isBusy ? `Busy · ${w.activeCount} active` : "Available now"}
                  </div>
                </button>
              );
            })}
          </div>
          {assignedWasher && (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-accent/8 px-4 py-3 text-[13px]">
              <span className="text-accent">
                Selected: <strong className="font-display">{assignedWasher.fullname}</strong> — {assignedWasher.isBusy ? "scheduled for later" : "available now"}
              </span>
              <button type="button" onClick={() => selectWasher(null)} className="text-[12px] font-semibold text-soft underline">Change</button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
