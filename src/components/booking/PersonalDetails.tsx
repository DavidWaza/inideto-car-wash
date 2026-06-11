"use client";

import { ZONE_GROUPS, zones } from "@/lib/constants";
import { fmt } from "@/lib/format";
import { useBooking } from "@/context/BookingContext";
import { Field, Select, TextInput } from "@/components/ui/Field";

export function PersonalDetails() {
  const { form, setForm, errors, checkReturningCustomer, price } = useBooking();
  const zone = form.location ? zones[form.location] : null;

  return (
    <div className="mb-7">
      <h3 className="type-overline mb-4">Your details</h3>
      <div className="grid gap-3.5">
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" error={errors.fname}>
            {({ id, describedBy, invalid }) => (
              <TextInput id={id} aria-describedby={describedBy} aria-invalid={invalid}
                value={form.fname} placeholder="e.g. Chidi" autoComplete="given-name"
                onChange={(e) => setForm({ fname: e.target.value })} />
            )}
          </Field>
          <Field label="Last name">
            {({ id }) => (
              <TextInput id={id} value={form.lname} placeholder="e.g. Okafor" autoComplete="family-name"
                onChange={(e) => setForm({ lname: e.target.value })} />
            )}
          </Field>
        </div>

        <Field label="WhatsApp number" error={errors.phone} hint="We send your booking code and updates here.">
          {({ id, describedBy, invalid }) => (
            <TextInput id={id} type="tel" inputMode="tel" aria-describedby={describedBy} aria-invalid={invalid}
              value={form.phone} placeholder="0801 234 5678" autoComplete="tel"
              onChange={(e) => setForm({ phone: e.target.value })}
              onBlur={() => checkReturningCustomer()} />
          )}
        </Field>

        <Field label="Email address" required error={errors.clientEmail} hint="Your booking confirmation is emailed here.">
          {({ id, describedBy, invalid }) => (
            <TextInput id={id} type="email" aria-describedby={describedBy} aria-invalid={invalid}
              value={form.clientEmail} placeholder="yourname@gmail.com" autoComplete="email" required
              onChange={(e) => setForm({ clientEmail: e.target.value })} />
          )}
        </Field>

        <Field label="Location / Zone" error={errors.location}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} aria-describedby={describedBy} aria-invalid={invalid}
              value={form.location} onChange={(e) => setForm({ location: e.target.value })}>
              <option value="">Select your area…</option>
              {ZONE_GROUPS.map((g) => (
                <optgroup key={g.group} label={`${g.label} · ${fmt(g.amount)} transport`}>
                  {g.areas.map((a) => <option key={a} value={a}>{a}</option>)}
                </optgroup>
              ))}
            </Select>
          )}
        </Field>
        {zone && (
          <p className="-mt-1.5 rounded-lg bg-accent/8 px-3.5 py-2.5 text-[13px] leading-[1.5] text-accent">
            {zone.label} — transport fee {fmt(zone.amount)} added to your total.
          </p>
        )}

        <Field label="Service" error={errors.service}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} aria-describedby={describedBy} aria-invalid={invalid}
              value={form.service} onChange={(e) => setForm({ service: e.target.value as typeof form.service })}>
              <option value="">Select a service…</option>
              <option value="5000">Exterior wash — ₦5,000</option>
              <option value="9000">Exterior + Interior — ₦9,000</option>
              <option value="monthly">⭐ Monthly plan — ₦25,000 · 4 washes per month</option>
            </Select>
          )}
        </Field>

        <Field label="Number of vehicles">
          {({ id }) => (
            <Select id={id} value={String(form.vehicles)} onChange={(e) => setForm({ vehicles: Number(e.target.value) })}>
              <option value="1">1 vehicle</option>
              <option value="2">2 vehicles — 15% off 2nd (or +₦5,000 on monthly)</option>
              <option value="3">3 vehicles — 25% off extras (or +₦10,000 on monthly)</option>
            </Select>
          )}
        </Field>

        {price.isMonthly && (
          <div className="rounded-xl border border-gold/30 bg-gold/8 p-4 text-[13px] leading-[1.6] text-soft">
            <div className="mb-1 font-display text-[13px] font-bold text-ink">⭐ Monthly Plan — {fmt(25000)}/month · 1 car</div>
            Wash 1 &amp; 2: full exterior + tyre shine · Wash 3: + dashboard &amp; seat wipe · Wash 4: + light interior vacuum. Extra cars charged separately.
          </div>
        )}
      </div>
    </div>
  );
}
