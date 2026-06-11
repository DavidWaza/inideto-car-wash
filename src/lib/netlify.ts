import { fmt } from "./format";

/**
 * Server-side rate limiting via Netlify function. Fails OPEN — if the
 * network call fails we allow the action (matches the original behaviour).
 */
export async function checkRateLimit(action: string): Promise<{ allowed: boolean; message?: string }> {
  try {
    const res = await fetch("/.netlify/functions/rate-limit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    return await res.json();
  } catch {
    return { allowed: true };
  }
}

/** Send a WhatsApp notification to a washer via Netlify function. */
export async function sendWasherWhatsApp(phone: string, message: string): Promise<boolean> {
  try {
    const res = await fetch("/.netlify/functions/send-whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: phone, message }),
    });
    const data = await res.json();
    return Boolean(data.ok);
  } catch {
    return false;
  }
}

export function buildJobAlertMessage(args: {
  washerName: string;
  clientName: string;
  location: string;
  service: string;
  scheduledTime: string;
  amount: number;
  cut: number;
  bookingCode: string;
  dashboardUrl: string;
}): string {
  return (
    `🚗 *New INIDETO Job* — ${args.washerName}\n\n` +
    `Client: ${args.clientName}\n` +
    `Location: ${args.location}\n` +
    `Service: ${args.service}\n` +
    `Time: ${args.scheduledTime}\n` +
    `Amount: ${fmt(args.amount)}\n` +
    `Your cut (70%): ${fmt(args.cut)}\n` +
    `Code: ${args.bookingCode}\n\n` +
    `Open your dashboard: ${args.dashboardUrl}`
  );
}
