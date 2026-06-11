"use client";

import { useMemo } from "react";
import { CALENDAR_DAYS, SLOT_CAPACITY, timeSlotDefs, zones } from "@/lib/constants";
import { dayFromToday, formatDateKey, isSameDay } from "@/lib/format";
import { useBooking } from "@/context/BookingContext";
import type { BookingRow } from "@/lib/db";

function scopedBookings(rows: BookingRow[], group: string | null): BookingRow[] {
  if (!group) return rows;
  return rows.filter((b) => zones[b.zone as string]?.group === group);
}

export function Calendar() {
  const {
    day, slot, selectDay, selectSlot, cache, cacheLoaded, dailyCapacity,
    selectedZoneGroup, slotVerified, slotStatus, verifySlot, errors,
  } = useBooking();

  const days = useMemo(
    () => Array.from({ length: CALENDAR_DAYS }, (_, i) => dayFromToday(i)),
    []
  );

  return (
    <div className="mb-7">
      <h3 className="type-h4 mb-1.5">Pick your preferred day</h3>
      <p className="type-body-sm mb-4 text-soft">We take up to {dailyCapacity} bookings per day per zone. Pick a day, then a time.</p>

      {/* Week strip */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1.5" role="list" aria-label="Available days">
        {!cacheLoaded
          ? Array.from({ length: 7 }).map((_, i) => <div key={i} className="skel-light h-[72px] w-[52px] flex-shrink-0 rounded-2xl" />)
          : days.map((d) => {
              const key = formatDateKey(d);
              const dayBookings = scopedBookings(cache.bookings[key] || [], selectedZoneGroup).length;
              const full = dayBookings >= dailyCapacity;
              const remaining = dailyCapacity - dayBookings;
              const ratio = remaining / dailyCapacity;
              const dot = full ? "bg-[var(--color-danger)]" : ratio > 0.5 ? "bg-[var(--color-ok)]" : "bg-[var(--color-warn)]";
              const selected = day && isSameDay(day, d);
              return (
                <button
                  key={key}
                  type="button"
                  role="listitem"
                  disabled={full}
                  aria-pressed={Boolean(selected)}
                  onClick={() => selectDay(d)}
                  className={`w-16 flex-shrink-0 rounded-xl border-[1.5px] bg-white px-1.5 py-2.5 text-center transition-all ${
                    full ? "cursor-not-allowed border-black/10 bg-[#f5f5f5] opacity-50"
                         : selected ? "border-accent bg-[#f0f7f2]" : "border-black/10 hover:-translate-y-0.5 hover:border-accent"
                  }`}
                >
                  <div className="type-overline">{d.toLocaleDateString("en-NG", { weekday: "short" })}</div>
                  <div className={`type-numeric my-1 text-[20px] ${selected ? "text-accent" : "text-ink"}`}>{d.getDate()}</div>
                  <div className={`text-[10px] ${full ? "text-[var(--color-danger)]" : "text-soft"}`}>{full ? "Full" : `${remaining} left`}</div>
                  <div className={`mx-auto mt-1 h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden />
                </button>
              );
            })}
      </div>

      {/* Time picker */}
      {day && <TimePicker />}

      {errors.datetime && <p role="alert" className="type-caption mt-2 text-[var(--color-danger)]">{errors.datetime}</p>}

      {/* Slot verification */}
      {day && slot && (
        <div className="mt-4">
          {!slotVerified && (
            <button
              type="button"
              onClick={verifySlot}
              disabled={slotStatus.kind === "checking"}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-accent px-5 py-3.5 font-display text-[15px] font-bold tracking-[0.02em] text-white transition-colors hover:bg-accent-light disabled:opacity-60"
            >
              {slotStatus.kind === "checking"
                ? <><span className="h-4 w-4 animate-[spin_0.7s_linear_infinite] rounded-full border-2 border-white/30 border-t-white" />Checking…</>
                : "✓ Check slot availability"}
            </button>
          )}
          {slotStatus.kind === "available" && (
            <div className="mt-3 flex items-start gap-3 rounded-xl border-[1.5px] border-[var(--color-ok)] bg-[#e8f4ec] px-4 py-3.5 text-[#1a5c30]" role="status">
              <span className="text-[20px]" aria-hidden>✅</span>
              <span className="text-[13px]">
                <strong className="block font-display font-bold">Slot available!</strong>
                {slotStatus.warning ? "Couldn't reach the server — proceeding, but we'll confirm shortly." : "You're good to book this time."}
              </span>
            </div>
          )}
          {slotStatus.kind === "unavailable" && (
            <div className="mt-3 flex items-start gap-3 rounded-xl border-[1.5px] border-[var(--color-danger)] bg-[#fdecea] px-4 py-3.5 text-[#8b1a1a]" role="alert">
              <span className="text-[20px]" aria-hidden>⛔</span>
              <span className="text-[13px]">
                <strong className="block font-display font-bold">{slotStatus.title}</strong>
                {slotStatus.message}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TimePicker() {
  const { day, slot, selectSlot, cache, dailyCapacity, selectedZoneGroup, cacheLoaded } = useBooking();
  if (!day) return null;
  const key = formatDateKey(day);
  const isToday = isSameDay(day, new Date());
  const now = new Date();
  const dayRows = scopedBookings(cache.bookings[key] || [], selectedZoneGroup);
  const dayFull = dayRows.length >= dailyCapacity;
  const blocked = cache.blocked[key] || [];

  return (
    <div className="mt-3.5">
      <h4 className="type-overline mb-3">Available time slots</h4>
      {!cacheLoaded ? (
        <div className="flex flex-wrap gap-2.5">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skel-light h-[58px] min-w-[72px] flex-1 rounded-xl" />)}</div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {timeSlotDefs.map((s, idx) => {
            const hour = 7 + idx; // 7AM..6PM
            const past = isToday && hour <= now.getHours() + 1;
            const slotCount = dayRows.filter((b) => b.slot_idx === idx).length;
            const isBlocked = blocked.includes(idx);
            const full = past || isBlocked || dayFull || slotCount >= SLOT_CAPACITY;
            const selected = slot?.idx === idx;
            return (
              <button
                key={idx}
                type="button"
                disabled={full}
                aria-pressed={Boolean(selected)}
                onClick={() => selectSlot({ ...s, idx })}
                className={`rounded-xl border-[1.5px] bg-white px-3.5 py-2.5 text-center text-[13px] font-medium transition-all ${
                  full ? "cursor-not-allowed border-black/12 bg-[#f5f5f5] opacity-45"
                       : selected ? "border-accent bg-[#f0f7f2] font-bold text-accent" : "border-black/12 hover:border-accent"
                }`}
              >
                {s.label}
                <span className={`mt-0.5 block text-[11px] ${selected ? "text-accent" : "text-soft"}`}>
                  {past ? "Passed" : isBlocked || dayFull ? "Full" : s.sub}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
