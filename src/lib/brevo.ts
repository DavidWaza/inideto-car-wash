/**
 * Brevo transactional email helper — calls a Supabase Edge Function.
 * Ported from the original `sendBrevoEmail`. Never throws: email failures
 * must not block the booking flow.
 */
export async function sendBrevoEmail(
  functionName: string,
  payload: Record<string, unknown>
): Promise<unknown | undefined> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) return;
  try {
    const res = await fetch(`${base}/${functionName}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      let errBody = "";
      try {
        errBody = await res.text();
      } catch {
        /* ignore */
      }
      throw new Error(`[${res.status}] ${functionName} — ${errBody}`);
    }
    return await res.json();
  } catch (e) {
    console.error("INIDETO Email Error (" + functionName + "):", (e as Error).message || e);
  }
}
