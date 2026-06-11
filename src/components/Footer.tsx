"use client";

import { CONTACT } from "@/lib/constants";
import { useModals } from "@/context/ModalContext";

export function Footer() {
  const { openLegal, openHelp } = useModals();
  return (
    <footer className="bg-night px-6 py-12 text-center text-paper/70">
      <p className="type-h4 mb-3 text-paper">INIDETO WASH</p>
      <p className="type-body-sm mb-4">Abuja&apos;s Mobile Car Wash Marketplace</p>
      <p className="type-body-sm mb-4 flex flex-wrap items-center justify-center gap-x-2">
        <a href={`tel:${CONTACT.phone1Tel}`} className="hover:text-gold">{CONTACT.phone1Display}</a>
        <span aria-hidden>/</span>
        <a href={`tel:${CONTACT.phone2Tel}`} className="hover:text-gold">{CONTACT.phone2Display}</a>
        <span aria-hidden>·</span>
        <a href={`mailto:${CONTACT.email}`} className="hover:text-gold">{CONTACT.email}</a>
      </p>
      <nav className="mb-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px]" aria-label="Footer">
        <button onClick={() => openLegal("privacy")} className="hover:text-gold">Privacy Policy</button>
        <button onClick={() => openLegal("terms")} className="hover:text-gold">Terms &amp; Conditions</button>
        <button onClick={openHelp} className="hover:text-gold">Help &amp; FAQ</button>
        <a href="/partners" className="text-gold hover:underline">Become a Washer Partner →</a>
      </nav>
      <p className="type-caption text-paper/40">© 2026 Inideto Wash. All rights reserved. | Abuja, Nigeria</p>
      <p className="type-caption mt-1 text-paper/40">INIDETO WASH is a product of INIDETO WORKS, Abuja, Nigeria.</p>
    </footer>
  );
}
