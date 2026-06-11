"use client";

import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from "react";
import {
  CONTACT, DEFAULT_DAILY_CAPACITY, SLOT_CAPACITY, carTypeNames, serviceNames, zones,
} from "@/lib/constants";
import { computePrice, type PriceBreakdown } from "@/lib/pricing";
import {
  formatDateDisplay, formatDateKey, generateReceiptCode,
} from "@/lib/format";
import {
  type BookingCache, type BookingRow, checkSlotAvailability, getCustomer,
  loadBookingCache, sbGetSetting,
} from "@/lib/db";
import {
  clearDraft, getDraft, getSession, saveDraft, saveLocalPhone, saveSession,
} from "@/lib/storage";
import { track } from "@/lib/analytics";
import type {
  BookingData, CarType, SelectedSlot, ServiceValue, Washer, ZoneGroup,
} from "@/lib/types";

export interface FormState {
  fname: string;
  lname: string;
  phone: string;
  clientEmail: string;
  location: string;
  service: ServiceValue | "";
  vehicles: number;
  notes: string;
  agreeTerms: boolean;
}

export interface ReturningInfo {
  name: string;
  visitCount: number;
  memberSince: string;
  status: string;
}

export type SlotStatus =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "available"; warning?: boolean }
  | { kind: "unavailable"; title: string; message: string };

interface BookingContextValue {
  // screen routing
  screen: import("@/lib/types").Screen;
  setScreen: (s: import("@/lib/types").Screen) => void;

  // selections
  water: import("@/lib/types").WaterChoice;
  selectWater: (c: "yes" | "no") => void;
  carType: CarType | null;
  carAdj: number;
  selectCarType: (t: CarType, adj: number) => void;

  // form
  form: FormState;
  setForm: (patch: Partial<FormState>) => void;
  errors: Record<string, string>;
  setError: (k: string, v: string) => void;

  // calendar
  day: Date | null;
  slot: SelectedSlot | null;
  selectDay: (d: Date) => void;
  selectSlot: (s: SelectedSlot) => void;
  cache: BookingCache;
  dailyCapacity: number;
  cacheLoaded: boolean;
  reloadCache: () => Promise<void>;
  selectedZoneGroup: ZoneGroup | null;

  // slot verification
  slotVerified: boolean;
  slotStatus: SlotStatus;
  verifySlot: () => Promise<void>;

  // washer
  washers: Washer[];
  washerLoading: boolean;
  washerChecked: boolean;
  assignedWasher: Washer | null;
  loadWashers: () => Promise<void>;
  selectWasher: (w: Washer | null) => void;

  // pricing
  price: PriceBreakdown;

  // returning customer
  returning: ReturningInfo | null;
  checkReturningCustomer: () => Promise<void>;

  // submission
  bookingData: BookingData | null;
  setBookingData: (d: BookingData | null) => void;
  submitForm: () => boolean;

  introOpen: boolean;
  setIntroOpen: (v: boolean) => void;
}

const Ctx = createContext<BookingContextValue | null>(null);

export function useBooking(): BookingContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useBooking must be used within BookingProvider");
  return v;
}

