import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Single browser Supabase client. Mirrors the original global `db`.
 * If env vars are missing we still construct a client against placeholder
 * values so the UI renders; calls will simply fail gracefully (every DB
 * helper is wrapped in try/catch and degrades to a safe default).
 */
export const db: SupabaseClient = createClient(
  url || "https://placeholder.supabase.co",
  key || "public-anon-placeholder"
);

export const hasSupabase = Boolean(url && key);
