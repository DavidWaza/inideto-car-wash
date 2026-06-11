"use client";

import { CONTACT } from "@/lib/constants";
import { useModals } from "@/context/ModalContext";
import { Modal } from "@/components/ui/Modal";

const privacy: [string, string][] = [
  ["1. Information We Collect", "Name, phone, email, location, vehicle type, booking code, service details, payment confirmation, live location coordinates during tracking, photo proof of completion, and ratings you submit."],
  ["2. Cookies & Analytics", "We use Google Analytics and PostHog to understand usage. You can opt out via your browser settings."],
  ["3. Lawful Basis", "Processing is based on contractual necessity and legitimate interest under the Nigeria Data Protection Act (NDPA)."],
  ["4. How We Use Your Data", "To process bookings, assign washers, enable navigation and tracking, send updates, confirm payment, keep your history, and improve the service."],
  ["5. Third-Party Providers", "Supabase (database), Brevo (email), Netlify (hosting), Google Analytics, PostHog, and OpenStreetMap via Leaflet (maps)."],
  ["6. Data Sharing", "We do not sell your data. It is shared only with your assigned washer to deliver the service."],
  ["7. Data Retention", "Booking history and dispute records are kept for a minimum of 12 months."],
  ["8. Breach Notification", "We notify affected users and the NDPC within 72 hours of a qualifying breach."],
  ["9. Your Rights", "Access, correction, deletion, objection, and portability of your data."],
  ["10. Complaints", "You may complain to the NDPC at ndpc.gov.ng."],
];

const terms: { title: string; body: React.ReactNode; highlight?: boolean }[] = [
  { title: "1. What This Platform Does", body: "INIDETO WASH is an intermediary connecting car owners with independent washers. We are not the washers' employer." },
  { title: "2. Booking & Payment", body: "Payment is 100% upfront via OPay. Your booking code is proof of payment. A 10% platform fee applies. Prices include zone transport and any surcharges." },
  { title: "3. Your Responsibilities", body: "Provide access and permission, stay reachable, guarantee on-site water, ensure a safe environment, and remove valuables from the vehicle." },
  {
    title: "4. Cancellation & Refund Policy",
    highlight: true,
    body: (
      <ul className="space-y-2">
        <li>🟢 <strong>2+ hours before:</strong> 90% refund.</li>
        <li>🟡 <strong>Less than 2 hours:</strong> transport fee paid to washer, wash fee refunded minus 10%.</li>
        <li>🔴 <strong>Client no-show:</strong> no refund.</li>
        <li>🔵 <strong>Washer no-show (30+ min):</strong> 100% refund.</li>
        <li>⚫ <strong>Rescheduling:</strong> cancel and rebook (refund terms apply).</li>
      </ul>
    ),
  },
  { title: "5. Monthly Plan Terms", body: "₦25,000/month covers 4 washes for 1 car. Unused washes are forfeited. Standard cancellation applies. Extra cars are charged per wash." },
  { title: "6. 1-Hour Approval Window & Disputes", body: `Raise any issue within 1 hour of completion with photos via WhatsApp (${CONTACT.phone2Display}). The admin's decision is final.` },
  { title: "7. Off-Platform Transactions", body: "Paying a washer directly is prohibited and results in permanent removal from the platform." },
  { title: "8. Damage & Liability", body: "Report damage within 1 hour with photos. Payout is frozen during review. Platform protection is capped at ₦50,000 per incident." },
  { title: "9. Force Majeure", body: "We are not liable for delays from fuel scarcity, flooding, road closures, security incidents, power, or banking/OPay failures." },
  { title: "10. Platform Changes", body: "We may modify terms, pricing, areas, and policies at any time, with the updated date shown." },
  { title: "11. Governing Law", body: "These terms are governed by the laws of Nigeria, with Abuja court jurisdiction. We attempt resolution within 14 days before any court action." },
];

export function LegalModal() {
  const { legal, closeLegal } = useModals();
  const isTerms = legal === "terms";
  return (
    <Modal open={legal !== null} onClose={closeLegal} title={isTerms ? "Terms & Conditions" : "Privacy Policy"}>
      <p className="type-caption mb-4">Last updated: June 2026</p>
      {isTerms ? (
        <div className="space-y-3">
          {terms.map((t) => (
            <details key={t.title} open={t.highlight} className={`rounded-xl border p-4 ${t.highlight ? "border-gold/40 bg-gold/8" : "border-black/8 bg-white"}`}>
              <summary className="cursor-pointer font-display text-[14px] font-bold text-ink">{t.title}</summary>
              <div className="type-body-sm mt-2 text-soft [&_strong]:text-ink">{t.body}</div>
            </details>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {privacy.map(([title, body]) => (
            <details key={title} className="rounded-xl border border-black/8 bg-white p-4">
              <summary className="cursor-pointer font-display text-[14px] font-bold text-ink">{title}</summary>
              <p className="type-body-sm mt-2 text-soft">{body}</p>
            </details>
          ))}
        </div>
      )}
    </Modal>
  );
}
