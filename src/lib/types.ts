export type WaterChoice = "yes" | "no" | null;
export type CarType = "mini" | "sedan" | "suv" | "jeep";
export type ServiceValue = "5000" | "9000" | "monthly";
export type ZoneGroup = "A" | "B" | "C" | "D" | "E";

export interface Zone {
  label: string;
  group: ZoneGroup;
  amount: number;
}

export interface TimeSlot {
  label: string;
  sub: string;
}

export interface SelectedSlot {
  label: string;
  sub: string;
  idx: number;
}

export interface Washer {
  fullname: string;
  ref_code: string;
  rating_avg: number;
  zone: string;
  phone?: string;
  photo_url?: string;
  isBusy?: boolean;
  activeCount?: number;
  nextAvailable?: Date | null;
}

/** The full payload assembled before payment (mirrors `bookingData`). */
export interface BookingData {
  code: string;
  fullname: string;
  fname: string;
  lname: string;
  phone: string;
  clientEmail: string;
  location: string;
  service: ServiceValue;
  svcName: string;
  carType: CarType;
  carTypeName: string;
  water: WaterChoice;
  notes: string;
  total: number;
  isMonthly: boolean;
  datetime: string;
  dateKey: string;
  slotIdx: number;
  zone: Zone;
  washerRef?: string | null;
  washerName?: string | null;
}

export type Screen =
  | "form"
  | "payment"
  | "pending"
  | "receipt"
  | "tracking"
  | "rating"
  | "lookup";
