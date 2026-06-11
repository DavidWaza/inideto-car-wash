/** ₦ + locale-grouped number, e.g. fmt(12500) -> "₦12,500". */
export function fmt(n: number): string {
  return "₦" + Math.round(n).toLocaleString("en-NG");
}

/** Calendar key in the original's exact `YYYY-M-D` shape (no zero-padding). */
export function formatDateKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Human date, e.g. "Monday, 15 June". */
export function formatDateDisplay(d: Date): string {
  return d.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" });
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Booking code: IW + 6 random unambiguous chars. */
export function generateReceiptCode(): string {
  let code = "IW";
  for (let i = 0; i < 6; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
}

/** Build a today-relative Date at midnight, `offset` days ahead. */
export function dayFromToday(offset: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return formatDateKey(a) === formatDateKey(b);
}
