import { db } from "./supabase";
import { ZONE_GROUPS, zones } from "./constants";
import type { BookingData, Washer, ZoneGroup } from "./types";

/* ── Settings ─────────────────────────────────────────────── */
export async function sbGetSetting<T = unknown>(key: string, fallback: T): Promise<T> {
  try {
    const { data } = await db.from("settings").select("value").eq("key", key).maybeSingle();
    if (data && data.value != null) return data.value as T;
  } catch {
    /* ignore */
  }
  return fallback;
}

export async function sbSetSetting(key: string, value: unknown): Promise<void> {
  try {
    await db.from("settings").upsert({ key, value });
  } catch {
    /* ignore */
  }
}

/* ── Bookings ─────────────────────────────────────────────── */
export interface BookingRow {
  id?: string;
  booking_code: string;
  datetime: string;
  slot_idx: number;
  zone: string;
  status?: string;
  total?: number;
  [k: string]: unknown;
}

export async function getBookingsForDay(dateKey: string): Promise<BookingRow[]> {
  try {
    const { data } = await db.from("bookings").select("*").eq("datetime", dateKey);
    return (data as BookingRow[]) || [];
  } catch {
    return [];
  }
}

export interface BookingCache {
  bookings: Record<string, BookingRow[]>;
  blocked: Record<string, number[]>;
}

/** Load all bookings + blocked slots into in-memory caches (calendar source). */
export async function loadBookingCache(): Promise<BookingCache> {
  const bookings: Record<string, BookingRow[]> = {};
  const blocked: Record<string, number[]> = {};
  try {
    const { data: bRows } = await db.from("bookings").select("*").limit(2000);
    for (const row of (bRows as BookingRow[]) || []) {
      const key = row.datetime;
      (bookings[key] ||= []).push(row);
    }
  } catch {
    /* ignore */
  }
  try {
    const { data: blkRows } = await db.from("blocked_slots").select("*");
    for (const row of (blkRows as { date_key: string; slot_idx: number }[]) || []) {
      (blocked[row.date_key] ||= []).push(row.slot_idx);
    }
  } catch {
    /* ignore */
  }
  return { bookings, blocked };
}

/** Insert a confirmed booking. Returns 'ok' | 'duplicate' | 'error'. */
export async function saveBooking(payload: BookingRow): Promise<"ok" | "duplicate" | "error"> {
  try {
    const { error } = await db.from("bookings").insert(payload);
    if (error) {
      if (error.code === "23505") return "duplicate";
      // fall back to upsert (matches the original resilience path)
      const { error: upErr } = await db.from("bookings").upsert(payload, { onConflict: "booking_code" });
      return upErr ? "error" : "ok";
    }
    return "ok";
  } catch {
    return "error";
  }
}

/** Live availability check for a date + zone group. */
export async function checkSlotAvailability(
  dateKey: string,
  slotIdx: number,
  group: ZoneGroup | null,
  dailyCapacity: number,
  slotCapacity: number
): Promise<{ ok: boolean; reason?: "day-full" | "slot-full" | "network" }> {
  try {
    const all = await getBookingsForDay(dateKey);
    const scoped = group ? all.filter((b) => zones[b.zone as string]?.group === group) : all;
    if (scoped.length >= dailyCapacity) return { ok: false, reason: "day-full" };
    const slotCount = scoped.filter((b) => b.slot_idx === slotIdx).length;
    if (slotCount >= slotCapacity) return { ok: false, reason: "slot-full" };
    return { ok: true };
  } catch {
    // Network failure → allow with warning (matches original).
    return { ok: true, reason: "network" };
  }
}

/* ── Customers ────────────────────────────────────────────── */
export interface CustomerRow {
  name?: string;
  whatsapp?: string;
  total_bookings?: number;
  total_spent?: number;
  zone?: string;
  last_booking_code?: string;
  last_location?: string;
  first_booking_date?: string;
  last_wash_date?: string;
}

export async function getCustomer(phone: string): Promise<CustomerRow | null> {
  try {
    const key = phone.replace(/\s/g, "");
    const { data } = await db.from("customers").select("*").eq("whatsapp", key).maybeSingle();
    return (data as CustomerRow) || null;
  } catch {
    return null;
  }
}

export async function upsertCustomer(row: CustomerRow): Promise<void> {
  try {
    await db.from("customers").upsert(row, { onConflict: "whatsapp" });
  } catch {
    /* ignore */
  }
}

export async function getTotalWashes(): Promise<number | null> {
  try {
    const { data } = await db.from("stats").select("value").eq("key", "total_washes").maybeSingle();
    return data ? Number((data as { value: number }).value) : null;
  } catch {
    return null;
  }
}

/* ── Washer jobs ──────────────────────────────────────────── */
export async function createPendingJob(d: BookingData): Promise<void> {
  try {
    await db.from("washer_jobs").insert({
      booking_code: d.code,
      client_name: d.fullname,
      client_phone: d.phone,
      service: d.svcName,
      car_type: d.carTypeName,
      location: d.location,
      zone: d.zone.group,
      scheduled_time: d.datetime,
      amount: d.total,
      notes: d.notes,
      status: "pending_payment",
      washer_ref: d.washerRef ?? null,
      washer_name: d.washerName ?? null,
    });
  } catch {
    /* ignore */
  }
}

export async function getBookingStatus(code: string): Promise<string | null> {
  try {
    const { data } = await db.from("bookings").select("status").eq("booking_code", code).maybeSingle();
    return data ? (data as { status: string }).status : null;
  } catch {
    return null;
  }
}