const emptyForm: FormState = {
  fname: "", lname: "", phone: "", clientEmail: "", location: "",
  service: "", vehicles: 1, notes: "", agreeTerms: false,
};

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<import("@/lib/types").Screen>("form");
  const [water, setWater] = useState<import("@/lib/types").WaterChoice>(null);
  const [carType, setCarType] = useState<CarType | null>(null);
  const [carAdj, setCarAdj] = useState(0);
  const [form, setFormState] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [day, setDay] = useState<Date | null>(null);
  const [slot, setSlot] = useState<SelectedSlot | null>(null);
  const [slotVerified, setSlotVerified] = useState(false);
  const [slotStatus, setSlotStatus] = useState<SlotStatus>({ kind: "idle" });
  const [cache, setCache] = useState<BookingCache>({ bookings: {}, blocked: {} });
  const [cacheLoaded, setCacheLoaded] = useState(false);
  const [dailyCapacity, setDailyCapacity] = useState(DEFAULT_DAILY_CAPACITY);
  const [washers, setWashers] = useState<Washer[]>([]);
  const [washerLoading, setWasherLoading] = useState(false);
  const [washerChecked, setWasherChecked] = useState(false);
  const [assignedWasher, setAssignedWasher] = useState<Washer | null>(null);
  const [returning, setReturning] = useState<ReturningInfo | null>(null);
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [introOpen, setIntroOpen] = useState(false);

  const selectedZoneGroup = useMemo<ZoneGroup | null>(
    () => (form.location ? zones[form.location]?.group ?? null : null),
    [form.location]
  );

  const price = useMemo(
    () => computePrice({ service: form.service, location: form.location, vehicles: form.vehicles, carType, carAdj }),
    [form.service, form.location, form.vehicles, carType, carAdj]
  );

  const setError = useCallback((k: string, v: string) => {
    setErrors((e) => ({ ...e, [k]: v }));
  }, []);

  const setForm = useCallback((patch: Partial<FormState>) => {
    setFormState((f) => ({ ...f, ...patch }));
    // Any change to location/day/slot scope invalidates the verified slot.
    if ("location" in patch) {
      setSlotVerified(false);
      setSlotStatus({ kind: "idle" });
      setWasherChecked(false);
    }
  }, []);

  // ── Water question (mirrors selectWater) ──────────────────
  const selectWater = useCallback((c: "yes" | "no") => {
    setWater(c);
    setError("water", "");
    if (c === "no") {
      // Clear the choice and bounce to WhatsApp for water-access help.
      window.open(
        `https://wa.me/${CONTACT.noWaterWhatsapp}?text=${encodeURIComponent(
          "Hi Inideto Wash, I don't have water access — can you help?"
        )}`,
        "_blank"
      );
      window.setTimeout(() => setWater(null), 1200);
    }
  }, [setError]);

  const selectCarType = useCallback((t: CarType, adj: number) => {
    setCarType(t);
    setCarAdj(adj);
    setError("cartype", "");
  }, [setError]);

  // ── Calendar selection (resets verification) ──────────────
  const selectDay = useCallback((d: Date) => {
    setDay(d);
    setSlot(null);
    setSlotVerified(false);
    setSlotStatus({ kind: "idle" });
    track("date_selected", { date: formatDateKey(d) });
  }, []);

  const selectSlot = useCallback((s: SelectedSlot) => {
    setSlot(s);
    setSlotVerified(false);
    setSlotStatus({ kind: "idle" });
    track("time_slot_selected", { slot: s.label });
  }, []);

  const reloadCache = useCallback(async () => {
    const c = await loadBookingCache();
    setCache(c);
    setCacheLoaded(true);
  }, []);

  // ── Slot verification (live capacity check) ───────────────
  const verifySlot = useCallback(async () => {
    if (!day || !slot) return;
    setSlotStatus({ kind: "checking" });
    track("slot_verify_clicked");
    const res = await checkSlotAvailability(
      formatDateKey(day), slot.idx, selectedZoneGroup, dailyCapacity, SLOT_CAPACITY
    );
    if (res.ok) {
      setSlotVerified(true);
      setSlotStatus({ kind: "available", warning: res.reason === "network" });
    } else {
      setSlotVerified(false);
      if (res.reason === "day-full") {
        setSlotStatus({ kind: "unavailable", title: "Day fully booked", message: "Please pick another day — this date has reached capacity for your zone." });
      } else {
        setSlotStatus({ kind: "unavailable", title: "Time slot full", message: "That slot just filled up. Pick another time and check again." });
      }
    }
  }, [day, slot, selectedZoneGroup, dailyCapacity]);

  // ── Washer availability ───────────────────────────────────
  const loadWashers = useCallback(async () => {
    if (!form.location) return;
    setWasherLoading(true);
    const { getWashersForZone } = await import("@/lib/db");
    const list = await getWashersForZone(form.location);
    setWashers(list);
    setWasherChecked(true);
    setWasherLoading(false);
    const firstAvail = list.find((w) => !w.isBusy) || list[0] || null;
    setAssignedWasher(firstAvail);
  }, [form.location]);

  const selectWasher = useCallback((w: Washer | null) => setAssignedWasher(w), []);

  // ── Returning customer ────────────────────────────────────
  const checkReturningCustomer = useCallback(async () => {
    const phone = form.phone.replace(/\s/g, "");
    if (phone.length < 8) return;
    const cust = await getCustomer(phone);
    if (!cust) return;
    const parts = (cust.name || "").split(" ");
    setForm({ fname: parts[0] || form.fname, lname: parts.slice(1).join(" ") || form.lname });
    const count = cust.total_bookings || 0;
    setReturning({
      name: cust.name || "there",
      visitCount: count,
      memberSince: cust.first_booking_date
        ? new Date(cust.first_booking_date).toLocaleDateString("en-NG", { month: "short", year: "numeric" })
        : "—",
      status: loyaltyStatus(count),
    });
  }, [form.phone, form.fname, form.lname, setForm]);

  // ── Submit (gates + builds bookingData) ───────────────────
  const submitForm = useCallback((): boolean => {
    const next: Record<string, string> = {};
    if (water !== "yes") next.water = "Please confirm you have water access.";
    if (!carType) next.cartype = "Select your car type.";
    if (!day || !slot) next.datetime = "Pick a day and time slot.";
    if (!form.fname.trim()) next.fname = "Enter your first name.";
    if (!form.phone.trim()) next.phone = "Enter your WhatsApp number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.clientEmail)) next.clientEmail = "Enter a valid email address.";
    if (!form.location) next.location = "Select your area.";
    if (!form.service) next.service = "Choose a service.";
    if (!form.agreeTerms) next.agreeTerms = "Please accept the Terms to continue.";
    if (!slotVerified) next.slotVerify = "Check slot availability before booking.";

    setErrors(next);
    if (Object.keys(next).length > 0) return false;

    const zone = zones[form.location];
    const code = generateReceiptCode();
    const data: BookingData = {
      code,
      fullname: `${form.fname} ${form.lname}`.trim(),
      fname: form.fname,
      lname: form.lname,
      phone: form.phone,
      clientEmail: form.clientEmail,
      location: form.location,
      service: form.service as ServiceValue,
      svcName: serviceNames[form.service as ServiceValue],
      carType: carType as CarType,
      carTypeName: carTypeNames[carType as CarType],
      water,
      notes: form.notes,
      total: price.total,
      isMonthly: price.isMonthly,
      datetime: `${formatDateDisplay(day as Date)} · ${(slot as SelectedSlot).label}`,
      dateKey: formatDateKey(day as Date),
      slotIdx: (slot as SelectedSlot).idx,
      zone,
      washerRef: assignedWasher?.ref_code ?? null,
      washerName: assignedWasher?.fullname ?? null,
    };
    saveLocalPhone(form.phone);
    setBookingData(data);
    setScreen("payment");
    track("booking_form_submitted", { service: data.service, total: data.total });
    return true;
  }, [water, carType, day, slot, form, slotVerified, price, assignedWasher]);

  // ── Bootstrap: capacity, cache, draft, session ────────────
  const bootstrapped = useRef(false);
  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    (async () => {
      const cap = await sbGetSetting<number>("daily_capacity", DEFAULT_DAILY_CAPACITY);
      setDailyCapacity(Number(cap) || DEFAULT_DAILY_CAPACITY);
      await reloadCache();
      // restore form draft
      const draft = getDraft();
      if (draft) {
        setFormState((f) => ({
          ...f,
          fname: draft.fname ?? f.fname,
          lname: draft.lname ?? f.lname,
          phone: draft.phone ?? f.phone,
          clientEmail: draft.clientEmail ?? f.clientEmail,
          location: draft.location ?? f.location,
          service: (draft.service as ServiceValue) ?? f.service,
          vehicles: draft.vehicles ? Number(draft.vehicles) : f.vehicles,
          notes: draft.notes ?? f.notes,
        }));
        if (draft.water === "yes") setWater("yes");
        if (draft.carType) {
          setCarType(draft.carType as CarType);
          setCarAdj(draft.carAdj ?? 0);
        }
      }
      // restore active session screen
      const sess = getSession();
      if (sess && sess.d && sess.screen && sess.screen !== "form") {
        setBookingData(sess.d);
        setScreen(sess.screen);
      }
    })();
  }, [reloadCache]);

  // ── Draft autosave (debounced) ────────────────────────────
  useEffect(() => {
    const id = window.setTimeout(() => {
      saveDraft({
        fname: form.fname, lname: form.lname, phone: form.phone,
        clientEmail: form.clientEmail, location: form.location,
        service: form.service, vehicles: String(form.vehicles), notes: form.notes,
        water, carType, carAdj,
        dayKey: day ? formatDateKey(day) : null,
        slotIdx: slot ? slot.idx : null,
      });
    }, 400);
    return () => window.clearTimeout(id);
  }, [form, water, carType, carAdj, day, slot]);

  // ── Persist active session when leaving the form ──────────
  useEffect(() => {
    if (screen !== "form" && bookingData) {
      saveSession({ screen, code: bookingData.code, location: bookingData.location, d: bookingData });
    }
    if (screen === "receipt" || screen === "rating") {
      // booking is complete enough to drop the form draft
      clearDraft();
    }
  }, [screen, bookingData]);

  const value: BookingContextValue = {
    screen, setScreen,
    water, selectWater,
    carType, carAdj, selectCarType,
    form, setForm, errors, setError,
    day, slot, selectDay, selectSlot, cache, dailyCapacity, cacheLoaded, reloadCache, selectedZoneGroup,
    slotVerified, slotStatus, verifySlot,
    washers, washerLoading, washerChecked, assignedWasher, loadWashers, selectWasher,
    price,
    returning, checkReturningCustomer,
    bookingData, setBookingData, submitForm,
    introOpen, setIntroOpen,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function loyaltyStatus(visitCount: number): string {
  if (visitCount >= 20) return "🏆 VIP";
  if (visitCount >= 10) return "⭐⭐⭐";
  if (visitCount >= 5) return "⭐⭐";
  if (visitCount >= 2) return "⭐";
  return "New";
}

// Re-export for convenience
export function getBookingsForKey(cache: BookingCache, key: string): BookingRow[] {
  return cache.bookings[key] || [];
}
