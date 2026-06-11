import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Become a Washer Partner — Inideto Wash",
  description:
    "Join Inideto Wash as a vetted car-wash partner in Abuja. Keep 70% of every completed booking, no joining fee, jobs delivered to your phone.",
};

const points = [
  ["💰", "Keep 70% of every job", "On a ₦5,000 wash you take home ₦3,500. On a ₦9,000 wash, ₦6,300."],
  ["📲", "Jobs come to your phone", "Get WhatsApp alerts the moment a booking in your zone is paid and verified."],
  ["🔓", "No joining fee", "Apply in under 3 minutes. We verify and onboard you within 48 hours."],
  ["⭐", "Build your rating", "Great work earns higher ratings — and priority on new jobs."],
];

export default function PartnersPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <Link href="/" className="type-body-sm text-soft hover:underline">← Back to Inideto Wash</Link>
      <h1 className="type-display mt-6 text-accent">Become a washer partner.</h1>
      <p className="type-body-lg mt-4 max-w-lg text-soft">
        Inideto Wash connects you with paying customers across Abuja. Bring your skill — we bring the bookings.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {points.map(([icon, title, desc]) => (
          <div key={title} className="rounded-2xl border border-black/8 bg-white p-5">
            <div className="text-[24px]" aria-hidden>{icon}</div>
            <h2 className="type-h4 mt-2">{title}</h2>
            <p className="type-body-sm mt-1 text-soft">{desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-2xl bg-accent p-6 text-paper">
        <h2 className="type-h3">Ready to start earning?</h2>
        <p className="type-body-sm mt-2 opacity-85">Message us on WhatsApp and the team will guide you through onboarding.</p>
        <a
          href={`https://wa.me/${CONTACT.whatsappPrimary}?text=${encodeURIComponent("Hi Inideto Wash, I'd like to become a washer partner.")}`}
          target="_blank" rel="noopener noreferrer"
          className="mt-4 inline-block rounded-xl bg-gold px-6 py-3.5 font-display font-extrabold text-[#0a2416]"
        >
          💬 Apply on WhatsApp
        </a>
      </div>

      <p className="type-caption mt-8">
        Questions? Call {CONTACT.phone1Display} or email {CONTACT.email}.
      </p>
    </main>
  );
}
