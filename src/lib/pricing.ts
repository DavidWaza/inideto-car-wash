import { MONTHLY_PRICE, servicePrices, serviceNames, zones } from "./constants";
import type { ServiceValue, Zone } from "./types";

export interface PriceRow {
  label: string;
  amount: number;
}

export interface PriceBreakdown {
  valid: boolean;
  isMonthly: boolean;
  svcPrice: number;
  carAdj: number;
  surcharge: number;
  extraCost: number; // discounted extra single-wash vehicles
  extraCars: number; // extra cars on monthly plan
  extraCarCost: number;
  total: number;
  zone: Zone | null;
  rows: PriceRow[];
}

export interface PriceInput {
  service: ServiceValue | "";
  location: string;
  vehicles: number; // 1, 2 or 3
  carType: string | null;
  carAdj: number;
}

/**
 * Exact pricing logic ported from the original `updatePrice()`:
 *  - base service price + per-car-type adjustment
 *  - multi-vehicle discounts (15% off 2nd, 25% off 3+) for single washes
 *  - monthly plan charges extra cars at ₦5,000 + adjustment each
 *  - zone transport surcharge always applies
 */
export function computePrice(input: PriceInput): PriceBreakdown {
  const empty: PriceBreakdown = {
    valid: false, isMonthly: false, svcPrice: 0, carAdj: 0, surcharge: 0,
    extraCost: 0, extraCars: 0, extraCarCost: 0, total: 0, zone: null, rows: [],
  };
  if (!input.service) return empty;

  const isMonthly = input.service === "monthly";
  const svcPrice = servicePrices[input.service] || 0;
  const carAdj = input.carAdj || 0;
  const zone = input.location ? zones[input.location] ?? null : null;
  const surcharge = zone ? zone.amount : 0;
  const vehVal = input.vehicles;

  const discount = vehVal === 2 ? 0.85 : vehVal >= 3 ? 0.75 : 1;
  const extraCars = isMonthly ? vehVal - 1 : 0;
  const extraCarCost = extraCars * (5000 + carAdj);
  const extraCost =
    !isMonthly && vehVal > 1 ? Math.round((svcPrice + carAdj) * discount * (vehVal - 1)) : 0;

  const total = isMonthly
    ? MONTHLY_PRICE + carAdj + extraCarCost + surcharge
    : svcPrice + carAdj + extraCost + surcharge;

  const rows: PriceRow[] = [];
  rows.push({ label: serviceNames[input.service], amount: isMonthly ? MONTHLY_PRICE : svcPrice });
  if (input.carType && carAdj > 0) rows.push({ label: "Car type adjustment", amount: carAdj });
  if (!isMonthly && vehVal > 1) rows.push({ label: `Additional vehicle${vehVal > 2 ? "s" : ""}`, amount: extraCost });
  if (isMonthly && extraCars > 0) rows.push({ label: `Extra car${extraCars > 1 ? "s" : ""} (monthly)`, amount: extraCarCost });
  if (surcharge > 0) rows.push({ label: `Transport — ${zone?.label ?? "zone"}`, amount: surcharge });

  return { valid: true, isMonthly, svcPrice, carAdj, surcharge, extraCost, extraCars, extraCarCost, total, zone, rows };
}
