"use client";

import { useState } from "react";
import { CONTACT } from "@/lib/constants";
import { fmt } from "@/lib/format";
import { useBooking } from "@/context/BookingContext";
import {
  createPendingJob, saveBooking, upsertCustomer, type BookingRow,
} from "@/lib/db";
import { sendBrevoEmail } from "@/lib/brevo";
import { track } from "@/lib/analytics";

export function PaymentScreen() {
  const { bookingData: d, setScreen } = useBooking();
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!d) return null;

  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(CONTACT.opayAccount);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* ignore */
    }
  }

  async function confirmPayment() {
    if (!d) return;
    setSubmitting(true);

    const payload: BookingRow = {
      booking_code: d.code,
      name: d.fullname,
      whatsapp: d.phone,
      service: d.svcName,
      car_type: d.carTypeName,
      zone: d.location,
      datetime: d.dateKey,
      slot_idx: d.slotIdx,
      transport_fee: d.zone.amount,
      total: d.total,
      status: "Payment Pending",
      notes: d.notes,
      water_access: d.water || "",
    };

    await saveBooking(payload);
    await createPendingJob(d);
    await upsertCustomer({
      whatsapp: d.phone.replace(/\s/g, ""),
      name: d.fullname,
      zone: d.location,
      last_booking_code: d.code,
      last_location: d.location,
      last_wash_date: new Date().toISOString(),
    });
    // Early admin notification (Brevo edge function).
    await sendBrevoEmail("smooth-task", {
      to_email: CONTACT.email,
      booking_code: d.code,
      client_name: d.fullname,
      service: d.svcName,
      amount: d.total,
      location: d.location,
      datetime: d.datetime,
    });

    track("payment_confirmed", { code: d.code, total: d.total });
    setSubmitting(false);
    setScreen("pending");
  }

  const summary: [string, string][] = [
    ["Name", d.fullname],
    ["Service", d.svcName],
    ["Car type", d.carTypeName],
    ["Location", d.location],
    ["Date & time", d.datetime],
    ["Transport", fmt(d.zone.amount)],
  ];

  return (
    <section className="mx-auto max-w-md px-6 py-8" aria-label="Payment">
      <div className="bg-accent -mx-6 mb-6 px-6 py-6 text-paper">
        <div className="type-overline text-gold">Step 2 of 2</div>
        <h1 className="type-h1 mt-1">💳 Make payment</h1>
        <p className="type-body-sm mt-1 opacity-80">Transfer the exact amount below to confirm your booking.</p>
      </div>

      <div className="mb-5 rounded-2xl border border-black/8 bg-white p-5">
        {summary.map(([k, v]) => (
          <div key={k} className="flex justify-between border-b border-black/6 py-2 text-[14px] last:border-b-0">
            <span className="text-soft">{k}</span>
            <span className="text-right font-medium text-ink">{v}</span>
          </div>
        ))}
        <div className="mt-2 flex justify-between border-t-[1.5px] border-black/10 pt-3 font-display text-[18px] font-bold text-accent">
          <span>Total</span>
          <span className="type-numeric">{fmt(d.total)}</span>
        </div>
      </div>

      <div className="mb-5 rounded-2xl border border-gold/30 bg-gold/8 p-5">
        <div className="type-overline mb-3 text-gold">💚 OPay Transfer Details</div>
        {[["Bank", CONTACT.opayBank], ["Account", CONTACT.opayAccount], ["Name", CONTACT.opayName]].map(([k, v]) => (
          <div key={k} className="flex justify-between py-1.5 text-[14px]">
            <span className="text-soft">{k}</span>
            <span className="font-semibold text-ink">{v}</span>
          </div>
        ))}
        <button onClick={copyAccount} className="mt-3 w-full rounded-xl border border-accent/20 bg-white px-4 py-2.5 font-display text-[13px] font-bold text-accent">
          {copied ? "✓ Copied!" : "📋 Copy account number"}
        </button>
        <div className="mt-4 rounded-xl bg-accent/8 p-4 text-center">
          <div className="type-overline">Amount to send</div>
          <div className="type-numeric mt-1 text-[28px] text-accent">{fmt(d.total)}</div>
        </div>
      </div>

      <ol className="mb-6 space-y-2 text-[13px] leading-[1.6] text-soft">
        <li>1. Open your OPay app or any banking app.</li>
        <li>2. Transfer the amount shown to account {CONTACT.opayAccount} ({CONTACT.opayBank}).</li>
        <li>3. Come back here and tap &quot;I have made the payment&quot;.</li>
      </ol>

      <button
        onClick={confirmPayment}
        disabled={submitting}
        className="w-full rounded-2xl bg-accent px-6 py-4 font-display text-[16px] font-extrabold text-white transition-colors hover:bg-accent-light disabled:opacity-60"
      >
        {submitting ? "Generating receipt…" : "✅ I have made the payment"}
      </button>
      <button onClick={() => setScreen("form")} className="mt-3 w-full text-center text-[13px] text-soft hover:underline">
        ← Back to booking
      </button>
    </section>
  );
}
