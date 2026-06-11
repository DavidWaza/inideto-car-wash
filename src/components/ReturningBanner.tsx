"use client";

import { useBooking } from "@/context/BookingContext";

export function ReturningBanner() {
  const { returning } = useBooking();
  if (!returning) return null;
  const stats: [string, string][] = [
    [String(returning.visitCount), "Total washes"],
    [returning.memberSince, "Member since"],
    [returning.status, "Status"],
  ];
  return (
    <div
      className="mx-6 mt-4 rounded-2xl bg-gradient-to-br from-accent to-accent-light p-5 text-white"
      style={{ animation: "fadeSlide 0.5s ease" }}
      role="status"
    >
      <h3 className="type-h3 mb-1.5">Welcome back, {returning.name}!</h3>
      <p className="text-[13px] leading-[1.5] opacity-85">Great to see you again — your details are ready to go.</p>
      <div className="mt-3.5 flex gap-2.5">
        {stats.map(([num, label]) => (
          <div key={label} className="min-w-0 flex-1 overflow-hidden rounded-[10px] bg-white/12 px-2 py-2.5 text-center">
            <div className="type-numeric truncate text-[15px] text-gold">{num}</div>
            <div className="mt-1 text-[10px] opacity-70">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
