import type { CarType, ServiceValue, TimeSlot, Zone, ZoneGroup } from "./types";

/** Max bookings a single time slot can hold. */
export const SLOT_CAPACITY = 5;
/** Default bookings allowed per day (admin-overridable via Supabase settings). */
export const DEFAULT_DAILY_CAPACITY = 30;
/** How many days ahead the calendar shows. */
export const CALENDAR_DAYS = 30;

export const MONTHLY_PRICE = 25000;

export const servicePrices: Record<ServiceValue, number> = {
  "5000": 5000,
  "9000": 9000,
  monthly: 25000,
};

export const serviceNames: Record<ServiceValue, string> = {
  "5000": "Exterior wash",
  "9000": "Exterior + Interior",
  monthly: "Monthly plan — 4 washes/month",
};

export interface CarTypeDef {
  id: CarType;
  name: string;
  adj: number;
  img: string;
  examples: string;
}

export const carTypes: CarTypeDef[] = [
  { id: "mini", name: "Small / Mini", adj: 0, img: "/images/minicar.png", examples: "Corolla, Vitz, Micra, Polo" },
  { id: "sedan", name: "Sedan / Saloon", adj: 1000, img: "/images/sedan.png", examples: "Camry, Accord, Elantra, Altima" },
  { id: "suv", name: "SUV / Crossover", adj: 1500, img: "/images/SUV.png", examples: "RAV4, CRV, Tucson, Kia Sportage" },
  { id: "jeep", name: "Jeep / Truck / Large", adj: 2500, img: "/images/hilux.png", examples: "Prado, Hilux, Patrol, Durango, G-Wagon" },
];

export const carTypeNames: Record<CarType, string> = {
  mini: "Small / Mini",
  sedan: "Sedan / Saloon",
  suv: "SUV / Crossover",
  jeep: "Jeep / Truck / Large",
};

export const timeSlotDefs: TimeSlot[] = [
  { label: "7:00 AM", sub: "Early morning" },
  { label: "8:00 AM", sub: "Morning" },
  { label: "9:00 AM", sub: "Mid morning" },
  { label: "10:00 AM", sub: "Late morning" },
  { label: "11:00 AM", sub: "Late morning" },
  { label: "12:00 PM", sub: "Noon" },
  { label: "1:00 PM", sub: "Early afternoon" },
  { label: "2:00 PM", sub: "Afternoon" },
  { label: "3:00 PM", sub: "Mid afternoon" },
  { label: "4:00 PM", sub: "Late afternoon" },
  { label: "5:00 PM", sub: "Evening" },
  { label: "6:00 PM", sub: "Late evening" },
];

/** Zone definitions, grouped A–E. group + amount drive transport surcharge
 *  and zone-scoped slot availability. */
export const ZONE_GROUPS: {
  group: ZoneGroup;
  label: string;
  amount: number;
  areas: string[];
}[] = [
  { group: "A", label: "Zone A — Kubwa Axis", amount: 1800, areas: ["Kubwa", "Byazhin", "Arab Road", "Dawaki", "Dutse Alhaji", "Phase 3", "Phase 4"] },
  { group: "B", label: "Zone B — Gwarinpa Axis", amount: 1800, areas: ["Gwarinpa", "Life Camp", "Kafe", "Karsana", "Jahi"] },
  { group: "C", label: "Zone C — Wuse / Utako", amount: 2300, areas: ["Wuse", "Wuse 2", "Utako", "Wuye", "Katampe", "Jabi"] },
  { group: "D", label: "Zone D — CBD Core", amount: 2300, areas: ["Central Business District", "Garki", "Maitama", "Asokoro", "Guzape"] },
  { group: "E", label: "Zone E — Lugbe / Gudu", amount: 2300, areas: ["Lugbe", "Lokogoma", "Galadimawa", "Apo", "Gudu", "Durumi"] },
];

/** Flat lookup: area name -> Zone. */
export const zones: Record<string, Zone> = Object.fromEntries(
  ZONE_GROUPS.flatMap((g) =>
    g.areas.map((area) => [area, { label: g.label, group: g.group, amount: g.amount } as Zone])
  )
);

/** Approximate coordinates per area for the tracking map fallback. */
export const ZONE_COORDS: Record<string, { lat: number; lng: number }> = {
  Kubwa: { lat: 9.1556, lng: 7.327 },
  Byazhin: { lat: 9.1372, lng: 7.3349 },
  "Arab Road": { lat: 9.1492, lng: 7.3382 },
  Dawaki: { lat: 9.1167, lng: 7.3833 },
  "Dutse Alhaji": { lat: 9.1333, lng: 7.35 },
  Gwarinpa: { lat: 9.1108, lng: 7.4165 },
  "Life Camp": { lat: 9.0922, lng: 7.4308 },
  Kafe: { lat: 9.0972, lng: 7.4458 },
  Karsana: { lat: 9.13, lng: 7.42 },
  Jahi: { lat: 9.0833, lng: 7.4333 },
  Wuse: { lat: 9.0765, lng: 7.4774 },
  "Wuse 2": { lat: 9.0817, lng: 7.4713 },
  Utako: { lat: 9.0667, lng: 7.4333 },
  Wuye: { lat: 9.0589, lng: 7.4456 },
  Katampe: { lat: 9.0917, lng: 7.4583 },
  Jabi: { lat: 9.0639, lng: 7.4258 },
  "Central Business District": { lat: 9.0579, lng: 7.4951 },
  Garki: { lat: 9.0333, lng: 7.4833 },
  Maitama: { lat: 9.0875, lng: 7.4944 },
  Asokoro: { lat: 9.0411, lng: 7.5258 },
  Guzape: { lat: 9.035, lng: 7.5167 },
  Lugbe: { lat: 8.9833, lng: 7.3833 },
  Lokogoma: { lat: 8.9889, lng: 7.4556 },
  Galadimawa: { lat: 9.0, lng: 7.43 },
  Apo: { lat: 9.0, lng: 7.4833 },
  Gudu: { lat: 9.0167, lng: 7.4833 },
  Durumi: { lat: 9.02, lng: 7.47 },
};

export const DEFAULT_COORDS = { lat: 9.0579, lng: 7.4951 }; // CBD

/** Contact + payment constants. */
export const CONTACT = {
  whatsappPrimary: "2349032033397",
  phone1Display: "0903 203 3397",
  phone1Tel: "09032033397",
  phone2Display: "0915 152 9658",
  phone2Tel: "09151529658",
  noWaterWhatsapp: "2349151529658",
  email: "inidetowash@gmail.com",
  opayAccount: "9032033397",
  opayName: "ISAAC NTATUBOK IDEMETO",
  opayBank: "OPAY",
};
