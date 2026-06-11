"use client";

import { useEffect, useRef, useState } from "react";
import { CONTACT } from "@/lib/constants";
import { fmt } from "@/lib/format";
import { useBooking } from "@/context/BookingContext";
import { sendBrevoEmail } from "@/lib/brevo";
import { submitDispute } from "@/lib/db";
import { saveLastReceipt } from "@/lib/storage";

const reportTypes = [
  "Theft or missing items",
  "Vehicle damage",
  "Threatening or aggressive behaviour",
  "No-show (washer never arrived)",
  "Very poor service quality",
  "Other serious issue",
];

export function ReceiptScreen() {
  const { bookingData: d, setScreen } = useBooking();
  const sent = useRef<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportType, setReportType] = useState("");
  const [reportDesc, setReportDesc] = useState("");
  const [reportState, setReportState] = useState<"idle" | "done" | "error">("idle");

  // Send confirmation emails once per booking code; persist receipt locally.
  useEffect(() => {
    if (!d || sent.current === d.code) return;
    sent.current = d.code;
    saveLastReceipt({ code: d.code, d, date: new Date().toISOString() });
    sendBrevoEmail("smart-handler", {
      to_email: d.clientEmail,
      booking_code: d.code,
      client_name: d.fullname,
      service: d.svcName,
      amount: d.total,
      location: d.location,
      datetime: d.datetime,
    });
    sendBrevoEmail("smooth-task", {
      to_email: CONTACT.email,
      booking_code: d.code,
      client_name: d.fullname,
      service: d.svcName,
      amount: d.total,
      location: d.location,
      datetime: d.datetime,
      final: true,
    });
  }, [d]);

  if (!d) return null;

  const waMessage = encodeURIComponent(
    `🧾 INIDETO WASH receipt\nCode: ${d.code}\nName: ${d.fullname}\nService: ${d.svcName}\nCar: ${d.carTypeName}\nLocation: ${d.location}\nWhen: ${d.datetime}\nPaid: ${fmt(d.total)}`
  );

  async function copyReceipt() {
    try {
      await navigator.clipboard.writeText(decodeURIComponent(waMessage));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* ignore */
    }
  }

  async function submitReport() {
    if (!d || !reportType) return;
    const ok = await submitDispute({
      booking_code: d.code,
      client_name: d.fullname,
      washer_name: d.washerName || "",
      description: reportDesc,
      dispute_type: reportType,
    });
    setReportState(ok ? "done" : "error");
  }

  const details: [string, string][] = [
    ["Customer", d.fullname],
    ["WhatsApp", d.phone],
    ["Service", d.svcName],
    ["Car type", d.carTypeName],
    ["Location", d.location],
    ["Appointment", d.datetime],
    ["Transport", fmt(d.zone.amount)],
  ];

  return (
    <section className="mx-auto max-w-md px-6 py-8" aria-label="Booking receipt">
      <div className="text-center">
        <div className="text-[40px]" aria-hidden>⏳</div>
        <h1 className="type-h1 mt-2">Payment submitted!</h1>
        <p className="type-body-sm mt-1 text-soft">We&apos;re verifying your OPay transfer — your booking is locked in.</p>
      </div>

      <div className="mt-6 rounded-2xl border border-black/8 bg-white p-5">
        <div className="flex items-center justify-between border-b border-black/8 pb-3">
          <div>
            <div className="font-display text-[14px] font-bold text-ink">INIDETO WASH</div>
            <div className="type-caption">Abuja&apos;s Car Wash Platform</div>
          </div>
          <div className="type-caption">{new Date().toLocaleDateString("en-NG")}</div>
        </div>

        <div className="my-4 rounded-xl bg-accent/8 p-4 text-center">
          <div className="type-overline">🔐 Your unique booking code</div>
          <div className="type-numeric mt-1.5 text-[26px] tracking-[0.12em] text-accent">{d.code}</div>
          <p className="type-caption mt-1.5">Show this code to your washer when they arrive.</p>
        </div>

        {details.map(([k, v]) => (
          <div key={k} className="flex justify-between border-b border-black/6 py-2 text-[14px] last:border-b-0">
            <span className="text-soft">{k}</span>
            <span className="text-right font-medium text-ink">{v}</span>
          </div>
        ))}
        <div className="mt-2 flex items-center justify-between border-t-[1.5px] border-black/10 pt-3">
          <span className="font-display text-[15px] font-bold text-ink">Total paid</span>
          <span className="flex items-center gap-2">
            <span className="rounded-full bg-[var(--color-ok)]/12 px-2 py-0.5 text-[11px] font-bold text-[var(--color-ok)]">PAID ✓</span>
            <span className="type-numeric text-[18px] text-accent">{fmt(d.total)}</span>
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        <button onClick={() => { sessionStorage.setItem("iw_track", JSON.stringify({ code: d.code, location: d.location })); setScreen("tracking"); }}
          className="w-full rounded-xl bg-accent px-5 py-3.5 font-display text-[15px] font-bold text-white">
          🗺️ Track my washer
        </button>
        <button onClick={() => setScreen("rating")} className="w-full rounded-xl border border-accent/20 bg-white px-5 py-3.5 font-display text-[15px] font-bold text-accent">
          ⭐ Rate my wash
        </button>
        <a href={`https://wa.me/${CONTACT.whatsappPrimary}?text=${waMessage}`} target="_blank" rel="noopener noreferrer"
          className="block w-full rounded-xl bg-[#25D366] px-5 py-3.5 text-center font-display text-[15px] font-bold text-white">
          💬 Send receipt to WhatsApp
        </a>
        <button onClick={copyReceipt} className="w-full rounded-xl border border-black/10 bg-white px-5 py-3.5 font-display text-[14px] font-bold text-soft">
          {copied ? "✓ Copied!" : "📋 Copy receipt details"}
        </button>
      </div>

      {/* Dispute report */}
      <div className="mt-6 rounded-2xl border border-[var(--color-danger)]/20 bg-[var(--color-danger)]/[0.04] p-4">
        <div className="font-display text-[14px] font-bold text-ink">⚠️ Report an issue</div>
        <p className="type-caption mt-1">Had a serious problem with your washer?</p>
        {!reportOpen ? (
          <button onClick={() => setReportOpen(true)} className="mt-3 rounded-lg bg-[var(--color-danger)] px-4 py-2 text-[13px] font-bold text-white">🚨 Flag this job</button>
        ) : reportState === "done" ? (
          <p className="mt-3 rounded-lg bg-[var(--color-ok)]/10 px-3 py-2.5 text-[13px] text-[var(--color-ok)]">✓ Report submitted. Your washer&apos;s payout is frozen pending review.</p>
        ) : (
          <div className="mt-3 space-y-2.5">
            <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="w-full rounded-lg border-[1.5px] border-black/12 bg-white px-3 py-2.5 text-[14px]">
              <option value="">Select report type…</option>
              {reportTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <textarea value={reportDesc} onChange={(e) => setReportDesc(e.target.value)} placeholder="Describe what happened (optional)…"
              className="h-20 w-full resize-none rounded-lg border-[1.5px] border-black/12 bg-white px-3 py-2.5 text-[14px]" />
            {reportState === "error" && <p role="alert" className="type-caption text-[var(--color-danger)]">Couldn&apos;t submit — try WhatsApp instead.</p>}
            <button onClick={submitReport} disabled={!reportType} className="w-full rounded-lg bg-[var(--color-danger)] px-4 py-2.5 text-[14px] font-bold text-white disabled:opacity-50">Submit report →</button>
          </div>
        )}
      </div>

      <button onClick={() => setScreen("form")} className="mt-6 w-full text-center text-[13px] text-soft hover:underline">← Book another wash</button>
    </section>
  );
}
