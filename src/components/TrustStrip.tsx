const badges = [
  { icon: "🔒", title: "Escrow Protected", desc: "Payment held until job done" },
  { icon: "⭐", title: "Rated Washers", desc: "Quality-scored partners only" },
  { icon: "📸", title: "Photo Proof", desc: "Completion verified by photo" },
  { icon: "🛡️", title: "1-Hr Guarantee", desc: "Dispute window on every job" },
  { icon: "🚫", title: "No Off-Platform Deals", desc: "All bookings protected by terms" },
];

export function TrustStrip() {
  return (
    <ul className="no-scrollbar mx-6 mb-2 flex gap-2.5 overflow-x-auto pb-1" aria-label="Trust and safety guarantees">
      {badges.map((b) => (
        <li key={b.title} className="flex min-w-[150px] flex-shrink-0 items-start gap-2 rounded-xl border border-black/8 bg-white px-3 py-2.5">
          <span className="text-[18px]" aria-hidden>{b.icon}</span>
          <span>
            <span className="block font-display text-[12px] font-bold text-ink">{b.title}</span>
            <span className="type-caption">{b.desc}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