export interface JobRow {
  booking_code: string;
  status?: string;
  washer_name?: string;
  washer_ref?: string;
  washer_lat?: number | null;
  washer_lng?: number | null;
  eta_minutes?: number | null;
  scheduled_time?: string;
  location?: string;
  [k: string]: unknown;
}

export async function getJob(code: string): Promise<JobRow | null> {
  try {
    const { data } = await db.from("washer_jobs").select("*").eq("booking_code", code).maybeSingle();
    return (data as JobRow) || null;
  } catch {
    return null;
  }
}

/* ── Washer availability (carousel) ───────────────────────── */
export async function getWashersForZone(location: string): Promise<Washer[]> {
  const group = zones[location]?.group;
  if (!group) return [];
  const groupAreas = ZONE_GROUPS.find((g) => g.group === group)?.areas ?? [location];
  try {
    const { data } = await db
      .from("washer_applications")
      .select("fullname, zone, ref_code, rating_avg, status, phone, photo_url")
      .eq("status", "approved")
      .in("zone", groupAreas);
    const washers = ((data as Washer[]) || []).slice();

    // Determine busy state from active jobs.
    const refs = washers.map((w) => w.ref_code);
    if (refs.length) {
      try {
        const { data: jobs } = await db
          .from("washer_jobs")
          .select("washer_ref, status, scheduled_time")
          .in("washer_ref", refs)
          .in("status", ["active", "open"]);
        const byRef: Record<string, { count: number; next: Date | null }> = {};
        for (const j of (jobs as JobRow[]) || []) {
          const ref = j.washer_ref as string;
          byRef[ref] ||= { count: 0, next: null };
          byRef[ref].count++;
          if (j.scheduled_time) {
            const t = new Date(j.scheduled_time);
            t.setHours(t.getHours() + 2); // freed 2h after scheduled
            if (!byRef[ref].next || t > byRef[ref].next!) byRef[ref].next = t;
          }
        }
        for (const w of washers) {
          const info = byRef[w.ref_code];
          w.isBusy = Boolean(info && info.count > 0);
          w.activeCount = info?.count ?? 0;
          w.nextAvailable = info?.next ?? null;
        }
      } catch {
        /* ignore */
      }
    }

    // Available first, then by rating desc.
    washers.sort((a, b) => {
      if (Boolean(a.isBusy) !== Boolean(b.isBusy)) return a.isBusy ? 1 : -1;
      return (b.rating_avg || 0) - (a.rating_avg || 0);
    });
    return washers;
  } catch {
    return [];
  }
}

/* ── Lookup + history ─────────────────────────────────────── */
export async function lookupBooking(code: string): Promise<{ job: JobRow | null; booking: BookingRow | null }> {
  let job: JobRow | null = null;
  let booking: BookingRow | null = null;
  try {
    const { data } = await db.from("washer_jobs").select("*").eq("booking_code", code).maybeSingle();
    job = (data as JobRow) || null;
  } catch {
    /* ignore */
  }
  try {
    const { data } = await db.from("bookings").select("*").eq("booking_code", code).maybeSingle();
    booking = (data as BookingRow) || null;
  } catch {
    /* ignore */
  }
  return { job, booking };
}

export async function getReceiptHistory(phone: string): Promise<BookingRow[]> {
  try {
    const norm = phone.replace(/\s/g, "");
    const last10 = norm.slice(-10);
    const { data } = await db
      .from("bookings")
      .select("*")
      .or(`whatsapp.eq.${norm},whatsapp.eq.0${last10}`)
      .order("created_at", { ascending: false })
      .limit(30);
    return (data as BookingRow[]) || [];
  } catch {
    return [];
  }
}

export async function getReturningCustomer(phone: string): Promise<{ customer: CustomerRow; jobStatus: string | null } | null> {
  const customer = await getCustomer(phone);
  if (!customer || !customer.last_booking_code) return null;
  const job = await getJob(customer.last_booking_code);
  return { customer, jobStatus: job?.status ?? null };
}

/* ── Ratings + disputes ───────────────────────────────────── */
export async function submitRating(payload: {
  booking_code: string;
  stars: number;
  tags: string;
  note: string;
  washer_ref?: string | null;
}): Promise<boolean> {
  try {
    const { error } = await db.from("ratings").insert({ ...payload, created_at: new Date().toISOString() });
    if (error) return false;
    if (payload.washer_ref) {
      const { data } = await db.from("ratings").select("stars").eq("washer_ref", payload.washer_ref);
      const arr = (data as { stars: number }[]) || [];
      if (arr.length) {
        const avg = arr.reduce((s, r) => s + r.stars, 0) / arr.length;
        await db.from("washer_applications").update({ rating_avg: Number(avg.toFixed(2)) }).eq("ref_code", payload.washer_ref);
      }
    }
    return true;
  } catch {
    return false;
  }
}

export async function submitDispute(payload: {
  booking_code: string;
  client_name: string;
  washer_name: string;
  description: string;
  dispute_type: string;
}): Promise<boolean> {
  try {
    await db.from("disputes").insert({
      ...payload,
      status: "open",
      payout_frozen: true,
      created_at: new Date().toISOString(),
    });
    await db
      .from("washer_jobs")
      .update({ payout_frozen: true, dispute_flag: true })
      .eq("booking_code", payload.booking_code);
    return true;
  } catch {
    return false;
  }
}

/* ── Tracking location ────────────────────────────────────── */
export async function updateCustomerLocation(code: string, lat: number, lng: number): Promise<void> {
  try {
    await db
      .from("bookings")
      .update({ customer_lat: lat, customer_lng: lng, location_shared_at: new Date().toISOString() })
      .eq("booking_code", code);
  } catch {
    /* ignore */
  }
}
