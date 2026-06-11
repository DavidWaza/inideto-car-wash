"use client";

import { CONTACT } from "@/lib/constants";
import { useModals } from "@/context/ModalContext";
import { Modal } from "@/components/ui/Modal";

const faqs: [string, string][] = [
  ["📧 I haven't received my booking confirmation email", "Check your spam or junk folder first. Make sure the email you entered was correct. Still nothing after 10 minutes? Message us on WhatsApp or call and we'll resend your booking code."],
  ["🔑 I've lost my booking code", "Your code (starting with IW) was emailed right after you booked — search your inbox for 'INIDETO WASH'. If you can't find it, contact us with your name and appointment details."],
  ["🗺️ How do I track my washer?", "Once your washer is on the way, a live tracking link appears on your booking screen. You can also enter your booking code under 'Find my booking' and tap Track."],
  ["❌ How do I cancel my booking?", "Contact us via WhatsApp or phone. 2+ hours before: 90% refund. Less than 2 hours: transport fee forfeited, wash fee refunded minus 10%."],
  ["💸 When will I be refunded?", "Refunds are processed within 3–5 business days back to your original payment method. Contact us with your booking code if it takes longer."],
  ["🧼 My wash hasn't started / the washer is late", "Washers arrive within your booked window. If yours is 30+ minutes late with no communication, you're entitled to a 100% refund — message us on WhatsApp."],
  ["⭐ I'm unhappy with the quality of the wash", "You have a 1-hour dispute window after the wash is marked complete. Take photos and message us with your booking code within that window."],
  ["🚗 Can I add more vehicles to my booking?", "You can book up to 3 vehicles during booking. To change after booking, cancel and rebook, or contact us for special arrangements."],
  ["📞 How do I reach the admin?", `WhatsApp (fastest): ${CONTACT.phone1Display}. Calls: ${CONTACT.phone1Display} or ${CONTACT.phone2Display}. Email: ${CONTACT.email}. Available 7am–7pm daily.`],
];

export function HelpModal() {
  const { helpOpen, closeHelp } = useModals();
  return (
    <Modal open={helpOpen} onClose={closeHelp} title="Help & FAQ" maxWidth={480}>
      <p className="type-body-sm mb-4 text-soft">Common questions from our customers</p>
      <div className="space-y-3">
        {faqs.map(([q, a]) => (
          <details key={q} className="rounded-xl border border-black/8 bg-white p-4">
            <summary className="cursor-pointer font-display text-[14px] font-bold text-ink">{q}</summary>
            <p className="type-body-sm mt-2 text-soft">{a}</p>
          </details>
        ))}
      </div>
      <a
        href={`https://wa.me/${CONTACT.whatsappPrimary}`}
        target="_blank" rel="noopener noreferrer"
        className="mt-5 block rounded-xl bg-[#25D366] px-5 py-3.5 text-center font-display text-[15px] font-bold text-white"
      >
        💬 WhatsApp us
      </a>
    </Modal>
  );
}
