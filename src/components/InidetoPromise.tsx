const checks = [
  "Dispute raised within 1 hour — we investigate immediately",
  "No questions asked, no hassle",
  "Every washer is held to the INIDETO standard",
];

export function InidetoPromise() {
  return (
    <section
      aria-label="Inideto Promise — 1-Hour Resolution Guarantee"
      className="mx-auto max-w-xl px-6 py-14 text-center"
    >
      <div className="type-overline mb-4 flex items-center justify-center gap-3 text-gold">
        <span className="h-px w-8 bg-gold/40" aria-hidden /> Our Guarantee <span className="h-px w-8 bg-gold/40" aria-hidden />
      </div>
      <svg className="mx-auto mb-5" width="36" height="40" viewBox="0 0 36 40" fill="none" aria-hidden>
        <path d="M18 2 4 8v10c0 9 6 16 14 20 8-4 14-11 14-20V8L18 2Z" stroke="var(--color-gold)" strokeWidth="1.5" />
        <path d="m12 19 4 4 8-8" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h2 className="type-h1 mb-4">The Inideto <span className="text-accent">Promise</span></h2>
      <div className="mx-auto mb-5 h-px w-16 bg-black/10" />
      <p className="type-body-lg mx-auto mb-6 max-w-md text-soft">
        Every washer on our platform is held to the INIDETO standard. If something isn&apos;t right, we make it right — fast.
      </p>
      <ul className="mx-auto mb-7 max-w-sm space-y-2.5 text-left">
        {checks.map((c) => (
          <li key={c} className="flex items-start gap-2.5 text-[14px] text-ink">
            <svg width="14" height="14" viewBox="0 0 11 9" className="mt-1 flex-shrink-0" aria-hidden>
              <path d="m1 4 3 3 6-6" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {c}
          </li>
        ))}
      </ul>
      <span className="inline-block rounded-full bg-accent/10 px-4 py-2 font-display text-[13px] font-bold text-accent">
        🟢 1-Hour Resolution Guarantee
      </span>
    </section>
  );
}
