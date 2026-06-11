"use client";

import { useBooking } from "@/context/BookingContext";
import { useModals } from "@/context/ModalContext";
import { PolicyBanner } from "@/components/PolicyBanner";
import { TrustStrip } from "@/components/TrustStrip";
import { WaterQuestion } from "./WaterQuestion";
import { CarTypeSelection } from "./CarTypeSelection";
import { PersonalDetails } from "./PersonalDetails";
import { Calendar } from "./Calendar";
import { LivePriceBox } from "./LivePriceBox";
import { WasherCheckPanel } from "./WasherCheckPanel";
import { TextArea } from "@/components/ui/Field";

export function BookingForm() {
  const { form, setForm, errors, submitForm } = useBooking();
  const { openLegal } = useModals();

  return (
    <section id="formMain" aria-label="Book a car wash">
      <PolicyBanner />
      <TrustStrip />

      <form
        className="px-6 pb-12 pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!submitForm()) {
            // focus the first error for accessibility
            const first = document.querySelector('[aria-invalid="true"], [role="alert"]');
            (first as HTMLElement)?.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }}
        noValidate
      >
        <WaterQuestion />
        <CarTypeSelection />
        <PersonalDetails />
        <Calendar />

        <div className="mb-7">
          <label htmlFor="notes" className="type-overline mb-1.5 block">Additional notes (optional)</label>
          <TextArea
            id="notes"
            value={form.notes}
            onChange={(e) => setForm({ notes: e.target.value })}
            placeholder="Car details, gate instructions, special requests…"
          />
        </div>

        <LivePriceBox />
        <WasherCheckPanel />

        {/* Terms */}
        <div className="mb-5 mt-4">
          <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-[1.55] text-soft">
            <input
              type="checkbox"
              checked={form.agreeTerms}
              onChange={(e) => setForm({ agreeTerms: e.target.checked })}
              aria-invalid={Boolean(errors.agreeTerms)}
              className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>
              I agree to the{" "}
              <button type="button" onClick={() => openLegal("terms")} className="font-semibold text-accent underline">Terms &amp; Conditions</button>{" "}
              and{" "}
              <button type="button" onClick={() => openLegal("privacy")} className="font-semibold text-accent underline">Privacy Policy</button>.
            </span>
          </label>
          {errors.agreeTerms && <p role="alert" className="type-caption mt-1.5 text-[var(--color-danger)]">{errors.agreeTerms}</p>}
          {errors.slotVerify && <p role="alert" className="type-caption mt-1.5 text-[var(--color-danger)]">{errors.slotVerify}</p>}
        </div>

        <button
          type="submit"
          className="w-full rounded-2xl bg-accent px-6 py-4 font-display text-[16px] font-extrabold tracking-[0.02em] text-white transition-colors hover:bg-accent-light"
        >
          Book my wash →
        </button>
        <p className="type-caption mt-3 text-center">
          You&apos;ll receive a WhatsApp confirmation once a washer accepts your job. Payment is held securely until the wash is done.
        </p>
      </form>
    </section>
  );
}
