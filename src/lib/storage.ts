import type { BookingData, Screen } from "./types";

/** SSR-safe localStorage access. */
function ls(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// ── Last receipt ────────────────────────────────────────────
const RECEIPT_KEY = "inideto_last_receipt";
export interface StoredReceipt {
  code: string;
  d: Partial<BookingData>;
  date?: string;
}
export function saveLastReceipt(r: StoredReceipt) {
  ls()?.setItem(RECEIPT_KEY, JSON.stringify(r));
}
export function getLastReceipt(): StoredReceipt | null {
  try {
    const raw = ls()?.getItem(RECEIPT_KEY);
    return raw ? (JSON.parse(raw) as StoredReceipt) : null;
  } catch {
    return null;
  }
}

// ── Returning-customer phone ────────────────────────────────
const PHONE_KEY = "iw_phone";
export function saveLocalPhone(phone: string) {
  if (phone) ls()?.setItem(PHONE_KEY, phone);
}
export function getLocalPhone(): string {
  return ls()?.getItem(PHONE_KEY) || "";
}

// ── Active session (resume payment/tracking/etc.) ───────────
const SESSION_KEY = "iw_active_session";
export interface ActiveSession {
  screen: Screen;
  code?: string;
  location?: string;
  d?: BookingData;
}
export function saveSession(s: ActiveSession) {
  ls()?.setItem(SESSION_KEY, JSON.stringify(s));
}
export function getSession(): ActiveSession | null {
  try {
    const raw = ls()?.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as ActiveSession) : null;
  } catch {
    return null;
  }
}
export function clearSession() {
  ls()?.removeItem(SESSION_KEY);
}

// ── Form draft autosave ─────────────────────────────────────
const DRAFT_KEY = "iw_form_draft";
export interface FormDraft {
  fname?: string;
  lname?: string;
  phone?: string;
  clientEmail?: string;
  location?: string;
  service?: string;
  vehicles?: string;
  notes?: string;
  water?: string | null;
  carType?: string | null;
  carAdj?: number;
  dayKey?: string | null;
  slotIdx?: number | null;
}
export function saveDraft(d: FormDraft) {
  const hasAny = Object.values(d).some((v) => v !== "" && v !== null && v !== undefined);
  if (!hasAny) return;
  ls()?.setItem(DRAFT_KEY, JSON.stringify(d));
}
export function getDraft(): FormDraft | null {
  try {
    const raw = ls()?.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as FormDraft) : null;
  } catch {
    return null;
  }
}
export function clearDraft() {
  ls()?.removeItem(DRAFT_KEY);
}

// ── Intro popup (per session) ───────────────────────────────
const INTRO_KEY = "inideto_intro_seen";
export function isIntroSeen(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
}
export function markIntroSeen() {
  try {
    window.sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    /* no-op */
  }
}
